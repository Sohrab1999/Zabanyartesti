/**
 * pbr-noise.ts — توابع کمکی نویز قطعی دوبعدی (`hash2D`)، تبدیل رنگ هگز، ساخت `DataTexture`
 * و تشخیص رندرر نرم‌افزاری WebGL (`detectSoftwareWebGL`) برای بافت‌های رویه‌ای PBR (`Phase 4 FPS v11`).
 */

import * as THREE from "three";

let _cachedSoftwareGl: boolean | null = null;

/** تشخیص رندرر نرم‌افزاری (`SwiftShader`/`llvmpipe`) از رشتهٔ درایور WebGL مطابق استاندارد اسکیل `threejs` §2.1 */
export function detectSoftwareWebGL(): boolean {
  if (_cachedSoftwareGl !== null) return _cachedSoftwareGl;
  if (typeof document === "undefined") return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return (_cachedSoftwareGl = true);
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    _cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return _cachedSoftwareGl;
  } catch {
    return (_cachedSoftwareGl = false);
  }
}

/** تابع هش قطعی سریع برای تولید نویز میکرو-گرین بدون فراخوانی `Math.random` */
export function hash2D(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

export function hexToRgb(hex: string): [number, number, number] {
  const c = new THREE.Color(hex);
  return [Math.round(c.r * 255), Math.round(c.g * 255), Math.round(c.b * 255)];
}

export function makeDataTexture(
  data: Uint8Array,
  size: number,
  isSrgb: boolean,
  repeatX: number,
  repeatY: number,
): THREE.DataTexture {
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.colorSpace = isSrgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}
