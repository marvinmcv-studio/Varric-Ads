/**
 * Cursor — desktop-only (pointer: fine) gold dot + lagging ring.
 * Ring grows over a / button / [data-cursor="hover"] and shows `data-cursor-label` text when present.
 * Not rendered on touch devices or with reduced motion. The native cursor stays for text inputs.
 */
import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";

const HOVER_SEL = 'a, button, [role="button"], summary, label, select, [data-cursor="hover"], [data-cursor-label]';
const STYLE_ID = "varric-cursor-style";

export default function Cursor() {
  const [enabled] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches && !prefersReducedMotion());
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!enabled || !dot.current || !ring.current) return;
    const d = dot.current, r = ring.current, l = label.current!, f = fill.current!;
    const html = document.documentElement;

    if (!document.getElementById(STYLE_ID)) {
      const s = document.createElement("style");
      s.id = STYLE_ID;
      s.textContent = `html.has-cursor, html.has-cursor * { cursor: none !important; }
        html.has-cursor input, html.has-cursor textarea, html.has-cursor [contenteditable="true"] { cursor: text !important; }`;
      document.head.appendChild(s);
    }

    gsap.set([d, r], { xPercent: -50, yPercent: -50, autoAlpha: 0 });
    const dx = gsap.quickTo(d, "x", { duration: 0.12, ease: "power3.out" });
    const dy = gsap.quickTo(d, "y", { duration: 0.12, ease: "power3.out" });
    const rx = gsap.quickTo(r, "x", { duration: 0.55, ease: "power3.out" });
    const ry = gsap.quickTo(r, "y", { duration: 0.55, ease: "power3.out" });

    let visible = false;
    let hovering: Element | null = null;

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!visible) {
        visible = true;
        html.classList.add("has-cursor");
        gsap.set([d, r], { x: e.clientX, y: e.clientY });
        gsap.to([d, r], { autoAlpha: 1, duration: 0.3 });
      }
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
    };
    const over = (e: PointerEvent) => {
      const t = (e.target as Element | null)?.closest?.(HOVER_SEL) ?? null;
      if (t === hovering) return;
      hovering = t;
      const text = (t as HTMLElement | null)?.dataset?.cursorLabel ?? "";
      l.textContent = text;
      gsap.to(r, { scale: t ? (text ? 2.6 : 1.7) : 1, duration: 0.45, ease: "expo.out" });
      gsap.to(f, { scale: text ? 1 : 0, duration: 0.45, ease: "expo.out" });
      gsap.to(l, { autoAlpha: text ? 1 : 0, duration: 0.25 });
      gsap.to(d, { scale: t ? 0 : 1, duration: 0.3, ease: "power3.out" });
    };
    const leaveWin = () => {
      visible = false;
      gsap.to([d, r], { autoAlpha: 0, duration: 0.25 });
    };
    const down = () => gsap.to(r, { scale: "-=0.25", duration: 0.15, yoyo: true, repeat: 1 });

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    document.documentElement.addEventListener("pointerleave", leaveWin);
    window.addEventListener("pointerdown", down);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("pointerleave", leaveWin);
      window.removeEventListener("pointerdown", down);
      html.classList.remove("has-cursor");
      gsap.killTweensOf([d, r, l, f]);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[200]">
      <div ref={ring} className="fixed left-0 top-0 flex h-9 w-9 items-center justify-center rounded-full border border-gold/60">
        <span ref={fill} className="absolute inset-0 scale-0 rounded-full bg-gold" />
        <span ref={label} className="relative invisible whitespace-nowrap font-mono text-[0.32rem] font-medium uppercase tracking-[0.14em] text-ink opacity-0" />
      </div>
      <div ref={dot} className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-gold-hi" />
    </div>
  );
}
