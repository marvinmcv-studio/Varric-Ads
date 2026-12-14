/**
 * Static assets don't answer HTTP Range requests, which iOS Safari requires to play <video>
 * and which every browser uses to start playback before the whole file arrives.
 * This serves /media/* from ASSETS with proper 206 partial responses and long-lived caching.
 *
 * Speed: the first request at an edge location stores the whole file in Cloudflare's edge cache
 * (caches.default). Every later request, including each Range request a player makes while it
 * buffers or loops, is answered from that cache, which slices ranges natively. Without it, each
 * Range request re-read the file from byte 0 and threw away everything before the range.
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

/** Cache key: the bare URL (no query, no Range) so every range of one file shares one entry. */
function cacheKey(req: Request): Request {
  const u = new URL(req.url); u.search = ""; u.hash = "";
  return new Request(u.toString(), { method: "GET" });
}

export async function serveMedia(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const range = req.headers.get("range");
  const cache = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
  const key = cacheKey(req);

  // 1. Edge cache hit: Cloudflare's cache answers Range itself with a 206.
  if (cache) {
    const hit = await cache.match(range ? new Request(key.url, { headers: { range } }) : key);
    if (hit) {
      if (req.method !== "HEAD") return hit;
      hit.body?.cancel();
      return new Response(null, { status: hit.status, headers: hit.headers });
    }
  }

  // 2. Miss: fetch the whole asset (assets ignore Range anyway).
  const plain = new Request(key.url, { method: "GET", headers: { accept: req.headers.get("accept") ?? "*/*" } });
  let res = await env.ASSETS.fetch(plain);
  if (!res.ok) return res;
  let size = Number(res.headers.get("content-length") ?? NaN);
  if (!Number.isFinite(size) && res.body) {
    // No length advertised (e.g. compressed/chunked): buffer once so we can slice exactly and cache it.
    const buf = await res.arrayBuffer();
    size = buf.byteLength;
    const h = new Headers(res.headers); h.set("content-length", String(size)); h.delete("content-encoding");
    res = new Response(buf, { status: 200, headers: h });
  }
  const headers = new Headers(res.headers);
  headers.set("accept-ranges", "bytes");
  headers.set("cache-control", MEDIA_CACHE);

  // Store the full file for the next request at this location, without delaying this one.
  let body = res.body;
  if (cache && body) {
    const [forCache, forClient] = body.tee();
    body = forClient;
    ctx.waitUntil(cache.put(key, new Response(forCache, { status: 200, headers })).catch(() => {}));
  }

  const m = range && Number.isFinite(size) ? /^bytes=(\d*)-(\d*)$/.exec(range.trim()) : null;
  if (req.method === "HEAD") { body?.cancel(); return new Response(null, { status: 200, headers }); }
  if (!m || (m[1] === "" && m[2] === "")) return new Response(body, { status: 200, headers });

  let start: number, end: number;
  if (m[1] === "") { const n = Number(m[2]); start = Math.max(0, size - n); end = size - 1; }  // suffix: last n bytes
  else { start = Number(m[1]); end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1); }
  if (start >= size || start > end) {
    body?.cancel();
    headers.set("content-range", `bytes */${size}`); headers.delete("content-length");
    return new Response(null, { status: 416, headers });
  }
  const len = end - start + 1;
  headers.set("content-range", `bytes ${start}-${end}/${size}`);
  headers.set("content-length", String(len));
  if (!body) return new Response(null, { status: 206, headers });
  return new Response(sliceStream(body, start, len), { status: 206, headers });
}
