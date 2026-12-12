/**
 * Regla 1‑3 teaser — the founder explains it on camera (reel with sound), the ratio is set huge and the
 * "3" pulls away from the "1" as you scroll. Leads into the calculator (#auditoria) right below, and /metodo.
 */
import { useRef } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { useGsap } from "../lib/useIsomorphicGsap";
import { emit, EVT } from "../lib/events";
import { track } from "../lib/analytics";
import { Link } from "../router/Router";
import { Reel } from "../components/media/Video";
import SplitHeadline from "../components/SplitHeadline";
import { Tilt } from "./parts/Tilt";
import { ArrowRight } from "./parts/icons";

export default function Rule13() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    const st = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.6 };
    gsap.fromTo("[data-r1]", { xPercent: 18 }, { xPercent: -6, ease: "none", scrollTrigger: st });
    gsap.fromTo("[data-r3]", { xPercent: -40 }, { xPercent: 12, ease: "none", scrollTrigger: st });
    gsap.fromTo("[data-rcolon]", { scaleY: 0.2, autoAlpha: 0.2 }, { scaleY: 1, autoAlpha: 1, ease: "none", scrollTrigger: { ...st, end: "center center" } });
    gsap.fromTo("[data-phone]", { yPercent: 12 }, { yPercent: -10, ease: "none", scrollTrigger: st });
  });

  return (
    <section ref={root} id="regla-1-3" aria-labelledby="regla-title" className="section overflow-hidden bg-ink">
      <div className="container-x grid gap-14 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:items-center md:gap-16">
        <div data-phone className="mx-auto w-[min(76vw,22rem)] md:order-none">
          <Tilt rest={-3}>
            <Reel src="/media/reels/regla-1-3.mp4" poster="/media/reels/regla-1-3.jpg" title="La Regla 1‑3, explicada por nuestro fundador"
              className="shadow-[0_40px_80px_-30px_#000] ring-1 ring-bone/10" />
          </Tilt>
        </div>

        <div>
          <p aria-hidden="true" className="stat flex select-none items-center whitespace-nowrap text-[clamp(8rem,26vw,22rem)] leading-[0.8]">
            <span data-r1 className="inline-block text-bone">1</span>
            <span data-rcolon className="mx-[0.06em] inline-block text-gold-lo">:</span>
            <span data-r3 className="inline-block text-gold">3</span>
          </p>
          <SplitHeadline as="h2" id="regla-title" className="h2 mt-6" text="Por cada dólar, *recuperá tres.*" />
          <p className="lead mt-6 text-bone/75" data-reveal>
            Si estás invirtiendo más de 1000 dólares al mes y no tenés por lo menos 1 a 3, tenés un serio problema en tu sistema de marketing.
            Es el piso mínimo antes de escalar.
          </p>
          <p className="mt-4 max-w-[58ch] text-[1rem] leading-relaxed text-mute" data-reveal data-reveal-delay="0.05">
            Hay campañas que hacen 1:5 o 1:10. No por suerte: los anuncios están bien trabajados, la estrategia es correcta y el sistema de adquisición está comprobado.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row" data-reveal data-reveal-delay="0.1">
            <button type="button" className="btn btn-gold group min-h-12 justify-center"
              onClick={() => { track("cta_clicked", { from: "home_rule13", target: "calculator" }); emit(EVT.openAudit, { from: "home_rule13" }); }}>
              Calcular mi número
              <ArrowRight className="size-5 transition-transform duration-500 group-hover:translate-x-1" />
            </button>
            <Link to="/metodo" className="btn btn-ghost min-h-12 justify-center">Conocé el método</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
