/**
 * Casos reales — the most visual block on Home. LIONS gets the feature tile (results in context:
 * the 5 → 56 jump, the Ads Manager reel, the try-on content); the other four are media-led tiles that
 * play their footage on hover (on screen for touch). Tiles wipe in with a clip-path; media parallaxes.
 */
import { useRef } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { useGsap } from "../lib/useIsomorphicGsap";
import { Link } from "../router/Router";
import { caseRoute } from "../router/routes";
import { cases, getCase, type CaseStudy } from "../content/cases";
import SplitHeadline from "../components/SplitHeadline";
import { HoverVideo } from "./parts/HoverVideo";
import { ArrowRight, ArrowUpRight } from "./parts/icons";

const lions = getCase("lions")!;
const diego = getCase("diego-aviles")!;
const cecilia = getCase("cecilia-ortiz")!;
const dinat = getCase("dinat")!;
const groove = getCase("the-groove-temple")!;

function Stat({ c, i, className = "" }: { c: CaseStudy; i: number; className?: string }) {
  const m = c.metrics[i];
  return (
    <div className={className}>
      <span className="rule" aria-hidden="true" />
      <p className="stat mt-3 text-[clamp(3.4rem,6vw,5.5rem)] text-bone">{m.value}</p>
      <p className="mt-1 text-[0.95rem] font-semibold text-bone/85">{m.label}</p>
    </div>
  );
}

function TileHead({ c }: { c: CaseStudy }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <p className="text-[0.95rem] font-bold leading-tight text-bone">
        {c.client}<span className="block text-[0.82rem] font-medium text-bone/70">{c.industry}</span>
      </p>
      <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full border border-bone/30 text-bone transition-[background-color,border-color,color,transform] duration-500 group-hover:rotate-45 group-hover:border-gold group-hover:bg-gold group-hover:text-ink">
        <ArrowUpRight className="size-5" />
      </span>
    </div>
  );
}

/** Media tile: footage fills it, scrim at the bottom, case name top, number bottom. */
function MediaTile({ c, metric, media, className = "", mediaClass = "" }: {
  c: CaseStudy; metric: number; className?: string; mediaClass?: string;
  media: { src: string; poster: string };
}) {
  return (
    <Link to={caseRoute(c.slug)} data-tile data-hover-group data-cursor="hover"
      aria-label={`${c.client} ${c.industry}: ${c.metrics[metric].value} ${c.metrics[metric].label}`}
      className={`group relative isolate block overflow-hidden rounded-[1.25rem] bg-ink-3 ${className}`}>
      <div data-media className="absolute inset-[-8%_0] -z-10">
        <HoverVideo src={media.src} poster={media.poster}
          className={`h-full w-full object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04] ${mediaClass}`} />
      </div>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--color-ink)_55%,transparent)_0%,transparent_32%,transparent_45%,color-mix(in_oklab,var(--color-ink)_92%,transparent)_100%)]" />
      <div className="flex h-full flex-col justify-between p-5 md:p-7">
        <TileHead c={c} />
        <Stat c={c} i={metric} />
      </div>
    </Link>
  );
}

function LionsFeature() {
  const before = lions.table!.rows[0].cells, after = lions.table!.rows[1].cells;
  return (
    <Link to={caseRoute(lions.slug)} data-tile data-hover-group data-cursor="hover"
      aria-label={`${lions.client} ${lions.industry}: de 5 a 56 ventas por día`}
      className="group relative isolate grid overflow-hidden rounded-[1.25rem] bg-ink-2 md:col-span-12 md:min-h-[min(46rem,86vh)] md:grid-cols-[1.08fr_0.92fr]">
      {/* Ads Manager footage as a dim, slow backdrop texture */}
      <div data-media aria-hidden="true" className="absolute inset-[-8%_0] -z-10 opacity-30">
        <img src="/media/home/lions-reel.jpg" alt="" className="h-full w-full scale-110 object-cover blur-[2px] saturate-50" loading="lazy" />
      </div>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,var(--color-ink-2)_25%,color-mix(in_oklab,var(--color-ink-2)_55%,transparent)_70%,transparent)]" />

      <div className="flex flex-col justify-between gap-10 p-6 md:p-10 lg:p-14">
        <TileHead c={lions} />
        <div>
          <div className="flex items-end gap-5 md:gap-8">
            <p className="stat text-[clamp(4rem,9vw,8.5rem)] text-dim line-through decoration-loss decoration-[3px]" aria-hidden="true">5</p>
            <ArrowRight className="mb-[0.35em] size-8 shrink-0 text-gold md:size-12" />
            <div>
              <span className="rule" aria-hidden="true" />
              <p className="stat mt-3 text-[clamp(6.5rem,15vw,14rem)] text-gold" aria-hidden="true">56</p>
            </div>
          </div>
          <h3 className="h3 mt-2 max-w-[24ch] text-bone">De 5 a <em>56 ventas</em> por día.</h3>
          <p className="mt-3 max-w-[44ch] text-[1rem] leading-relaxed text-bone/75">{lions.summary}</p>
          <table className="data mt-8 w-full max-w-md text-left text-[0.82rem]">
            <caption className="sr-only">Costo por compra antes y con Varric</caption>
            <thead><tr className="text-mute"><th className="pb-2 font-normal" scope="col"> </th><th className="pb-2 font-normal" scope="col">Compras</th><th className="pb-2 font-normal" scope="col">Costo por compra</th></tr></thead>
            <tbody>
              <tr className="border-t border-line text-bone/70"><th scope="row" className="py-2 pr-4 font-normal">Antes</th><td>{before[3]}</td><td>{before[4]}</td></tr>
              <tr className="border-t border-line text-bone"><th scope="row" className="py-2 pr-4 font-normal text-gold-hi">Con Varric</th><td>{after[3]}</td><td>{after[4]}</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="relative min-h-[26rem] md:min-h-0" aria-hidden="true">
        <div data-float="a" className="absolute right-[8%] top-[8%] w-[54%] max-w-[19rem] overflow-hidden rounded-[1.1rem] shadow-[0_30px_60px_-30px_#000] ring-1 ring-bone/10 md:top-[9%]">
          <HoverVideo src={lions.media.reel!.src} poster="/media/home/lions-reel.jpg" className="aspect-[9/16] w-full object-cover" />
        </div>
        <div data-float="b" className="absolute bottom-[7%] left-[6%] w-[40%] max-w-[14rem] -rotate-[5deg] overflow-hidden rounded-[0.9rem] shadow-[0_30px_60px_-24px_#000] ring-1 ring-bone/10">
          <img src="/media/home/lions-tablero.jpg" alt="" className="aspect-[13/22] w-full object-cover" loading="lazy" />
        </div>
      </div>
    </Link>
  );
}

function Quote() {
  return (
    <figure data-tile className="theme-light flex flex-col justify-between rounded-[1.25rem] p-6 md:col-span-4 md:p-8">
      <svg viewBox="0 0 40 30" aria-hidden="true" className="h-8 w-auto text-gold-ink"><path fill="currentColor" d="M0 30V17C0 7.6 5 1.8 14.4 0l1.8 4.2C10.6 6 8 9.4 7.8 14H15v16H0Zm22.8 0V17C22.8 7.6 27.8 1.8 37.2 0L39 4.2c-5.6 1.8-8.2 5.2-8.4 9.8h7.2v16h-15Z" /></svg>
      <blockquote className="mt-6 text-[1.2rem] font-semibold leading-snug text-ink md:text-[1.35rem]">
        {diego.quote!.text}
      </blockquote>
      <figcaption className="mt-6 text-[0.9rem] font-medium text-[#4a453c]">{diego.quote!.by}</figcaption>
    </figure>
  );
}

export default function Cases() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.utils.toArray<HTMLElement>("[data-tile]").forEach((tile) => {
      gsap.fromTo(tile, { clipPath: "inset(14% 6% 0% 6% round 1.25rem)" }, {
        clipPath: "inset(0% 0% 0% 0% round 1.25rem)", ease: "expo.out", duration: 1.6,
        scrollTrigger: { trigger: tile, start: "top 88%", once: true },
      });
      const media = tile.querySelector("[data-media]");
      if (media) gsap.fromTo(media, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: tile, start: "top bottom", end: "bottom top", scrub: true } });
    });
    const a = root.current?.querySelector("[data-float='a']"), b = root.current?.querySelector("[data-float='b']");
    if (a && b) {
      const st = { trigger: a.closest("[data-tile]"), start: "top bottom", end: "bottom top", scrub: true };
      gsap.fromTo(a, { yPercent: 10 }, { yPercent: -8, ease: "none", scrollTrigger: st });
      gsap.fromTo(b, { yPercent: 30, rotate: -9 }, { yPercent: -10, rotate: -4, ease: "none", scrollTrigger: { ...st } });
    }
  });

  return (
    <section ref={root} id="casos" aria-labelledby="casos-title" className="section bg-ink">
      <div className="container-x">
        <header className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <SplitHeadline as="h2" id="casos-title" text="Los *resultados.*" className="display" />
          <div className="max-w-sm md:pb-3" data-reveal>
            <p className="text-[1.05rem] leading-relaxed text-mute">
              Cinco negocios, cinco rubros. Números sacados de sus cuentas y contados por ellos mismos.
            </p>
          </div>
        </header>

        <div className="mt-12 grid gap-3 md:mt-20 md:grid-cols-12 md:gap-4">
          <LionsFeature />
          <MediaTile c={diego} metric={1} media={{ src: diego.media.wide!.src, poster: diego.media.wide!.poster }}
            className="aspect-[4/5] md:col-span-7 md:aspect-[16/11]" mediaClass="object-[30%_50%]" />
          <MediaTile c={cecilia} metric={2} media={{ src: cecilia.media.wide!.src, poster: cecilia.media.wide!.poster }}
            className="aspect-[4/5] md:col-span-5 md:aspect-auto" mediaClass="origin-bottom scale-[1.22] object-[22%_100%] group-hover:scale-[1.26]" />
          <MediaTile c={dinat} metric={1} media={{ src: dinat.media.reel!.src, poster: dinat.media.reel!.poster }}
            className="aspect-[4/5] md:col-span-4" />
          <MediaTile c={groove} metric={0} media={{ src: groove.media.reel!.src, poster: "/media/home/groove.jpg" }}
            className="aspect-[4/5] md:col-span-4" mediaClass="object-[50%_35%]" />
          <Quote />
        </div>

        <div className="mt-12 flex md:mt-16" data-reveal>
          <Link to="/casos" className="group inline-flex items-center gap-4 text-bone">
            <span className="h3 transition-colors group-hover:text-gold-hi">Ver los {cases.length} casos completos</span>
            <span className="grid size-12 place-items-center rounded-full bg-gold text-ink transition-transform duration-500 group-hover:translate-x-1">
              <ArrowRight className="size-5" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
