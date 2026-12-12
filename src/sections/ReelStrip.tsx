/**
 * ReelStrip — two film strips of their reels running in opposite directions. Scroll velocity speeds them up,
 * skews them and flips their direction (same engine as Marquee). Purely visual density: aria-hidden,
 * with one line of copy that points to their Instagram.
 */
import { useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../lib/motion";
import { useGsap } from "../lib/useIsomorphicGsap";
import { brand } from "../features/lead-funnel/funnel.config";
import { ArrowUpRight } from "./parts/icons";

const ROW_A = ["no-decoradora", "diego", "56-dias", "lions-resultados", "fundador", "cecilia"].map((n) => `/media/reels/${n}.jpg`);
const ROW_B = [
  "/media/home/loop-fundador-terraza.jpg", "/media/reels/bailando.jpg", "/media/home/loop-oficina.jpg", "/media/home/groove.jpg",
  "/media/reels/regla-1-3.jpg", "/media/reels/temporada.jpg", "/media/home/loop-estudio.jpg", "/media/reels/auditoria-30min.jpg",
];

function Perf() {
  return <div aria-hidden="true" className="h-3 w-full bg-[radial-gradient(circle_at_center,var(--color-ink)_0_3px,transparent_3.5px)] bg-[length:22px_12px] bg-repeat-x opacity-90" />;
}

function Strip({ items, dir, speed }: { items: string[]; dir: 1 | -1; speed: number }) {
  const row = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useGsap(row, () => {
    const el = track.current;
    if (!el || prefersReducedMotion()) return;
    const half = el.scrollWidth / 2;
    const loop = gsap.fromTo(el, { x: dir < 0 ? 0 : -half }, { x: dir < 0 ? -half : 0, duration: half / speed, ease: "none", repeat: -1 });
    loop.totalTime(loop.duration() * 500);
    const skewTo = gsap.quickTo(el, "skewX", { duration: 0.5, ease: "power3.out" });
    let boost = 1, sign = 1;
    ScrollTrigger.create({
      trigger: row.current, start: "top bottom", end: "bottom top",
      onUpdate: (self) => {
        const v = self.getVelocity();
        boost = 1 + Math.min(Math.abs(v) / 180, 8);
        sign = self.direction;
        skewTo(gsap.utils.clamp(-8, 8, (v / 260) * -dir));
      },
    });
    const tick = () => { boost += (1 - boost) * 0.06; loop.timeScale(boost * sign); if (Math.abs(boost - 1) < 0.02) skewTo(0); };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [dir, speed]);

  const group = (k: number) => (
    <div key={k} className="flex shrink-0 gap-3 pr-3 md:gap-4 md:pr-4">
      {items.map((src) => (
        <div key={src + k} className="relative w-[34vw] max-w-[15rem] shrink-0 overflow-hidden rounded-md bg-ink-3 md:w-[15vw]">
          <img src={src} alt="" loading="lazy" className="aspect-[9/16] w-full object-cover grayscale-[35%] transition duration-700 hover:grayscale-0" />
        </div>
      ))}
    </div>
  );
  return (
    <div ref={row} className="overflow-hidden bg-ink-3 py-2">
      <Perf />
      <div ref={track} className="flex w-max py-2 will-change-transform">{group(0)}{group(1)}</div>
      <Perf />
    </div>
  );
}

export default function ReelStrip() {
  return (
    <section aria-labelledby="reels-title" className="relative overflow-hidden bg-ink py-[clamp(4rem,9vw,8rem)]">
      <div aria-hidden="true" className="-mx-[6vw] flex -rotate-[2deg] flex-col gap-5 md:gap-7">
        <Strip items={ROW_A} dir={-1} speed={38} />
        <Strip items={ROW_B} dir={1} speed={30} />
      </div>
      <div className="container-x relative mt-12 flex flex-col gap-6 px-[clamp(1.25rem,5vw,4rem)] md:mt-16 md:flex-row md:items-end md:justify-between">
        <h2 id="reels-title" className="h2 max-w-[18ch]">Contenido que <em>vende</em>, no que decora.</h2>
        <a href={brand.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-ghost group min-h-12 self-start md:self-auto">
          Ver más en Instagram
          <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          <span className="sr-only">(se abre en una pestaña nueva)</span>
        </a>
      </div>
    </section>
  );
}
