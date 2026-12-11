/**
 * Lead submission client. Times out, and on network/5xx failure queues the payload in localStorage
 * so it is retried on the next page load (flushLeadQueue is called once on module import in the browser).
 */
import type { CaptureResponse, LeadPayload } from "./types";
import { KEYS, readJSON, writeJSON } from "./storage";

const ENDPOINT = "/api/funnel-capture";
const TIMEOUT_MS = 9000;
const MAX_QUEUE = 5;

interface Queued { payload: LeadPayload; at: number; tries: number }

export type SubmitOutcome =
  | { status: "ok"; response: CaptureResponse }
  | { status: "invalid"; error: string }      // 4xx — user must fix input; never queued
  | { status: "queued"; error: string };      // network / timeout / 5xx — will retry later

async function post(payload: LeadPayload): Promise<Response> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    return await fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
      keepalive: true,
    });
  } finally {
    clearTimeout(t);
  }
}

function enqueue(payload: LeadPayload, tries = 0) {
  const q = readJSON<Queued[]>("local", KEYS.queue) ?? [];
  q.push({ payload, at: Date.now(), tries });
  writeJSON("local", KEYS.queue, q.slice(-MAX_QUEUE));
}

export async function submitLead(payload: LeadPayload): Promise<SubmitOutcome> {
  try {
    const res = await post(payload);
    const body = (await res.json().catch(() => ({}))) as CaptureResponse;
    if (res.ok && body.ok) return { status: "ok", response: body };
    if (res.status >= 400 && res.status < 500 && res.status !== 429) {
      return { status: "invalid", error: body.error ?? "invalid" };
    }
    enqueue(payload);
    return { status: "queued", error: body.error ?? `http_${res.status}` };
  } catch (err) {
    enqueue(payload);
    return { status: "queued", error: err instanceof Error ? err.name : "network" };
  }
}

let flushing = false;
/** Retry queued leads (oldest first). Drops entries older than 7 days or after 5 attempts. */
export async function flushLeadQueue() {
  if (flushing || typeof window === "undefined") return;
  const q = readJSON<Queued[]>("local", KEYS.queue);
  if (!q?.length) return;
  flushing = true;
  const keep: Queued[] = [];
  for (const item of q) {
    if (Date.now() - item.at > 7 * 864e5 || item.tries >= 5) continue;
    try {
      const res = await post(item.payload);
      // 2xx done; 4xx (other than rate limit) will never succeed → drop.
      if (res.ok || (res.status >= 400 && res.status < 500 && res.status !== 429)) continue;
      keep.push({ ...item, tries: item.tries + 1 });
    } catch {
      keep.push({ ...item, tries: item.tries + 1 });
    }
  }
  writeJSON("local", KEYS.queue, keep);
  flushing = false;
}

if (typeof window !== "undefined") {
  const run = () => { void flushLeadQueue(); };
  if (document.readyState === "complete") setTimeout(run, 1500);
  else window.addEventListener("load", () => setTimeout(run, 1500), { once: true });
  window.addEventListener("online", run);
}
