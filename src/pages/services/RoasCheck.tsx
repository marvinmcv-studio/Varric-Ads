/**
 * Mini ROAS check: 2 inputs (monthly ad spend, monthly sales from ads) → ratio vs the 1:3 floor.
 * Uses the funnel's computeResult/targetRoas/verdictCopy so numbers match the full calculator at /auditoria.
 */
import { useId, useMemo, useState } from "react";
import { calculatorDefaults, computeResult, cta, fmtUSD, targetRoas, verdictCopy } from "../../features/lead-funnel/funnel.config";
import { AuditLink, fmtEs, MaskLines } from "./shared";

const SCALE = 10;
const clampNum = (s: string) => Math.max(0, Number(s.replace(/[^\d]/g, "")) || 0);

function Field({ label, hint, value, onChange, max, step }: { label: string; hint: string; value: number; onChange: (n: number) => void; max: number; step: number }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-bold text-ink">{label}</label>
      <p id={`${id}-h`} className="mt-1 text-sm text-[#4a453c]">{hint}</p>
      <div className="mt-3 flex items-baseline gap-2 border-b-2 border-ink/80 pb-1 focus-within:border-gold-ink">
        <span className="font-display text-3xl text-[#4a453c]">US$</span>
        <input id={id} inputMode="numeric" aria-describedby={`${id}-h`} value={fmtEs(value)}
          onChange={(e) => onChange(clampNum(e.target.value))}
          className="w-full bg-transparent font-display text-[clamp(2.6rem,6vw,4rem)] leading-none text-ink outline-none" />
      </div>
      <input type="range" min={0} max={max} step={step} value={Math.min(value, max)} aria-label={`${label} (control deslizante)`}
        onChange={(e) => onChange(Number(e.target.value))}
        className="svc-range mt-2" style={{ ["--fill" as string]: `${(Math.min(value, max) / max) * 100}%` }} />
    </div>
  );
}

export default function RoasCheck() {
  const [spend, setSpend] = useState<number>(calculatorDefaults.monthlySpend);
  const [sales, setSales] = useState<number>(Math.round(calculatorDefaults.leadsPerMonth * (calculatorDefaults.closeRate / 100) * calculatorDefaults.avgTicket));
  const r = useMemo(() => computeResult({ ...calculatorDefaults, monthlySpend: spend, leadsPerMonth: 1, closeRate: 100, avgTicket: sales, leaks: {} }), [spend, sales]);
  const v = verdictCopy[r.verdict];
  const pct = Math.min(r.roas, SCALE) / SCALE * 100;
  const ok = r.roas >= targetRoas;

  return (
    <section aria-labelledby="check-title" className="section theme-light">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <h2 id="check-title" className="h1"><MaskLines lines={["¿Tu cuenta", "llega al *1:3*?"]} /></h2>
          <p className="lead mt-6">Poné dos números del último mes. Lo sabés al instante. Sin registrarte.</p>
          <div className="mt-10 space-y-10">
            <Field label="Inversión en anuncios por mes" hint="Lo que gastaste en Meta o TikTok." value={spend} onChange={setSpend} max={20000} step={50} />
            <Field label="Ventas que trajeron esos anuncios" hint="Lo que facturaste gracias a ellos." value={sales} onChange={setSales} max={100000} step={100} />
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <div className="rounded-[1.5rem] bg-ink p-7 text-bone md:p-10" aria-live="polite">
            <p className="text-sm font-semibold text-mute">Tu retorno</p>
            <p className={`stat mt-2 text-[clamp(5rem,12vw,9rem)] ${ok ? "text-gold" : "text-bone"}`}>1:{fmtEs(r.roas, r.roas >= 10 ? 0 : 1)}</p>
            <p className="mt-2 text-lg font-semibold">Por cada US$1 recuperás <span className="text-gold-hi">US${fmtEs(r.roas, 2)}</span>.</p>

            <div className="relative mt-8 h-3 rounded-full bg-line" aria-hidden="true">
              <div className={`h-full rounded-full transition-[width] duration-500 ${r.roas < 1 ? "bg-loss" : ok ? "bg-gold" : "bg-bone/70"}`} style={{ width: `${pct}%` }} />
              <span className="absolute -top-2 bottom-[-0.5rem] w-[2px] bg-gold-hi" style={{ left: `${(targetRoas / SCALE) * 100}%` }} />
              <span className="absolute top-5 -translate-x-1/2 whitespace-nowrap text-xs font-bold text-gold-hi" style={{ left: `${(targetRoas / SCALE) * 100}%` }}>1:3 piso</span>
            </div>

            <div className="mt-14 border-t border-line pt-6">
              <p className="text-xl font-bold">{v.title}.</p>
              <p className="mt-2 leading-relaxed text-mute">{v.body}</p>
              {r.monthlyGap > 0 && spend > 0 && (
                <p className="mt-4 leading-relaxed text-bone">Para llegar al 1:3 te faltan <strong className="text-gold-hi">{fmtUSD(r.monthlyGap)}</strong> en ventas por mes.</p>
              )}
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <AuditLink from="metodo-check" label="Hacer el diagnóstico completo" />
              <span className="text-sm text-mute">{cta.before.next}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
