/**
 * Counter — counts the numeric part of a metric string ("Bs 7.000+", "US$5,74", "−84%", "0 → 3") up from 0
 * when it scrolls into view, keeping prefix/suffix and Spanish formatting (1.234,56). The final value is always
 * in the DOM for screen readers and no-JS; the animated copy is aria-hidden and width-locked (no layout shift).
 */
import { useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../../lib/motion";
import { useGsap } from "../../lib/useIsomorphicGsap";

interface Parsed { before: string; after: string; value: number; decimals: number; grouped: boolean }

export function parseMetric(text: string): Parsed | null {
  const matches = Array.from(text.matchAll(/\d+(?:[.,]\d+)*/g));
  const m = matches[matches.length - 1];
  if (!m || m.index === undefined) return null;
  const token = m[0];
  const comma = token.lastIndexOf(",");
  const decimals = comma >= 0 ? token.length - comma - 1 : 0;
  const grouped = token.includes(".");
  const value = Number(token.replace(/\./g, "").replace(",", "."));
  return { before: text.slice(0, m.index), after: text.slice(m.index + token.length), value, decimals, grouped };
}

export function formatEs(n: number, decimals: number, grouped: boolean) {
  const [int, dec] = n.toFixed(decimals).split(".");
  const intOut = grouped ? int.replace(/\B(?=(\d{3})+(?!\d))/g, ".") : int;
  return dec ? `${intOut},${dec}` : intOut;
}

export default function Counter({ value, from = 0, className = "", scrub = false, duration = 1.6 }: { value: string; from?: number; className?: string; scrub?: boolean; duration?: number }) {
  const root = useRef<HTMLSpanElement>(null);
  const out = useRef<HTMLSpanElement>(null);
  const parsed = parseMetric(value);

  useGsap(root, () => {
    if (!parsed || !out.current || prefersReducedMotion()) return;
    const el = out.current;
    const state = { v: from };
    const render = () => { el.textContent = parsed.before + formatEs(state.v, parsed.decimals, parsed.grouped) + parsed.after; };
    render();
    if (scrub) {
      gsap.to(state, { v: parsed.value, ease: "none", onUpdate: render,
        scrollTrigger: { trigger: root.current, start: "top 85%", end: "top 35%", scrub: 0.6 } });
    } else {
      const tw = gsap.to(state, { v: parsed.value, duration, ease: "expo.out", paused: true, onUpdate: render });
      ScrollTrigger.create({ trigger: root.current, start: "top 90%", once: true, onEnter: () => tw.play() });
    }
  }, [value, from, scrub]);

  return (
    <span ref={root} className={`relative inline-block whitespace-nowrap ${className}`}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="invisible">{value}</span>
      <span ref={out} aria-hidden="true" className="absolute inset-y-0 left-0">{value}</span>
    </span>
  );
}
