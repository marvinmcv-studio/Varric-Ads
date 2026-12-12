/** The client on camera (their own reel, "ver con sonido") beside their pull quote from cases.ts. */
import { useRef } from "react";
import type { CaseStudy } from "../../content/cases";
import { Reel } from "../media/Video";
import { gsap, prefersReducedMotion } from "../../lib/motion";
import { useGsap } from "../../lib/useIsomorphicGsap";
import { Link } from "../../router/Router";
import { caseRoute } from "../../router/routes";
import { ArrowRight } from "./icons";

export default function Testimonial({ c, light = false, link = false }: { c: CaseStudy; light?: boolean; link?: boolean }) {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => {
    if (prefersReducedMotion() || !c.quote) return;
    gsap.fromTo("[data-t-reel]", { rotate: -4, yPercent: 10 }, { rotate: 2, yPercent: -6, ease: "none",
      scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
    gsap.from("[data-t-word]", { autoAlpha: 0.12, duration: 0.6, stagger: 0.025, ease: "none",
      scrollTrigger: { trigger: "[data-t-quote]", start: "top 80%", end: "bottom 55%", scrub: true } });
  });
  if (!c.quote || !c.media.reel) return null;
  const words = c.quote.text.split(" ");
  return (
    <section ref={root} aria-label={`${c.client}, en sus palabras`} className={`section overflow-hidden ${light ? "theme-light" : ""}`}>
      <div className="container-x grid items-center gap-14 md:grid-cols-[minmax(0,20rem)_1fr] md:gap-16 lg:grid-cols-[minmax(0,23rem)_1fr] lg:gap-24">
        <div className="mx-auto w-full max-w-[20rem] md:max-w-none" data-t-reel>
          <Reel src={c.media.reel.src} poster={c.media.reel.poster} title={c.media.reel.title} />
        </div>
        <figure>
          <span className={`stat block text-[7rem] leading-[0.6] ${light ? "text-gold-ink" : "text-gold"}`} aria-hidden="true">“</span>
          <blockquote data-t-quote className={`mt-4 text-[clamp(1.5rem,2.6vw,2.5rem)] font-medium leading-[1.3] tracking-[-0.01em] ${light ? "text-ink" : "text-bone"}`}>
            <p>{words.map((w, i) => <span key={i} data-t-word>{w}{i < words.length - 1 ? " " : ""}</span>)}</p>
          </blockquote>
          <figcaption className="mt-10 flex items-center gap-4">
            <span className={`h-[3px] w-10 ${light ? "bg-gold-ink" : "bg-gold"}`} aria-hidden="true" />
            <span className={`text-base font-semibold ${light ? "text-ink" : "text-bone"}`}>{c.quote.by}</span>
          </figcaption>
          {link && (
            <Link to={caseRoute(c.slug)} className={`group mt-10 inline-flex min-h-11 items-center gap-3 border-b-2 pb-1 text-base font-bold ${light ? "border-gold-ink text-ink" : "border-gold text-bone"}`}>
              Ver el caso completo <ArrowRight className="size-5 transition-transform duration-500 group-hover:translate-x-1.5" />
            </Link>
          )}
        </figure>
      </div>
    </section>
  );
}
