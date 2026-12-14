/** On-page lead magnet section (#auditoria): headline + 3-part CTA + what you get, and the calculator card. */
import { useEffect } from "react";
import { cta, pickHeadline } from "./funnel.config";
import { on, EVT } from "../../lib/events";
import { scrollToTarget } from "../../lib/motion";
import InteractiveLeadMagnet from "./InteractiveLeadMagnet";
import { Accent, IconCheck, withPeriod } from "./ui";
export { withPeriod };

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
      <div className="container-x grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 id="auditoria-h" className="h2 text-bone text-[clamp(2.6rem,4.6vw,4.4rem)]" data-reveal>
            <Accent text={withPeriod(h.text)} />
          </h2>
          <span className="rule mt-6" aria-hidden="true" data-reveal />
          <p className="lead mt-6" data-reveal data-reveal-delay="0.05">{h.sub}</p>

          <ul className="mt-8 grid gap-3" data-reveal data-reveal-delay="0.1">
            {GETS.map((g) => (
              <li key={g} className="flex gap-3 text-[0.95rem] text-bone">
                <IconCheck className="mt-0.5 size-5 shrink-0 text-gold" />
                {g}
              </li>
            ))}
          </ul>

          <div className="mt-8 border-t border-line pt-6" data-reveal data-reveal-delay="0.15">
            <p className="font-semibold text-bone">{cta.before.command}.</p>
            <p className="mt-1 text-[0.95rem] text-mute">{cta.before.next} {cta.before.reason}</p>
          </div>
        </div>

        <div data-reveal data-reveal-delay="0.1">
          <InteractiveLeadMagnet />
        </div>
      </div>
    </section>
  );
}
