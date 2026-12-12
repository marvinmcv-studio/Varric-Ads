/** Small shared UI primitives for the funnel: accent headlines, tweened numbers, tone colors, icons. */
import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import { gsap, prefersReducedMotion } from "../../lib/motion";
import { fmtUSD } from "./funnel.config";

/** Renders config strings like "Descubrí cuánta plata está *perdiendo*" with the accent word in <em>. */
export function Accent({ text }: { text: string }) {
  const parts = text.split(/\*(.+?)\*/g);
  return (
    <>
      {parts.map((p, i) => (i % 2 ? <em key={i}>{p}</em> : <Fragment key={i}>{p}</Fragment>))}
    </>
  );
}

/** Config headlines don't end with a period; v2 headings do (their carousel grammar). */
export const withPeriod = (t: string) => (/[.?!]\*?$/.test(t.trim()) ? t : `${t}.`);

/** Strip the *accent* markers (for aria labels, plain-text contexts). */
export const plain = (text: string) => text.replace(/\*/g, "");

/**
 * Number that tweens to `value` whenever it changes. Writes to textContent directly (no React re-render per frame).
 * `from` sets the starting value of the first tween (e.g. 0 for a count-up on mount).
 */
export function TweenNumber({
  value, format, duration = 0.9, from, className, style,
}: {
  value: number; format: (n: number) => string; duration?: number; from?: number; className?: string; style?: CSSProperties;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const cur = useRef<{ v: number }>({ v: from ?? value });
  const fmt = useRef(format);
  fmt.current = format;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || !Number.isFinite(value)) {
      cur.current.v = value;
      el.textContent = fmt.current(value);
      return;
    }
    const tw = gsap.to(cur.current, {
      v: value, duration, ease: "expo.out", overwrite: true,
      onUpdate: () => { el.textContent = fmt.current(cur.current.v); },
    });
    return () => { tw.kill(); };
  }, [value, duration]);

  return <span ref={ref} className={className} style={style}>{format(from ?? value)}</span>;
}

/** Continuous loss → gold → win color for a ROAS value (token-based via color-mix, no raw hex). */
export function roasTone(roas: number): string {
  if (!Number.isFinite(roas) || roas <= 1) return "var(--color-loss)";
  if (roas < 3) {
    const t = Math.round(((roas - 1) / 2) * 100);
    return `color-mix(in oklab, var(--color-gold-hi) ${t}%, var(--color-loss))`;
  }
  if (roas < 4) {
    const t = Math.round((roas - 3) * 100);
    return `color-mix(in oklab, var(--color-win) ${t}%, var(--color-gold-hi))`;
  }
  return "var(--color-win)";
}

export const fmtRoas = (r: number) => (Number.isFinite(r) ? (r >= 10 ? r.toFixed(0) : r.toFixed(1)) : "0").replace(".", ",");
/** fmtUSD from config renders "USD 1.800" with es-BO; the brand writes "US$1.800". */
export const money = (n: number) => fmtUSD(n).replace(/USD\s?/, "US$").replace(/\u00a0/g, "");

/** "1:3" ratio typography: a tight colon instead of wide monospaced spaces. */
export function RatioColon() {
  return <span className="mx-[0.12em] opacity-60">:</span>;
}

export const fmtInt = (n: number) => new Intl.NumberFormat("es-BO", { maximumFractionDigits: 0 }).format(Math.round(n));

/* ── Icons: one authored set, 1.6 stroke, 24 grid, currentColor ── */
type IconProps = { className?: string; title?: string };
const base = (title?: string) => ({
  viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const, "aria-hidden": title ? undefined : true, role: title ? "img" : undefined,
});
export const IconArrow = ({ className = "size-4", title }: IconProps) => (
  <svg {...base(title)} className={className}>{title && <title>{title}</title>}<path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const IconBack = ({ className = "size-4", title }: IconProps) => (
  <svg {...base(title)} className={className}>{title && <title>{title}</title>}<path d="M19 12H5M11 18l-6-6 6-6" /></svg>
);
export const IconLock = ({ className = "size-4", title }: IconProps) => (
  <svg {...base(title)} className={className}>{title && <title>{title}</title>}<rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></svg>
);
export const IconCheck = ({ className = "size-4", title }: IconProps) => (
  <svg {...base(title)} className={className}>{title && <title>{title}</title>}<path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
export const IconAlert = ({ className = "size-4", title }: IconProps) => (
  <svg {...base(title)} className={className}>{title && <title>{title}</title>}<path d="M12 4 2.8 19.5h18.4L12 4Z" /><path d="M12 10v4.5M12 17.2v.1" /></svg>
);
export const IconClose = ({ className = "size-4", title }: IconProps) => (
  <svg {...base(title)} className={className}>{title && <title>{title}</title>}<path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const IconChat = ({ className = "size-4", title }: IconProps) => (
  <svg {...base(title)} className={className}>{title && <title>{title}</title>}<path d="M4 18.5V6.8A2.8 2.8 0 0 1 6.8 4h10.4A2.8 2.8 0 0 1 20 6.8v6.4a2.8 2.8 0 0 1-2.8 2.8H8.5L4 18.5Z" /><path d="M8.5 9h7M8.5 12h4.5" /></svg>
);
export const IconCalendar = ({ className = "size-4", title }: IconProps) => (
  <svg {...base(title)} className={className}>{title && <title>{title}</title>}<rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
);
export const IconWhatsapp = ({ className = "size-4", title }: IconProps) => (
  <svg {...base(title)} className={className}>{title && <title>{title}</title>}<path d="M4 20l1.3-4A8 8 0 1 1 8.4 19L4 20Z" /><path d="M9 9.2c0 3 2.6 5.8 5.8 5.8l1-1.3-1.8-1-1 .9c-1-.4-2-1.4-2.4-2.4l.9-1-1-1.8L9 9.2Z" /></svg>
);
export const IconInstagram = ({ className = "size-4", title }: IconProps) => (
  <svg {...base(title)} className={className}>{title && <title>{title}</title>}<rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.2 6.8v.1" /></svg>
);
export const IconPrint = ({ className = "size-4", title }: IconProps) => (
  <svg {...base(title)} className={className}>{title && <title>{title}</title>}<path d="M7 9V3.5h10V9M7 17.5H4.5v-7A1.5 1.5 0 0 1 6 9h12a1.5 1.5 0 0 1 1.5 1.5v7H17" /><path d="M7 14h10v6.5H7z" /></svg>
);
export const IconSpark = ({ className = "size-4", title }: IconProps) => (
  <svg {...base(title)} className={className}>{title && <title>{title}</title>}<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" /></svg>
);
