/**
 * Hero v3 — the signature moment. The Regla 1‑3 is set as ONE sentence that runs across the screen and
 * through the glitter: "POR CADA DÓLAR QUE INVERTÍS, [$1] TENÉS QUE RECUPERAR TRES." The particles fill a
 * slot in the layout, so type and glyph are one composition. One pinned, scroll-scrubbed story:
 *   1. "$1" in gold particles → 2. "×3"; as it morphs, the value flows across the sentence: the left phrase
 *      empties to an outline while the right phrase fills in
 *   3. the field converges into the Varric V monogram (centre stage, bloom up)
 *   4. the V fills with real footage, then opens as a mask (clip-path polygon zooming through the V's solid
 *      body) until the footage is full-bleed, with a gold edge riding the mask and particles bursting past
 *   5. the manifesto line rises over the footage and the page takes over.
 * Reduced motion / no WebGL: a static composition with the footage visible behind the headline.
 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../lib/motion";
import { track } from "../lib/analytics";
import { agency } from "../content/cases";
import SplitHeadline from "../components/SplitHeadline";
import MagneticButton from "../components/MagneticButton";
import Preloader, { onSiteLoaded } from "../components/Preloader";
import { AutoVideo } from "../components/media/Video";
import { hasWebGL, particleBudget } from "../three/webgl";
import { V_CENTER, V_FILL, V_HEIGHT, vCoverAnchor } from "../three/vmark";
import type { MorphState, ParticleMorphHandle } from "../three/ParticleMorph";
import { ArrowRight } from "./parts/icons";

const MOBILE_MQ = "(max-width: 767px)";
const HERO_VIDEO = { src: "/media/home/hero.mp4", poster: "/media/home/hero.jpg" };

/** CSS-pixel height of the V in the hero — shared by the particle field and the mask. */
function vHeightPx(w: number, h: number) {
  return w < 768 ? Math.min(h * 0.4, w * 0.6) : Math.min(h * 0.5, w * 0.34);
}

/** V polygon (CSS px) at zoom progress t∈[0,1]: from the particle V's footprint to covering the viewport. */
function vMaskPoints(w: number, h: number, t: number) {
  const s0 = vHeightPx(w, h) / V_HEIGHT;
  const A = vCoverAnchor(w / h);
  const s1 = (h / (2 * A.halfH)) * 1.15;
  const s = s0 * Math.pow(s1 / s0, t);
  const ay0 = h / 2 + (A.y - V_CENTER.y) * s0;
  const ay = ay0 + (h / 2 - ay0) * t;
  return V_FILL.map(([x, y]) => [w / 2 + (x - V_CENTER.x) * s, ay + (y - A.y) * s] as const);
}

/**
 * One half of the equation, drawn twice: a hairline outline underneath and a solid fill on top whose clip-path
 * the scroll story wipes. Desktop sets three short lines hugging the glyph; mobile two lines, centred.
 */
function Phrase({ side, desk, mob, filled }: { side: "a" | "b"; desk: ReactNode[]; mob: ReactNode[]; filled: boolean }) {
  const lines = () => (
    <>
      {desk.map((l, i) => <span key={`d${i}`} className="-mt-[0.16em] hidden overflow-hidden pb-[0.05em] pt-[0.16em] md:block"><span data-eq-line className="block">{l}</span></span>)}
      {mob.map((l, i) => <span key={`m${i}`} className="-mt-[0.16em] block overflow-hidden pb-[0.05em] pt-[0.16em] md:hidden"><span data-eq-line className="block">{l}</span></span>)}
    </>
  );
  return (
    <div data-eq={side} className={`relative text-center ${side === "a" ? "md:text-right" : "md:text-left"}`}>
      <div className="eq-outline">{lines()}</div>
      <div data-eq-fill className="eq-fill absolute inset-0"
        style={{ clipPath: filled ? "inset(-30% 0% -30% 0%)" : "inset(-30% 100% -30% 0%)" }}>{lines()}</div>
    </div>
  );
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const gl = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const edge = useRef<SVGPolygonElement>(null);
  const morph = useRef<MorphState>({ morph: 0, dissolve: 0 });
  const scene = useRef<ParticleMorphHandle | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [isStatic, setStatic] = useState(() => prefersReducedMotion());

  // ── Intro: wait for the preloader, then reveal.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) { setLoaded(true); return; }
    const items = el.querySelectorAll("[data-hero-in]");
    const lines = el.querySelectorAll("[data-eq-line]");
    const rule = el.querySelector("[data-rule]");
    gsap.set(items, { autoAlpha: 0, y: 24 });
    gsap.set(lines, { yPercent: 108 });
    if (rule) gsap.set(rule, { scaleX: 0 });
    const off = onSiteLoaded(() => {
      setLoaded(true);
      // The sentence rises line by line, the ledger rule draws under it, then the offer settles in.
      gsap.to(lines, { yPercent: 0, duration: 1.4, ease: "expo.out", stagger: 0.07, delay: 0.1 });
      if (rule) gsap.to(rule, { scaleX: 1, duration: 1.6, ease: "expo.inOut", delay: 0.35 });
      gsap.to(items, { autoAlpha: 1, y: 0, duration: 1.2, ease: "expo.out", stagger: 0.08, delay: 0.75 });
    });
    return () => {
      off(); gsap.killTweensOf([items, lines, rule].flatMap((x) => (x ? [...(x instanceof NodeList ? x : [x])] : [])));
      gsap.set(items, { clearProps: "opacity,visibility,transform" });
      gsap.set(lines, { clearProps: "transform" });
      if (rule) gsap.set(rule, { clearProps: "transform" });
    };
  }, []);

  // ── Scroll story (pin + scrub). Built synchronously so pin spacing exists before later sections measure.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || isStatic) return;
    const mm = gsap.matchMedia();
    mm.add({ mobile: MOBILE_MQ, desktop: "(min-width: 768px)" }, (c) => {
      const isMobile = !!c.conditions?.mobile;
      const q = gsap.utils.selector(el);
      const st = morph.current;
      st.morph = 0; st.dissolve = 0;
      const zoom = { t: 0 };
      const paint = () => {
        const L = layer.current; if (!L) return;
        const w = L.clientWidth, h = L.clientHeight;
        const pts = vMaskPoints(w, h, zoom.t);
        L.style.clipPath = zoom.t >= 0.999 ? "none" : `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;
        edge.current?.setAttribute("points", pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" "));
      };
      paint();

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el, start: "top top", end: isMobile ? "+=260%" : "+=340%",
          pin: true, scrub: 0.8, refreshPriority: 1, anticipatePin: 1,
          onRefresh: paint,
        },
      });
      tl
        // $1 → ×3, and the value flows across the sentence: "invertís" empties, "recuperar tres" fills.
        .to(st, { morph: 1, duration: 3 }, 1)
        .fromTo(q("[data-eq='a'] [data-eq-fill]"), { clipPath: "inset(-30% 0% -30% 0%)" }, { clipPath: "inset(-30% 0% -30% 100%)", duration: 2.2, ease: "power1.inOut" }, 1.2)
        .fromTo(q("[data-eq='b'] [data-eq-fill]"), { clipPath: "inset(-30% 100% -30% 0%)" }, { clipPath: "inset(-30% 0% -30% 0%)", duration: 2.2, ease: "power1.inOut" }, 1.9)
        // ×3 → V; the sentence parts around it and the offer steps down
        .to(st, { morph: 2, duration: 3 }, 5)
        .to(q("[data-eq='a']"), isMobile ? { autoAlpha: 0, y: -40, duration: 1.3, ease: "power1.in" } : { autoAlpha: 0, xPercent: -14, duration: 1.4, ease: "power1.in" }, 5)
        .to(q("[data-eq='b']"), isMobile ? { autoAlpha: 0, y: 40, duration: 1.3, ease: "power1.in" } : { autoAlpha: 0, xPercent: 14, duration: 1.4, ease: "power1.in" }, 5)
        .to(copy.current, { autoAlpha: 0, y: 50, duration: 1.2, ease: "power1.in" }, 5)
        .to(q("[data-scrim]"), { autoAlpha: 0, duration: 1.6 }, 5.2)
        // the V fills with footage
        .fromTo(layer.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.9, ease: "power1.inOut" }, 8.4)
        .fromTo(q("[data-edge]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 8.4)
        // …then opens as a mask
        .to(zoom, { t: 1, duration: 3.2, ease: "power2.in", onUpdate: paint }, 9.6)
        .to(st, { dissolve: 1, duration: 2.6, ease: "power1.in" }, 9.6)
        .fromTo(q("[data-hero-video]"), { scale: 1.35 }, { scale: 1, duration: 3.6, ease: "power2.out" }, 9.6)
        .to(q("[data-edge]"), { autoAlpha: 0, duration: 0.8 }, 12)
        // manifesto over the footage
        .set(q("[data-final]"), { visibility: "visible" }, 12.45)
        .fromTo(q("[data-final] [data-line]"), { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.18, ease: "power2.out" }, 12.5)
        .fromTo(q("[data-final] [data-fade]"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 13.2)
        .to({}, { duration: 1.2 }, 14);

      const onResize = () => paint();
      window.addEventListener("resize", onResize);
      return () => { window.removeEventListener("resize", onResize); st.morph = 0; st.dissolve = 0; };
    }, el);
    return () => mm.revert();
  }, [isStatic]);

  useEffect(() => { document.fonts?.ready.then(() => ScrollTrigger.refresh()).catch(() => {}); }, []);

  // ── Three.js scene (lazy).
  useEffect(() => {
    const host = gl.current;
    const section = root.current;
    if (!host || !section || isStatic) return;
    if (!hasWebGL()) { setStatic(true); return; }
    let disposed = false;
    const cleanups: (() => void)[] = [];
    const isMobile = () => window.matchMedia(MOBILE_MQ).matches;

    (async () => {
      // Boot WebGL after the page has loaded and the main thread is idle: keeps it off the LCP/TBT critical path.
      if (document.readyState !== "complete") await new Promise<void>((r) => window.addEventListener("load", () => r(), { once: true }));
      await new Promise<void>((r) => ("requestIdleCallback" in window ? window.requestIdleCallback(() => r(), { timeout: 1200 }) : setTimeout(r, 200)));
      if (disposed) return;
      let mod: typeof import("../three/ParticleMorph");
      try {
        mod = await import("../three/ParticleMorph");
        await mod.waitForDisplayFont();
      } catch { if (!disposed) setStatic(true); return; }
      if (disposed) return;
      let handle: ParticleMorphHandle;
      try {
        handle = mod.createParticleMorph(host, {
          count: particleBudget(isMobile()),
          layout: () => "center",
          glyphBox: () => {
            const slot = section.querySelector<HTMLElement>("[data-glyph-slot]");
            if (!slot) return null;
            const r = slot.getBoundingClientRect(), hr = host.getBoundingClientRect();
            return { x: r.left + r.width / 2 - hr.left, y: r.top + r.height / 2 - hr.top, h: r.height };
          },
          vHeightPx: () => vHeightPx(host.clientWidth, host.clientHeight),
          state: morph.current,
          lite: isMobile(),
        });
      } catch { setStatic(true); return; }
      scene.current = handle;
      cleanups.push(() => { handle.dispose(); scene.current = null; });

      // The slot moves when fonts land or the layout reflows: re-aim the glyph on every refresh.
      const onResize = () => handle.resize();
      window.addEventListener("resize", onResize);
      ScrollTrigger.addEventListener("refresh", onResize);
      document.fonts?.ready.then(() => { if (!disposed) handle.resize(); }).catch(() => {});
      cleanups.push(() => { window.removeEventListener("resize", onResize); ScrollTrigger.removeEventListener("refresh", onResize); });

      gsap.fromTo(host, { autoAlpha: 0 }, { autoAlpha: 1, duration: 2, ease: "power2.out" });

      let onScreen = true;
      const sync = () => (onScreen && !document.hidden ? handle.start() : handle.stop());
      const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); }, { rootMargin: "100px" });
      io.observe(section);
      document.addEventListener("visibilitychange", sync);
      cleanups.push(() => { io.disconnect(); document.removeEventListener("visibilitychange", sync); });
      sync();

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const r = host.getBoundingClientRect();
        const inside = e.clientY >= r.top && e.clientY <= r.bottom;
        handle.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1), inside);
      };
      const onLeave = () => handle.setPointer(0, 0, false);
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
      });
    })();

    return () => { disposed = true; cleanups.forEach((f) => f()); };
  }, [isStatic]);

  return (
    <>
      <Preloader />
      <section ref={root} id="top" aria-labelledby="hero-title"
        className="relative isolate h-[100svh] min-h-[560px] overflow-hidden bg-ink">
        {/* Particle field (opaque canvas, owns the background). */}
        {!isStatic && <div ref={gl} aria-hidden="true" className="absolute inset-0 z-0 opacity-0" />}

        {/* Footage layer: masked by the V while the story runs; simply the backdrop in static mode. */}
        <div ref={layer} aria-hidden="true"
          className={`absolute inset-0 overflow-hidden bg-ink ${isStatic ? "z-0" : "invisible z-20 opacity-0"}`}>
          <div data-hero-video className="absolute inset-0 origin-[50%_45%] will-change-transform">
            <AutoVideo {...HERO_VIDEO} eager className="h-full w-full object-cover object-[50%_30%]" />
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--color-ink)_20%,transparent)_0%,transparent_30%,color-mix(in_oklab,var(--color-ink)_88%,transparent)_100%)]" />
          {isStatic && <div className="absolute inset-0 bg-[color-mix(in_oklab,var(--color-ink)_72%,transparent)]" />}
        </div>

        {/* Gold edge that rides the V mask as it opens. */}
        {!isStatic && (
          <svg data-edge aria-hidden="true" className="pointer-events-none invisible absolute inset-0 z-30 h-full w-full opacity-0">
            <polygon ref={edge} fill="none" stroke="var(--color-gold)" strokeWidth="1.5" strokeLinejoin="miter" vectorEffect="non-scaling-stroke" />
          </svg>
        )}

        {/* Readability scrim under the offer bar. */}
        {!isStatic && <div data-scrim aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,transparent_58%,color-mix(in_oklab,var(--color-ink)_86%,transparent)_86%)]" />}

        <div className="relative z-10 mx-auto flex h-full w-full max-w-[1440px] flex-col px-5 pt-[clamp(4.5rem,11svh,5.5rem)] md:px-10 md:pt-24">
          {/* The Regla 1‑3 as one sentence running through the glyph (the particles fill [data-glyph-slot]). */}
          <p className="sr-only">Por cada dólar que invertís, tenés que recuperar tres.</p>
          <div aria-hidden="true"
            className="eq flex min-h-0 flex-1 flex-col items-center justify-center gap-[1.4svh] md:grid md:grid-cols-[1fr_auto_1fr] md:gap-[2.2vw]">
            <Phrase side="a" filled
              desk={["Por cada", "dólar que", <><em>invertís</em>,</>]}
              mob={["Por cada dólar", <>que <em>invertís</em>,</>]} />
            <div data-glyph-slot className="relative h-[min(22svh,58vw)] w-[min(24svh,62vw)] shrink-0 md:h-[min(50svh,30vw)] md:w-[min(52svh,31vw)]">
              {isStatic && <span className="absolute inset-0 grid place-items-center font-display text-[min(22svh,52vw)] leading-none text-gold md:text-[min(44svh,27vw)]">×3</span>}
            </div>
            <Phrase side="b" filled={isStatic}
              desk={["Tenés que", "recuperar", <><em>tres.</em></>]}
              mob={["Tenés que", <>recuperar <em>tres.</em></>]} />
          </div>

          {/* The offer, set like the bottom line of a ledger. */}
          <div ref={copy} className="relative pb-[4.75rem] pt-[1.5svh] md:pb-[5.5rem] md:pt-6">
            <span data-rule aria-hidden="true" className="block h-px w-full origin-left bg-[color-mix(in_oklab,var(--color-bone)_16%,transparent)]" />
            <div className="mt-4 grid gap-4 md:mt-7 md:grid-cols-12 md:items-end md:gap-8">
              <div className="md:col-span-7">
                <SplitHeadline as="h1" id="hero-title" trigger="manual" play={loaded} delay={0.45}
                  text={`No somos una agencia decoradora. Somos una agencia de *ventas.*`}
                  className="h1 max-w-[22ch] text-balance !leading-[0.92] text-[clamp(1.75rem,min(8vw,4.1svh),2.4rem)] md:max-w-[26ch] md:text-[clamp(2.2rem,3.3vw,3.4rem)]" />
                <p data-hero-in className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.8rem] font-medium text-mute md:mt-4 md:text-[0.9rem]">
                  <span><span className="font-bold text-bone">{agency.generated}</span> generados para clientes</span>
                  <span aria-hidden="true" className="hidden size-1 rounded-full bg-gold sm:block" />
                  <span><span className="font-bold text-bone">{agency.clients}</span> clientes activos</span>
                  <span aria-hidden="true" className="hidden size-1 rounded-full bg-gold sm:block" />
                  <span className="hidden sm:inline">{agency.markets.join(" y ")}</span>
                </p>
              </div>
              <div className="md:col-span-5 md:col-start-8 md:justify-self-end">
                <p data-hero-in className="hidden max-w-[40ch] text-[1.02rem] leading-relaxed text-bone/80 md:block">
                  Te ayudamos a captar clientes para hacer crecer tu negocio mes tras mes, con Meta Ads y TikTok Ads.
                </p>
                <div data-hero-in className="flex items-center gap-3 md:mt-6">
                  <MagneticButton as="link" to="/auditoria" data-cursor="hover"
                    onClick={() => track("hero_cta_clicked", { target: "auditoria" })}
                    className="btn btn-gold group flex-1 justify-center !px-6 !py-[1rem] text-[0.98rem] md:flex-none md:!px-7 md:text-[1rem]">
                    Auditoría gratis de 30 minutos <ArrowRight className="size-5 transition-transform duration-500 group-hover:translate-x-1" />
                  </MagneticButton>
                  <MagneticButton as="link" to="/casos" strength={0.2}
                    onClick={() => track("hero_cta_clicked", { target: "casos" })}
                    className="btn btn-ghost hidden justify-center !px-6 !py-[1rem] xl:inline-flex">
                    Ver casos reales
                  </MagneticButton>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Finale: the manifesto over the full-bleed footage. */}
        {!isStatic && (
          <div data-final className="pointer-events-none invisible absolute inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[1440px] px-5 pb-10 md:px-10 md:pb-16">
            <p className="display max-w-[22ch] text-[clamp(3rem,12vw,4.5rem)] md:text-[clamp(4rem,8vw,7.5rem)]">
              <span className="block overflow-hidden pb-[0.06em]"><span data-line className="block">El marketing de verdad</span></span>
              <span className="block overflow-hidden pb-[0.06em]"><span data-line className="block">no se ve bonito.</span></span>
              <span className="block overflow-hidden pb-[0.06em]"><span data-line className="block">Se mide en <em>ventas.</em></span></span>
            </p>
            <p data-fade className="invisible mt-5 max-w-[40ch] text-[1rem] font-medium text-bone/85 opacity-0 md:text-lg">
              Marketing serio y resultados reales. Eso es Varric.
            </p>
          </div>
        )}

      </section>
    </>
  );
}
