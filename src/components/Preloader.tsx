/**
 * Preloader — ≤1.6s intro: the V monogram draws itself, Bebas counter 0→100 on a gold hairline,
 * then a clip-path curtain wipe that hands over to the hero's particle field.
 * Skipped when already seen this session or with reduced motion.
 * Always announces completion through `varric:loaded` (see onSiteLoaded) so the hero can start its reveal.
 */
import { useLayoutEffect, useRef, useState } from "react";
import { gsap, getLenis, prefersReducedMotion } from "../lib/motion";
import Wordmark from "./brand/Wordmark";

const SEEN_KEY = "varric:preloaded";
export const LOADED_EVENT = "varric:loaded";

declare global { interface Window { __varricLoaded?: boolean } }

function markLoaded() {
  if (window.__varricLoaded) return;
  window.__varricLoaded = true;
  window.dispatchEvent(new Event(LOADED_EVENT));
}

/** Run `cb` once the intro is done (immediately if it already finished). Returns an unsubscribe. */
export function onSiteLoaded(cb: () => void): () => void {
  if (window.__varricLoaded) { cb(); return () => {}; }
  const h = () => cb();
  window.addEventListener(LOADED_EVENT, h, { once: true });
  return () => window.removeEventListener(LOADED_EVENT, h);
}

function shouldShow() {
  try { if (sessionStorage.getItem(SEEN_KEY)) return false; } catch { /* private mode */ }
  return !prefersReducedMotion();
}

export default function Preloader() {
  const [show] = useState(shouldShow);
  const [done, setDone] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const v = useRef<SVGSVGElement>(null);
  const alive = useRef(false);

  useLayoutEffect(() => {
    if (!show) { markLoaded(); return; }
    alive.current = true;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    // Lenis is created in App's effect (after ours) — stop it on the next frame.
    const raf = requestAnimationFrame(() => getLenis()?.stop());
    const n = { v: 0 };
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          try { sessionStorage.setItem(SEEN_KEY, "1"); } catch { /* ignore */ }
          html.style.overflow = "";
          getLenis()?.start();
          setDone(true);
        },
      });
      tl.fromTo(v.current?.querySelector("path") ?? {}, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.95, ease: "power2.inOut" }, 0)
        .fromTo(mark.current, { yPercent: 110 }, { yPercent: 0, duration: 0.7, ease: "expo.out" }, 0.15)
        .to(n, {
          v: 100, duration: 1.0, ease: "power2.inOut",
          onUpdate: () => { if (count.current) count.current.textContent = String(Math.round(n.v)); },
        }, 0)
        .fromTo(line.current, { scaleX: 0 }, { scaleX: 1, duration: 1.0, ease: "power2.inOut" }, 0)
        // Hero starts revealing while the curtain lifts, so the two motions overlap.
        .add(markLoaded, 1.05)
        .to(root.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.55, ease: "expo.inOut" }, 1.0);
    }, root);
    return () => {
      cancelAnimationFrame(raf);
      ctx.revert();
      html.style.overflow = "";
      getLenis()?.start();
      // StrictMode re-runs effects: only announce if we really unmounted mid-intro.
      alive.current = false;
      setTimeout(() => { if (!alive.current) markLoaded(); }, 0);
    };
  }, [show]);

  if (!show || done) return null;
  return (
    <div ref={root} role="status" aria-label="Cargando"
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-ink px-6 py-8 md:px-12 md:py-10"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}>
      <div className="overflow-hidden">
        <div ref={mark}><Wordmark mark={false} className="text-[clamp(1rem,1.6vw,1.25rem)]" /></div>
      </div>
      <svg ref={v} viewBox="0 0 100 88" fill="none" aria-hidden="true" className="mx-auto h-[min(26vh,40vw)] w-auto text-gold">
        <path d="M61 53.5L37 3H3L50 84L97 3H63L39 53.5" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="miter" strokeMiterlimit={10}
          pathLength={1} strokeDasharray={1} strokeDashoffset={1} />
      </svg>
      <div>
        <div ref={line} className="mb-3 h-px origin-left bg-gold" />
        <div className="flex items-end justify-between">
          <span className="text-[0.8rem] font-semibold text-mute">Estrategia · Sistemas · Resultados</span>
          <span ref={count} className="stat text-[clamp(3rem,8vw,6rem)] tabular-nums text-bone">0</span>
        </div>
      </div>
    </div>
  );
}
