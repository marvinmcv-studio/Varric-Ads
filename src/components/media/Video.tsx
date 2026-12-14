/**
 * Video primitives. Everything is muted+inline, lazy (preload none) and only plays while on screen.
 *  <AutoVideo>  ambient/background loop.  <Reel> vertical reel with a "watch with sound" control.
 * Videos start buffering (preload="auto") once they come within about a screen of the viewport, so the
 * first frames are already there when they scroll in or get hovered, instead of loading from zero.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { prefersReducedMotion } from "../../lib/motion";
import { track } from "../../lib/analytics";

function useInView<T extends Element>(ref: React.RefObject<T | null>, margin = "200px") {
  const [inView, set] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: margin });
    io.observe(el); return () => io.disconnect();
  }, [ref, margin]);
  return inView;
}

/** Switch a lazy <video> to preload="auto" once it is near the viewport (or right away with `eager`). */
export function useWarmVideo(ref: React.RefObject<HTMLVideoElement | null>, eager = false, margin = "100% 0px") {
  useEffect(() => {
    const v = ref.current; if (!v) return;
    if (eager) { v.preload = "auto"; return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { v.preload = "auto"; io.disconnect(); } }, { rootMargin: margin });
    io.observe(v); return () => io.disconnect();
  }, [ref, eager, margin]);
}

export function AutoVideo({ src, poster, className = "", style, label, eager = false }: { src: string; poster?: string; className?: string; style?: CSSProperties; label?: string; eager?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const inView = useInView(ref);
  useWarmVideo(ref, eager);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    if (inView && !prefersReducedMotion()) v.play().catch(() => {}); else v.pause();
  }, [inView]);
  return <video ref={ref} className={className} style={style} src={src} poster={poster} muted loop playsInline preload={eager ? "auto" : "none"}
    aria-label={label} aria-hidden={label ? undefined : true} />;
}

export function Reel({ src, poster, title, className = "", rounded = "rounded-[1.75rem]" }: { src: string; poster: string; title: string; className?: string; rounded?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const inView = useInView(ref);
  useWarmVideo(ref);
  const [sound, setSound] = useState(false);
  const wasInView = useRef(false);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    // Pause only when the reel actually leaves the screen (not on the sound toggle itself).
    if (!inView) { if (wasInView.current) v.pause(); wasInView.current = false; return; }
    wasInView.current = true;
    if (!sound && !prefersReducedMotion()) v.play().catch(() => {});
  }, [inView, sound]);
  const playWithSound = () => {
    const v = ref.current; if (!v) return;
    // Some other reel may already be playing with sound: only one voice at a time.
    document.querySelectorAll("video").forEach((o) => { if (o !== v && !o.muted) { o.muted = true; } });
    v.muted = false; v.volume = 1; v.preload = "auto"; v.currentTime = 0; v.controls = true; setSound(true);
    v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); track("video_played", { title });
  };
  return (
    <figure className={`relative overflow-hidden bg-ink-3 ${rounded} ${className}`}>
      <video ref={ref} src={src} poster={poster} muted loop={!sound} playsInline preload="none" className="block aspect-[9/16] h-full w-full object-cover" aria-label={title} />
      {!sound && (
        <button type="button" onClick={playWithSound} className="group absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-full bg-ink/70 py-2 pl-2 pr-4 text-left text-sm font-semibold text-bone backdrop-blur-md transition hover:bg-ink/90"
          aria-label={`Ver con sonido: ${title}`}>
          <span className="grid size-9 place-items-center rounded-full bg-gold text-ink transition-transform duration-500 group-hover:scale-110">
            <svg viewBox="0 0 24 24" className="size-4 translate-x-px" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" /></svg>
          </span>
          <span className="truncate">{title}</span>
        </button>
      )}
    </figure>
  );
}
