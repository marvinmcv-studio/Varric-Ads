/** 404 (OWNER: shell agent) — the V mark draws itself, then the way back to the pages that matter. */
import { useRef } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { useGsap } from "../lib/useIsomorphicGsap";
import { Link } from "../router/Router";
import VMark from "../components/brand/VMark";
import RiseHeadline from "../components/layout/RiseHeadline";
import { ArrowIcon } from "../components/layout/ui";

const LINKS = [
  { to: "/", label: "Inicio" },
  { to: "/casos", label: "Casos" },
  { to: "/servicios", label: "Servicios" },
  { to: "/contacto", label: "Contacto" },
];

export default function NotFound() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.fromTo("[data-nf-mark] path", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2, ease: "power2.inOut", delay: 0.2 });
    gsap.fromTo("[data-nf-fade]", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.07, delay: 0.9 });
  });
  return (
    <section ref={root} className="relative flex min-h-[100svh] items-center overflow-hidden bg-ink px-[clamp(1.25rem,5vw,4rem)] pb-20 pt-32">
      <div data-nf-mark aria-hidden="true" className="pointer-events-none absolute -right-[12vw] top-1/2 -translate-y-1/2 max-md:-right-[40vw]">
        <VMark draw strokeWidth={1.4} className="h-[90vh] w-auto text-gold/35 max-md:h-[70vh]" />
      </div>
      <div className="container-x relative w-full">
        <p data-nf-fade className="stat text-[clamp(4rem,9vw,7rem)] text-gold">404</p>
        <RiseHeadline as="h1" text="Esta página *no existe*." className="h1 mt-4 max-w-[9ch]" delay={0.3} />
        <p data-nf-fade className="lead mt-8">Puede que el enlace esté mal escrito o que la página se haya movido. Lo que sí existe: casos reales y una auditoría gratis de 30 minutos.</p>
        <ul data-nf-fade className="mt-10 flex flex-wrap gap-x-8 gap-y-2">
          {LINKS.map((l) => (
            <li key={l.to}>
              <Link to={l.to} className="group inline-flex min-h-11 items-center gap-2 font-display text-[2rem] uppercase text-bone transition-colors hover:text-gold">
                {l.label}<ArrowIcon className="size-5 transition-transform duration-500 group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
        <Link data-nf-fade to="/auditoria" className="btn btn-gold mt-10">Auditoría gratis <ArrowIcon /></Link>
      </div>
    </section>
  );
}
