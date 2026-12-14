/**
 * Detail hero. Two compositions, chosen per case in presentation.ts:
 *  - "wide": full-bleed silent footage (wide/*.mp4) that unmasks from an inset frame, then drifts/zooms on scroll.
 *  - "composed": blurred backdrop of the case's own imagery, the vertical reel (ver con sonido) and an overlapping still.
 */
import { useRef } from "react";
import type { CaseStudy } from "../../content/cases";
import { Link } from "../../router/Router";
import { AutoVideo, Reel } from "../media/Video";
import { gsap, prefersReducedMotion } from "../../lib/motion";
import { useGsap } from "../../lib/useIsomorphicGsap";
import Headline from "./Headline";
import { presentation } from "./presentation";
import { ArrowLeft } from "./icons";

function Meta({ c }: { c: CaseStudy }) {
  return (
    <p className="text-sm font-bold uppercase tracking-[0.08em] text-bone md:text-base">
      {c.client}
      <span className="ml-3 font-medium normal-case tracking-normal text-mute">{c.industry}{c.city ? ` · ${c.city}` : ""}</span>
    </p>
  );
}

function Back() {
  return (
    <Link to="/casos" className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-bone/75 transition-colors hover:text-bone">
      <ArrowLeft className="size-4 transition-transform duration-500 group-hover:-translate-x-1" /> Todos los casos
    </Link>
  );
}

export default function CaseHero({ c }: { c: CaseStudy }) {
  const root = useRef<HTMLElement>(null);
  const pr = presentation(c.slug);

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    if (pr.hero.kind === "wide") {
      tl.fromTo("[data-hero-frame]", { clipPath: "inset(14% 10% 14% 10%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.8 }, 0.1)
        .fromTo("[data-hero-zoom]", { scale: 1.25 }, { scale: 1, duration: 2.2 }, 0.1);
      gsap.to("[data-hero-drift]", { yPercent: 14, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      gsap.to("[data-hero-copy]", { yPercent: -18, autoAlpha: 0.2, ease: "none", scrollTrigger: { trigger: root.current, start: "30% top", end: "bottom top", scrub: true } });
    } else {
      tl.fromTo("[data-hero-reel]", { clipPath: "inset(100% 0% 0% 0% round 1.75rem)", y: 60 }, { clipPath: "inset(0% 0% 0% 0% round 1.75rem)", y: 0, duration: 1.6 }, 0.25)
        ;
      const still = root.current?.querySelector("[data-hero-still]");
      if (still) tl.fromTo(still, { autoAlpha: 0, y: 90, rotate: -10 }, { autoAlpha: 1, y: 0, rotate: -5, duration: 1.6 }, 0.5);
      if (still) gsap.to(still, { yPercent: -22, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      gsap.to("[data-hero-backdrop]", { yPercent: 12, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    }
    tl.fromTo("[data-hero-fade]", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.08 }, 0.55);
  });

  if (pr.hero.kind === "wide" && c.media.wide) {
    const crop = `${pr.hero.crop ? "origin-bottom scale-[1.3]" : ""} ${pr.hero.focus ?? ""}`;
    return (
      <section ref={root} aria-labelledby="caso-title" className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden">
        <div className="absolute inset-0 -z-10" data-hero-frame>
          <div className="absolute inset-0" data-hero-drift>
            <div className="absolute inset-0" data-hero-zoom>
              <AutoVideo src={c.media.wide.src} poster={c.media.wide.poster} className={`h-full w-full object-cover ${crop}`} label={`${c.client}: video del caso`} />
            </div>
          </div>
          <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/55 to-ink/10" aria-hidden="true" />
          <div className="absolute inset-x-0 top-0 h-56 bg-linear-to-b from-ink via-ink/60 to-transparent" aria-hidden="true" />
        </div>
        <div className="section pb-14 pt-32 md:pb-20" data-hero-copy>
          <div className="container-x">
            <div data-hero-fade><Back /></div>
            <div className="mt-6" data-hero-fade><Meta c={c} /></div>
            <Headline as="h1" id="caso-title" className="h1 mt-5 max-w-[15ch] text-balance" text={c.headline} play delay={0.35} />
            <p className="lead mt-7 max-w-[46ch] text-bone/85" data-hero-fade>{c.summary}</p>
          </div>
        </div>
      </section>
    );
  }

  const composed = pr.hero.kind === "composed" ? pr.hero : null;
  return (
    <section ref={root} aria-labelledby="caso-title" className="relative isolate overflow-hidden">
      {composed && (
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <img src={composed.backdrop} alt="" className="absolute inset-[-10%] h-[120%] w-[120%] scale-110 object-cover opacity-45 blur-2xl" data-hero-backdrop />
          <div className="absolute inset-0 bg-linear-to-r from-ink via-ink/85 to-ink/50" />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-ink to-transparent" />
        </div>
      )}
      <div className="section pb-16 pt-28 md:pt-36">
        <div className="container-x grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
          <div>
            <div data-hero-fade><Back /></div>
            <div className="mt-6" data-hero-fade><Meta c={c} /></div>
            <Headline as="h1" id="caso-title" className="h1 mt-5 max-w-[13ch] text-balance" text={c.headline} play delay={0.3} />
            <p className="lead mt-7 max-w-[42ch] text-bone/85" data-hero-fade>{c.summary}</p>
          </div>
          {c.media.reel && (
            <div className="relative mx-auto w-full max-w-[19rem] sm:max-w-[21rem] lg:mr-6">
              {composed?.still && (
                <img src={composed.still.src} alt={composed.still.alt} data-hero-still
                  className="absolute -left-[42%] top-[18%] z-10 hidden w-[62%] rounded-[2px] shadow-[0_40px_80px_-30px_#000] ring-1 ring-line sm:block"
                  style={{ aspectRatio: composed.still.ratio }} />
              )}
              <div data-hero-reel>
                <Reel src={c.media.reel.src} poster={c.media.reel.poster} title={c.media.reel.title} />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
