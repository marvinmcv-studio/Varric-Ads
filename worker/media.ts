/**
 * Static assets don't answer HTTP Range requests, which iOS Safari requires to play <video>
 * and which every browser uses to start playback before the whole file arrives.
 * This serves /media/* from ASSETS with proper 206 partial responses and long-lived caching.
 */
import type { Env } from "./env";

const MEDIA_CACHE = "public, max-age=604800, stale-while-revalidate=86400";

function sliceStream(body: ReadableStream<Uint8Array>, start: number, length: number): ReadableStream<Uint8Array> {
  let skip = start, left = length;
  return body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, ctrl) {
      if (left <= 0) return;
      let c = chunk;
      if (skip > 0) { if (c.byteLength <= skip) { skip -= c.byteLength; return; } c = c.subarray(skip); skip = 0; }
      if (c.byteLength > left) c = c.subarray(0, left);
      left -= c.byteLength;
      ctrl.enqueue(c);
    },
  }));
}

export async function serveMedia(req: Request, env: Env): Promise<Response> {
  // Fetch the whole asset without the Range header (assets ignore it anyway).
  const plain = new Request(req.url, { method: req.method === "HEAD" ? "HEAD" : "GET", headers: { accept: req.headers.get("accept") ?? "*/*" } });
  let res = await env.ASSETS.fetch(plain);
  if (!res.ok) return res;
  let size = Number(res.headers.get("content-length") ?? NaN);
  if (!Number.isFinite(size) && req.headers.get("range") && res.body) {
    // No length advertised (e.g. compressed/chunked): buffer once so we can slice exactly.
    const buf = await res.arrayBuffer();
    size = buf.byteLength;
    const h = new Headers(res.headers); h.set("content-length", String(size)); h.delete("content-encoding");
    res = new Response(buf, { status: 200, headers: h });
  }
  const headers = new Headers(res.headers);
  headers.set("accept-ranges", "bytes");
  headers.set("cache-control", MEDIA_CACHE);

  const range = req.headers.get("range");
  const m = range && Number.isFinite(size) ? /^bytes=(\d*)-(\d*)$/.exec(range.trim()) : null;
  if (!m || (m[1] === "" && m[2] === "")) return new Response(res.body, { status: 200, headers });

  let start: number, end: number;
  if (m[1] === "") { const n = Number(m[2]); start = Math.max(0, size - n); end = size - 1; }  // suffix: last n bytes
  else { start = Number(m[1]); end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1); }
  if (start >= size || start > end) {
    res.body?.cancel();
    headers.set("content-range", `bytes */${size}`); headers.delete("content-length");
    return new Response(null, { status: 416, headers });
  }
  const len = end - start + 1;
  headers.set("content-range", `bytes ${start}-${end}/${size}`);
  headers.set("content-length", String(len));
  if (req.method === "HEAD" || !res.body) return new Response(null, { status: 206, headers });
  return new Response(sliceStream(res.body, start, len), { status: 206, headers });
}
