/**
 * Pillar 04 · Optimización — an Ads Manager-like panel with LIONS' real figures (two periods from their screenshot).
 * Numbers tick to the exact printed values; purchases and cost-per-purchase bars resolve to scale.
 */
import { gsap } from "../../../lib/motion";
import { cases } from "../../../content/cases";
import { parseEs, fmtEs } from "../shared";

const lions = cases.find((c) => c.slug === "lions")!;
const table = lions.table!;
const [before, after] = table.rows;
const idx = (h: string) => table.head.indexOf(h);
const purchases = [before, after].map((r) => parseEs(r.cells[idx("Compras")]).value);         // 5 → 56
const cpp = [before, after].map((r) => parseEs(r.cells[idx("Costo por compra")]).value);       // 488,70 → 76,71
const cppDelta = lions.metrics.find((m) => m.label === "costo por compra")!;                     // "−84%" (calculado)

export default function OptimizacionVisual() {
  return (
    <figure className="zv mx-auto w-full max-w-[46rem]" aria-labelledby="zv-cap">
      <div className="zv-win overflow-hidden rounded-[1.1rem] border border-line bg-ink-2 shadow-[0_40px_80px_-40px_#000]">
        <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-3">
          <p className="text-sm font-bold text-bone">Administrador de anuncios <span className="font-medium text-mute">· LIONS</span></p>
          <p className="data hidden text-[0.7rem] text-mute sm:block">Dos períodos · Bs</p>
        </div>
        <div className="overflow-x-auto">
          <table className="data w-full min-w-[34rem] text-left text-[0.78rem]">
            <caption className="sr-only">{table.caption}</caption>
            <thead>
              <tr className="text-[0.68rem] text-mute">
                <th scope="col" className="px-4 py-2.5 font-medium">Período</th>
                {table.head.map((h) => <th key={h} scope="col" className="px-3 py-2.5 text-right font-medium">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, ri) => (
                <tr key={row.label} className={`zv-row border-t border-line ${ri === 1 ? "bg-gold/[0.07]" : ""}`}>
                  <th scope="row" className={`px-4 py-3.5 font-medium ${ri === 1 ? "text-gold-hi" : "text-mute"}`}>{row.label}</th>
                  {row.cells.map((c, ci) => {
                    const key = table.head[ci] === "Compras" || table.head[ci] === "Costo por compra";
                    return (
                      <td key={ci} data-tick={c} className={`whitespace-nowrap px-3 py-3.5 text-right tabular-nums ${key ? (ri === 1 ? "font-medium text-gold-hi" : "text-bone") : "text-mute"}`}>{c}</td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-6 border-t border-line p-4 sm:grid-cols-2 sm:p-5">
          <div>
            <p className="text-xs font-semibold text-mute">Compras</p>
            {purchases.map((v, i) => (
              <div key={i} className="mt-2.5 flex items-center gap-3">
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-line">
                  <div className={`zv-bar h-full origin-left rounded-full ${i ? "bg-gold" : "bg-dim"}`} style={{ width: `${(v / purchases[1]) * 100}%` }} />
                </div>
                <span className={`data w-10 text-right text-sm ${i ? "text-gold-hi" : "text-mute"}`}>{v}</span>
              </div>
            ))}
          </div>
          <div>
            <p className="flex items-baseline justify-between text-xs font-semibold text-mute">Costo por compra <span className="data text-gold-hi">{cppDelta.value}</span></p>
            {cpp.map((v, i) => (
              <div key={i} className="mt-2.5 flex items-center gap-3">
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-line">
                  <div className={`zv-bar h-full origin-left rounded-full ${i ? "bg-gold" : "bg-loss/80"}`} style={{ width: `${(v / cpp[0]) * 100}%` }} />
                </div>
                <span className={`data w-16 text-right text-sm ${i ? "text-gold-hi" : "text-mute"}`}>{fmtEs(v, 2)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <figcaption id="zv-cap" className="mt-4 text-sm leading-relaxed text-mute">
        {table.caption} La variación del costo por compra es calculada.
      </figcaption>
    </figure>
  );
}

export function buildOptimizacion(el: HTMLElement) {
  const q = gsap.utils.selector(el);
  const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
  tl.fromTo(q(".zv-win"), { y: 60, opacity: 0, rotateX: 10, transformPerspective: 1000 }, { y: 0, opacity: 1, rotateX: 0, duration: 1.2 })
    .fromTo(q(".zv-row"), { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.8, stagger: 0.25 }, 0.35);
  q("[data-tick]").forEach((cell, i) => {
    const target = (cell as HTMLElement).dataset.tick!;
    const p = parseEs(target);
    const o = { v: 0 };
    tl.fromTo(o, { v: 0 }, {
      v: p.value, duration: 1.4, ease: "power3.out",
      onUpdate: () => { cell.textContent = p.prefix + fmtEs(o.v, p.decimals) + p.suffix; },
      onComplete: () => { cell.textContent = target; },
    }, 0.45 + (i >= 5 ? 0.25 : 0));
  });
  tl.fromTo(q(".zv-bar"), { scaleX: 0 }, { scaleX: 1, duration: 1.3, stagger: 0.12 }, 0.9);
  return tl;
}
