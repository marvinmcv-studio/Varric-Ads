/**
 * Step 4 — the payoff. Current State vs Solved State delta, the monthly leak in money, active leaks (diagnosis only),
 * then conditional routing: qualified → Priority Core Offer Bridge (booking), unqualified → self-serve guide.
 */
import { useRef, useState } from "react";
import type { CalculatorInputs, CalculatorResult } from "./types";
import {
  BOOKING_URL, WHATSAPP_NUMBER, brand, capacity, cta, leakQuestions, targetRoas, verdictCopy,
} from "./funnel.config";
import { leaksWithMeta, leakMeta } from "./leaks";
import { emit, EVT } from "../../lib/events";
import { track } from "../../lib/analytics";
import { useGsap } from "../../lib/useIsomorphicGsap";
import { gsap, prefersReducedMotion } from "../../lib/motion";
import {
  IconAlert, IconArrow, IconCalendar, IconChat, IconCheck, IconInstagram, IconPrint, IconWhatsapp,
  RatioColon, TweenNumber, fmtRoas, money, roasTone,
} from "./ui";

/** Deterministic "spots left" for the current month: starts at capacity on day 1, steps down to 1 by month end. */
export function spotsLeft(d = new Date()) {
  const cap = Math.max(1, capacity.newClientsPerMonth);
  const days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const n = cap - Math.floor(((d.getDate() - 1) * cap) / days);
  return Math.min(cap, Math.max(1, n));
}

const isEmbeddable = (u: string) => /^https:\/\/(www\.)?(calendly\.com|cal\.com)\//i.test(u);
const waLink = (text: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
const fmtCpl = (n: number) =>
  n > 0 && n < 100 ? `US$${n.toFixed(2).replace(".", ",")}` : money(n);

function leakTitles(ids: string[]) {
  return ids.map((id) => leakMeta[id]?.title ?? id);
}

export default function DeltaResultsView({
  inputs, result, qualified, pending, name,
}: {
  inputs: CalculatorInputs;
  result: CalculatorResult;
  qualified: boolean;
  pending?: boolean;
  name?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const v = verdictCopy[result.verdict];
  const scalable = result.monthlyGap <= 0;
  const firstName = name?.trim().split(/\s+/)[0];
  const active = leaksWithMeta.filter((l) => result.activeLeaks.includes(l.id));
  const maxRev = Math.max(result.revenue, result.targetRevenue, 1);
  const leakTone = result.leakScore >= 60 ? "var(--color-loss)" : result.leakScore >= 30 ? "var(--color-gold-hi)" : "var(--color-win)";

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.from("[data-r='head'] > *", { opacity: 0, y: 18, duration: 0.9, stagger: 0.08 })
      .from("[data-r='big']", { opacity: 0, y: 24, scale: 0.98, duration: 1.1 }, "-=0.6")
      .from("[data-r='bar']", { scaleX: 0, duration: 1.4, stagger: 0.18 }, "-=0.7")
      .from("[data-r='meter']", { scaleX: 0, duration: 1.2 }, "<0.2")
      .from("[data-r='leak']", { opacity: 0, x: -12, duration: 0.7, stagger: 0.07 }, "-=1")
      .from("[data-r='route']", { opacity: 0, y: 24, duration: 0.9 }, "-=0.6");
  }, []);

  const akiraPrompt = `Mi ROAS es 1:${fmtRoas(result.roas)}${result.activeLeaks.length ? ` y tengo fugas: ${leakTitles(result.activeLeaks).join(", ")}` : " y no marqué fugas"}. ¿Por dónde empiezo?`;

  return (
    <div ref={root} className="grid gap-8" aria-live="polite">
      {/* Verdict */}
      <header data-r="head" className="grid gap-3">
        <p className="eyebrow">— Tu reporte de fugas{firstName ? ` · ${firstName}` : ""}</p>
        <h3 className="font-display text-2xl font-extrabold uppercase leading-[1.05] tracking-[-0.01em] text-bone sm:text-3xl">{v.title}</h3>
        <p className="max-w-[52ch] text-[0.95rem] leading-relaxed text-mute">{v.body}</p>
      </header>

      {/* The number */}
      <section data-r="big" aria-label="Tu fuga mensual" className="relative overflow-hidden rounded-2xl border border-line bg-ink p-4 sm:p-7">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full blur-3xl"
          style={{ background: scalable ? "color-mix(in oklab, var(--color-win) 18%, transparent)" : "color-mix(in oklab, var(--color-loss) 18%, transparent)" }} />
        {!scalable ? (
          <>
            <p className="text-sm font-semibold text-mute">Estás dejando</p>
            <p className="mt-1 font-mono text-[clamp(2.6rem,11vw,4.75rem)] font-medium leading-none tracking-[-0.03em] text-loss vf-tabular">
              ~<TweenNumber value={result.monthlyGap} from={0} duration={2.2} format={money} />
            </p>
            <p className="mt-2 text-base font-semibold text-bone sm:text-lg">por mes en la mesa.</p>
            <p className="mt-4 text-sm text-mute">
              En un año: <span className="font-mono text-bone vf-tabular"><TweenNumber value={result.yearlyGap} from={0} duration={2.2} format={money} /></span>
              {" "}que tu publicidad debería devolverte y no te devuelve.
            </p>
          </>
        ) : (
          <>
            <p className="text-sm font-semibold text-mute">Tu retorno</p>
            <p className="mt-1 font-mono text-[clamp(2.6rem,11vw,4.75rem)] font-medium leading-none tracking-[-0.03em] text-win vf-tabular">
              1<RatioColon /><TweenNumber value={result.roas} from={0} duration={1.8} format={fmtRoas} />
            </p>
            <p className="mt-2 text-base font-semibold text-bone sm:text-lg">Cumplís la Regla 1‑3. El riesgo ahora es escalar mal.</p>
            <p className="mt-4 text-sm text-mute">La mayoría de las cuentas que andan bien se rompen cuando suben el presupuesto de golpe.</p>
          </>
        )}
      </section>

      {/* Delta: current vs solved */}
      <section aria-label="Hoy contra la Regla 1‑3" className="grid gap-5 sm:grid-cols-2">
        {[
          { label: "Hoy", roas: result.roas, rev: result.revenue, tone: roasTone(result.roas) },
          { label: "Con la Regla 1‑3", roas: targetRoas, rev: result.targetRevenue, tone: "var(--color-gold-hi)" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-line p-4 sm:p-5">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-mute">{s.label}</p>
              <p className="font-mono text-2xl vf-tabular" style={{ color: s.tone }}>1<RatioColon />{fmtRoas(s.roas)}</p>
            </div>
            <div className="vf-track mt-4" aria-hidden="true">
              <div data-r="bar" className="vf-bar" style={{ width: `${Math.max(2, (s.rev / maxRev) * 100)}%`, background: s.tone }} />
            </div>
            <p className="mt-3 text-sm text-mute">
              <span className="font-mono text-bone vf-tabular">{money(s.rev)}</span> en ventas por mes
            </p>
          </div>
        ))}
      </section>

      {/* Secondary metrics */}
      <section aria-label="Métricas" className="grid gap-5 sm:grid-cols-[1fr_1.4fr]">
        <div className="rounded-2xl border border-line p-4 sm:p-5">
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-mute">Costo por lead</p>
          <p className="mt-2 font-mono text-3xl text-bone vf-tabular">{fmtCpl(result.costPerLead)}</p>
          <p className="mt-1 text-xs text-mute">{inputs.leadsPerMonth} leads con {money(inputs.monthlySpend)}</p>
        </div>
        <div className="rounded-2xl border border-line p-4 sm:p-5">
          <div className="flex items-baseline justify-between">
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-mute">Nivel de fugas</p>
            <p className="font-mono text-3xl vf-tabular" style={{ color: leakTone }}>{result.leakScore}<span className="text-base text-mute">/100</span></p>
          </div>
          <div className="vf-track mt-4" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={result.leakScore} aria-label="Nivel de fugas">
            <div data-r="meter" className="vf-bar" style={{ width: `${Math.max(2, result.leakScore)}%`, background: leakTone }} />
          </div>
          <p className="mt-3 text-xs text-mute">{result.activeLeaks.length} de {leakQuestions.length} fugas activas</p>
        </div>
      </section>

      {/* Active leaks: names + why, never the fix */}
      <section aria-labelledby="vf-leaks-h">
        <h4 id="vf-leaks-h" className="text-sm font-semibold text-bone">
          {active.length ? "Dónde se te escapa la plata" : "No marcaste fugas"}
        </h4>
        {active.length ? (
          <ul className="mt-3 grid gap-2">
            {active.map((l) => (
              <li data-r="leak" key={l.id} className="flex gap-3 rounded-xl border border-loss/30 bg-loss/5 px-4 py-3">
                <IconAlert className="mt-0.5 size-4 shrink-0 text-loss" />
                <p className="text-sm leading-relaxed text-mute"><span className="font-semibold text-bone">{l.title}.</span> {l.why}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-mute">Bien. Igual, cuando subas el presupuesto, cada fuga chica se vuelve grande.</p>
        )}
        {active.length > 0 && (
          <p className="mt-3 text-xs text-mute">Cómo cerrar cada una depende de tu cuenta. Eso lo vemos en la Auditoría 1‑3.</p>
        )}
      </section>

      <div data-r="route">
        {qualified
          ? <QualifiedBridge result={result} />
          : <UnqualifiedGuide result={result} />}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-ghost min-h-11 w-full justify-center sm:w-auto" onClick={() => emit(EVT.openAkira, { prompt: akiraPrompt })}>
          <IconChat className="hidden size-4 sm:block" /> Preguntale a Akira sobre tu resultado
        </button>
      </div>

      {pending && (
        <p role="status" className="rounded-xl border border-line bg-ink px-4 py-3 text-xs leading-relaxed text-mute">
          No pudimos enviar tus datos todavía (conexión). Tu reporte está acá igual. Lo reintentamos solo cuando vuelvas a abrir la página.
        </p>
      )}
    </div>
  );
}

function QualifiedBridge({ result }: { result: CalculatorResult }) {
  const [embed, setEmbed] = useState(false);
  const booking = BOOKING_URL || brand.instagramDM;
  const canEmbed = !!BOOKING_URL && isEmbeddable(BOOKING_URL);
  const spots = spotsLeft();
  const waText = `Hola Varric. Hice la calculadora 1‑3: mi retorno es 1:${fmtRoas(result.roas)}${result.monthlyGap > 0 ? ` y estoy dejando ~${money(result.monthlyGap)}/mes` : ""}. Quiero mi Auditoría 1‑3.`;

  const onBook = () => {
    track("booking_clicked", { source: "calculator", embed: canEmbed });
    emit(EVT.bookCall, { source: "calculator" });
    if (canEmbed) setEmbed(true);
  };

  return (
    <section aria-labelledby="vf-bridge-h" className="relative overflow-hidden rounded-2xl border border-gold/40 p-4 sm:p-7"
      style={{ background: "linear-gradient(160deg, color-mix(in oklab, var(--color-gold) 10%, var(--color-ink-2)), var(--color-ink))" }}>
      <p className="flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.18em] text-win">
        <IconCheck className="size-4" /> Calificás para la Auditoría 1‑3
      </p>
      <h4 id="vf-bridge-h" className="mt-3 font-display text-xl font-extrabold uppercase leading-tight text-bone sm:text-2xl">{cta.afterQualified.command}</h4>
      <p className="mt-2 max-w-[56ch] text-[0.95rem] leading-relaxed text-mute">{cta.afterQualified.next}</p>
      <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-mute">{cta.afterQualified.reason}</p>

      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="flex gap-1" aria-hidden="true">
          {Array.from({ length: capacity.newClientsPerMonth }, (_, i) => (
            <span key={i} className={`h-2 w-6 rounded-full ${i < spots ? "bg-gold" : "bg-line"}`} />
          ))}
        </span>
        <p className="text-sm text-bone">Quedan <span className="font-mono text-gold-hi">{spots}</span> {capacity.label}</p>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {canEmbed ? (
          <button type="button" className="btn btn-gold min-h-11 justify-center" onClick={onBook} aria-expanded={embed}>
            <IconCalendar className="hidden size-4 sm:block" /> {cta.afterQualified.button} <IconArrow className="size-4" />
          </button>
        ) : (
          <a className="btn btn-gold min-h-11 justify-center" href={booking} target="_blank" rel="noopener noreferrer" onClick={onBook}>
            <IconCalendar className="hidden size-4 sm:block" /> {cta.afterQualified.button} <IconArrow className="size-4" />
          </a>
        )}
        {WHATSAPP_NUMBER && (
          <a className="btn btn-ghost min-h-11 justify-center" href={waLink(waText)} target="_blank" rel="noopener noreferrer"
            onClick={() => track("booking_clicked", { source: "calculator", channel: "whatsapp" })}>
            <IconWhatsapp className="size-4" /> Escribinos por WhatsApp
          </a>
        )}
      </div>
      {!BOOKING_URL && <p className="mt-3 text-xs text-mute">Te abre Instagram. Mandanos “Auditoría” y te pasamos los horarios.</p>}

      {embed && canEmbed && (
        <div className="mt-6 overflow-hidden rounded-xl border border-line bg-ink">
          <iframe title="Reservar Auditoría 1‑3" src={BOOKING_URL} loading="lazy" className="h-[640px] w-full" />
        </div>
      )}
    </section>
  );
}

function UnqualifiedGuide({ result }: { result: CalculatorResult }) {
  const sendGuide = () => {
    track("guide_requested", { channel: WHATSAPP_NUMBER ? "whatsapp" : "print" });
    if (WHATSAPP_NUMBER) window.open(waLink("Hola Varric. Hice la calculadora 1‑3. ¿Me mandan la guía de las 5 fugas?"), "_blank", "noopener");
    else window.print();
  };
  return (
    <section aria-labelledby="vf-guide-h" className="grid gap-5">
      <div>
        <h4 id="vf-guide-h" className="font-display text-xl font-extrabold uppercase leading-tight text-bone sm:text-2xl">{cta.afterUnqualified.command}</h4>
        <p className="mt-2 max-w-[56ch] text-[0.95rem] leading-relaxed text-mute">
          {WHATSAPP_NUMBER ? cta.afterUnqualified.next : "Guardala o imprimila. Aplicala vos mismo esta semana."}
        </p>
        <p className="mt-1 max-w-[56ch] text-sm leading-relaxed text-mute">{cta.afterUnqualified.reason}</p>
      </div>

      {/* Printable checklist: what to check, not how to fix */}
      <article className="vf-print rounded-2xl border border-line bg-ink p-5 sm:p-6">
        <header className="flex items-baseline justify-between gap-4 border-b border-line pb-4">
          <div>
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-gold">{brand.name} · {brand.framework}</p>
            <p className="mt-1 font-display text-lg font-extrabold uppercase text-bone">Guía de las 5 fugas</p>
          </div>
          <p className="font-mono text-xs text-mute vf-tabular whitespace-nowrap">1<RatioColon />{fmtRoas(result.roas)}</p>
        </header>
        <ol className="mt-2">
          {leaksWithMeta.map((l, i) => {
            const on = result.activeLeaks.includes(l.id);
            return (
              <li key={l.id} className="flex gap-4 border-b border-line py-4 last:border-0">
                <span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border font-mono text-[0.7rem] ${on ? "border-loss text-loss" : "border-line text-mute"}`}>{i + 1}</span>
                <div>
                  <p className="text-sm font-semibold text-bone">
                    {l.title}
                    {on && <span className="ml-2 rounded-full border border-loss/50 px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-wider text-loss">tuya</span>}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-mute"><span className="text-bone">Qué revisar:</span> {l.check}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="mt-3 text-xs text-mute">Regla 1‑3: por cada dólar que invertís, tenés que recuperar 3. Escalá recién cuando la cumplas.</p>
      </article>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <button type="button" className="btn btn-gold min-h-11 justify-center" onClick={sendGuide}>
          {WHATSAPP_NUMBER ? <IconWhatsapp className="size-4" /> : <IconPrint className="size-4" />}
          {WHATSAPP_NUMBER ? cta.afterUnqualified.button : "Guardar / imprimir la guía"}
        </button>
        <a className="btn btn-ghost min-h-11 justify-center" href={brand.instagram} target="_blank" rel="noopener noreferrer">
          <IconInstagram className="size-4" /> Seguinos en Instagram
        </a>
      </div>
    </section>
  );
}
