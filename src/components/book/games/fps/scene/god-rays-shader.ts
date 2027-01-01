/**
 * god-rays-shader.ts — شیدر و مختصات پرتوهای نور حجمی (`Volumetric God Rays`)
 * شامل `Fresnel Edge Fade`، `Noise Dither` ضد Banding و همگامی با `applyWaveLighting` (`FPS v14 Phase 5 · Item 9`).
 */

import * as THREE from "three";
import type { MapSpec } from "../maps";

export interface GodRaySpot {
  x: number;
  y: number;
  z: number;
  radiusTop: number;
  radiusBottom: number;
  length: number;
}

/** پرتوهای نور عبوری از لابه‌لای درختان کاج/پهن‌برگ و دامنهٔ آبشار آلپ */
export const ALPINE_GOD_RAY_SPOTS: ReadonlyArray<GodRaySpot> = [
  { x: -24.5, y: 12.5, z: -48, radiusTop: 1.4, radiusBottom: 4.8, length: 30 },
  { x: -22.0, y: 11.8, z: -32, radiusTop: 1.2, radiusBottom: 4.2, length: 28 },
  { x: -23.5, y: 12.2, z: -14, radiusTop: 1.3, radiusBottom: 4.4, length: 28 },
  { x: -19.0, y: 13.5, z: -60, radiusTop: 1.8, radiusBottom: 5.8, length: 32 },
  { x: 25.0, y: 13.2, z: -56, radiusTop: 1.5, radiusBottom: 5.2, length: 30 },
  { x: 31.0, y: 12.8, z: -64, radiusTop: 1.6, radiusBottom: 5.4, length: 30 },
];

export const OUTDOOR_RAY_MAPS = new Set<string>(["range", "arch", "dust", "snow"]);

/** بردار یکهٔ خورشید به سمت صحنه (هماهنگ با `DirectionalLight` و گوی خورشید) */
export function resolveGodRaysSunDirection(spec: MapSpec): THREE.Vector3 {
  if (spec.id === "range") {
    return new THREE.Vector3(-0.34, 0.56, -0.75).normalize();
  }
  return new THREE.Vector3(-0.42, 0.62, -0.66).normalize();
}

/** ضریب شدت پرتو متناسب با فاز نور موج‌ها (`applyWaveLighting` در `world-env.tsx`) */
export function resolveGodRaysWaveScale(wave: number): number {
  if (wave <= 3) return 1.0;
  if (wave <= 6) return 1.24; // نور طلایی غروب
  return 0.48; // نور سرد شبانه
}

/** محاسبهٔ شدت دید بر اساس زاویهٔ دوربین نسبت به خورشید (بدون تخصیص حافظه) */
export function computeGodRayViewFactor(
  camForward: THREE.Vector3,
  toSunDir: THREE.Vector3,
): number {
  const alignment = camForward.dot(toSunDir);
  return 0.28 + Math.max(0, Math.min(1, (alignment + 0.25) / 1.15)) * 0.72;
}

const GOD_RAY_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    vec4 localPos = vec4(position, 1.0);
    mat3 normalMat = mat3(modelMatrix);
    #ifdef USE_INSTANCING
      localPos = instanceMatrix * localPos;
      normalMat = normalMat * mat3(instanceMatrix);
    #endif
    vec4 worldPos = modelMatrix * localPos;
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(normalMat * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const GOD_RAY_FRAG = /* glsl */ `
  uniform vec3 uRayColor;
  uniform float uIntensity;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  float ditherHash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  }

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    // Fresnel Edge Fade برای محو نرم لبه‌های مخروط نور
    float fresnel = pow(abs(dot(normalize(vWorldNormal), viewDir)), 1.65);
    float vertFade = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
    float shimmer = 0.88 + 0.12 * sin(vUv.x * 12.566 + uTime * 0.35 + vWorldPos.z * 0.08);
    float dither = ditherHash(gl_FragCoord.xy) * (1.0 / 128.0);
    float alpha = clamp(fresnel * vertFade * shimmer * uIntensity + dither, 0.0, 0.22);
    gl_FragColor = vec4(uRayColor * alpha, alpha);
  }
`;

/** ساخت `ShaderMaterial` افزودنی سبک با `Fresnel Edge Fade` و `Noise Dither` */
export function createGodRayMaterial(sunColor: string): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: GOD_RAY_VERT,
    fragmentShader: GOD_RAY_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: true,
    uniforms: {
      uRayColor: { value: new THREE.Color(sunColor) },
      uIntensity: { value: 0.11 },
      uTime: { value: 0 },
    },
  });
}
