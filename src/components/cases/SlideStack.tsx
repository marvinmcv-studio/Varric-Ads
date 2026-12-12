/**
 * LIONS carousel slides (cases.ts media.images) as a deck that deals itself while you scroll: each slide rises
 * from below at its own speed and settles at a slight angle on top of the previous one. Beside it, the case's
 * closing lines. Mobile / reduced motion: slides stack vertically, no pin.
 */
import { useRef } from "react";
import type { CaseStudy } from "../../content/cases";
import { gsap, prefersReducedMotion } from "../../lib/motion";
import { useGsap } from "../../lib/useIsomorphicGsap";
import Headline from "./Headline";

const ANGLES = [-4, 3, -1.5];

export default function SlideStack({ c }: { c: CaseStudy }) {
  const root = useRef<HTMLElement>(null);
  const images = c.media.images ?? [];
  const lines = (c.closing ?? "").split(/(?<=\.)\s+/).filter(Boolean);
  const [lead, ...rest] = lines;

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const slides = gsap.utils.toArray<HTMLElement>("[data-slide]");
      const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-stack-pin]", start: "top top", end: () => `+=${window.innerHeight * 1.6}`, pin: true, scrub: 0.8, invalidateOnRefresh: true } });
      slides.forEach((s, i) => {
        if (i === 0) { tl.fromTo(s, { yPercent: 12, rotate: 0, scale: 0.94 }, { yPercent: 0, rotate: ANGLES[0], scale: 1, ease: "none", duration: 1 }, 0); return; }
        tl.fromTo(s, { yPercent: 130, rotate: ANGLES[i] * 4 }, { yPercent: 0, rotate: ANGLES[i], ease: "power2.out", duration: 1 }, i * 0.9)
          .to(slides.slice(0, i), { scale: `-=${0.04}`, filter: "brightness(0.55)", ease: "none", duration: 1 }, i * 0.9);
      });
      gsap.utils.toArray<HTMLElement>("[data-close-line]").forEach((l, i) => {
        tl.fromTo(l, { autoAlpha: 0.15 }, { autoAlpha: 1, ease: "none", duration: 0.6 }, 0.4 + i * 0.7);
      });
    });
    return () => mm.revert();
  });

  return (
    <section ref={root} aria-label={`Las slides del caso ${c.client}`} className="relative overflow-hidden border-t border-line">
      <div className="section lg:flex lg:h-[100svh] lg:items-center lg:py-0" data-stack-pin>
        <div className="container-x grid w-full items-center gap-14 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div>
            {lead && <Headline as="h2" className="h2 max-w-[13ch] text-balance" text={lead.replace(/^(.*?)(\S+ \S+)\.$/, "$1*$2*.")} />}
            <div className="mt-8 space-y-3">
              {rest.map((l, i) => (
                <p key={i} data-close-line className={`text-xl font-semibold md:text-2xl ${i === rest.length - 1 ? "text-gold" : "text-bone"}`}>{l}</p>
              ))}
            </div>
          </div>
          <div className="relative mx-auto grid w-full max-w-[25rem] gap-8 lg:block lg:aspect-[1086/1432] lg:max-w-[min(25rem,52vh)]">
            {images.map((img, i) => (
              <figure key={img.src} data-slide className="overflow-hidden rounded-[3px] shadow-[0_40px_80px_-35px_#000] ring-1 ring-line lg:absolute lg:inset-0"
                style={{ zIndex: i + 1, aspectRatio: "1086 / 1432" }}>
                <img src={img.src} alt={img.alt} loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
