/**
 * Hero v2 — the signature moment. One pinned, scroll-scrubbed story:
 *   1. "$1" in gold particles (invertís 1) → 2. "×3" (tenés que recuperar 3)
 *   3. the field converges into the Varric V monogram (centre stage, bloom up)
 *   4. the V fills with real footage, then opens as a mask (clip-path polygon zooming through the V's solid
 *      body) until the footage is full-bleed, with a gold edge riding the mask and particles bursting past
 *   5. the manifesto line rises over the footage and the page takes over.
 * Reduced motion / no WebGL: a static composition with the footage visible behind the headline.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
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
    gsap.set(items, { autoAlpha: 0, y: 24 });
    const off = onSiteLoaded(() => {
      setLoaded(true);
      gsap.to(items, { autoAlpha: 1, y: 0, duration: 1.2, ease: "expo.out", stagger: 0.08, delay: 0.55 });
    });
    return () => { off(); gsap.killTweensOf(items); gsap.set(items, { clearProps: "opacity,visibility,transform" }); };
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
      tl.to(q("[data-scroll-hint]"), { autoAlpha: 0, duration: 0.6 }, 0)
        // $1 → ×3
        .to(st, { morph: 1, duration: 3 }, 1)
        .to(q("[data-cap='1']"), { autoAlpha: 0, y: -14, duration: 0.7 }, 2.1)
        .fromTo(q("[data-cap='2']"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 2.6)
        // ×3 → V; the headline steps aside
        .to(st, { morph: 2, duration: 3 }, 5)
        .to(copy.current, { autoAlpha: 0, y: -60, duration: 1.4, ease: "power1.in" }, 5)
        .to(q("[data-cap='2']"), { autoAlpha: 0, y: -14, duration: 0.7 }, 5)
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
          layout: () => (isMobile() ? "behind" : "side"),
          vHeightPx: () => vHeightPx(host.clientWidth, host.clientHeight),
          state: morph.current,
          lite: isMobile(),
        });
      } catch { setStatic(true); return; }
      scene.current = handle;
      cleanups.push(() => { handle.dispose(); scene.current = null; });

      const onResize = () => handle.resize();
      window.addEventListener("resize", onResize);
      cleanups.push(() => window.removeEventListener("resize", onResize));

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
            <AutoVideo {...HERO_VIDEO} className="h-full w-full object-cover object-[50%_30%]" />
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--color-ink)_20%,transparent)_0%,transparent_30%,color-mix(in_oklab,var(--color-ink)_88%,transparent)_100%)]" />
          {isStatic && <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--color-ink)_0%,color-mix(in_oklab,var(--color-ink)_75%,transparent)_45%,transparent_80%)] max-md:bg-[linear-gradient(180deg,transparent_10%,var(--color-ink)_62%)]" />}
        </div>

        {/* Gold edge that rides the V mask as it opens. */}
        {!isStatic && (
          <svg data-edge aria-hidden="true" className="pointer-events-none invisible absolute inset-0 z-30 h-full w-full opacity-0">
            <polygon ref={edge} fill="none" stroke="var(--color-gold)" strokeWidth="1.5" strokeLinejoin="miter" vectorEffect="non-scaling-stroke" />
          </svg>
        )}

        {/* Readability scrim for the headline over the particles. */}
        {!isStatic && <div data-scrim aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,transparent_38%,color-mix(in_oklab,var(--color-ink)_88%,transparent)_62%)] md:bg-[linear-gradient(90deg,color-mix(in_oklab,var(--color-ink)_72%,transparent)_0%,transparent_52%)]" />}

        <div className="relative z-10 mx-auto flex h-full w-full max-w-[1440px] flex-col px-5 pb-7 pt-24 md:px-10 md:pb-10 md:pt-28">
          <div ref={copy} className="mt-auto md:my-auto md:max-w-[min(58%,50rem)]">
            <SplitHeadline as="h1" id="hero-title" trigger="manual" play={loaded} delay={0.2}
              text={`No somos una agencia decoradora. Somos una agencia de *ventas.*`}
              className="h1 text-balance text-[clamp(2.9rem,13vw,4.4rem)] md:text-[clamp(3.6rem,6.2vw,6rem)]" />
            <p data-hero-in className="mt-5 max-w-[44ch] text-[1rem] leading-relaxed text-bone/80 md:mt-7 md:text-[1.15rem]">
              Te ayudamos a captar clientes para hacer crecer tu negocio mes tras mes, con Meta Ads y TikTok Ads.
            </p>
            <div data-hero-in className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center md:mt-9 md:gap-4">
              <MagneticButton as="link" to="/auditoria" data-cursor="hover"
                onClick={() => track("hero_cta_clicked", { target: "auditoria" })}
                className="btn btn-gold group justify-center !px-7 !py-[1.05rem] text-[1rem]">
                Auditoría gratis de 30 minutos <ArrowRight className="size-5 transition-transform duration-500 group-hover:translate-x-1" />
              </MagneticButton>
              <MagneticButton as="link" to="/casos" strength={0.2}
                onClick={() => track("hero_cta_clicked", { target: "casos" })}
                className="btn btn-ghost justify-center !px-6 !py-[1.05rem]">
                Ver casos reales
              </MagneticButton>
            </div>
            <p data-hero-in className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.85rem] font-medium text-mute md:mt-10 md:text-[0.95rem]">
              <span><span className="font-bold text-bone">{agency.generated}</span> generados para clientes</span>
              <span aria-hidden="true" className="size-1 rounded-full bg-gold" />
              <span>{agency.markets.join(" y ")}</span>
              <span aria-hidden="true" className="size-1 rounded-full bg-gold" />
              <span><span className="font-bold text-bone">{agency.clients}</span> clientes activos</span>
            </p>
          </div>
        </div>

        {/* Narration of the Regla 1‑3 under the glyphs (desktop). */}
        {!isStatic && (
          <div aria-hidden="true" className="pointer-events-none absolute bottom-[13%] left-[56%] z-10 hidden md:block">
            <p data-cap="1" data-hero-in className="h3 text-bone/90">Por cada dólar que <em>invertís</em>,</p>
            <p data-cap="2" className="h3 invisible absolute left-0 top-0 whitespace-nowrap text-bone/90 opacity-0">tenés que recuperar <em>tres.</em></p>
          </div>
        )}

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

        {!isStatic && (
          <div data-scroll-hint data-hero-in aria-hidden="true" className="pointer-events-none absolute bottom-10 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-3 text-[0.8rem] font-semibold text-mute md:flex">
            Deslizá
            <span className="relative block h-10 w-px overflow-hidden bg-line">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollhint_2.2s_cubic-bezier(0.83,0,0.17,1)_infinite] bg-gold" />
            </span>
            <style>{`@keyframes scrollhint{0%{transform:translateY(-100%)}100%{transform:translateY(200%)}}`}</style>
          </div>
        )}
      </section>
    </>
  );
}
