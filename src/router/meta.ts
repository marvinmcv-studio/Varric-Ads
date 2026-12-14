/** Per-path page meta, shared by the worker (server-rendered <head>) and the client router (document.title). */
import { routes } from "./routes";
import { cases } from "../content/cases";

export interface PageMeta { title: string; description: string; image: string; found: boolean; noindex?: boolean }

export const plain = (t: string) => t.replace(/\*/g, "");
export const DEFAULT_IMAGE = "/media/og.jpg";

export function metaFor(path: string): PageMeta {
  const p = path.length > 1 ? path.replace(/\/+$/, "") : path;
  const r = routes.find((x) => x.path === p);
  if (r) return { title: r.title, description: r.description, image: DEFAULT_IMAGE, found: true };
  if (p === "/admin") return { title: "Leads — Varric Ads", description: "Panel privado.", image: DEFAULT_IMAGE, found: true, noindex: true };
  const m = /^\/casos\/([a-z0-9-]+)$/.exec(p);
  const c = m && cases.find((x) => x.slug === m[1]);
  if (c) {
    const poster = c.media.wide?.poster ?? c.media.reel?.poster ?? DEFAULT_IMAGE;
    return { title: `${c.client} — Caso — Varric Ads`, description: `${plain(c.headline)} ${c.summary}`, image: poster, found: true };
  }
  return { title: "Página no encontrada — Varric Ads", description: "Esta página no existe. Volvé al inicio o mirá nuestros casos reales.", image: DEFAULT_IMAGE, found: false };
}

