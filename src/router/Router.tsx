/**
 * Tiny client router with GSAP page transitions (no dependency).
 *  - <Link to="/casos"> intercepts same-origin clicks; external/modified clicks fall through.
 *  - navigate(to) plays the curtain OUT, swaps the page, resets scroll, plays the curtain IN.
 *  - Hash links ("/#auditoria" or "#auditoria") scroll smoothly after the page swap.
 *  - Pages must clean up their own GSAP via useGsap (contexts revert on unmount); we refresh ScrollTrigger after swap.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from "react";
import { gsap, ScrollTrigger, getLenis, prefersReducedMotion, scrollToTarget, refreshReveals } from "../lib/motion";
import { routes } from "./routes";
import { track } from "../lib/analytics";

interface RouterState { path: string; navigate: (to: string) => void; transitioning: boolean }
const Ctx = createContext<RouterState>({ path: "/", navigate: () => {}, transitioning: false });
export const useRouter = () => useContext(Ctx);

const norm = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p) || "/";

function applyMeta(path: string) {
  const m = routes.find((r) => r.path === path) ?? (path.startsWith("/casos/") ? null : null);
  if (m) {
    document.title = m.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", m.description);
  }
}

export function RouterProvider({ children, curtain }: { children: (path: string) => ReactNode; curtain: RefCallbackLike }) {
  const [path, setPath] = useState(() => norm(location.pathname));
  const [transitioning, setTransitioning] = useState(false);
  const busy = useRef(false);

  const finishSwap = useCallback((to: string) => {
    const [p, hash] = to.split("#");
    requestAnimationFrame(() => {
      if (hash) setTimeout(() => scrollToTarget(`#${hash}`, -80), 60);
      else { getLenis()?.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }
      // wait one more frame so the new page's useLayoutEffect GSAP setups exist, then rebind reveals
      requestAnimationFrame(() => refreshReveals());
      applyMeta(norm(p || "/"));
    });
  }, []);

  const navigate = useCallback((to: string) => {
    const url = new URL(to, location.href);
    const next = norm(url.pathname);
    const full = next + url.search + (url.hash || "");
    if (next === path) {
      if (url.hash) scrollToTarget(url.hash, -80); else getLenis()?.scrollTo(0);
      history.pushState(null, "", full);
      return;
    }
    if (busy.current) return;
    busy.current = true;
    track("page_navigate", { from: path, to: next });
    const swap = () => {
      history.pushState(null, "", full);
      setPath(next);
      finishSwap(next + (url.hash || ""));
    };
    const el = curtain.current;
    if (!el || prefersReducedMotion()) { swap(); busy.current = false; return; }
    setTransitioning(true);
    getLenis()?.stop();
    const tl = gsap.timeline({ defaults: { ease: "expo.inOut" } });
    tl.set(el, { visibility: "visible" })
      .fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.75 })
      .fromTo(el.querySelectorAll("[data-curtain-draw]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, ease: "power2.out" }, "-=0.35")
      .add(swap)
      .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.8, delay: 0.1 })
      .set(el, { visibility: "hidden" })
      .add(() => { busy.current = false; setTransitioning(false); getLenis()?.start(); ScrollTrigger.refresh(); });
  }, [path, curtain, finishSwap]);

  useEffect(() => {
    const onPop = () => { setPath(norm(location.pathname)); finishSwap(location.pathname + location.hash); };
    window.addEventListener("popstate", onPop);
    applyMeta(path);
    return () => window.removeEventListener("popstate", onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <Ctx.Provider value={{ path, navigate, transitioning }}>{children(path)}</Ctx.Provider>;
}
type RefCallbackLike = { current: HTMLDivElement | null };

/** Internal link. Use for every same-site href (pages and "/#anchor"). */
export function Link({ to, onClick, children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  const { navigate } = useRouter();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || rest.target === "_blank") return;
    e.preventDefault();
    navigate(to);
  };
  return <a href={to} onClick={handle} {...rest}>{children}</a>;
}
