/**
 * Nav — fixed header. Transparent over the hero, blurred ink after scroll; hides on scroll down, returns on scroll up.
 * Mobile: full-screen overlay menu (clip-path reveal, staggered links, focus trap, Esc, scroll lock).
 */
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { gsap, ScrollTrigger, getLenis, prefersReducedMotion, scrollToTarget } from "../lib/motion";
import { emit, EVT } from "../lib/events";
import { track } from "../lib/analytics";
import { brand } from "../features/lead-funnel/funnel.config";
import MagneticButton from "./MagneticButton";

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline gap-[0.28em] font-display font-extrabold uppercase leading-none tracking-[0.14em] ${className}`}>
      <span className="text-bone">Varric</span>
      <span className="text-gold">Ads</span>
    </span>
  );
}

const LINKS = [
  { href: "#resultados", label: "Resultados" },
  { href: "#regla", label: "Regla 1‑3" },
  { href: "#oferta", label: "Oferta" },
  { href: "#akira", label: "Akira" },
  { href: "#faq", label: "FAQ" },
] as const;

function ArrowIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`h-4 w-4 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function Nav() {
  const header = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const toggleBtn = useRef<HTMLButtonElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  openRef.current = open;

  // Scroll state: background after 40px, hide on down / show on up.
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const reduce = prefersReducedMotion();
    let hidden = false;
    const show = (v: boolean) => {
      if (hidden === !v) return;
      hidden = !v;
      if (reduce) gsap.set(el, { yPercent: v ? 0 : -100 });
      else gsap.to(el, { yPercent: v ? 0 : -100, duration: v ? 0.6 : 0.45, ease: v ? "expo.out" : "power3.in" });
    };
    const st = ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: (self) => {
        const y = self.scroll();
        setScrolled(y > 40);
        if (openRef.current) return;
        if (y < 120) show(true);
        else if (self.direction === 1 && self.getVelocity() > 50) show(false);
        else if (self.direction === -1) show(true);
      },
    });
    setScrolled(window.scrollY > 40);
    // Keyboard users tabbing into a hidden header bring it back.
    const focusIn = () => show(true);
    el.addEventListener("focusin", focusIn);
    return () => { st.kill(); el.removeEventListener("focusin", focusIn); gsap.killTweensOf(el); };
  }, []);

  const lock = useCallback((v: boolean) => {
    const lenis = getLenis();
    if (v) { lenis?.stop(); document.documentElement.style.overflow = "hidden"; }
    else { lenis?.start(); document.documentElement.style.overflow = ""; }
  }, []);

  // Overlay open/close animation.
  useEffect(() => {
    const ov = overlay.current;
    if (!ov) return;
    const links = ov.querySelectorAll("[data-menu-item]");
    const reduce = prefersReducedMotion();
    if (open) {
      lock(true);
      gsap.killTweensOf([ov, links]);
      gsap.set(ov, { visibility: "visible" });
      if (reduce) gsap.set(ov, { clipPath: "inset(0% 0% 0% 0%)" });
      else {
        gsap.fromTo(ov, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "expo.inOut" });
        gsap.fromTo(links, { yPercent: 110 }, { yPercent: 0, duration: 1, ease: "expo.out", stagger: 0.06, delay: 0.3 });
      }
      const first = ov.querySelector<HTMLElement>("a, button");
      setTimeout(() => first?.focus({ preventScroll: true }), reduce ? 0 : 350);
    } else {
      lock(false);
      if (reduce) gsap.set(ov, { visibility: "hidden" });
      else gsap.to(ov, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.6, ease: "expo.inOut", onComplete: () => { gsap.set(ov, { visibility: "hidden" }); } });
    }
  }, [open, lock]);

  // Esc + focus trap while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); toggleBtn.current?.focus(); return; }
      if (e.key !== "Tab" || !header.current) return;
      const f = Array.from(header.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'))
        .filter((n) => n.offsetParent !== null || n === toggleBtn.current);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Close the menu when crossing to desktop.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const h = () => { if (mq.matches) setOpen(false); };
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);

  const go = (href: string) => (e: MouseEvent) => {
    e.preventDefault();
    const wasOpen = openRef.current;
    setOpen(false);
    // Let the scroll lock release before scrolling.
    setTimeout(() => scrollToTarget(href, -8), wasOpen ? 60 : 0);
  };

  const openAudit = (where: string) => {
    track("nav_cta_clicked", { where });
    setOpen(false);
    setTimeout(() => emit(EVT.openAudit), 60);
  };

  const solid = scrolled && !open;

  return (
    <header ref={header} className={`fixed inset-x-0 top-0 ${open ? "z-[95]" : "z-50"}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-bone focus:px-4 focus:py-2 focus:text-ink">
        Saltar al contenido
      </a>
      <div ref={bar} className={`relative z-[2] border-b transition-[background-color,border-color,backdrop-filter] duration-500 ${
        solid ? "border-line bg-ink-2/80 backdrop-blur-xl" : "border-transparent bg-transparent"}`}>
        <nav aria-label="Principal" className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-5 md:h-20 md:px-10">
          <a href="#top" onClick={go("#top")} aria-label={`${brand.name} — inicio`} className="flex min-h-11 items-center">
            <Wordmark className="text-[1.05rem] md:text-[1.2rem]" />
          </a>

          <ul className="hidden items-center gap-1 lg:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={go(l.href)}
                  className="group relative inline-flex min-h-11 items-center px-3.5 text-[0.82rem] font-semibold uppercase tracking-[0.12em] text-mute transition-colors hover:text-bone">
                  {l.label}
                  <span aria-hidden="true" className="absolute inset-x-3.5 bottom-2.5 h-px origin-right scale-x-0 bg-gold transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:origin-left group-hover:scale-x-100" />
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <MagneticButton className="btn btn-gold hidden !py-3 !px-5 text-[0.85rem] lg:inline-flex" strength={0.25}
              onClick={() => openAudit("desktop")} data-cursor="hover">
              Auditoría gratis <ArrowIcon />
            </MagneticButton>
            <button ref={toggleBtn} type="button" className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-ink/40 backdrop-blur-md lg:hidden"
              aria-expanded={open} aria-controls="menu-movil" aria-label={open ? "Cerrar menú" : "Abrir menú"}
              onClick={() => setOpen((v) => !v)}>
              <span aria-hidden="true" className={`absolute h-[1.5px] w-5 bg-bone transition-transform duration-500 ease-[var(--ease-out-expo)] ${open ? "rotate-45" : "-translate-y-[4px]"}`} />
              <span aria-hidden="true" className={`absolute h-[1.5px] w-5 bg-bone transition-transform duration-500 ease-[var(--ease-out-expo)] ${open ? "-rotate-45" : "translate-y-[4px]"}`} />
            </button>
          </div>
        </nav>
      </div>

      <div ref={overlay} id="menu-movil" role="dialog" aria-modal={open ? true : undefined} aria-hidden={open ? undefined : true} aria-label="Menú"
        className="fixed inset-0 z-[1] flex flex-col bg-ink px-5 pb-8 pt-24 lg:hidden"
        style={{ visibility: "hidden", clipPath: "inset(0% 0% 100% 0%)" }}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_50%_at_100%_0%,color-mix(in_oklab,var(--color-gold)_14%,transparent),transparent)]" />
        <p className="eyebrow relative mb-6">— Menú</p>
        <ul className="relative flex flex-col">
          {LINKS.map((l, i) => (
            <li key={l.href} className="overflow-hidden border-b border-line">
              <a data-menu-item href={l.href} onClick={go(l.href)} tabIndex={open ? 0 : -1}
                className="flex items-baseline justify-between py-3.5 font-display text-[clamp(2rem,10vw,3rem)] font-extrabold uppercase leading-none tracking-[-0.02em] text-bone active:text-gold-hi">
                {l.label}
                <span className="font-mono text-xs font-normal tracking-[0.18em] text-dim">{String(i + 1).padStart(2, "0")}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="relative mt-auto overflow-hidden pt-8">
          <button data-menu-item type="button" tabIndex={open ? 0 : -1} onClick={() => openAudit("mobile_menu")}
            className="btn btn-gold w-full justify-center !py-4 text-base">
            Auditoría gratis <ArrowIcon />
          </button>
          <p className="mt-4 text-center font-mono text-[0.7rem] uppercase tracking-[0.18em] text-dim">
            Bolivia · Paraguay · Desde {brand.since}
          </p>
        </div>
      </div>
    </header>
  );
}
