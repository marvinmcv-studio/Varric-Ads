/**
 * Preloader — ≤1.6s intro: mono counter 0→100, gold hairline, wordmark, then a clip-path curtain wipe.
 * Skipped when already seen this session or with reduced motion.
 * Always announces completion through `varric:loaded` (see onSiteLoaded) so the hero can start its reveal.
 */
import { useLayoutEffect, useRef, useState } from "react";
import { gsap, getLenis, prefersReducedMotion } from "../lib/motion";
import { Wordmark } from "./Nav";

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
      tl.fromTo(mark.current, { yPercent: 110 }, { yPercent: 0, duration: 0.7, ease: "expo.out" }, 0)
        .to(n, {
          v: 100, duration: 1.0, ease: "power2.inOut",
          onUpdate: () => { if (count.current) count.current.textContent = String(Math.round(n.v)).padStart(3, "0"); },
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
      <div className="flex items-center justify-between font-mono text-[0.7rem] uppercase tracking-[0.2em] text-mute">
        <span>Meta Ads · TikTok Ads</span>
        <span>BO · PY</span>
      </div>
      <div className="overflow-hidden">
        <div ref={mark}><Wordmark className="text-[clamp(2.4rem,9vw,7rem)]" /></div>
      </div>
      <div>
        <div ref={line} className="mb-4 h-px origin-left bg-gold" />
        <div className="flex items-end justify-between">
          <span className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-mute">Regla 1‑3</span>
          <span ref={count} className="font-mono text-[clamp(2.5rem,7vw,5rem)] leading-none tabular-nums text-bone">000</span>
        </div>
      </div>
    </div>
  );
}
