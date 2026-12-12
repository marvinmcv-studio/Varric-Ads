/** Lightweight video helpers for the pillar visuals: muted, inline, preload none, play only while the pillar is active. */
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../../../lib/motion";

function useOnScreen(ref: React.RefObject<Element | null>) {
  const [on, set] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el); return () => io.disconnect();
  }, [ref]);
  return on;
}

export function PlayWhen({ active, src, poster, className = "", label }: { active: boolean; src: string; poster: string; className?: string; label?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const on = useOnScreen(ref);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    if (active && on && !prefersReducedMotion()) v.play().catch(() => {}); else v.pause();
  }, [active, on]);
  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" className={className}
    aria-label={label} aria-hidden={label ? undefined : true} />;
}

/** Cycles through a playlist every `every` ms while active (crossfade via poster swap). */
export function Playlist({ active, items, every = 6500, className = "" }: { active: boolean; items: { src: string; poster: string }[]; every?: number; className?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!active || prefersReducedMotion() || items.length < 2) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % items.length), every);
    return () => window.clearInterval(t);
  }, [active, items.length, every]);
  const it = items[i];
  return <PlayWhen key={it.src} active={active} src={it.src} poster={it.poster} className={`pl-fadein ${className}`} />;
}
