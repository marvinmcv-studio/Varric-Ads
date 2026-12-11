import { emit, EVT } from "../../lib/events";
import { track } from "../../lib/analytics";
import { cta } from "../../features/lead-funnel/funnel.config";
import { ArrowRight } from "./icons";

/** Primary CTA → routes to the lead magnet (calculator #auditoria). */
export function AuditButton({ from, label = cta.before.button, variant = "gold", className = "" }:
  { from: string; label?: string; variant?: "gold" | "ghost"; className?: string }) {
  return (
    <button
      type="button"
      className={`btn btn-${variant} group min-h-12 justify-center ${className}`}
      onClick={() => { track("cta_clicked", { from, target: "audit" }); emit(EVT.openAudit, { from }); }}
    >
      {label}
      <ArrowRight className="size-5 transition-transform duration-500 group-hover:translate-x-1" />
    </button>
  );
}

/** Compact 3-part CTA (command · next step · reason) used to close a section. */
export function CtaRow({ from, command = cta.before.command, className = "" }: { from: string; command?: string; className?: string }) {
  return (
    <div className={`flex flex-col gap-6 border-t border-line pt-8 md:flex-row md:items-end md:justify-between ${className}`}>
      <div className="max-w-xl">
        <p className="text-xl font-bold leading-snug text-bone md:text-2xl">{command}</p>
        <p className="mt-2 text-sm leading-relaxed text-mute">
          {cta.before.next} <span className="text-dim">{cta.before.reason}</span>
        </p>
      </div>
      <AuditButton from={from} className="w-full shrink-0 md:w-auto" />
    </div>
  );
}
