/**
 * wind-sway-shader.ts — شیدر نوسان باد در `#include <begin_vertex>` برای درختان و چمنزار Instanced
 * (`FPS v14 Phase 2 · Item 2`).
 * - شدت خمش بر اساس ارتفاع محلی رأس: `pow(clamp(position.y / maxH, 0.0, 1.0), 1.6)`
 * - فاز مکانی هر نمونه از `instanceMatrix[3].xz` برای حرکت موجی و غیرهم‌فاز کل جنگل
 * - ترکیب امن با `Height Fog` فاز ۱ در یک قلاب واحد `onBeforeCompile`
 */

import * as THREE from "three";
import { injectHeightFogIntoShader, type HeightFogConfig } from "./height-fog-shader";

export interface WindUniforms {
  uWindTime: { value: number };
  uWindAmp: { value: number };
  uWindSpeed: { value: number };
  uWindMaxH: { value: number };
}

export interface WindFoliageMaterialParams {
  map?: THREE.Texture;
  color?: string;
  roughness?: number;
  metalness?: number;
  alphaTest?: number;
  doubleSide?: boolean;
  amplitude: number;
  speed: number;
  maxHeight: number;
  emissive?: string;
  emissiveIntensity?: number;
  heightFog?: HeightFogConfig;
  cacheTag: string;
}

export interface WindFoliageMaterialHandle {
  material: THREE.MeshStandardMaterial;
  uniforms: WindUniforms;
}

export function createWindUniforms(
  amplitude: number,
  speed: number,
  maxHeight: number,
): WindUniforms {
  return {
    uWindTime: { value: 0 },
    uWindAmp: { value: amplitude },
    uWindSpeed: { value: speed },
    uWindMaxH: { value: Math.max(0.1, maxHeight) },
  };
}

/** تزریق شیدر باد (و اختیاری Height Fog) روی `shader` در یک قلاب واحد */
export function patchWindSwayShader(
  shader: THREE.WebGLProgramParametersWithUniforms,
  uniforms: WindUniforms,
  heightFog?: HeightFogConfig,
): void {
  shader.uniforms.uWindTime = uniforms.uWindTime;
  shader.uniforms.uWindAmp = uniforms.uWindAmp;
  shader.uniforms.uWindSpeed = uniforms.uWindSpeed;
  shader.uniforms.uWindMaxH = uniforms.uWindMaxH;

  shader.vertexShader = shader.vertexShader.replace(
    "#include <common>",
    `#include <common>
uniform float uWindTime;
uniform float uWindAmp;
uniform float uWindSpeed;
uniform float uWindMaxH;`,
  );

  shader.vertexShader = shader.vertexShader.replace(
    "#include <begin_vertex>",
    `#include <begin_vertex>
float windH = pow( clamp( position.y / max( uWindMaxH, 0.1 ), 0.0, 1.0 ), 1.6 );
float windPhase = 0.0;
#ifdef USE_INSTANCING
  windPhase = instanceMatrix[3].x * 0.27 + instanceMatrix[3].z * 0.19;
#endif
float windT = uWindTime * uWindSpeed;
float gust = sin( windT + windPhase ) + 0.32 * sin( windT * 2.17 + windPhase * 1.63 + position.x * 1.8 );
float crossFlutter = cos( windT * 1.43 + windPhase * 1.29 + position.z * 1.4 ) * 0.42;
transformed.x += gust * uWindAmp * windH;
transformed.z += crossFlutter * uWindAmp * windH;`,
  );

  if (heightFog?.enabled) {
    injectHeightFogIntoShader(shader, heightFog);
  }
}

/** ساخت متریال `MeshStandardMaterial` مخصوص شاخ‌وبرگ و چمن با `alphaTest` و باد بدون نیاز به `transparent: true` */
export function createWindFoliageMaterial(
  params: WindFoliageMaterialParams,
): WindFoliageMaterialHandle {
  const uniforms = createWindUniforms(params.amplitude, params.speed, params.maxHeight);
  const material = new THREE.MeshStandardMaterial({
    map: params.map,
    color: params.color ?? "#ffffff",
    roughness: params.roughness ?? 0.84,
    metalness: params.metalness ?? 0.02,
    alphaTest: params.alphaTest ?? 0,
    side: params.doubleSide ? THREE.DoubleSide : THREE.FrontSide,
    transparent: false,
    emissive: params.emissive ? new THREE.Color(params.emissive) : new THREE.Color("#000000"),
    emissiveIntensity: params.emissiveIntensity ?? 0,
    fog: true,
  });

  const fogKey = params.heightFog?.enabled ? `:hf${params.heightFog.baseDensity.toFixed(4)}` : ":lin";
  material.customProgramCacheKey = () => `v14-wind:${params.cacheTag}:${params.alphaTest ?? 0}${fogKey}`;
  material.onBeforeCompile = (shader) => {
    patchWindSwayShader(shader, uniforms, params.heightFog);
  };
  return { material, uniforms };
}
