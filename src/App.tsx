import { useEffect, useRef, type ReactNode } from "react";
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
import Servicios from "./pages/Servicios";
import Metodo from "./pages/Metodo";
import Casos from "./pages/Casos";
import CasoDetalle from "./pages/CasoDetalle";
import AkiraPage from "./pages/AkiraPage";
import Nosotros from "./pages/Nosotros";
import Contacto from "./pages/Contacto";
import NotFound from "./pages/NotFound";
import AuditPage from "./features/lead-funnel/AuditPage";

function page(path: string): { node: ReactNode; chrome: boolean } {
  if (path === "/") return { node: <Home />, chrome: true };
  if (path === "/servicios") return { node: <Servicios />, chrome: true };
  if (path === "/metodo") return { node: <Metodo />, chrome: true };
  if (path === "/casos") return { node: <Casos />, chrome: true };
  if (path.startsWith("/casos/")) return { node: <CasoDetalle slug={path.slice(7)} />, chrome: true };
  if (path === "/akira") return { node: <AkiraPage />, chrome: true };
  if (path === "/nosotros") return { node: <Nosotros />, chrome: true };
  if (path === "/contacto") return { node: <Contacto />, chrome: true };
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
  useEffect(() => { initMotion(); }, []);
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
              <main id="main" key={path}>{node}</main>
              {chrome && <SiteFooter />}
              {chrome && <StickyCta />}
              {chrome && <ExitIntent />}
              <AkiraWidget />
            </>
          );
        }}
      </RouterProvider>
    </>
  );
}
