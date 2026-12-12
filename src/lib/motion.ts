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
  setupReveals();
  // Web fonts land after ScrollTrigger measures; re-measure once they settle.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.setTimeout(() => ScrollTrigger.refresh(), 1200);
  return lenis;
}

export const getLenis = () => lenis;

let revealTriggers: ScrollTrigger[] = [];
/** (Re)binds the generic fade-up for [data-reveal] elements not yet revealed. Called on init and after every page swap. */
export function setupReveals() {
  if (!lenis) return;
  revealTriggers.forEach((t) => t.kill());
  const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])"));
  if (!els.length) { revealTriggers = []; return; }
  revealTriggers = ScrollTrigger.batch(els, {
    start: "top 88%",
    once: true,
    onEnter: (batch) => {
      batch.forEach((el) => el.setAttribute("data-revealed", ""));
      gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.08,
        delay: (_i: number, el: Element) => Number((el as HTMLElement).dataset.revealDelay ?? 0) });
    },
  });
}

/** Smooth-scroll to a selector or element; falls back to native. */
export function scrollToTarget(target: string | HTMLElement, offset = -24) {
  if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
  else (typeof target === "string" ? document.querySelector(target) : target)?.scrollIntoView({ behavior: "smooth" });
}

/** Re-scan [data-reveal] after a component mounts late (call in useEffect). */
export function refreshReveals() {
  if (!lenis) return;
  setupReveals();
  ScrollTrigger.refresh();
}

export { gsap, ScrollTrigger };
