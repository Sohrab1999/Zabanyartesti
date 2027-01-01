/**
 * waterfall-shaders.ts — شیدرهای GLSL `Dual-Phase Flow Advection` پردهٔ آبشار
 * و سطح حوضچهٔ برخورد با بازتاب آسمان/IBL و کف سفید (`FPS v14 Phase 4 · Item 6`).
 */

import * as THREE from "three";
import type { MapSpec } from "../maps";
import type { WaterfallRenderOptions, WaterfallTextureBundle } from "./waterfall-flow-map";

const WATERFALL_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WATERFALL_FRAG = /* glsl */ `
  uniform sampler2D uFlowMap;
  uniform sampler2D uFoamMap;
  uniform float uTime;
  uniform float uDualPhase;
  uniform float uFoamIntensity;
  uniform vec3 uWaterDeep;
  uniform vec3 uWaterShallow;
  uniform vec3 uSkyTint;
  uniform vec3 uSunColor;
  uniform vec3 uFogColor;
  uniform float uFogNear;
  uniform float uFogFar;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vec2 flow = texture2D(uFlowMap, vUv).rg * 2.0 - 1.0;
    vec2 tiled = vec2(vUv.x * 2.4, vUv.y * 1.8);
    vec4 texCol;
    if (uDualPhase > 0.5) {
      float p0 = fract(uTime * 0.42);
      float p1 = fract(uTime * 0.42 + 0.5);
      float flowBlend = abs(p0 * 2.0 - 1.0);
      vec2 uv0 = tiled - flow * (p0 * 0.95) - vec2(0.0, p0 * 1.25);
      vec2 uv1 = tiled - flow * (p1 * 0.95) - vec2(0.0, p1 * 1.25);
      texCol = mix(texture2D(uFoamMap, uv0), texture2D(uFoamMap, uv1), flowBlend);
    } else {
      vec2 uvScroll = tiled + vec2(flow.x * 0.14, uTime * 0.58);
      texCol = texture2D(uFoamMap, uvScroll);
    }

    float edgeFade = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
    float crestFoam = smoothstep(0.84, 0.99, vUv.y);
    float impactFoam = smoothstep(0.24, 0.01, vUv.y);
    float rockDist1 = length((vUv - vec2(0.36, 0.48)) * vec2(1.4, 2.0));
    float rockDist2 = length((vUv - vec2(0.69, 0.30)) * vec2(1.6, 2.2));
    float midFoam = smoothstep(0.24, 0.07, rockDist1) + smoothstep(0.2, 0.06, rockDist2);
    float foamMask = clamp((texCol.r * 0.62 + texCol.g * 0.38) * 0.72 + crestFoam * 0.8 + impactFoam * 0.95 + midFoam * 0.65, 0.0, 1.0);
    foamMask *= uFoamIntensity;

    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(normalize(vWorldNormal), viewDir), 0.0), 3.0);
    vec3 baseWater = mix(uWaterDeep, uWaterShallow, clamp(texCol.b * 0.7 + (1.0 - vUv.y) * 0.35, 0.0, 1.0));
    baseWater = mix(baseWater, uSkyTint + uSunColor * 0.25, fresnel * 0.55);
    vec3 col = mix(baseWater, vec3(0.95, 0.98, 1.0), smoothstep(0.36, 0.84, foamMask));

    float dist = length(cameraPosition - vWorldPos);
    float hFactor = exp(-0.08 * max(0.0, vWorldPos.y));
    float fogAmt = clamp(smoothstep(uFogNear, uFogFar, dist) * (0.65 + 0.35 * hFactor), 0.0, 0.92);
    col = mix(col, uFogColor, fogAmt);

    float alpha = mix(0.76, 0.96, foamMask) * (0.55 + 0.45 * edgeFade);
    gl_FragColor = vec4(col, alpha);
  }
`;

const POOL_FRAG = /* glsl */ `
  uniform sampler2D uPoolMap;
  uniform float uTime;
  uniform float uDualPhase;
  uniform vec3 uWaterDeep;
  uniform vec3 uSkyTop;
  uniform vec3 uSkyBot;
  uniform vec3 uSunColor;
  uniform vec3 uFogColor;
  uniform float uFogNear;
  uniform float uFogFar;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vec2 centered = vUv * 2.0 - 1.0;
    float r = length(centered);
    if (r > 1.0) discard;

    vec2 radDir = normalize(centered + vec2(0.0001));
    vec2 uvA = vUv * 3.0 - radDir * (fract(uTime * 0.24) * 0.45);
    vec2 uvB = vUv * 3.0 - radDir * (fract(uTime * 0.24 + 0.5) * 0.45);
    float blend = abs(fract(uTime * 0.24) * 2.0 - 1.0);
    float rip = uDualPhase > 0.5
      ? mix(texture2D(uPoolMap, uvA).r, texture2D(uPoolMap, uvB).r, blend)
      : texture2D(uPoolMap, vUv * 2.8 + vec2(0.0, uTime * 0.14)).r;

    float ringWave = sin(r * 22.0 - uTime * 3.2 + rip * 2.4) * 0.5 + 0.5;
    float impactFoam = smoothstep(0.46, 0.14, r) * (0.55 + 0.45 * rip);
    float shoreFoam = smoothstep(0.84, 0.96, r) * (0.45 + 0.55 * rip);
    float foam = clamp(impactFoam + shoreFoam * 0.55 + ringWave * smoothstep(0.75, 0.15, r) * 0.24, 0.0, 1.0);

    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(viewDir.y, 0.0), 3.2);
    vec3 skyRefl = mix(uSkyBot, uSkyTop, 0.5 + 0.5 * rip);
    vec3 sunSpec = uSunColor * pow(max(dot(reflect(-viewDir, vec3(0.0, 1.0, 0.0)), normalize(vec3(-0.35, 0.5, -0.78))), 0.0), 28.0) * 0.55;
    vec3 water = mix(uWaterDeep, skyRefl, fresnel * 0.68 + 0.16) + sunSpec;
    vec3 col = mix(water, vec3(0.94, 0.98, 1.0), smoothstep(0.38, 0.85, foam));

    float dist = length(cameraPosition - vWorldPos);
    col = mix(col, uFogColor, clamp(smoothstep(uFogNear, uFogFar, dist) * 0.88, 0.0, 0.92));
    float alpha = smoothstep(1.0, 0.72, r) * (0.8 + 0.16 * foam);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function createWaterfallSheetMaterial(
  textures: WaterfallTextureBundle,
  options: WaterfallRenderOptions,
  spec: MapSpec,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: WATERFALL_VERT,
    fragmentShader: WATERFALL_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uFlowMap: { value: textures.flowMap },
      uFoamMap: { value: textures.foamRippleMap },
      uTime: { value: 0 },
      uDualPhase: { value: options.dualPhase ? 1.0 : 0.0 },
      uFoamIntensity: { value: options.foamIntensity },
      uWaterDeep: { value: new THREE.Color("#1c6e8c") },
      uWaterShallow: { value: new THREE.Color("#5bc0de") },
      uSkyTint: { value: new THREE.Color(spec.skyBot) },
      uSunColor: { value: new THREE.Color(spec.sunColor) },
      uFogColor: { value: new THREE.Color(spec.fogColor) },
      uFogNear: { value: spec.fogNear },
      uFogFar: { value: spec.fogFar },
    },
  });
}

export function createPlungePoolMaterial(
  textures: WaterfallTextureBundle,
  options: WaterfallRenderOptions,
  spec: MapSpec,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: WATERFALL_VERT,
    fragmentShader: POOL_FRAG,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    uniforms: {
      uPoolMap: { value: textures.poolRippleMap },
      uTime: { value: 0 },
      uDualPhase: { value: options.dualPhase ? 1.0 : 0.0 },
      uWaterDeep: { value: new THREE.Color("#145873") },
      uSkyTop: { value: new THREE.Color(spec.skyTop) },
      uSkyBot: { value: new THREE.Color(spec.skyBot) },
      uSunColor: { value: new THREE.Color(spec.sunColor) },
      uFogColor: { value: new THREE.Color(spec.fogColor) },
      uFogNear: { value: spec.fogNear },
      uFogFar: { value: spec.fogFar },
    },
  });
}
