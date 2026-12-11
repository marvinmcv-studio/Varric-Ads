/** Standalone /auditoria route for ad traffic: wordmark only (no nav leaks), headline, calculator, proof strip. */
import { useEffect } from "react";
import { brand, cta, pickHeadline } from "./funnel.config";
import InteractiveLeadMagnet from "./InteractiveLeadMagnet";
import { useOpenAuditListener, GETS } from "./AuditSection";
import { Accent, IconCheck } from "./ui";

const PROOF = [
  { k: brand.generatedForClients, v: "generados para clientes" },
  { k: `Desde ${brand.since}`, v: "haciendo anuncios que venden" },
  { k: "BO · PY", v: brand.countries.join(" y ") },
];

export default function AuditPage() {
  useOpenAuditListener();
  const h = pickHeadline(typeof location !== "undefined" ? location.search : "");
  useEffect(() => {
    document.title = `Calculadora de la Regla 1‑3 — ${brand.name}`;
  }, []);

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-ink">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[60vh]"
        style={{ background: "radial-gradient(60% 60% at 70% 0%, color-mix(in oklab, var(--color-gold) 12%, transparent), transparent 70%)" }} />

      <header className="relative px-5 pt-5 sm:px-10 sm:pt-8">
        <div className="container-x flex items-center justify-between">
          <span className="flex items-center gap-3">
            <img src="/media/logo-avatar.jpg" alt="" width={36} height={36} className="size-9 rounded-full border border-line object-cover" />
            <span className="font-display text-sm font-extrabold uppercase tracking-[0.22em] text-bone">{brand.name}</span>
          </span>
          <span className="hidden font-mono text-xs uppercase tracking-[0.18em] text-mute sm:block">Meta Ads · TikTok Ads</span>
        </div>
      </header>

      <main id="main" className="relative px-5 pb-16 pt-10 sm:px-10 sm:pt-16">
        <section id="auditoria" aria-labelledby="auditoria-h" className="container-x grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <div className="lg:sticky lg:top-10 lg:self-start">
            <p className="eyebrow">— {h.eyebrow}</p>
            <h1 id="auditoria-h" className="display mt-5 text-[clamp(2.1rem,4.2vw,3.5rem)] text-bone">
              <Accent text={h.text} />
            </h1>
            <p className="lead mt-6">{h.sub}</p>
            <ul className="mt-8 hidden gap-3 sm:grid">
              {GETS.map((g) => (
                <li key={g} className="flex gap-3 text-[0.95rem] text-bone">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-gold/50 text-gold-hi">
                    <IconCheck className="size-3" />
                  </span>
                  {g}
                </li>
              ))}
            </ul>
            <p className="mt-8 hidden text-sm text-mute lg:block"><span className="text-bone">{cta.before.command}.</span> {cta.before.reason}</p>

            <dl className="mt-10 hidden grid-cols-3 gap-4 border-t border-line pt-6 lg:grid">
              {PROOF.map((p) => (
                <div key={p.k}>
                  <dt className="font-mono text-lg text-gold-hi">{p.k}</dt>
                  <dd className="mt-1 text-xs leading-snug text-mute">{p.v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <InteractiveLeadMagnet />
            <dl className="mt-8 grid grid-cols-3 gap-3 lg:hidden">
              {PROOF.map((p) => (
                <div key={p.k} className="border-t border-line pt-3">
                  <dt className="font-mono text-sm text-gold-hi">{p.k}</dt>
                  <dd className="mt-1 text-[0.7rem] leading-snug text-mute">{p.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <footer className="relative border-t border-line px-5 py-8 sm:px-10">
        <div className="container-x flex flex-col gap-2 text-xs text-mute sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {brand.name} · Anuncios en Meta y TikTok para {brand.countries.join(" y ")}.</p>
          <p>Tus datos se usan solo para enviarte tu resultado.</p>
        </div>
      </footer>
    </div>
  );
}
