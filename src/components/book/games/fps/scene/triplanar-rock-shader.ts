/**
 * triplanar-rock-shader.ts — شیدر سه‌محوره (`Triplanar Texturing`) + `Vertex Displacement` واقعی صخره‌ها
 * همراه با ترکیب امن و تک‌قلاب با `Height Fog` روی `MeshStandardMaterial` (`FPS v14 Phase 1 · Item 1 & 8`).
 * بدون کشیدگی UV در دیواره‌های ۹۰ درجه و بدون تکرار مصنوعی (Dual-Scale blending در کیفیت High).
 */

import * as THREE from "three";
import type { Quality } from "../constants";
import { buildRockPbrMaps, type RockPbrMapBundle } from "./rock-pbr-maps";
import { injectHeightFogIntoShader, type HeightFogConfig } from "./height-fog-shader";
import {
  TRIPLANAR_BEGIN_VERTEX,
  TRIPLANAR_FRAG_COMMON,
  TRIPLANAR_MAP_FRAGMENT,
  TRIPLANAR_NORMAL_FRAGMENT,
  TRIPLANAR_VERT_COMMON,
  TRIPLANAR_WORLDPOS_VERTEX,
} from "./triplanar-rock-glsl";

export interface TriplanarRockOptions {
  triScale: number;
  triScaleFar: number;
  displacementStrength: number;
  normalStrength: number;
  useDualScale: boolean;
  heightFog?: HeightFogConfig;
}

export interface TriplanarRockMaterialParams {
  color?: string;
  vertexColors?: boolean;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  quality: Quality;
  isSoftwareGl: boolean;
  isMountain?: boolean;
  heightFog?: HeightFogConfig;
}

/** تولید پیکربندی قطعی Triplanar + Displacement بر اساس کیفیت و وضعیت رندرر نرم‌افزاری */
export function resolveTriplanarRockOptions(
  quality: Quality,
  isSoftwareGl: boolean,
  isMountain = false,
  heightFog?: HeightFogConfig,
): TriplanarRockOptions {
  const highGpu = quality === "high" && !isSoftwareGl;
  return {
    triScale: isMountain ? 0.085 : 0.42,
    triScaleFar: isMountain ? 0.024 : 0.14,
    displacementStrength: highGpu ? (isMountain ? 0.9 : 0.08) : 0,
    normalStrength: highGpu ? (isMountain ? 0.95 : 0.78) : 0.35,
    useDualScale: highGpu,
    heightFog: highGpu ? heightFog : undefined,
  };
}

/** تزریق شیدر Triplanar + Vertex Displacement + Height Fog در یک قلاب واحد `onBeforeCompile` */
export function patchTriplanarRockShader(
  shader: THREE.WebGLProgramParametersWithUniforms,
  maps: RockPbrMapBundle,
  options: TriplanarRockOptions,
): void {
  shader.uniforms.uRockHeightMap = { value: maps.heightMap };
  shader.uniforms.uRockNormalMap = { value: maps.normalMap };
  shader.uniforms.uRockDetailMap = { value: maps.detailAlbedoMap };
  shader.uniforms.uTriScale = { value: options.triScale };
  shader.uniforms.uTriScaleFar = { value: options.triScaleFar };
  shader.uniforms.uDispStrength = { value: options.displacementStrength };
  shader.uniforms.uNormalStrength = { value: options.normalStrength };
  shader.uniforms.uUseDualScale = { value: options.useDualScale ? 1.0 : 0.0 };

  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", TRIPLANAR_VERT_COMMON)
    .replace("#include <begin_vertex>", TRIPLANAR_BEGIN_VERTEX)
    .replace("#include <worldpos_vertex>", TRIPLANAR_WORLDPOS_VERTEX);

  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", TRIPLANAR_FRAG_COMMON)
    .replace("#include <map_fragment>", TRIPLANAR_MAP_FRAGMENT)
    .replace("#include <normal_fragment_maps>", TRIPLANAR_NORMAL_FRAGMENT);

  if (options.heightFog) {
    injectHeightFogIntoShader(shader, options.heightFog);
  }
}

/** ساخت `MeshStandardMaterial` آمادهٔ استفاده برای صخره‌ها و کوهستان‌ها (با کلید کش یکتا) */
export function createTriplanarRockMaterial(
  params: TriplanarRockMaterialParams,
): THREE.MeshStandardMaterial {
  const maps = buildRockPbrMaps();
  const options = resolveTriplanarRockOptions(
    params.quality,
    params.isSoftwareGl,
    params.isMountain,
    params.heightFog,
  );

  const mat = new THREE.MeshStandardMaterial({
    color: params.color ?? "#ffffff",
    vertexColors: Boolean(params.vertexColors),
    roughness: params.roughness ?? 0.88,
    metalness: params.metalness ?? 0.1,
    emissive: params.emissive ? new THREE.Color(params.emissive) : new THREE.Color("#000000"),
    emissiveIntensity: params.emissiveIntensity ?? 0,
    fog: true,
  });

  const fogKey = options.heightFog
    ? `:hf${options.heightFog.baseDensity.toFixed(4)}:${options.heightFog.heightFalloff.toFixed(3)}`
    : ":lin";
  mat.customProgramCacheKey = () =>
    `v14-trirock:${params.isMountain ? "m" : "b"}:${options.useDualScale ? "2" : "1"}:${options.displacementStrength.toFixed(2)}${fogKey}`;
  mat.onBeforeCompile = (shader) => {
    patchTriplanarRockShader(shader, maps, options);
  };
  return mat;
}
