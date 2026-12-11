/**
 * Funnel client-side persistence helpers (sessionStorage for the in-progress calculator,
 * localStorage for the "lead captured" flag and the API retry queue). All access is try/catch
 * guarded — private mode / blocked storage must never break the funnel.
 */
import type { CalculatorInputs, CalculatorResult, Qualification } from "./types";

export const KEYS = {
  state: "varric:calc:v1",          // sessionStorage — in-progress calculator state
  captured: "varric:lead-captured", // localStorage — a lead was submitted (hide sticky / exit intent)
  exitShown: "varric:exit-shown",   // sessionStorage — exit intent shown once per session
  queue: "varric:lead-queue",       // localStorage — failed submissions waiting for retry
} as const;

/** Window event fired once a lead is captured (internal to the funnel). */
export const LEAD_CAPTURED_EVENT = "varric:lead-captured";

export interface ContactState {
  name: string;
  whatsapp: string;
  email: string;
  business: string;
  country: "BO" | "PY" | "other";
  website: string; // honeypot
}

export interface FunnelState {
  step: 0 | 1 | 2 | 3;
  started?: boolean; // calculator_started already tracked this session
  inputs: CalculatorInputs;
  answered: Record<string, boolean>; // which leak questions have been answered (true/false lives in inputs.leaks)
  qualification: Partial<Qualification>;
  contact: ContactState;
  submitted?: { id?: string; qualified: boolean; result: CalculatorResult; pending?: boolean };
}

export function readJSON<T>(store: "session" | "local", key: string): T | null {
  try {
    const raw = (store === "session" ? sessionStorage : localStorage).getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
export function writeJSON(store: "session" | "local", key: string, value: unknown) {
  try {
    (store === "session" ? sessionStorage : localStorage).setItem(key, JSON.stringify(value));
  } catch { /* ignore quota / privacy mode */ }
}

export function isLeadCaptured(): boolean {
  return readJSON<boolean>("local", KEYS.captured) === true;
}
export function markLeadCaptured() {
  writeJSON("local", KEYS.captured, true);
  window.dispatchEvent(new CustomEvent(LEAD_CAPTURED_EVENT));
}

/** utm_* + common click ids from the current URL. */
export function readUtm(search = typeof location !== "undefined" ? location.search : ""): Record<string, string> {
  const out: Record<string, string> = {};
  const p = new URLSearchParams(search);
  p.forEach((v, k) => {
    if (/^utm_[a-z_]+$/i.test(k) || k === "fbclid" || k === "ttclid" || k === "gclid") out[k.slice(0, 40)] = v.slice(0, 200);
  });
  return out;
}
