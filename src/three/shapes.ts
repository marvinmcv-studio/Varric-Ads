/**
 * Target point clouds for the hero particle morph.
 *  - glyphTargets: "$1" / "×3" sampled from Bebas Neue (the v2 display face) rendered on an offscreen canvas.
 *  - vMarkTargets: the Varric V monogram, stroked thick on a canvas from the brand path and sampled.
 * All clouds are normalised to height 1, centred on the origin. Pure DOM/Math — no three.js import.
 */
import { V_CENTER, V_HEIGHT, V_PATH } from "./vmark";

const DISPLAY_FONT = "Bebas Neue";

/** Wait (bounded) for the display face so the sampled glyph matches the page typography. */
export async function waitForDisplayFont(timeoutMs = 1500): Promise<void> {
  if (typeof document === "undefined" || !("fonts" in document)) return;
  const load = Promise.all([
    document.fonts.load(`400 200px "${DISPLAY_FONT}"`, "$1×3"),
    document.fonts.ready,
  ]).catch(() => undefined);
  await Promise.race([load, new Promise((r) => setTimeout(r, timeoutMs))]);
}

/** Deterministic PRNG so every load produces the same composition. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(rand: () => number) {
  const u = Math.max(1e-6, rand());
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Scan a canvas for filled pixels; returns pixel coords (x,y pairs). */
function scan(ctx: CanvasRenderingContext2D, W: number, H: number, step = 2): number[] {
  const data = ctx.getImageData(0, 0, W, H).data;
  const raw: number[] = [];
  for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (data[(y * W + x) * 4 + 3] > 140) raw.push(x, y);
  return raw;
}

/** Filled-pixel coordinates (normalised: height 1, centred on the bbox) for `text`. */
function sampleGlyphPixels(text: string): { pts: Float32Array; aspect: number } {
  const H = 400, W = 800;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  let size = 380;
  const font = (s: number) => `400 ${s}px "${DISPLAY_FONT}", "Oswald", "Arial Narrow", sans-serif`;
  ctx.font = font(size);
  const w = ctx.measureText(text).width;
  if (w > W * 0.86) { size = Math.floor((size * W * 0.86) / w); ctx.font = font(size); }
  ctx.fillStyle = "#fff"; ctx.strokeStyle = "#fff";
  ctx.lineWidth = size * 0.035; ctx.lineJoin = "miter";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, W / 2, H / 2);
  ctx.strokeText(text, W / 2, H / 2); // Bebas is a light face — thicken so the particle glyph reads
  const raw = scan(ctx, W, H);
  let minX = W, maxX = 0, minY = H, maxY = 0;
  for (let i = 0; i < raw.length; i += 2) {
    const x = raw[i], y = raw[i + 1];
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  const gh = Math.max(1, maxY - minY);
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const pts = new Float32Array(raw.length);
  for (let i = 0; i < raw.length; i += 2) {
    pts[i] = (raw[i] - cx) / gh;
    pts[i + 1] = -(raw[i + 1] - cy) / gh;
  }
  return { pts, aspect: (maxX - minX) / gh };
}

/**
 * Fill `count*3` floats with points on the glyph; `dustRatio` of them float in a loose halo.
 * Depth jitter gives the glyph volume when the camera parallaxes.
 */
export function glyphTargets(text: string, count: number, seed: number, dustRatio = 0.1): Float32Array {
  const rand = mulberry32(seed);
  const { pts, aspect } = sampleGlyphPixels(text);
  const n = pts.length / 2;
  const out = new Float32Array(count * 3);
  const px = 2 / 400;
  for (let i = 0; i < count; i++) {
    const o = i * 3;
    if (n === 0 || rand() < dustRatio) {
      const r = 0.55 + Math.pow(rand(), 1.8) * 1.2;
      const a = rand() * Math.PI * 2;
      out[o] = Math.cos(a) * r * Math.max(aspect, 1) * 0.8;
      out[o + 1] = Math.sin(a) * r * 0.75;
      out[o + 2] = gauss(rand) * 0.5;
      continue;
    }
    const k = Math.floor(rand() * n) * 2;
    out[o] = pts[k] + (rand() - 0.5) * px * 1.6;
    out[o + 1] = pts[k + 1] + (rand() - 0.5) * px * 1.6;
    out[o + 2] = gauss(rand) * 0.04;
  }
  return out;
}

/**
 * The V monogram: brand path stroked thick, sampled, normalised with the SAME centre/height as
 * three/vmark.ts (V_CENTER, V_HEIGHT) so the hero's CSS mask can sit exactly on top of it.
 * ~8% of points stay as sparse dust around the mark so the field never looks "printed".
 */
export function vMarkTargets(count: number, seed: number, strokeUnits = 5.2): Float32Array {
  const rand = mulberry32(seed);
  const S = 6; // px per path unit
  const W = 100 * S, H = 88 * S;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.scale(S, S);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = strokeUnits;
  ctx.lineJoin = "miter"; ctx.miterLimit = 10;
  ctx.stroke(new Path2D(V_PATH));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const raw = scan(ctx, W, H);
  const n = raw.length / 2;
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const o = i * 3;
    if (n === 0 || rand() < 0.08) {
      const r = 0.5 + Math.pow(rand(), 1.5) * 1.4;
      const a = rand() * Math.PI * 2;
      out[o] = Math.cos(a) * r * 0.9;
      out[o + 1] = Math.sin(a) * r * 0.7;
      out[o + 2] = gauss(rand) * 0.6;
      continue;
    }
    const k = Math.floor(rand() * n) * 2;
    const ux = (raw[k] + rand() * 2) / S, uy = (raw[k + 1] + rand() * 2) / S;
    out[o] = (ux - V_CENTER.x) / V_HEIGHT;
    out[o + 1] = -(uy - V_CENTER.y) / V_HEIGHT;
    out[o + 2] = gauss(rand) * 0.025;
  }
  return out;
}

/** sRGB hex → linear 0..1 (the composer works in linear space; OutputPass converts back). */
const lin = (hex: number) => [16, 8, 0].map((s) => Math.pow(((hex >> s) & 255) / 255, 2.2));

/**
 * Per-particle randoms (x: stagger, y/z: swirl, w: size/twinkle) and a gold → bone palette:
 * mostly brand gold, warm highlights, a few deep bronze embers and rare bone sparks.
 */
export function particleAttributes(count: number, seed: number) {
  const rand = mulberry32(seed);
  const rnd = new Float32Array(count * 4);
  const col = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const lo = lin(0x7d6826), gold = lin(0xc1a341), hi = lin(0xe6cd7a), bone = lin(0xf4efe4);
  const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
  for (let i = 0; i < count; i++) {
    rnd[i * 4] = rand(); rnd[i * 4 + 1] = rand(); rnd[i * 4 + 2] = rand(); rnd[i * 4 + 3] = rand();
    const r = rand();
    let c: number[]; let s: number;
    if (r < 0.03) { c = bone; s = 1.5 + rand() * 0.9; }
    else if (r < 0.2) { c = mix(lo, gold, rand()); s = 0.5 + rand() * 0.5; }
    else { c = mix(gold, hi, Math.pow(rand(), 1.4)); s = 0.6 + Math.pow(rand(), 2.2) * 0.9; }
    col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
    size[i] = s;
  }
  return { rnd, col, size };
}
