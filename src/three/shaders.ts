/**
 * Particle morph shaders. Positions: position = "$1" glyph, aB = "×3" glyph, aC = Varric V monogram.
 * uMorph 0→1 morphs A→B, 1→2 morphs B→V (per-particle staggered, with a swirl mid-flight).
 * uDissolve 0→1 blows the field outward from the V (the V-mask reveal) and fades it out.
 * Depth: ~7% of particles live in a far, out-of-focus layer (big soft bokeh); everything gets a
 * thin-lens style blur (bigger + fainter away from the focal plane z=0) and exponential depth fog.
 */
export const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uDissolve;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform float uOpacity;
  uniform float uScaleAB;
  uniform float uScaleC;
  uniform vec3  uOffsetAB;
  uniform vec3  uOffsetC;
  uniform vec2  uField;
  uniform vec2  uMouse;
  uniform float uMouseRadius;
  uniform float uMouseForce;

  attribute vec3 aB;
  attribute vec3 aC;
  attribute vec4 aRand;
  attribute vec3 aColor;
  attribute float aSize;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vSoft;

  mat2 rot(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }

  void main() {
    float st = aRand.x * 0.4;
    float t1 = smoothstep(0.0, 1.0, clamp((uMorph - st) / 0.6, 0.0, 1.0));
    float t2 = smoothstep(0.0, 1.0, clamp((uMorph - 1.0 - st) / 0.6, 0.0, 1.0));

    vec3 ab = mix(position, aB, t1) * uScaleAB + uOffsetAB;
    vec3 v  = aC * uScaleC + uOffsetC;
    vec3 p = mix(ab, v, t2);

    // Mid-flight swirl so the morph reads as motion, not a crossfade.
    float flight = sin(t1 * 3.14159) + sin(t2 * 3.14159) * 1.25;
    float ang = aRand.z * 6.2832 + uTime * 0.15;
    p.xy += vec2(cos(ang), sin(ang)) * flight * (0.35 + aRand.w * 0.9) * uScaleAB * 0.45;
    p.z  += (aRand.y - 0.5) * flight * uScaleAB * 1.8;

    // Idle drift (cheap trig noise). The V holds tighter than the glyphs.
    float drift = mix(0.012, 0.006, t2);
    p += vec3(
      sin(uTime * 0.7 + aRand.y * 40.0 + p.y * 1.3),
      cos(uTime * 0.6 + aRand.z * 40.0 + p.x * 1.3),
      sin(uTime * 0.5 + aRand.w * 30.0)
    ) * drift * uScaleAB;

    // Far bokeh layer: a slow-drifting out-of-focus field behind everything.
    float far = step(0.965, aRand.w);
    vec3 fp = vec3((aRand.y - 0.5) * 2.2 * uField.x, (aRand.z - 0.5) * 2.2 * uField.y, -3.0 - aRand.x * 7.0);
    fp.xy += vec2(sin(uTime * 0.05 + aRand.x * 9.0), cos(uTime * 0.04 + aRand.y * 9.0)) * 0.6;
    p = mix(p, fp, far);

    // Dissolve: burst outward from the V centre and towards the camera, like the mask zooming through it.
    vec3 fromC = p - mix(uOffsetAB, uOffsetC, t2);
    float dz = uDissolve * uDissolve;
    p.xy += normalize(fromC.xy + vec2(0.0001)) * dz * (0.8 + aRand.x * 2.6) * uScaleC * 1.6;
    p.z  += dz * (0.8 + aRand.y * 2.5);

    // Pointer repulsion in the z=0 plane.
    vec2 d = p.xy - uMouse;
    float dist = length(d);
    float f = smoothstep(uMouseRadius, 0.0, dist) * uMouseForce * (1.0 - far);
    p.xy += (d / max(dist, 0.0001)) * f * uMouseRadius * 0.45;
    p.z  += f * uMouseRadius * 0.4;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    // Thin-lens blur: circle of confusion grows with distance from the focal plane (z=0 → depth 10).
    float coc = clamp(abs(-mv.z - 10.0) * 0.16, 0.0, 2.6);
    float twinkle = 0.78 + 0.22 * sin(uTime * (1.5 + aRand.w * 3.0) + aRand.y * 50.0);
    float sizeK = (1.0 + f * 0.8) * (1.0 + coc * 1.3) * mix(1.0, 3.2, far);
    gl_PointSize = uSize * aSize * uPixelRatio * sizeK / -mv.z;
    float fog = exp(-max(0.0, -mv.z - 10.0) * 0.09);
    vColor = aColor;
    vSoft = clamp(coc / 2.6 + far, 0.0, 1.0);
    vAlpha = uOpacity * twinkle * fog / (1.0 + coc * coc * 0.9) * mix(1.0, 0.12, far)
           * (1.0 + t2 * 0.35) * (1.0 - smoothstep(0.45, 1.0, uDissolve));
  }
`;

export const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSoft;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    // In focus: hot core. Out of focus: flat bokeh disc with a slightly brighter rim.
    float core = pow(smoothstep(0.5, 0.0, d), 2.0);
    float disc = smoothstep(0.5, 0.42, d) * (0.55 + 0.45 * smoothstep(0.2, 0.46, d));
    float a = mix(core, disc * 0.35, vSoft);
    gl_FragColor = vec4(vColor, a * vAlpha);
  }
`;
