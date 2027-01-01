/**
 * target-frame-logic.ts — منطق سینماتیک فریم، فرار هوشمند، Squash & Stretch سه‌بعدی،
 * پیشگیری از تداخل اهداف با سازه‌های دوطبقه (`resolveTargetElevationClearance`) و چرخش بیلبورد ۳۶۰ درجه (`Phase 3 FPS v8`).
 */

import * as THREE from "three";
import { computeSquashScale, easeOutBack } from "@/lib/game-feel/trauma-math";
import { SceneBridge, TargetSpec } from "../types";
import { DODGE_BASE, DODGE_MAX, DODGE_TRIGGER, DODGE_WAVE_STEP, TARGET_R } from "../constants";
import { MapLayout, getMapLayout } from "../layouts";

export type ScreenHintEntry = SceneBridge["screenHints"][number];
export type ScreenHintSide = ScreenHintEntry["side"];

/** `V6-OPT-1.1`: درون‌یابی اسکالر مقیاس هدف بدون تخصیص `new THREE.Vector3` در هر فریم */
export function lerpTargetScaleScalar(currentScale: number, targetScale: number, dt: number): number {
  return currentScale + (targetScale - currentScale) * Math.min(1, dt * 12);
}

/** محاسبهٔ زاویهٔ افقی (`Yaw`) چرخش بیلبورد هدف به سمت موقعیت لحظه‌ای بازیکن برای خوانایی ۳۶۰ درجه */
export function computeTargetBillboardYaw(
  targetX: number, targetZ: number, camX: number, camZ: number,
): number {
  const dx = camX - targetX, dz = camZ - targetZ;
  if (Math.abs(dx) < 1e-6 && Math.abs(dz) < 1e-6) return 0;
  return Math.atan2(dx, dz);
}

/** تضمین فاصلهٔ عمودی امن هدف از سقف سکوها و پل‌های دوطبقه تا هیچ هدفی داخل سازه‌ها فرو نرود (`Phase 3 FPS v8`) */
export function resolveTargetElevationClearance(
  x: number, rawY: number, z: number, layout: MapLayout,
): number {
  let minY = 1.35;
  const padXZ = TARGET_R + 0.25;
  const clearanceY = TARGET_R + 0.55;
  for (let i = 0; i < layout.boxes.length; i++) {
    const bx = layout.boxes[i]!;
    const hw = bx.hw ?? bx.w * 0.5;
    const hd = bx.hd ?? bx.d * 0.5;
    if (Math.abs(x - bx.x) < hw + padXZ && Math.abs(z - bx.z) < hd + padXZ) {
      minY = Math.max(minY, bx.h + clearanceY);
    }
  }
  return Math.max(rawY, minY);
}

/** `V6-OPT-1.1`: بازاستفاده از شیء ثابت `hintEntry` در `upsertScreenHint` بدون تخصیص شیء جدید در هر فریم */
export function upsertScreenHint(
  b: SceneBridge, hintEntry: ScreenHintEntry,
  x: number, y: number, side: ScreenHintSide,
  isGolden: boolean | undefined, wx: number, wz: number,
): void {
  hintEntry.x = x; hintEntry.y = y; hintEntry.side = side;
  hintEntry.isGolden = isGolden; hintEntry.wx = wx; hintEntry.wz = wz;
  const hints = b.screenHints;
  const existingIdx = hints.findIndex((h) => h.id === hintEntry.id);
  if (existingIdx >= 0) hints[existingIdx] = hintEntry;
  else hints.push(hintEntry);
}

/** `V6-OPT-4.1`: اعمال بازخورد بصری `aimed` روی تابلوی واژه با تغییر آنی `mat.color` و صفر هزینهٔ آپلود بافت */
export function updateTargetLabelMat(
  mat: THREE.MeshBasicMaterial | null, aimed: boolean,
  isGolden: boolean, isDone: boolean, isNext: boolean,
): void {
  if (!mat) return;
  const hex = isGolden
    ? aimed ? 0xffffff : 0xfde68a
    : isDone ? (aimed ? 0xa7f3d0 : 0x6ee7b7)
    : isNext ? (aimed ? 0xfef08a : 0xcffafe)
    : aimed ? 0xfef08a : 0xe2e8f0;
  mat.color.setHex(hex);
}

/** به‌روزرسانی رنگ رینگ سراب/انجماد/نشانه‌گیری در سطح ماژول (رعایت ADR-001) */
export function updateTargetOuterMat(
  mat: THREE.MeshStandardMaterial | null, isGolden: boolean,
  isDone: boolean, isNext: boolean, aimed: boolean,
  isMirageScoped: boolean, isCryoFrozen: boolean,
): void {
  if (!mat) return;
  if (isCryoFrozen) {
    mat.color.set("#38bdf8"); mat.emissive.set("#0284c7"); mat.emissiveIntensity = 1.1;
  } else if (isMirageScoped) {
    mat.color.set("#e879f9"); mat.emissive.set("#c026d3"); mat.emissiveIntensity = 1.25;
  } else {
    const ringColor = isGolden ? "#fde047" : isDone ? "#10b981" : isNext ? "#22d3ee" : aimed ? "#facc15" : "#38bdf8";
    const ringEmissive = isGolden ? "#f59e0b" : isDone ? "#059669" : isNext ? "#0ea5e9" : aimed ? "#f59e0b" : "#0284c7";
    mat.color.set(ringColor); mat.emissive.set(ringEmissive);
    mat.emissiveIntensity = isGolden ? 1.2 : aimed || isNext ? 0.95 : 0.4;
  }
}

export interface TargetFrameRefs {
  group: THREE.Group;
  outerRing: THREE.Mesh | null;
  innerRing: THREE.Mesh | null;
  core: THREE.Mesh | null;
  projVec: THREE.Vector3;
  hintEntry: ScreenHintEntry;
}

/** گام سینماتیک، فرار هوشمند، چرخش بیلبورد ۳۶۰ درجه و Squash & Stretch سه‌بعدی در هر فریم */
export function stepTargetKinematics(
  refs: TargetFrameRefs, spec: TargetSpec, b: SceneBridge, camera: THREE.Camera,
  baseX: number, baseY: number, baseZ: number,
  t: number, spawnProgress: number, dodgeX: number,
  dt: number, timeSlowFactor: number, isCryoFrozen: boolean,
): { nextDodgeX: number; isMirageCandidate: boolean } {
  const { group: g, outerRing, innerRing, core, projVec, hintEntry } = refs;
  const wave = b.wave, aimed = b.aimedId === spec.id, laneX = baseX * b.laneK;
  const layout = getMapLayout(b.mapId);
  const maxArenaX = Math.max(7.8, (layout.bounds?.maxX ?? 8.8) - 1.2);

  let moveX = 0, moveY = Math.sin(t * 1.8) * 0.18, moveZ = 0;
  if (spec.isGolden) {
    moveX = Math.sin(t * 2.2) * Math.min(7.5, maxArenaX * 0.65) * b.laneK;
    moveY = Math.cos(t * 3.1) * 0.32;
  } else if (wave === 2) {
    moveX = Math.sin(t * 1.5) * 0.55;
  } else if (wave === 3) {
    moveX = Math.sin(t * 1.8) * 0.75; moveY = Math.sin(t * 3.6) * 0.34;
  } else if (wave === 4) {
    moveX = Math.cos(t * 1.9) * 0.7; moveY = Math.sin(t * 1.9) * 0.38; moveZ = Math.sin(t * 1.4) * 0.35;
  } else if (wave >= 5) {
    const spd = 1.9 + (wave - 5) * 0.35;
    moveX = Math.sin(t * spd) * 0.95 + Math.cos(t * spd * 1.7) * 0.3;
    moveY = Math.cos(t * spd * 1.3) * 0.42; moveZ = Math.sin(t * spd * 0.9) * 0.45;
  }

  projVec.set(g.position.x, g.position.y, g.position.z).project(camera);
  const ndcX = projVec.x, ndcY = projVec.y, inFront = projVec.z < 1;

  let nextDodgeX = dodgeX;
  if (!spec.isCorrect && !spec.isGolden && wave >= 2 && inFront && !isCryoFrozen) {
    if (Math.hypot(ndcX, ndcY) < DODGE_TRIGGER) {
      const dir = ndcX >= 0 ? 1 : -1;
      const dodgeMult = b.dodgeSpeedMult > 0 ? b.dodgeSpeedMult : 1;
      const dodgeSpeed = (DODGE_BASE + (wave - 2) * DODGE_WAVE_STEP) * b.targetSpeedMult * timeSlowFactor * dodgeMult;
      nextDodgeX = Math.max(-DODGE_MAX, Math.min(DODGE_MAX, dodgeX + dir * dodgeSpeed * dt));
    } else {
      nextDodgeX = dodgeX * Math.max(0, 1 - dt * 1.8);
    }
  }

  let side: ScreenHintSide = null;
  if (!inFront || Math.abs(ndcX) > 0.92 || Math.abs(ndcY) > 0.88) {
    const rx = inFront ? ndcX : -ndcX, ry = inFront ? ndcY : -ndcY;
    side = Math.abs(rx) > Math.abs(ry) ? (rx < 0 ? "left" : "right") : ry < 0 ? "bottom" : "top";
  }

  upsertScreenHint(
    b, hintEntry,
    Math.max(-0.92, Math.min(0.92, inFront ? ndcX : -ndcX)),
    Math.max(-0.85, Math.min(0.85, inFront ? ndcY : -ndcY)),
    side, spec.isGolden, g.position.x, g.position.z,
  );

  const isMirageCandidate =
    !spec.isCorrect && !spec.isGolden && (spec.isMirage === true || (wave >= 4 && spec.laneIndex === 1));
  const mirageGlitchX = isMirageCandidate && b.scoping ? Math.sin(t * 38) * 0.035 : 0;

  const finalX = Math.max(-maxArenaX, Math.min(maxArenaX, laneX + moveX + nextDodgeX + mirageGlitchX));
  const finalZ = baseZ + moveZ;
  g.position.x = finalX;
  g.position.z = finalZ;
  g.position.y = resolveTargetElevationClearance(finalX, baseY + moveY, finalZ, layout);
  g.rotation.y = computeTargetBillboardYaw(finalX, finalZ, camera.position.x, camera.position.z);

  const pop = Math.max(0.05, easeOutBack(spawnProgress));
  const squash = computeSquashScale(spawnProgress, 1.26, 0.79);
  const targetScale = (aimed ? 1.12 : 1) * (spec.isGolden ? 0.88 : 1) * pop;
  const s = lerpTargetScaleScalar(g.scale.z, targetScale, dt);
  g.scale.set(s * squash.scaleX, s * squash.scaleY, s);

  if (outerRing) outerRing.rotation.z += dt * (aimed ? 2.4 : 0.7) * timeSlowFactor;
  if (innerRing) {
    innerRing.rotation.x = 0;
    innerRing.rotation.y = 0;
    innerRing.rotation.z -= dt * 1.15 * timeSlowFactor;
  }
  if (core) {
    core.rotation.y -= dt * 1.5 * timeSlowFactor;
    core.rotation.x += dt * 0.8 * timeSlowFactor;
  }

  return { nextDodgeX, isMirageCandidate };
}
