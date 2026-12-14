/**
 * Cream editorial spread: "El problema." / "Lo que hicimos." from cases.ts, with the case's real imagery
 * interleaved (clip-path reveal + scrubbed parallax). Without a second image, the summary carries the second row.
 */
import { useRef } from "react";
import type { CaseStudy } from "../../content/cases";
import { gsap, prefersReducedMotion } from "../../lib/motion";
import { useGsap } from "../../lib/useIsomorphicGsap";
import Headline from "./Headline";
import { presentation, type Still } from "./presentation";

function Figure({ s, className = "" }: { s: Still; className?: string }) {
  const tall = (() => { const [w, h] = s.ratio.split("/").map(Number); return h / w > 1.3; })();
  return (
    <figure className={`relative overflow-hidden rounded-[2px] bg-cream-2 ${tall ? "max-h-[46rem]" : ""} ${className}`} style={{ aspectRatio: tall ? "4 / 5" : s.ratio }} data-story-img>
      <img src={s.src} alt={s.alt} loading="lazy" decoding="async" className="absolute inset-x-0 -top-[8%] h-[116%] w-full object-cover" data-story-par />
    </figure>
  );
}

export default function CaseStory({ c }: { c: CaseStudy }) {
  const root = useRef<HTMLElement>(null);
  const [first, second] = presentation(c.slug).story;

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.utils.toArray<HTMLElement>("[data-story-img]").forEach((fig) => {
      gsap.fromTo(fig, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.out",
        scrollTrigger: { trigger: fig, start: "top 85%", once: true } });
      const img = fig.querySelector("[data-story-par]");
      if (img) gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: fig, start: "top bottom", end: "bottom top", scrub: true } });
    });
  });

  return (
    <section ref={root} aria-label={`La historia de ${c.client}`} className="theme-light section">
      <div className="container-x grid gap-16 md:gap-24">
        <div className="grid items-start gap-12 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-6 lg:col-span-5 md:pt-10">
            <Headline as="h2" className="h2" text="El *problema*." />
            <div className="mt-8 space-y-5 text-lg leading-relaxed text-[#3b372f] md:text-xl">
              {c.problem.map((p, i) => <p key={i} data-reveal className={i === 0 ? "font-semibold text-ink" : ""}>{p}</p>)}
            </div>
          </div>
          {first && <Figure s={first} className="md:col-span-6 md:col-start-7 lg:col-span-6 lg:col-start-7" />}
        </div>

        <div className="grid items-start gap-12 md:grid-cols-12 md:gap-10">
          <div className="order-2 md:order-1 md:col-span-5">
            {second ? <Figure s={second} className="md:max-w-[26rem]" /> : (
              <p className="h3 max-w-[16ch] text-balance text-ink" data-reveal>{c.summary}</p>
            )}
          </div>
          <div className="order-1 md:order-2 md:col-span-6 md:col-start-7 md:pt-10">
            <Headline as="h2" className="h2" text="Lo que *hicimos*." />
            <ol className="mt-10 space-y-8">
              {c.actions.map((a, i) => (
                <li key={i} className="grid grid-cols-[2.5rem_1fr] gap-4 border-t border-[#d6cdbb] pt-6" data-reveal data-reveal-delay={i * 0.06}>
                  <span className="stat text-[2.25rem] text-gold-ink" aria-hidden="true">{i + 1}</span>
                  <p className="text-lg leading-relaxed text-ink md:text-xl">{a}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
