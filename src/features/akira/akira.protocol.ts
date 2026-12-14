/**
 * Akira streaming protocol helpers — pure, dependency-free, shared by the Worker (worker/routes/akira.ts)
 * and the browser widget. Keep this file free of runtime imports so it can be unit-tested with plain Node.
 *
 *  - createSseParser: turns arbitrary text chunks into complete `data:` payloads (handles split lines).
 *  - extractToken:    normalises one Workers AI stream payload ({response} or OpenAI-like choices[0].delta.content).
 *  - createTagFilter: strips `[[ACTION:x]]` / `[[LEAD:{...}]]` control tags from a token stream, even when a
 *                     tag is split across many chunks, and reports them as structured events.
 */

/** Splits a text stream into SSE `data:` payloads. Ignores comments, `event:`/`id:` lines and blank lines. */
export function createSseParser() {
  let buf = "";
  const take = (final: boolean): string[] => {
    const out: string[] = [];
    let nl: number;
    while ((nl = buf.indexOf("\n")) !== -1) {
      const line = buf.slice(0, nl).replace(/\r$/, "");
      buf = buf.slice(nl + 1);
      if (line.startsWith("data:")) out.push(line.slice(5).trimStart());
    }
    if (final && buf.startsWith("data:")) { out.push(buf.slice(5).trim()); buf = ""; }
    return out;
  };
  return {
    push(chunk: string): string[] { buf += chunk; return take(false); },
    flush(): string[] { return take(true); },
  };
}

/** Returns the text token from one Workers AI stream payload; `null` for [DONE]; "" when there is no text. */
export function extractToken(payload: string): string | null {
  const p = payload.trim();
  if (!p) return "";
  if (p === "[DONE]") return null;
  try {
    const obj = JSON.parse(p) as {
      response?: unknown;
      choices?: { delta?: { content?: unknown }; text?: unknown; message?: { content?: unknown } }[];
    };
    if (typeof obj.response === "string") return obj.response;
    const c = obj.choices?.[0];
    if (c) {
      if (typeof c.delta?.content === "string") return c.delta.content;
      if (typeof c.text === "string") return c.text;
      if (typeof c.message?.content === "string") return c.message.content;
    }
    return "";
  } catch {
    return "";
  }
}

export type TagEvent =
  | { type: "text"; text: string }
  | { type: "action"; name: string }
  | { type: "lead"; raw: string };

const OPEN = "[[";
const CLOSE = "]]";
/** A tag that never closes within this many chars is treated as plain text so we never swallow a reply. */
const MAX_TAG = 800;

function parseTag(inner: string): TagEvent | null {
  const m = /^\s*([A-Za-z_]+)\s*:\s*([\s\S]*?)\s*$/.exec(inner);
  if (!m) return null;
  const kind = m[1].toUpperCase();
  if (kind === "ACTION") return { type: "action", name: m[2].toLowerCase().replace(/[^a-z_]/g, "") };
  if (kind === "LEAD") return { type: "lead", raw: m[2] };
  return null;
}

/**
 * Stateful filter: push() raw model text, get back visible text + control events in order.
 * Unknown `[[...]]` blocks are dropped (they are never meant for the visitor).
 */
export function createTagFilter() {
  let pending = "";

  function drain(final: boolean): TagEvent[] {
    const out: TagEvent[] = [];
    const emitText = (t: string) => { if (t) out.push({ type: "text", text: t }); };
    for (;;) {
      const start = pending.indexOf(OPEN);
      if (start === -1) {
        // Hold back a trailing "[" — it might be the first half of "[[".
        if (!final && pending.endsWith("[")) {
          emitText(pending.slice(0, -1));
          pending = "[";
        } else {
          emitText(pending);
          pending = "";
        }
        return out;
      }
      emitText(pending.slice(0, start));
      pending = pending.slice(start);
      const end = pending.indexOf(CLOSE, OPEN.length);
      if (end === -1) {
        if (final) {
          // Unclosed control tag at the end of the stream: drop it if it looks like ours, else show it.
          if (!/^\[\[\s*(ACTION|LEAD)/i.test(pending)) emitText(pending);
          pending = "";
          return out;
        }
        if (pending.length > MAX_TAG) { emitText(pending.slice(0, OPEN.length)); pending = pending.slice(OPEN.length); continue; }
        return out; // wait for more chunks
      }
      const inner = pending.slice(OPEN.length, end);
      pending = pending.slice(end + CLOSE.length);
      const ev = parseTag(inner);
      if (ev) out.push(ev);
    }
  }

  return {
    push(chunk: string): TagEvent[] { pending += chunk; return drain(false); },
    flush(): TagEvent[] { return drain(true); },
  };
}

/** Removes any control tags from a complete string (used to clean stored transcripts). */
export function stripTags(text: string): string {
  const f = createTagFilter();
  return [...f.push(text), ...f.flush()]
    .map((e) => (e.type === "text" ? e.text : ""))
    .join("")
    .replace(/[ \t]+\n/g, "\n")
    .trim();
}
