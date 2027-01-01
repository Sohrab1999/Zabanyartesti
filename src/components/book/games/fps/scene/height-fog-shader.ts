/**
 * height-fog-shader.ts — شیدر مه نمایی وابسته به ارتفاع (`Height Fog`) برای عمق‌بخشی به دره‌ها،
 * پای آبشار و کف آرنا بدون پوشاندن قله‌های کوهستان (`FPS v14 Phase 1 · Item 8`).
 * فرمول دقیق:
 *   fogAmt = 1.0 - exp(-baseDensity * exp(-heightFalloff * max(0.0, worldY - fogBaseY)) * viewDist)
 */

import * as THREE from "three";
import type { MapSpec } from "../maps";
import type { Quality } from "../constants";

export interface HeightFogConfig {
  color: string;
  baseDensity: number;
  heightFalloff: number;
  fogBaseY: number;
  enabled: boolean;
}

const BIOME_HEIGHT_FOG: Record<string, Pick<HeightFogConfig, "baseDensity" | "heightFalloff" | "fogBaseY">> = {
  range: { baseDensity: 0.0115, heightFalloff: 0.115, fogBaseY: 0.2 },
  arch: { baseDensity: 0.0135, heightFalloff: 0.095, fogBaseY: 0.4 },
  snow: { baseDensity: 0.0155, heightFalloff: 0.105, fogBaseY: 0.3 },
  dust: { baseDensity: 0.0145, heightFalloff: 0.085, fogBaseY: 0.5 },
  cyber: { baseDensity: 0.0105, heightFalloff: 0.125, fogBaseY: 0.0 },
  orbital: { baseDensity: 0.0085, heightFalloff: 0.14, fogBaseY: 0.0 },
  citadel: { baseDensity: 0.0125, heightFalloff: 0.1, fogBaseY: 0.4 },
  nexus: { baseDensity: 0.0095, heightFalloff: 0.13, fogBaseY: 0.0 },
};

/** استخراج پارامترهای مه ارتفاعی کالیبره‌شده برای هر بایوم و سطح کیفیت */
export function resolveBiomeHeightFog(spec: MapSpec, quality: Quality = "high"): HeightFogConfig {
  const preset = BIOME_HEIGHT_FOG[spec.id] ?? BIOME_HEIGHT_FOG.range!;
  return {
    color: spec.fogColor,
    baseDensity: quality === "low" ? preset.baseDensity * 0.85 : preset.baseDensity,
    heightFalloff: preset.heightFalloff,
    fogBaseY: preset.fogBaseY,
    enabled: quality === "high",
  };
}

/** تزریق GLSL مه ارتفاعی درون `shader` (قابل ترکیب با سایر `onBeforeCompile`ها بدون بازنویسی) */
export function injectHeightFogIntoShader(
  shader: THREE.WebGLProgramParametersWithUniforms,
  config: HeightFogConfig,
): void {
  if (!config.enabled) return;

  shader.uniforms.uHeightFogDensity = { value: config.baseDensity };
  shader.uniforms.uHeightFogFalloff = { value: config.heightFalloff };
  shader.uniforms.uHeightFogBaseY = { value: config.fogBaseY };

  if (!shader.vertexShader.includes("varying vec3 vHeightFogWorldPos;")) {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <common>",
      `#include <common>
varying vec3 vHeightFogWorldPos;`,
    );
  }

  shader.vertexShader = shader.vertexShader.replace(
    "#include <worldpos_vertex>",
    `#include <worldpos_vertex>
vec4 hfWp = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
  hfWp = batchingMatrix * hfWp;
#endif
#ifdef USE_INSTANCING
  hfWp = instanceMatrix * hfWp;
#endif
hfWp = modelMatrix * hfWp;
vHeightFogWorldPos = hfWp.xyz;`,
  );

  if (!shader.fragmentShader.includes("varying vec3 vHeightFogWorldPos;")) {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <common>",
      `#include <common>
varying vec3 vHeightFogWorldPos;
uniform float uHeightFogDensity;
uniform float uHeightFogFalloff;
uniform float uHeightFogBaseY;`,
    );
  }

  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <fog_fragment>",
    `#ifdef USE_FOG
  float hfViewDist = vFogDepth;
  float hfHeight = max( 0.0, vHeightFogWorldPos.y - uHeightFogBaseY );
  float hfAmt = 1.0 - exp( -uHeightFogDensity * exp( -uHeightFogFalloff * hfHeight ) * hfViewDist );
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, clamp( hfAmt, 0.0, 1.0 ) );
#endif`,
  );
}

/** اعمال مستقل مه ارتفاعی روی هر `MeshStandardMaterial` (مثلاً زمین `Ground`) */
export function applyHeightFogToMaterial(
  material: THREE.MeshStandardMaterial,
  config: HeightFogConfig,
): void {
  if (!config.enabled) return;
  material.fog = true;
  material.userData.hfBaseDensity = config.baseDensity;
  material.customProgramCacheKey = () =>
    `v14-hfog:${config.baseDensity.toFixed(4)}:${config.heightFalloff.toFixed(3)}:${config.fogBaseY.toFixed(2)}`;
  material.onBeforeCompile = (shader) => {
    injectHeightFogIntoShader(shader, config);
    material.userData.hfDensityUniform = shader.uniforms.uHeightFogDensity;
  };
  material.needsUpdate = true;
}

/** به‌روزرسانی نرم `uHeightFogDensity` روی همهٔ متریال‌های صحنه بدون هیچ ری‌کامپایل شیدر */
export function updateSceneHeightFogScale(root: THREE.Object3D, densityMult: number): void {
  const safeMult = Math.max(0.4, Math.min(2.4, densityMult));
  root.traverse((obj) => {
    const mat = (obj as THREE.Mesh).material;
    if (!mat) return;
    const list = Array.isArray(mat) ? mat : [mat];
    for (const m of list) {
      const u = m.userData?.hfDensityUniform as { value: number } | undefined;
      const base = m.userData?.hfBaseDensity as number | undefined;
      if (u && typeof base === "number") {
        u.value = base * safeMult;
      }
    }
  });
}

/** محاسبهٔ عددی مقدار مه در CPU (برای تست واحد و کالیبراسیون بدون نیاز به WebGL) */
export function evaluateHeightFogAmount(
  worldY: number,
  viewDist: number,
  config: Pick<HeightFogConfig, "baseDensity" | "heightFalloff" | "fogBaseY">,
): number {
  const h = Math.max(0, worldY - config.fogBaseY);
  const amt = 1 - Math.exp(-config.baseDensity * Math.exp(-config.heightFalloff * h) * Math.max(0, viewDist));
  return Math.max(0, Math.min(1, amt));
}
