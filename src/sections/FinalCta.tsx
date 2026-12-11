import { useRef } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { useGsap } from "../lib/useIsomorphicGsap";
import { emit, EVT } from "../lib/events";
import { track } from "../lib/analytics";
import { cta } from "../features/lead-funnel/funnel.config";
import { AuditButton } from "./parts/AuditButton";

/** Headline as words; `accent: true` → gold serif italic. Split so each word can rise from a mask. */
const words: { w: string; accent?: boolean }[] = [
  { w: "Cada" }, { w: "mes" }, { w: "sin" }, { w: "medir" }, { w: "es" }, { w: "un" }, { w: "mes" },
  { w: "pagando", accent: true }, { w: "de", accent: true }, { w: "más.", accent: true },
];

export default function FinalCta() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.from(".fc-w", {
      yPercent: 110, rotate: 4, stagger: 0.06, ease: "expo.out", duration: 1.2,
      scrollTrigger: { trigger: ".fc-head", start: "top 80%", once: true },
    });
    gsap.from(".fc-glow", { scale: 0.6, opacity: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: true } });
    gsap.from(".fc-body > *", { opacity: 0, y: 30, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".fc-body", start: "top 85%", once: true } });
  });

  return (
    <section ref={root} id="empezar" aria-labelledby="fc-title" className="section grain relative overflow-hidden border-t border-line">
      <div
        className="fc-glow pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[140vw] max-w-[1400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,var(--color-gold-lo),transparent)] opacity-30"
        aria-hidden
      />
      <div className="container-x relative flex min-h-[70vh] flex-col justify-center">
        <h2 id="fc-title" className="fc-head display text-balance text-[clamp(2.6rem,8.6vw,7.75rem)]">
          {words.map((x, i) => (
            <span key={i}>
              <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                <span className="fc-w inline-block">{x.accent ? <em>{x.w}</em> : x.w}</span>
              </span>
              {i < words.length - 1 && " "}
            </span>
          ))}
        </h2>

        <div className="fc-body mt-14 grid gap-10 md:mt-20 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="text-xl font-bold leading-snug text-bone md:text-2xl">{cta.before.command}.</p>
            <p className="mt-3 text-lg leading-relaxed text-mute">{cta.before.next}</p>
            <p className="mt-3 text-lg leading-relaxed text-gold-hi">{cta.before.reason}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row md:col-span-6 md:items-end md:justify-end">
            <AuditButton from="final" className="w-full px-8 py-5 text-base sm:w-auto" />
            <button
              type="button"
              className="btn btn-ghost min-h-12 w-full justify-center sm:w-auto"
              onClick={() => { track("cta_clicked", { from: "final", target: "akira" }); emit(EVT.openAkira); }}
            >
              Hablar con Akira
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
