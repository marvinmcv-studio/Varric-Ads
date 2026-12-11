import { useRef } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { useGsap } from "../lib/useIsomorphicGsap";
import { cta } from "../features/lead-funnel/funnel.config";
import { AuditButton } from "./parts/AuditButton";

const steps = [
  {
    title: "Auditoría 1‑3",
    tag: "Gratis · 30 minutos",
    body: "Revisamos tu cuenta, tus anuncios y cómo respondés los mensajes. Te decimos dónde se va la plata y qué arreglar primero.",
  },
  {
    title: "Plan y creativos",
    tag: "Estrategia + producción",
    body: "Armamos la estructura de campañas, instalamos la medición y grabamos los primeros videos. Conectamos WhatsApp y Akira.",
  },
  {
    title: "Lanzamiento y validación",
    tag: "Objetivo: llegar a 1:3",
    body: "Lanzamos con presupuesto controlado. Probamos, medimos y cortamos lo que no vende hasta que la cuenta recupere 3 por cada 1.",
  },
  {
    title: "Escalado con datos",
    tag: "Recién ahí",
    body: "Con el 1:3 validado, subimos el presupuesto por etapas. Cada aumento se justifica con ventas, no con intuición.",
  },
];

export default function Process() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.fromTo(".pr-fill", { scaleY: 0 }, {
      scaleY: 1, ease: "none", transformOrigin: "top",
      scrollTrigger: { trigger: ".pr-list", start: "top 65%", end: "bottom 65%", scrub: 0.5 },
    });
    gsap.utils.toArray<HTMLElement>(".pr-step").forEach((step) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: step, start: "top 65%", toggleActions: "play none none reverse" } });
      tl.fromTo(step.querySelector(".pr-dot"), { scale: 0.7, opacity: 0.5 }, { scale: 1, opacity: 1, duration: 0.6, ease: "expo.out" })
        .fromTo(step.querySelector(".pr-body"), { opacity: 0.35 }, { opacity: 1, duration: 0.8, ease: "expo.out" }, 0);
    });
  });

  return (
    <section ref={root} id="proceso" aria-labelledby="proceso-title" className="section bg-ink-2">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-10">
        <header className="self-start lg:sticky lg:top-28 lg:col-span-5">
          <p className="eyebrow" data-reveal>— 05 / Cómo trabajamos</p>
          <h2 id="proceso-title" className="h2 mt-6 text-balance" data-reveal>
            Primero validamos. <em>Después</em> escalamos.
          </h2>
          <p className="lead mt-6" data-reveal data-reveal-delay="0.1">
            Cuatro pasos. Ninguno se saltea. Así evitamos el error que hunde a la mayoría de las campañas: escalar antes de tiempo.
          </p>
          <div className="mt-10 hidden lg:block" data-reveal data-reveal-delay="0.2">
            <AuditButton from="process" label="Empezar por el paso 1" />
            <p className="mt-3 max-w-xs text-sm text-dim">{cta.before.next}</p>
          </div>
        </header>

        <ol className="pr-list relative lg:col-span-6 lg:col-start-7">
          {/* Track + scrubbed gold line */}
          <span className="absolute bottom-6 left-[11px] top-3 w-px bg-line" aria-hidden />
          <span className="pr-fill absolute bottom-6 left-[11px] top-3 w-px origin-top bg-gradient-to-b from-gold-hi to-gold" aria-hidden />
          {steps.map((s, i) => (
            <li key={s.title} className="pr-step relative pb-16 pl-14 last:pb-0 md:pb-24">
              <span className="pr-dot absolute left-0 top-1 grid size-6 place-items-center rounded-full border border-gold bg-ink" aria-hidden>
                <span className="size-2 rounded-full bg-gold-hi" />
              </span>
              <div className="pr-body">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-dim">
                  Paso {String(i + 1).padStart(2, "0")} <span className="text-gold">· {s.tag}</span>
                </p>
                <h3 className="display mt-4 text-3xl sm:text-4xl xl:text-5xl">{s.title}</h3>
                <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-mute">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="lg:hidden">
          <AuditButton from="process" label="Empezar por el paso 1" className="w-full" />
          <p className="mt-3 text-sm text-dim">{cta.before.next}</p>
        </div>
      </div>
    </section>
  );
}
