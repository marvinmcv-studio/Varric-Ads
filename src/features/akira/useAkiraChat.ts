import { useCallback, useEffect, useRef, useState } from "react";
import type { AkiraAction, AkiraMessage } from "../lead-funnel/types";
import { createSseParser } from "./akira.protocol";
import { track } from "../../lib/analytics";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  actions?: AkiraAction[];
  streaming?: boolean;
  local?: boolean; // greeting / client-side notices — never sent to the model
}

const STORE_KEY = "akira:v1";
const LIMITS = { messages: 20, perMessage: 1500, total: 12_000 };

export const GREETING =
  "Hola, soy **Akira** 👋 Atiendo por el equipo de Varric, 24/7. ¿Querés saber si tu publicidad cumple la Regla 1‑3, o tenés otra consulta?";

const NETWORK_FALLBACK =
  "No pude conectarme recién. Podés calcular gratis cuánto está perdiendo tu publicidad, o escribirle al equipo por Instagram: @varric.ads.";
const RATE_LIMITED = "Vas muy rápido 🙂 Dame un minuto y seguimos. Mientras tanto, podés probar la calculadora gratis.";

const uid = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

interface Stored { sessionId: string; messages: ChatMessage[] }

function load(): Stored {
  try {
    const raw = sessionStorage.getItem(STORE_KEY);
    if (raw) {
      const s = JSON.parse(raw) as Stored;
      if (s && typeof s.sessionId === "string" && Array.isArray(s.messages)) {
        return { sessionId: s.sessionId, messages: s.messages.map((m) => ({ ...m, streaming: false })) };
      }
    }
  } catch { /* private mode / corrupted */ }
  return { sessionId: uid(), messages: [{ id: "greet", role: "assistant", content: GREETING, local: true }] };
}

/** Trims the history to the server's limits (oldest first), always ending with the latest user turn. */
function toPayload(messages: ChatMessage[]): AkiraMessage[] {
  const out: AkiraMessage[] = [];
  let total = 0;
  for (let i = messages.length - 1; i >= 0 && out.length < LIMITS.messages; i--) {
    const m = messages[i];
    if (m.local || !m.content.trim()) continue;
    const content = m.content.trim().slice(0, LIMITS.perMessage);
    if (total + content.length > LIMITS.total) break;
    total += content.length;
    out.unshift({ role: m.role, content });
  }
  while (out.length && out[0].role !== "user") out.shift();
  return out;
}

export function useAkiraChat(opts: { onAction: (a: AkiraAction, messageId: string) => void; onReplyDone?: (m: ChatMessage) => void }) {
  const [state, setState] = useState<Stored>(() => (typeof window === "undefined" ? { sessionId: "ssr", messages: [] } : load()));
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const optsRef = useRef(opts);
  optsRef.current = opts;
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
  }, [state]);

  const patch = useCallback((id: string, fn: (m: ChatMessage) => ChatMessage) => {
    setState((s) => ({ ...s, messages: s.messages.map((m) => (m.id === id ? fn(m) : m)) }));
  }, []);

  const send = useCallback(async (text: string) => {
    const content = text.trim().slice(0, LIMITS.perMessage);
    if (!content || abortRef.current) return;
    const userMsg: ChatMessage = { id: uid(), role: "user", content };
    const botId = uid();
    const history = [...stateRef.current.messages, userMsg];
    setState((s) => ({ ...s, messages: [...s.messages, userMsg, { id: botId, role: "assistant", content: "", streaming: true }] }));
    setBusy(true);
    track("akira_message", { turn: history.filter((m) => m.role === "user").length });

    const ac = new AbortController();
    abortRef.current = ac;
    const timeout = window.setTimeout(() => ac.abort(), 60_000);
    let gotText = false;
    let acc = "";
    const accActions: AkiraAction[] = [];
    const appendText = (t: string) => { gotText = true; acc += t; patch(botId, (m) => ({ ...m, content: m.content + t })); };
    const addAction = (a: AkiraAction) => { accActions.push(a); patch(botId, (m) => ({ ...m, actions: [...(m.actions ?? []), a] })); };

    try {
      const res = await fetch("/api/akira", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: toPayload(history), sessionId: stateRef.current.sessionId, page: location.pathname }),
        signal: ac.signal,
      });
      if (res.status === 429) { appendText(RATE_LIMITED); return; }
      if (!res.ok || !res.body) throw new Error(`http_${res.status}`);
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      const sse = createSseParser();
      const handle = (payload: string): boolean => {
        if (payload === "[DONE]") return true;
        try {
          const ev = JSON.parse(payload) as { delta?: unknown; action?: AkiraAction };
          if (typeof ev.delta === "string" && ev.delta) appendText(ev.delta);
          if (ev.action && typeof ev.action === "object" && "type" in ev.action) {
            addAction(ev.action);
            optsRef.current.onAction(ev.action, botId);
          }
        } catch { /* skip malformed line */ }
        return false;
      };
      outer: for (;;) {
        const { value, done } = await reader.read();
        const payloads = done ? sse.flush() : sse.push(dec.decode(value, { stream: true }));
        for (const p of payloads) if (handle(p)) break outer;
        if (done) break;
      }
      reader.cancel().catch(() => {});
      if (!gotText) throw new Error("empty");
    } catch (err) {
      if (!gotText) {
        appendText(NETWORK_FALLBACK);
        addAction({ type: "book_call" });
      }
      if (import.meta.env.DEV) console.warn("[akira]", err);
    } finally {
      clearTimeout(timeout);
      abortRef.current = null;
      setBusy(false);
      patch(botId, (m) => ({ ...m, content: m.content.trim(), streaming: false }));
      optsRef.current.onReplyDone?.({ id: botId, role: "assistant", content: acc.trim(), actions: accActions });
    }
  }, [patch]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setState({ sessionId: uid(), messages: [{ id: "greet", role: "assistant", content: GREETING, local: true }] });
  }, []);

  useEffect(() => () => abortRef.current?.abort(), []);

  return { messages: state.messages, busy, send, reset };
}
