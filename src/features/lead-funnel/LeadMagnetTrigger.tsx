/**
 * Reusable upgrade for cold CTAs: instead of "Contactanos", offer the calculator.
 *   <LeadMagnetTrigger variant="inline" />  — compact card (fits in a column / under a section)
 *   <LeadMagnetTrigger variant="banner" />  — full-width strip
 * Clicking emits EVT.openAudit (AuditSection / AuditPage scroll to and focus the calculator).
 */
import "./funnel.css";
import { cta } from "./funnel.config";
import { emit, EVT } from "../../lib/events";
import { track } from "../../lib/analytics";
import { IconArrow } from "./ui";

export default function LeadMagnetTrigger({
  variant = "inline", className = "", placement = "unknown",
}: { variant?: "inline" | "banner"; className?: string; placement?: string }) {
  const open = () => {
    track("lead_magnet_trigger_clicked", { variant, placement });
    emit(EVT.openAudit);
  };

  if (variant === "banner") {
    return (
      <aside aria-label="Calculadora de la Regla 1‑3"
        className={`relative overflow-hidden rounded-xl border border-line bg-ink-2 px-6 py-7 sm:px-10 sm:py-9 ${className}`}>
        <span className="rule absolute left-6 top-0 sm:left-10" aria-hidden="true" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="h3 text-bone">{cta.before.command}.</p>
            <p className="mt-2 text-sm text-mute">{cta.before.next} {cta.before.reason}</p>
          </div>
          <button type="button" onClick={open} className="btn btn-gold min-h-11 shrink-0 justify-center">
            {cta.before.button} <IconArrow className="size-4" />
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside aria-label="Calculadora de la Regla 1‑3" className={`card relative p-6 ${className}`}>
      <p className="font-display text-3xl uppercase leading-none text-bone">¿Tus anuncios cumplen el <span className="text-gold">1 a 3</span>?</p>
      <p className="mt-3 text-base font-semibold leading-snug text-bone">{cta.before.command}.</p>
      <p className="mt-1 text-sm text-mute">{cta.before.reason}</p>
      <button type="button" onClick={open}
        className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-gold-hi underline decoration-gold-lo underline-offset-[6px] transition-colors hover:text-bone">
        {cta.before.button} <IconArrow className="size-4" />
      </button>
    </aside>
  );
}
