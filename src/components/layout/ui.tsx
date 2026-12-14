/**
 * Shell primitives (OWNER: shell agent). Used by the nav, footer, /nosotros, /contacto and 404.
 * Candidates for promotion to a shared folder: ArrowIcon, ExternalLink, useInsetReveal, PAGE_PREVIEWS.
 */
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { BOOKING_URL, WHATSAPP_NUMBER, brand } from "../../features/lead-funnel/funnel.config";
import { gsap, prefersReducedMotion } from "../../lib/motion";

/** One stroke family (24px grid, 1.5 stroke) — matches sections/parts/icons. */
export function ArrowIcon({ className = "size-4", diagonal = false }: { className?: string; diagonal?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {diagonal ? <path d="M7 17 17 7M8 7h9v9" /> : <path d="M4 12h15M13 6l6 6-6 6" />}
    </svg>
  );
}

/** External link that always opens in a new tab and says so to screen readers. */
export function ExternalLink({ href, children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
      <span className="sr-only"> (se abre en una pestaña nueva)</span>
    </a>
  );
}

/** Where "book the free audit" goes: the booking link when set, else Instagram DM. */
export const bookingHref = BOOKING_URL || brand.instagramDM;
export const whatsappHref = WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hola Varric, quiero agendar mi auditoría gratis de 30 minutos.")}` : "";

/** Real footage previewed per page in the full-screen menu (and reused for hover previews). */
export const PAGE_PREVIEWS: Record<string, { src: string; poster: string; line: string }> = {
  "/": { src: "/media/loops/estudio.mp4", poster: "/media/stills/loop-estudio.jpg", line: "Agencia de ventas con Meta Ads y TikTok Ads." },
  "/servicios": { src: "/media/loops/ads-manager.mp4", poster: "/media/stills/loop-ads-manager.jpg", line: "Oferta, creatividad, distribución y optimización." },
  "/metodo": { src: "/media/loops/fundador-terraza.mp4", poster: "/media/stills/loop-fundador-terraza.jpg", line: "Por cada dólar que invertís, tenés que recuperar 3." },
  "/casos": { src: "/media/wide/sofa.mp4", poster: "/media/wide/sofa.jpg", line: "LIONS, Diego Avilés, Cecilia Ortiz, DINAT y The Groove Temple." },
  "/akira": { src: "/media/loops/oficina.mp4", poster: "/media/stills/loop-oficina.jpg", line: "Responde cada mensaje en segundos, 24/7." },
  "/nosotros": { src: "/media/scrub/fundador.mp4", poster: "/media/scrub/fundador.jpg", line: "Estrategia, sistemas, resultados. El equipo." },
  "/contacto": { src: "/media/loops/cecilia.mp4", poster: "/media/stills/loop-cecilia.jpg", line: "Auditoría total de tu cuenta en 30 minutos." },
};

/** Clip-path wipe for media blocks ([data-wipe]) as they enter. Call inside useGsap. */
export function wipeIn(scope: Element | null, selector = "[data-wipe]") {
  if (!scope || prefersReducedMotion()) return;
  scope.querySelectorAll<HTMLElement>(selector).forEach((el) => {
    const media = el.querySelector("video, img");
    gsap.fromTo(el, { clipPath: "inset(18% 12% 18% 12%)" }, {
      clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 85%", once: true },
    });
    if (media) gsap.fromTo(media, { scale: 1.25 }, { scale: 1, duration: 1.8, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
  });
}
