/**
 * Input Fire & Reticle Aim Logic — منطق خالص شلیک، پراکندگی اپتیکی ADS، شلیک پیوسته (`triggerHeld`)،
 * بالستیک اسکیل `fps-shooter` (دقت تیر اول، توزیع مخروطی دیسکی، ساچمه‌های شاتگان و لگد الگو‌محور)،
 * Raycast برخورد، محاسبهٔ مسافت هدف زیر رتیکل (`aimedDistanceMeters`) و هماهنگی سلاح-نقشه (`Weapon-Map Synergy`).
 */

import * as THREE from "three";
import {
  applyWeaponShotBallistics, computeRangeFalloffMultiplier,
  computeShotSpreadRad, generateShotgunPelletOffsets, sampleConeSpread,
} from "../ballistics";
import { BASE_Z, TARGET_R } from "../constants";
import { getOpticProfile } from "../optics";
import { BurstApi, SceneBridge } from "../types";
import { evaluateShotRangeSynergy, getWeaponMapSynergyProfile } from "../weapon-map-synergy";
import { WEAPONS } from "../weapons";

export type HitHandler = (id: string, isHeadshot?: boolean) => void;

export const _tapNdc = new THREE.Vector2();
export const _aimNdc = new THREE.Vector2();
export const _muzzleWorld = new THREE.Vector3();
export const _hitWorldPos = new THREE.Vector3();
export const _targetWorldPos = new THREE.Vector3();
export const _missPos = new THREE.Vector3();
export const _aimCheckWorldPos = new THREE.Vector3();
export const _aimToCenter = new THREE.Vector3();

const _visibleMeshes: THREE.Mesh[] = [];

export function isMeshHierarchyVisible(obj: THREE.Object3D | null | undefined): boolean {
  let cur: THREE.Object3D | null | undefined = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

export function filterVisibleRegistryMeshes(meshes: THREE.Mesh[], out: THREE.Mesh[] = _visibleMeshes): THREE.Mesh[] {
  out.length = 0;
  for (let i = 0; i < meshes.length; i++) {
    const m = meshes[i];
    if (m && isMeshHierarchyVisible(m)) out.push(m);
  }
  return out;
}

export function getEffectiveHitRadius(mesh: THREE.Mesh): number {
  const explicit = mesh.userData?.hitRadius;
  if (typeof explicit === "number" && explicit > 0) {
    const pScale = mesh.parent ? Math.max(mesh.parent.scale.x, mesh.parent.scale.y, mesh.parent.scale.z) : 1;
    return explicit * (pScale > 0 ? pScale : 1);
  }
  const geo = mesh.geometry;
  if (geo) {
    if (!geo.boundingSphere) geo.computeBoundingSphere();
    if (geo.boundingSphere && geo.boundingSphere.radius > 0) {
      const mScale = Math.max(mesh.scale.x, mesh.scale.y, mesh.scale.z);
      const pScale = mesh.parent ? Math.max(mesh.parent.scale.x, mesh.parent.scale.y, mesh.parent.scale.z) : 1;
      return geo.boundingSphere.radius * (mScale > 0 ? mScale : 1) * (pScale > 0 ? pScale : 1);
    }
  }
  return TARGET_R * 1.25;
}

export function stepContinuousTriggerFire(b: SceneBridge, fireFn: () => void): boolean {
  if (!b.triggerHeld || b.locked) return false;
  fireFn();
  return true;
}

/** اجرای شلیک سلاح با بالستیک `fps-shooter` (دقت تیر اول، ساچمه‌های شاتگان، افت برد و لگد الگو‌محور) */
export function executeFireShot(
  b: SceneBridge,
  camera: THREE.PerspectiveCamera,
  raycaster: THREE.Raycaster,
  ndcPoint: THREE.Vector2,
  meshes: THREE.Mesh[],
  burstApi: BurstApi | null,
  onHit: HitHandler,
  onEmptyShot: () => void,
  canShoot: () => boolean,
): void {
  if (b.locked || !canShoot()) return;

  const w = WEAPONS[b.weaponId] ?? WEAPONS.rifle;
  const optic = getOpticProfile(b.weaponId);
  const synergy = getWeaponMapSynergyProfile(b.mapId, b.weaponId);
  b.weaponSynergyActive = synergy.active;

  const moveSpd = Math.hypot(b.vel.x, b.vel.z);
  const crouchOrSlide = (b.crouchAmt ?? 0) > 0.45 || b.slideTimer > 0;
  const spreadRad = computeShotSpreadRad({
    weapon: w, moveSpeed: moveSpd, crouchOrSlide, scoping: b.scoping,
    holdingBreath: Boolean(b.holdingBreath), adsSpreadMult: optic.adsSpreadMult,
    synergyMoveSpreadMult: synergy.moveSpreadMult,
    burstShotIndex: b.burstShotIndex ?? 0, bloomAccum: b.bloomAccum ?? 0,
  });

  const recoilMult = (b.scoping ? optic.adsRecoilMult * (b.holdingBreath ? 0.72 : 1) : 1) * synergy.recoilMult;
  const { pitchKick, yawKick } = applyWeaponShotBallistics(b, w, recoilMult);
  b.recoil = Math.min(1, b.recoil + w.recoilKick * 0.38 * recoilMult);
  b.muzzle = 1;
  b.pitch = Math.min(0.62, b.pitch + pitchKick);
  b.yaw += yawKick;

  _muzzleWorld.set(b.scoping ? 0 : 0.27, b.scoping ? -0.17 : -0.24, -0.58).applyQuaternion(camera.quaternion).add(camera.position);

  const visibleMeshes = filterVisibleRegistryMeshes(meshes);
  const rays = w.id === "shotgun" ? generateShotgunPelletOffsets(spreadRad) : [sampleConeSpread(spreadRad)];

  let bestHit: THREE.Intersection | null = null;
  for (let i = 0; i < rays.length; i++) {
    const off = rays[i]!;
    _aimNdc.set(ndcPoint.x + off.dx, ndcPoint.y + off.dy);
    raycaster.setFromCamera(_aimNdc, camera);
    const hits = raycaster.intersectObjects(visibleMeshes, false);
    if (hits[0]) { bestHit = hits[0]; break; }
  }

  if (bestHit) {
    const hitId = bestHit.object.userData.id as string | undefined;
    _hitWorldPos.copy(bestHit.point);
    bestHit.object.getWorldPosition(_targetWorldPos);
    const isHeadshot = _hitWorldPos.y - _targetWorldPos.y > 0.22;
    const shotDist = Math.round(bestHit.distance * 10) / 10;
    b.lastShotDistance = shotDist;
    b.lastFalloffMult = computeRangeFalloffMultiplier(b.weaponId, shotDist);

    const worldZ = BASE_Z + (1 - (b.laneK ?? 1)) * 4.2 + (b.pos?.z ?? 0);
    const shotSynergy = evaluateShotRangeSynergy({
      mapId: b.mapId, weaponId: b.weaponId, distanceMeters: shotDist,
      playerX: b.pos?.x ?? 0, playerJumpY: b.jumpY ?? 0, playerWorldZ: worldZ,
      isMovingFast: moveSpd > 2.2 || b.slideTimer > 0, inCaptureZone: Boolean(b.inCaptureZone),
    });
    if (shotSynergy.medal) b.lastTacticalMedal = shotSynergy.medal;

    if (hitId !== "cage" && hitId !== "jammer") {
      const goldenSpark = isHeadshot || b.comboCount >= 3 || shotSynergy.synergyActive ? 0xfbbf24 : undefined;
      burstApi?.fire(_hitWorldPos, isHeadshot ? 1.35 : 1.0, goldenSpark);
    }
    b.tracer = { from: [_muzzleWorld.x, _muzzleWorld.y, _muzzleWorld.z], to: [_hitWorldPos.x, _hitWorldPos.y, _hitWorldPos.z], life: 1, color: w.tracerColor };
    if (hitId) onHit(hitId, isHeadshot);
  } else {
    _aimNdc.set(ndcPoint.x + rays[0]!.dx, ndcPoint.y + rays[0]!.dy);
    raycaster.setFromCamera(_aimNdc, camera);
    raycaster.ray.at(12, _missPos);
    burstApi?.fire(_missPos, 0.35);
    b.tracer = { from: [_muzzleWorld.x, _muzzleWorld.y, _muzzleWorld.z], to: [_missPos.x, _missPos.y, _missPos.z], life: 1, color: w.tracerColor };
    onEmptyShot();
  }
}

export function updateAimedTarget(
  b: SceneBridge,
  tapMode: boolean,
  raycaster: THREE.Raycaster,
  center: THREE.Vector2,
  camera: THREE.Camera,
  meshes: THREE.Mesh[],
): void {
  if (tapMode) { b.aimedId = null; b.aimedDistanceMeters = null; return; }
  raycaster.setFromCamera(center, camera);
  const ray = raycaster.ray;
  let bestId: string | null = null, bestDist = Infinity;

  for (let i = 0; i < meshes.length; i++) {
    const m = meshes[i];
    if (!m || !isMeshHierarchyVisible(m)) continue;
    const id = m.userData?.id as string | undefined;
    if (!id) continue;
    m.getWorldPosition(_aimCheckWorldPos);
    _aimToCenter.subVectors(_aimCheckWorldPos, ray.origin);
    const proj = _aimToCenter.dot(ray.direction);
    if (proj <= 0 || proj >= bestDist) continue;
    const r = getEffectiveHitRadius(m);
    if (ray.distanceSqToPoint(_aimCheckWorldPos) <= r * r) { bestDist = proj; bestId = id; }
  }
  b.aimedId = bestId;
  b.aimedDistanceMeters = bestId && Number.isFinite(bestDist) ? Math.round(bestDist * 10) / 10 : null;
}
