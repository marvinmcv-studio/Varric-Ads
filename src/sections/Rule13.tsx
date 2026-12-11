import { useRef } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { useGsap } from "../lib/useIsomorphicGsap";
import { AuditButton } from "./parts/AuditButton";
import { PhoneVideo } from "./parts/PhoneVideo";

/** Ratios on a 0–10 scale. `to` draws a lighter range on top of the solid bar. */
const bars = [
  { ratio: "1:1", value: 1, note: "Recuperás lo que ponés. Trabajás gratis.", tone: "dim" as const },
  { ratio: "1:3", value: 3, note: "Piso mínimo para escalar.", tone: "gold" as const },
  { ratio: "1:5–1:10", value: 5, to: 10, note: "Campañas bien trabajadas.", tone: "hi" as const },
];
const SCALE = 10;

export default function Rule13() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, () => {
    if (prefersReducedMotion()) return;

    // Equation: the arrow draws, the 1 becomes a 3
    const three = root.current?.querySelector<HTMLElement>(".r-three");
    const n = { v: 1 };
    const eq = gsap.timeline({ scrollTrigger: { trigger: ".r-eq", start: "top 80%", once: true } });
    eq.from(".r-one", { yPercent: 110, duration: 1, ease: "expo.out" })
      .from(".r-arrow path", { strokeDashoffset: 120, duration: 1, ease: "expo.inOut" }, 0.3)
      .from(".r-to", { yPercent: 110, duration: 1, ease: "expo.out" }, 0.6)
      .to(n, {
        v: 3, duration: 1.2, ease: "power2.out",
        onUpdate: () => { if (three) three.textContent = String(Math.round(n.v)); },
      }, 0.7);

    // Bar chart grows with scroll (scrub)
    gsap.timeline({ scrollTrigger: { trigger: ".r-chart", start: "top 85%", end: "bottom 60%", scrub: 0.8 } })
      .from(".r-bar", { scaleY: 0, transformOrigin: "bottom", stagger: 0.25, ease: "none" })
      .from(".r-range", { scaleY: 0, transformOrigin: "bottom", ease: "none" }, ">-0.1")
      .from(".r-floor", { scaleX: 0, transformOrigin: "left", ease: "none" }, 0.2);

    // Phone drifts slightly slower than the page
    gsap.fromTo(".r-phone", { y: 60 }, { y: -60, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
  });

  return (
    <section ref={root} id="regla" aria-labelledby="regla-title" className="section overflow-x-clip bg-ink-2">
      <div className="container-x">
        <p className="eyebrow" data-reveal>— 02 / La Regla 1‑3</p>

        {/* Giant equation */}
        <div
          className="r-eq mt-8 flex items-center gap-[3vw] font-mono font-medium leading-none tracking-tight text-bone"
          role="img"
          aria-label="Invertís 1 dólar, recuperás 3 dólares"
        >
          <span className="overflow-hidden py-1"><span className="r-one block text-[clamp(3.5rem,13vw,11rem)]">US$1</span></span>
          <svg className="r-arrow w-[14vw] max-w-40 shrink-0 text-gold" viewBox="0 0 120 24" fill="none" aria-hidden>
            <path d="M2 12h112M104 3l10 9-10 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="120" />
          </svg>
          <span className="overflow-hidden py-1">
            <span className="r-to block text-[clamp(3.5rem,13vw,11rem)] text-gold-hi">US$<span className="r-three">3</span></span>
          </span>
        </div>

        <div className="mt-16 grid gap-16 md:mt-24 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <h2 id="regla-title" className="h2 text-balance" data-reveal>
              <span className="block">Invertís 1.</span>
              <span className="block">Recuperás <em>3.</em></span>
              <span className="block text-mute">Recién ahí escalás.</span>
            </h2>
            <div className="mt-8 space-y-5 text-lg leading-relaxed text-mute" data-reveal data-reveal-delay="0.1">
              <p>
                <strong className="font-semibold text-bone">Por cada dólar que invertís en anuncios, tenés que recuperar tres.</strong>{" "}
                Ese es el piso. No la meta.
              </p>
              <p>Por debajo de 1:3, escalar solo agranda el agujero. Arriba de 1:3, cada dólar nuevo trabaja para vos.</p>
              <p>
                El 1:3 no sale por suerte. Sale cuando los anuncios, la estrategia y el sistema de adquisición funcionan juntos.
                Por eso no miramos solo tus campañas: miramos tu negocio entero. Cómo respondés, cuánto tardás y cómo cerrás la venta.
              </p>
            </div>

            {/* Scrubbed chart */}
            <figure className="r-chart mt-14" aria-labelledby="regla-chart-cap">
              <div className="relative grid h-72 grid-cols-3 items-end gap-3 border-b border-line sm:gap-6 md:h-80">
                {/* 1:3 floor line */}
                <div className="r-floor pointer-events-none absolute inset-x-0 border-t border-dashed border-gold/60" style={{ bottom: `${(3 / SCALE) * 100}%` }} aria-hidden>
                  <span className="absolute -top-6 right-0 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-gold">Piso para escalar</span>
                </div>
                {bars.map((b) => (
                  <div key={b.ratio} className="relative flex h-full flex-col justify-end">
                    {b.to && (
                      <div
                        className="r-range absolute inset-x-0 rounded-t-md border border-b-0 border-dashed border-gold-hi/50 bg-gold-hi/10"
                        style={{ bottom: `${(b.value / SCALE) * 100}%`, height: `${((b.to - b.value) / SCALE) * 100}%` }}
                        aria-hidden
                      />
                    )}
                    <div
                      className={`r-bar w-full ${b.to ? "" : "rounded-t-md"} ${b.tone === "dim" ? "bg-dim" : b.tone === "gold" ? "bg-gold" : "bg-gold-hi"}`}
                      style={{ height: `${(b.value / SCALE) * 100}%` }}
                      aria-hidden
                    />
                  </div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3 sm:gap-6">
                {bars.map((b) => (
                  <div key={b.ratio}>
                    <p className={`font-mono text-lg tabular-nums sm:text-2xl ${b.tone === "dim" ? "text-mute" : "text-gold-hi"}`}>{b.ratio}</p>
                    <p className="mt-1 text-xs leading-snug text-mute sm:text-sm">{b.note}</p>
                  </div>
                ))}
              </div>
              <figcaption id="regla-chart-cap" className="sr-only">
                Comparación de retorno: 1 a 1 recupera lo invertido; 1 a 3 es el piso mínimo para escalar; de 1 a 5 hasta 1 a 10 en campañas bien trabajadas.
              </figcaption>
            </figure>

            <div className="mt-14 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
              <AuditButton from="rule13" label="Calcular mi Regla 1‑3" />
              <p className="text-sm text-mute">¿Tu cuenta llega al 1:3? Lo sabés en 30 segundos.</p>
            </div>
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <div className="r-phone mx-auto max-w-[19rem]">
              <PhoneVideo
                src="/media/regla-1-3.mp4"
                poster="/media/regla-1-3.jpg"
                label="La Regla 1‑3, explicada"
                caption="Así explicamos la Regla 1‑3"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
