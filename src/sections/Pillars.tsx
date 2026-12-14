/**
 * Los 4 Pilares — cream editorial index (their architecture-carousel look). Big Bebas numerals with the gold
 * rule, as on their slides. Desktop: hovering a row floats that pillar's image after the cursor (image from
 * their own carousel); touch: the image sits inline in the row. Feeds /servicios.
 */
import { useRef } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { useGsap } from "../lib/useIsomorphicGsap";
import { Link } from "../router/Router";
import { agency } from "../content/cases";
import SplitHeadline from "../components/SplitHeadline";
import { ArrowRight } from "./parts/icons";

const IMAGES = [
  { src: "/media/home/pilar-oferta.jpg", alt: "Caja negra con la frase “Tu oferta es tu mejor campaña”" },
  { src: "/media/home/pilar-creatividad.jpg", alt: "Foco encendido con el filamento en forma de V" },
  { src: "/media/home/pilar-distribucion.jpg", alt: "Logo de Meta sobre un pedestal blanco" },
  { src: "/media/home/pilar-optimizacion.jpg", alt: "Tablero de resultados de Varric Ads en una laptop" },
];

export default function Pillars() {
  const root = useRef<HTMLElement>(null);
  const follower = useRef<HTMLDivElement>(null);

  useGsap(root, () => {
    const el = root.current, f = follower.current;
    if (!el || !f || prefersReducedMotion()) return;
    // Row numerals count their gold rule in as each row enters.
    gsap.utils.toArray<HTMLElement>("[data-pillar]").forEach((row) => {
      gsap.fromTo(row.querySelector(".rule"), { scaleX: 0 }, { scaleX: 1, transformOrigin: "0 50%", duration: 1.1, ease: "expo.out",
        scrollTrigger: { trigger: row, start: "top 85%", once: true } });
      gsap.fromTo(row.querySelector("[data-num]"), { yPercent: 100 }, { yPercent: 0, duration: 1.2, ease: "expo.out",
        scrollTrigger: { trigger: row, start: "top 85%", once: true } });
    });
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const xTo = gsap.quickTo(f, "x", { duration: 0.7, ease: "power3.out" });
    const yTo = gsap.quickTo(f, "y", { duration: 0.7, ease: "power3.out" });
    const rTo = gsap.quickTo(f, "rotate", { duration: 0.9, ease: "power3.out" });
    let lastX = 0;
    const imgs = Array.from(f.querySelectorAll<HTMLElement>("[data-img]"));
    const list = el.querySelector<HTMLElement>("[data-list]")!;
    const move = (e: PointerEvent) => {
      const r = list.getBoundingClientRect();
      xTo(e.clientX - r.left); yTo(e.clientY - r.top);
      rTo(gsap.utils.clamp(-8, 8, (e.clientX - lastX) * 0.6)); lastX = e.clientX;
    };
    const show = (i: number) => {
      gsap.to(f, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "expo.out", overwrite: "auto" });
      imgs.forEach((im, j) => gsap.to(im, { clipPath: j === i ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 100% 0%)", duration: 0.6, ease: "expo.out", zIndex: j === i ? 2 : 1, overwrite: true }));
    };
    const hide = () => gsap.to(f, { autoAlpha: 0, scale: 0.85, duration: 0.4, ease: "power2.out", overwrite: "auto" });
    const rows = Array.from(el.querySelectorAll<HTMLElement>("[data-pillar]"));
    const enters = rows.map((row, i) => { const h = () => show(i); row.addEventListener("pointerenter", h); return h; });
    list.addEventListener("pointermove", move);
    list.addEventListener("pointerleave", hide);
    gsap.set(f, { autoAlpha: 0, scale: 0.85, xPercent: -50, yPercent: -50 });
    return () => {
      rows.forEach((row, i) => row.removeEventListener("pointerenter", enters[i]));
      list.removeEventListener("pointermove", move);
      list.removeEventListener("pointerleave", hide);
    };
  });

  return (
    <section ref={root} aria-labelledby="pilares-title" className="section theme-light relative overflow-hidden">
      <div className="container-x">
        <header className="grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-end">
          <SplitHeadline as="h2" id="pilares-title" className="h2 text-ink" text="Un sistema. *Crecimiento real.*" />
          <p className="max-w-[42ch] text-[1.05rem] leading-relaxed text-[#4a453c] md:justify-self-end md:pb-2" data-reveal>
            Cuando estos 4 pilares trabajan juntos, los resultados dejan de ser suerte y se convierten en un sistema predecible y escalable.
          </p>
        </header>

        <div data-list className="relative mt-14 md:mt-20">
          <ol>
            {agency.pillars.map((p, i) => (
              <li key={p.name} data-pillar data-cursor="hover"
                className="group grid grid-cols-[auto_1fr] items-start gap-x-5 gap-y-3 border-t border-[#d9d0bf] py-8 last:border-b md:grid-cols-[9rem_1.1fr_1fr] md:items-center md:gap-x-10 md:py-10">
                <div className="row-span-2 md:row-span-1">
                  <span className="rule bg-gold-ink" aria-hidden="true" />
                  <span className="block overflow-hidden">
                    <span data-num className="stat block pt-2 text-[clamp(3.6rem,7vw,6rem)] text-ink">{String(i + 1).padStart(2, "0")}</span>
                  </span>
                </div>
                <div>
                  <h3 className="h2 text-ink transition-colors duration-300 md:group-hover:text-gold-ink">{p.name}<span className="text-gold-ink">.</span></h3>
                  <p className="mt-1 text-[1.05rem] font-semibold text-ink">{p.line}</p>
                </div>
                <div className="col-start-2 flex items-start gap-5 md:col-start-auto">
                  <p className="max-w-[46ch] text-[0.98rem] leading-relaxed text-[#4a453c]">{p.body}</p>
                  <img src={IMAGES[i].src} alt={IMAGES[i].alt} loading="lazy"
                    className="hidden aspect-[4/5] w-24 shrink-0 rounded-lg object-cover max-md:block" />
                </div>
              </li>
            ))}
          </ol>
          {/* Cursor-following image (fine pointers) */}
          <div ref={follower} aria-hidden="true" className="pointer-events-none invisible absolute left-0 top-0 z-10 hidden w-[17rem] opacity-0 md:block">
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl shadow-[0_40px_80px_-30px_#0a090899]">
              {IMAGES.map((im) => (
                <img key={im.src} data-img src={im.src} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: "inset(0% 0% 100% 0%)" }} />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 md:mt-16" data-reveal>
          <Link to="/servicios" className="btn btn-ghost group min-h-12">
            Ver cómo trabajamos cada pilar
            <ArrowRight className="size-5 transition-transform duration-500 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
