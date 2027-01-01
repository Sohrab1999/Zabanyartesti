/**
 * combat-vfx-logic.ts — منطق خالص و بدون تخصیص حافظه (`Zero-Allocation`) برای جلوه‌های بصری نبرد (`Phase 3 FPS v10`)
 * شامل:
 * ۱) حلقهٔ موج ضربهٔ اصابت (`Impact Shockwave Ring`) با میرایی سریع در `90ms`،
 * ۲) گام زندهٔ سناریوهای تاکتیکی در صحنه (`Beacon Capture`, `Reactor Defusal`, `Data Core Defense`)،
 * ۳) بروزرسانی ماتریس و رنگ هولوگرام زون تسخیر و ستون هستهٔ راکتور/داده.
 */

import * as THREE from "three";
import { BASE_Z } from "../constants";
import {
  isPlayerInCaptureZone,
  stepBeaconCaptureProgress,
  stepDataCoreDefense,
  stepReactorDefusalTimer,
} from "../scenarios";
import type { SceneBridge } from "../types";

export interface ShockwaveRingState {
  active: boolean;
  life: number;
  x: number;
  y: number;
  z: number;
  color: string;
  lastTracerRef: SceneBridge["tracer"];
}

export function createInitialShockwaveState(): ShockwaveRingState {
  return {
    active: false,
    life: 0,
    x: 0,
    y: 1.5,
    z: 0,
    color: "#fde047",
    lastTracerRef: null,
  };
}

/**
 * گام به‌روزرسانی حلقهٔ موج ضربه در نقطهٔ اصابت گلوله (`tr.to`) با میرایی در ~90ms
 */
export function stepImpactShockwave(
  state: ShockwaveRingState,
  b: SceneBridge,
  ringMesh: THREE.Mesh | null,
  ringMat: THREE.MeshBasicMaterial | null,
  cameraQuat: THREE.Quaternion,
  dt: number,
): void {
  if (b.tracer && b.tracer !== state.lastTracerRef && b.tracer.life >= 0.95) {
    state.lastTracerRef = b.tracer;
    state.active = true;
    state.life = 1.0;
    state.x = b.tracer.to[0];
    state.y = b.tracer.to[1];
    state.z = b.tracer.to[2];
    state.color = b.weaponSynergyActive ? "#fde047" : b.tracer.color;
  }

  if (!state.active || state.life <= 0) {
    if (ringMesh) ringMesh.visible = false;
    return;
  }

  state.life = Math.max(0, state.life - dt * 11.2);
  if (state.life <= 0.02) {
    state.active = false;
    if (ringMesh) ringMesh.visible = false;
    return;
  }

  if (ringMesh && ringMat) {
    ringMesh.visible = true;
    ringMesh.position.set(state.x, state.y, state.z);
    ringMesh.quaternion.copy(cameraQuat);
    const progress = 1 - state.life;
    const scale = 0.22 + progress * 1.45;
    ringMesh.scale.set(scale, scale, 1);
    ringMat.color.set(state.color);
    ringMat.opacity = state.life * 0.85;
  }
}

/**
 * گام شبیه‌سازی زندهٔ سناریوی فعال و بروزرسانی المان‌های سه‌بعدی میدان (حلقهٔ تسخیر بیکن و ستون راکتور/هستهٔ داده)
 */
export function stepScenarioArenaVfx(
  b: SceneBridge,
  dt: number,
  clockSec: number,
  beaconGroup: THREE.Group | null,
  beaconRingMat: THREE.MeshBasicMaterial | null,
  beaconBeamMat: THREE.MeshBasicMaterial | null,
  coreGroup: THREE.Group | null,
  coreCrystalMesh: THREE.Mesh | null,
  coreCrystalMat: THREE.MeshStandardMaterial | null,
  coreRingMesh: THREE.Mesh | null,
): void {
  const scenario = b.activeScenario ?? "beacon-capture";
  const worldZ = BASE_Z + (1 - (b.laneK ?? 1)) * 4.2 + (b.pos?.z ?? 0);
  const inZone = isPlayerInCaptureZone(b.pos?.x ?? 0, b.jumpY ?? 0, worldZ, b.captureZonePos);
  b.inCaptureZone = inZone;

  if (scenario === "beacon-capture") {
    const res = stepBeaconCaptureProgress(b.scenarioProgress ?? 0, inZone, dt);
    b.scenarioProgress = res.progress;
  } else if (scenario === "reactor-defusal" && !b.locked) {
    const res = stepReactorDefusalTimer(b.scenarioTimer ?? 18, dt);
    b.scenarioTimer = res.timerSec;
  } else if (scenario === "data-core-defense" && !b.locked) {
    const res = stepDataCoreDefense(
      b.dataCoreIntegrity ?? 100,
      b.enemyHasLoS,
      b.jammerActive,
      dt,
    );
    b.dataCoreIntegrity = res.integrity;
  }

  // ۱. حلقهٔ هولوگرافیک تسخیر بیکن (Beacon Capture Ring)
  if (beaconGroup) {
    const cz = b.captureZonePos;
    const showBeacon = scenario === "beacon-capture" && Boolean(cz);
    beaconGroup.visible = showBeacon;
    if (showBeacon && cz) {
      beaconGroup.position.set(cz.x, cz.y + 0.05, cz.z);
      beaconGroup.rotation.y = clockSec * (inZone ? 2.6 : 1.1);
      const pulse = 0.75 + Math.sin(clockSec * (inZone ? 9 : 4)) * 0.25;
      const hex = inZone ? "#10b981" : "#38bdf8";
      if (beaconRingMat) {
        beaconRingMat.color.set(hex);
        beaconRingMat.opacity = (inZone ? 0.88 : 0.58) * pulse;
      }
      if (beaconBeamMat) {
        beaconBeamMat.color.set(hex);
        beaconBeamMat.opacity = (inZone ? 0.24 : 0.11) * pulse;
      }
    }
  }

  // ۲. ستون راکتور / هستهٔ داده (Reactor & Data Core Pylon)
  if (coreGroup) {
    const showCore = scenario === "reactor-defusal" || scenario === "data-core-defense";
    coreGroup.visible = showCore;
    if (showCore) {
      const isReactor = scenario === "reactor-defusal";
      const urgent = isReactor
        ? (b.scenarioTimer ?? 18) <= 6.0
        : (b.dataCoreIntegrity ?? 100) <= 35;
      const spinSpeed = urgent ? 3.8 : 1.6;
      if (coreCrystalMesh) {
        coreCrystalMesh.rotation.y = clockSec * spinSpeed;
        coreCrystalMesh.rotation.x = Math.sin(clockSec * 2.2) * 0.35;
        coreCrystalMesh.position.y = 1.45 + Math.sin(clockSec * 3.2) * 0.12;
      }
      if (coreRingMesh) {
        coreRingMesh.rotation.z = -clockSec * (spinSpeed * 0.8);
        coreRingMesh.rotation.x = Math.PI / 2 + Math.cos(clockSec * 1.8) * 0.28;
      }
      if (coreCrystalMat) {
        const hex = urgent ? "#ef4444" : isReactor ? "#f97316" : "#06b6d4";
        coreCrystalMat.color.set(hex);
        coreCrystalMat.emissive.set(hex);
        coreCrystalMat.emissiveIntensity = urgent
          ? 1.1 + Math.sin(clockSec * 14) * 0.5
          : 0.65 + Math.sin(clockSec * 4) * 0.2;
      }
    }
  }
}
