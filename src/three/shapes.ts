/**
 * Target point clouds for the hero particle morph.
 * Glyph shapes are sampled from text rendered on an offscreen 2D canvas (Montserrat 900),
 * normalised so the glyph is 1 world unit tall and centred on the origin.
 * Pure DOM/Math — no three.js import, so it can be unit-tested or reused.
 */

const DISPLAY_FONT = "Montserrat";

/** Wait (bounded) for the display face so the sampled glyph matches the page typography. */
export async function waitForDisplayFont(timeoutMs = 1500): Promise<void> {
  if (typeof document === "undefined" || !("fonts" in document)) return;
  const load = Promise.all([
    document.fonts.load(`900 200px "${DISPLAY_FONT}"`, "$1×3"),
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

/** Returns filled-pixel coordinates (normalised: height 1, centred) for `text`. */
function sampleGlyphPixels(text: string): { pts: Float32Array; aspect: number } {
  const H = 360;
  const W = 900;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  let size = 320;
  const font = (s: number) => `900 ${s}px "${DISPLAY_FONT}", "Arial Black", sans-serif`;
  ctx.font = font(size);
  const w = ctx.measureText(text).width;
  if (w > W * 0.92) { size = Math.floor((size * W * 0.92) / w); ctx.font = font(size); }
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, W / 2, H / 2);

  const data = ctx.getImageData(0, 0, W, H).data;
  let minX = W, maxX = 0, minY = H, maxY = 0;
  const raw: number[] = [];
  const step = 2;
  for (let y = 0; y < H; y += step) {
    for (let x = 0; x < W; x += step) {
      if (data[(y * W + x) * 4 + 3] > 140) {
        raw.push(x, y);
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
  }
  const gh = Math.max(1, maxY - minY);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const pts = new Float32Array(raw.length);
  for (let i = 0; i < raw.length; i += 2) {
    pts[i] = (raw[i] - cx) / gh;
    pts[i + 1] = -(raw[i + 1] - cy) / gh;
  }
  return { pts, aspect: (maxX - minX) / gh };
}

/**
 * Fill `out` (count*3) with points on the glyph; `dustRatio` of them float in a loose halo.
 * Depth jitter gives the glyph volume when the camera parallaxes.
 */
export function glyphTargets(text: string, count: number, seed: number, dustRatio = 0.12): Float32Array {
  const rand = mulberry32(seed);
  const { pts, aspect } = sampleGlyphPixels(text);
  const n = pts.length / 2;
  const out = new Float32Array(count * 3);
  const px = 2 / 360; // one sample step in normalised units
  for (let i = 0; i < count; i++) {
    const o = i * 3;
    if (n === 0 || rand() < dustRatio) {
      // Halo dust: ellipsoid around the glyph, denser near it.
      const r = 0.55 + Math.pow(rand(), 1.8) * 1.1;
      const a = rand() * Math.PI * 2;
      out[o] = Math.cos(a) * r * Math.max(aspect, 1) * 0.75;
      out[o + 1] = Math.sin(a) * r * 0.75;
      out[o + 2] = gauss(rand) * 0.35;
      continue;
    }
    const k = Math.floor(rand() * n) * 2;
    out[o] = pts[k] + (rand() - 0.5) * px * 1.6;
    out[o + 1] = pts[k + 1] + (rand() - 0.5) * px * 1.6;
    out[o + 2] = gauss(rand) * 0.045;
  }
  return out;
}

/**
 * Spiral galaxy in a flat disk (xz-plane, radius ~1) + a sparse star field.
 * Rotation and tilt are applied in the vertex shader so the disk can turn over time.
 */
export function galaxyTargets(count: number, seed: number): Float32Array {
  const rand = mulberry32(seed);
  const out = new Float32Array(count * 3);
  const arms = 3;
  for (let i = 0; i < count; i++) {
    const o = i * 3;
    if (rand() < 0.1) {
      // Far stars filling the whole frame.
      out[o] = (rand() - 0.5) * 4.2;
      out[o + 1] = (rand() - 0.5) * 2.4;
      out[o + 2] = (rand() - 0.5) * 3.0;
      continue;
    }
    if (rand() < 0.1) {
      // Bright bulge.
      const br = Math.abs(gauss(rand)) * 0.12;
      const ba = rand() * Math.PI * 2;
      out[o] = Math.cos(ba) * br;
      out[o + 1] = gauss(rand) * 0.05;
      out[o + 2] = Math.sin(ba) * br;
      continue;
    }
    const r = 0.06 + Math.pow(rand(), 1.15) * 0.94;
    const arm = Math.floor(rand() * arms);
    const spin = r * 4.2;
    const spread = 0.32 * (0.25 + r);
    const ang = (arm / arms) * Math.PI * 2 + spin + gauss(rand) * spread * 0.55;
    const rr = r + gauss(rand) * 0.04;
    out[o] = Math.cos(ang) * rr + gauss(rand) * 0.02;
    out[o + 1] = gauss(rand) * 0.045 * (1.1 - r);
    out[o + 2] = Math.sin(ang) * rr + gauss(rand) * 0.02;
  }
  return out;
}

/** Per-particle randoms (x: stagger, y/z: swirl, w: size/twinkle) and gold→highlight→bone colours. */
export function particleAttributes(count: number, seed: number) {
  const rand = mulberry32(seed);
  const rnd = new Float32Array(count * 4);
  const col = new Float32Array(count * 3);
  const size = new Float32Array(count);
  // Token colours (linear-ish sRGB 0..1): gold #C1A341, gold-hi #E6CD7A, bone #F4EFE4
  const gold = [0xc1 / 255, 0xa3 / 255, 0x41 / 255];
  const hi = [0xe6 / 255, 0xcd / 255, 0x7a / 255];
  const bone = [0xf4 / 255, 0xef / 255, 0xe4 / 255];
  for (let i = 0; i < count; i++) {
    rnd[i * 4] = rand(); rnd[i * 4 + 1] = rand(); rnd[i * 4 + 2] = rand(); rnd[i * 4 + 3] = rand();
    const spark = rand() < 0.025;
    const t = Math.pow(rand(), 1.6);
    const c = spark ? bone : [gold[0] + (hi[0] - gold[0]) * t, gold[1] + (hi[1] - gold[1]) * t, gold[2] + (hi[2] - gold[2]) * t];
    col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
    size[i] = spark ? 1.7 + rand() * 0.9 : 0.6 + Math.pow(rand(), 2.2) * 0.9;
  }
  return { rnd, col, size };
}
