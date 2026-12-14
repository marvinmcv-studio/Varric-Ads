import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import "./akira.css";
import type { AkiraAction } from "../lead-funnel/types";
import { BOOKING_URL, WHATSAPP_NUMBER, brand, cta } from "../lead-funnel/funnel.config";
import { EVT, emit, on } from "../../lib/events";
import { track } from "../../lib/analytics";
import { getLenis } from "../../lib/motion";
import { Link, useRouter } from "../../router/Router";
import { AkiraNavContext } from "./MarkdownLite";
import { KEYS as FUNNEL_KEYS, isLeadCaptured, markLeadCaptured } from "../lead-funnel/storage";
import AkiraOrb from "./AkiraOrb";
import MarkdownLite, { toSpeech } from "./MarkdownLite";
import { useAkiraChat, type ChatMessage } from "./useAkiraChat";
import { canListen, canSpeak, listen, speak, stopSpeaking, type Listener } from "./voice";
import { IconArrow, IconCheck, IconClose, IconMic, IconRefresh, IconSend, IconSpeaker, IconStop, IconWhatsApp } from "./icons";

const QUICK_REPLIES = ["¿Qué es la Regla 1‑3?", "Mostrame un caso real", "¿Cuánto cuesta?", "Quiero una auditoría"];
const PROACTIVE_TEXT = "Hola, soy Akira. ¿Querés saber si tu publicidad cumple la Regla 1‑3?";
const PROACTIVE_DELAY_MS = 12_000;
const PROACTIVE_KEY = "akira:proactive";
const VOICE_KEY = "akira:voice";

function useIsMobile() {
  const q = "(max-width: 639.98px)";
  const [m, setM] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const fn = () => setM(mq.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return m;
}

const isTypingElsewhere = () => {
  const el = document.activeElement as HTMLElement | null;
  return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);
};

const inViewport = (el: Element | null) => {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < window.innerHeight && r.height > 0;
};

/** Calculator step 1 done? Read from the funnel's in-progress session state (owned by lead-funnel). */
function calculatorStarted(): boolean {
  try {
    const raw = sessionStorage.getItem(FUNNEL_KEYS.state);
    if (!raw) return false;
    const st = JSON.parse(raw) as { started?: boolean; step?: number };
    return !!st.started || (st.step ?? 0) >= 1;
  } catch { return false; }
}

function proactiveAllowed(): boolean {
  if (isLeadCaptured()) return false; // they already talked to us — don't nag
  if (inViewport(document.getElementById("auditoria"))) return false; // never over the calculator / results card
  const onAuditPage = window.location.pathname.replace(/\/+$/, "") === "/auditoria";
  if (onAuditPage) return calculatorStarted();
  const hero = document.getElementById("top");
  if (hero) {
    // A pinned hero lives inside a .pin-spacer that spans the whole pin distance: wait until it's fully scrolled past.
    const span = hero.closest(".pin-spacer") ?? hero;
    if (span.getBoundingClientRect().bottom > 0) return false;
  }
  return true;
}

/** Opens the free calculator: in-page if the #auditoria section exists, else the standalone funnel route (client-side). */
export function goToCalculator(navigate?: (to: string) => void) {
  if (document.getElementById("auditoria")) emit(EVT.openAudit);
  else if (navigate) navigate("/auditoria");
  else window.location.assign("/auditoria");
}

// ── Streaming text with a typewriter feel driven by the real stream ──
function StreamingText({ text, streaming }: { text: string; streaming?: boolean }) {
  const [shown, setShown] = useState(() => (streaming ? 0 : text.length));
  const target = useRef(text.length);
  target.current = text.length;
  const animating = shown < text.length;
  useEffect(() => {
    if (!animating) return;
    let raf = 0;
    const step = () => {
      setShown((s) => {
        const backlog = target.current - s;
        if (backlog <= 0) return s;
        return s + Math.max(1, Math.ceil(backlog / 9));
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [animating]);
  const visible = text.slice(0, Math.min(shown, text.length));
  return (
    <span className={`akira-md${streaming || animating ? " akira-caret" : ""}`}>
      <MarkdownLite text={visible} />
    </span>
  );
}

function BookingCard({ onCalculator }: { onCalculator: () => void }) {
  const primaryHref = BOOKING_URL || brand.instagramDM;
  const primaryLabel = BOOKING_URL ? cta.afterQualified.button : "Reservar por Instagram";
  const wa = WHATSAPP_NUMBER
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hola Varric, quiero reservar mi Auditoría 1‑3.")}`
    : "";
  return (
    <div className="mt-3 rounded-xl border border-line bg-ink p-4">
      <p className="text-[0.75rem] font-semibold text-gold">Auditoría 1‑3 · gratis · 30 minutos</p>
      <p className="mt-1.5 text-[0.95rem] font-semibold leading-snug text-bone">{cta.afterQualified.command}</p>
      <p className="mt-1 text-[0.82rem] leading-relaxed text-mute">{cta.afterQualified.next}</p>
      <div className="mt-3 flex flex-col gap-2">
        <a href={primaryHref} target="_blank" rel="noopener noreferrer" className="btn btn-gold w-full justify-center !py-3 text-[0.88rem]"
          onClick={() => track("booking_clicked", { source: "akira", channel: BOOKING_URL ? "calendar" : "instagram" })}>
          {primaryLabel} <IconArrow />
        </a>
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-ghost w-full justify-center !py-3 text-[0.88rem]"
            onClick={() => track("booking_clicked", { source: "akira", channel: "whatsapp" })}>
            <IconWhatsApp /> Escribir por WhatsApp
          </a>
        )}
        <button type="button" onClick={onCalculator} className="min-h-11 text-[0.82rem] font-semibold text-mute underline decoration-line underline-offset-4 hover:text-gold-hi">
          O calculá primero cuánto perdés (30 s)
        </button>
      </div>
    </div>
  );
}

function MessageRow({ m, onCalculator }: { m: ChatMessage; onCalculator: () => void }) {
  const isUser = m.role === "user";
  const actions = m.actions ?? [];
  const lead = actions.find((a): a is Extract<AkiraAction, { type: "lead_saved" }> => a.type === "lead_saved");
  const showBooking = actions.some((a) => a.type === "book_call");
  const showCalc = actions.some((a) => a.type === "open_calculator");
  const waiting = m.streaming && !m.content;
  return (
    <li className={`akira-msg-in flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className={`akira-msg max-w-[86%] ${isUser ? "" : "w-full max-w-[90%]"}`}>
        {isUser ? <span className="sr-only">Vos: </span> : <span className="sr-only">Akira: </span>}
        {waiting ? (
          <div className="akira-bot inline-flex items-center gap-1.5 px-4 py-3.5 akira-typing" aria-label="Akira está escribiendo">
            <span /><span /><span />
          </div>
        ) : (
          <div className={`${isUser ? "akira-user" : "akira-bot"} px-4 py-3 text-[0.94rem] leading-relaxed text-bone [overflow-wrap:anywhere]`}>
            {isUser ? m.content : <StreamingText text={m.content} streaming={m.streaming} />}
          </div>
        )}
        {!isUser && !m.streaming && showCalc && (
          <button type="button" onClick={onCalculator} className="akira-chip mt-2 gap-2 border-gold/40 text-gold-hi">
            Abrir la calculadora gratis <IconArrow size={14} />
          </button>
        )}
        {!isUser && !m.streaming && showBooking && <BookingCard onCalculator={onCalculator} />}
        {lead && (
          <p className="mt-2 inline-flex items-center gap-2 rounded-full border border-win/40 bg-win/10 px-3 py-1.5 text-[0.78rem] font-semibold text-bone">
            <span className="grid size-4 place-items-center rounded-full bg-win text-ink"><IconCheck size={11} /></span>
            {lead.qualified ? "Listo · el equipo te escribe por WhatsApp" : "Datos guardados · te escribimos por WhatsApp"}
          </p>
        )}
      </div>
    </li>
  );
}

export default function AkiraWidget() {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [bubble, setBubble] = useState(false);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [voiceOn, setVoiceOn] = useState(() => typeof window !== "undefined" && sessionStorage.getItem(VOICE_KEY) === "1");
  const [voiceSupport, setVoiceSupport] = useState({ listen: false, speak: false });
  const [dragging, setDragging] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLOListElement>(null);
  const listenerRef = useRef<Listener | null>(null);
  const openRef = useRef(open);
  openRef.current = open;
  const voiceOnRef = useRef(voiceOn);
  voiceOnRef.current = voiceOn;
  const pendingCalc = useRef(false);
  const titleId = useId();

  useEffect(() => setVoiceSupport({ listen: canListen(), speak: canSpeak() }), []);

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    listenerRef.current?.stop();
    stopSpeaking();
    if (restoreFocus) requestAnimationFrame(() => launcherRef.current?.focus({ preventScroll: true }));
  }, []);

  const { navigate } = useRouter();
  const openCalculator = useCallback(() => {
    close(false);
    window.setTimeout(() => goToCalculator(navigate), 280);
  }, [close, navigate]);
  // Same-site links in Akira's replies navigate client-side; the phone sheet closes so the page is visible.
  const onInternalNav = useCallback(() => { if (window.matchMedia("(max-width: 639.98px)").matches) close(false); }, [close]);

  const { messages, busy, send, reset } = useAkiraChat({
    onAction: (a) => {
      if (a.type === "open_calculator") pendingCalc.current = true;
      if (a.type === "lead_saved") {
        track("lead_captured", { source: "akira", qualified: a.qualified });
        markLeadCaptured(); // hides sticky CTA / exit intent / teaser bubble like a calculator lead
      }
    },
    onReplyDone: (m) => {
      if (voiceOnRef.current && m.content) speak(toSpeech(m.content));
      if (pendingCalc.current) {
        pendingCalc.current = false;
        // give the visitor a beat to read Akira's line, then take them to the calculator
        window.setTimeout(() => { if (openRef.current) openCalculator(); }, voiceOnRef.current ? 2600 : 1400);
      }
    },
  });

  const doOpen = useCallback((via: string) => {
    setMounted(true);
    setBubble(false);
    try { sessionStorage.setItem(PROACTIVE_KEY, "1"); } catch { /* ignore */ }
    if (!openRef.current) track("akira_opened", { via });
    // next frame so the mount renders closed first and the open transition plays
    requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
  }, []);

  const submit = useCallback((text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    stopSpeaking();
    setInput("");
    void send(t);
  }, [busy, send]);

  // External triggers: emit(EVT.openAkira, { prompt? })
  useEffect(() => on(EVT.openAkira, (e) => {
    const prompt = (e.detail as { prompt?: string } | undefined)?.prompt;
    doOpen("event");
    if (prompt) window.setTimeout(() => submit(prompt), 120);
  }), [doOpen, submit]);

  // Proactive bubble: once per session, after 12s AND only where it can't compete with the page's key moments:
  // never while the pinned hero (#top) or the calculator (#auditoria) is on screen, and on /auditoria only
  // after the visitor has finished calculator step 1. Hidden again (not dismissed) if the calculator scrolls in.
  const [bubbleSuppressed, setBubbleSuppressed] = useState(false);
  useEffect(() => {
    let shownOnce = false;
    try { shownOnce = sessionStorage.getItem(PROACTIVE_KEY) === "1"; } catch { /* ignore */ }
    if (shownOnce) return;
    let poll = 0;
    let shown = false;
    const tick = () => {
      if (openRef.current) return;
      const ok = proactiveAllowed();
      if (shown) { setBubbleSuppressed(!ok); return; }
      if (!ok) return;
      if (window.matchMedia("(max-width: 639.98px)").matches && isTypingElsewhere()) return;
      shown = true;
      setBubble(true);
      try { sessionStorage.setItem(PROACTIVE_KEY, "1"); } catch { /* ignore */ }
    };
    const t = window.setTimeout(() => { tick(); poll = window.setInterval(tick, 600); }, PROACTIVE_DELAY_MS);
    return () => { clearTimeout(t); clearInterval(poll); };
  }, []);

  // The teaser is a nudge, not furniture: it tucks itself away after a while.
  useEffect(() => {
    if (!bubble) return;
    const t = window.setTimeout(() => setBubble(false), 14000);
    return () => clearTimeout(t);
  }, [bubble]);

  // Focus on open; Esc to close; body scroll lock + focus trap for the mobile sheet.
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      if (isMobile) panelRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus({ preventScroll: true });
      else inputRef.current?.focus({ preventScroll: true });
    }, 60);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); close(); } };
    document.addEventListener("keydown", onKey);
    let unlock = () => {};
    if (isMobile) {
      const lenis = getLenis();
      lenis?.stop();
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      unlock = () => { document.body.style.overflow = prev; lenis?.start(); };
    }
    return () => { clearTimeout(t); document.removeEventListener("keydown", onKey); unlock(); };
  }, [open, isMobile, close]);

  const trapFocus = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !isMobile || !panelRef.current) return;
    const f = [...panelRef.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled]),textarea,[tabindex]:not([tabindex='-1'])")];
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  // Keep the log pinned to the latest message while streaming.
  useEffect(() => {
    const el = logRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 160;
    if (nearBottom || busy) el.scrollTop = el.scrollHeight;
  }, [messages, busy]);

  // Auto-grow textarea
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 136)}px`;
  }, [input]);

  const toggleMic = () => {
    if (listening) { listenerRef.current?.stop(); return; }
    stopSpeaking();
    const l = listen({
      onInterim: (t) => setInput(t),
      onFinal: (t) => submit(t),
      onEnd: () => { setListening(false); listenerRef.current = null; },
    });
    if (l) { listenerRef.current = l; setListening(true); }
  };

  const toggleVoice = () => {
    const next = !voiceOn;
    setVoiceOn(next);
    try { sessionStorage.setItem(VOICE_KEY, next ? "1" : "0"); } catch { /* ignore */ }
    if (!next) stopSpeaking();
    else {
      const last = [...messages].reverse().find((m) => m.role === "assistant" && m.content);
      if (last) speak(toSpeech(last.content));
    }
  };

  // Drag-to-close (mobile sheet)
  const drag = useRef<{ y: number; t: number; dy: number } | null>(null);
  const onDragStart = (e: ReactPointerEvent<HTMLElement>) => {
    if (!isMobile || (e.target as HTMLElement).closest("button")) return;
    drag.current = { y: e.clientY, t: performance.now(), dy: 0 };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const onDragMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (!drag.current || !panelRef.current) return;
    drag.current.dy = Math.max(0, e.clientY - drag.current.y);
    panelRef.current.style.setProperty("--drag", `${drag.current.dy}px`);
  };
  const onDragEnd = () => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    panelRef.current?.style.setProperty("--drag", "0px");
    if (!d) return;
    const v = d.dy / Math.max(1, performance.now() - d.t);
    if (d.dy > 120 || (d.dy > 40 && v > 0.6)) close();
  };

  const hasUserMsg = messages.some((m) => m.role === "user");
  const lastIsDone = !busy;

  return (
    <>
      {bubble && !open && !bubbleSuppressed && (
        <div className="akira-bubble p-4 pr-11" role="status">
          <button type="button" onClick={() => doOpen("proactive")} className="text-left text-[0.92rem] leading-snug text-bone">
            <span className="mb-1 flex items-center gap-2 text-[0.75rem] font-semibold text-gold">
              <span className="akira-dot" aria-hidden /> Akira · ahora
            </span>
            {PROACTIVE_TEXT}
          </button>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="akira-chip" onClick={() => { doOpen("proactive_yes"); window.setTimeout(() => submit("Sí, quiero saber si mi publicidad cumple la Regla 1‑3"), 150); }}>
              Sí, quiero saber
            </button>
          </div>
          <button type="button" onClick={() => setBubble(false)} aria-label="Cerrar mensaje de Akira" className="akira-iconbtn absolute right-0.5 top-0.5">
            <IconClose size={16} />
          </button>
        </div>
      )}

      <button
        ref={launcherRef}
        type="button"
        className="akira-launcher"
        data-hidden={open && isMobile ? "true" : "false"}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={open ? "Cerrar chat con Akira" : "Abrir chat con Akira, recepcionista con IA de Varric"}
        onClick={() => (open ? close() : doOpen("launcher"))}
      >
        <span className="akira-orb-wrap"><AkiraOrb size={40} active={busy} /></span>
        <span className="akira-launcher-label flex items-center gap-2 leading-none">
          <span className="text-[0.92rem] font-bold">{open ? "Cerrar" : "Akira"}</span>
          {!open && <span className="akira-dot !size-1.5" aria-hidden />}
        </span>
      </button>

      {mounted && (
        <div
          ref={panelRef}
          className="akira-panel"
          data-open={open ? "true" : "false"}
          data-dragging={dragging ? "true" : "false"}
          role="dialog"
          aria-modal={isMobile ? true : undefined}
          aria-labelledby={titleId}
          inert={!open}
          onKeyDown={trapFocus}
        >
          {/* Header (drag handle on mobile) */}
          <header
            className="relative shrink-0 border-b border-line px-4 pb-3 pt-1 sm:pt-3 touch-none sm:touch-auto"
            onPointerDown={onDragStart} onPointerMove={onDragMove} onPointerUp={onDragEnd} onPointerCancel={onDragEnd}
          >
            <div className="akira-grabber sm:hidden" aria-hidden />
            <div className="mt-2 flex items-center gap-3 sm:mt-0">
              <AkiraOrb size={40} active={busy || listening} />
              <div className="min-w-0 flex-1 outline-none" tabIndex={-1} data-autofocus>
                <h2 id={titleId} className="flex items-center gap-2 text-[1rem] font-bold leading-tight text-bone">
                  Akira<span className="sr-only"> · </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-win/12 px-2 py-0.5 text-[0.68rem] font-semibold text-win">
                    <span className="akira-dot !size-1.5 !shadow-none" aria-hidden /> En línea
                  </span>
                  <span className="sr-only">Recepcionista IA de Varric</span>
                </h2>
                <p aria-hidden="true" className="mt-1 truncate text-[0.75rem] text-mute">Recepcionista IA de Varric</p>
              </div>
              {voiceSupport.speak && (
                <button type="button" className="akira-iconbtn" aria-pressed={voiceOn} onClick={toggleVoice}
                  aria-label={voiceOn ? "Desactivar voz de Akira" : "Activar voz de Akira"} title={voiceOn ? "Voz activada" : "Voz desactivada"}>
                  <IconSpeaker on={voiceOn} />
                </button>
              )}
              <button type="button" className="akira-iconbtn" onClick={() => close()} aria-label="Cerrar chat">
                <IconClose />
              </button>
            </div>
          </header>

          {/* Message log */}
          <ol ref={logRef} className="akira-log flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-5" aria-live="polite" aria-relevant="additions text" aria-busy={busy} role="log">
            <AkiraNavContext.Provider value={onInternalNav}>
              {messages.map((m) => <MessageRow key={m.id} m={m} onCalculator={openCalculator} />)}
            </AkiraNavContext.Provider>
            {!hasUserMsg && (
              <li className="mt-1 flex flex-wrap gap-2" aria-label="Preguntas rápidas">
                {QUICK_REPLIES.map((q) => (
                  <button key={q} type="button" className="akira-chip" onClick={() => submit(q)}>{q}</button>
                ))}
              </li>
            )}
          </ol>

          {/* Composer */}
          <form
            className="shrink-0 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1"
            onSubmit={(e) => { e.preventDefault(); submit(input); }}
          >
            <div className="akira-composer flex items-end gap-1 py-1 pl-4 pr-1">
              <label htmlFor="akira-input" className="sr-only">Escribile a Akira</label>
              <textarea
                id="akira-input"
                ref={inputRef}
                rows={1}
                value={input}
                maxLength={1500}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(input); }
                }}
                placeholder={listening ? "Te escucho…" : "Escribí tu consulta…"}
                className="akira-input"
                enterKeyHint="send"
                autoComplete="off"
              />
              {voiceSupport.listen && (
                <button type="button" onClick={toggleMic} data-on={listening} className="akira-iconbtn akira-mic shrink-0"
                  aria-pressed={listening} aria-label={listening ? "Detener micrófono" : "Hablarle a Akira por voz"}>
                  {listening ? <IconStop /> : <IconMic />}
                </button>
              )}
              <button type="submit" className="akira-send shrink-0" disabled={!input.trim() || !lastIsDone} aria-label="Enviar mensaje">
                <IconSend />
              </button>
            </div>
            <div className="mt-1 flex min-h-11 items-center gap-2 px-2">
              <p className={`flex-1 text-[0.7rem] leading-snug text-mute ${hasUserMsg ? "text-left" : "text-center"}`}>
                Akira es una IA y puede equivocarse. Tus datos solo los ve el equipo de Varric. <Link to="/privacidad" className="underline underline-offset-2 hover:text-bone">Privacidad</Link>
              </p>
              {hasUserMsg && (
                <button type="button" onClick={reset} className="akira-iconbtn shrink-0" aria-label="Empezar una conversación nueva" title="Nueva conversación">
                  <IconRefresh size={16} />
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </>
  );
}
