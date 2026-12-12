/**
 * Cecilia's carousel (5 slides, 360px originals) shown at or below native size as a framed strip — never stretched.
 * Desktop: the strip drifts against scroll with alternating offsets. Mobile: native swipe with snap.
 */
import { useRef } from "react";
import type { CaseStudy } from "../../content/cases";
import { gsap, prefersReducedMotion } from "../../lib/motion";
import { useGsap } from "../../lib/useIsomorphicGsap";
import Headline from "./Headline";
import "./cases.css";

export default function CarouselStrip({ c }: { c: CaseStudy }) {
  const root = useRef<HTMLElement>(null);
  const images = c.media.images ?? [];

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      gsap.utils.toArray<HTMLElement>("[data-cs-card]").forEach((card, i) => {
        gsap.fromTo(card, { y: i % 2 ? 90 : -10, rotate: i % 2 ? 1.5 : -1.5 }, { y: i % 2 ? -30 : 40, rotate: 0, ease: "none",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
      });
    });
    return () => mm.revert();
  });

  return (
    <section ref={root} aria-labelledby="cs-title" className="theme-light section overflow-hidden">
      <div className="container-x grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
        <Headline as="h2" id="cs-title" className="h2 max-w-[12ch]" text="Así comunica *hoy*." />
        <p className="max-w-[36ch] text-base leading-relaxed text-[#4a453c] md:text-right" data-reveal>
          El carrusel que publicamos con Cecilia: contenido enfocado en la conversión.
        </p>
      </div>
      <ul className="cs-strip mt-14 flex gap-4 overflow-x-auto px-[clamp(1.25rem,5vw,4rem)] pb-6 md:mt-20 lg:justify-center lg:overflow-visible lg:px-0 lg:pb-16"
        tabIndex={0} aria-label="Carrusel de Ortiz Arquitectura, 5 slides">
        {images.map((img, i) => (
          <li key={img.src} className="w-[15rem] shrink-0" data-cs-card>
            <figure className="rounded-[3px] bg-[#fffdf8] p-2 shadow-[0_24px_48px_-28px_#0a090866] ring-1 ring-cream-2">
              <img src={img.src} alt={img.alt} loading="lazy" decoding="async" width={360} height={450} className="block h-auto w-full rounded-[2px]" />
            </figure>
            <p className="mt-3 text-xs font-semibold text-[#6b6458]" aria-hidden="true">{i + 1} / {images.length}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
