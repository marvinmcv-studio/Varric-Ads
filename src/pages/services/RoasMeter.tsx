/**
 * /metodo signature moment — the Regla 1‑3 as a scroll-driven ROAS meter.
 * The stage pins; scrolling sweeps the gauge 0 → 1:1 → 1:3 (piso para escalar) → 1:10, holding at each threshold
 * while that threshold's explanation (RESEARCH.md wording) takes over. A live readout says "por cada US$1 → US$X".
 * Reduced motion / very short screens: static, gauge parked at the 1:3 floor and all explanations listed.
 */
import { useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "../../lib/motion";
import { targetRoas, verdictCopy } from "../../features/lead-funnel/funnel.config";
import { fmtEs, MaskLines } from "./shared";

const MAX = 10;
const C = { x: 200, y: 212, r: 172 };
const pt = (v: number, r = C.r) => {
  const a = Math.PI - (v / MAX) * Math.PI; // 0 → left, MAX → right
  return [C.x + r * Math.cos(a), C.y - r * Math.sin(a)] as const;
};
const arc = (a: number, b: number, r = C.r) => {
  const [x1, y1] = pt(a, r), [x2, y2] = pt(b, r);
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
};

const stops = [
  { at: 0, title: "Por debajo de *1:1*.", body: [verdictCopy.bleeding.body] },
  { at: 1, title: "1:1. Quedás *igual*.", body: [verdictCopy.breakeven.body] },
  { at: targetRoas, title: "1:3. El *piso*.", body: [
    "Por cada dólar que invertís, tenés que recuperar 3. Es el piso mínimo antes de escalar.",
  ] },
  { at: 5, title: "1:5 a 1:10. *No por suerte*.", body: [
    "Hay campañas que hacen 1:5 o 1:10. No por suerte: pasa cuando los anuncios están bien trabajados, la estrategia es correcta y el sistema de adquisición está comprobado.",
  ] },
];

export default function RoasMeter() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current; if (!el) return;
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference) and (min-height: 560px)", () => {
      el.classList.add("is-pinned");
      const q = gsap.utils.selector(el);
      const fill = el.querySelector<SVGPathElement>(".rm-fill")!;
      const needle = el.querySelector<SVGGElement>(".rm-needle")!;
      const ratio = el.querySelector<SVGTextElement>(".rm-ratio")!;
      const back = el.querySelector<HTMLElement>(".rm-back")!;
      const floor = q(".rm-floor");
      const band = q(".rm-band");
      const panels = q(".rm-panel");
      gsap.set(panels, { autoAlpha: 0, y: 30 });
      let cur = -1;
      const show = (i: number) => {
        if (i === cur) return;
        const prev = cur; cur = i;
        if (prev >= 0) gsap.to(panels[prev], { autoAlpha: 0, y: i > prev ? -30 : 30, duration: 0.45, ease: "power2.in", overwrite: "auto" });
        gsap.fromTo(panels[i], { autoAlpha: 0, y: i > prev ? 30 : -30 }, { autoAlpha: 1, y: 0, duration: 0.8, delay: prev >= 0 ? 0.15 : 0, ease: "expo.out", overwrite: "auto" });
      };
      const s = { v: 0.4 };
      const render = () => {
        const v = s.v;
        fill.style.strokeDashoffset = String(100 - (v / MAX) * 100);
        needle.style.transform = `rotate(${(v / MAX) * 180}deg)`;
        ratio.textContent = `1:${fmtEs(v, v >= 9.95 || Math.abs(v - Math.round(v)) < 0.05 ? 0 : 1)}`;
        back.textContent = `US$${fmtEs(v, 2)}`;
        const idx = v >= 5 ? 3 : v >= targetRoas - 0.02 ? 2 : v >= 0.98 ? 1 : 0;
        show(idx);
        gsap.set(floor, { opacity: v >= targetRoas - 0.02 ? 1 : 0.35 });
        gsap.set(band, { opacity: v >= 5 ? 1 : 0.15 });
      };
      render();
      const tl = gsap.timeline({ defaults: { ease: "power1.inOut" }, onUpdate: render });
      tl.addLabel("s0", 0)
        .to(s, { v: 1, duration: 0.9 }).addLabel("s1", ">").to({}, { duration: 0.6 })
        .to(s, { v: targetRoas, duration: 1.3 }).addLabel("s2", ">").to({}, { duration: 0.8 })
        .to(s, { v: MAX, duration: 1.8, ease: "power2.inOut" }).addLabel("s3", ">").to({}, { duration: 0.5 });
      ScrollTrigger.create({
        trigger: q(".rm-stage")[0], start: "top top", end: () => `+=${window.innerHeight * 3.2}`,
        pin: true, scrub: 0.8, animation: tl, invalidateOnRefresh: true,
        snap: { snapTo: "labelsDirectional", duration: { min: 0.3, max: 0.9 }, delay: 0.1, ease: "power2.inOut" },
      });
      return () => { el.classList.remove("is-pinned"); };
    });
    return () => mm.revert();
  }, []);

  const ticks = Array.from({ length: MAX + 1 }, (_, i) => i);
  const [fx, fy] = pt(targetRoas, C.r + 26);
  const [lx1, ly1] = pt(targetRoas, C.r - 16), [lx2, ly2] = pt(targetRoas, C.r + 14);

  return (
    <section ref={root} aria-labelledby="medidor-title" className="rm-root relative bg-ink">
      <div className="rm-stage container-x grid content-center gap-8 px-5 pb-12 pt-24 md:px-10 lg:grid-cols-12 lg:gap-10 lg:pt-28">
        <div className="lg:col-span-5 lg:row-start-1">
          <h2 id="medidor-title" className="h2 text-balance"><MaskLines lines={["¿Cuánto te devuelve", "cada *dólar*?"]} /></h2>
          <div className="rm-panels relative mt-8 lg:mt-12">
            {stops.map((st) => (
              <div key={st.at} className="rm-panel">
                <p className="h3"><MaskLines lines={[st.title]} /></p>
                {st.body.map((b) => <p key={b} className="mt-4 max-w-[44ch] text-[1.05rem] leading-relaxed text-mute">{b}</p>)}
              </div>
            ))}
          </div>
        </div>

        <figure className="lg:col-span-7 lg:row-start-1" aria-labelledby="rm-cap">
          <svg viewBox="0 0 400 250" className="mx-auto block w-full max-w-[40rem] overflow-visible" role="img" aria-labelledby="rm-cap">
            {/* track + zones */}
            <path d={arc(0, MAX)} pathLength={100} fill="none" stroke="var(--color-line)" strokeWidth={22} />
            <path d={arc(0, 1)} fill="none" stroke="var(--color-loss)" strokeOpacity={0.55} strokeWidth={22} />
            <path className="rm-band" d={arc(5, MAX)} fill="none" stroke="var(--color-gold-hi)" strokeOpacity={0.22} strokeWidth={22} />
            {/* fill */}
            <path className="rm-fill" d={arc(0, MAX)} pathLength={100} fill="none" stroke="var(--color-gold)" strokeWidth={22}
              strokeDasharray="100 100" style={{ strokeDashoffset: 100 - (targetRoas / MAX) * 100 }} />
            {/* ticks */}
            {ticks.map((t) => {
              const [x1, y1] = pt(t, C.r - 20), [x2, y2] = pt(t, C.r - (t % 5 === 0 || t === 1 || t === 3 ? 34 : 27));
              return <line key={t} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--color-dim)" strokeWidth={1.5} />;
            })}
            {[0, 1, 3, 5, 10].map((t) => {
              const [x, y] = pt(t, C.r - 50);
              return <text key={t} x={x} y={y + 4} textAnchor="middle" className="fill-mute font-display" fontSize={15}>{t}</text>;
            })}
            {/* 1:3 floor marker */}
            <g className="rm-floor" style={{ opacity: 1 }}>
              <line x1={lx1} y1={ly1} x2={lx2} y2={ly2} stroke="var(--color-gold-hi)" strokeWidth={3} />
              <text x={fx - 6} y={fy - 4} textAnchor="end" className="fill-gold-hi" fontSize={11} fontWeight={700} letterSpacing="0.06em">PISO PARA ESCALAR</text>
            </g>
            {/* needle */}
            <g className="rm-needle" style={{ transformOrigin: `${C.x}px ${C.y}px`, transformBox: "view-box", transform: `rotate(${(targetRoas / MAX) * 180}deg)` }}>
              <line x1={C.x - C.r - 16} y1={C.y} x2={C.x - C.r + 40} y2={C.y} stroke="var(--color-bone)" strokeWidth={4} strokeLinecap="round" />
              <circle cx={C.x - C.r + 40} cy={C.y} r={5} fill="var(--color-bone)" />
            </g>
            {/* readout */}
            <text className="rm-ratio fill-bone font-display" x={C.x} y={C.y - 46} textAnchor="middle" fontSize={84}>1:3</text>
          </svg>
          <p className="mx-auto mt-4 max-w-[40rem] text-center text-lg font-semibold text-bone md:text-xl" aria-hidden="true">
            Por cada <span className="text-mute">US$1</span> invertido <span className="text-gold" aria-hidden="true">→</span> recuperás <span className="rm-back stat text-[1.6em] text-gold">US$3,00</span>
          </p>
          <figcaption id="rm-cap" className="sr-only">
            Medidor de retorno publicitario. 1 a 1 recupera lo invertido; 1 a 3 es el piso mínimo antes de escalar; 1 a 5 o 1 a 10 en campañas bien trabajadas.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
