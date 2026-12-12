/**
 * LIONS signature: the Ads Manager before/after recreated as a real, accessible table (from cases.ts `table`).
 * Rows wipe in one by one; then the before cost-per-purchase gets struck and the after cell fills gold.
 * Above it, the purchases column becomes a scroll-scrubbed counter (5 → 56). Mobile gets a transposed table.
 */
import { useRef } from "react";
import type { CaseStudy } from "../../content/cases";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../../lib/motion";
import { useGsap } from "../../lib/useIsomorphicGsap";
import Headline from "./Headline";
import Counter, { parseMetric } from "./Counter";
import { ArrowRight } from "./icons";
import "./cases.css";

type Table = NonNullable<CaseStudy["table"]>;

function Cell({ value, mark }: { value: string; mark?: "loss" | "win" }) {
  if (!mark) return <>{value}</>;
  return (
    <span className="lt-cell">
      {mark === "win" && <span className="lt-hl" data-lt-hl aria-hidden="true" />}
      <span className={mark === "win" ? "lt-win" : "relative text-mute"} data-lt-wintext={mark === "win" ? "" : undefined}>{value}</span>
      {mark === "loss" && <span className="lt-strike" data-lt-strike aria-hidden="true" />}
    </span>
  );
}

export default function LionsTable({ c }: { c: CaseStudy }) {
  const root = useRef<HTMLElement>(null);
  const t = c.table as Table;
  const costCol = t.head.findIndex((h) => /costo por compra/i.test(h));
  const buyCol = t.head.findIndex((h) => /^compras$/i.test(h));
  const [before, after] = t.rows;
  const drop = c.metrics.find((m) => /costo por compra/i.test(m.label));
  const fromBuys = parseMetric(before.cells[buyCol])?.value ?? 0;
  const markFor = (row: number, col: number) => (col === costCol ? (row === 0 ? "loss" : "win") : undefined);

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    const build = (scope: string) => {
      const rows = gsap.utils.toArray<HTMLElement>(`${scope} [data-lt-row]`);
      const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
      tl.fromTo(rows, { clipPath: "inset(0% 100% 0% 0%)", autoAlpha: 0.2 }, { clipPath: "inset(0% 0% 0% 0%)", autoAlpha: 1, duration: 1.1, stagger: 0.45 })
        .fromTo(`${scope} [data-lt-strike]`, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "power3.inOut" }, "+=0.1")
        .fromTo(`${scope} [data-lt-hl]`, { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "power3.inOut" }, "-=0.2")
        .fromTo(`${scope} [data-lt-wintext]`, { color: "#f4efe4" }, { color: "#0a0908", duration: 0.3 }, "-=0.5")
        .fromTo(`${scope} [data-lt-drop]`, { autoAlpha: 0, x: -12 }, { autoAlpha: 1, x: 0, duration: 0.8 }, "-=0.2");
      gsap.set(rows, { clipPath: "inset(0% 100% 0% 0%)", autoAlpha: 0.2 });
      gsap.set(`${scope} [data-lt-strike], ${scope} [data-lt-hl]`, { scaleX: 0 });
      gsap.set(`${scope} [data-lt-wintext]`, { color: "#f4efe4" });
      gsap.set(`${scope} [data-lt-drop]`, { autoAlpha: 0 });
      ScrollTrigger.create({ trigger: scope, start: "top 78%", once: true, onEnter: () => tl.play() });
    };
    mm.add("(min-width: 768px)", () => build("[data-lt-wide]"));
    mm.add("(max-width: 767px)", () => build("[data-lt-narrow]"));
    return () => mm.revert();
  });

  return (
    <section ref={root} aria-labelledby="lt-title" className="section overflow-hidden">
      <div className="container-x">
        <div className="grid items-end gap-12 lg:grid-cols-[1fr_auto] lg:gap-20">
          <div>
            <Headline as="h2" id="lt-title" className="h2" text="Los *resultados*." />
            <p className="lead mt-6 max-w-[40ch]">{t.caption}</p>
          </div>
          <div className="flex items-end gap-5 md:gap-8" aria-label={`Compras: de ${before.cells[buyCol]} a ${after.cells[buyCol]}`} role="group">
            <div className="flex flex-col" aria-hidden="true">
              <span className="text-sm font-semibold text-mute">{before.label}</span>
              <span className="stat relative mt-2 text-[clamp(5rem,9vw,8.5rem)] text-dim">
                {before.cells[buyCol]}
                <span className="absolute left-[-8%] right-[-8%] top-1/2 h-[3px] bg-loss/80" />
              </span>
            </div>
            <ArrowRight className="mb-8 size-8 text-gold md:mb-12 md:size-10" />
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-bone" aria-hidden="true">{after.label}</span>
              <span className="mt-2" aria-hidden="true">
                <Counter value={after.cells[buyCol]} from={fromBuys} scrub className="stat text-[clamp(7rem,15vw,14rem)] text-gold" />
              </span>
            </div>
            <span className="mb-6 hidden text-sm font-semibold text-mute md:block" aria-hidden="true">{t.head[buyCol].toLowerCase()}</span>
          </div>
        </div>

        {/* Wide: Ads Manager orientation */}
        <div className="mt-16 hidden overflow-hidden rounded-[4px] border border-line bg-ink-2 md:block" data-lt-wide>
          <table className="lt-table data">
            <caption className="sr-only">{t.caption}</caption>
            <thead>
              <tr>
                <th scope="col"><span className="sr-only">Período</span></th>
                {t.head.map((h) => <th key={h} scope="col">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {t.rows.map((r, ri) => (
                <tr key={r.label} data-lt-row className={ri === 1 ? "bg-ink-3" : ""}>
                  <th scope="row">{r.label}</th>
                  {r.cells.map((v, ci) => <td key={ci}><Cell value={v} mark={markFor(ri, ci)} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
          {drop && (
            <p className="flex items-center justify-end gap-3 border-t border-line px-4 py-4 text-sm text-mute" data-lt-drop>
              <span className="text-bone">{drop.label}:</span><span className="stat text-3xl text-gold">{drop.value}</span><span>{drop.note}</span>
            </p>
          )}
        </div>

        {/* Narrow: transposed so every value stays readable at 390px */}
        <div className="mt-12 overflow-x-auto rounded-[4px] border border-line bg-ink-2 md:hidden" data-lt-narrow tabIndex={0} role="region" aria-label="Tabla de resultados de LIONS">
          <table className="lt-table lt-narrow data">
            <caption className="sr-only">{t.caption}</caption>
            <thead>
              <tr>
                <th scope="col">Métrica</th>
                {t.rows.map((r) => <th key={r.label} scope="col">{r.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {t.head.map((h, ci) => (
                <tr key={h} data-lt-row>
                  <th scope="row">{h}</th>
                  {t.rows.map((r, ri) => <td key={r.label}><Cell value={r.cells[ci]} mark={markFor(ri, ci)} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
          {drop && (
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-line px-4 py-4 text-sm text-mute" data-lt-drop>
              <span className="text-bone">{drop.label}:</span><span className="stat text-3xl text-gold">{drop.value}</span><span>{drop.note}</span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
