/** Manifesto line closing a case: first sentence of cases.ts `closing` as a headline, the rest underneath, last line in gold. */
import type { CaseStudy } from "../../content/cases";
import Headline from "./Headline";

export default function Closing({ c }: { c: CaseStudy }) {
  if (!c.closing) return null;
  const [lead, ...rest] = c.closing.split(/(?<=[.:])\s+(?=[A-ZÁÉÍÓÚÑ¿¡])/).filter(Boolean);
  return (
    <section aria-label="Cierre del caso" className="section">
      <div className="container-x">
        <span className="rule" aria-hidden="true" />
        <Headline as="p" className="h2 mt-10 max-w-[18ch] text-balance" text={lead.replace(/^(.*?)(\S+ \S+)\.$/, "$1*$2*.")} />
        {rest.length > 0 && (
          <p className="mt-8 max-w-[40ch] text-xl font-semibold leading-snug text-bone md:text-2xl" data-reveal>{rest.join(" ")}</p>
        )}
      </div>
    </section>
  );
}
