/**
 * /casos/:slug — one template driven by src/content/cases.ts, with each case's own media giving it its feel
 * (see components/cases/presentation.ts). LIONS adds the Ads Manager table + slide deck; Cecilia her carousel strip.
 */
import { useEffect } from "react";
import { cases, getCase } from "../content/cases";
import { caseRoute } from "../router/routes";
import { Link } from "../router/Router";
import CaseHero from "../components/cases/CaseHero";
import MetricsStrip from "../components/cases/MetricsStrip";
import CaseStory from "../components/cases/CaseStory";
import Testimonial from "../components/cases/Testimonial";
import LionsTable from "../components/cases/LionsTable";
import SlideStack from "../components/cases/SlideStack";
import CarouselStrip from "../components/cases/CarouselStrip";
import Closing from "../components/cases/Closing";
import NextCase from "../components/cases/NextCase";
import Accent from "../components/cases/Accent";
import { presentation } from "../components/cases/presentation";
import { ArrowRight } from "../components/cases/icons";
import VMark from "../components/brand/VMark";

function setMeta(title: string, description?: string) {
  document.title = title;
  if (description) document.querySelector('meta[name="description"]')?.setAttribute("content", description);
}

function CaseNotFound() {
  useEffect(() => { setMeta("Caso no encontrado — Varric Ads"); }, []);
  return (
    <section aria-labelledby="nf-title" className="section min-h-[80svh] pt-36 md:pt-44">
      <div className="container-x grid gap-14 lg:grid-cols-[1fr_1fr] lg:items-end">
        <div>
          <VMark className="h-12 w-auto text-gold" strokeWidth={4} />
          <h1 id="nf-title" className="h1 mt-10 max-w-[12ch]">Este caso <em>no existe</em>.</h1>
          <p className="lead mt-6">Puede que el enlace esté mal escrito. Los cinco casos reales están acá:</p>
          <Link to="/casos" className="btn btn-gold mt-10">Ver todos los casos <ArrowRight className="size-5" /></Link>
        </div>
        <ul className="border-t border-line">
          {cases.map((c) => (
            <li key={c.slug} className="border-b border-line">
              <Link to={caseRoute(c.slug)} className="group flex items-baseline justify-between gap-6 py-5">
                <span className="h3 text-bone transition-colors group-hover:text-gold-hi">{c.client}</span>
                <span className="text-right text-sm text-mute"><Accent text={c.metrics[0].value} /> {c.metrics[0].label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function CasoDetalle({ slug }: { slug: string }) {
  const c = getCase(slug);
  useEffect(() => {
    if (c) setMeta(`${c.client} — Caso — Varric Ads`, `${c.client}: ${c.headline.replace(/\*/g, "")} ${c.summary}`);
  }, [c]);
  if (!c) return <CaseNotFound />;
  const gallery = presentation(c.slug).gallery;
  return (
    <article aria-labelledby="caso-title">
      <CaseHero c={c} />
      <MetricsStrip c={c} />
      <CaseStory c={c} />
      {c.table && <LionsTable c={c} />}
      {gallery === "stack" && <SlideStack c={c} />}
      <Testimonial c={c} />
      {gallery === "strip" && <CarouselStrip c={c} />}
      {gallery !== "stack" && <Closing c={c} />}
      <NextCase c={c} />
    </article>
  );
}
