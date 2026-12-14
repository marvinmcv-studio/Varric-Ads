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

let revealIO: IntersectionObserver | null = null;
let revealMO: MutationObserver | null = null;
let scanQueued = false;

function reveal(el: HTMLElement) {
  if (el.hasAttribute("data-revealed")) return;
  el.setAttribute("data-revealed", "");
  gsap.fromTo(el, { opacity: 0, y: 28 }, {
    opacity: 1, y: 0, duration: 1.1, ease: "expo.out",
    delay: Number(el.dataset.revealDelay ?? 0), clearProps: "transform",
  });
}

function scanReveals() {
  scanQueued = false;
  if (!revealIO) return;
  document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed]):not([data-reveal-watched])").forEach((el) => {
    el.setAttribute("data-reveal-watched", "");
    revealIO!.observe(el);
  });
}

/**
 * Generic fade-up for [data-reveal]. Uses IntersectionObserver + MutationObserver so elements
 * mounted at any time (lazy pages, route swaps, late components) are picked up automatically.
 */
export function setupReveals() {
  if (!lenis) return;
  if (!revealIO) {
    revealIO = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const el = e.target as HTMLElement;
        // Reveal when entering, or if it is already above the viewport (jumped past it).
        if (e.isIntersecting || e.boundingClientRect.bottom < 0) { revealIO!.unobserve(el); reveal(el); }
      }
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0 });
    revealMO = new MutationObserver(() => {
      if (scanQueued) return;
      scanQueued = true;
      requestAnimationFrame(scanReveals);
    });
    revealMO.observe(document.body, { childList: true, subtree: true });
  }
  scanReveals();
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
