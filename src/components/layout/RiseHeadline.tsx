/**
 * RiseHeadline (OWNER: shell agent) — masked word-rise headline, same API as components/SplitHeadline, with two fixes
 * the shell pages need (candidates to fold back into SplitHeadline):
 *  1. masks leave room ABOVE cap height, so uppercase accents (CALCULÁ, ASÍ, PÁGINA) are not clipped;
 *  2. punctuation after an accent ("*resultados*.") stays glued to its word instead of wrapping alone.
 */
import { createElement, Fragment, useLayoutEffect, useMemo, useRef, type CSSProperties } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../../lib/motion";

type Tag = "h1" | "h2" | "h3" | "p" | "div";
type Piece = { text: string; accent: boolean };
type Word = Piece[];

function parse(text: string): Word[] {
  const words: Word[] = [];
  let glue = false; // next piece continues the previous word (no whitespace between)
  text.split(/(\*[^*]+\*)/g).forEach((chunk) => {
    if (!chunk) return;
    const accent = chunk.startsWith("*") && chunk.endsWith("*");
    const body = accent ? chunk.slice(1, -1) : chunk;
    const parts = body.split(/(\s+)/);
    parts.forEach((p) => {
      if (!p) return;
      if (/^\s+$/.test(p)) { glue = false; return; }
      if (glue && words.length) words[words.length - 1].push({ text: p, accent });
      else words.push([{ text: p, accent }]);
      glue = true;
    });
    glue = !/\s$/.test(body);
  });
  return words;
}

export default function RiseHeadline({ text, as = "h2", className, style, id, delay = 0, lineStagger = 0.09, duration = 1.25 }: {
  text: string; as?: Tag; className?: string; style?: CSSProperties; id?: string; delay?: number; lineStagger?: number; duration?: number;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const words = useMemo(() => parse(text), [text]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const inners = Array.from(el.querySelectorAll<HTMLElement>("[data-rise]"));
      gsap.set(inners, { yPercent: 118, rotate: 3 });
      const tops = inners.map((n) => (n.parentElement as HTMLElement).offsetTop);
      const lines = Array.from(new Set(tops)).sort((a, b) => a - b);
      const tl = gsap.timeline({ paused: true });
      inners.forEach((n, i) => {
        const inLine = tops.slice(0, i).filter((t) => t === tops[i]).length;
        tl.to(n, { yPercent: 0, rotate: 0, duration, ease: "expo.out" }, delay + lines.indexOf(tops[i]) * lineStagger + inLine * 0.035);
      });
      ScrollTrigger.create({ trigger: el, start: "top 88%", once: true, onEnter: () => tl.play() });
    }, el);
    return () => ctx.revert();
  }, [text, delay, lineStagger, duration]);

  const children = words.map((w, i) => (
    <Fragment key={i}>
      <span aria-hidden="true" style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", padding: "0.16em 0.06em 0.1em 0", margin: "-0.16em -0.06em -0.1em 0" }}>
        <span data-rise style={{ display: "inline-block", transformOrigin: "0% 100%", willChange: "transform" }}>
          {w.map((p, j) => (p.accent ? <em key={j}>{p.text}</em> : <Fragment key={j}>{p.text}</Fragment>))}
        </span>
      </span>
      {i < words.length - 1 ? " " : null}
    </Fragment>
  ));
  return createElement(as, { ref, id, className, style, "aria-label": text.replace(/\*/g, "") }, children);
}
