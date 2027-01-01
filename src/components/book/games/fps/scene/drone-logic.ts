"use client";

/**
 * توابع محاسباتی، بردارها، نگاشت bridge و انیمیشن‌های پهپاد و ریزپهپاد اخلال‌گر
 */

import * as THREE from "three";
import { SceneBridge } from "../types";
import type { EnemyPhase } from "../enemy";
import { EYE_Y } from "../physics";

export const SPAWN_X = [-5.4, 5.4, -3.4, 3.4];
export const SPAWN_Z = -2.2;
export const DRONE_Y = 2.05;
export const CAGE_AIM_Y = EYE_Y - 0.15;

export function writeEnemyPhase(b: SceneBridge, p: EnemyPhase): void {
  b.enemyPhase = p;
}

export function writeEnemyLoS(b: SceneBridge, los: boolean): void {
  b.enemyHasLoS = los;
}

export function writeEnemyPos(b: SceneBridge, x: number, z: number): void {
  b.enemyPos.x = x;
  b.enemyPos.z = z;
}

export function writeJammerPos(b: SceneBridge, x: number, y: number, z: number): void {
  b.jammerPos.x = x;
  b.jammerPos.y = y;
  b.jammerPos.z = z;
}

export function updateTelegraphLaser(
  laser: THREE.Mesh | null,
  fromX: number,
  fromY: number,
  fromZ: number,
  toX: number,
  toY: number,
  toZ: number,
  visible: boolean,
  phaseTime: number,
  upVec: THREE.Vector3,
  dirVec: THREE.Vector3,
): void {
  if (!laser) return;
  if (!visible) {
    laser.visible = false;
    return;
  }
  laser.visible = true;
  laser.position.set((fromX + toX) * 0.5, (fromY + toY) * 0.5, (fromZ + toZ) * 0.5);
  dirVec.set(toX - fromX, toY - fromY, toZ - fromZ);
  const len = Math.max(0.1, dirVec.length());
  laser.scale.set(1, len, 1);
  dirVec.normalize();
  laser.quaternion.setFromUnitVectors(upVec, dirVec);
  const mat = laser.material as THREE.MeshBasicMaterial;
  mat.opacity = 0.35 + Math.abs(Math.sin(phaseTime * 18)) * 0.45;
}

export function animateJammerDrone(
  jammerGroup: THREE.Group | null,
  jammerRing: THREE.Mesh | null,
  b: SceneBridge,
  clockSec: number,
): void {
  if (!jammerGroup) return;
  if (!b.jammerActive) {
    if (jammerGroup.visible) jammerGroup.visible = false;
    return;
  }
  const jx = Math.sin(clockSec * 1.65) * 4.8;
  const jy = 3.25 + Math.cos(clockSec * 2.4) * 0.28;
  const jz = -0.6 + Math.sin(clockSec * 0.9) * 0.6;
  jammerGroup.visible = true;
  jammerGroup.position.set(jx, jy, jz);
  jammerGroup.rotation.y = clockSec * 3.2;
  if (jammerRing) {
    jammerRing.rotation.x = clockSec * 4.5;
    jammerRing.rotation.z = -clockSec * 3.1;
  }
  writeJammerPos(b, jx, jy, jz);
}

export function updateDroneEyeAndAura(
  eye: THREE.MeshStandardMaterial | null,
  aura: THREE.Mesh | null,
  phase: EnemyPhase,
  los: boolean,
  isCryoFrozen: boolean,
  stTime: number,
): void {
  if (eye) {
    if (isCryoFrozen) {
      eye.color.setHex(0x38bdf8);
      eye.emissive.setHex(0x0284c7);
      eye.emissiveIntensity = 1.6;
    } else if (phase === "charge") {
      const pulse = 0.5 + 0.5 * Math.sin(stTime * 22);
      eye.color.setHex(los ? 0xfbbf24 : 0x38bdf8);
      eye.emissive.setHex(los ? 0xf59e0b : 0x0284c7);
      eye.emissiveIntensity = 1.6 + pulse * 1.4;
    } else if (phase === "throw") {
      eye.color.setHex(0xfef08a);
      eye.emissive.setHex(0xfacc15);
      eye.emissiveIntensity = 3.0;
    } else if (phase === "cooldown") {
      eye.color.setHex(0x78350f);
      eye.emissive.setHex(0x451a03);
      eye.emissiveIntensity = 0.35;
    } else {
      eye.color.setHex(los ? 0xd97706 : 0x38bdf8);
      eye.emissive.setHex(los ? 0xb45309 : 0x0369a1);
      eye.emissiveIntensity = 0.95;
    }
  }

  if (aura) {
    const show = phase === "charge" || phase === "throw" || isCryoFrozen;
    aura.visible = show;
    if (show) {
      const k = phase === "throw" ? 1.45 : 1 + 0.22 * Math.sin(stTime * 18);
      aura.scale.setScalar(k);
    }
  }
}
