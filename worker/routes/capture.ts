/**
 * POST /api/funnel-capture — stores a lead from the calculator, exit intent or Akira.
 * - Body ≤ 32 KB, JSON only. Every field validated/sanitized; numbers finite and clamped.
 * - Honeypot `website` filled → silent { ok: true } (nothing stored).
 * - Per-IP rate limit (5 / 10 min) keyed by SHA-256(salt + IP) in D1; the raw IP is never stored.
 * - Result + qualification are RECOMPUTED server-side (client values are ignored).
 * - Optional webhook (env.LEAD_WEBHOOK_URL) fired via ctx.waitUntil.
 * `storeLead()` is exported so other Worker routes (Akira) can save a lead without an HTTP hop.
 */
import type { Env } from "../env";
import { json } from "../env";
import { computeResult, isQualified, leakQuestions, qualificationOptions } from "../../src/features/lead-funnel/funnel.config";
import type {
  Authority, BudgetBand, CalculatorInputs, CaptureResponse, LeadPayload, Platform, Qualification, Urgency,
} from "../../src/features/lead-funnel/types";

const MAX_BODY_BYTES = 32 * 1024;
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const IP_SALT = "varric-leads-v1";

const SOURCES: LeadPayload["source"][] = ["calculator", "akira", "exit_intent"];
const PLATFORMS: Platform[] = ["meta", "tiktok", "both", "none"];
const COUNTRIES = ["BO", "PY", "other"] as const;
const BUDGETS = qualificationOptions.budget.map((o) => o.value) as BudgetBand[];
const AUTHORITIES = qualificationOptions.authority.map((o) => o.value) as Authority[];
const URGENCIES = qualificationOptions.urgency.map((o) => o.value) as Urgency[];
const LEAK_IDS = leakQuestions.map((q) => q.id) as string[];

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

/** Trim, drop control chars, collapse whitespace, cap length. Non-strings → "". */
function str(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  // eslint-disable-next-line no-control-regex
  return v.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028\u2029]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}
/** Like str() but keeps newlines (transcripts). */
function text(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  // eslint-disable-next-line no-control-regex
  return v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim().slice(0, max);
}
function num(v: unknown, min: number, max: number, fallback = 0): number {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}
const oneOf = <T extends string>(v: unknown, list: readonly T[]): T | undefined =>
  typeof v === "string" && (list as readonly string[]).includes(v) ? (v as T) : undefined;

export function normalizeWhatsapp(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const t = raw.trim();
  if (t.length > 32 || /[^\d\s+\-().]/.test(t)) return null;
  const out = (t.startsWith("+") ? "+" : "") + t.replace(/\D/g, "");
  return /^\+?\d{8,15}$/.test(out) ? out : null;
}

function sanitizeInputs(v: unknown): CalculatorInputs | undefined {
  if (!isObj(v)) return undefined;
  const leaks: Record<string, boolean> = {};
  if (isObj(v.leaks)) for (const id of LEAK_IDS) if (v.leaks[id] === true) leaks[id] = true; else if (v.leaks[id] === false) leaks[id] = false;
  return {
    monthlySpend: num(v.monthlySpend, 0, 10_000_000),
    leadsPerMonth: Math.round(num(v.leadsPerMonth, 0, 1_000_000)),
    closeRate: num(v.closeRate, 0, 100),
    avgTicket: num(v.avgTicket, 0, 100_000_000),
    platform: oneOf(v.platform, PLATFORMS) ?? "meta",
    leaks,
  };
}

function sanitizeQualification(v: unknown): Qualification | undefined {
  if (!isObj(v)) return undefined;
  const budget = oneOf(v.budget, BUDGETS);
  const authority = oneOf(v.authority, AUTHORITIES);
  const urgency = oneOf(v.urgency, URGENCIES);
  return budget && authority && urgency ? { budget, authority, urgency } : undefined;
}

function sanitizeTranscript(v: unknown): LeadPayload["transcript"] | undefined {
  if (!Array.isArray(v)) return undefined;
  const out: NonNullable<LeadPayload["transcript"]> = [];
  for (const m of v.slice(-60)) {
    if (!isObj(m)) continue;
    const role = oneOf(m.role, ["user", "assistant"] as const);
    const content = text(m.content, 4000);
    if (role && content) out.push({ role, content });
  }
  return out.length ? out : undefined;
}

function sanitizeUtm(v: unknown): Record<string, string> | undefined {
  if (!isObj(v)) return undefined;
  const out: Record<string, string> = {};
  for (const [k, val] of Object.entries(v).slice(0, 12)) {
    if (/^[a-z0-9_]{1,40}$/i.test(k) && typeof val === "string") out[k] = str(val, 200);
  }
  return Object.keys(out).length ? out : undefined;
}

async function sha256Hex(s: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function hashIp(req: Request): Promise<string> {
  const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  return sha256Hex(`${IP_SALT}:${ip}`);
}

/** Returns true when this IP is over the limit. Logs the attempt either way. */
async function rateLimited(env: Env, ctx: ExecutionContext, ipHash: string): Promise<boolean> {
  const now = Date.now();
  const since = new Date(now - RATE_WINDOW_MS).toISOString();
  const row = await env.DB.prepare("SELECT COUNT(*) AS n FROM rate_limits WHERE ip_hash = ?1 AND created_at > ?2")
    .bind(ipHash, since).first<{ n: number }>();
  if ((row?.n ?? 0) >= RATE_LIMIT) return true;
  await env.DB.prepare("INSERT INTO rate_limits (ip_hash, created_at) VALUES (?1, ?2)").bind(ipHash, new Date(now).toISOString()).run();
  if (Math.random() < 0.05) {
    ctx.waitUntil(env.DB.prepare("DELETE FROM rate_limits WHERE created_at < ?1")
      .bind(new Date(now - 864e5).toISOString()).run().then(() => undefined, () => undefined));
  }
  return false;
}

type StoreResult = { status: number; body: CaptureResponse };

/** Validate, recompute and persist a lead. `raw` is untrusted JSON. */
export async function storeLead(
  raw: unknown, env: Env, ctx: ExecutionContext, meta: { ipHash: string | null; userAgent: string | null },
): Promise<StoreResult> {
  if (!isObj(raw)) return { status: 400, body: { ok: false, error: "invalid_body" } };

  // Honeypot: pretend success, store nothing.
  if (typeof raw.website === "string" && raw.website.trim() !== "") {
    return { status: 200, body: { ok: true, id: crypto.randomUUID(), qualified: false } };
  }

  const source = oneOf(raw.source, SOURCES);
  if (!source) return { status: 400, body: { ok: false, error: "invalid_source" } };

  const name = str(raw.name, 80);
  if (source !== "akira" && name.length < 2) return { status: 400, body: { ok: false, error: "invalid_name" } };

  const whatsapp = normalizeWhatsapp(raw.whatsapp);
  if (!whatsapp) return { status: 400, body: { ok: false, error: "invalid_whatsapp" } };

  const emailRaw = str(raw.email, 120);
  if (emailRaw && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailRaw)) return { status: 400, body: { ok: false, error: "invalid_email" } };

  const business = str(raw.business, 120) || null;
  const country = oneOf(raw.country, COUNTRIES) ?? null;
  const inputs = sanitizeInputs(raw.inputs);
  const result = inputs ? computeResult(inputs) : undefined; // never trust the client's result
  const qualification = sanitizeQualification(raw.qualification);
  const qualified = isQualified(qualification);
  const transcript = sanitizeTranscript(raw.transcript);
  const utm = sanitizeUtm(raw.utm);
  const headlineVariant = /^[a-z0-9_-]{1,40}$/i.test(String(raw.headlineVariant ?? "")) ? String(raw.headlineVariant) : null;

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const round2 = (n: number) => Math.round(n * 100) / 100;

  await env.DB.prepare(
    `INSERT INTO leads (id, created_at, source, name, whatsapp, email, business, country, qualified, budget, authority, urgency,
      monthly_spend, roas, monthly_gap, leak_score, active_leaks, inputs_json, transcript_json, headline_variant, utm_json, ip_hash, user_agent)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19, ?20, ?21, ?22, ?23)`,
  ).bind(
    id, createdAt, source, name, whatsapp, emailRaw || null, business, country, qualified ? 1 : 0,
    qualification?.budget ?? null, qualification?.authority ?? null, qualification?.urgency ?? null,
    inputs ? inputs.monthlySpend : null,
    result ? round2(result.roas) : null,
    result ? round2(result.monthlyGap) : null,
    result ? result.leakScore : null,
    result ? JSON.stringify(result.activeLeaks) : null,
    inputs ? JSON.stringify(inputs) : null,
    transcript ? JSON.stringify(transcript) : null,
    headlineVariant,
    utm ? JSON.stringify(utm) : null,
    meta.ipHash,
    meta.userAgent ? meta.userAgent.slice(0, 300) : null,
  ).run();

  const hook = env.LEAD_WEBHOOK_URL?.trim();
  if (hook && /^https:\/\//i.test(hook)) {
    const summary = {
      id, createdAt, source, qualified, name, whatsapp, email: emailRaw || null, business, country,
      qualification: qualification ?? null,
      roas: result ? round2(result.roas) : null,
      monthlyGap: result ? Math.round(result.monthlyGap) : null,
      verdict: result?.verdict ?? null,
      leakScore: result?.leakScore ?? null,
      activeLeaks: result?.activeLeaks ?? [],
      monthlySpend: inputs?.monthlySpend ?? null,
      headlineVariant, utm: utm ?? null,
    };
    ctx.waitUntil(
      fetch(hook, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(summary),
        signal: AbortSignal.timeout(8000),
      }).then((r) => { if (!r.ok) console.warn("lead_webhook_status", r.status); }, (e) => console.warn("lead_webhook_error", String(e))),
    );
  }

  return { status: 200, body: { ok: true, id, qualified } };
}

export async function handleCapture(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const ctype = req.headers.get("content-type") ?? "";
  if (!ctype.toLowerCase().includes("application/json")) return json({ ok: false, error: "unsupported_media_type" }, 415);
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY_BYTES) return json({ ok: false, error: "payload_too_large" }, 413);

  const buf = await req.arrayBuffer();
  if (buf.byteLength > MAX_BODY_BYTES) return json({ ok: false, error: "payload_too_large" }, 413);

  let raw: unknown;
  try {
    raw = JSON.parse(new TextDecoder().decode(buf));
  } catch {
    return json({ ok: false, error: "invalid_json" }, 400);
  }

  const ipHash = await hashIp(req);
  if (await rateLimited(env, ctx, ipHash)) {
    return json({ ok: false, error: "rate_limited" } satisfies CaptureResponse, 429, { "retry-after": "600" });
  }

  const { status, body } = await storeLead(raw, env, ctx, { ipHash, userAgent: req.headers.get("user-agent") });
  return json(body, status);
}
