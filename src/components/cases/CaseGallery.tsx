/**
 * /casos signature moment — pinned horizontal case reel.
 * Desktop (≥1024px, motion on): the section pins and vertical scroll drives a horizontal track of the 5 cases;
 * each frame's media drifts against the track (parallax), a gold progress line tracks position, hover/focus plays the clip.
 * Mobile / reduced motion / no JS: vertical stack of full-width cards, clips autoplay in view.
 */
import { useRef, useState } from "react";
import { cases, type CaseStudy } from "../../content/cases";
import { caseRoute } from "../../router/routes";
import { Link } from "../../router/Router";
import { gsap, prefersReducedMotion } from "../../lib/motion";
import { useGsap } from "../../lib/useIsomorphicGsap";
import Headline from "./Headline";
import HoverVideo from "./HoverVideo";
import Accent from "./Accent";
import { presentation } from "./presentation";
import { ArrowRight } from "./icons";
import "./cases.css";

function Panel({ c, index }: { c: CaseStudy; index: number }) {
  const [active, setActive] = useState(false);
  const pr = presentation(c.slug).panel;
  const hero = c.metrics[0];
  const on = () => setActive(true);
  const off = () => setActive(false);
  return (
    <Link to={caseRoute(c.slug)} className={`cg-panel cg-panel--${pr.kind} ${pr.slide ? "cg-panel--slide" : ""} group text-bone`} data-panel
      onMouseEnter={on} onMouseLeave={off} onFocus={on} onBlur={off}>
      <div className="cg-media">
        <div className={`absolute inset-y-0 ${pr.slide ? "inset-x-0" : "-inset-x-[7%]"}`} data-par={pr.slide ? undefined : ""}>
          <HoverVideo image={pr.image} video={pr.video} alt={pr.alt} active={active} eager={index < 2}
            className="cg-zoom h-full w-full" imgClassName={pr.crop ? "origin-bottom scale-[1.3]" : ""} />
        </div>
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-ink/55 to-transparent" aria-hidden="true" />
        <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-ink/85 px-3 py-1.5 text-xs font-semibold text-bone transition-opacity duration-500 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-visible:opacity-100" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-3 text-gold" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z" /></svg>
          {pr.kind === "wide" ? "En cámara" : "Video del caso"}
        </span>
      </div>
      <div className={`cg-cap flex flex-col ${pr.kind === "wide" ? "gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10" : "gap-5"}`}>
        <div className="min-w-0">
          <p className="text-sm font-bold uppercase tracking-[0.08em] text-bone">{c.client}<span className="ml-3 font-medium normal-case tracking-normal text-mute">{c.industry}</span></p>
          <h2 className="h3 mt-3 max-w-[18ch] text-balance"><Accent text={c.headline} /></h2>
        </div>
        <div className={`shrink-0 ${pr.kind === "wide" ? "lg:text-right" : ""}`}>
          <span className={`rule ${pr.kind === "wide" ? "lg:ml-auto" : ""}`} aria-hidden="true" />
          <p className="mt-3 flex flex-col">
            <span className="stat text-[clamp(3.75rem,6vw,6rem)] text-bone">{hero.value}</span>
            <span className="mt-1 text-sm font-medium text-mute">{hero.label}</span>
          </p>
          <span className={`cg-go mt-5 inline-flex items-center gap-2 text-sm font-semibold text-gold ${pr.kind === "wide" ? "lg:hidden" : ""}`}>
            Ver el caso <ArrowRight className="size-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function CaseGallery() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGsap(root, () => {
    const section = root.current, rail = track.current;
    if (!section || !rail) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      if (prefersReducedMotion()) return;
      section.classList.add("is-h");
      const dist = () => Math.max(0, rail.scrollWidth - window.innerWidth);
      const move = gsap.to(rail, {
        x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: section, pin: true, scrub: 0.8, start: "top top", end: () => `+=${dist()}`, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      gsap.fromTo("[data-cg-bar]", { scaleX: 0 }, { scaleX: 1, ease: "none",
        scrollTrigger: { trigger: section, start: "top top", end: () => `+=${dist()}`, scrub: true, invalidateOnRefresh: true } });
      gsap.utils.toArray<HTMLElement>("[data-panel]").forEach((panel) => {
        const par = panel.querySelector("[data-par]");
        if (par) gsap.fromTo(par, { xPercent: -6 }, { xPercent: 6, ease: "none",
          scrollTrigger: { trigger: panel, containerAnimation: move, start: "left right", end: "right left", scrub: true } });
        const cap = panel.querySelector(".cg-cap");
        if (cap) gsap.fromTo(cap, { autoAlpha: 0.15, x: 60 }, { autoAlpha: 1, x: 0, ease: "power2.out",
          scrollTrigger: { trigger: panel, containerAnimation: move, start: "left 95%", end: "left 45%", scrub: true } });
      });
      return () => section.classList.remove("is-h");
    });
    return () => mm.revert();
  });

  return (
    <section ref={root} aria-labelledby="casos-title" className="cg section relative pt-32 md:pt-40">
      <div className="cg-viewport">
        <div ref={track} className="cg-track">
          <header className="cg-intro">
            <Headline as="h1" id="casos-title" className="h1" text="Casos *reales*." play delay={0.25} />
            <span className="rule mt-8" aria-hidden="true" />
            <p className="lead mt-6 max-w-[30ch] text-bone">Cuando la estrategia cambia, los números también.</p>
            <p className="mt-4 max-w-[34ch] text-base leading-relaxed text-mute">Ropa, bienes raíces, arquitectura, salud y eventos. Cinco negocios reales, cinco rubros distintos.</p>
          </header>
          {cases.map((c, i) => <Panel key={c.slug} c={c} index={i} />)}
        </div>
        <div className="cg-progress mx-[clamp(1.25rem,5vw,4rem)] mt-10 h-px bg-line" aria-hidden="true">
          <div className="h-px origin-left bg-gold" data-cg-bar />
        </div>
      </div>
    </section>
  );
}
