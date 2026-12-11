/** On-page lead magnet section (#auditoria): headline + 3-part CTA + what you get, and the calculator card. */
import { useEffect } from "react";
import { cta, pickHeadline } from "./funnel.config";
import { on, EVT } from "../../lib/events";
import { scrollToTarget } from "../../lib/motion";
import InteractiveLeadMagnet from "./InteractiveLeadMagnet";
import { Accent, IconCheck } from "./ui";

export const GETS = [
  "Tu retorno real, comparado con la Regla 1‑3.",
  "Cuánta plata se te escapa por mes y por año.",
  "Cuáles de las 5 fugas tenés y por qué te cuestan.",
];

/** Scroll to the calculator and focus its first control (or the current step heading). */
export function focusCalculator(root: ParentNode = document) {
  const target = root.querySelector<HTMLElement>("#auditoria [data-autofocus]") ?? root.querySelector<HTMLElement>("#auditoria h3[tabindex]");
  target?.focus({ preventScroll: true });
}

export function useOpenAuditListener() {
  useEffect(() => on(EVT.openAudit, () => {
    scrollToTarget("#auditoria");
    window.setTimeout(() => focusCalculator(), 900);
  }), []);
}

export default function AuditSection() {
  useOpenAuditListener();
  const h = pickHeadline(typeof location !== "undefined" ? location.search : "");

  return (
    <section id="auditoria" aria-labelledby="auditoria-h" className="section relative overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 hairline" />
      <div className="container-x grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="eyebrow" data-reveal>— La calculadora</p>
          <h2 id="auditoria-h" className="h2 mt-5 text-bone text-[clamp(2rem,3.9vw,3.3rem)]" data-reveal>
            <Accent text={h.text} />
          </h2>
          <p className="lead mt-6" data-reveal data-reveal-delay="0.05">{h.sub}</p>

          <div className="mt-8 border-l border-line pl-5" data-reveal data-reveal-delay="0.1">
            <p className="font-semibold text-bone">{cta.before.command}.</p>
            <p className="mt-1 text-[0.95rem] text-mute">{cta.before.next}</p>
            <p className="mt-1 text-[0.95rem] text-mute">{cta.before.reason}</p>
          </div>

          <ul className="mt-8 grid gap-3" data-reveal data-reveal-delay="0.15">
            {GETS.map((g) => (
              <li key={g} className="flex gap-3 text-[0.95rem] text-bone">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-gold/50 text-gold-hi">
                  <IconCheck className="size-3" />
                </span>
                {g}
              </li>
            ))}
          </ul>
          <p className="mt-8 font-mono text-xs uppercase tracking-[0.18em] text-mute" data-reveal data-reveal-delay="0.2">
            Gratis · 30 segundos · sin llamadas
          </p>
        </div>

        <div data-reveal data-reveal-delay="0.1">
          <InteractiveLeadMagnet />
        </div>
      </div>
    </section>
  );
}
