import { useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../lib/motion";
import { useGsap } from "../lib/useIsomorphicGsap";
import { CtaRow } from "./parts/AuditButton";
import { usd } from "./parts/Accent";

/** Illustrative leak example: US$1.000/mes con ROAS 1:1,2 vs. the Regla 1‑3 floor. */
const SPEND = 1000;
const ROAS = 1.2;
const MONTHLY_GAP = SPEND * 3 - SPEND * ROAS; // 1.800
const YEAR_GAP = MONTHLY_GAP * 12;            // 21.600

const pains = [
  {
    tag: "Botón “Promocionar”",
    title: "Pagás por likes, no por ventas.",
    body: "El botón “Promocionar” le pide a Meta alcance y reacciones. Meta te da exactamente eso: gente que mira, da like y sigue de largo. Nadie te escribe para comprar.",
    hit: "Muchos corazones. La caja, igual que el mes pasado.",
  },
  {
    tag: "WhatsApp sin responder",
    title: "Tus leads se enfrían mientras no contestás.",
    body: "Alguien ve tu anuncio a las 21:40, te escribe y recibe respuesta al otro día. Para entonces ya le compró a otro. Pagaste ese mensaje igual.",
    hit: "Cada mensaje sin respuesta en 5 minutos es un cliente que le escribe a tu competencia.",
  },
  {
    tag: "Sin Píxel ni medición",
    title: "Escalás a ciegas.",
    body: "Sin Píxel ni API de Conversiones, Meta no sabe quién te compró. Le muestra tu anuncio a curiosos. Duplicás el presupuesto y duplicás la pérdida.",
    hit: "Si no sabés qué anuncio vende, subir el presupuesto es apostar.",
  },
];

export default function Problem() {
  const root = useRef<HTMLElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const month = useRef<HTMLSpanElement>(null);

  useGsap(root, () => {
    if (prefersReducedMotion()) return;

    // Rows: clip-path wipe + hairline draw, each on its own trigger
    gsap.utils.toArray<HTMLElement>(".p-row").forEach((row) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 82%", once: true } });
      tl.from(row.querySelector(".p-line"), { scaleX: 0, transformOrigin: "left", duration: 1.2, ease: "expo.out" })
        .from(row.querySelector(".p-num"), { yPercent: 100, opacity: 0, duration: 0.9, ease: "expo.out" }, 0.1)
        .from(row.querySelector(".p-title"), { clipPath: "inset(0 0 100% 0)", y: 30, duration: 1.1, ease: "expo.out" }, 0.15)
        .from(row.querySelectorAll(".p-fade"), { opacity: 0, y: 16, duration: 0.9, stagger: 0.08, ease: "expo.out" }, 0.35);
    });

    // Money draining counter — scrubbed by scroll through the pain rows
    const render = (p: number) => {
      if (counter.current) counter.current.textContent = usd(YEAR_GAP * p);
      if (month.current) month.current.textContent = String(Math.max(1, Math.ceil(p * 12))).padStart(2, "0");
    };
    const drain = root.current?.querySelector<HTMLElement>(".p-drain");
    render(0);
    gsap.set(drain ?? [], { scaleX: 0 });
    ScrollTrigger.create({
      trigger: ".p-rows",
      start: "top 75%",
      end: "bottom 65%",
      scrub: 0.6,
      onUpdate: (self) => {
        render(self.progress);
        if (drain) gsap.set(drain, { scaleX: self.progress });
      },
    });
  });

  return (
    <section ref={root} id="problema" aria-labelledby="problema-title" className="section grain overflow-x-clip">
      <div className="container-x">
        <header className="grid gap-8 lg:grid-cols-12">
          <p className="eyebrow lg:col-span-12" data-reveal>— 01 / El problema</p>
          <div className="lg:col-span-10">
            <p className="font-serif text-2xl italic leading-tight text-mute md:text-4xl" data-reveal>
              La mayoría de las campañas no fracasa por falta de presupuesto.
            </p>
            <h2 id="problema-title" className="h2 mt-4 text-balance" data-reveal data-reveal-delay="0.1">
              Fracasa porque se escala <em>demasiado pronto.</em>
            </h2>
          </div>
          <p className="lead lg:col-span-6 lg:col-start-7" data-reveal data-reveal-delay="0.2">
            Antes de meterle más plata, hay tres fugas que se comen tu inversión. Se suman entre sí. Y cada mes las volvés a pagar.
          </p>
        </header>

        <div className="mt-16 grid gap-10 md:mt-24 lg:grid-cols-12 lg:gap-16">
          {/* Sticky "money leaking" panel */}
          <aside
            aria-label="Ejemplo ilustrativo de pérdida"
            className="sticky top-16 z-10 -mx-5 self-start border-y border-line bg-ink/90 px-5 py-4 backdrop-blur-md md:top-20 lg:top-28 lg:col-span-5 lg:mx-0 lg:rounded-3xl lg:border lg:bg-ink-2/80 lg:p-8"
          >
            <p className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-dim">
              Ejemplo: US$1.000/mes con ROAS 1:1,2
            </p>
            <div className="mt-2 flex items-end justify-between gap-4 lg:mt-6 lg:block">
              <p className="font-mono text-[2rem] font-medium leading-none tabular-nums text-loss sm:text-5xl lg:text-6xl xl:text-7xl">
                <span ref={counter}>{usd(YEAR_GAP)}</span>
              </p>
              <p className="pb-1 text-right font-mono text-xs uppercase tracking-[0.14em] text-mute lg:mt-3 lg:pb-0 lg:text-left">
                Mes <span ref={month} className="tabular-nums text-bone">12</span>/12
              </p>
            </div>
            <div className="mt-3 h-px w-full bg-line lg:mt-6" aria-hidden>
              <div className="p-drain h-px w-full origin-left bg-loss" />
            </div>
            <p className="mt-3 hidden text-sm leading-relaxed text-mute lg:mt-6 lg:block">
              Recuperás {usd(SPEND * ROAS)}. Con la Regla 1‑3 serían {usd(SPEND * 3)}.
              La diferencia, {usd(MONTHLY_GAP)} por mes, no aparece en ningún reporte. Pero la pagás igual.
            </p>
            <p className="mt-2 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-dim lg:mt-6">
              Lo que dejás sobre la mesa en 12 meses · ilustrativo
            </p>
          </aside>

          <ol className="p-rows lg:col-span-7">
            {pains.map((p, i) => (
              <li key={p.title} className="p-row relative pb-14 pt-8 md:pb-20 md:pt-10">
                <span className="p-line absolute inset-x-0 top-0 h-px bg-line" aria-hidden />
                <div className="flex items-baseline justify-between gap-4">
                  <span className="overflow-hidden">
                    <span className="p-num block font-mono text-sm text-gold">0{i + 1} / 03</span>
                  </span>
                  <span className="p-fade font-mono text-[0.7rem] uppercase tracking-[0.14em] text-dim">{p.tag}</span>
                </div>
                <h3 className="p-title display mt-5 text-balance text-[2rem] sm:text-5xl xl:text-6xl">{p.title}</h3>
                <p className="p-fade mt-6 max-w-[56ch] text-base leading-relaxed text-mute md:text-lg">{p.body}</p>
                <p className="p-fade mt-6 flex max-w-[56ch] gap-3 text-base font-semibold leading-snug text-bone md:text-lg">
                  <span className="mt-2.5 size-2 shrink-0 rounded-full bg-loss" aria-hidden />
                  {p.hit}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <CtaRow from="problem" className="mt-8" />
      </div>
    </section>
  );
}
