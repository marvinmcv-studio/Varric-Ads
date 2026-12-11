import { useId, useLayoutEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { emit, EVT } from "../lib/events";
import { track } from "../lib/analytics";
import { AuditButton } from "./parts/AuditButton";
import { Plus } from "./parts/icons";

const faqs = [
  {
    q: "¿Trabajan con TikTok Ads también?",
    a: "Sí. Gestionamos Meta Ads (Facebook e Instagram) y TikTok Ads. En la auditoría vemos cuál conviene para tu negocio. A veces es una sola plataforma, a veces las dos.",
  },
  {
    q: "¿Cuánto tengo que invertir como mínimo?",
    a: "No hay un número mágico. Tu inversión tiene que alcanzar para probar anuncios y medir qué vende. Si hoy tu presupuesto es chico, te lo decimos en la auditoría y te damos la guía de las 5 fugas para que avances por tu cuenta.",
  },
  {
    q: "¿Y si ya trabajé con otra agencia y no funcionó?",
    a: "Es más común de lo que pensás. Casi nunca el problema es solo el anuncio: es escalar antes de llegar a 1:3, no medir ventas o responder tarde los mensajes. En la auditoría te mostramos qué falló, con los datos de tu propia cuenta.",
  },
  {
    q: "¿Trabajan fuera de Bolivia y Paraguay?",
    a: "Nuestro foco es Bolivia y Paraguay. Conocemos el mercado, los costos y cómo compra la gente. Si estás en otro país, escribinos y te decimos con honestidad si te podemos ayudar.",
  },
  {
    q: "¿En cuánto tiempo veo resultados?",
    a: "Primero validamos, después escalamos. Las primeras semanas son para probar anuncios, medir y cortar lo que no vende hasta llegar a 1:3. No te prometemos milagros en 7 días. Te mostramos números reales cada semana.",
  },
  {
    q: "¿Qué es la Regla 1‑3?",
    a: "Por cada dólar que invertís en anuncios, tenés que recuperar tres. Es el piso mínimo antes de escalar. Las campañas bien trabajadas pueden llegar a 1:5 o incluso 1:10.",
  },
  {
    q: "¿Qué es Akira?",
    a: "Akira es nuestra recepcionista con inteligencia artificial. Responde a tus leads las 24 horas, contesta las preguntas frecuentes y te pasa los interesados listos para cerrar. Podés probarla ahora mismo en esta página.",
  },
  {
    q: "¿La auditoría tiene costo?",
    a: "No. La Auditoría 1‑3 es gratis. Si no encontramos al menos 3 fugas concretas en tu cuenta, te lo decimos y no te vendemos nada.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

function Item({ q, a, index }: { q: string; a: string; index: number }) {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const icon = useRef<HTMLSpanElement>(null);
  const opening = useRef(false);
  const id = useId();

  // Animate open after React un-hides the panel
  useLayoutEffect(() => {
    if (!open || !opening.current || !panel.current) return;
    opening.current = false;
    gsap.fromTo(panel.current, { height: 0, opacity: 0 }, { height: "auto", opacity: 1, duration: 0.6, ease: "expo.out" });
  }, [open]);

  const toggle = () => {
    const reduce = prefersReducedMotion();
    if (icon.current) gsap.to(icon.current, { rotate: open ? 0 : 45, duration: reduce ? 0 : 0.5, ease: "expo.out" });
    if (open) {
      if (reduce || !panel.current) return setOpen(false);
      gsap.to(panel.current, { height: 0, opacity: 0, duration: 0.4, ease: "expo.inOut", onComplete: () => setOpen(false) });
    } else {
      opening.current = !reduce;
      setOpen(true);
      track("faq_opened", { q });
    }
  };

  return (
    <li className="border-t border-line last:border-b">
      <h3>
        <button
          type="button"
          id={`${id}-btn`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={toggle}
          className="group grid min-h-16 w-full grid-cols-[2.5rem_1fr_auto] items-center gap-3 py-6 text-left md:grid-cols-[5rem_1fr_auto] md:py-8"
        >
          <span className="font-mono text-xs text-dim transition-colors group-hover:text-gold">{String(index + 1).padStart(2, "0")}</span>
          <span className="text-lg font-semibold leading-snug text-bone transition-colors group-hover:text-gold-hi md:text-2xl">{q}</span>
          <span ref={icon} className="grid size-11 place-items-center rounded-full border border-line text-mute transition-colors group-hover:border-gold group-hover:text-gold">
            <Plus />
          </span>
        </button>
      </h3>
      <div ref={panel} id={`${id}-panel`} role="region" aria-labelledby={`${id}-btn`} hidden={!open} className="overflow-hidden">
        <p className="max-w-[62ch] pb-8 pl-[3.25rem] pr-2 md:pr-14 text-base leading-relaxed text-mute md:pl-[5.75rem] md:text-lg">{a}</p>
      </div>
    </li>
  );
}

export default function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="container-x">
        <header className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow" data-reveal>— 06 / Preguntas</p>
            <h2 id="faq-title" className="h2 mt-6 max-w-[16ch] text-balance" data-reveal>
              Preguntas directas. <em>Respuestas claras.</em>
            </h2>
          </div>
          <div className="md:max-w-xs" data-reveal data-reveal-delay="0.1">
            <p className="text-mute">¿Tu duda no está acá? Akira te responde ahora, sin esperar.</p>
            <button
              type="button"
              className="btn btn-ghost mt-4 min-h-12"
              onClick={() => emit(EVT.openAkira, { prompt: "Tengo una pregunta sobre cómo trabajan" })}
            >
              Preguntarle a Akira
            </button>
          </div>
        </header>

        <ul className="mt-14 md:mt-20">
          {faqs.map((f, i) => <Item key={f.q} q={f.q} a={f.a} index={i} />)}
        </ul>

        <div className="mt-14 flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
          <p className="text-xl font-bold text-bone md:text-2xl">La forma más rápida de sacarte las dudas: ver tu propio número.</p>
          <AuditButton from="faq" className="w-full md:w-auto" />
        </div>
      </div>
    </section>
  );
}
