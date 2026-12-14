/**
 * Akira's showcase orb — Three.js icosahedron with simplex-noise vertex displacement, gold fresnel rim and a
 * subtle iridescent shift kept inside the gold/bone palette. Loaded lazily via `await import("three")`.
 * Shader colours mirror the design tokens (gold #c1a341, gold-hi #e6cd7a, gold-lo #7d6826, bone #f4efe4, ink #0a0908).
 */
import type * as THREE_NS from "three";

export interface OrbHandle {
  /** 0..1 "speaking" amplitude; eased internally. */
  setAmp(v: number): void;
  /** Pointer in -1..1 NDC space relative to the canvas. */
  setPointer(x: number, y: number): void;
  start(): void;
  stop(): void;
  renderOnce(): void;
  dispose(): void;
}

const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const VERT = /* glsl */ `
uniform float uTime; uniform float uAmp; uniform vec2 uPointer;
varying vec3 vNormal; varying vec3 vView; varying float vDisp; varying vec3 vPos;
${NOISE}
float field(vec3 p){
  float slow = snoise(p*0.9 + vec3(0.0, uTime*0.18, uTime*0.1));
  float fast = snoise(p*2.4 + vec3(uTime*0.8, 0.0, -uTime*0.5));
  return slow*(0.075 + uAmp*0.07) + fast*(0.006 + uAmp*0.045);
}
void main(){
  vec3 p = position;
  // pointer "attention": the surface leans toward the cursor
  vec3 dir = normalize(vec3(uPointer*0.9, 1.0));
  float lean = pow(max(dot(normalize(p), dir), 0.0), 3.0) * 0.08;
  float d = field(p) + lean;
  vec3 displaced = p + normal * d;
  // approximate the displaced normal with neighbour samples
  vec3 t = normalize(cross(normal, vec3(0.0,1.0,0.0)) + 1e-4);
  vec3 b = normalize(cross(normal, t));
  float e = 0.02;
  vec3 pt = p + t*e; vec3 pb = p + b*e;
  vec3 dt = pt + normalize(pt) * (field(pt) + lean);
  vec3 db = pb + normalize(pb) * (field(pb) + lean);
  vec3 n = normalize(cross(dt - displaced, db - displaced));
  if (dot(n, normal) < 0.0) n = -n;
  vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
  vNormal = normalize(normalMatrix * n);
  vView = normalize(-mv.xyz);
  vDisp = d; vPos = p;
  gl_Position = projectionMatrix * mv;
}`;

const FRAG = /* glsl */ `
uniform float uTime; uniform float uAmp;
varying vec3 vNormal; varying vec3 vView; varying float vDisp; varying vec3 vPos;
const vec3 INK = vec3(0.039, 0.035, 0.031);
const vec3 GOLD_LO = vec3(0.490, 0.408, 0.149);
const vec3 GOLD = vec3(0.757, 0.639, 0.255);
const vec3 GOLD_HI = vec3(0.902, 0.804, 0.478);
const vec3 BONE = vec3(0.957, 0.937, 0.894);
void main(){
  vec3 n = normalize(vNormal);
  float fres = pow(1.0 - max(dot(n, vView), 0.0), 2.4);
  // key light top-left, warm
  vec3 L = normalize(vec3(-0.5, 0.7, 0.6));
  float diff = max(dot(n, L), 0.0);
  float spec = pow(max(dot(reflect(-L, n), vView), 0.0), 36.0);
  // iridescence within the palette: thin-film-ish band walking along the surface
  float band = 0.5 + 0.5*sin(dot(n, vec3(2.2, 1.4, 0.8))*3.0 + uTime*0.6 + vDisp*14.0);
  vec3 film = mix(GOLD_LO, GOLD_HI, band);
  film = mix(film, BONE, smoothstep(0.82, 1.0, band)*0.35);
  vec3 col = INK + GOLD_LO*0.10*diff;
  col += film * (0.03 + diff*0.16) * (0.6 + fres);
  col += mix(GOLD, GOLD_HI, fres) * fres * (1.2 + uAmp*0.8);
  col += BONE * spec * 0.45;
  // core glow when speaking
  col += GOLD * smoothstep(0.0, 0.25, vDisp) * uAmp * 0.6;
  gl_FragColor = vec4(col, 1.0);
}`;

export async function createOrbScene(canvas: HTMLCanvasElement, opts: { reduced: boolean }): Promise<OrbHandle> {
  const THREE: typeof THREE_NS = await import("three");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20);
  camera.position.set(0, 0, 4.6);

  const geometry = new THREE.IcosahedronGeometry(1, 48);
  const uniforms = { uTime: { value: 0 }, uAmp: { value: 0 }, uPointer: { value: new THREE.Vector2(0, 0) } };
  const material = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  // faint orbit of gold dust
  const dustCount = 260;
  const pos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const r = 1.45 + Math.random() * 0.55, a = Math.random() * Math.PI * 2, y = (Math.random() - 0.5) * 0.5;
    pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = y; pos[i * 3 + 2] = Math.sin(a) * r;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dustMat = new THREE.PointsMaterial({ color: 0xe6cd7a, size: 0.018, transparent: true, opacity: 0.55, depthWrite: false, sizeAttenuation: true });
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.rotation.x = 0.35;
  scene.add(dust);

  let raf = 0;
  const resize = () => {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!raf) renderer.render(scene, camera); // resizing clears the buffer; repaint when paused
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  let targetAmp = 0, amp = 0;
  const pointer = new THREE.Vector2(), pointerTarget = new THREE.Vector2();
  let last = performance.now();
  let t = 0;

  const frame = () => {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    t += dt;
    amp += (targetAmp - amp) * Math.min(1, dt * 8);
    pointer.lerp(pointerTarget, Math.min(1, dt * 3));
    uniforms.uTime.value = t;
    uniforms.uAmp.value = amp;
    uniforms.uPointer.value.copy(pointer);
    mesh.rotation.y += dt * (0.12 + amp * 0.25);
    mesh.rotation.x = pointer.y * -0.25;
    mesh.rotation.z = pointer.x * 0.12;
    const s = 1 + amp * 0.05 + Math.sin(t * 1.3) * 0.01;
    mesh.scale.setScalar(s);
    dust.rotation.y -= dt * 0.05;
    renderer.render(scene, camera);
  };
  const loop = () => { frame(); raf = requestAnimationFrame(loop); };

  return {
    setAmp(v) { targetAmp = Math.max(0, Math.min(1, v)); },
    setPointer(x, y) { pointerTarget.set(x, y); },
    start() { if (opts.reduced || raf) return; last = performance.now(); raf = requestAnimationFrame(loop); },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    renderOnce() { uniforms.uTime.value = 2.4; renderer.render(scene, camera); },
    dispose() {
      cancelAnimationFrame(raf); raf = 0;
      ro.disconnect();
      geometry.dispose(); material.dispose(); dustGeo.dispose(); dustMat.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

export function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch { return false; }
}
