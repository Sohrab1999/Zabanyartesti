/**
 * مانورهای تاکتیکی اسلاید و دش (Tactical Slide & Dash Maneuvers)
 */

import { DEFAULT_DASH_COOLDOWN_MS } from "./constants";
import { SceneBridge } from "./types";

export const SLIDE_DURATION = 0.65;
export const SLIDE_INITIAL_BOOST = 1.45;
export const CROUCH_EYE_DROP = 0.62;

export const DASH_DURATION = 0.18;
export const DASH_SPEED = 15.5;

/** شروع لیز خوردن تاکتیکی (Tactical Crouch-Slide) */
export function triggerTacticalSlide(b: SceneBridge): boolean {
  if (b.slideTimer > 0) return false;
  const spd = Math.hypot(b.vel.x, b.vel.z);
  const movingForwardOrFast = b.keys.w || spd > 3.2;
  if (!b.keys.shift || !movingForwardOrFast || b.jumpY > 0.15) return false;

  const dirLen = spd > 0.1 ? spd : 1;
  b.slideDir.x = spd > 0.1 ? b.vel.x / dirLen : -Math.sin(b.yaw);
  b.slideDir.z = spd > 0.1 ? b.vel.z / dirLen : -Math.cos(b.yaw);
  b.slideTimer = SLIDE_DURATION;
  b.vel.x = b.slideDir.x * Math.max(spd, 5.4) * SLIDE_INITIAL_BOOST;
  b.vel.z = b.slideDir.z * Math.max(spd, 5.4) * SLIDE_INITIAL_BOOST;
  return true;
}

/** شروع دش ناگهانی (Tactical Dash) */
export function triggerTacticalDash(
  b: SceneBridge,
  dirLocalX: number,
  dirLocalZ: number,
  nowMs: number,
): boolean {
  if (nowMs < b.dashCdUntil || b.dashTimer > 0) return false;
  const cy = Math.cos(b.yaw);
  const sy = Math.sin(b.yaw);
  const wx = dirLocalX * cy + dirLocalZ * sy;
  const wz = -dirLocalX * sy + dirLocalZ * cy;
  const len = Math.hypot(wx, wz) || 1;
  b.dashDir.x = wx / len;
  b.dashDir.z = wz / len;
  b.dashTimer = DASH_DURATION;
  b.dashCdUntil = nowMs + (b.dashCooldownMs || DEFAULT_DASH_COOLDOWN_MS);
  return true;
}
