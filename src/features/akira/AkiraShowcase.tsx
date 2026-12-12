import { useCallback, useEffect, useRef, useState } from "react";
import "./akira.css";
import { gsap, prefersReducedMotion } from "../../lib/motion";
import { useGsap } from "../../lib/useIsomorphicGsap";
import { EVT, emit } from "../../lib/events";
import AkiraOrb from "./AkiraOrb";
import { createOrbScene, hasWebGL, type OrbHandle } from "./orbScene";
import { IconArrow, IconCheck, IconRefresh } from "./icons";
import { AKIRA_SCRIPT as SCRIPT } from "./akiraScript";
import { Link } from "../../router/Router";

const STEPS = [
  { n: "1", t: "Responde", d: "Cada mensaje, en segundos. A las 23:47 también." },
  { n: "2", t: "Califica", d: "Pregunta qué vendés, cuánto invertís y quién decide." },
  { n: "3", t: "Agenda", d: "Los prospectos listos salen con la Auditoría 1‑3 pedida y sus datos guardados." },
];

/** Three.js orb (lazy), paused off-screen, disposed on unmount. Reused by the /akira page. */
export function ShowcaseOrb({ onReady }: { onReady: (h: OrbHandle | null) => void }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<"pending" | "webgl" | "fallback">("pending");

  useEffect(() => {
    const wrap = wrapRef.current, canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    if (!hasWebGL()) { setMode("fallback"); return; }
    const reduced = prefersReducedMotion();
    let handle: OrbHandle | null = null;
    let disposed = false;
    let inView = false;

    const sync = () => {
      if (!handle) return;
      if (inView && !document.hidden) handle.start(); else handle.stop();
    };
    const io = new IntersectionObserver(async ([e]) => {
      inView = e.isIntersecting;
      if (inView && !handle) {
        try {
          const h = await createOrbScene(canvas, { reduced });
          if (disposed) { h.dispose(); return; }
          handle = h;
          setMode("webgl");
          if (reduced) h.renderOnce();
          onReady(h);
        } catch {
          setMode("fallback");
        }
      }
      sync();
    }, { rootMargin: "200px 0px" });
    io.observe(wrap);
    const onVis = () => sync();
    document.addEventListener("visibilitychange", onVis);
    const onMove = (e: PointerEvent) => {
      if (!handle) return;
      const r = wrap.getBoundingClientRect();
      handle.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    };
    if (!reduced) window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      disposed = true;
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      onReady(null);
      handle?.dispose();
    };
  }, [onReady]);

  return (
    <div ref={wrapRef} className="akira-stage" aria-hidden="true">
      {mode !== "webgl" && <div className="akira-orb-fallback transition-opacity duration-700" />}
      <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${mode === "webgl" ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
}

export default function AkiraShowcase() {
  const root = useRef<HTMLElement>(null);
  const orb = useRef<OrbHandle | null>(null);
  const [replayKey, setReplayKey] = useState(0);
  const [done, setDone] = useState(false);
  const onOrbReady = useCallback((h: OrbHandle | null) => { orb.current = h; }, []);

  useGsap(root, () => {
    const el = root.current!;
    const items = gsap.utils.toArray<HTMLElement>("[data-demo-item]", el);
    const log = el.querySelector<HTMLElement>("[data-demo-log]")!;
    const typing = el.querySelector<HTMLElement>("[data-demo-typing]")!;
    const stateEl = el.querySelector<HTMLElement>("[data-demo-state]")!;
    const setAmp = (v: number) => orb.current?.setAmp(v);

    if (prefersReducedMotion()) {
      gsap.set(items, { autoAlpha: 1, y: 0 });
      el.querySelectorAll<HTMLElement>("[data-demo-typed]").forEach((t) => { t.textContent = t.dataset.full ?? ""; });
      setDone(true);
      return;
    }

    // Hidden items must not take space, or the auto-scroll would run ahead of the conversation.
    gsap.set(items, { autoAlpha: 0, y: 14, display: "none" });
    gsap.set(typing, { autoAlpha: 0, display: "none" });
    const scrollLog = () => gsap.to(log, { scrollTop: log.scrollHeight, duration: 0.6, ease: "power2.out", overwrite: true });

    const tl = gsap.timeline({ paused: true, onComplete: () => { setDone(true); stateEl.textContent = "Esperando el próximo mensaje"; } });
    tl.call(() => { setDone(false); stateEl.textContent = "Mensaje nuevo · 23:47"; }, [], 0);

    items.forEach((item) => {
      const kind = item.dataset.from;
      if (kind === "lead" || kind === "event") {
        tl.set(item, { display: "flex" }, "+=0.55");
        tl.to(item, { autoAlpha: 1, y: 0, duration: 0.55, ease: "expo.out", onStart: scrollLog });
        if (kind === "lead") tl.call(() => { stateEl.textContent = "Escuchando…"; setAmp(0.25); });
        else tl.call(() => setAmp(0.6)).call(() => setAmp(0), [], "+=0.8");
        return;
      }
      // Akira: typing indicator with a live response-time counter, then type the reply out.
      const typed = item.querySelector<HTMLElement>("[data-demo-typed]")!;
      const full = typed.dataset.full ?? "";
      tl.call(() => { typed.textContent = ""; stateEl.textContent = "Pensando…"; }, [], "+=0.35");
      tl.set(typing, { display: "flex" });
      tl.to(typing, { autoAlpha: 1, duration: 0.25, onStart: scrollLog });
      tl.to(typing, { autoAlpha: 0, duration: 0.15 }, "+=0.7");
      tl.set(typing, { display: "none" });
      tl.set(item, { display: "flex" }, "<");
      tl.to(item, { autoAlpha: 1, y: 0, duration: 0.45, ease: "expo.out", onStart: () => { stateEl.textContent = "Respondiendo…"; setAmp(0.85); scrollLog(); } }, "<");
      const chars = { n: 0 };
      tl.to(chars, {
        n: full.length, duration: Math.min(2.6, full.length / 55), ease: "none",
        onUpdate: () => { typed.textContent = full.slice(0, Math.round(chars.n)); setAmp(0.55 + Math.random() * 0.45); },
        onComplete: () => { setAmp(0.08); },
      }, "<");
    });

    if (replayKey > 0) tl.play(0);
    else gsap.timeline({
      scrollTrigger: { trigger: el.querySelector("[data-demo]"), start: "top 70%", once: true, onEnter: () => tl.play(0) },
    });
  }, [replayKey]);

  return (
    <section ref={root} id="akira" aria-labelledby="akira-title" className="section relative overflow-hidden">
      <div className="container-x">
        {/* Headline row */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <h2 id="akira-title" className="h2 max-w-[16ch] lg:col-span-8" data-reveal>
            Tus anuncios traen mensajes a las <em>11 de la noche</em>. ¿Quién los responde?
          </h2>
          <p className="lead lg:col-span-4 lg:pb-2" data-reveal data-reveal-delay="0.1">
            Un lead que espera se enfría y le escribe a tu competencia. Akira es la recepcionista con IA de Varric:
            responde cada mensaje en segundos, 24/7, hace las preguntas correctas y deja listos a los que quieren avanzar.
          </p>
        </div>

        {/* Orb + live demo */}
        <div className="mt-14 grid items-center gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-8">
          <div className="relative lg:col-span-7">
            <ShowcaseOrb onReady={onOrbReady} />
            <p className="pointer-events-none absolute bottom-2 right-0 text-right text-sm font-semibold text-mute sm:bottom-6" aria-hidden="true">
              <span data-demo-state>Esperando mensajes</span>
            </p>
          </div>

          <div className="lg:col-span-5" data-demo key={replayKey}>
            <figure className="akira-phone relative mx-auto max-w-[440px] overflow-hidden" >
              <div className="flex items-center gap-3 border-b border-line px-5 py-4">
                <AkiraOrb size={36} />
                <div className="min-w-0 flex-1">
                  <p className="text-[0.92rem] font-bold leading-tight text-bone">Akira <span className="font-normal text-mute">· Varric</span></p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[0.72rem] text-mute"><span className="akira-dot !size-1.5" /> en línea</p>
                </div>
                <span className="rounded-full border border-line px-2.5 py-1 text-[0.7rem] font-semibold text-mute">Ejemplo</span>
              </div>

              <ol data-demo-log className="flex h-[430px] flex-col gap-3 overflow-y-auto px-4 py-5 [scrollbar-width:none] sm:h-[480px]">
                <li className="mx-auto mb-1 rounded-full bg-ink-3 px-3 py-1 text-[0.7rem] font-semibold text-mute">Hoy · 23:47</li>
                {SCRIPT.map((l, i) => {
                  if (l.from === "event") {
                    return (
                      <li key={i} data-demo-item data-from="event" className="mx-auto mt-1 flex items-center gap-2 rounded-full border border-win/40 bg-win/10 px-3.5 py-2 text-[0.78rem] font-semibold text-bone">
                        <span className="grid size-4 place-items-center rounded-full bg-win text-ink"><IconCheck size={11} /></span>
                        {l.text}
                      </li>
                    );
                  }
                  const isLead = l.from === "lead";
                  return (
                    <li key={i} data-demo-item data-from={l.from} className={`flex ${isLead ? "justify-start" : "justify-end"}`}>
                      <div className={`relative max-w-[85%] px-4 py-2.5 text-[0.9rem] leading-relaxed text-bone ${isLead ? "akira-demo-lead" : "akira-demo-bot"}`}>
                        {isLead ? l.text : (
                          <>
                            <span className="invisible" aria-hidden="true">{l.text}</span>
                            <span className="absolute inset-0 px-4 py-2.5" data-demo-typed data-full={l.text} aria-hidden="true" />
                            <span className="sr-only">{l.text}</span>
                          </>
                        )}
                        <span className={`mt-1 block text-right text-[0.66rem] tabular-nums ${isLead ? "text-mute" : "text-gold-hi/80"}`}>{l.time}</span>
                      </div>
                    </li>
                  );
                })}
                <li data-demo-typing className="flex justify-end" aria-hidden="true">
                  <div className="akira-demo-bot akira-typing inline-flex items-center gap-1.5 px-4 py-3"><span /><span /><span /></div>
                </li>
              </ol>

              <figcaption className="sr-only">Conversación de ejemplo. Akira responde en segundos, califica al prospecto y guarda sus datos para la auditoría.</figcaption>
            </figure>
            <div className="mx-auto mt-3 flex h-11 max-w-[440px] items-center justify-between">
              <p className="text-xs text-mute">Conversación de ejemplo.</p>
              {done && !prefersReducedMotion() && (
                <button type="button" onClick={() => setReplayKey((k) => k + 1)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-[0.78rem] font-semibold text-mute hover:text-gold-hi">
                  <IconRefresh size={15} /> Ver de nuevo
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Steps + CTA */}
        <div className="mt-16 grid gap-10 border-t border-line pt-10 lg:mt-24 lg:grid-cols-12">
          <ol className="grid gap-8 sm:grid-cols-3 lg:col-span-8">
            {STEPS.map((st, i) => (
              <li key={st.n} data-reveal data-reveal-delay={String(i * 0.08)}>
                <p className="stat text-6xl text-gold" aria-hidden="true">{st.n}</p>
                <span className="rule mt-3" aria-hidden="true" />
                <h3 className="h3 mt-4 text-bone">{st.t}.</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-mute">{st.d}</p>
              </li>
            ))}
          </ol>
          <div className="lg:col-span-4" data-reveal data-reveal-delay="0.2">
            <p className="text-[0.95rem] leading-relaxed text-mute">
              Akira es parte del sistema Varric: los anuncios traen la conversación, <span className="text-bone">Akira no la deja enfriar.</span>
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:flex-col">
              <button type="button" className="btn btn-gold justify-center whitespace-nowrap" onClick={() => emit(EVT.openAkira)}>
                Hablá con Akira ahora <IconArrow />
              </button>
              <Link to="/akira" className="btn btn-ghost justify-center whitespace-nowrap">
                Cómo funciona Akira
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
