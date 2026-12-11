import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../../lib/motion";
import { readLevel } from "./voice";

/** Reads a design token (CSS custom property) as an "r,g,b" triplet for canvas use. */
export function tokenRGB(name: string, fallback: [number, number, number]): [number, number, number] {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const m = /^#([0-9a-f]{6})$/i.exec(v);
  if (!m) return fallback;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * Small "living" gold orb drawn on a 2D canvas (cheap enough for the launcher + avatar).
 * Breathes on idle; wobbles with `voiceLevel` while Akira speaks/listens or when `active` (streaming).
 */
export default function AkiraOrb({ size = 46, active = false, className = "" }: { size?: number; active?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(size * dpr); c.height = Math.round(size * dpr);
    ctx.scale(dpr, dpr);
    const gold = tokenRGB("--color-gold", [193, 163, 65]);
    const hi = tokenRGB("--color-gold-hi", [230, 205, 122]);
    const lo = tokenRGB("--color-gold-lo", [125, 104, 38]);
    const ink = tokenRGB("--color-ink", [10, 9, 8]);
    const bone = tokenRGB("--color-bone", [244, 239, 228]);
    const rgba = (c3: number[], a: number) => `rgba(${c3[0]},${c3[1]},${c3[2]},${a})`;
    const R = size / 2;
    let level = 0;

    const draw = (t: number) => {
      const target = Math.max(readLevel(t * 1000), activeRef.current ? 0.35 + 0.25 * Math.sin(t * 9) ** 2 : 0);
      level += (target - level) * 0.18;
      ctx.clearRect(0, 0, size, size);
      ctx.save();
      // wobbly clip path (blob)
      const pts = 48;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2;
        const wob = 1 + (0.025 + level * 0.07) * Math.sin(a * 3 + t * 2.1) * Math.cos(a * 2 - t * 1.3);
        const r = (R - 1.5) * (0.94 + 0.03 * Math.sin(t * 1.4)) * wob;
        const x = R + Math.cos(a) * r, y = R + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.clip();
      // base
      const base = ctx.createRadialGradient(R * 0.8, R * 0.7, 0, R, R, R);
      base.addColorStop(0, rgba(lo, 1)); base.addColorStop(1, rgba(ink, 1));
      ctx.fillStyle = base; ctx.fillRect(0, 0, size, size);
      // moving light blobs
      ctx.globalCompositeOperation = "lighter";
      const blobs: [number, number, number, number[], number][] = [
        [0.9, 1.3, 0.0, hi, 0.75], [1.4, 0.8, 2.1, gold, 0.7], [0.7, 1.1, 4.2, bone, 0.25],
      ];
      for (const [fx, fy, ph, col, a] of blobs) {
        const x = R + Math.cos(t * fx + ph) * R * 0.42;
        const y = R + Math.sin(t * fy + ph * 1.3) * R * 0.42;
        const g = ctx.createRadialGradient(x, y, 0, x, y, R * (0.75 + level * 0.25));
        g.addColorStop(0, rgba(col, a * (0.8 + level * 0.4))); g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
      }
      ctx.globalCompositeOperation = "source-over";
      // specular + rim
      const spec = ctx.createRadialGradient(R * 0.62, R * 0.5, 0, R * 0.62, R * 0.5, R * 0.5);
      spec.addColorStop(0, rgba(bone, 0.55)); spec.addColorStop(1, rgba(bone, 0));
      ctx.fillStyle = spec; ctx.fillRect(0, 0, size, size);
      ctx.restore();
      ctx.beginPath(); ctx.arc(R, R, R - 1.5, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(hi, 0.35 + level * 0.4); ctx.lineWidth = 1; ctx.stroke();
    };

    if (prefersReducedMotion()) { draw(1.2); return; }
    let raf = 0; let visible = true;
    const loop = (ms: number) => { draw(ms / 1000); raf = requestAnimationFrame(loop); };
    const startLoop = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop); };
    const stopLoop = () => { cancelAnimationFrame(raf); raf = 0; };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) startLoop(); else stopLoop(); });
    io.observe(c);
    const onVis = () => (document.hidden ? stopLoop() : startLoop());
    document.addEventListener("visibilitychange", onVis);
    startLoop();
    return () => { stopLoop(); io.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, [size]);

  return <canvas ref={ref} aria-hidden="true" className={`block rounded-full ${className}`} style={{ width: size, height: size }} />;
}
