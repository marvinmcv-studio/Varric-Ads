import { useId, useLayoutEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { emit, EVT } from "../lib/events";
import { track } from "../lib/analytics";
import { Plus } from "./parts/icons";
import SplitHeadline from "../components/SplitHeadline";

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
    a: "Es más común de lo que pensás. El problema no suele ser solo el anuncio: es la entrega del servicio, la estrategia o el sistema de adquisición. Por eso analizamos el negocio completo. En la auditoría te mostramos qué falló, con los datos de tu propia cuenta.",
  },
  {
    q: "¿Trabajan fuera de Bolivia y Paraguay?",
    a: "Nuestro foco es Bolivia y Paraguay. Conocemos el mercado, los costos y cómo compra la gente. Si estás en otro país, escribinos y te decimos con honestidad si te podemos ayudar.",
  },
  {
    q: "¿En cuánto tiempo veo resultados?",
    a: "Primero validamos, después escalamos. Las primeras semanas son para probar anuncios, medir y cortar lo que no vende hasta llegar a 1 a 3. La mayoría de las campañas no fracasa por falta de presupuesto: fracasa por escalar demasiado pronto.",
  },
  {
    q: "¿Qué es la Regla 1‑3?",
    a: "Por cada dólar que invertís en anuncios, tenés que recuperar tres. Es el piso mínimo antes de escalar. Hay campañas que hacen 1 a 5 o 1 a 10, cuando los anuncios están bien trabajados y el sistema está comprobado.",
  },
  {
    q: "¿Qué es Akira?",
    a: "Akira es nuestra recepcionista con inteligencia artificial. Responde a tus leads las 24 horas, contesta las preguntas frecuentes y te pasa los interesados listos para cerrar. Podés probarla ahora mismo en esta página.",
  },
  {
    q: "¿La auditoría tiene costo?",
    a: "No, es totalmente gratis. Hacemos una auditoría total de tu cuenta en 30 minutos máximo: vemos qué está fallando, qué podés cambiar y qué tenés que dejar de hacer. Si todo te hace sentido y vemos que podemos ayudarte, empezamos a escalar tu negocio.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

function Item({ q, a }: { q: string; a: string }) {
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
    <li className="border-t border-[#d9d0bf] last:border-b">
      <h3>
        <button
          type="button"
          id={`${id}-btn`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={toggle}
          className="group grid min-h-16 w-full grid-cols-[1fr_auto] items-center gap-4 py-6 text-left md:py-7"
        >
          <span className="text-lg font-bold leading-snug text-ink transition-colors group-hover:text-gold-ink md:text-[1.35rem]">{q}</span>
          <span ref={icon} className="grid size-11 place-items-center rounded-full border border-[#cfc6b4] text-ink transition-colors group-hover:border-gold-ink group-hover:bg-gold-ink group-hover:text-cream">
            <Plus />
          </span>
        </button>
      </h3>
      <div ref={panel} id={`${id}-panel`} role="region" aria-labelledby={`${id}-btn`} hidden={!open} className="overflow-hidden">
        <p className="max-w-[62ch] pb-8 pr-2 text-base leading-relaxed text-[#4a453c] md:pr-14 md:text-[1.05rem]">{a}</p>
      </div>
    </li>
  );
}

export default function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="section theme-light">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="container-x grid gap-12 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-16">
        <header className="md:sticky md:top-28 md:self-start">
          <SplitHeadline as="h2" id="faq-title" className="h1 text-ink" text="Preguntas *directas.*" />
          <p className="mt-6 max-w-[34ch] text-[1.05rem] leading-relaxed text-[#4a453c]" data-reveal>
            ¿Tu duda no está acá? Akira te responde ahora, sin esperar.
          </p>
          <button
            type="button"
            className="btn btn-ghost mt-6 min-h-12"
            onClick={() => emit(EVT.openAkira, { prompt: "Tengo una pregunta sobre cómo trabajan" })}
            data-reveal
          >
            Preguntarle a Akira
          </button>
        </header>

        <ul>
          {faqs.map((f) => <Item key={f.q} q={f.q} a={f.a} />)}
        </ul>
      </div>
    </section>
  );
}
