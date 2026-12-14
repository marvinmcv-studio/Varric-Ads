/**
 * Shared bits for /servicios and /metodo (OWNER: services agent).
 * Candidates to promote: `CtaClose` (3-part CTA → /auditoria), `fmtEs` (es-BO number formatting), `Icon`.
 */
import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "../../router/Router";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../../lib/motion";
import { useGsap } from "../../lib/useIsomorphicGsap";
import { track } from "../../lib/analytics";
import { cta } from "../../features/lead-funnel/funnel.config";
import { AutoVideo } from "../../components/media/Video";
import VMark from "../../components/brand/VMark";

/** "2443.49" → "2.443,49" (dot thousands, comma decimals — es-BO/PY). */
export function fmtEs(n: number, decimals = 0) {
  const fixed = Math.abs(n).toFixed(decimals);
  const [int, dec] = fixed.split(".");
  const withDots = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return (n < 0 ? "−" : "") + withDots + (dec ? "," + dec : "");
}
/** Parse "Bs 2.443,49" / "1.697" / "56" → number + decimals, so tickers can count to the exact printed figure. */
export function parseEs(s: string) {
  const m = s.match(/[\d.]+(,\d+)?/);
  if (!m) return { value: 0, decimals: 0, prefix: "", suffix: "" };
  const raw = m[0];
  const decimals = m[1] ? m[1].length - 1 : 0;
  const value = Number(raw.replace(/\./g, "").replace(",", "."));
  return { value, decimals, prefix: s.slice(0, m.index), suffix: s.slice((m.index ?? 0) + raw.length) };
}

type IconName = "arrow" | "arrowUp" | "check" | "heart" | "comment" | "send" | "bookmark" | "share" | "more" | "music" | "sound";
const paths: Record<IconName, ReactNode> = {
  arrow: <path d="M4 12h15M13 6l6 6-6 6" />,
  arrowUp: <path d="M7 17 17 7M8 7h9v9" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
  comment: <path d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.2A8 8 0 1 1 20 11.5Z" />,
  send: <path d="M21 3 10 14M21 3l-7 18-4-7-7-4 18-7Z" />,
  bookmark: <path d="M6 3h12v18l-6-4.5L6 21V3Z" />,
  share: <path d="M14 5l7 7-7 7v-4c-6 0-9 2-11 5 1-6 4-10 11-11V5Z" />,
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" />,
  music: <path d="M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm11-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />,
  sound: <path d="M4 9v6h4l5 4V5L8 9H4Zm13-1a5 5 0 0 1 0 8" />,
};
/** One authored icon family: 24px grid, 1.6 stroke, round caps. */
export function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

/** Gold pill → /auditoria (the ad landing with the calculator). */
export function AuditLink({ from, label = cta.before.button, className = "" }: { from: string; label?: string; className?: string }) {
  return (
    <Link to="/auditoria" onClick={() => track("cta_clicked", { from, target: "audit" })}
      className={`btn btn-gold group min-h-12 justify-center ${className}`}>
      {label}
      <Icon name="arrow" className="size-5 transition-transform duration-500 group-hover:translate-x-1" />
    </Link>
  );
}

/** Underlined text link with arrow, for case references. */
export function TextLink({ to, children, className = "" }: { to: string; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={`group inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-1 underline-offset-[0.3em] transition-colors hover:decoration-2 ${className}`}>
      {children}
      <Icon name="arrowUp" className="size-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </Link>
  );
}

/**
 * Page close: the 3-part CTA (command · next step · reason) → /auditoria.
 * Headline left, a real clip framed right; the V mark draws in as the section arrives.
 */
export function CtaClose({ from, headline, video }: { from: string; headline: ReactNode; video: { src: string; poster: string } }) {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
    tl.fromTo(".cc-v path", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut" })
      .from(".ml-line", { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.08 }, 0.15)
      .from(".cc-body > *", { opacity: 0, y: 24, duration: 0.9, ease: "expo.out", stagger: 0.08 }, 0.5)
      .fromTo(".cc-media", { clipPath: "inset(18% 12% 18% 12%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.out" }, 0.2);
    gsap.fromTo(".cc-media video", { scale: 1.15 }, { scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
  });
  return (
    <section ref={root} aria-labelledby={`${from}-cta`} className="section relative overflow-hidden border-t border-line bg-ink">
      <div className="container-x grid items-end gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <VMark draw className="cc-v h-12 w-auto text-gold md:h-14" strokeWidth={3.4} />
          <h2 id={`${from}-cta`} className="h1 mt-8 text-balance">{headline}</h2>
          <div className="cc-body mt-10 max-w-xl border-l border-gold pl-6">
            <p className="text-xl font-bold leading-snug text-bone md:text-2xl">{cta.before.command}.</p>
            <p className="mt-3 text-lg leading-relaxed text-mute">{cta.before.next}</p>
            <p className="mt-3 text-lg leading-relaxed text-gold-hi">{cta.before.reason}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <AuditLink from={from} className="px-8 py-5 text-base" />
              <Link to="/casos" className="btn btn-ghost min-h-12 justify-center">Ver casos reales</Link>
            </div>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="cc-media relative aspect-[4/5] overflow-hidden rounded-[1.25rem] bg-ink-3 lg:aspect-[3/4]">
            <AutoVideo src={video.src} poster={video.poster} className="absolute inset-0 h-full w-full object-cover" />
          </div>
        </div>
      </div>
    </section>
  );
}

/** A headline whose lines rise from masks. Pass lines as an array; `*word*` = gold. */
export function MaskLines({ lines, className = "" }: { lines: string[]; className?: string }) {
  return (
    <>
      {lines.map((l, i) => (
        <span key={i} className={`-mt-[0.16em] block overflow-hidden pb-[0.06em] pt-[0.16em] ${className}`}>
          <span className="ml-line block">
            {l.split(/(\*[^*]+\*)/g).filter(Boolean).map((c, j) => c.startsWith("*") ? <em key={j}>{c.slice(1, -1)}</em> : <span key={j}>{c}</span>)}
          </span>
        </span>
      ))}
    </>
  );
}

/**
 * Web fonts (Bebas/Montserrat) can land after ScrollTrigger measured the page; headings reflow and every trigger below
 * ends up offset. Re-measure once fonts are ready and once more after late layout (images/video posters).
 */
export function useRefreshOnFonts() {
  useEffect(() => {
    let alive = true;
    const refresh = () => { if (alive) ScrollTrigger.refresh(); };
    document.fonts?.ready.then(refresh);
    const t = window.setTimeout(refresh, 1200);
    return () => { alive = false; window.clearTimeout(t); };
  }, []);
}
