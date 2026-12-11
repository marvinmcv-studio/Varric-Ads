import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../../lib/motion";
import { track } from "../../lib/analytics";
import { Play } from "./icons";

type Props = {
  src: string;
  poster: string;
  label: string;          // accessible name + on-screen chip
  caption?: string;
  interactive?: boolean;  // shows "play with sound" button
  className?: string;
};

/**
 * Vertical reel inside a phone-like frame.
 * Muted looping preview plays only while on screen; the play button restarts it with sound + native controls.
 */
export function PhoneVideo({ src, poster, label, caption, interactive = true, className = "" }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const activeRef = useRef(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!activeRef.current && !prefersReducedMotion()) v.play().catch(() => {});
      } else v.pause();
    }, { threshold: 0.3 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const playWithSound = () => {
    const v = ref.current;
    if (!v) return;
    activeRef.current = true;
    setActive(true);
    v.muted = false;
    v.loop = false;
    v.controls = true;
    v.currentTime = 0;
    v.play().catch(() => {});
    track("video_played", { video: label });
  };

  return (
    <figure className={className}>
      <div className="relative rounded-[2.4rem] border border-line bg-ink-2 p-[7px] shadow-2xl shadow-black/70">
        <div className="relative aspect-[9/16] overflow-hidden rounded-[1.95rem] bg-ink">
          <video
            ref={ref}
            className="absolute inset-0 h-full w-full object-cover"
            src={src}
            poster={poster}
            muted
            playsInline
            loop
            preload="none"
            aria-label={label}
          />
          {!active && (
            <>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink/90 to-transparent" />
              <span className="pointer-events-none absolute left-1/2 top-2.5 h-5 w-20 -translate-x-1/2 rounded-full bg-ink" />
              {!caption && (
                <span className="pointer-events-none absolute bottom-4 left-4 right-4 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-bone">
                  {label}
                </span>
              )}
              {interactive && (
                <button
                  type="button"
                  onClick={playWithSound}
                  aria-label={`Reproducir con sonido: ${label}`}
                  className="group absolute inset-0 grid place-items-center"
                >
                  <span className="grid size-16 place-items-center rounded-full bg-bone/95 text-ink shadow-xl shadow-black/50 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-110 md:size-20">
                    <Play className="ml-1 size-6 md:size-7" />
                  </span>
                </button>
              )}
            </>
          )}
        </div>
      </div>
      {caption && <figcaption className="mt-4 font-mono text-xs uppercase tracking-[0.16em] text-mute">{caption}</figcaption>}
    </figure>
  );
}
