import { Fragment, createContext, useContext, type ReactNode } from "react";
import { stripTags } from "./akira.protocol";
import { Link } from "../../router/Router";

/** Called after a same-site link in a reply is clicked (the widget closes the mobile sheet). */
export const AkiraNavContext = createContext<(() => void) | null>(null);

function InternalLink({ to, children }: { to: string; children: ReactNode }) {
  const after = useContext(AkiraNavContext);
  return <Link to={to} onClick={() => after?.()}>{children}</Link>;
}

/**
 * Safe "markdown-lite" for model output: **bold**, [text](url), bare URLs, @varric.ads and line breaks.
 * Builds React nodes only — never injects HTML. Links are restricted to http(s) and same-site paths;
 * same-site paths ("/casos/lions") use the client router.
 */
const TOKEN = /(\*\*[^*\n]+\*\*)|(\[[^\]\n]{1,120}\]\((?:https?:\/\/|\/)[^\s)]{0,300}\))|(https?:\/\/[^\s<>()]+[^\s<>().,;:!?¿¡"'])|(@varric\.ads\b)/g;

function safeHref(href: string): string | null {
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  try {
    const u = new URL(href);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch { return null; }
}

function link(href: string, label: string, key: string): ReactNode {
  const safe = safeHref(href);
  if (!safe) return label;
  if (safe.startsWith("/")) return <InternalLink key={key} to={safe}>{label}</InternalLink>;
  return <a key={key} href={safe} target="_blank" rel="noopener noreferrer">{label}</a>;
}

function inline(line: string, lk: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of line.matchAll(TOKEN)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push(line.slice(last, idx));
    const key = `${lk}-${i++}`;
    if (m[1]) out.push(<strong key={key}>{m[1].slice(2, -2)}</strong>);
    else if (m[2]) {
      const mm = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(m[2]);
      out.push(mm ? link(mm[2], mm[1], key) : m[2]);
    } else if (m[3]) out.push(link(m[3], m[3].replace(/^https?:\/\/(www\.)?/, ""), key));
    else if (m[4]) out.push(link("https://www.instagram.com/varric.ads/", m[4], key));
    last = idx + m[0].length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

export default function MarkdownLite({ text }: { text: string }) {
  const lines = stripTags(text).split("\n");
  return (
    <>
      {lines.map((l, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {inline(l.replace(/^\s*[-*]\s+/, "• "), String(i))}
        </Fragment>
      ))}
    </>
  );
}

/** Plain text for speech synthesis. */
export function toSpeech(text: string): string {
  return stripTags(text)
    .replace(/\*\*/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/1‑3/g, "uno a tres")
    .trim();
}
