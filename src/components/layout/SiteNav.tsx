/**
 * SiteNav — fixed header for every chrome page (OWNER: shell agent).
 *  - Transparent over the hero, solid ink + hairline after scroll; hides on scroll down, returns on scroll up.
 *  - Inline links (xl+) with active state from the router, gold "Auditoría gratis" → /auditoria.
 *  - Signature: full-screen menu (all sizes). Big Bebas links stagger in; hovering / focusing a link previews
 *    real footage for that page, each preview wiping in over the last with a clip-path. Focus trap, Esc,
 *    Lenis stop/start, aria-modal only while open, closes on navigation.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, getLenis, prefersReducedMotion } from "../../lib/motion";
import { Link, useRouter } from "../../router/Router";
import { navRoutes } from "../../router/routes";
import { brand } from "../../features/lead-funnel/funnel.config";
import { track } from "../../lib/analytics";
import Wordmark from "../brand/Wordmark";
import { ArrowIcon, ExternalLink, PAGE_PREVIEWS } from "./ui";

const MENU = [{ path: "/", nav: "Inicio" }, ...navRoutes.map((r) => ({ path: r.path, nav: r.nav! }))];
const isActive = (current: string, path: string) => (path === "/" ? current === "/" : current === path || current.startsWith(path + "/"));
const previewKey = (p: string) => MENU.find((m) => isActive(p, m.path))?.path ?? "/";

export default function SiteNav() {
  const { path } = useRouter();
  const header = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const toggleBtn = useRef<HTMLButtonElement>(null);
  const layers = useRef<Record<string, HTMLDivElement | null>>({});
  const zTop = useRef(2);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(() => previewKey(path));
  const openRef = useRef(false);
  openRef.current = open;

  // ── Scroll state: solid after 40px; hide on down, show on up.
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const reduce = prefersReducedMotion();
    let hidden = false;
    const show = (v: boolean) => {
      if (hidden === !v) return;
      hidden = !v;
      if (reduce) gsap.set(el, { yPercent: v ? 0 : -100 });
      else gsap.to(el, { yPercent: v ? 0 : -100, duration: v ? 0.7 : 0.45, ease: v ? "expo.out" : "power3.in", overwrite: true });
    };
    const st = ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: (self) => {
        const y = self.scroll();
        setScrolled(y > 40);
        if (openRef.current) return;
        if (y < 140) show(true);
        else if (self.direction === 1 && self.getVelocity() > 40) show(false);
        else if (self.direction === -1) show(true);
      },
    });
    setScrolled(window.scrollY > 40);
    show(true);
    const focusIn = () => show(true);
    el.addEventListener("focusin", focusIn);
    return () => { st.kill(); el.removeEventListener("focusin", focusIn); gsap.killTweensOf(el); };
  }, [path]);

  // ── Close on navigation; reset the preview to the page we are on.
  useEffect(() => { setOpen(false); setPreview(previewKey(path)); }, [path]);

  const lock = useCallback((v: boolean) => {
    const lenis = getLenis();
    if (v) { lenis?.stop(); document.documentElement.style.overflow = "hidden"; }
    else { lenis?.start(); document.documentElement.style.overflow = ""; }
  }, []);

  // ── Overlay open/close.
  const first = useRef(true);
  useEffect(() => {
    const ov = overlay.current;
    if (!ov) return;
    if (first.current) { first.current = false; return; }
    const items = ov.querySelectorAll("[data-menu-item]");
    const fades = ov.querySelectorAll("[data-menu-fade]");
    const panel = ov.querySelector("[data-menu-panel]");
    const reduce = prefersReducedMotion();
    gsap.killTweensOf([ov, items, fades, panel]);
    if (open) {
      lock(true);
      gsap.set(ov, { visibility: "visible" });
      if (reduce) gsap.set(ov, { clipPath: "inset(0% 0% 0% 0%)" });
      else {
        const tl = gsap.timeline();
        tl.fromTo(ov, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.85, ease: "expo.inOut" })
          .fromTo(items, { yPercent: 115 }, { yPercent: 0, duration: 1.05, ease: "expo.out", stagger: 0.055 }, 0.38)
          .fromTo(panel, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut" }, 0.3)
          .fromTo(fades, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: "expo.out", stagger: 0.06 }, 0.6);
      }
      const firstLink = ov.querySelector<HTMLElement>("[data-menu-link]");
      setTimeout(() => firstLink?.focus({ preventScroll: true }), reduce ? 0 : 450);
    } else {
      lock(false);
      if (reduce) gsap.set(ov, { visibility: "hidden" });
      else gsap.to(ov, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.65, ease: "expo.inOut", onComplete: () => { gsap.set(ov, { visibility: "hidden" }); } });
    }
  }, [open, lock]);

  // ── Preview: newest layer wipes in on top; only the visible clip plays.
  useEffect(() => {
    const layer = layers.current[preview];
    if (!layer) return;
    const video = layer.querySelector("video");
    Object.entries(layers.current).forEach(([k, l]) => { if (k !== preview) l?.querySelector("video")?.pause(); });
    if (open && video && !prefersReducedMotion()) video.play().catch(() => {});
    zTop.current += 1;
    layer.style.zIndex = String(zTop.current);
    if (!open || prefersReducedMotion()) { gsap.set(layer, { clipPath: "inset(0% 0% 0% 0%)" }); return; }
    gsap.fromTo(layer, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "expo.out", overwrite: true });
    if (video) gsap.fromTo(video, { scale: 1.18 }, { scale: 1, duration: 1.3, ease: "expo.out", overwrite: true });
  }, [preview, open]);

  // Pause all previews when the menu closes.
  useEffect(() => {
    if (open) return;
    Object.values(layers.current).forEach((l) => l?.querySelector("video")?.pause());
  }, [open]);

  // ── Esc + focus trap while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); toggleBtn.current?.focus(); return; }
      if (e.key !== "Tab" || !header.current) return;
      const f = Array.from(header.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"))
        .filter((n) => !n.closest("[inert]") && n.getClientRects().length > 0 && !n.classList.contains("sr-only"));
      if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => () => { document.documentElement.style.overflow = ""; }, []);

  const solid = scrolled && !open;

  return (
    <header ref={header} className={`fixed inset-x-0 top-0 ${open ? "z-[95]" : "z-50"}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-bone focus:px-5 focus:py-3 focus:font-semibold focus:text-ink">
        Saltar al contenido
      </a>

      <div ref={bar} className={`relative z-[2] border-b transition-[background-color,border-color] duration-500 ${
        solid ? "border-line bg-ink" : "border-transparent bg-transparent"}`}>
        {/* legibility scrim over footage heroes (fades out once the bar is solid) */}
        <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 h-[140%] bg-gradient-to-b from-ink/70 to-transparent transition-opacity duration-500 ${solid || open ? "opacity-0" : "opacity-100"}`} />
        <nav aria-label="Principal" className="relative mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-5 md:h-20 md:px-10">
          <Link to="/" aria-label={`${brand.name} — inicio`} className="flex min-h-11 items-center" data-cursor="hover">
            <Wordmark className="text-[1rem] md:text-[1.1rem]" />
          </Link>

          <ul className={`hidden items-center gap-0.5 transition-opacity duration-300 xl:flex ${open ? "pointer-events-none opacity-0" : ""}`} aria-hidden={open || undefined}>
            {navRoutes.map((r) => {
              const active = isActive(path, r.path);
              return (
                <li key={r.path}>
                  <Link to={r.path} aria-current={active ? "page" : undefined}
                    className={`group relative inline-flex min-h-11 items-center px-3.5 text-[0.78rem] font-semibold uppercase tracking-[0.1em] transition-colors ${active ? "text-bone" : "text-bone/65 hover:text-bone"}`}>
                    {r.nav}
                    <span aria-hidden="true" className={`absolute inset-x-3.5 bottom-2 h-[2px] bg-gold transition-transform duration-500 ease-[var(--ease-out-expo)] ${
                      active ? "scale-x-100" : "origin-right scale-x-0 group-hover:origin-left group-hover:scale-x-100"}`} />
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2.5">
            <Link to="/auditoria" onClick={() => track("nav_cta_clicked", { where: "bar" })}
              className={`btn btn-gold hidden !gap-2 !px-5 !py-2.5 text-[0.82rem] transition-opacity sm:inline-flex ${open ? "pointer-events-none opacity-0" : ""}`}
              tabIndex={open ? -1 : undefined}>
              Auditoría gratis <ArrowIcon />
            </Link>
            <button ref={toggleBtn} type="button" onClick={() => setOpen((v) => !v)}
              aria-expanded={open} aria-controls="menu-principal"
              className="group inline-flex h-11 items-center gap-3 rounded-full border border-bone/20 bg-ink/30 pl-4 pr-3.5 text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-bone transition-colors hover:border-gold">
              <span aria-hidden="true" className="grid h-4 overflow-hidden leading-4">
                <span className={`[grid-area:1/1] transition-transform duration-500 ease-[var(--ease-out-expo)] ${open ? "-translate-y-full" : ""}`}>Menú</span>
                <span className={`[grid-area:1/1] transition-transform duration-500 ease-[var(--ease-out-expo)] ${open ? "" : "translate-y-full"}`}>Cerrar</span>
              </span>
              <span aria-hidden="true" className="relative flex size-4 items-center justify-center">
                <span className={`absolute h-[1.5px] w-4 bg-current transition-transform duration-500 ease-[var(--ease-out-expo)] ${open ? "rotate-45" : "-translate-y-[3px]"}`} />
                <span className={`absolute h-[1.5px] bg-gold transition-all duration-500 ease-[var(--ease-out-expo)] ${open ? "w-4 -rotate-45 bg-current" : "w-2.5 translate-x-[3px] translate-y-[3px]"}`} />
              </span>
              <span className="sr-only">{open ? "Cerrar menú" : "Abrir menú"}</span>
            </button>
          </div>
        </nav>
      </div>

      {/* ── Full-screen menu ── */}
      <div ref={overlay} id="menu-principal" role="dialog" aria-modal={open ? true : undefined} aria-label="Menú" inert={!open}
        className="fixed inset-0 z-[1] flex flex-col overflow-hidden bg-ink"
        style={{ visibility: "hidden", clipPath: "inset(0% 0% 100% 0%)" }}>

        <div className="relative mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-5 pb-6 pt-24 md:px-10 md:pb-8 md:pt-28 lg:grid lg:grid-cols-12 lg:gap-10">
          {/* Preview: full-bleed wash on touch screens, framed panel on desktop */}
          <aside aria-hidden="true" className="absolute inset-0 lg:relative lg:inset-auto lg:order-2 lg:col-span-5 lg:col-start-8 lg:flex lg:flex-col lg:pb-2">
            <div data-menu-panel className="absolute inset-0 overflow-hidden opacity-30 lg:relative lg:inset-auto lg:min-h-0 lg:flex-1 lg:rounded-[1.25rem] lg:opacity-100">
              <div className="absolute inset-0 isolate">
                {MENU.map((m) => {
                  const p = PAGE_PREVIEWS[m.path];
                  return (
                    <div key={m.path} ref={(el) => { layers.current[m.path] = el; }} className="absolute inset-0 overflow-hidden"
                      style={{ zIndex: 1, clipPath: "inset(100% 0% 0% 0%)" }}>
                      <video src={open || m.path === preview ? p.src : undefined} poster={p.poster} muted loop playsInline preload="none"
                        className="h-full w-full object-cover" />
                    </div>
                  );
                })}
              </div>
              <div className="absolute inset-0 z-[1] bg-gradient-to-t from-ink via-ink/40 to-ink/60 lg:bg-gradient-to-t lg:from-ink/80 lg:via-transparent lg:to-transparent" />
              <p data-menu-fade className="absolute inset-x-6 bottom-5 z-[2] hidden max-w-[34ch] text-[0.95rem] font-medium leading-snug text-bone lg:block">
                {PAGE_PREVIEWS[preview]?.line}
              </p>
            </div>
          </aside>

          <nav aria-label="Menú principal" className="relative z-[1] flex flex-1 flex-col justify-center lg:order-1 lg:col-span-7">
            <ul className="group/list flex flex-col">
              {MENU.map((m) => {
                const active = isActive(path, m.path);
                return (
                  <li key={m.path} className="overflow-hidden">
                    <Link to={m.path} data-menu-link aria-current={active ? "page" : undefined}
                      onMouseEnter={() => setPreview(m.path)} onFocus={() => setPreview(m.path)}
                      onClick={() => { track("menu_link", { to: m.path }); setOpen(false); }}
                      className={`group/link flex items-center gap-4 py-[0.12em] font-display uppercase leading-[0.92] transition-[opacity,color] duration-300 text-[clamp(2.6rem,10.5vw,4.25rem)] lg:text-[min(8.4vh,6.5rem)] lg:group-hover/list:opacity-35 lg:hover:!opacity-100 lg:focus-visible:!opacity-100 ${
                        active ? "text-gold" : "text-bone"}`}>
                      <span data-menu-item className="inline-flex items-center gap-4">
                        <span className="transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/link:translate-x-3 group-focus-visible/link:translate-x-3">{m.nav}</span>
                        <ArrowIcon className="size-[0.42em] -translate-x-3 text-gold opacity-0 transition-all duration-500 ease-[var(--ease-out-expo)] group-hover/link:translate-x-3 group-hover/link:opacity-100 group-focus-visible/link:translate-x-3 group-focus-visible/link:opacity-100" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="relative z-[1] mx-auto flex w-full max-w-[1440px] flex-col gap-5 border-t border-line px-5 py-5 md:flex-row md:items-center md:justify-between md:px-10 md:py-6">
          <Link to="/auditoria" data-menu-fade onClick={() => { track("nav_cta_clicked", { where: "menu" }); setOpen(false); }}
            className="btn btn-gold justify-center !py-3.5 md:!py-3">
            Auditoría gratis en 30 minutos <ArrowIcon />
          </Link>
          <div data-menu-fade className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[0.85rem] font-semibold text-bone/80">
            <ExternalLink href={brand.instagram} className="inline-flex min-h-11 items-center gap-1.5 hover:text-gold">Instagram <ArrowIcon diagonal className="size-3.5" /></ExternalLink>
            <ExternalLink href={brand.facebook} className="inline-flex min-h-11 items-center gap-1.5 hover:text-gold">Facebook <ArrowIcon diagonal className="size-3.5" /></ExternalLink>
            <span className="text-mute">Bolivia · Paraguay</span>
          </div>
        </div>
      </div>
    </header>
  );
}
