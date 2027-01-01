/**
 * input-keyboard.ts — پردازش رویدادهای صفحه‌کلید (WASD، پرش دوگانه، اسکوپ Toggle با F/V،
 * تغییر زوم با Z، شلیک پیوستهٔ ترک‌پد با J، حبس نفس با Shift، نشستن و دش) (`Phase 4 FPS v7`).
 */

import * as THREE from "three";
import { SceneBridge } from "../types";
import { KEY_MOVE } from "../constants";
import { cycleScopeZoomIndex } from "../optics";
import { queuePlayerJump, triggerTacticalDash, triggerTacticalSlide } from "../physics";
import { playDashSound, playScopeToggleSound, playSlideSound } from "../audio";

export function handleKeyboardDown(
  e: KeyboardEvent,
  bridge: React.RefObject<SceneBridge>,
  fireAt: (ndcPoint: THREE.Vector2) => void,
  center: THREE.Vector2,
  lastTapKeyRef: React.RefObject<{ code: string; time: number }>,
): void {
  const b = bridge.current;
  const nowMs = typeof performance !== "undefined" ? performance.now() : 0;

  if (e.code === "KeyQ" || e.code === "KeyE") {
    b.leanTarget = e.code === "KeyQ" ? -1 : 1;
    return;
  }
  if ((e.code === "KeyF" || e.code === "KeyV") && !e.repeat) {
    e.preventDefault();
    b.scopeToggle = !b.scopeToggle;
    b.scoping = Boolean(b.scopeToggle || b.scopeHold);
    playScopeToggleSound(b.scoping);
    return;
  }
  if (e.code === "KeyZ" && !e.repeat) {
    e.preventDefault();
    b.scopeZoomIdx = cycleScopeZoomIndex(b.scopeZoomIdx, 1, b.weaponId);
    playScopeToggleSound(true);
    return;
  }
  if (e.code === "KeyJ") {
    e.preventDefault();
    b.triggerHeld = true;
    if (!e.repeat) fireAt(center);
    return;
  }
  if ((e.code === "AltLeft" || e.code === "KeyX") && !e.repeat) {
    e.preventDefault();
    const dirX = (b.keys.d ? 1 : 0) - (b.keys.a ? 1 : 0);
    const dirZ = (b.keys.w ? 1 : 0) - (b.keys.s ? 1 : 0);
    if (triggerTacticalDash(b, dirX, dirZ, nowMs)) playDashSound();
    return;
  }
  if ((e.code === "ControlLeft" || e.code === "ControlRight" || e.code === "KeyC") && !e.repeat) {
    if (triggerTacticalSlide(b)) {
      playSlideSound();
      b.keys.c = true;
      return;
    }
  }
  if ((e.code === "KeyA" || e.code === "KeyD") && !e.repeat) {
    const last = lastTapKeyRef.current;
    if (last.code === e.code && nowMs - last.time <= 265) {
      if (triggerTacticalDash(b, e.code === "KeyD" ? 1 : -1, 0, nowMs)) playDashSound();
      lastTapKeyRef.current = { code: "", time: 0 };
    } else {
      lastTapKeyRef.current = { code: e.code, time: nowMs };
    }
  }
  const dir = KEY_MOVE[e.code];
  if (dir) {
    b.keys[dir] = true;
    return;
  }
  if (e.code === "ShiftLeft" || e.code === "ShiftRight") {
    b.keys.shift = true;
    return;
  }
  if (e.code === "Space") {
    e.preventDefault();
    queuePlayerJump(b);
    return;
  }
  if (e.code === "Enter" && !e.altKey) {
    e.preventDefault();
    fireAt(center);
  }
}

export function handleKeyboardUp(e: KeyboardEvent, b: SceneBridge): void {
  if ((e.code === "KeyQ" && b.leanTarget === -1) || (e.code === "KeyE" && b.leanTarget === 1)) {
    b.leanTarget = 0;
    return;
  }
  if (e.code === "KeyJ") {
    b.triggerHeld = false;
    return;
  }
  if (e.code === "ControlLeft" || e.code === "ControlRight") b.keys.c = false;
  const dir = KEY_MOVE[e.code];
  if (dir) b.keys[dir] = false;
  if (e.code === "ShiftLeft" || e.code === "ShiftRight") b.keys.shift = false;
}
