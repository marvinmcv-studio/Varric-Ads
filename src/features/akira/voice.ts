/**
 * Voice I/O for Akira: Web Speech API recognition (mic → text) and speechSynthesis (reply → voice).
 * Everything degrades to "unsupported" so the UI can hide the controls.
 * `level` is a 0..1 amplitude-ish signal the orb reads every frame (bumped on speech events, decays).
 */

interface SpeechRecognitionLike {
  lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onspeechstart: (() => void) | null;
}
type SRCtor = new () => SpeechRecognitionLike;

export const voiceLevel = { value: 0, mode: "idle" as "idle" | "listening" | "speaking" };
export function bumpLevel(v: number) { voiceLevel.value = Math.min(1, Math.max(voiceLevel.value, v)); }
let lastDecay = 0;
/** Reads the current level, decaying it once per frame no matter how many orbs read it. */
export function readLevel(nowMs: number): number {
  const dt = Math.min(100, Math.max(0, nowMs - lastDecay));
  if (dt > 0) { voiceLevel.value *= Math.pow(0.9, dt / 16.7); lastDecay = nowMs; }
  return voiceLevel.value;
}

function getSR(): SRCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const canListen = () => !!getSR();
export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";

export interface Listener { stop(): void }

/** Starts one recognition session. Tries es-BO, falls back to es-ES if the language is rejected. */
export function listen(opts: {
  onInterim: (text: string) => void;
  onFinal: (text: string) => void;
  onEnd: (error?: string) => void;
}): Listener | null {
  const SR = getSR();
  if (!SR) return null;
  let rec: SpeechRecognitionLike | null = null;
  let finalText = "";
  let stopped = false;
  let retried = false;
  let pulse = 0;

  const start = (lang: string) => {
    const r = new SR();
    rec = r;
    r.lang = lang; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    r.onspeechstart = () => bumpLevel(0.6);
    r.onresult = (e) => {
      if (rec !== r) return;
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalText += res[0].transcript; else interim += res[0].transcript;
      }
      bumpLevel(0.5 + Math.random() * 0.5);
      opts.onInterim((finalText + interim).trim());
    };
    r.onerror = (e) => {
      if (rec !== r) return;
      if (e.error === "language-not-supported" && !retried) { retried = true; start("es-ES"); return; }
      if (e.error !== "no-speech" && e.error !== "aborted") stopped = true;
      finish(e.error);
    };
    r.onend = () => { if (rec === r) finish(); };
    voiceLevel.mode = "listening";
    try { r.start(); } catch { finish("start_failed"); }
  };

  let done = false;
  const finish = (error?: string) => {
    if (done) return;
    done = true;
    clearInterval(pulse);
    voiceLevel.mode = "idle";
    const t = finalText.trim();
    if (t && !stopped) opts.onFinal(t);
    opts.onEnd(error);
  };
  // gentle breathing while the mic is open
  pulse = window.setInterval(() => bumpLevel(0.18 + Math.random() * 0.12), 140);
  start("es-BO");
  return { stop() { try { rec?.stop(); } catch { /* noop */ } } };
}

let cachedVoice: SpeechSynthesisVoice | null | undefined;
function pickVoice(): SpeechSynthesisVoice | null {
  if (cachedVoice !== undefined && cachedVoice !== null) return cachedVoice;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const es = voices.filter((v) => v.lang.toLowerCase().startsWith("es"));
  const rank = (v: SpeechSynthesisVoice) => {
    const l = v.lang.toLowerCase();
    let s = 0;
    if (/es-(bo|py|ar|uy|419|mx|us|co|cl|pe)/.test(l)) s += 4;
    else if (l.startsWith("es-es")) s += 2;
    if (/natural|neural|google|premium|enhanced|paulina|monica|sabina|helena/i.test(v.name)) s += 3;
    if (/female|mujer|paulina|monica|sabina|helena|elvira|dalia/i.test(v.name)) s += 1;
    return s;
  };
  cachedVoice = es.sort((a, b) => rank(b) - rank(a))[0] ?? null;
  return cachedVoice;
}
if (typeof window !== "undefined" && "speechSynthesis" in window) {
  window.speechSynthesis.addEventListener?.("voiceschanged", () => { cachedVoice = undefined; });
}

export function speak(text: string, onEnd?: () => void) {
  if (!canSpeak() || !text) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = pickVoice();
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "es-ES";
  u.rate = 1.04; u.pitch = 1.02;
  let tick = 0;
  u.onstart = () => {
    voiceLevel.mode = "speaking";
    // Not all engines fire onboundary — keep a soft synthetic envelope going as well.
    tick = window.setInterval(() => bumpLevel(0.25 + Math.random() * 0.45), 120);
  };
  u.onboundary = () => bumpLevel(0.75 + Math.random() * 0.25);
  const end = () => { clearInterval(tick); voiceLevel.mode = "idle"; onEnd?.(); };
  u.onend = end; u.onerror = end;
  synth.speak(u);
}

export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel();
  if (voiceLevel.mode === "speaking") voiceLevel.mode = "idle";
}
