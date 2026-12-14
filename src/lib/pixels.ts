/**
 * Loads analytics from JS (no inline scripts, so the CSP stays strict). Every tracker is opt-in via
 * funnel.config: an empty ID loads nothing. Events are sent by track() in ./analytics.
 */
import { CF_ANALYTICS_TOKEN, META_PIXEL_ID, TIKTOK_PIXEL_ID } from "../features/lead-funnel/funnel.config";

/* eslint-disable @typescript-eslint/no-explicit-any */
function script(src: string, attrs: Record<string, string> = {}) {
  const s = document.createElement("script");
  s.async = true; s.src = src;
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
  document.head.appendChild(s);
}

function meta(id: string) {
  const w = window as any;
  if (w.fbq) return;
  const n: any = function (...args: unknown[]) { n.callMethod ? n.callMethod(...args) : n.queue.push(args); };
  n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
  w.fbq = n; w._fbq = n;
  script("https://connect.facebook.net/en_US/fbevents.js");
  n("init", id); n("track", "PageView");
}

function tiktok(id: string) {
  const w = window as any;
  if (w.ttq) return;
  w.TiktokAnalyticsObject = "ttq";
  const ttq: any = (w.ttq = []);
  ttq.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie", "holdConsent", "revokeConsent", "grantConsent"];
  ttq.setAndDefer = (t: any, e: string) => { t[e] = (...a: unknown[]) => { t.push([e, ...a]); }; };
  for (const m of ttq.methods) ttq.setAndDefer(ttq, m);
  ttq.instance = (t: string) => { const e = ttq._i[t] || []; for (const m of ttq.methods) ttq.setAndDefer(e, m); return e; };
  ttq.load = (e: string, n?: Record<string, unknown>) => {
    const r = "https://analytics.tiktok.com/i18n/pixel/events.js";
    ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = r;
    ttq._t = ttq._t || {}; ttq._t[e] = +new Date();
    ttq._o = ttq._o || {}; ttq._o[e] = n || {};
    script(`${r}?sdkid=${e}&lib=ttq`);
  };
  ttq.load(id); ttq.page();
}

let started = false;
export function installPixels() {
  if (started || typeof window === "undefined" || location.hostname === "localhost" || location.hostname === "127.0.0.1") return;
  started = true;
  const go = () => {
    if (CF_ANALYTICS_TOKEN) script("https://static.cloudflareinsights.com/beacon.min.js", { defer: "", "data-cf-beacon": JSON.stringify({ token: CF_ANALYTICS_TOKEN, spa: true }) });
    if (META_PIXEL_ID) meta(META_PIXEL_ID);
    if (TIKTOK_PIXEL_ID) tiktok(TIKTOK_PIXEL_ID);
  };
  if (document.readyState === "complete") setTimeout(go, 0); else window.addEventListener("load", go, { once: true });
}

/** SPA route change → page view for the ad pixels (Cloudflare's beacon tracks history itself). */
export function pageview() {
  const w = window as any;
  try { w.fbq?.("track", "PageView"); w.ttq?.page?.(); } catch { /* ignore */ }
}
