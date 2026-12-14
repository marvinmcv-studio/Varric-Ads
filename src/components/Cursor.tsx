/**
 * Cursor (OWNER: shell agent) — desktop only (pointer: fine, no reduced motion).
 * A small gold dot + a lagging hairline ring. Modes:
 *   hover  — a / button / [data-cursor="hover"]: ring tightens, dot hides.
 *   label  — [data-cursor-label="Ver"]: ring becomes a solid gold disc with the label (e.g. over reels).
 *   play   — [data-cursor="play"] or a labelled <video>: solid gold disc with a play glyph.
 * The ring is drawn at full size and scaled down at rest, so the label renders crisp at scale 1.
 */
import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";

const HOVER_SEL = 'a, button, [role="button"], summary, label, select, [data-cursor="hover"]';
const LABEL_SEL = "[data-cursor-label]";
const PLAY_SEL = '[data-cursor="play"], video:not([aria-hidden="true"])';
const STYLE_ID = "varric-cursor-style";
const REST = 0.36; // 88px ring → ~32px at rest

type Mode = "none" | "hover" | "label" | "play";

export default function Cursor() {
  const [enabled] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches && !prefersReducedMotion());
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const play = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!enabled || !dot.current || !ring.current) return;
    const d = dot.current, r = ring.current, l = label.current!, p = play.current!, f = fill.current!;
    const html = document.documentElement;

    if (!document.getElementById(STYLE_ID)) {
      const s = document.createElement("style");
      s.id = STYLE_ID;
      s.textContent = `html.has-cursor, html.has-cursor * { cursor: none !important; }
        html.has-cursor input, html.has-cursor textarea, html.has-cursor [contenteditable="true"] { cursor: text !important; }`;
      document.head.appendChild(s);
    }

    gsap.set([d, r], { xPercent: -50, yPercent: -50, autoAlpha: 0 });
    gsap.set(r, { scale: REST });
    gsap.set([l, p], { autoAlpha: 0 });
    gsap.set(f, { scale: 0 });
    const dx = gsap.quickTo(d, "x", { duration: 0.1, ease: "power3.out" });
    const dy = gsap.quickTo(d, "y", { duration: 0.1, ease: "power3.out" });
    const rx = gsap.quickTo(r, "x", { duration: 0.5, ease: "power3.out" });
    const ry = gsap.quickTo(r, "y", { duration: 0.5, ease: "power3.out" });

    let visible = false;
    let current: Element | null = null;
    let mode: Mode = "none";

    const apply = (next: Mode, text = "") => {
      mode = next;
      const solid = next === "label" || next === "play";
      if (next === "label") l.textContent = text;
      gsap.to(r, { scale: solid ? 1 : next === "hover" ? 0.6 : REST, borderColor: solid ? "rgba(193,163,65,0)" : "rgba(193,163,65,0.7)", duration: 0.55, ease: "expo.out", overwrite: "auto" });
      gsap.to(f, { scale: solid ? 1 : 0, duration: 0.55, ease: "expo.out", overwrite: "auto" });
      gsap.to(l, { autoAlpha: next === "label" ? 1 : 0, duration: 0.25, overwrite: "auto" });
      gsap.to(p, { autoAlpha: next === "play" ? 1 : 0, duration: 0.25, overwrite: "auto" });
      gsap.to(d, { scale: next === "none" ? 1 : 0, duration: 0.3, ease: "power3.out", overwrite: "auto" });
    };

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
      const el = e.target as Element | null;
      if (!el?.closest) return;
      const lab = el.closest<HTMLElement>(LABEL_SEL);
      const ply = lab ? null : el.closest(PLAY_SEL);
      const hov = lab || ply ? null : el.closest(HOVER_SEL);
      const t = lab ?? ply ?? hov;
      if (t === current) return;
      current = t;
      if (lab) apply("label", lab.dataset.cursorLabel || "Ver");
      else if (ply) apply("play");
      else if (hov) apply("hover");
      else if (mode !== "none") apply("none");
    };
    const leaveWin = () => { visible = false; gsap.to([d, r], { autoAlpha: 0, duration: 0.25 }); };
    const down = () => gsap.to(f, { scale: mode === "label" || mode === "play" ? 0.88 : 0, duration: 0.15, yoyo: true, repeat: 1 });

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    html.addEventListener("pointerleave", leaveWin);
    window.addEventListener("pointerdown", down);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      html.removeEventListener("pointerleave", leaveWin);
      window.removeEventListener("pointerdown", down);
      html.classList.remove("has-cursor");
      gsap.killTweensOf([d, r, l, p, f]);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[210]">
      <div ref={ring} className="fixed left-0 top-0 flex size-[88px] items-center justify-center rounded-full border-[2.5px]" style={{ borderColor: "rgba(193,163,65,0.7)" }}>
        <span ref={fill} className="absolute inset-0 rounded-full bg-gold" />
        <span ref={label} className="relative font-sans text-[0.8rem] font-bold uppercase tracking-[0.12em] text-ink" />
        <span ref={play} className="absolute inset-0 grid place-items-center text-ink">
          <svg viewBox="0 0 24 24" className="size-6 translate-x-[2px]" fill="currentColor"><path d="M7 4.5v15l12.5-7.5z" /></svg>
        </span>
      </div>
      <div ref={dot} className="fixed left-0 top-0 size-1.5 rounded-full bg-gold-hi" />
    </div>
  );
}
