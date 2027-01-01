/**
 * pcss-shadow-patch.ts — سایه‌های نرم PCSS-Style دو مرحله‌ای (`sampler2DShadow`-امن برای WebGL2 در `three@0.186.1`)
 * (`FPS v14 Phase 3 · Item 4`).
 * - اقتباس تمیز از الگوی `webgl_shadowmap_pcss` در `mrdoob/three.js` روی `THREE.ShaderChunk.shadowmap_pars_fragment`
 * - مرحله ۱: تخمین مانع/پنومبرا با ۸ نمونهٔ Vogel Disk (خروج زودهنگام وقتی کاملاً روشن یا کاملاً سایه است)
 * - مرحله ۲: فیلتر نرم ۱۶-نمونه‌ای با شعاع متغیر + چرخش `interleavedGradientNoise` برای حذف کامل لبه‌های سخت و Banding
 * - فقط در `quality === "high" && !isSoftwareGl` فعال می‌شود و کاملاً قابل بازگردانی است.
 */

import * as THREE from "three";
import type { Quality } from "../constants";

export const PCSS_SHADOW_MAP_SIZE = 2048;
export const DEFAULT_SHADOW_MAP_SIZE = 1024;
export const PCSS_SHADOW_BIAS = -0.00035;
export const PCSS_SHADOW_NORMAL_BIAS = 0.032;
export const PCSS_SHADOW_RADIUS = 3.2;

export interface ShadowQualityConfig {
  enabled: boolean;
  mapSize: number;
  bias: number;
  normalBias: number;
  radius: number;
  pcssActive: boolean;
}

const _originalShadowChunk = THREE.ShaderChunk.shadowmap_pars_fragment;
let _pcssInstalled = false;

/** محاسبهٔ پیکربندی قطعی سایه‌مپ بر اساس کیفیت و وضعیت رندرر نرم‌افزاری */
export function resolveShadowConfig(
  quality: Quality,
  isSoftwareGl: boolean,
): ShadowQualityConfig {
  const highGpu = quality === "high" && !isSoftwareGl;
  return {
    enabled: !isSoftwareGl,
    mapSize: highGpu ? PCSS_SHADOW_MAP_SIZE : DEFAULT_SHADOW_MAP_SIZE,
    bias: highGpu ? PCSS_SHADOW_BIAS : -0.0005,
    normalBias: highGpu ? PCSS_SHADOW_NORMAL_BIAS : 0.025,
    radius: highGpu ? PCSS_SHADOW_RADIUS : 1.5,
    pcssActive: highGpu,
  };
}

const PCSS_GET_SHADOW_GLSL = /* glsl */ `
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				// مرحله ۱: تخمین مانع و پنومبرا با الگوی Vogel Disk (هم‌ساز با sampler2DShadow در WebGL2)
				float searchRadius = max( shadowRadius * 2.15, 3.0 ) * texelSize.x;
				float occSum = 0.0;
				for ( int i = 0; i < 8; i ++ ) {
					occSum += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 8, phi ) * searchRadius, shadowCoord.z ) );
				}
				if ( occSum >= 7.99 ) {
					shadow = 1.0;
				} else if ( occSum <= 0.01 ) {
					shadow = 0.0;
				} else {
					// مرحله ۲: محاسبهٔ شعاع پنومبرا و فیلتر نرم ۱۶-نمونه‌ای با شعاع متغیر (PCSS-Style)
					float penumbraFactor = 1.0 - abs( ( occSum / 8.0 ) * 2.0 - 1.0 );
					float depthSoft = clamp( shadowCoord.z * 0.55 + 0.45, 0.45, 1.0 );
					float minTexels = 0.85;
					float maxTexels = clamp( shadowRadius * 2.25, 2.4, 6.2 );
					float radius = mix( minTexels, maxTexels, penumbraFactor * depthSoft ) * texelSize.x;
					float acc = 0.0;
					for ( int i = 0; i < 16; i ++ ) {
						acc += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 16, phi + 0.618 ) * radius, shadowCoord.z ) );
					}
					shadow = acc * 0.0625;
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
`;

/** جایگزینی قطعی و خالص تابع `getShadow` در بخش `SHADOWMAP_TYPE_PCF` (قابل تست واحد) */
export function buildPcssShadowChunk(originalChunk: string): string {
  const startMarker = "#if defined( SHADOWMAP_TYPE_PCF )\n\t\tfloat getShadow(";
  const altStart = "#if defined( SHADOWMAP_TYPE_PCF )\r\n\t\tfloat getShadow(";
  const startIdx = originalChunk.includes(startMarker)
    ? originalChunk.indexOf(startMarker)
    : originalChunk.indexOf(altStart);
  if (startIdx < 0) return originalChunk;

  const endMarker = "#elif defined( SHADOWMAP_TYPE_VSM )";
  const endIdx = originalChunk.indexOf(endMarker, startIdx);
  if (endIdx < 0) return originalChunk;

  return `${originalChunk.slice(0, startIdx)}${PCSS_GET_SHADOW_GLSL}\n\t${originalChunk.slice(endIdx)}`;
}

/** نصب یا بازگردانی Idempotent شیدر PCSS روی `THREE.ShaderChunk.shadowmap_pars_fragment` */
export function installPcssShadowPatch(enabled: boolean): boolean {
  if (enabled) {
    if (_pcssInstalled) return true;
    const patched = buildPcssShadowChunk(_originalShadowChunk);
    if (patched !== _originalShadowChunk) {
      THREE.ShaderChunk.shadowmap_pars_fragment = patched;
      _pcssInstalled = true;
      return true;
    }
    return false;
  }

  if (_pcssInstalled) {
    THREE.ShaderChunk.shadowmap_pars_fragment = _originalShadowChunk;
    _pcssInstalled = false;
  }
  return false;
}

export function isPcssShadowPatchActive(): boolean {
  return _pcssInstalled;
}

export function restoreDefaultShadowChunk(): void {
  THREE.ShaderChunk.shadowmap_pars_fragment = _originalShadowChunk;
  _pcssInstalled = false;
}
