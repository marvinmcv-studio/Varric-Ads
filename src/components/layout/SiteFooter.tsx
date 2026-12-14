/**
 * SiteFooter (OWNER: shell agent).
 *  1. Closing CTA band over full-bleed footage (the frame opens to full-bleed as it scrolls in) → /auditoria
 *     (or opens the on-page calculator when the page has one).
 *  2. Footer grid: wordmark + tagline, pages, cases, channels, markets, legal.
 *  3. Signature sign-off: the V mark draws and "ARRIC" rises letter by letter, completing VARRIC.
 */
import { useRef, type MouseEvent } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../../lib/motion";
import { useGsap } from "../../lib/useIsomorphicGsap";
import { emit, EVT } from "../../lib/events";
import { track } from "../../lib/analytics";
import { Link, useRouter } from "../../router/Router";
import { navRoutes, caseRoute } from "../../router/routes";
import { cases, agency } from "../../content/cases";
import { brand, cta } from "../../features/lead-funnel/funnel.config";
import Wordmark from "../brand/Wordmark";
import VMark from "../brand/VMark";
import RiseHeadline from "./RiseHeadline";
import { AutoVideo } from "../media/Video";
import { ArrowIcon, ExternalLink, bookingHref } from "./ui";

const headline = `${cta.before.command.replace("perdiendo", "*perdiendo*")}.`;

export default function SiteFooter() {
  const root = useRef<HTMLElement>(null);
  const { path } = useRouter();
  const year = new Date().getFullYear();

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    const band = root.current!.querySelector("[data-ft-band]");
    gsap.fromTo("[data-ft-frame]", { clipPath: "inset(10% 5% 0% 5% round 28px)" }, {
      clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none",
      scrollTrigger: { trigger: band, start: "top bottom", end: "top 15%", scrub: 0.5 },
    });
    gsap.fromTo("[data-ft-video]", { yPercent: -5, scale: 1.15 }, {
      yPercent: 5, scale: 1.12, ease: "none",
      scrollTrigger: { trigger: band, start: "top bottom", end: "bottom top", scrub: true },
    });
    gsap.fromTo("[data-ft-fade]", { autoAlpha: 0, y: 24 }, {
      autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.08,
      scrollTrigger: { trigger: band, start: "top 45%", once: true },
    });
    // Sign-off: V draws, letters rise in sequence.
    const sign = root.current!.querySelector("[data-ft-sign]");
    const tl = gsap.timeline({ paused: true });
    tl.fromTo("[data-ft-sign] path", { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "power2.inOut", duration: 1.4 }, 0)
      .fromTo("[data-ft-letter]", { yPercent: 105 }, { yPercent: 0, ease: "expo.out", duration: 1.2, stagger: 0.08 }, 0.35);
    ScrollTrigger.create({ trigger: sign, start: "top 92%", once: true, onEnter: () => tl.play() });
  }, [path]);

  const toAudit = (e: MouseEvent<HTMLAnchorElement>) => {
    track("cta_clicked", { from: "footer_band", path });
    if (document.getElementById("auditoria")) { e.preventDefault(); emit(EVT.openAudit, { from: "footer" }); }
  };

  return (
    <footer ref={root} className="relative overflow-hidden bg-ink">
      {/* ── 1. Closing CTA over footage ── */}
      <section data-ft-band aria-labelledby="ft-cta" className="relative">
        <div data-ft-frame className="relative flex min-h-[94svh] items-end overflow-hidden">
          <div data-ft-video className="absolute inset-0">
            <AutoVideo src="/media/wide/reunion.mp4" poster="/media/wide/reunion.jpg" className="h-full w-full object-cover" style={{ objectPosition: "50% 30%" }} />
          </div>
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/25" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-ink/70 to-transparent" />

          <div className="relative w-full px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(3rem,8vw,6.5rem)] pt-40">
            <div className="container-x">
              <RiseHeadline as="h2" id="ft-cta" text={headline} className="h1 max-w-[13ch]" />
              <div className="mt-10 grid gap-8 md:mt-12 md:grid-cols-12 md:items-end">
                <div className="md:col-span-6 lg:col-span-5">
                  <p data-ft-fade className="text-[1.15rem] font-semibold leading-snug text-bone md:text-[1.3rem]">{cta.before.next}</p>
                  <p data-ft-fade className="mt-3 max-w-[46ch] leading-relaxed text-bone/75">{cta.before.reason}</p>
                </div>
                <div data-ft-fade className="flex flex-wrap items-center gap-3 md:col-span-6 md:justify-end lg:col-span-7">
                  <Link to="/auditoria" onClick={toAudit} className="btn btn-gold !px-7 !py-4 text-base" data-cursor="hover">
                    {cta.before.button} <ArrowIcon />
                  </Link>
                  <ExternalLink href={bookingHref} onClick={() => track("cta_clicked", { from: "footer_band", target: "booking" })}
                    className="btn btn-ghost !bg-ink/40 !py-4">
                    Agendar la auditoría de 30 min
                  </ExternalLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. Footer grid ── */}
      <div className="relative px-[clamp(1.25rem,5vw,4rem)] pt-20 md:pt-28">
        <div className="container-x">
          <div className="grid gap-12 md:grid-cols-12 md:gap-8">
            <div className="md:col-span-4">
              <Link to="/" aria-label="Varric Ads Estrategia · Sistemas · Resultados — inicio" className="inline-flex">
                <Wordmark tagline className="text-[1.6rem]" />
              </Link>
              <p className="mt-8 max-w-[30ch] text-[1.05rem] leading-relaxed text-bone/80">{agency.positioning}</p>
            </div>

            <nav aria-label="Páginas" className="md:col-span-2 md:col-start-6">
              <p className="text-[0.8rem] font-semibold text-mute">Sitio</p>
              <ul className="mt-3">
                {navRoutes.map((r) => (
                  <li key={r.path}>
                    <Link to={r.path} aria-current={path === r.path ? "page" : undefined}
                      className={`inline-flex min-h-10 items-center transition-colors hover:text-gold ${path === r.path ? "text-gold" : "text-bone"}`}>{r.nav}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Casos" className="md:col-span-3">
              <p className="text-[0.8rem] font-semibold text-mute">Casos</p>
              <ul className="mt-3">
                {cases.map((c) => (
                  <li key={c.slug}>
                    <Link to={caseRoute(c.slug)} className="group inline-flex min-h-10 flex-wrap items-baseline gap-x-2 text-bone transition-colors hover:text-gold">
                      {c.client} <span className="text-[0.8rem] text-mute transition-colors group-hover:text-gold/80">{c.industry.split(" · ")[0]}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="md:col-span-2">
              <p className="text-[0.8rem] font-semibold text-mute">Hablemos</p>
              <ul className="mt-3">
                {[
                  { label: "Instagram", href: brand.instagram },
                  { label: "Facebook", href: brand.facebook },
                  { label: "Escribinos por DM", href: brand.instagramDM },
                ].map((l) => (
                  <li key={l.label}>
                    <ExternalLink href={l.href} className="group inline-flex min-h-10 items-center gap-1.5 text-bone transition-colors hover:text-gold">
                      {l.label}
                      <ArrowIcon diagonal className="size-3.5 text-mute transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold" />
                    </ExternalLink>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-bone">Bolivia · Paraguay</p>
              <p className="mt-1 text-[0.9rem] text-mute">Santa Cruz de la Sierra</p>
            </div>
          </div>

          <div className="mt-16 flex flex-col gap-2 border-t border-line pt-6 text-[0.8rem] text-mute md:mt-24 md:flex-row md:items-center md:justify-between">
            <p>© {year} {brand.name}. {agency.tagline}.</p>
            <p className="flex flex-col gap-2 md:flex-row md:gap-6">
              <Link to="/privacidad" className="text-bone underline-offset-4 hover:text-gold hover:underline">Política de privacidad</Link>
              <span>Meta, Facebook, Instagram y TikTok son marcas de sus respectivos dueños.</span>
            </p>
          </div>
        </div>

        {/* ── 3. Sign-off ── */}
        <div data-ft-sign aria-hidden="true" className="pointer-events-none mt-10 flex select-none items-end justify-center gap-[1.5vw] overflow-hidden pb-[calc(2vw+5.5rem)] md:mt-14 md:pb-[2vw]">
          <VMark draw strokeWidth={4.2} className="mb-[0.6vw] h-[21vw] w-auto shrink-0 text-gold" />
          <span className="flex font-display leading-[0.78] text-bone text-[30vw]">
            {"ARRIC".split("").map((ch, i) => (
              <span key={i} className="inline-block overflow-hidden pt-[0.02em]"><span data-ft-letter className="inline-block">{ch}</span></span>
            ))}
          </span>
        </div>
      </div>
    </footer>
  );
}
