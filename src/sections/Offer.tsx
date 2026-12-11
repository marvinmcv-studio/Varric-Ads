import { useRef } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { useGsap } from "../lib/useIsomorphicGsap";
import { capacity, cta } from "../features/lead-funnel/funnel.config";
import { AuditButton } from "./parts/AuditButton";
import { Check } from "./parts/icons";

const stack = [
  {
    name: "Meta Ads + TikTok Ads",
    what: "Gestión completa de campañas en Facebook, Instagram y TikTok.",
    solves: "Dejás de pagar por likes. Cada campaña se optimiza para mensajes y ventas.",
    tags: ["Facebook", "Instagram", "TikTok"],
  },
  {
    name: "Creativos que venden",
    what: "Videos verticales cortos, hechos para frenar el scroll y generar un mensaje.",
    solves: "Tu público no se cansa del mismo anuncio. El costo por mensaje no se dispara cada semana.",
    tags: ["Video vertical", "Ganchos", "Pruebas A/B"],
  },
  {
    name: "Embudo por WhatsApp + Akira",
    what: "Conversaciones guiadas y Akira, una recepcionista con IA que responde tus leads 24/7.",
    solves: "Ningún lead espera. Ni a las 3 de la mañana ni un domingo.",
    tags: ["WhatsApp", "IA 24/7", "Seguimiento"],
  },
  {
    name: "Píxel + API de Conversiones",
    what: "Instalamos y verificamos la medición de punta a punta.",
    solves: "Meta aprende quién te compra y sale a buscar más gente como esa.",
    tags: ["Píxel", "CAPI", "Eventos"],
  },
  {
    name: "Reportes por ventas",
    what: "Un reporte semanal con lo que importa: mensajes, ventas y costo por venta.",
    solves: "Sabés qué anuncio vende y cuál quema plata. Sin métricas de vanidad.",
    tags: ["Semanal", "Costo por venta"],
  },
  {
    name: "Escalado con 1:3 validado",
    what: "Subimos presupuesto solo cuando la cuenta ya recupera 3 por cada 1.",
    solves: "No escalás pérdidas. Escalás lo que ya funciona.",
    tags: ["Regla 1‑3", "Escala por etapas"],
  },
];

export default function Offer() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    const cards = gsap.utils.toArray<HTMLElement>(".o-card");
    // Each card recedes as the next one slides over it
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      gsap.to(card.querySelector(".o-inner"), {
        scale: 0.92, ease: "none",
        scrollTrigger: { trigger: next, start: "top bottom", end: "top 30%", scrub: true },
      });
      gsap.to(card.querySelector(".o-shade"), {
        opacity: 0.6, ease: "none",
        scrollTrigger: { trigger: next, start: "top bottom", end: "top 30%", scrub: true },
      });
    });
    gsap.from(".o-close > *", { opacity: 0, y: 40, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".o-close", start: "top 80%", once: true } });
  });

  return (
    <section ref={root} id="oferta" aria-labelledby="oferta-title" className="section">
      <div className="container-x">
        <header className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="eyebrow" data-reveal>— 04 / La oferta</p>
            <h2 id="oferta-title" className="h2 mt-6 text-balance" data-reveal>
              Sistema de Adquisición <em>1‑3</em>
            </h2>
          </div>
          <p className="lead md:col-span-5" data-reveal data-reveal-delay="0.1">
            No te vendemos anuncios sueltos. Armamos el sistema completo que convierte un clic en una venta. Y no escalamos hasta que los números lo justifiquen.
          </p>
        </header>

        <ol className="mt-16 md:mt-24" aria-label="Qué incluye el sistema">
          {stack.map((s, i) => (
            <li
              key={s.name}
              className="o-card sticky pb-6"
              style={{ top: `calc(5.5rem + ${i * 0.9}rem)`, zIndex: i + 1 }}
            >
              <article className="o-inner card relative origin-top overflow-hidden p-6 shadow-2xl shadow-black/60 md:p-10 lg:p-12">
                <div className="grid gap-6 md:grid-cols-12 md:gap-10">
                  <div className="md:col-span-1">
                    <span className="font-mono text-sm text-gold">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <div className="md:col-span-6">
                    <h3 className="display text-balance text-2xl sm:text-3xl lg:text-[2.6rem]">{s.name}</h3>
                    <p className="mt-4 max-w-[46ch] leading-relaxed text-mute">{s.what}</p>
                    <ul className="mt-6 flex flex-wrap gap-2" aria-label="Incluye">
                      {s.tags.map((t) => (
                        <li key={t} className="rounded-full border border-line px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-mute">{t}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="border-t border-line pt-6 md:col-span-5 md:border-l md:border-t-0 md:pl-10 md:pt-0">
                    <p className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-dim">Lo que resuelve</p>
                    <p className="mt-3 text-lg font-semibold leading-snug text-bone md:text-xl">{s.solves}</p>
                  </div>
                </div>
                <div className="o-shade pointer-events-none absolute inset-0 bg-ink opacity-0" aria-hidden />
              </article>
            </li>
          ))}
        </ol>

        {/* Risk reversal + scarcity + CTA */}
        <div className="o-close mt-16 grid gap-10 border-t border-line pt-12 md:mt-24 lg:grid-cols-12">
          <blockquote className="lg:col-span-7">
            <p className="font-serif text-3xl italic leading-[1.15] text-bone md:text-[2.75rem]">
              “Si en la auditoría no encontramos al menos 3 fugas concretas en tu cuenta, te lo decimos.{" "}
              <span className="text-gold-hi">Y no te vendemos nada.”</span>
            </p>
          </blockquote>
          <div className="lg:col-span-4 lg:col-start-9">
            <ul className="space-y-3 text-mute">
              {["Auditoría 1‑3 sin costo", "Revisamos tu cuenta en vivo, no una plantilla", "Te decimos qué arreglar primero, trabajes o no con nosotros"].map((t) => (
                <li key={t} className="flex gap-3"><Check className="mt-0.5 size-5 shrink-0 text-gold" />{t}</li>
              ))}
            </ul>
            <p className="mt-6 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.14em] text-mute">
              <span className="relative flex size-2" aria-hidden>
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-gold" />
              </span>
              Solo {capacity.newClientsPerMonth} {capacity.label}
            </p>
            <AuditButton from="offer" className="mt-6 w-full" />
            <p className="mt-3 text-sm text-dim">{cta.before.reason}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
