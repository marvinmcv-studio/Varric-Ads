/**
 * HoverVideo — silent loop that plays while its card is hovered/focused (fine pointers) or while on screen
 * (touch). Poster shows otherwise. Buffers once near the viewport, muted, inline. Candidate for components/media.
 *
 *   <HoverVideo src="/media/loops/diego.mp4" poster="/media/home/loop-diego.jpg" group />
 * With `group`, hover is taken from the closest ancestor with [data-hover-group] (the whole card link).
 */
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../../lib/motion";
import { useWarmVideo } from "../../components/media/Video";

export function HoverVideo({ src, poster, className = "", group = true }: { src: string; poster: string; className?: string; group?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useWarmVideo(ref, false, "50% 0px");
  useEffect(() => {
    const v = ref.current;
    if (!v || prefersReducedMotion()) return;
    const host = (group ? v.closest<HTMLElement>("[data-hover-group]") : null) ?? v.parentElement!;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const play = () => { v.play().catch(() => {}); };
    const pause = () => v.pause();
    if (fine) {
      host.addEventListener("pointerenter", play);
      host.addEventListener("pointerleave", pause);
      host.addEventListener("focusin", play);
      host.addEventListener("focusout", pause);
      return () => {
        host.removeEventListener("pointerenter", play); host.removeEventListener("pointerleave", pause);
        host.removeEventListener("focusin", play); host.removeEventListener("focusout", pause);
      };
    }
    const io = new IntersectionObserver(([e]) => (e.intersectionRatio > 0.6 ? play() : pause()), { threshold: [0, 0.6, 1] });
    io.observe(v);
    return () => io.disconnect();
  }, [group]);
  return <video ref={ref} className={className} src={src} poster={poster} muted loop playsInline preload="none" aria-hidden="true" />;
}
