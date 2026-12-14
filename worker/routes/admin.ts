/**
 * Private leads API for the /admin dashboard. Auth: `Authorization: Bearer <ADMIN_TOKEN>` (worker secret).
 * Disabled entirely when ADMIN_TOKEN is not set. Failed attempts are rate limited per IP.
 */
import type { Env } from "../env";
import { json } from "../env";
import { hashIp } from "./capture";

async function same(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(a)), crypto.subtle.digest("SHA-256", enc.encode(b))]);
  const u = new Uint8Array(x), v = new Uint8Array(y);
  let d = 0; for (let i = 0; i < u.length; i++) d |= u[i] ^ v[i];
  return d === 0;
}

const COLUMNS = "id, created_at, source, name, whatsapp, email, business, country, qualified, budget, authority, urgency, monthly_spend, roas, monthly_gap, leak_score, active_leaks, transcript_json, utm_json";

export async function handleAdmin(req: Request, env: Env, url: URL): Promise<Response> {
  if (!env.ADMIN_TOKEN) return json({ ok: false, error: "admin_disabled" }, 404);
  if (req.method !== "GET" && req.method !== "DELETE") return json({ ok: false, error: "method" }, 405);

  const ip = "admin:" + (await hashIp(req));
  const since = new Date(Date.now() - 15 * 60_000).toISOString();
  const fails = await env.DB.prepare("SELECT COUNT(*) AS n FROM rate_limits WHERE ip_hash = ?1 AND created_at > ?2").bind(ip, since).first<{ n: number }>();
  if ((fails?.n ?? 0) >= 10) return json({ ok: false, error: "rate_limited" }, 429, { "retry-after": "900" });

  const auth = req.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token || !(await same(token, env.ADMIN_TOKEN))) {
    await env.DB.prepare("INSERT INTO rate_limits (ip_hash, created_at) VALUES (?1, ?2)").bind(ip, new Date().toISOString()).run();
    return json({ ok: false, error: "unauthorized" }, 401);
  }

  if (url.pathname === "/api/admin/leads" && req.method === "GET") {
    const limit = Math.min(500, Math.max(1, Number(url.searchParams.get("limit")) || 200));
    const { results } = await env.DB.prepare(`SELECT ${COLUMNS} FROM leads ORDER BY created_at DESC LIMIT ?1`).bind(limit).all();
    const stats = await env.DB.prepare("SELECT COUNT(*) AS total, SUM(qualified) AS qualified, SUM(CASE WHEN created_at > ?1 THEN 1 ELSE 0 END) AS last7 FROM leads")
      .bind(new Date(Date.now() - 7 * 86400_000).toISOString()).first();
    return json({ ok: true, stats, leads: results });
  }
  const del = /^\/api\/admin\/leads\/([0-9a-f-]{36})$/.exec(url.pathname);
  if (del && req.method === "DELETE") {
    const r = await env.DB.prepare("DELETE FROM leads WHERE id = ?1").bind(del[1]).run();
    return json({ ok: true, deleted: r.meta.changes });
  }
  return json({ ok: false, error: "not_found" }, 404);
}
