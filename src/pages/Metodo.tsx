// OWNER: services agent. /metodo — "La Regla 1‑3."
import { useRef } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { useGsap } from "../lib/useIsomorphicGsap";
import { AutoVideo, Reel } from "../components/media/Video";
import { CtaClose, MaskLines, useRefreshOnFonts } from "./services/shared";
import RoasMeter from "./services/RoasMeter";
import ProcessTimeline from "./services/ProcessTimeline";
import RoasCheck from "./services/RoasCheck";
import "./services/services.css";

function Hero() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    const tl = gsap.timeline({ delay: 0.25, defaults: { ease: "expo.out" } });
    tl.from(".mh-title .ml-line", { yPercent: 110, rotate: 3, duration: 1.3, stagger: 0.1 })
      .fromTo(".mh-frame", { clipPath: "inset(100% 0% 0% 0% round 1.5rem)" }, { clipPath: "inset(0% 0% 0% 0% round 1.5rem)", duration: 1.6 }, 0.15)
      .from(".mh-eq > *", { yPercent: 100, opacity: 0, duration: 1.1, stagger: 0.12 }, 0.5)
      .from(".mh-lead > *", { y: 24, opacity: 0, duration: 1, stagger: 0.08 }, 0.6);
    gsap.fromTo(".mh-frame video", { scale: 1.12 }, { scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
  });
  return (
    <section ref={root} aria-labelledby="metodo-title" className="relative overflow-hidden bg-ink pb-20 pt-28 md:pb-28 md:pt-36">
      <div className="container-x grid items-end gap-12 px-5 md:px-10 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <h1 id="metodo-title" className="mh-title display"><MaskLines lines={["La Regla", "*1‑3*."]} /></h1>
          <p className="mh-eq mt-8 flex items-baseline gap-4 overflow-hidden font-display text-[clamp(2.4rem,5vw,4.5rem)] uppercase leading-none" aria-label="Invertís US$1, recuperás US$3">
            <span className="text-mute">US$1</span>
            <svg viewBox="0 0 64 16" className="w-[clamp(3rem,6vw,5rem)] text-gold" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path d="M0 8h60M53 2l7 6-7 6" /></svg>
            <span className="text-gold">US$3</span>
          </p>
          <div className="mh-lead mt-10 max-w-xl">
            <p className="text-xl font-bold leading-snug text-bone md:text-2xl">Por cada dólar que invertís, tenés que recuperar 3. Es el piso mínimo antes de escalar.</p>
            <p className="mt-4 text-[1.05rem] leading-relaxed text-mute">No es la meta. Es el piso. Así decidimos cuándo una campaña está lista para recibir más presupuesto, y cuándo todavía no.</p>
          </div>
        </div>
        <div className="lg:col-span-4 lg:col-start-9">
          <div className="mh-frame relative mx-auto aspect-[5/6] max-w-[24rem] overflow-hidden rounded-[1.5rem] bg-ink-3">
            <AutoVideo src="/media/loops/fundador-terraza.mp4" poster="/media/stills/svc-loop-fundador-terraza.jpg" label="El equipo de Varric explica la Regla 1‑3"
              className="absolute inset-0 h-full w-full object-cover object-bottom" />
          </div>
        </div>
      </div>
    </section>
  );
}

const causes = ["La entrega del servicio.", "La estrategia.", "El sistema de adquisición."];
function TooSoon() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.from(".ts-title .ml-line", { yPercent: 110, duration: 1.2, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: ".ts-title", start: "top 80%", once: true } });
    gsap.fromTo(".svc-strike", { "--strike": 0 }, { "--strike": 1, duration: 0.9, ease: "expo.inOut", scrollTrigger: { trigger: ".svc-strike", start: "top 75%", once: true } });
    gsap.from(".ts-cause", { yPercent: 100, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.12, scrollTrigger: { trigger: ".ts-causes", start: "top 80%", once: true } });
    gsap.fromTo(".ts-reel", { y: 90, rotate: 5 }, { y: -60, rotate: -2, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
  });
  return (
    <section ref={root} aria-labelledby="pronto-title" className="section theme-light overflow-hidden">
      <div className="container-x grid gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <h2 id="pronto-title" className="ts-title h1 text-balance"><MaskLines lines={["Escalar", "*demasiado pronto*."]} /></h2>
          <div className="mt-8 max-w-xl space-y-4 text-[1.1rem] leading-relaxed text-[#4a453c]" data-reveal>
            <p><strong className="text-ink">La mayoría de las campañas no fracasa por falta de presupuesto. Fracasa porque escala antes de tiempo.</strong></p>
            <p>Si invertís más de US$1.000 al mes y no tenés por lo menos 1 a 3, tenés un serio problema en tu sistema de marketing. Subir el presupuesto ahí solo agranda el problema.</p>
          </div>
          <p className="mt-12 text-2xl font-bold leading-snug text-ink md:text-3xl">El problema no suelen ser solo <span className="svc-strike text-[#6d675c]">los anuncios</span>. Es:</p>
          <ul className="ts-causes mt-6 space-y-1">
            {causes.map((c) => (
              <li key={c} className="overflow-hidden"><span className="ts-cause block font-display text-[clamp(2.4rem,5.5vw,4.75rem)] uppercase leading-[0.95] text-ink">{c}</span></li>
            ))}
          </ul>
          <p className="mt-8 max-w-md border-l-2 border-gold-ink pl-5 text-lg font-semibold text-ink">Por eso analizamos el negocio completo.</p>
        </div>
        <div className="lg:col-span-4 lg:col-start-9 lg:pt-24">
          <div className="ts-reel mx-auto max-w-[20rem]">
            <Reel src="/media/reels/regla-1-3.mp4" poster="/media/reels/regla-1-3.jpg" title="La Regla 1‑3, explicada" className="shadow-[0_40px_80px_-40px_#0008]" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Metodo() {
  useRefreshOnFonts();
  return (
    <>
      <Hero />
      <RoasMeter />
      <TooSoon />
      <ProcessTimeline />
      <RoasCheck />
      <CtaClose from="metodo" headline={<MaskLines lines={["Primero el 1:3.", "*Después* escalamos."]} />}
        video={{ src: "/media/wide/ads-manager.mp4", poster: "/media/wide/ads-manager.jpg" }} />
    </>
  );
}
