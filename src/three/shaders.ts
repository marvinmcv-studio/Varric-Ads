/**
 * Particle morph shaders. Positions:  position = "$1" glyph, aB = "×3" glyph, aC = galaxy disk.
 * uMorph 0→1 morphs A→B, 1→2 morphs B→C (per-particle staggered, with a swirl at mid-flight).
 * uDissolve 0→1 blows the field outward and fades it as the hero hands off to the next section.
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

  mat2 rot(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }

  void main() {
    float st = aRand.x * 0.4;
    float t1 = smoothstep(0.0, 1.0, clamp((uMorph - st) / 0.6, 0.0, 1.0));
    float t2 = smoothstep(0.0, 1.0, clamp((uMorph - 1.0 - st) / 0.6, 0.0, 1.0));

    vec3 ab = mix(position, aB, t1) * uScaleAB + uOffsetAB;

    // Galaxy: differential rotation (inner turns faster), then tilt toward the camera.
    vec3 c = aC;
    float rad = length(c.xz);
    c.xz = rot(uTime * 0.06 / (0.35 + rad)) * c.xz;
    c.yz = rot(-1.05) * c.yz;
    c.xy = rot(0.32) * c.xy;
    c = c * uScaleC + uOffsetC;

    vec3 p = mix(ab, c, t2);

    // Mid-flight swirl so the morph reads as motion, not a crossfade.
    float flight = sin(t1 * 3.14159) + sin(t2 * 3.14159);
    float ang = aRand.z * 6.2832;
    p.xy += vec2(cos(ang), sin(ang)) * flight * (0.35 + aRand.w * 0.9) * uScaleAB * 0.45;
    p.z  += (aRand.y - 0.5) * flight * uScaleAB * 1.6;

    // Idle drift (cheap trig noise), stronger once the field is free.
    float drift = 0.012 + t2 * 0.03;
    p += vec3(
      sin(uTime * 0.7 + aRand.y * 40.0 + p.y * 1.3),
      cos(uTime * 0.6 + aRand.z * 40.0 + p.x * 1.3),
      sin(uTime * 0.5 + aRand.w * 30.0)
    ) * drift * uScaleAB;

    // Dissolve: expand from the field centre and drift up.
    vec3 fromC = p - mix(uOffsetAB, uOffsetC, t2);
    p += normalize(fromC + vec3(0.0001)) * uDissolve * uDissolve * (0.6 + aRand.x * 2.2) * uScaleC;
    p.y += uDissolve * (0.2 + aRand.y) * uScaleAB;

    // Pointer repulsion in the z=0 plane.
    vec2 d = p.xy - uMouse;
    float dist = length(d);
    float f = smoothstep(uMouseRadius, 0.0, dist) * uMouseForce;
    p.xy += (d / max(dist, 0.0001)) * f * uMouseRadius * 0.45;
    p.z  += f * uMouseRadius * 0.4;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float twinkle = 0.75 + 0.25 * sin(uTime * (1.5 + aRand.w * 3.0) + aRand.y * 50.0);
    gl_PointSize = uSize * aSize * uPixelRatio * (1.0 + f * 0.8 + t2 * 0.35) / -mv.z;
    vColor = aColor;
    vAlpha = uOpacity * twinkle * (1.0 + t2 * 0.45) * (1.0 - smoothstep(0.35, 1.0, uDissolve));
  }
`;

export const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.0, d);
    a = a * a;
    gl_FragColor = vec4(vColor, a * vAlpha);
  }
`;
