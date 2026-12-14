/** The case's real metrics (cases.ts) in their slide grammar: gold rule, Bebas numeral counting up, label, small note. */
import type { CaseStudy } from "../../content/cases";
import Counter from "./Counter";

export default function MetricsStrip({ c }: { c: CaseStudy }) {
  const n = c.metrics.length;
  const cols = n >= 4 ? "lg:grid-cols-4" : n === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2";
  return (
    <section aria-label={`Resultados de ${c.client}`} className="section py-16 md:py-24">
      <dl className={`container-x grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 ${cols}`}>
        {c.metrics.map((m, i) => (
          <div key={m.label} className="flex flex-col" data-reveal data-reveal-delay={i * 0.08}>
            <dt className="order-2 mt-2 text-base font-semibold text-bone">{m.label}</dt>
            <dd className="order-1 before:mb-5 before:block before:h-[3px] before:w-14 before:bg-gold">
              <Counter value={m.value} className={`stat ${n >= 4 ? "text-[clamp(3.75rem,5.6vw,6rem)]" : "text-[clamp(4.25rem,7.5vw,7.25rem)]"} ${i === 0 ? "text-gold" : "text-bone"}`} />
            </dd>
            {m.note && <dd className="order-3 mt-1.5 text-sm text-mute">{m.note}</dd>}
          </div>
        ))}
      </dl>
    </section>
  );
}
