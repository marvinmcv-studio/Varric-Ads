import { lazy, Suspense, useEffect, useRef, type ReactNode } from "react";
import { initMotion } from "./lib/motion";
import { RouterProvider } from "./router/Router";
import VMark from "./components/brand/VMark";
import SiteNav from "./components/layout/SiteNav";
import SiteFooter from "./components/layout/SiteFooter";
import Cursor from "./components/Cursor";
import AkiraWidget from "./features/akira/AkiraWidget";
import ExitIntent from "./features/lead-funnel/ExitIntent";
import StickyCta from "./features/lead-funnel/StickyCta";
import Home from "./pages/Home";
const loadServicios = () => import("./pages/Servicios");
const loadMetodo = () => import("./pages/Metodo");
const loadCasos = () => import("./pages/Casos");
const loadCasoDetalle = () => import("./pages/CasoDetalle");
const loadAkiraPage = () => import("./pages/AkiraPage");
const loadNosotros = () => import("./pages/Nosotros");
const loadContacto = () => import("./pages/Contacto");
const loadNotFound = () => import("./pages/NotFound");
const loadAuditPage = () => import("./features/lead-funnel/AuditPage");
const loadPrivacidad = () => import("./pages/Privacidad");
const loadAdmin = () => import("./pages/Admin");
const Servicios = lazy(loadServicios);
const Metodo = lazy(loadMetodo);
const Casos = lazy(loadCasos);
const CasoDetalle = lazy(loadCasoDetalle);
const AkiraPage = lazy(loadAkiraPage);
const Nosotros = lazy(loadNosotros);
const Contacto = lazy(loadContacto);
const NotFound = lazy(loadNotFound);
const AuditPage = lazy(loadAuditPage);
const Privacidad = lazy(loadPrivacidad);
const Admin = lazy(loadAdmin);

/** Warm the page chunks once the first page is idle so client-side navigation never waits on the network. */
function prefetchPages() {
  const all = [loadServicios, loadMetodo, loadCasos, loadCasoDetalle, loadAkiraPage, loadNosotros, loadContacto, loadNotFound, loadPrivacidad];
  const run = () => all.forEach((f) => { f().catch(() => {}); });
  const idle = () => ("requestIdleCallback" in window ? window.requestIdleCallback(run, { timeout: 4000 }) : setTimeout(run, 2500));
  if (document.readyState === "complete") idle(); else window.addEventListener("load", idle, { once: true });
}

function page(path: string): { node: ReactNode; chrome: boolean } {
  if (path === "/") return { node: <Home />, chrome: true };
  if (path === "/servicios") return { node: <Servicios />, chrome: true };
  if (path === "/metodo") return { node: <Metodo />, chrome: true };
  if (path === "/casos") return { node: <Casos />, chrome: true };
  if (path.startsWith("/casos/")) return { node: <CasoDetalle slug={path.slice(7)} />, chrome: true };
  if (path === "/akira") return { node: <AkiraPage />, chrome: true };
  if (path === "/nosotros") return { node: <Nosotros />, chrome: true };
  if (path === "/contacto") return { node: <Contacto />, chrome: true };
  if (path === "/privacidad") return { node: <Privacidad />, chrome: true };
  if (path === "/admin") return { node: <Admin />, chrome: false };
  if (path === "/auditoria") return { node: <AuditPage />, chrome: false }; // ad landing: no nav leaks
  return { node: <NotFound />, chrome: true };
}

/** Page-transition curtain: ink panel with the V monogram drawing in (driven by Router.navigate). */
function Curtain({ curtainRef }: { curtainRef: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={curtainRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[200] grid place-items-center bg-ink"
      style={{ visibility: "hidden", clipPath: "inset(100% 0% 0% 0%)" }}>
      <VMark draw className="h-16 w-auto text-gold md:h-20" strokeWidth={3.2} />
    </div>
  );
}

export default function App() {
  const curtain = useRef<HTMLDivElement>(null);
  useEffect(() => { initMotion(); prefetchPages(); }, []);
  return (
    <>
      <Curtain curtainRef={curtain} />
      <Cursor />
      <RouterProvider curtain={curtain}>
        {(path) => {
          const { node, chrome } = page(path);
          return (
            <>
              {chrome && <SiteNav />}
              <main id="main" key={path}><Suspense fallback={<div className="min-h-[100svh] bg-ink" />}>{node}</Suspense></main>
              {chrome && <SiteFooter />}
              {chrome && <StickyCta />}
              {chrome && <ExitIntent />}
              {path !== "/admin" && <AkiraWidget />}
            </>
          );
        }}
      </RouterProvider>
    </>
  );
}
