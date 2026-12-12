/** "Siguiente caso": the next case's name set huge, with its media unmasking on scroll and playing on hover. */
import { useRef, useState } from "react";
import type { CaseStudy } from "../../content/cases";
import { caseRoute } from "../../router/routes";
import { Link } from "../../router/Router";
import { gsap, prefersReducedMotion } from "../../lib/motion";
import { useGsap } from "../../lib/useIsomorphicGsap";
import HoverVideo from "./HoverVideo";
import Accent from "./Accent";
import { presentation, nextCase } from "./presentation";
import { ArrowRight } from "./icons";

export default function NextCase({ c }: { c: CaseStudy }) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(false);
  const n = nextCase(c);
  const pr = presentation(n.slug).panel;

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.fromTo("[data-nc-media]", { clipPath: "inset(22% 18% 22% 18%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none",
      scrollTrigger: { trigger: root.current, start: "top 90%", end: "center 55%", scrub: 0.6 } });
    gsap.fromTo("[data-nc-name]", { xPercent: 12 }, { xPercent: 0, ease: "none",
      scrollTrigger: { trigger: root.current, start: "top bottom", end: "center 55%", scrub: 0.6 } });
  }, [c.slug]);

  return (
    <section ref={root} aria-label="Siguiente caso" className="section overflow-hidden border-t border-line">
      <Link to={caseRoute(n.slug)} className="group container-x grid items-center gap-10 md:grid-cols-[1.1fr_0.9fr] md:gap-16"
        onMouseEnter={() => setActive(true)} onMouseLeave={() => setActive(false)} onFocus={() => setActive(true)} onBlur={() => setActive(false)}>
        <div className="min-w-0">
          <p className="inline-flex items-center gap-3 text-base font-semibold text-mute">
            Siguiente caso <ArrowRight className="size-5 text-gold transition-transform duration-500 group-hover:translate-x-2" />
          </p>
          <p className="display mt-5 text-[clamp(3.6rem,9vw,9rem)] text-bone transition-colors duration-500 group-hover:text-gold-hi" data-nc-name>{n.client}</p>
          <p className="mt-4 text-sm text-mute">{n.industry}</p>
          <p className="h3 mt-6 max-w-[20ch] text-balance text-bone"><Accent text={n.headline} /></p>
        </div>
        <div className={`relative overflow-hidden rounded-[2px] ${pr.kind === "wide" ? "aspect-[16/10]" : "mx-auto aspect-[4/5] w-full max-w-[24rem]"}`} data-nc-media>
          <HoverVideo image={pr.image} video={pr.video} alt={pr.alt} active={active} className="h-full w-full transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
            imgClassName={pr.crop ? "origin-bottom scale-[1.3]" : ""} />
        </div>
      </Link>
    </section>
  );
}
