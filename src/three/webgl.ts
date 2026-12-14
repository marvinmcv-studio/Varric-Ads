/** Feature-detect WebGL without importing three (keeps the main chunk light). */
export function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

/** Particle budget by device class. */
export function particleBudget(mobile: boolean): number {
  if (mobile) return 6500;
  const cores = navigator.hardwareConcurrency || 4;
  return cores <= 4 ? 18000 : 30000;
}
