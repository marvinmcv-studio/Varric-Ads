/**
 * Shared motion runtime. ONE Lenis instance + GSAP ScrollTrigger, synced on a single RAF.
 * Sections import { gsap, ScrollTrigger, prefersReducedMotion } from here — never create their own Lenis.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let lenis: Lenis | null = null;

export function initMotion(): Lenis | null {
  if (lenis || prefersReducedMotion()) return lenis;
  document.documentElement.classList.add("js-motion");
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  // Generic reveal for any [data-reveal] element (stagger via data-reveal-delay in seconds)
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    once: true,
    onEnter: (els) =>
      gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.08,
        delay: (_i: number, el: Element) => Number((el as HTMLElement).dataset.revealDelay ?? 0) }),
  });
  return lenis;
}

export const getLenis = () => lenis;

/** Smooth-scroll to a selector or element; falls back to native. */
export function scrollToTarget(target: string | HTMLElement, offset = -24) {
  if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
  else (typeof target === "string" ? document.querySelector(target) : target)?.scrollIntoView({ behavior: "smooth" });
}

/** Re-scan [data-reveal] after a component mounts late (call in useEffect). */
export function refreshReveals() {
  if (!lenis) return;
  ScrollTrigger.refresh();
}

export { gsap, ScrollTrigger };
