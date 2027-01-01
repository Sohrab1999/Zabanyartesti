/**
 * Physics — موتور حرکت اول‌شخص، ادغام Coyote Time، پرش دوگانه، صعود پلکانی
 * و کج شدن پویا و مستقل از نرخ فریم دوربین حین استریف/اسلاید (`computeDynamicCameraRoll` — `Phase 3 FPS v10`).
 */

import * as THREE from "three";
import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import { SceneBridge } from "./types";
import {
  ACCEL, CROUCH_EYE, CROUCH_MULT, GRAVITY, JUMP_V, MOVE_SPEED,
  SPRINT_FOV_KICK, SPRINT_MULT, SPRINT_SPEED_RATIO, STOP_ACCEL,
} from "./constants";
import { stepWeaponBloomAndRecoil } from "./ballistics";
import { getMapLayout } from "./layouts";
import { computeScopedTargetFov, getActiveZoomMagnification, stepScopeBreath } from "./optics";
import {
  CROUCH_EYE_DROP, DASH_DURATION, DASH_SPEED, DEFAULT_WORLD_BOUNDS,
  PILLAR_HALF, PLAYER_R, SLIDE_DURATION, SLIDE_INITIAL_BOOST,
  STEP_UP_TOLERANCE, WORLD_BOUNDS, getPillars, groundHeightAt,
  isBoxWalkable, pushOutOfBox, resolveHorizontal, triggerTacticalDash,
  triggerTacticalSlide, wrapAngleRad,
} from "./physics-collision";
import { queuePlayerJump } from "./physics-jump";
import { applySpeedBoostStrips } from "./speed-boost-strips";

export {
  CROUCH_EYE_DROP, DASH_DURATION, DASH_SPEED, DEFAULT_WORLD_BOUNDS,
  PILLAR_HALF, PLAYER_R, SLIDE_DURATION, SLIDE_INITIAL_BOOST,
  STEP_UP_TOLERANCE, WORLD_BOUNDS, getPillars, groundHeightAt,
  isBoxWalkable, pushOutOfBox, queuePlayerJump, resolveHorizontal,
  triggerTacticalDash, triggerTacticalSlide, wrapAngleRad,
};

export const EYE_Y = 1.7;
export const BASE_Z = 7.0;

/** محاسبهٔ زاویهٔ کج شدن پویا دوربین بر اساس فرمول مستقل از نرخ فریم `1 - Math.exp(-rate * dt)` */
export function computeDynamicCameraRoll(
  b: Pick<SceneBridge, "slideTimer" | "dashTimer" | "dashDir" | "leanAmt" | "scoping">,
  strafeInput: number,
  dt: number,
  prevRoll = 0,
): number {
  const strafeTilt = b.scoping ? -strafeInput * 0.008 : -strafeInput * 0.026;
  const slideTilt = b.slideTimer > 0 ? 0.048 : 0;
  const dashTilt = b.dashTimer > 0 ? -(b.dashDir?.x ?? 0) * 0.042 : 0;
  const targetRoll = strafeTilt + slideTilt + dashTilt - (b.leanAmt ?? 0) * 0.085;
  return prevRoll + (targetRoll - prevRoll) * (1 - Math.exp(-14 * Math.max(0.001, dt)));
}

export function stepPlayer(
  b: SceneBridge,
  camera: THREE.PerspectiveCamera,
  baseFov: number,
  weaponFovDelta: number,
  rawDelta: number,
  nowMs = 0,
): void {
  const dt = Math.min(rawDelta, 0.05);
  const layout = getMapLayout(b.mapId);
  const baseZ = BASE_Z + (1 - b.laneK) * 4.2;

  let mx = (b.keys.d ? 1 : 0) - (b.keys.a ? 1 : 0) + b.joyVec.x;
  let mz = (b.keys.s ? 1 : 0) - (b.keys.w ? 1 : 0) + b.joyVec.y;
  const len = Math.hypot(mx, mz);
  if (len > 1) { mx /= len; mz /= len; }

  const cy = Math.cos(b.yaw), sy = Math.sin(b.yaw);
  const wx = mx * cy + mz * sy, wz = -mx * sy + mz * cy;

  const crouchTarget = b.keys.c || b.slideTimer > 0 ? 1 : 0;
  b.crouchAmt += (crouchTarget - b.crouchAmt) * Math.min(1, dt * 12);
  b.leanAmt += (b.leanTarget - b.leanAmt) * Math.min(1, dt * 12);
  if (b.teleportFlash > 0) b.teleportFlash = Math.max(0, b.teleportFlash - dt * 2.5);

  const speedMult = b.dodgeSpeedMult || 1;
  if (b.locked) {
    const lockDecay = Math.exp(-16 * dt);
    b.vel.x = Math.abs(b.vel.x * lockDecay) < 0.02 ? 0 : b.vel.x * lockDecay;
    b.vel.z = Math.abs(b.vel.z * lockDecay) < 0.02 ? 0 : b.vel.z * lockDecay;
  } else if (b.dashTimer > 0) {
    b.dashTimer = Math.max(0, b.dashTimer - dt);
    b.vel.x = b.dashDir.x * DASH_SPEED * speedMult;
    b.vel.z = b.dashDir.z * DASH_SPEED * speedMult;
  } else if (b.slideTimer > 0) {
    b.slideTimer = Math.max(0, b.slideTimer - dt);
    b.vel.x *= 1 - Math.min(1, dt * 2.4);
    b.vel.z *= 1 - Math.min(1, dt * 2.4);
  } else {
    const mult = b.keys.c ? CROUCH_MULT : b.keys.shift && !b.scoping && len > 0.1 ? SPRINT_MULT : b.scoping ? 0.82 : 1.0;
    const maxSpd = MOVE_SPEED * mult * speedMult;
    const k = 1 - Math.exp(-(len > 0.01 ? ACCEL : STOP_ACCEL) * dt);
    b.vel.x += (wx * maxSpd - b.vel.x) * k;
    b.vel.z += (wz * maxSpd - b.vel.z) * k;
  }

  const bounds = layout.bounds ?? DEFAULT_WORLD_BOUNDS;
  const nx = Math.max(bounds.minX, Math.min(bounds.maxX, b.pos.x + b.vel.x * dt));
  const nz = Math.max(bounds.minZ, Math.min(bounds.maxZ, b.pos.z + b.vel.z * dt));
  const resolved = resolveHorizontal(nx, baseZ + nz, b.mapId, b.jumpY, b.crateStates);
  b.pos.x = resolved.x;
  b.pos.z = Math.max(bounds.minZ, Math.min(bounds.maxZ, resolved.wz - baseZ));

  const playerWorldX = b.pos.x, playerWorldZ = baseZ + b.pos.z;
  const floorY = groundHeightAt(playerWorldX, playerWorldZ, b.jumpY, layout);

  const prevVy = b.jumpVy;
  if (b.jumpY > floorY || b.jumpVy !== 0) {
    b.jumpY += b.jumpVy * dt;
    b.jumpVy -= GRAVITY * dt;
    if (b.jumpY <= floorY && b.jumpVy <= 0) {
      b.jumpY = floorY;
      if (prevVy < -3.2) b.landKick = Math.min(0.24, Math.abs(prevVy) * 0.025);
      b.jumpVy = 0;
    }
  }

  if (Math.abs(b.jumpY - floorY) < 0.05 && b.jumpVy <= 0.01) {
    b.isGrounded = true;
    b.airJumpsLeft = 1;
    if (b.jumpBufferTimer > 0) queuePlayerJump(b);
    else b.coyoteTimer = 0.12;
  } else {
    b.isGrounded = false;
    b.coyoteTimer = Math.max(0, b.coyoteTimer - dt);
    b.jumpBufferTimer = Math.max(0, b.jumpBufferTimer - dt);
  }

  if (b.jumpVy <= 0.1) {
    for (let i = 0; i < layout.jumpPads.length; i++) {
      const pad = layout.jumpPads[i]!;
      const padY = pad.y ?? 0;
      if (Math.abs(b.jumpY - padY) > 0.22) continue;
      const dx = playerWorldX - pad.x, dz = playerWorldZ - pad.z;
      if (dx * dx + dz * dz <= 0.75 * 0.75) {
        b.jumpVy = (pad.boostVy ?? JUMP_V * 1.95) * (b.jumpMult || 1);
        b.jumpY = Math.max(b.jumpY, padY + 0.05);
        if (pad.boostVx) b.vel.x = pad.boostVx;
        if (pad.boostVz) b.vel.z = pad.boostVz;
        break;
      }
    }
  }

  applySpeedBoostStrips(b, playerWorldX, playerWorldZ, b.mapId, nowMs);

  if (layout.teleporters && nowMs >= b.teleportCdUntil) {
    for (let i = 0; i < layout.teleporters.length; i++) {
      const tp = layout.teleporters[i]!;
      const dx = playerWorldX - tp.x, dz = playerWorldZ - tp.z;
      if (dx * dx + dz * dz <= 0.75 * 0.75) {
        b.pos.x = tp.targetX;
        b.pos.z = Math.max(bounds.minZ, Math.min(bounds.maxZ, tp.targetZ - baseZ));
        if (typeof tp.targetY === "number") { b.jumpY = tp.targetY; b.jumpVy = 0; }
        b.teleportCdUntil = nowMs + 3000;
        b.teleportFlash = 1;
        break;
      }
    }
  }

  if (b.landKick > 0) b.landKick = Math.max(0, b.landKick - dt * 1.4);

  const hSpd = Math.hypot(b.vel.x, b.vel.z);
  const grounded = b.isGrounded && b.slideTimer <= 0 && b.dashTimer <= 0;
  if (hSpd > 0.25 && grounded) b.walkPhase += dt * (4.5 + hSpd * 0.9);

  const breath = stepScopeBreath(b, dt, nowMs * 0.001);
  stepWeaponBloomAndRecoil(b, dt, nowMs * 0.001);
  const bobY = grounded ? Math.sin(b.walkPhase * 2) * 0.032 * Math.min(1, hSpd / MOVE_SPEED) : 0;
  const leanX = b.leanAmt * 0.38;
  const shake = globalFeedbackBus.stepFrame(dt);
  const shakeWorldX = shake.offsetX * 0.011, shakeWorldY = shake.offsetY * 0.011;

  camera.position.set(
    b.pos.x + (leanX + shakeWorldX) * cy,
    EYE_Y + b.jumpY - b.crouchAmt * CROUCH_EYE - b.landKick + bobY + shakeWorldY,
    baseZ + b.pos.z - (leanX + shakeWorldX) * sy,
  );

  camera.rotation.order = "YXZ";
  const smoothRoll = computeDynamicCameraRoll(b, mx, dt, camera.rotation.z);
  camera.rotation.set(b.pitch + breath.swayPitch, b.yaw + breath.swayYaw, smoothRoll + shake.rollRad * 0.65);

  const isSprinting = hSpd > MOVE_SPEED * SPRINT_SPEED_RATIO && !b.scoping;
  const zoomMag = getActiveZoomMagnification(b);
  const speedBoostFov = nowMs < (b.speedBoostUntil ?? 0) ? 5.5 : 0;
  const targetFov = b.scoping
    ? computeScopedTargetFov(baseFov, zoomMag, weaponFovDelta)
    : baseFov + (isSprinting ? SPRINT_FOV_KICK : 0) + (b.dashTimer > 0 ? 7.5 : 0) + speedBoostFov;

  const nextFov = camera.fov + (targetFov - camera.fov) * Math.min(1, dt * 12);
  if (Math.abs(camera.fov - nextFov) > 0.12) {
    camera.fov = nextFov;
    camera.updateProjectionMatrix();
  }
}
