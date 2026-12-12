/**
 * Masked line-rise headline for the case pages (same motion vocabulary as components/SplitHeadline) with two fixes
 * the case copy needs: trailing punctuation stays glued to its word ("ARQUITECTURA." never wraps or spaces the
 * period), and each mask has head-room so Spanish capitals keep their accents (Á, É, Ñ) inside the clip.
 */
import { createElement, Fragment, useLayoutEffect, useMemo, useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../../lib/motion";

type Tag = "h1" | "h2" | "h3" | "p";
type Word = { text: string; accent: boolean };

/** "El problema nunca fue *la arquitectura*." → words, punctuation pulled into the accent like their slides. */
export function words(text: string): Word[] {
  const glued = text.replace(/\*([.,:;!?]+)/g, "$1*");
  const out: Word[] = [];
  glued.split(/(\*[^*]+\*)/g).forEach((chunk) => {
    if (!chunk) return;
    const accent = chunk.startsWith("*") && chunk.endsWith("*");
    (accent ? chunk.slice(1, -1) : chunk).split(/\s+/).filter(Boolean).forEach((w) => {
      if (/^[.,:;!?]+$/.test(w) && out.length) out[out.length - 1].text += w;
      else out.push({ text: w, accent });
    });
  });
  return out;
}

export default function Headline({ text, as = "h2", className = "", id, play, delay = 0 }: {
  text: string; as?: Tag; className?: string; id?: string; /** true = play on mount; undefined = on scroll */ play?: boolean; delay?: number;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const list = useMemo(() => words(text), [text]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const inners = Array.from(el.querySelectorAll<HTMLElement>("[data-w]"));
      const tops = inners.map((n) => (n.parentElement as HTMLElement).offsetTop);
      const lines = Array.from(new Set(tops)).sort((a, b) => a - b);
      gsap.set(inners, { yPercent: 118, rotate: 3 });
      const tl = gsap.timeline({ paused: true });
      inners.forEach((n, i) => {
        const inLine = tops.slice(0, i).filter((t) => t === tops[i]).length;
        tl.to(n, { yPercent: 0, rotate: 0, duration: 1.25, ease: "expo.out" }, delay + lines.indexOf(tops[i]) * 0.09 + inLine * 0.035);
      });
      if (play) tl.play();
      else ScrollTrigger.create({ trigger: el, start: "top 86%", once: true, onEnter: () => tl.play() });
    }, el);
    return () => ctx.revert();
  }, [text, play, delay]);

  const kids = list.map((w, i) => (
    <Fragment key={i}>
      <span aria-hidden="true" style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", padding: "0.16em 0.04em 0.1em", margin: "-0.16em -0.04em -0.1em" }}>
        <span data-w style={{ display: "inline-block", transformOrigin: "0% 100%", willChange: "transform" }}>{w.accent ? <em>{w.text}</em> : w.text}</span>
      </span>
      {i < list.length - 1 ? " " : null}
    </Fragment>
  ));
  return createElement(as, { ref, id, className, "aria-label": text.replace(/\*/g, "") }, kids);
}
