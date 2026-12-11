import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { useGsap } from "../lib/useIsomorphicGsap";
import { brand } from "../features/lead-funnel/funnel.config";
import { CtaRow } from "./parts/AuditButton";
import { PhoneVideo } from "./parts/PhoneVideo";
import { Tilt } from "./parts/Tilt";

/**
 * TODO(owner): add real, verifiable testimonials (with the client's permission).
 * The slot renders nothing while this array is empty — never ship invented quotes.
 */
const testimonials: { quote: string; name: string; business: string; city?: string }[] = [];

const facts = [
  { big: "+20", label: "lotes vendidos con Meta Ads", note: "Para una inmobiliaria. Anuncios que terminan en una firma, no en un like." },
  { big: String(brand.since), label: "gestionando inversión real", note: "Desde 2021 aprendiendo qué vende y qué quema plata en este mercado." },
  { big: "BO · PY", label: brand.countries.join(" y "), note: "Conocemos cómo compra la gente acá: por WhatsApp, y rápido." },
];

export default function Proof() {
  const root = useRef<HTMLElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const ambient = useRef<HTMLVideoElement>(null);

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    const n = { v: 0 };
    gsap.to(n, {
      v: 600, duration: 2.2, ease: "expo.out",
      scrollTrigger: { trigger: ".pf-num", start: "top 85%", once: true },
      onUpdate: () => { if (num.current) num.current.textContent = String(Math.round(n.v)); },
    });
    gsap.from(".pf-fact", { opacity: 0, y: 40, stagger: 0.12, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".pf-facts", start: "top 80%", once: true } });
    // Parallax: phones travel at different speeds
    gsap.utils.toArray<HTMLElement>(".pf-par").forEach((el) => {
      const d = Number(el.dataset.depth ?? 1);
      gsap.fromTo(el, { y: 80 * d }, { y: -80 * d, ease: "none", scrollTrigger: { trigger: ".pf-gallery", start: "top bottom", end: "bottom top", scrub: true } });
    });
    gsap.from(".pf-clip", { clipPath: "inset(18% 12% 18% 12% round 2.4rem)", opacity: 0, duration: 1.4, stagger: 0.15, ease: "expo.out", scrollTrigger: { trigger: ".pf-gallery", start: "top 80%", once: true } });
  });

  // Ambient background loop: only plays while the section is on screen
  useEffect(() => {
    const v = ambient.current;
    if (!v || prefersReducedMotion()) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()));
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={root} id="resultados" aria-labelledby="resultados-title" className="section grain relative overflow-hidden">
      <video
        ref={ambient}
        className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-[0.07] blur-2xl"
        src="/media/dashboard-loop.mp4"
        muted
        playsInline
        loop
        preload="none"
        aria-hidden
        tabIndex={-1}
      />
      <div className="container-x relative">
        <p className="eyebrow" data-reveal>— 03 / Resultados</p>

        <div className="mt-6">
          <p className="pf-num font-mono font-medium leading-[0.85] tracking-[-0.04em] text-bone text-[clamp(4.25rem,17vw,15rem)]">
            US$<span ref={num} className="tabular-nums">600</span>K<span className="text-gold">+</span>
          </p>
          <div className="mt-6 grid gap-6 md:grid-cols-12">
            <h2 id="resultados-title" className="md:col-span-7" data-reveal>
              <span className="block font-serif text-3xl italic leading-tight text-gold-hi md:text-5xl">generados para clientes.</span>
              <span className="mt-3 block text-lg font-semibold text-bone md:text-xl">Lo medimos en ventas. No en likes ni en alcance.</span>
            </h2>
          </div>
        </div>

        <div className="mt-20 grid gap-16 lg:mt-28 lg:grid-cols-12 lg:gap-10">
          <ul className="pf-facts lg:col-span-5">
            {facts.map((f) => (
              <li key={f.label} className="pf-fact border-t border-line py-8 first:pt-8">
                <p className="font-mono text-4xl font-medium tabular-nums text-bone md:text-5xl">{f.big}</p>
                <p className="mt-2 text-sm font-bold uppercase tracking-[0.08em] text-gold">{f.label}</p>
                <p className="mt-3 max-w-[40ch] leading-relaxed text-mute">{f.note}</p>
              </li>
            ))}
          </ul>

          <div className="pf-gallery relative grid grid-cols-2 gap-4 sm:gap-8 lg:col-span-6 lg:col-start-7 lg:gap-10" style={{ perspective: "1200px" }}>
            <div className="pf-par mt-10" data-depth="0.6">
              <Tilt rest={-4}>
                <div className="pf-clip">
                  <PhoneVideo src="/media/resultados.mp4" poster="/media/resultados.jpg" label="Datos, no suposiciones" caption="Datos, no suposiciones" />
                </div>
              </Tilt>
            </div>
            <div className="pf-par" data-depth="1.2">
              <Tilt rest={3}>
                <div className="pf-clip">
                  <PhoneVideo src="/media/equipo.mp4" poster="/media/equipo.jpg" label="El equipo" caption="El equipo" />
                </div>
              </Tilt>
            </div>
          </div>
        </div>

        {testimonials.length > 0 && (
          <ul className="mt-24 grid gap-6 md:grid-cols-2" aria-label="Lo que dicen nuestros clientes">
            {testimonials.map((t) => (
              <li key={t.name} className="card p-8">
                <blockquote className="font-serif text-2xl italic leading-snug text-bone">“{t.quote}”</blockquote>
                <p className="mt-6 text-sm text-mute">
                  <span className="font-semibold text-bone">{t.name}</span> · {t.business}{t.city ? ` · ${t.city}` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}

        <CtaRow from="proof" command="¿Querés números así? Primero encontremos dónde se va tu plata." className="mt-24" />
      </div>
    </section>
  );
}
