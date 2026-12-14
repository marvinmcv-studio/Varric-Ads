/**
 * Marquee — infinite ticker that reacts to scroll velocity (speeds up + skews, flips with scroll direction).
 *
 *   <Marquee items={["META ADS", "TIKTOK ADS"]} speed={60} direction="left" />
 *
 * `speed` is pixels per second at rest. Reduced motion: static row, no animation.
 * The moving track is aria-hidden; screen readers get the items once as a list.
 */
import { useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../lib/motion";
import { useGsap } from "../lib/useIsomorphicGsap";

export type MarqueeProps = {
  items: string[];
  speed?: number;
  direction?: "left" | "right";
  className?: string;
  /** Alternate filled / outlined items for rhythm. */
  outline?: boolean;
  label?: string;
};

function Star() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="mx-[0.45em] inline-block h-[0.42em] w-[0.42em] shrink-0 fill-gold align-middle">
      <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z" />
    </svg>
  );
}

export default function Marquee({ items, speed = 70, direction = "left", className = "", outline = true, label = "Servicios" }: MarqueeProps) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGsap(root, () => {
    const el = track.current;
    if (!el || prefersReducedMotion()) return;
    const half = el.scrollWidth / 2;
    const dir = direction === "left" ? -1 : 1;
    const loop = gsap.fromTo(el, { x: dir < 0 ? 0 : -half }, {
      x: dir < 0 ? -half : 0, duration: half / speed, ease: "none", repeat: -1,
    });
    // Park deep into the repeat so a negative timeScale (scrolling up) can loop backwards too.
    loop.totalTime(loop.duration() * 500);
    const skewTo = gsap.quickTo(el, "skewX", { duration: 0.5, ease: "power3.out" });
    let boost = 1;
    let sign = 1;
    ScrollTrigger.create({
      trigger: root.current, start: "top bottom", end: "bottom top",
      onUpdate: (self) => {
        const v = self.getVelocity();
        boost = 1 + Math.min(Math.abs(v) / 250, 6);
        sign = self.direction;
        skewTo(gsap.utils.clamp(-10, 10, (v / 220) * -dir));
      },
    });
    const tick = () => {
      boost += (1 - boost) * 0.06;
      loop.timeScale(boost * sign);
      if (Math.abs(boost - 1) < 0.02) skewTo(0);
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [items.join("|"), speed, direction]);

  const group = (copy: number) => (
    <div className="flex shrink-0 items-center" aria-hidden="true" key={copy}>
      {items.map((it, i) => (
        <span key={i} className="flex items-center whitespace-nowrap">
          <span className={outline && i % 2 === 1
            ? "text-transparent [-webkit-text-stroke:1px_var(--color-gold)]"
            : "text-bone"}>{it}</span>
          <Star />
        </span>
      ))}
    </div>
  );

  return (
    <div ref={root} className={`relative overflow-hidden border-y border-line bg-ink py-6 md:py-8 ${className}`}>
      <ul className="sr-only" aria-label={label}>
        {items.map((it) => <li key={it}>{it}</li>)}
      </ul>
      <div ref={track} className="flex w-max font-display text-[clamp(1.9rem,5.5vw,4.75rem)] font-extrabold uppercase leading-none tracking-[-0.01em] will-change-transform">
        {group(0)}{group(1)}
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-ink to-transparent md:w-40" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-ink to-transparent md:w-40" />
    </div>
  );
}
