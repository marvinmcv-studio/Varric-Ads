/**
 * SplitHeadline — masked word-by-word headline reveal (OWNER: hero agent; reusable by any section).
 *
 *   <SplitHeadline as="h2" className="h2" text="La *Regla 1‑3* explicada" />          // reveals on scroll
 *   <SplitHeadline as="h1" className="display" text={h.text} trigger="manual" play={ready} />
 *
 * - `*accent*` segments render as <em> (gold serif italic via .display em / .h2 em).
 * - Each word sits in an overflow-hidden mask; words rise in with expo.out, staggered by visual line.
 * - Screen readers get the plain sentence via aria-label; split spans are aria-hidden.
 * - prefers-reduced-motion: rendered fully visible, no animation.
 */
import { createElement, Fragment, useLayoutEffect, useMemo, useRef, type CSSProperties } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../lib/motion";

type Tag = "h1" | "h2" | "h3" | "h4" | "p" | "div";

export type SplitHeadlineProps = {
  text: string;
  as?: Tag;
  className?: string;
  style?: CSSProperties;
  id?: string;
  /** "scroll" (default) reveals when the headline enters the viewport; "manual" waits for `play`. */
  trigger?: "scroll" | "manual";
  play?: boolean;
  delay?: number;
  /** Seconds between visual lines. Words within a line add a smaller offset. */
  lineStagger?: number;
  duration?: number;
};

type Word = { text: string; accent: boolean; tail?: string };

/** Parse "Descubrí cuánta plata está *perdiendo* tu publicidad" into words with accent flags. */
export function parseAccent(text: string): Word[] {
  const words: Word[] = [];
  text.split(/(\*[^*]+\*)/g).forEach((chunk) => {
    if (!chunk) return;
    const accent = chunk.startsWith("*") && chunk.endsWith("*");
    let body = accent ? chunk.slice(1, -1) : chunk;
    // Punctuation glued to the previous word ("*resultados*.") stays on its line instead of wrapping alone.
    const glued = !accent && words.length ? body.match(/^[^\s]+/) : null;
    if (glued) { const prev = words[words.length - 1]; prev.tail = (prev.tail ?? "") + glued[0]; body = body.slice(glued[0].length); }
    body.split(/\s+/).filter(Boolean).forEach((w) => words.push({ text: w, accent }));
  });
  return words;
}

export const stripAccent = (text: string) => text.replace(/\*/g, "");

export default function SplitHeadline({
  text, as = "h2", className, style, id, trigger = "scroll", play = false,
  delay = 0, lineStagger = 0.09, duration = 1.25,
}: SplitHeadlineProps) {
  const ref = useRef<HTMLElement | null>(null);
  const words = useMemo(() => parseAccent(text), [text]);
  const tween = useRef<gsap.core.Timeline | null>(null);

  // Build the (paused) reveal once per text.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const inners = Array.from(el.querySelectorAll<HTMLElement>("[data-split-inner]"));
    const ctx = gsap.context(() => {
      gsap.set(inners, { yPercent: 115, rotate: 4 });
      // Group words by visual line (offsetTop of their mask) for line-aware stagger.
      const tops = inners.map((n) => (n.parentElement as HTMLElement).offsetTop);
      const lines = Array.from(new Set(tops)).sort((a, b) => a - b);
      const tl = gsap.timeline({ paused: true });
      inners.forEach((n, i) => {
        const line = lines.indexOf(tops[i]);
        const inLine = tops.slice(0, i).filter((t) => t === tops[i]).length;
        tl.to(n, { yPercent: 0, rotate: 0, duration, ease: "expo.out" }, delay + line * lineStagger + inLine * 0.035);
      });
      tween.current = tl;
      if (trigger === "scroll") {
        ScrollTrigger.create({ trigger: el, start: "top 85%", once: true, onEnter: () => tl.play() });
      }
    }, el);
    return () => { tween.current = null; ctx.revert(); };
  }, [text, trigger, delay, lineStagger, duration]);

  useLayoutEffect(() => {
    if (trigger === "manual" && play) tween.current?.play();
  }, [play, trigger, text]);

  const children = words.map((w, i) => {
    const inner = w.accent ? <><em>{w.text}</em>{w.tail}</> : <>{w.text}{w.tail}</>;
    return (
      <Fragment key={i}>
      <span aria-hidden="true"
        style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top",
          paddingTop: "0.16em", marginTop: "-0.16em", paddingBottom: "0.12em", marginBottom: "-0.12em", paddingRight: w.accent ? "0.08em" : undefined,
          marginRight: w.accent ? "-0.08em" : undefined }}>
        <span data-split-inner style={{ display: "inline-block", transformOrigin: "0% 100%", willChange: "transform" }}>
          {inner}
        </span>
      </span>
      {i < words.length - 1 ? " " : null}
      </Fragment>
    );
  });

  return createElement(as, { ref, id, className, style, "aria-label": stripAccent(text) }, children);
}
