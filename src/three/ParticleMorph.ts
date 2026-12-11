/**
 * Hero particle morph: "$1" → "×3" → spiral galaxy, gold additive points.
 * Lazy-loaded (this module statically imports three; import it with `await import()`).
 *
 * The host drives it through a tiny imperative handle:
 *   state.morph (0..2), state.dissolve (0..1) — written by the hero's ScrollTrigger timeline
 *   setPointer(ndcX, ndcY)                    — pointer in normalised device coords
 *   start()/stop()                            — RAF control (off-screen / tab hidden)
 *   renderOnce()                              — static frame for prefers-reduced-motion
 */
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, PerspectiveCamera, Points, Scene,
  ShaderMaterial, Vector2, Vector3, WebGLRenderer,
} from "three";
import { vertexShader, fragmentShader } from "./shaders";
import { galaxyTargets, glyphTargets, particleAttributes } from "./shapes";

export type MorphState = { morph: number; dissolve: number };

export type ParticleMorphOptions = {
  count: number;
  /** Layout: "side" keeps the glyph right of the headline; "behind" centres it high and dims it. */
  layout: () => "side" | "behind";
  state: MorphState;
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
  const renderer = new WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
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
  geometry.setAttribute("aC", new BufferAttribute(galaxyTargets(count, 37), 3));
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
    uScaleC: { value: 5 },
    uOffsetAB: { value: new Vector3() },
    uOffsetC: { value: new Vector3() },
    uMouse: { value: new Vector2(99, 99) },
    uMouseRadius: { value: 1 },
    uMouseForce: { value: 0 },
  };
  const offAB = uniforms.uOffsetAB.value;
  const offC = uniforms.uOffsetC.value;
  const mouseW = uniforms.uMouse.value;

  const material = new ShaderMaterial({
    uniforms, vertexShader, fragmentShader,
    transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  let halfW = 1, halfH = 1;
  let layout: "side" | "behind" = "side";

  function resize() {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    halfH = Math.tan((FOV * Math.PI) / 360) * CAM_Z;
    halfW = halfH * camera.aspect;
    layout = opts.layout();
    if (layout === "side") {
      const s = Math.min(halfH * 0.95, halfW * 0.5);
      uniforms.uScaleAB.value = s;
      offAB.set(halfW * 0.5, -halfH * 0.02, 0);
      uniforms.uScaleC.value = Math.max(halfW, halfH) * 0.72;
      offC.set(halfW * 0.08, -halfH * 0.04, 0);
      uniforms.uSize.value = 38;
      uniforms.uOpacity.value = 0.78;
    } else {
      const s = Math.min(halfH * 0.78, halfW * 0.8);
      uniforms.uScaleAB.value = s;
      offAB.set(halfW * 0.14, halfH * 0.32, 0);
      uniforms.uScaleC.value = Math.max(halfW, halfH) * 0.95;
      offC.set(0, halfH * 0.12, 0);
      uniforms.uSize.value = 46;
      uniforms.uOpacity.value = 0.46;
    }
    uniforms.uMouseRadius.value = uniforms.uScaleAB.value * 0.38;
  }

  // Pointer: eased in the render loop.
  const ptr = { x: 0, y: 0, tx: 0, ty: 0, force: 0, tforce: 0 };
  function setPointer(x: number, y: number, active: boolean) {
    ptr.tx = x; ptr.ty = y; ptr.tforce = active ? 1 : 0;
  }

  let raf = 0;
  let last = performance.now();
  let running = false;

  function frame(now: number, dt: number) {
    uniforms.uTime.value = now / 1000;
    const k = 1 - Math.pow(0.001, dt); // frame-rate independent easing
    ptr.x += (ptr.tx - ptr.x) * k * 0.9;
    ptr.y += (ptr.ty - ptr.y) * k * 0.9;
    ptr.force += (ptr.tforce - ptr.force) * k * 0.5;
    mouseW.set(ptr.x * halfW, ptr.y * halfH);
    uniforms.uMouseForce.value = ptr.force * (layout === "side" ? 1 : 0.6);
    uniforms.uMorph.value = opts.state.morph;
    uniforms.uDissolve.value = opts.state.dissolve;
    // Gentle camera parallax.
    camera.position.x = ptr.x * 0.35;
    camera.position.y = ptr.y * 0.22;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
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
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    renderOnce() { frame(4000, 0); },
    resize() { resize(); if (!running) frame(performance.now(), 0); },
    setPointer,
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      scene.remove(points);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}


export { waitForDisplayFont } from "./shapes";
