import { useRef } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { useGsap } from "../lib/useIsomorphicGsap";
import { brand } from "../features/lead-funnel/funnel.config";
import { AuditButton } from "./parts/AuditButton";
import { ArrowUpRight } from "./parts/icons";

const links = [
  { label: "Instagram", href: brand.instagram },
  { label: "Facebook", href: brand.facebook },
  { label: "Escribinos por DM", href: brand.instagramDM },
];
const nav = [
  { label: "La Regla 1‑3", href: "#regla" },
  { label: "Resultados", href: "#resultados" },
  { label: "La oferta", href: "#oferta" },
  { label: "Cómo trabajamos", href: "#proceso" },
  { label: "Preguntas", href: "#faq" },
];

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const year = new Date().getFullYear();

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.fromTo(".ft-mark", { clipPath: "inset(100% 0 0 0)", yPercent: 25 }, {
      clipPath: "inset(0% 0 0 0)", yPercent: 0, ease: "none",
      scrollTrigger: { trigger: root.current, start: "top 85%", end: "bottom bottom", scrub: 0.6 },
    });
  });

  return (
    <footer ref={root} className="relative overflow-hidden border-t border-line bg-ink px-[clamp(1.25rem,5vw,4rem)] pt-20">
      <div className="container-x">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-2xl font-extrabold tracking-[0.18em] text-bone">
              VARRIC <span className="text-gold">ADS</span>
            </p>
            <p className="mt-4 max-w-sm leading-relaxed text-mute">
              Anuncios en Meta y TikTok que se miden en ventas. Primero 1:3, después escala.
            </p>
            <AuditButton from="footer" className="mt-8" />
          </div>

          <nav aria-label="Secciones" className="md:col-span-3 md:col-start-7">
            <p className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-dim">Sitio</p>
            <ul className="mt-4 space-y-1">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="inline-flex min-h-11 items-center text-bone underline-offset-4 transition-colors hover:text-gold-hi hover:underline">{n.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <p className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-dim">Contacto</p>
            <ul className="mt-4 space-y-1">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="group inline-flex min-h-11 items-center gap-2 text-bone underline-offset-4 transition-colors hover:text-gold-hi hover:underline">
                    {l.label}
                    <ArrowUpRight className="size-4 text-dim transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold" />
                    <span className="sr-only">(se abre en una pestaña nueva)</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-mute">{brand.countries.join(" · ")}</p>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-2 border-t border-line py-6 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-dim md:flex-row md:justify-between">
          <p>© {year} {brand.name} · Desde {brand.since}</p>
          <p>Meta Ads · TikTok Ads</p>
          <p className="normal-case tracking-normal">Meta y TikTok son marcas de sus respectivos dueños.</p>
        </div>
      </div>

      <p
        aria-hidden
        className="ft-mark pointer-events-none -mb-[0.1em] select-none text-center font-display font-black leading-[0.8] tracking-[-0.04em] text-ink text-[22vw]"
        style={{ WebkitTextStroke: "2px var(--color-gold-lo)", paintOrder: "stroke fill" }}
      >
        VARRIC
      </p>
    </footer>
  );
}
