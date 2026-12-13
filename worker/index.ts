import type { Env } from "./env";
import { json } from "./env";
import { handleCapture } from "./routes/capture";
import { handleAkira } from "./routes/akira";
import { serveMedia } from "./media";

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(req.url);
    // Same-origin API only. Reject cross-site POSTs.
    if (url.pathname.startsWith("/api/")) {
      const origin = req.headers.get("origin");
      if (req.method === "POST" && origin && new URL(origin).host !== url.host) return json({ ok: false, error: "forbidden" }, 403);
      try {
        if (url.pathname === "/api/funnel-capture" && req.method === "POST") return await handleCapture(req, env, ctx);
        if (url.pathname === "/api/akira" && req.method === "POST") return await handleAkira(req, env, ctx);
        if (url.pathname === "/api/health") return json({ ok: true });
        return json({ ok: false, error: "not_found" }, 404);
      } catch (err) {
        console.error("api_error", url.pathname, err);
        return json({ ok: false, error: "server_error" }, 500);
      }
    }
    if (url.pathname.startsWith("/media/") && (req.method === "GET" || req.method === "HEAD")) return serveMedia(req, env);
    const res = await env.ASSETS.fetch(req);
    // Hashed build output never changes: cache it for a year.
    if (url.pathname.startsWith("/assets/") && res.ok) {
      const h = new Headers(res.headers); h.set("cache-control", "public, max-age=31536000, immutable");
      return new Response(res.body, { status: res.status, headers: h });
    }
    return res;
  },
} satisfies ExportedHandler<Env>;
