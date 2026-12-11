/** Step 1 — "Tus números": 4 slider+number inputs, platform chips, live ROAS readout (the hook). */
import { useId, useState } from "react";
import type { CalculatorInputs, Platform } from "../types";
import { computeResult, targetRoas } from "../funnel.config";
import { IconLock, RatioColon, TweenNumber, fmtRoas, money, roasTone } from "../ui";

type NumKey = "monthlySpend" | "leadsPerMonth" | "closeRate" | "avgTicket";
interface FieldDef { key: NumKey; label: string; hint: string; min: number; max: number; hardMax: number; log: boolean; unit: "usd" | "pct" | "n" }

const FIELDS: FieldDef[] = [
  { key: "monthlySpend", label: "Inversión mensual en anuncios", hint: "Lo que pagás a Meta o TikTok por mes.", min: 50, max: 20000, hardMax: 1000000, log: true, unit: "usd" },
  { key: "leadsPerMonth", label: "Mensajes o leads por mes", hint: "Conversaciones de WhatsApp, formularios o DMs.", min: 1, max: 3000, hardMax: 100000, log: true, unit: "n" },
  { key: "closeRate", label: "De cada 100, ¿cuántos te compran?", hint: "Tu % de cierre. Si no sabés, estimá.", min: 0, max: 100, hardMax: 100, log: false, unit: "pct" },
  { key: "avgTicket", label: "Ticket promedio", hint: "Lo que deja una venta, en dólares.", min: 5, max: 20000, hardMax: 10000000, log: true, unit: "usd" },
];

const PLATFORMS: { value: Platform; label: string }[] = [
  { value: "meta", label: "Meta" },
  { value: "tiktok", label: "TikTok" },
  { value: "both", label: "Ambas" },
  { value: "none", label: "Todavía no invierto" },
];

const nice = (v: number) => {
  const a = Math.abs(v);
  const step = a < 100 ? 1 : a < 1000 ? 10 : a < 10000 ? 50 : 100;
  return Math.round(v / step) * step;
};
const toT = (f: FieldDef, v: number) => {
  const c = Math.min(f.max, Math.max(f.min, v));
  const t = f.log ? Math.log(c / f.min) / Math.log(f.max / f.min) : (c - f.min) / (f.max - f.min);
  return Math.round(t * 1000);
};
const fromT = (f: FieldDef, t: number) => {
  const x = t / 1000;
  const v = f.log ? f.min * Math.pow(f.max / f.min, x) : f.min + x * (f.max - f.min);
  return f.unit === "pct" ? Math.round(v) : Math.max(f.min, nice(v));
};
const fmtValue = (f: FieldDef, v: number) =>
  f.unit === "usd" ? money(v) : f.unit === "pct" ? `${Math.round(v)}%` : new Intl.NumberFormat("es-BO").format(Math.round(v));

function SliderField({ f, value, onChange }: { f: FieldDef; value: number; onChange: (v: number) => void }) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const t = toT(f, value);
  return (
    <div className="group">
      <label htmlFor={`${id}-n`} id={`${id}-l`} className="block text-sm font-semibold text-bone">{f.label}</label>
      <p id={`${id}-h`} className="mt-0.5 text-xs text-mute">{f.hint}</p>
      <div className="mt-1 flex items-center gap-4">
        <input
          className="vf-range min-w-0 flex-1"
          type="range"
          min={0}
          max={1000}
          step={1}
          value={t}
          style={{ ["--fill" as string]: `${t / 10}%` }}
          aria-labelledby={`${id}-l`}
          aria-valuetext={fmtValue(f, value)}
          onChange={(e) => { setDraft(null); onChange(fromT(f, Number(e.target.value))); }}
        />
        <div className="flex w-[6.5rem] shrink-0 items-center gap-1 sm:w-32">
          {f.unit === "usd" && <span className="font-mono text-sm text-mute" aria-hidden="true">US$</span>}
          <input
            id={`${id}-n`}
            className="vf-num"
            type="number"
            inputMode="numeric"
            min={f.key === "monthlySpend" ? 10 : 0}
            max={f.hardMax}
            step={1}
            aria-describedby={`${id}-h`}
            value={draft ?? String(Math.round(value))}
            data-autofocus={f.key === "monthlySpend" ? "" : undefined}
            onChange={(e) => {
              setDraft(e.target.value);
              const n = Number(e.target.value);
              if (e.target.value !== "" && Number.isFinite(n)) onChange(Math.min(f.hardMax, Math.max(0, n)));
            }}
            onBlur={() => setDraft(null)}
          />
          {f.unit === "pct" && <span className="font-mono text-sm text-mute" aria-hidden="true">%</span>}
        </div>
      </div>
    </div>
  );
}

export default function NumbersStep({
  inputs, onChange, onInteract,
}: {
  inputs: CalculatorInputs;
  onChange: (patch: Partial<CalculatorInputs>) => void;
  onInteract: () => void;
}) {
  const r = computeResult(inputs);
  const tone = roasTone(r.roas);
  const pct = Math.min(100, (r.roas / (targetRoas * 2)) * 100);
  const platLabel = useId();

  return (
    <div onPointerDownCapture={onInteract} onKeyDownCapture={onInteract} className="grid gap-7">
      <div>
        <p id={platLabel} className="text-sm font-semibold text-bone">¿Dónde anunciás?</p>
        <div role="group" aria-labelledby={platLabel} className="mt-3 flex flex-wrap gap-2">
          {PLATFORMS.map((p) => (
            <button key={p.value} type="button" className="vf-chip" aria-pressed={inputs.platform === p.value}
              onClick={() => onChange({ platform: p.value })}>
              {p.label}
            </button>
          ))}
        </div>
        {inputs.platform === "none" && (
          <p className="mt-2 text-xs text-mute">Poné lo que pensás invertir y lo que esperás. Igual te sirve el cálculo.</p>
        )}
      </div>

      <div className="grid gap-5">
        {FIELDS.map((f) => (
          <SliderField key={f.key} f={f} value={inputs[f.key]} onChange={(v) => onChange({ [f.key]: v } as Partial<CalculatorInputs>)} />
        ))}
      </div>

      {/* Live readout — the hook */}
      <div className="relative overflow-hidden rounded-2xl border border-line bg-ink p-5" aria-live="polite" aria-atomic="true">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-mute">Tu retorno hoy</p>
            <p className="mt-1 font-mono text-4xl font-medium leading-none vf-tabular sm:text-5xl" style={{ color: tone, transition: "color .4s" }}>
              1<RatioColon /><TweenNumber value={r.roas} format={fmtRoas} duration={0.6} />
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-mute">Mínimo</p>
            <p className="mt-1 font-mono text-xl text-bone">1<RatioColon />3</p>
          </div>
        </div>
        <div className="vf-track mt-4" aria-hidden="true">
          <div className="vf-bar" style={{ width: `${pct}%`, background: tone, transition: "width .5s var(--ease-out-expo), background-color .4s" }} />
          <span className="vf-target-tick" style={{ left: "50%" }} />
        </div>
        <p className="mt-3 text-sm text-mute">
          Por cada US$1 recuperás <span className="font-mono text-bone vf-tabular">US$<TweenNumber value={r.roas} format={(n) => n.toFixed(2).replace(".", ",")} duration={0.6} /></span>
          {" · "}ventas estimadas <span className="font-mono text-bone vf-tabular"><TweenNumber value={r.revenue} format={money} duration={0.6} /></span>/mes
        </p>
        <p className="mt-3 flex items-start gap-2 border-t border-line pt-3 text-sm text-mute">
          <IconLock className="mt-0.5 size-4 shrink-0 text-gold" />
          <span>Cuánto perdés por mes y dónde se va: <span className="text-bone">lo ves al final.</span></span>
        </p>
      </div>
    </div>
  );
}
