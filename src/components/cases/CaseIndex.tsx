/**
 * Editorial index of every case (no filters): one row per case, big client name, industry, hero result.
 * Fine pointers get a framed media preview that trails the cursor and swaps per row.
 */
import { useRef, useState } from "react";
import { cases } from "../../content/cases";
import { caseRoute } from "../../router/routes";
import { Link } from "../../router/Router";
import { gsap, prefersReducedMotion } from "../../lib/motion";
import { useGsap } from "../../lib/useIsomorphicGsap";
import Headline from "./Headline";
import { presentation } from "./presentation";
import { ArrowUpRight } from "./icons";
import "./cases.css";

export default function CaseIndex() {
  const root = useRef<HTMLElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState<string | null>(null);
  const mover = useRef<{ x: (v: number) => void; y: (v: number) => void; show: (on: boolean) => void } | null>(null);

  useGsap(root, () => {
    const el = preview.current;
    if (!el || prefersReducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const x = gsap.quickTo(el, "x", { duration: 0.7, ease: "expo.out" });
    const y = gsap.quickTo(el, "y", { duration: 0.7, ease: "expo.out" });
    mover.current = {
      x, y,
      show: (on) => gsap.to(el, { autoAlpha: on ? 1 : 0, scale: on ? 1 : 0.85, rotate: on ? -3 : 0, duration: 0.5, ease: "expo.out", overwrite: "auto" }),
    };
    gsap.from("[data-ci-row]", { yPercent: 40, autoAlpha: 0, duration: 1, ease: "expo.out", stagger: 0.07,
      scrollTrigger: { trigger: "[data-ci-list]", start: "top 85%", once: true } });
    return () => { mover.current = null; };
  });

  const onMove = (e: React.PointerEvent) => {
    if (!mover.current) return;
    mover.current.x(e.clientX + 28);
    mover.current.y(e.clientY - 150);
  };

  return (
    <section ref={root} aria-labelledby="indice-title" className="section border-t border-line" onPointerMove={onMove}>
      <div className="container-x">
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <Headline as="h2" id="indice-title" className="h2" text="Todos los *casos*." />
          <p className="max-w-[34ch] text-base leading-relaxed text-mute md:text-right" data-reveal>Cada fila abre el caso completo: el problema, lo que hicimos y los números.</p>
        </div>
        <ul className="mt-14 border-t border-line md:mt-20" data-ci-list onPointerLeave={() => { mover.current?.show(false); setCurrent(null); }}>
          {cases.map((c) => {
            const m = c.metrics[0];
            return (
              <li key={c.slug} className="border-b border-line" data-ci-row>
                <Link to={caseRoute(c.slug)} className="ci-row group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 py-7 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.9fr)_auto] md:py-9"
                  onPointerEnter={() => { setCurrent(c.slug); mover.current?.show(true); }}>
                  <span className="ci-name h3 text-[clamp(2.2rem,4.4vw,4rem)] text-bone">{c.client}</span>
                  <span className="order-3 col-span-2 text-sm text-mute md:order-none md:col-span-1 md:text-base">{c.industry}</span>
                  <span className="order-4 col-span-2 flex items-baseline gap-3 md:order-none md:col-span-1">
                    <span className="stat text-[2.4rem] text-gold md:text-[3rem]">{m.value}</span>
                    <span className="text-sm text-mute">{m.label}</span>
                  </span>
                  <span className="grid size-12 place-items-center rounded-full border border-line text-bone transition-colors duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-ink md:size-14" aria-hidden="true">
                    <ArrowUpRight className="size-5" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <div ref={preview} className="ci-preview" aria-hidden="true">
        {cases.map((c) => (
          <img key={c.slug} src={presentation(c.slug).panel.image} alt="" loading="lazy" decoding="async"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${presentation(c.slug).panel.crop ? "origin-bottom scale-[1.3]" : ""} ${current === c.slug ? "opacity-100" : "opacity-0"}`} />
        ))}
      </div>
    </section>
  );
}
