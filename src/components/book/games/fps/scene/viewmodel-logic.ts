/**
 * viewmodel-logic.ts — منطق بدون تخصیص حافظه (Zero-Allocation) برای مدل اسلحهٔ اول‌شخص،
 * بافت میکرو-گرین فلز برس‌خورده، میرایی خودکار شعلهٔ سر لوله (`stepMuzzleFlashDecay`)،
 * چراغ‌قوهٔ تاکتیکی سر سلاح (`computeTacticalFlashlightState`) و پرتو گلوله (`Phase 3 FPS v10`).
 */

import * as THREE from "three";
import { SceneBridge, WeaponId } from "../types";
import { WEAPON_SKINS, WEAPONS } from "../weapons";

export const WEAPON_IDS: readonly WeaponId[] = ["rifle", "smg", "shotgun", "sniper"];
export const _rigOffset = new THREE.Vector3();

let _weaponMetalBumpTex: THREE.DataTexture | null = null;

export function buildWeaponBrushedMetalBump(): THREE.DataTexture {
  if (_weaponMetalBumpTex) return _weaponMetalBumpTex;
  const w = 64, h = 64;
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const streak = Math.sin(y * 1.9) * 18;
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const n = Math.sin(x * 19.3 + y * 97.1) * 43758.5453;
      const grain = (n - Math.floor(n) - 0.5) * 24;
      const v = Math.max(0, Math.min(255, Math.round(128 + streak + grain)));
      data[idx] = v; data[idx + 1] = v; data[idx + 2] = v; data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.needsUpdate = true;
  _weaponMetalBumpTex = tex;
  return tex;
}

const COMBO_EMISSIVE_HEX = [
  0x000000, 0x0ea5e9, 0x22d3ee, 0xa855f7, 0xf59e0b, 0xfbbf24,
] as const;

export function computeWeaponRigOffset(
  lx: number, ly: number, lz: number, cameraQuat: THREE.Quaternion,
): THREE.Vector3 {
  return _rigOffset.set(lx, ly, lz).applyQuaternion(cameraQuat);
}

export function stepMuzzleFlashDecay(b: SceneBridge, dt: number): number {
  if (b.muzzle <= 0) {
    b.muzzle = 0;
    return 0;
  }
  b.muzzle = Math.max(0, b.muzzle - dt * 18);
  if (b.muzzle < 0.02) b.muzzle = 0;
  return b.muzzle;
}

/** محاسبهٔ وضعیت و شدت چراغ‌قوهٔ تاکتیکی سر سلاح (`Tactical Weapon SpotLight` — `Phase 3 FPS v10`) */
export function computeTacticalFlashlightState(
  b: Pick<SceneBridge, "mapId" | "activeScenario" | "scoping" | "weaponSynergyActive">,
): { enabled: boolean; intensity: number; angle: number; distance: number; color: string } {
  const isBlackout = b.activeScenario === "blackout-ops";
  const isDarkMap = b.mapId === "cyber" || b.mapId === "orbital" || b.mapId === "snow" || b.mapId === "nexus";
  const enabled = isBlackout || isDarkMap;
  const intensity = isBlackout ? 3.8 : isDarkMap ? 1.85 : 0.75;
  const angle = b.scoping ? 0.28 : 0.44;
  const distance = isBlackout ? 36 : 28;
  const color = b.weaponSynergyActive ? "#e0f2fe" : "#f8fafc";
  return { enabled, intensity, angle, distance, color };
}

export function applyWeaponMaterialState(
  bodyMat: THREE.MeshStandardMaterial | null,
  accMat: THREE.MeshStandardMaterial | null,
  comboCount: number,
  pulse: number,
  weaponId: WeaponId,
  skinId: SceneBridge["skinId"],
): void {
  const wSpec = WEAPONS[weaponId] ?? WEAPONS.rifle;
  const skin = WEAPON_SKINS[skinId] ?? WEAPON_SKINS.standard;
  const bodyHex = skin.bodyColor ?? wSpec.bodyColor;
  const accHex = skin.accentColor ?? wSpec.accentColor;
  const tier = Math.min(COMBO_EMISSIVE_HEX.length - 1, Math.max(0, comboCount - 1));
  const comboHex = COMBO_EMISSIVE_HEX[tier] ?? 0x000000;

  if (bodyMat) {
    bodyMat.color.set(bodyHex).multiplyScalar(0.8);
    bodyMat.metalness = skin.metalness * 0.85;
    bodyMat.roughness = Math.max(0.36, skin.roughness);
    if (tier > 0) {
      bodyMat.emissive.setHex(comboHex);
      bodyMat.emissiveIntensity = Math.min(0.14, tier * 0.022 * pulse + skin.emissiveBase * 0.15);
    } else {
      bodyMat.emissive.set(skin.emissiveColor);
      bodyMat.emissiveIntensity = Math.min(0.08, skin.emissiveBase * 0.2);
    }
  }

  if (accMat) {
    accMat.color.set(accHex);
    accMat.metalness = Math.min(0.96, skin.metalness + 0.06);
    accMat.roughness = Math.max(0.14, skin.roughness - 0.08);
    if (tier > 0) {
      accMat.emissive.setHex(comboHex);
      accMat.emissiveIntensity = Math.min(0.38, (0.12 + tier * 0.05) * pulse);
    } else if (skin.emissiveBase > 0) {
      accMat.emissive.set(skin.emissiveColor);
      accMat.emissiveIntensity = Math.min(0.24, skin.emissiveBase * 0.65);
    } else {
      accMat.emissive.setHex(0x000000);
      accMat.emissiveIntensity = 0;
    }
  }
}

export function stepWeaponReloadAnim(
  b: SceneBridge, dt: number, reloadMs: number,
): { reloadDipY: number; reloadRollX: number; reloadRollZ: number; magOffsetY: number } {
  let reloadDipY = 0, reloadRollX = 0, reloadRollZ = 0, magOffsetY = -0.11;
  if (b.reloadAnim > 0) {
    b.reloadAnim = Math.max(0, b.reloadAnim - dt);
    const totalReloadSec = reloadMs / 1000;
    const progress = Math.max(0, Math.min(1, 1 - b.reloadAnim / Math.max(0.2, totalReloadSec)));
    if (progress < 0.32) {
      const p = progress / 0.32;
      reloadDipY = -0.08 * p; reloadRollZ = 0.38 * p; reloadRollX = -0.22 * p;
      magOffsetY = -0.11 - 0.18 * p;
    } else if (progress < 0.72) {
      const p = (progress - 0.32) / 0.4;
      reloadDipY = -0.08 - Math.sin(p * Math.PI) * 0.05;
      reloadRollZ = 0.38; reloadRollX = -0.22 - Math.sin(p * Math.PI) * 0.18;
      magOffsetY = -0.29 + 0.18 * p;
    } else {
      const p = (progress - 0.72) / 0.28;
      const inv = 1 - p;
      reloadDipY = -0.08 * inv; reloadRollZ = 0.38 * inv;
      reloadRollX = -0.22 * inv + Math.sin(p * Math.PI) * 0.12;
      magOffsetY = -0.11;
    }
  } else {
    b.reloadAnim = 0;
  }
  return { reloadDipY, reloadRollX, reloadRollZ, magOffsetY };
}

/** به‌روزرسانی مش پرتو سه‌بعدی گلوله (`Bullet Tracer Beam`) با میرایی سریع در `90ms` (`Phase 3 FPS v10`) */
export function stepBulletTracerMesh(
  b: SceneBridge, m: THREE.Mesh, mat: THREE.MeshBasicMaterial, dt: number,
  upVec: THREE.Vector3, startVec: THREE.Vector3, endVec: THREE.Vector3, dirVec: THREE.Vector3,
): void {
  const tr = b.tracer;
  if (!tr || tr.life <= 0) {
    m.visible = false;
    return;
  }
  tr.life = Math.max(0, tr.life - dt * 11.0);
  startVec.set(tr.from[0], tr.from[1], tr.from[2]);
  endVec.set(tr.to[0], tr.to[1], tr.to[2]);
  dirVec.subVectors(endVec, startVec);
  const len = dirVec.length();
  if (len < 0.05) {
    m.visible = false;
    return;
  }
  m.visible = true;
  m.position.copy(startVec).addScaledVector(dirVec, 0.5);
  const thickness = 1 + (1 - tr.life) * 0.9;
  m.scale.set(thickness, len, thickness);
  m.quaternion.setFromUnitVectors(upVec, dirVec.normalize());
  mat.color.set(tr.color);
  mat.opacity = tr.life * 0.92;
}
