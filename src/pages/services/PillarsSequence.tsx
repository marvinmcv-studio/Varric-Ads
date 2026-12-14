/**
 * /servicios signature moment — Los 4 Pilares as a pinned scroll sequence.
 * Desktop (≥1024 wide, ≥640 tall, motion allowed): the stage pins; each pillar fills the viewport and wipes up over
 * the previous one (cream / ink / cream / ink, like their carousel). Snap per pillar. A 4-step rail tracks progress
 * and doubles as navigation. Each pillar's numeral, copy and real visual animate in when it becomes active.
 * Mobile / short screens: unpinned, stacked panels, each animating in on enter. Reduced motion: static.
 */
import { useLayoutEffect, useRef, useState, type ComponentType } from "react";
import { gsap, ScrollTrigger, getLenis } from "../../lib/motion";
import { agency } from "../../content/cases";
import { caseRoute } from "../../router/routes";
import { TextLink } from "./shared";
import OfertaVisual, { buildOferta } from "./pillars/OfertaVisual";
import CreatividadVisual, { buildCreatividad } from "./pillars/CreatividadVisual";
import DistribucionVisual, { buildDistribucion } from "./pillars/DistribucionVisual";
import OptimizacionVisual, { buildOptimizacion } from "./pillars/OptimizacionVisual";

type Visual = ComponentType<{ active: boolean }>;
const extras: { Visual: Visual; build: (el: HTMLElement) => gsap.core.Timeline; proof: string; link?: { to: string; label: string } }[] = [
  { Visual: OfertaVisual, build: buildOferta,
    proof: "Nuestra propia oferta es el ejemplo: una auditoría total de tu cuenta en 30 minutos máximo. Gratis.",
    link: { to: "/auditoria", label: "Empezá por la auditoría" } },
  { Visual: CreatividadVisual, build: buildCreatividad,
    proof: "Con LIONS cambiamos la forma de presentar las prendas: de fotos estáticas a contenido dinámico que transmite identidad.",
    link: { to: caseRoute("lions"), label: "Caso LIONS" } },
  { Visual: DistribucionVisual, build: buildDistribucion,
    proof: "Meta Ads y TikTok Ads. Con Diego Avilés, la estructura y programación de campañas trajo más leads, de mejor calidad, y más visitas.",
    link: { to: caseRoute("diego-aviles"), label: "Caso Diego Avilés" } },
  { Visual: OptimizacionVisual as Visual, build: buildOptimizacion,
    proof: "Medimos ventas, no likes. Con LIONS, el costo por compra bajó de Bs 488,70 a Bs 76,71.",
    link: { to: caseRoute("lions"), label: "Ver los números de LIONS" } },
];

// timeline geometry: wipe i (1..3) runs from WIPE_AT[i] to i; labels at 0,1,2,3; tail hold to END
const WIPE_AT = [0, 0.3, 1.3, 2.3];
const END = 3.35;

export default function PillarsSequence() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const stRef = useRef<ScrollTrigger | null>(null);

  useLayoutEffect(() => {
    const el = root.current; if (!el) return;
    const mm = gsap.matchMedia(el);
    mm.add({
      desk: "(min-width: 1024px) and (min-height: 640px)",
      reduce: "(prefers-reduced-motion: reduce)",
    }, (c) => {
      const { desk, reduce } = c.conditions as { desk: boolean; reduce: boolean };
      if (reduce) { setActive(-1); return; }
      const panels = gsap.utils.toArray<HTMLElement>(".pl-panel", el);
      const enters = panels.map((p, i) => {
        const q = gsap.utils.selector(p);
        const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
        tl.fromTo(q(".pl-num"), { yPercent: 105 }, { yPercent: 0, duration: 1.2 })
          .fromTo(q(".pl-rule"), { scaleX: 0 }, { scaleX: 1, duration: 0.9 }, 0.25)
          .fromTo(q(".pl-copy-in"), { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.08 }, 0.2)
          .add(extras[i].build(q(".pl-visual")[0] as HTMLElement).paused(false), 0.15);
        return tl;
      });
      const played = new Set<number>();
      const enter = (i: number) => { if (played.has(i)) return; played.add(i); enters[i].play(); };

      if (desk) {
        el.classList.add("is-pinned");
        setPinned(true);
        const stage = el.querySelector<HTMLElement>(".pl-stage")!;
        const fill = el.querySelector<HTMLElement>(".pl-rail-fill");
        gsap.set(panels.slice(1), { clipPath: "inset(100% 0% 0% 0%)" });
        const tl = gsap.timeline({ defaults: { ease: "none" } });
        tl.addLabel("p0", 0);
        for (let i = 1; i < panels.length; i++) {
          const prevInner = panels[i - 1].querySelector(".pl-inner");
          tl.to(panels[i], { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut", duration: i - WIPE_AT[i] }, WIPE_AT[i])
            .to(prevInner, { yPercent: -10, scale: 0.94, opacity: 0.2, ease: "power2.in", duration: i - WIPE_AT[i] }, WIPE_AT[i])
            .addLabel(`p${i}`, i);
        }
        tl.to({}, { duration: END - 3 }, 3);
        let last = -1;
        const st = ScrollTrigger.create({
          trigger: stage, start: "top top", end: () => `+=${window.innerHeight * 3.1}`,
          pin: true, scrub: 0.7, animation: tl, invalidateOnRefresh: true,
          snap: { snapTo: "labelsDirectional", duration: { min: 0.35, max: 0.9 }, delay: 0.08, ease: "power2.inOut" },
          onUpdate: (self) => {
            const t = self.progress * END;
            const idx = WIPE_AT.filter((w, i) => i === 0 || t >= w + 0.08).length - 1;
            if (fill) fill.style.transform = `scaleY(${self.progress})`;
            if (idx !== last) { last = idx; setActive(idx); enter(idx); }
          },
        });
        stRef.current = st;
        ScrollTrigger.create({ trigger: stage, start: "top 70%", once: true, onEnter: () => enter(0) });
        return () => { el.classList.remove("is-pinned"); setPinned(false); stRef.current = null; };
      }

      // stacked
      panels.forEach((p, i) => {
        ScrollTrigger.create({
          trigger: p, start: "top 65%", end: "bottom 35%",
          onEnter: () => { enter(i); setActive(i); }, onEnterBack: () => setActive(i),
        });
      });
    });
    return () => mm.revert();
  }, []);

  const goTo = (i: number) => {
    const st = stRef.current; if (!st) return;
    const y = st.start + (i / END) * (st.end - st.start) + 2;
    const l = getLenis();
    if (l) l.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y, behavior: "smooth" });
  };
  const railLight = active % 2 === 0;

  return (
    <section ref={root} id="pilares" aria-labelledby="pilares-title" className="pl-root relative">
      <h2 id="pilares-title" className="sr-only">Los 4 pilares del crecimiento</h2>
      <div className="pl-stage">
        {agency.pillars.map((p, i) => {
          const { Visual, proof, link } = extras[i];
          const light = i % 2 === 0;
          const n = String(i + 1).padStart(2, "0");
          return (
            <article key={p.name} aria-labelledby={`pl-h-${i}`}
              className={`pl-panel overflow-hidden ${light ? "theme-light" : "bg-ink text-bone"} ${i > 0 ? "border-t border-line lg:border-0" : ""}`}>
              <div className="pl-inner container-x grid items-center gap-12 px-5 pb-20 pt-24 md:px-10 lg:grid-cols-12 lg:gap-10 lg:pb-28 lg:pt-28">
                <div className="min-w-0 lg:col-span-5">
                  <p className="overflow-hidden" aria-hidden="true">
                    <span className={`pl-num stat block ${light ? "text-ink" : "text-bone"}`}>{n}</span>
                  </p>
                  <span className="pl-rule rule mt-3 origin-left" aria-hidden="true" />
                  <h3 id={`pl-h-${i}`} className="pl-copy-in h2 mt-6"><span className="sr-only">Pilar {i + 1}: </span>{p.name}.</h3>
                  <p className={`pl-copy-in h3 mt-3 ${light ? "text-gold-ink" : "text-gold"}`}>{p.line}</p>
                  <p className={`pl-copy-in mt-5 max-w-[46ch] text-[1.05rem] leading-relaxed ${light ? "text-[#4a453c]" : "text-mute"}`}>{p.body}</p>
                  <div className={`pl-copy-in mt-6 border-t pt-5 ${light ? "border-[#d8cfbd]" : "border-line"}`}>
                    <p className={`max-w-[46ch] text-sm leading-relaxed ${light ? "text-[#4a453c]" : "text-mute"}`}>{proof}</p>
                    {link && <TextLink to={link.to} className={`mt-1 text-sm ${light ? "text-ink decoration-gold-ink" : "text-bone decoration-gold"}`}>{link.label}</TextLink>}
                  </div>
                </div>
                <div className="pl-visual min-w-0 lg:col-span-7">
                  <Visual active={active === i} />
                </div>
              </div>
            </article>
          );
        })}

        {/* progress rail (pinned mode only): vertical, right edge — clear of the sticky CTA and Akira launcher */}
        <nav aria-label="Pilares" className={`pl-rail absolute right-4 top-1/2 z-10 -translate-y-1/2 transition-colors duration-500 xl:right-8 ${railLight ? "text-ink" : "text-bone"}`}>
          <div className="relative flex flex-col items-end gap-1 pr-5">
            <span className={`absolute bottom-3 right-0 top-3 w-px ${railLight ? "bg-[#cfc6b4]" : "bg-line"}`} aria-hidden="true" />
            <span className={`pl-rail-fill absolute bottom-3 right-0 top-3 w-[2px] origin-top ${railLight ? "bg-gold-ink" : "bg-gold"}`} style={{ transform: "scaleY(0)" }} aria-hidden="true" />
            {agency.pillars.map((p, i) => (
              <button key={p.name} type="button" onClick={() => goTo(i)} disabled={!pinned}
                aria-current={active === i ? "step" : undefined} aria-label={`Pilar ${i + 1}: ${p.name}`}
                className="group flex min-h-11 items-center gap-3">
                <span className={`text-sm font-semibold transition-[opacity,transform] duration-500 ${active === i ? "translate-x-0 opacity-100" : "translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-70"}`}>{p.name}</span>
                <span className={`font-display text-2xl leading-none transition-opacity duration-500 ${active === i ? "opacity-100" : "opacity-45 group-hover:opacity-80"}`}>{String(i + 1).padStart(2, "0")}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>
    </section>
  );
}
