/**
 * Exit-intent offer for the calculator. Desktop: pointer leaves through the top of the viewport.
 * Mobile: fast scroll-up after reaching 40% page depth. Once per session, never after a lead is captured.
 * Accessible modal: role=dialog + aria-modal, focus trap, Esc / backdrop to close, focus restored.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import "./funnel.css";
import { cta, headlines } from "./funnel.config";
import { emit, EVT } from "../../lib/events";
import { track } from "../../lib/analytics";
import { gsap, getLenis, prefersReducedMotion } from "../../lib/motion";
import { KEYS, isLeadCaptured, readJSON, writeJSON } from "./storage";
import { useRouter } from "../../router/Router";
import { Accent, IconArrow, IconClose, withPeriod } from "./ui";

const MIN_DWELL_MS = 6000;

/** True when a *visible* aria-modal dialog is on screen (some stay mounted while hidden). */
function anotherDialogOpen() {
  return Array.from(document.querySelectorAll<HTMLElement>("[aria-modal='true']")).some((el) => {
    const cs = getComputedStyle(el);
    return cs.visibility !== "hidden" && cs.display !== "none" && el.getClientRects().length > 0;
  });
}
const exitHeadline = headlines.find((h) => h.id === "number") ?? headlines[0];

export default function ExitIntent() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  // Route changes reset scroll programmatically (and the curtain covers the page): never read those as "exit".
  const { path, transitioning } = useRouter();
  const quietUntil = useRef(0);
  const resetDepth = useRef<() => void>(() => {});
  useEffect(() => { quietUntil.current = Date.now() + 2000; resetDepth.current(); }, [path, transitioning]);

  const trigger = useCallback(() => {
    if (Date.now() < quietUntil.current) return;
    if (readJSON<boolean>("session", KEYS.exitShown) || isLeadCaptured()) return;
    const audit = document.getElementById("auditoria");
    if (audit) {
      const r = audit.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) return; // already looking at the calculator
    }
    if (anotherDialogOpen()) return; // e.g. Akira panel or mobile menu
    writeJSON("session", KEYS.exitShown, true);
    lastFocus.current = document.activeElement as HTMLElement | null;
    setOpen(true);
    track("exit_intent_shown");
  }, []);

  // Detection
  useEffect(() => {
    if (readJSON<boolean>("session", KEYS.exitShown) || isLeadCaptured()) return;
    const t0 = Date.now();
    const fine = window.matchMedia("(pointer: fine)").matches;

    const onOut = (e: MouseEvent) => {
      if (e.relatedTarget || e.clientY > 8 || Date.now() - t0 < MIN_DWELL_MS) return;
      trigger();
    };

    let maxDepth = 0;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let lastTouch = 0; // only finger-driven scrolls count (not router resets, anchors or popstate restores)
    resetDepth.current = () => { maxDepth = 0; lastY = window.scrollY; lastT = performance.now(); };
    const onTouch = () => { lastTouch = performance.now(); };
    const onPop = () => { quietUntil.current = Date.now() + 2000; };
    window.addEventListener("popstate", onPop);
    const onScroll = () => {
      const y = window.scrollY;
      const now = performance.now();
      if (now - lastTouch > 1200 || Date.now() < quietUntil.current) { lastY = y; lastT = now; return; }
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      maxDepth = Math.max(maxDepth, y / docH);
      const dy = lastY - y; // positive = scrolling up
      const dt = Math.max(1, now - lastT);
      if (maxDepth >= 0.4 && dy > 0 && dy / dt > 1.6 && dy > 60 && Date.now() - t0 > MIN_DWELL_MS) trigger();
      lastY = y;
      lastT = now;
    };

    if (fine) document.addEventListener("mouseout", onOut);
    else {
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("touchmove", onTouch, { passive: true });
      window.addEventListener("touchend", onTouch, { passive: true });
    }
    return () => {
      document.removeEventListener("mouseout", onOut);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", onTouch);
      window.removeEventListener("popstate", onPop);
      resetDepth.current = () => {};
    };
  }, [trigger]);

  const close = useCallback(() => {
    const finish = () => {
      setOpen(false);
      getLenis()?.start();
      lastFocus.current?.focus?.({ preventScroll: true });
    };
    if (prefersReducedMotion() || !dialogRef.current) return finish();
    gsap.to(dialogRef.current, { opacity: 0, duration: 0.25, ease: "power2.in", onComplete: finish });
  }, []);

  // Open: animate, lock scroll, trap focus, Esc
  useEffect(() => {
    if (!open) return;
    getLenis()?.stop();
    const dlg = dialogRef.current;
    const panel = panelRef.current;
    if (dlg && panel && !prefersReducedMotion()) {
      gsap.fromTo(dlg, { opacity: 0 }, { opacity: 1, duration: 0.35 });
      gsap.fromTo(panel, { y: 32, scale: 0.97 }, { y: 0, scale: 1, duration: 0.7, ease: "expo.out" });
    }
    panel?.querySelector<HTMLElement>("[data-primary]")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab" || !panel) return;
      const f = Array.from(panel.querySelectorAll<HTMLElement>("button, a[href], input, [tabindex]:not([tabindex='-1'])"));
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (!open) return null;

  const go = () => {
    track("exit_intent_accepted");
    setOpen(false);
    getLenis()?.start();
    emit(EVT.openAudit);
  };

  return (
    <div ref={dialogRef} className="vf-backdrop fixed inset-0 z-[60] grid place-items-end p-3 sm:place-items-center sm:p-6"
      onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="vf-exit-h" aria-describedby="vf-exit-d"
        className="vf-card relative w-full max-w-lg p-6 sm:p-9">
        <button type="button" onClick={close} aria-label="Cerrar"
          className="absolute right-3 top-3 grid size-11 place-items-center rounded-full text-mute transition-colors hover:text-bone">
          <IconClose className="size-5" />
        </button>
        <h2 id="vf-exit-h" className="h2 pr-8 text-[clamp(2.2rem,7vw,3rem)] text-bone"><Accent text={withPeriod(exitHeadline.text)} /></h2>
        <p id="vf-exit-d" className="mt-4 text-[0.95rem] leading-relaxed text-mute">
          {exitHeadline.sub} {cta.before.next}
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button type="button" data-primary onClick={go} className="btn btn-gold min-h-11 justify-center">
            {cta.before.button} <IconArrow className="size-4" />
          </button>
          <button type="button" onClick={close} className="min-h-11 px-3 text-sm text-mute transition-colors hover:text-bone">
            Ahora no
          </button>
        </div>
        <p className="mt-5 text-xs text-mute">{cta.before.reason}</p>
      </div>
    </div>
  );
}
