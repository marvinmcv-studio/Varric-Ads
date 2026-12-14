/**
 * Hero particle morph: "$1" → "×3" → Varric V monogram, gold points with bloom + depth.
 * Lazy-loaded (this module statically imports three; import it with `await import()`).
 *
 * The host drives it through a tiny imperative handle:
 *   state.morph (0..2), state.dissolve (0..1) — written by the hero's ScrollTrigger timeline
 *   setPointer(ndcX, ndcY)                    — pointer in normalised device coords
 *   start()/stop()                            — RAF control (off-screen / tab hidden)
 *   renderOnce()                              — static frame
 * The V is drawn centred, `vHeightPx()` CSS pixels tall, so the hero's CSS V-mask can sit exactly on it.
 */
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, Color, PerspectiveCamera, Points, Scene,
  LinearSRGBColorSpace, ShaderMaterial, Vector2, Vector3, WebGLRenderer,
} from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { vertexShader, fragmentShader } from "./shaders";
import { glyphTargets, particleAttributes, vMarkTargets } from "./shapes";

export type MorphState = { morph: number; dissolve: number };

export type ParticleMorphOptions = {
  count: number;
  /** "side" keeps the glyphs right of the headline; "behind" places them high and dimmer (mobile);
   *  "center" follows `glyphBox` — a slot in the page layout the glyph should fill. */
  layout: () => "side" | "behind" | "center";
  /** For "center": the glyph's box in CSS px relative to the container (centre x/y, height). */
  glyphBox?: () => { x: number; y: number; h: number } | null;
  /** CSS-pixel height of the V monogram (centred in the canvas). */
  vHeightPx: () => number;
  state: MorphState;
  /** Lighter post-processing (mobile). */
  lite?: boolean;
};

export type ParticleMorphHandle = {
  start(): void;
  stop(): void;
  renderOnce(): void;
  resize(): void;
  setPointer(x: number, y: number, active: boolean): void;
  dispose(): void;
};

const FOV = 35;
const CAM_Z = 10;

export function createParticleMorph(container: HTMLElement, opts: ParticleMorphOptions): ParticleMorphHandle {
  const renderer = new WebGLRenderer({ antialias: false, alpha: false, powerPreference: "high-performance" });
  // three converts the clear colour to the output space even when clearing the composer's linear target,
  // and OutputPass encodes again — so pass ink pre-decoded twice (≈ #0a0908 on screen once the dust haze adds up).
  renderer.setClearColor(new Color().setRGB(0.00016, 0.00014, 0.00012, LinearSRGBColorSpace), 1);
  const dpr = Math.min(window.devicePixelRatio || 1, opts.lite ? 1.25 : 1.5);
  renderer.setPixelRatio(dpr);
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;";
  container.appendChild(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
  camera.position.set(0, 0, CAM_Z);

  const { count } = opts;
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(glyphTargets("$1", count, 11), 3));
  geometry.setAttribute("aB", new BufferAttribute(glyphTargets("×3", count, 23), 3));
  geometry.setAttribute("aC", new BufferAttribute(vMarkTargets(count, 37), 3));
  const attrs = particleAttributes(count, 53);
  geometry.setAttribute("aRand", new BufferAttribute(attrs.rnd, 4));
  geometry.setAttribute("aColor", new BufferAttribute(attrs.col, 3));
  geometry.setAttribute("aSize", new BufferAttribute(attrs.size, 1));

  const uniforms = {
    uTime: { value: 0 },
    uMorph: { value: 0 },
    uDissolve: { value: 0 },
    uPixelRatio: { value: dpr },
    uSize: { value: 34 },
    uOpacity: { value: 0.7 },
    uScaleAB: { value: 3 },
    uScaleC: { value: 3 },
    uOffsetAB: { value: new Vector3() },
    uOffsetC: { value: new Vector3() },
    uField: { value: new Vector2(6, 4) },
    uMouse: { value: new Vector2(99, 99) },
    uMouseRadius: { value: 1 },
    uMouseForce: { value: 0 },
  };
  const offAB = uniforms.uOffsetAB.value;
  const mouseW = uniforms.uMouse.value;

  const material = new ShaderMaterial({
    uniforms, vertexShader, fragmentShader,
    transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  // Post: subtle bloom tuned for gold (low threshold, small radius so the glyph edges stay crisp).
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(dpr);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new Vector2(256, 256), 0.6, 0.4, 0.22);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const BLOOM = opts.lite ? 0.5 : 0.62;

  let halfW = 1, halfH = 1, cssH = 1;
  let layout: "side" | "behind" | "center" = "side";

  function resize() {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    cssH = h;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    const bw = Math.round(w * (opts.lite ? 0.35 : 0.5)), bh = Math.round(h * (opts.lite ? 0.35 : 0.5));
    bloom.resolution.set(bw, bh);
    bloom.setSize(bw, bh);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    halfH = Math.tan((FOV * Math.PI) / 360) * CAM_Z;
    halfW = halfH * camera.aspect;
    uniforms.uField.value.set(halfW * 1.6, halfH * 1.6);
    layout = opts.layout();
    const box = layout === "center" ? opts.glyphBox?.() : null;
    if (box && box.h > 0) {
      const k = (2 * halfH) / cssH; // world units per CSS px at the focal plane
      uniforms.uScaleAB.value = box.h * k;
      offAB.set((box.x - w / 2) * k, (h / 2 - box.y) * k, 0);
      uniforms.uSize.value = opts.lite ? 38 : 36;
      uniforms.uOpacity.value = opts.lite ? 0.78 : 0.84;
    } else if (layout === "side") {
      const s = Math.min(halfH * 0.95, halfW * 0.5);
      uniforms.uScaleAB.value = s;
      offAB.set(halfW * 0.48, -halfH * 0.02, 0);
      uniforms.uSize.value = 36;
      uniforms.uOpacity.value = 0.8;
    } else {
      const s = Math.min(halfH * 0.62, halfW * 0.78);
      uniforms.uScaleAB.value = s;
      offAB.set(halfW * 0.1, halfH * 0.42, 0);
      uniforms.uSize.value = 40;
      uniforms.uOpacity.value = 0.62;
    }
    // V: centred, exactly vHeightPx tall at the focal plane (world units per CSS px = 2·halfH / cssH).
    uniforms.uScaleC.value = opts.vHeightPx() * ((2 * halfH) / cssH);
    uniforms.uMouseRadius.value = uniforms.uScaleAB.value * 0.38;
  }

  const ptr = { x: 0, y: 0, tx: 0, ty: 0, force: 0, tforce: 0 };
  function setPointer(x: number, y: number, active: boolean) {
    ptr.tx = x; ptr.ty = y; ptr.tforce = active ? 1 : 0;
  }

  let raf = 0;
  let last = performance.now();
  let running = false;

  function frame(now: number, dt: number) {
    uniforms.uTime.value = now / 1000;
    const k = 1 - Math.pow(0.001, dt);
    ptr.x += (ptr.tx - ptr.x) * k * 0.9;
    ptr.y += (ptr.ty - ptr.y) * k * 0.9;
    ptr.force += (ptr.tforce - ptr.force) * k * 0.5;
    const m = opts.state.morph;
    const vLock = Math.min(1, Math.max(0, m - 1.2) / 0.6); // as the V forms, parallax fades so the mask lines up
    mouseW.set(ptr.x * halfW, ptr.y * halfH);
    uniforms.uMouseForce.value = ptr.force * (layout === "behind" ? 0.6 : 1) * (1 - vLock);
    uniforms.uMorph.value = m;
    uniforms.uDissolve.value = opts.state.dissolve;
    camera.position.x = ptr.x * 0.35 * (1 - vLock);
    camera.position.y = ptr.y * 0.22 * (1 - vLock);
    camera.lookAt(0, 0, 0);
    bloom.strength = BLOOM + vLock * 0.25 + opts.state.dissolve * 0.3;
    composer.render(dt);
  }

  function loop(now: number) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame(now, dt);
    raf = requestAnimationFrame(loop);
  }

  resize();

  return {
    start() {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    },
    stop() { running = false; cancelAnimationFrame(raf); },
    renderOnce() { frame(4000, 0.016); },
    resize() { resize(); if (!running) frame(performance.now(), 0.016); },
    setPointer,
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      scene.remove(points);
      geometry.dispose();
      material.dispose();
      bloom.dispose();
      composer.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

export { waitForDisplayFont } from "./shapes";
