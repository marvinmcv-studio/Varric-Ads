/**
 * Sticky calculator CTA. Shows once the (pinned) hero #top is fully scrolled past, hides while #auditoria is on screen and once a lead is captured.
 * Mobile: bar along the bottom-left (keeps ≥96px clear on the right for the Akira launcher). Desktop: pill bottom-left.
 */
import { useEffect, useState } from "react";
import "./funnel.css";
import { cta } from "./funnel.config";
import { emit, EVT } from "../../lib/events";
import { track } from "../../lib/analytics";
import { LEAD_CAPTURED_EVENT, isLeadCaptured } from "./storage";
import { IconArrow } from "./ui";
import { useRouter } from "../../router/Router";

export default function StickyCta() {
  const [pastHero, setPastHero] = useState(false);
  const [auditVisible, setAuditVisible] = useState(false);
  const [captured, setCaptured] = useState(isLeadCaptured);
  const { path } = useRouter(); // re-bind observers after every page swap (this component outlives pages)

  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      // Hero (#top) is pinned via ScrollTrigger: only show once its bottom has left the viewport top.
      const hero = document.getElementById("top");
      setPastHero(hero ? hero.getBoundingClientRect().bottom < 0 : window.scrollY > window.innerHeight * 0.85);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    const onCaptured = () => setCaptured(true);
    window.addEventListener(LEAD_CAPTURED_EVENT, onCaptured);

    // Hide over the calculator (#auditoria) and over pinned showpieces that opt out with [data-sticky-hide].
    let io: IntersectionObserver | null = null;
    const targets = [document.getElementById("auditoria"), ...Array.from(document.querySelectorAll<HTMLElement>("[data-sticky-hide]"))]
      .filter((t): t is HTMLElement => !!t);
    if (targets.length && "IntersectionObserver" in window) {
      const visible = new Set<Element>();
      io = new IntersectionObserver((entries) => {
        entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
        setAuditVisible(visible.size > 0);
      }, { rootMargin: "0px 0px -20% 0px" });
      targets.forEach((t) => io!.observe(t));
    }
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener(LEAD_CAPTURED_EVENT, onCaptured);
      io?.disconnect();
    };
  }, [path]);

  const show = pastHero && !auditVisible && !captured;
  const open = () => {
    track("sticky_cta_clicked");
    emit(EVT.openAudit);
  };

  return (
    <div
      className="vf-sticky fixed bottom-3 left-3 right-[96px] z-40 sm:bottom-6 sm:left-6 sm:right-auto"
      data-show={show}
      aria-hidden={!show}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center gap-3 rounded-full border border-line bg-ink-2 p-1.5 shadow-[0_18px_40px_-18px_black] sm:pl-5">
        <p className="hidden text-sm text-mute sm:block">
          ¿Tu publicidad cumple el <span className="font-bold text-bone">1 a 3</span>?
        </p>
        <button type="button" onClick={open} tabIndex={show ? 0 : -1}
          className="btn btn-gold min-h-11 w-full justify-center px-5 py-3 text-sm sm:w-auto">
          {cta.before.button} <IconArrow className="size-4" />
        </button>
      </div>
    </div>
  );
}
