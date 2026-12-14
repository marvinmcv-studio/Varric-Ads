export interface Env {
  ASSETS: Fetcher;
  AI: Ai;
  DB: D1Database;
  LEAD_WEBHOOK_URL?: string; // optional: forward every lead (Zapier/Make/n8n/Slack)
  ADMIN_TOKEN?: string;      // secret: unlocks /admin (leads dashboard). Unset → admin disabled.
}

export const json = (data: unknown, status = 200, headers: HeadersInit = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers } });
