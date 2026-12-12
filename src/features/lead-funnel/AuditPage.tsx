/**
 * Standalone /auditoria route for ad traffic. No nav leaks: the wordmark (→ "/") is the only way out.
 * Calculator first, then real proof (cases.ts metrics with real footage), then the founder explaining the audit.
 */
import { useEffect, useRef } from "react";
import { brand, cta, pickHeadline } from "./funnel.config";
import InteractiveLeadMagnet from "./InteractiveLeadMagnet";
import { useOpenAuditListener, GETS } from "./AuditSection";
import { Accent, IconArrow, IconCheck, withPeriod } from "./ui";
import { getCase } from "../../content/cases";
import { Link } from "../../router/Router";
import Wordmark from "../../components/brand/Wordmark";
import { AutoVideo, Reel } from "../../components/media/Video";
import { emit, EVT } from "../../lib/events";
import { track } from "../../lib/analytics";
import { gsap, prefersReducedMotion, scrollToTarget } from "../../lib/motion";
import { useGsap } from "../../lib/useIsomorphicGsap";

interface Proof { client: string; industry: string; value: string; label: string; note?: string; media: { video?: string; poster: string; alt: string } }

/** Three proofs, numbers read straight from cases.ts. */
function buildProof(): Proof[] {
  const out: Proof[] = [];
  const lions = getCase("lions");
  if (lions) {
    const before = lions.table?.rows[0]?.cells[3];
    const after = lions.table?.rows[1]?.cells[3];
    out.push({
      client: lions.client, industry: lions.industry,
      value: before && after ? `${before} → ${after}` : lions.metrics[0].value,
      label: lions.metrics[0].label, note: lions.summary,
      media: { poster: "/media/cases/lions-4.jpg", alt: "Tabla de resultados de LIONS en el Administrador de Anuncios: de 5 a 56 compras" },
    });
  }
  const diego = getCase("diego-aviles");
  if (diego) out.push({
    client: diego.client, industry: diego.industry, value: diego.metrics[0].value, label: `${diego.metrics[0].label} en ${diego.metrics[2]?.value ?? "4"} meses`,
    note: `${diego.metrics[1].value} ${diego.metrics[1].label}.`,
    media: { video: diego.media.loop, poster: diego.media.reel?.poster ?? "", alt: "Diego Avilés, asesor inmobiliario, cuenta sus resultados" },
  });
  const cecilia = getCase("cecilia-ortiz");
  if (cecilia) out.push({
    client: cecilia.client, industry: cecilia.industry, value: cecilia.metrics[0].value, label: `${cecilia.metrics[0].label} ${cecilia.metrics[0].note ?? ""}`.trim(),
    note: `${cecilia.metrics[1].value} ${cecilia.metrics[1].label}, antes cero proyectos desde redes.`,
    media: { video: cecilia.media.loop, poster: cecilia.media.reel?.poster ?? "", alt: "Cecilia Ortiz, arquitecta, cuenta sus resultados" },
  });
  return out;
}

export default function AuditPage() {
  useOpenAuditListener();
  const root = useRef<HTMLDivElement>(null);
  const h = pickHeadline(typeof location !== "undefined" ? location.search : "");
  const proof = buildProof();
  useEffect(() => {
    document.title = `Calculadora de la Regla 1‑3 — ${brand.name}`;
  }, []);

  // Media wipes in (clip-path inset) as the proof strip enters. Content is visible without JS.
  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.utils.toArray<HTMLElement>("[data-wipe]").forEach((el, i) => {
      gsap.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, {
        clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "expo.out", delay: (i % 3) * 0.08,
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });
  }, []);

  const toCalculator = () => { track("audit_page_cta_clicked"); emit(EVT.openAudit); };

  return (
    <div ref={root} className="relative min-h-dvh overflow-x-clip bg-ink">
      <header className="relative px-5 pt-5 sm:px-10 sm:pt-8">
        <div className="container-x flex items-center justify-between gap-4">
          <Link to="/" aria-label={`${brand.name}, ir al inicio`} className="text-[1.05rem] sm:text-[1.2rem]">
            <Wordmark />
          </Link>
          <span className="hidden text-xs font-semibold text-mute sm:block">Meta Ads · TikTok Ads · Bolivia y Paraguay</span>
        </div>
      </header>

      <div className="relative">
        {/* 1 — The calculator */}
        <section id="auditoria" aria-labelledby="auditoria-h" className="px-5 pb-20 pt-10 sm:px-10 sm:pt-16">
          <div className="container-x grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
            <div className="lg:sticky lg:top-10 lg:self-start">
              <h1 id="auditoria-h" className="h1 text-[clamp(2.9rem,5.2vw,5rem)] text-bone">
                <Accent text={withPeriod(h.text)} />
              </h1>
              <span className="rule mt-6" aria-hidden="true" />
              <p className="lead mt-6">{h.sub}</p>
              <ul className="mt-8 hidden gap-3 sm:grid">
                {GETS.map((g) => (
                  <li key={g} className="flex gap-3 text-[0.95rem] text-bone">
                    <IconCheck className="mt-0.5 size-5 shrink-0 text-gold" />
                    {g}
                  </li>
                ))}
              </ul>
              {/* Real face above the fold: the founder who runs the audit */}
              <a href="#vf-audit-h" onClick={(e) => { e.preventDefault(); scrollToTarget("#vf-audit", -40); }} className="group mt-10 hidden items-center gap-5 border-t border-line pt-6 lg:flex">
                <span className="relative block aspect-[9/16] w-24 shrink-0 overflow-hidden rounded-lg bg-ink-3">
                  <AutoVideo src="/media/reels/auditoria-30min.mp4" poster="/media/reels/auditoria-30min.jpg" className="h-full w-full object-cover" />
                </span>
                <span>
                  <span className="block font-semibold text-bone">{cta.before.command}.</span>
                  <span className="mt-1 block text-sm text-mute">{cta.before.reason}</span>
                  <span className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-gold-hi group-hover:text-bone">
                    Mirá cómo es la auditoría de 30 minutos <IconArrow className="size-4" />
                  </span>
                </span>
              </a>
            </div>

            <div>
              <InteractiveLeadMagnet />
            </div>
          </div>
        </section>

        {/* 2 — Proof (cream editorial strip) */}
        <section aria-labelledby="vf-proof-h" className="theme-light section !pt-[clamp(4.5rem,9vw,8rem)]">
          <div className="container-x">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
              <h2 id="vf-proof-h" className="h2 lg:col-span-7">Números reales. <em>Clientes reales</em>.</h2>
              <p className="lead lg:col-span-5 lg:pb-2">
                Los mismos números que publicamos en nuestras cuentas. No somos una agencia decoradora: nos medimos en ventas.
              </p>
            </div>
            <ul className="mt-12 grid gap-10 md:grid-cols-3 md:gap-6 lg:mt-16">
              {proof.map((p, i) => (
                <li key={p.client} className={`grid content-start gap-5 ${i === 1 ? "md:mt-16" : ""}`}>
                  <figure data-wipe className="vf-proof-media aspect-[4/5]">
                    {p.media.video
                      ? <AutoVideo src={p.media.video} poster={p.media.poster} label={p.media.alt} />
                      : <img src={p.media.poster} alt={p.media.alt} loading="lazy" width={1080} height={1350} />}
                  </figure>
                  <div>
                    <p className="stat text-[clamp(3.6rem,7vw,5.5rem)] text-ink">{p.value}</p>
                    <span className="rule mt-3 !bg-gold-ink" aria-hidden="true" />
                    <p className="mt-4 text-base font-bold text-ink">{p.label}</p>
                    {p.note && <p className="mt-1 text-sm leading-relaxed text-ink/75">{p.note}</p>}
                    <p className="mt-3 text-sm font-semibold text-gold-ink">{p.client} · <span className="font-medium text-ink/75">{p.industry}</span></p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 3 — The founder explains the audit + 3-part CTA */}
        <section id="vf-audit" aria-labelledby="vf-audit-h" className="section">
          <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="mx-auto w-full max-w-[340px] lg:col-span-4 lg:max-w-none">
              <Reel src="/media/reels/auditoria-30min.mp4" poster="/media/reels/auditoria-30min.jpg" title="Así es la auditoría de 30 minutos" />
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <h2 id="vf-audit-h" className="h2">Después del número: <em>30 minutos</em> con tu cuenta.</h2>
              <blockquote className="mt-8 max-w-[52ch] border-l-2 border-gold pl-5 text-lg leading-relaxed text-bone">
                “Hacemos una auditoría total de toda la cuenta en 30 minutos máximo: vemos qué está fallando, qué podés cambiar y qué tenés que dejar de hacer.”
              </blockquote>
              <p className="mt-4 text-sm text-mute">Nuestro fundador, explicando la auditoría gratuita.</p>

              <div className="mt-10 border-t border-line pt-8">
                <p className="text-xl font-bold text-bone">{cta.before.command}.</p>
                <p className="mt-2 text-mute">{cta.before.next}</p>
                <p className="mt-1 text-mute">{cta.before.reason}</p>
                <button type="button" onClick={toCalculator} className="btn btn-gold mt-6 min-h-11 justify-center">
                  {cta.before.button} <IconArrow className="size-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <footer className="relative border-t border-line px-5 py-8 sm:px-10">
        <div className="container-x flex flex-col gap-2 text-xs text-mute sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {brand.name} · Estrategia · Sistemas · Resultados · {brand.countries.join(" y ")}.</p>
          <p>Tus datos se usan solo para enviarte tu resultado.</p>
        </div>
      </footer>
    </div>
  );
}
