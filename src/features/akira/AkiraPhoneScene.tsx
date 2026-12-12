/**
 * /akira signature moment: a pinned, scroll-scrubbed WhatsApp-style conversation on a phone mockup.
 * Each scroll step reveals the next message (lead at 23:47 → Akira answers in seconds → qualifies → saves the lead),
 * while the speed-to-lead argument beside it advances beat by beat and the big clock follows the chat.
 *
 * Without JS motion / with reduced motion: no pin, the full conversation and all four beats are simply visible.
 */
import { useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../../lib/motion";
import { useGsap } from "../../lib/useIsomorphicGsap";
import AkiraOrb from "./AkiraOrb";
import { AKIRA_SCRIPT } from "./akiraScript";
import { IconCheck } from "./icons";

const BEATS = [
  { tag: "Responde", title: "23:47. Entra un *mensaje*.", body: "Tu anuncio funcionó: alguien escribe a la noche. Vos estás durmiendo. Si nadie contesta, a la mañana ya le escribió a otro." },
  { tag: "En segundos", title: "Akira contesta *en segundos*.", body: "No mañana, no cuando alguien se acuerde. Con la información real de Varric y una pregunta por vez." },
  { tag: "Califica", title: "Califica con *las mismas reglas*.", body: "Qué vendés, cuánto invertís, quién decide y cuándo querés arrancar. Las mismas preguntas que la calculadora de la Regla 1‑3." },
  { tag: "Guarda", title: "Guarda el lead y pide la *auditoría*.", body: "Nombre y WhatsApp quedan guardados para el equipo, con la conversación completa. La auditoría de 30 minutos queda pedida." },
] as const;

function Accent({ text }: { text: string }) {
  return <>{text.split(/\*(.+?)\*/g).map((p, i) => (i % 2 ? <em key={i}>{p}</em> : p))}</>;
}

export default function AkiraPhoneScene() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, () => {
    const el = root.current!;
    if (prefersReducedMotion() || !document.documentElement.classList.contains("js-motion")) return;
    el.classList.add("is-scrub");

    const stage = el.querySelector<HTMLElement>("[data-stage]")!;
    const msgs = gsap.utils.toArray<HTMLElement>("[data-msg]", el);
    const beats = gsap.utils.toArray<HTMLElement>("[data-beat]", el);
    const segs = gsap.utils.toArray<HTMLElement>("[data-seg]", el);
    const clock = el.querySelector<HTMLElement>("[data-clock]")!;
    const status = el.querySelector<HTMLElement>("[data-status]")!;
    const phone = el.querySelector<HTMLElement>("[data-phone]")!;

    gsap.set(msgs, { height: 0, autoAlpha: 0 });
    gsap.set(beats, { autoAlpha: 0, y: 24 });
    gsap.set(beats[0], { autoAlpha: 1, y: 0 });

    // Build the conversation timeline in abstract "steps"; ScrollTrigger scrubs it.
    const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
    const reveal: { at: number; time: string; from: string }[] = [];
    const beatAt: number[] = [];
    let lastBeat = -1;
    msgs.forEach((m) => {
      const beat = Number(m.dataset.beatIndex);
      if (beat !== lastBeat) {
        tl.addLabel(`beat${beat}`, "+=0.35");
        beatAt[beat] = tl.duration() + 0.35;
        lastBeat = beat;
      }
      const isBot = m.dataset.from === "akira";
      if (isBot) {
        const typing = m.previousElementSibling as HTMLElement | null;
        if (typing?.hasAttribute("data-typing")) {
          tl.to(typing, { height: () => typing.scrollHeight, autoAlpha: 1, duration: 0.35 }, "+=0.25");
          tl.to(typing, { height: 0, autoAlpha: 0, duration: 0.25 }, "+=0.35");
        }
      }
      tl.to(m, { height: () => m.scrollHeight, autoAlpha: 1, duration: 0.55 }, isBot ? "<" : "+=0.3");
      reveal.push({ at: tl.duration() - 0.3, time: m.dataset.time ?? "", from: m.dataset.from ?? "" });
    });
    tl.to({}, { duration: 1.2 }); // hold on the final state before unpinning

    const total = tl.duration();
    const thresholds = beatAt.map((t) => t / total);
    let curBeat = 0;
    const setBeat = (b: number) => {
      if (b === curBeat) return;
      const prev = curBeat;
      curBeat = b;
      gsap.to(beats[prev], { autoAlpha: 0, y: b > prev ? -24 : 24, duration: 0.35, ease: "power2.in", overwrite: true });
      gsap.fromTo(beats[b], { autoAlpha: 0, y: b > prev ? 24 : -24 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "expo.out", delay: 0.12, overwrite: true });
      segs.forEach((s, i) => s.setAttribute("data-state", i < b ? "done" : i === b ? "current" : "todo"));
    };

    ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: () => `+=${Math.round(window.innerHeight * 3.4)}`,
      pin: stage,
      scrub: 0.6,
      animation: tl,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        let b = 0;
        thresholds.forEach((t, i) => { if (p * 1.0001 >= t - 0.02) b = i; });
        setBeat(b);
        const t = p * total;
        const shown = reveal.filter((r) => r.at <= t);
        const last = shown[shown.length - 1];
        clock.textContent = last?.time || "23:47";
        status.textContent = !last ? "en línea" : last.from === "lead" ? "escribiendo…" : "en línea";
      },
    });

    // Gentle 3D tilt toward the pointer (desktop only).
    if (window.matchMedia("(pointer: fine)").matches) {
      const rx = gsap.quickTo(phone, "rotationX", { duration: 0.8, ease: "power3.out" });
      const ry = gsap.quickTo(phone, "rotationY", { duration: 0.8, ease: "power3.out" });
      const onMove = (e: PointerEvent) => {
        const r = stage.getBoundingClientRect();
        if (e.clientY < r.top || e.clientY > r.bottom) return;
        ry(((e.clientX / window.innerWidth) - 0.5) * 10);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      return () => { window.removeEventListener("pointermove", onMove); el.classList.remove("is-scrub"); };
    }
    return () => el.classList.remove("is-scrub");
  }, []);

  return (
    <section ref={root} id="akira-demo" aria-labelledby="akira-demo-h" className="akira-scene relative bg-ink">
      <h2 id="akira-demo-h" className="sr-only">Una conversación de ejemplo con Akira, paso a paso</h2>
      <div data-stage className="akira-scene-stage container-x px-[clamp(1.25rem,5vw,4rem)]">
        {/* The argument */}
        <div className="akira-scene-copy">
          <div className="flex items-end gap-4">
            <p className="stat text-[clamp(4.5rem,11vw,9.5rem)] text-bone tabular-nums" aria-hidden="true"><span data-clock>23:47</span></p>
            <p className="mb-3 text-sm font-semibold text-mute max-lg:hidden">Hora en<br />Santa Cruz</p>
          </div>
          <span className="rule mt-3" aria-hidden="true" />

          <ol className="akira-beats mt-6 lg:mt-10">
            {BEATS.map((b, i) => (
              <li key={b.tag} data-beat className="akira-beat">
                <h3 className="h3 text-bone"><Accent text={b.title} /></h3>
                <p className="mt-3 max-w-[44ch] text-[0.98rem] leading-relaxed text-mute max-sm:text-[0.9rem]">{b.body}</p>
                <span className="sr-only">Paso {i + 1} de {BEATS.length}.</span>
              </li>
            ))}
          </ol>

          <ol className="akira-segs mt-8 max-lg:hidden" aria-hidden="true">
            {BEATS.map((b, i) => (
              <li key={b.tag} data-seg data-state={i === 0 ? "current" : "todo"}>
                <span className="akira-seg-bar" />
                <span className="mt-2 block text-xs font-semibold">{b.tag}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* The phone */}
        <div className="akira-scene-phone [perspective:1400px]">
          <figure data-phone className="akira-device">
            <div className="akira-device-screen">
              <div className="flex items-center gap-3 border-b border-line bg-ink-2 px-4 pb-3 pt-7">
                <AkiraOrb size={34} />
                <div className="min-w-0 flex-1">
                  <p className="text-[0.9rem] font-bold leading-tight text-bone">Akira <span className="font-normal text-mute">· Varric</span></p>
                  <p className="mt-0.5 text-[0.72rem] text-win" data-status>en línea</p>
                </div>
                <span className="rounded-full border border-line px-2 py-0.5 text-[0.66rem] font-semibold text-mute">Ejemplo</span>
              </div>
              <ol className="akira-device-log" aria-label="Conversación de ejemplo">
                <li className="mx-auto mb-2 mt-1 w-fit rounded-full bg-ink-3 px-3 py-1 text-[0.68rem] font-semibold text-mute">Hoy</li>
                {AKIRA_SCRIPT.flatMap((l, i) => {
                  const items = [];
                  if (l.from === "akira") {
                    items.push(
                      <li key={`t${i}`} data-typing aria-hidden="true" className="akira-row overflow-hidden">
                        <div className="flex justify-end pt-2"><div className="akira-demo-bot akira-typing inline-flex items-center gap-1.5 px-4 py-3"><span /><span /><span /></div></div>
                      </li>,
                    );
                  }
                  items.push(
                    <li key={i} data-msg data-from={l.from} data-time={l.time} data-beat-index={l.beat} className="akira-row overflow-hidden">
                      {l.from === "event" ? (
                        <div className="flex justify-center pt-3">
                          <p className="flex items-center gap-2 rounded-full border border-win/40 bg-win/10 px-3 py-1.5 text-[0.74rem] font-semibold text-bone">
                            <span className="grid size-4 place-items-center rounded-full bg-win text-ink"><IconCheck size={11} /></span>
                            {l.text}
                          </p>
                        </div>
                      ) : (
                        <div className={`flex pt-2 ${l.from === "lead" ? "justify-start" : "justify-end"}`}>
                          <p className={`max-w-[84%] px-3.5 py-2 text-[0.84rem] leading-snug text-bone ${l.from === "lead" ? "akira-demo-lead" : "akira-demo-bot"}`}>
                            <span className="sr-only">{l.from === "lead" ? "Cliente" : "Akira"}, {l.time}: </span>
                            {l.text}
                            <span aria-hidden="true" className={`mt-0.5 block text-right text-[0.62rem] tabular-nums ${l.from === "lead" ? "text-mute" : "text-gold-hi/80"}`}>{l.time}</span>
                          </p>
                        </div>
                      )}
                    </li>,
                  );
                  return items;
                })}
              </ol>
            </div>
          </figure>
          <p className="mt-3 text-center text-xs text-mute">Conversación de ejemplo. Los números de LIONS son reales.</p>
        </div>
      </div>
    </section>
  );
}
