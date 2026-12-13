/**
 * Keeps people's faces in frame: any <video>/<img> under /media/ that crops with object-fit: cover
 * and still uses the default centred object-position gets the face-detected focal point from FOCAL.
 * Components that set their own object-position (class or inline) are left alone; opt out with data-focal="off".
 */
import { FOCAL } from "./focal";

function keyOf(el: HTMLImageElement | HTMLVideoElement): string | null {
  const raw = el.getAttribute("src") || (el instanceof HTMLVideoElement ? el.getAttribute("poster") : null);
  if (!raw) return null;
  try { return new URL(raw, location.href).pathname; } catch { return null; }
}

function apply(el: Element) {
  if (!(el instanceof HTMLImageElement || el instanceof HTMLVideoElement)) return;
  if (el.dataset.focal === "off") return;
  const k = keyOf(el); if (!k) return;
  const pos = FOCAL[k];
  const owned = el.dataset.focalApplied;
  if (!pos) { if (owned) { el.style.objectPosition = ""; delete el.dataset.focalApplied; } return; }
  if (!owned) {
    const cs = getComputedStyle(el);
    if (cs.objectFit !== "cover" || (cs.objectPosition !== "50% 50%" && cs.objectPosition !== "center center")) return;
  }
  el.style.objectPosition = pos;
  el.dataset.focalApplied = "1";
}

function scan(root: ParentNode) {
  root.querySelectorAll("img, video").forEach(apply);
}

export function installFocal() {
  let queued = false;
  const pending = new Set<Element>();
  const flush = () => { queued = false; pending.forEach((n) => { apply(n); if (n instanceof HTMLElement) scan(n); }); pending.clear(); };
  const mo = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === "attributes") pending.add(m.target as Element);
      else m.addedNodes.forEach((n) => { if (n instanceof Element) pending.add(n); });
    }
    if (!queued) { queued = true; requestAnimationFrame(flush); }
  });
  mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src", "poster", "class"] });
  // class changes (e.g. responsive classes) are re-evaluated; late layout (fonts/CSS) gets one more pass
  scan(document);
  window.addEventListener("load", () => scan(document), { once: true });
}
