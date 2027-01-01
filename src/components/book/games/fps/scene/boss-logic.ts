/**
 * Boss Frame & Shader Logic — شیدر GLSL سپر هولوگرافیک شش‌ضلعی (`V5-FPS-2.1`) و منطق حلقهٔ فریم رئیس واژه (`V6-OPT-1.4`).
 *
 * تفکیک‌شده از `scene/boss.tsx` برای رعایت سقف حجم فایل (≤۲۰۰ خط) و قابلیت تست مستقیم.
 * همهٔ جهش‌های THREE در توابع ماژول‌سطح انجام می‌شوند تا قانون React Compiler (`react-hooks/immutability`) رعایت شود.
 */

import * as THREE from "three";
import { BOSS_META } from "../boss";
import type { BossKind, SceneBridge } from "../types";

export const BOSS_Y = 3.55;
export const BOSS_Z = -1.35;

const SHIELD_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const SHIELD_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uHitRipple;
  uniform vec3 uColor;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec2 vUv;

  float hexGrid(vec2 p) {
    p *= vec2(14.0, 8.0);
    vec2 g = abs(fract(p - 0.5) - 0.5);
    float edge = smoothstep(0.42, 0.49, max(g.x, g.y));
    return edge;
  }

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = pow(1.0 - abs(dot(viewDir, normal)), 2.5);
    float grid = hexGrid(vUv + vec2(uTime * 0.06, sin(uTime * 0.4) * 0.04));
    float ripple = sin(vUv.y * 28.0 - uTime * 9.0) * 0.5 + 0.5;
    float alpha = clamp(fresnel * 0.72 + grid * 0.28 + uHitRipple * ripple * 0.55, 0.08, 0.88);
    vec3 col = mix(uColor, vec3(1.0, 0.95, 0.8), uHitRipple * 0.65 + grid * 0.25);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function createHexShieldMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: SHIELD_VERT,
    fragmentShader: SHIELD_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uHitRipple: { value: 0 },
      uColor: { value: new THREE.Color("#a855f7") },
    },
  });
}

/** تابع ماژول‌سطح برای اعمال ترنسفورم و شیدر رئیس در هر فریم با آرایهٔ پایدار `hydraOrbs` (`V6-OPT-1.4`) */
export function animateBossGroup(
  g: THREE.Group,
  coreMat: THREE.MeshStandardMaterial | null,
  shieldDome: THREE.Mesh | null,
  shieldMat: THREE.ShaderMaterial,
  ringA: THREE.Mesh | null,
  ringB: THREE.Mesh | null,
  ringC: THREE.Mesh | null,
  hydraOrbs: ReadonlyArray<THREE.Mesh | null>,
  shockwaveMesh: THREE.Mesh | null,
  t: number,
  shields: number,
  bossKind: BossKind,
  shockwaveRadius: number,
  hitRipple: number,
  targetX: number,
): void {
  g.visible = true;
  g.position.x += (targetX - g.position.x) * 0.22;
  g.position.y = BOSS_Y + Math.sin(t * 2.1) * 0.14;
  g.rotation.y = t * 0.75;

  const meta = BOSS_META[bossKind] ?? BOSS_META.sentinel;

  shieldMat.uniforms.uTime!.value = t;
  shieldMat.uniforms.uHitRipple!.value = hitRipple;
  (shieldMat.uniforms.uColor!.value as THREE.Color).setHex(meta.colorHex);
  if (shieldDome) {
    shieldDome.visible = shields > 0;
    const domeScale = 1 + hitRipple * 0.14 + Math.sin(t * 4) * 0.02;
    shieldDome.scale.setScalar(domeScale);
  }

  const showRings = bossKind !== "hydra";
  if (ringA) {
    ringA.visible = showRings && shields >= 1;
    ringA.rotation.x = t * 1.4;
    ringA.rotation.z = t * 0.6;
  }
  if (ringB) {
    ringB.visible = showRings && shields >= 2;
    ringB.rotation.y = -t * 1.65;
    ringB.rotation.x = Math.PI / 3 + t * 0.5;
  }
  if (ringC) {
    ringC.visible = showRings && shields >= 3;
    ringC.rotation.z = -t * 1.9;
    ringC.rotation.y = Math.PI / 4 + t * 0.7;
  }

  for (let i = 0; i < hydraOrbs.length; i++) {
    const orb = hydraOrbs[i];
    if (!orb) continue;
    const active = bossKind === "hydra" && shields >= i + 1;
    orb.visible = active;
    if (active) {
      const ang = t * 2.4 + (i * Math.PI * 2) / 3;
      orb.position.set(
        Math.cos(ang) * 1.35,
        Math.sin(ang * 1.5) * 0.35,
        Math.sin(ang) * 0.85,
      );
    }
  }

  if (coreMat) {
    const vulnerable = shields <= 0;
    coreMat.color.setHex(vulnerable ? 0xef4444 : meta.colorHex);
    coreMat.emissive.setHex(vulnerable ? 0xfbbf24 : meta.emissiveHex);
    coreMat.emissiveIntensity = vulnerable ? 2.4 + Math.sin(t * 9) * 0.6 : 1.15;
  }

  if (shockwaveMesh) {
    if (shockwaveRadius > 0.05) {
      shockwaveMesh.visible = true;
      shockwaveMesh.scale.set(shockwaveRadius, shockwaveRadius, 1);
      const mat = shockwaveMesh.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.85 * (1 - shockwaveRadius / 12.5));
    } else {
      shockwaveMesh.visible = false;
    }
  }
}

export function writeBossShockwave(b: SceneBridge, radius: number, hit: boolean): void {
  b.bossShockwaveRadius = radius;
  if (hit) b.bossShockwaveHit = true;
}

export function decayShieldRipple(b: SceneBridge, dt: number, triggerRipple: boolean): number {
  if (triggerRipple) {
    b.bossShieldHitRipple = 1.0;
  }
  b.bossShieldHitRipple = Math.max(0, b.bossShieldHitRipple - dt * 2.5);
  return b.bossShieldHitRipple;
}
