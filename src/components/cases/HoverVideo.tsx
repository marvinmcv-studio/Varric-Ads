/**
 * Still image with a silent clip on top. Fine pointers: the clip plays while `active` (hover/focus of the parent).
 * Touch / small screens: plays while ≥55% in view. Muted, inline, buffers once near the viewport; reduced motion = still only.
 */
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../../lib/motion";
import { useWarmVideo } from "../media/Video";

const canHover = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

export default function HoverVideo({ image, video, alt, active, className = "", imgClassName = "", eager = false }: {
  image: string; video: string; alt: string; active: boolean; className?: string; imgClassName?: string; eager?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [hoverMode] = useState(canHover);
  useWarmVideo(ref, false, "50% 0px");

  useEffect(() => {
    if (hoverMode) return;
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio >= 0.55), { threshold: [0, 0.55, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, [hoverMode]);

  const shouldPlay = !prefersReducedMotion() && (hoverMode ? active : inView);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    if (shouldPlay) v.play().catch(() => {});
    else v.pause();
  }, [shouldPlay]);

  return (
    <div className={`relative overflow-hidden bg-ink-3 ${className}`}>
      <img src={image} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" className={`absolute inset-0 h-full w-full object-cover ${imgClassName}`} />
      <video ref={ref} src={video} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1}
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${imgClassName} ${playing && shouldPlay ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
}
