/** Qualification gate: budget / authority / urgency as native radio groups styled as options (keyboard: arrows). */
import { useId } from "react";
import type { Qualification } from "./types";
import { qualificationOptions } from "./funnel.config";

const GROUPS: { key: keyof Qualification; legend: string; cols: string }[] = [
  { key: "budget", legend: "¿Cuánto invertís (o vas a invertir) por mes en anuncios?", cols: "sm:grid-cols-2" },
  { key: "authority", legend: "¿Cuál es tu rol?", cols: "sm:grid-cols-3" },
  { key: "urgency", legend: "¿Cuándo querés arreglar esto?", cols: "sm:grid-cols-3" },
];

export default function QualificationGate({
  value, onChange, showErrors,
}: {
  value: Partial<Qualification>;
  onChange: (patch: Partial<Qualification>) => void;
  showErrors: boolean;
}) {
  const uid = useId();
  return (
    <div className="grid gap-6">
      {GROUPS.map((g) => {
        const opts = qualificationOptions[g.key] as { value: string; label: string }[];
        const missing = showErrors && !value[g.key];
        return (
          <fieldset key={g.key} aria-invalid={missing || undefined} aria-describedby={missing ? `${uid}-${g.key}-err` : undefined}>
            <legend className="mb-3 text-sm font-semibold text-bone">{g.legend}</legend>
            <div className={`grid gap-2 ${g.cols}`}>
              {opts.map((o) => {
                const id = `${uid}-${g.key}-${o.value}`;
                return (
                  <div key={o.value}>
                    <input
                      id={id}
                      type="radio"
                      className="peer sr-only"
                      name={`${uid}-${g.key}`}
                      value={o.value}
                      checked={value[g.key] === o.value}
                      onChange={() => onChange({ [g.key]: o.value } as Partial<Qualification>)}
                    />
                    <label htmlFor={id} className={`vf-option h-full ${missing ? "vf-field-error" : ""}`}>{o.label}</label>
                  </div>
                );
              })}
            </div>
            {missing && <p id={`${uid}-${g.key}-err`} className="mt-2 text-xs text-loss">Elegí una opción.</p>}
          </fieldset>
        );
      })}
    </div>
  );
}
