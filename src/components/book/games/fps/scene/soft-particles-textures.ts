/**
 * soft-particles-textures.ts — بافت پف شعاعی رویه‌ای مه/اسپری آب
 * و شیدر `Soft Depth Fade` با سقوط نرم به `Alpha Edge Fade` (`FPS v14 Phase 4 · Item 7`).
 */

import * as THREE from "three";

let cachedMistTex: THREE.DataTexture | null = null;

/** تولید یک‌بارهٔ بافت پف شعاعی نرم (`SRGBColorSpace`) با آلفای صفر در لبه‌ها */
export function buildMistPuffTexture(): THREE.DataTexture {
  if (cachedMistTex) return cachedMistTex;

  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let iy = 0; iy < size; iy++) {
    const ny = (iy / (size - 1)) * 2 - 1;
    for (let ix = 0; ix < size; ix++) {
      const nx = (ix / (size - 1)) * 2 - 1;
      const dist = Math.hypot(nx, ny);
      const radial = Math.max(0, 1 - dist);
      const wisp = 0.8 + 0.2 * Math.sin(nx * 5.2 + ny * 3.7) * Math.cos(ny * 4.8 - nx * 2.3);
      const alpha = radial * radial * (3 - 2 * radial) * wisp;
      const idx = (iy * size + ix) * 4;
      data[idx] = 246;
      data[idx + 1] = 250;
      data[idx + 2] = 255;
      data[idx + 3] = Math.round(Math.max(0, Math.min(1, alpha)) * 255);
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  cachedMistTex = tex;
  return tex;
}

export const SOFT_PARTICLE_VERTEX = /* glsl */ `
  attribute float aOpacity;
  varying vec2 vUv;
  varying float vFragDepth;
  varying float vWorldY;
  varying float vOpacity;

  void main() {
    vUv = uv;
    vOpacity = aOpacity;
    vec4 localPos = vec4(position, 1.0);
    #ifdef USE_INSTANCING
      localPos = instanceMatrix * localPos;
    #endif
    vec4 worldPos = modelMatrix * localPos;
    vWorldY = worldPos.y;
    vec4 mvPos = viewMatrix * worldPos;
    vFragDepth = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const SOFT_PARTICLE_FRAGMENT = /* glsl */ `
  uniform sampler2D uPuffMap;
  uniform sampler2D uSceneDepth;
  uniform float uHasDepthTex;
  uniform float uSoftness;
  uniform float uFloorY;
  uniform float uCameraNear;
  uniform float uCameraFar;
  uniform vec2 uResolution;
  uniform vec3 uMistColor;
  varying vec2 vUv;
  varying float vFragDepth;
  varying float vWorldY;
  varying float vOpacity;

  float linearizeDepth(float depthSample) {
    float zNdc = depthSample * 2.0 - 1.0;
    return (2.0 * uCameraNear * uCameraFar) / (uCameraFar + uCameraNear - zNdc * (uCameraFar - uCameraNear));
  }

  void main() {
    vec4 puff = texture2D(uPuffMap, vUv);
    if (puff.a < 0.01) discard;

    // محو نرم برخورد با زمین/سطح حوضچه و عمق واقعی صحنه در صورت اتصال DepthTexture
    float edgeFade = smoothstep(0.0, uSoftness, vWorldY - uFloorY);
    float depthFade = 1.0;
    if (uHasDepthTex > 0.5) {
      vec2 screenUv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
      float rawDepth = texture2D(uSceneDepth, screenUv).r;
      float sceneDepth = linearizeDepth(rawDepth);
      depthFade = smoothstep(0.0, uSoftness, sceneDepth - vFragDepth);
    }

    float finalAlpha = puff.a * vOpacity * edgeFade * depthFade;
    gl_FragColor = vec4(uMistColor, clamp(finalAlpha, 0.0, 0.62));
  }
`;

export interface MistMaterialConfig {
  mistColor: string;
  softness?: number;
  floorY?: number;
  depthTexture?: THREE.DepthTexture | null;
}

/** ساخت `ShaderMaterial` آماده برای ذرات Billboard مه و اسپری با `depthWrite: false` */
export function createMistParticleMaterial(config: MistMaterialConfig): THREE.ShaderMaterial {
  const puffMap = buildMistPuffTexture();
  return new THREE.ShaderMaterial({
    vertexShader: SOFT_PARTICLE_VERTEX,
    fragmentShader: SOFT_PARTICLE_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: {
      uPuffMap: { value: puffMap },
      uSceneDepth: { value: config.depthTexture ?? null },
      uHasDepthTex: { value: config.depthTexture ? 1.0 : 0.0 },
      uSoftness: { value: config.softness ?? 2.2 },
      uFloorY: { value: config.floorY ?? 0.02 },
      uCameraNear: { value: 0.1 },
      uCameraFar: { value: 180.0 },
      uResolution: { value: new THREE.Vector2(1280, 720) },
      uMistColor: { value: new THREE.Color(config.mistColor) },
    },
  });
}
