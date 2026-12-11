/**
 * Hero — pinned, scroll-scrubbed particle story of the Regla 1‑3:
 *   "$1" (invertís 1) → "×3" (recuperás 3) → galaxy (recién ahí, escalás) → dissolves into the page.
 * Copy comes from funnel.config (headline variant via ?h=). Also mounts the Preloader and Cursor.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../lib/motion";
import { emit, EVT } from "../lib/events";
import { track } from "../lib/analytics";
import { brand, cta, pickHeadline } from "../features/lead-funnel/funnel.config";
import SplitHeadline from "../components/SplitHeadline";
import MagneticButton from "../components/MagneticButton";
import Marquee from "../components/Marquee";
import Preloader, { onSiteLoaded } from "../components/Preloader";
import Cursor from "../components/Cursor";
import { hasWebGL, particleBudget } from "../three/webgl";
import type { MorphState, ParticleMorphHandle } from "../three/ParticleMorph";

const MARQUEE = ["Meta Ads", "TikTok Ads", "Regla 1‑3", "WhatsApp que vende", "Creativos que convierten", "Escalado con datos"];
const MOBILE_MQ = "(max-width: 767px)";

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[1.1em] w-[1.1em]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[1.1em] w-[1.1em]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 5h16v11H9l-5 4V5Z" /><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" />
    </svg>
  );
}

/** Mono numeral that counts up once `run` turns true. Renders the final value without JS/motion. */
function Count({ to, from = 0, run }: { to: number; from?: number; run: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !run || prefersReducedMotion()) return;
    const o = { v: from };
    const tw = gsap.to(o, { v: to, duration: 1.8, ease: "expo.out", delay: 0.6,
      onUpdate: () => { el.textContent = String(Math.round(o.v)); } });
    el.textContent = String(from);
    return () => { tw.kill(); el.textContent = String(to); };
  }, [run, to, from]);
  return <span ref={ref}>{to}</span>;
}

export default function Hero() {
  const h = useMemo(() => pickHeadline(typeof location !== "undefined" ? location.search : ""), []);
  const root = useRef<HTMLElement>(null);
  const gl = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const morph = useRef<MorphState>({ morph: 0, dissolve: 0 });
  const scene = useRef<ParticleMorphHandle | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [noGL, setNoGL] = useState(false);

  // ── Intro: wait for the preloader (or fire immediately), then reveal.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) { setLoaded(true); return; }
    const items = el.querySelectorAll("[data-hero-in]");
    gsap.set(items, { autoAlpha: 0, y: 26 });
    const off = onSiteLoaded(() => {
      setLoaded(true);
      gsap.to(items, { autoAlpha: 1, y: 0, duration: 1.2, ease: "expo.out", stagger: 0.08, delay: 0.45 });
    });
    return () => { off(); gsap.killTweensOf(items); gsap.set(items, { clearProps: "opacity,visibility,transform" }); };
  }, []);

  // ── Scroll story: pin + scrub (desktop & tall-enough mobile). Built synchronously so pin spacing
  //    exists before sections below create their triggers.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add({ mobile: MOBILE_MQ, desktop: "(min-width: 768px)" }, (c) => {
      const isMobile = !!c.conditions?.mobile;
      const fits = el.offsetHeight <= window.innerHeight + 4;
      const q = gsap.utils.selector(el);
      const st = morph.current;
      st.morph = 0; st.dissolve = 0;

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el, start: "top top",
          end: fits ? (isMobile ? "+=170%" : "+=230%") : "bottom top",
          pin: fits, scrub: 0.9, refreshPriority: 1, anticipatePin: 1,
        },
      });
      tl.to(q("[data-scroll-hint]"), { autoAlpha: 0, duration: 0.6 }, 0)
        .to(st, { morph: 1, duration: 3 }, 1)
        .to(q("[data-cap='1']"), { autoAlpha: 0, y: -16, duration: 0.8 }, 2.1)
        .fromTo(q("[data-cap='2']"), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 2.6)
        .to(st, { morph: 2, duration: 3 }, 5)
        .to(copy.current, { autoAlpha: 0, y: -70, duration: 1.6, ease: "power1.in" }, 5)
        .to(q("[data-cap='2']"), { autoAlpha: 0, y: -16, duration: 0.8 }, 5)
        .to(q("[data-trust]"), { autoAlpha: 0, duration: 1 }, 5.2)
        .set(q("[data-final]"), { autoAlpha: 1 }, 6.9)
        .fromTo(q("[data-final] [data-line]"), { yPercent: 110 }, { yPercent: 0, duration: 1.2, stagger: 0.25, ease: "power2.out" }, 7)
        .fromTo(q("[data-final] [data-fade]"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1 }, 7.8)
        .to({}, { duration: 1 }, 9)
        .to(st, { dissolve: 0.42, duration: 2, ease: "power1.in" }, 10)
        .to(q("[data-final]"), { autoAlpha: 0, y: -40, duration: 1.4, ease: "power1.in" }, 10.4);
      return () => { st.morph = 0; st.dissolve = 0; };
    }, el);
    return () => mm.revert();
  }, []);

  // Fonts change line heights → re-measure pins once they're in.
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh()).catch(() => {});
  }, []);

  // ── Three.js scene (lazy).
  useEffect(() => {
    const host = gl.current;
    const section = root.current;
    if (!host || !section) return;
    if (!hasWebGL()) { setNoGL(true); return; }
    let disposed = false;
    const cleanups: (() => void)[] = [];
    const reduce = prefersReducedMotion();
    const isMobile = () => window.matchMedia(MOBILE_MQ).matches;

    (async () => {
      let mod: typeof import("../three/ParticleMorph");
      try {
        mod = await import("../three/ParticleMorph");
        await mod.waitForDisplayFont();
      } catch { if (!disposed) setNoGL(true); return; }
      if (disposed) return;
      let handle: ParticleMorphHandle;
      try {
        handle = mod.createParticleMorph(host, {
          count: particleBudget(isMobile()),
          layout: () => (isMobile() ? "behind" : "side"),
          state: morph.current,
        });
      } catch { setNoGL(true); return; }
      scene.current = handle;
      cleanups.push(() => { handle.dispose(); scene.current = null; });

      const onResize = () => handle.resize();
      window.addEventListener("resize", onResize);
      cleanups.push(() => window.removeEventListener("resize", onResize));

      gsap.fromTo(host, { autoAlpha: 0 }, { autoAlpha: 1, duration: reduce ? 0 : 2.2, ease: "power2.out" });

      if (reduce) { handle.renderOnce(); return; }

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
  }, []);

  const openAudit = () => { track("hero_cta_clicked", { variant: h.id }); emit(EVT.openAudit); };
  const openAkira = () => { track("hero_akira_clicked", { variant: h.id }); emit(EVT.openAkira); };

  return (
    <>
      <Preloader />
      <Cursor />
      <section ref={root} id="top" aria-labelledby="hero-title"
        className="grain relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink">
        {/* Ambient gold glow — always on; stronger stand-in when WebGL is unavailable. */}
        <div aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 transition-opacity duration-700 ${noGL ? "opacity-100" : "opacity-60"}`}
          style={{ background: noGL
            ? "radial-gradient(45% 55% at 74% 48%, color-mix(in oklab, var(--color-gold) 34%, transparent), transparent 70%), radial-gradient(30% 30% at 76% 46%, color-mix(in oklab, var(--color-gold-hi) 22%, transparent), transparent 70%)"
            : "radial-gradient(50% 60% at 72% 50%, color-mix(in oklab, var(--color-gold) 10%, transparent), transparent 70%)" }} />
        <div ref={gl} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-0" />
        {/* Readability scrim: left edge on desktop, bottom on mobile. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_45%,color-mix(in_oklab,var(--color-ink)_85%,transparent)_70%)] md:bg-[linear-gradient(90deg,color-mix(in_oklab,var(--color-ink)_70%,transparent)_0%,transparent_55%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-b from-transparent to-ink" />

        <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-5 pb-6 pt-28 md:px-10 md:pb-8 md:pt-32">
          <div ref={copy} className="mt-auto md:my-auto md:max-w-[min(54%,52rem)]">
            <p data-hero-in className="eyebrow max-md:tracking-[0.12em]">— <span className="max-md:hidden">01 / </span>{h.eyebrow}</p>
            <SplitHeadline as="h1" id="hero-title" text={h.text} trigger="manual" play={loaded} delay={0.15}
              className="display mt-5 text-balance text-[clamp(2.2rem,9.6vw,3.2rem)] md:mt-7 md:text-[clamp(3rem,5vw,5.4rem)]" />
            <p data-hero-in className="lead mt-5 max-w-[46ch] text-[1rem] md:mt-7 md:text-[1.15rem]">{h.sub}</p>

            <div data-hero-in className="mt-7 flex flex-col gap-4 md:mt-10 md:flex-row md:items-center md:gap-6">
              <MagneticButton onClick={openAudit} data-cursor="hover"
                className="btn btn-gold w-full justify-center !px-7 !py-[1.05rem] text-[1rem] md:w-auto">
                {cta.before.button} <Arrow />
              </MagneticButton>
              <MagneticButton onClick={openAkira} strength={0.2}
                className="btn btn-ghost hidden !px-6 !py-[1.05rem] md:inline-flex">
                <ChatIcon /> Hablar con Akira
              </MagneticButton>
            </div>
            <p data-hero-in className="mt-4 max-w-[52ch] text-[0.82rem] leading-relaxed text-mute">
              <span className="font-semibold text-bone/90">{cta.before.next}</span> {cta.before.reason}
            </p>
            <button data-hero-in type="button" onClick={openAkira}
              className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-bone underline decoration-gold/60 underline-offset-[6px] md:hidden">
              <ChatIcon /> Hablar con Akira
            </button>
          </div>

          <ul data-trust className="mt-8 grid grid-cols-2 gap-x-5 gap-y-3 border-t border-line pt-5 text-[0.8rem] text-mute md:mt-10 md:flex md:flex-wrap md:items-center md:gap-0 md:pt-6 md:text-[0.85rem]">
            <li data-hero-in className="md:pr-8"><span className="font-mono text-bone">US$<Count to={600} run={loaded} />K+</span> generados para clientes</li>
            <li data-hero-in className="md:border-l md:border-line md:px-8">Desde <span className="font-mono text-bone"><Count from={2000} to={brand.since} run={loaded} /></span></li>
            <li data-hero-in className="md:border-l md:border-line md:px-8"><span aria-hidden="true">🇧🇴</span> Bolivia · <span aria-hidden="true">🇵🇾</span> Paraguay</li>
            <li data-hero-in className="md:border-l md:border-line md:px-8">Meta Ads + TikTok Ads</li>
          </ul>
        </div>

        {/* Stage captions for the morph (decorative narration of the Regla 1‑3). */}
        <div aria-hidden="true" className="pointer-events-none absolute right-5 top-24 text-right md:left-[56%] md:right-auto md:top-auto md:bottom-[20%] md:text-left">
          <div data-cap="1" data-hero-in className="absolute right-0 top-0 whitespace-nowrap md:static">
            <span className="font-mono text-[0.68rem] tracking-[0.2em] text-gold">01 / 03</span>
            <span className="ml-3 text-[0.8rem] font-semibold uppercase tracking-[0.14em] text-mute">Invertís 1</span>
          </div>
          <div data-cap="2" className="invisible absolute right-0 top-0 whitespace-nowrap opacity-0 md:left-0 md:right-auto">
            <span className="font-mono text-[0.68rem] tracking-[0.2em] text-gold">02 / 03</span>
            <span className="ml-3 text-[0.8rem] font-semibold uppercase tracking-[0.14em] text-mute">Tenés que recuperar 3</span>
          </div>
        </div>

        {/* Stage 3: the payoff line, centred over the galaxy. */}
        <div data-final className="pointer-events-none invisible absolute inset-0 flex flex-col items-center justify-center px-6 text-center" aria-hidden="true">
          <div className="absolute left-1/2 top-1/2 -z-10 h-[70%] w-[min(90%,60rem)] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--color-ink)_78%,transparent),transparent)]" />
          <p className="display text-[clamp(2.4rem,8vw,7rem)]">
            <span className="block overflow-hidden pb-[0.08em]"><span data-line className="block">Recién ahí,</span></span>
            <span className="block overflow-hidden pb-[0.08em]"><span data-line className="block"><em>escalás.</em></span></span>
          </p>
          <p data-fade className="lead invisible mt-6 max-w-[38ch] text-center opacity-0">
            Por cada dólar que invertís, tenés que recuperar 3. Es el mínimo antes de meterle más presupuesto.
          </p>
        </div>

        <div data-scroll-hint data-hero-in aria-hidden="true" className="pointer-events-none absolute bottom-[20%] right-10 hidden items-center gap-3 font-mono text-[0.68rem] uppercase tracking-[0.2em] text-mute md:flex">
          Deslizá
          <span className="relative block h-10 w-px overflow-hidden bg-line">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollhint_2.2s_cubic-bezier(0.83,0,0.17,1)_infinite] bg-gold" />
          </span>
          <style>{`@keyframes scrollhint{0%{transform:translateY(-100%)}100%{transform:translateY(200%)}}`}</style>
        </div>
      </section>
      <Marquee items={MARQUEE} speed={60} label="Qué hacemos" />
    </>
  );
}
