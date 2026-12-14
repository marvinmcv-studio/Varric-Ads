import type { Env } from "./env";
import { json } from "./env";
import { handleCapture } from "./routes/capture";
import { handleAkira } from "./routes/akira";
import { handleAdmin } from "./routes/admin";
import { serveMedia } from "./media";
import { renderShell, robots, sitemap } from "./site";

// Third parties allowed: Cloudflare Web Analytics, and Meta / TikTok pixels when their IDs are configured.
const CSP = [
  "default-src 'self'",
  "script-src 'self' https://static.cloudflareinsights.com https://connect.facebook.net https://analytics.tiktok.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.facebook.com https://*.tiktok.com",
  "font-src 'self'",
  "media-src 'self' blob:",
  "connect-src 'self' https://cloudflareinsights.com https://*.facebook.com https://*.facebook.net https://*.tiktok.com https://*.tiktokw.us",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

function secure(res: Response, html: boolean): Response {
  const h = new Headers(res.headers);
  h.set("x-content-type-options", "nosniff");
  h.set("referrer-policy", "strict-origin-when-cross-origin");
  h.set("strict-transport-security", "max-age=31536000; includeSubDomains");
  h.set("cross-origin-opener-policy", "same-origin");
  h.set("permissions-policy", "camera=(), geolocation=(), payment=(), usb=(), microphone=(self)");
  if (html) { h.set("content-security-policy", CSP); h.set("x-frame-options", "DENY"); }
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}

async function route(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const url = new URL(req.url);
  // Same-origin API only. Reject cross-site POSTs.
  if (url.pathname.startsWith("/api/")) {
    const origin = req.headers.get("origin");
    if (req.method === "POST" && origin && new URL(origin).host !== url.host) return json({ ok: false, error: "forbidden" }, 403);
    try {
      if (url.pathname === "/api/funnel-capture" && req.method === "POST") return await handleCapture(req, env, ctx);
      if (url.pathname === "/api/akira" && req.method === "POST") return await handleAkira(req, env, ctx);
      if (url.pathname.startsWith("/api/admin/")) return await handleAdmin(req, env, url);
      if (url.pathname === "/api/health") return json({ ok: true });
      return json({ ok: false, error: "not_found" }, 404);
    } catch (err) {
      console.error("api_error", url.pathname, err);
      return json({ ok: false, error: "server_error" }, 500);
    }
  }
  if (url.pathname === "/robots.txt") return robots(url.origin);
  if (url.pathname === "/sitemap.xml") return sitemap(url.origin);
  if (url.pathname.startsWith("/media/") && (req.method === "GET" || req.method === "HEAD")) return serveMedia(req, env, ctx);

  const res = await env.ASSETS.fetch(req);
  // Hashed build output never changes: cache it for a year.
  if (url.pathname.startsWith("/assets/") && res.ok) {
    const h = new Headers(res.headers); h.set("cache-control", "public, max-age=31536000, immutable");
    return new Response(res.body, { status: res.status, headers: h });
  }
  // The SPA shell (any page route): per-route <head> and a real 404 status for unknown paths.
  if ((res.headers.get("content-type") ?? "").includes("text/html")) return renderShell(res, url.origin, url.pathname);
  return res;
}

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const res = await route(req, env, ctx);
    return secure(res, (res.headers.get("content-type") ?? "").includes("text/html"));
  },
} satisfies ExportedHandler<Env>;
