/**
 * input-dom-handlers.ts — ثبت رویدادهای اشاره‌گر ماوس/لمس، اسکوپ Hold/Toggle،
 * تغییر زوم با MouseWheel، شلیک پیوسته (`triggerHeld`) و چرخش آزاد ۳۶۰ درجه (`Phase 4 FPS v7`).
 */

import * as THREE from "three";
import { SceneBridge } from "../types";
import { SCOPE_SENS_RATIO } from "../constants";
import { cycleScopeZoomIndex, getActiveZoomMagnification } from "../optics";
import { computeAimAssistSlowdown } from "../active-reload";
import { wrapAngleRad } from "../physics";
import { playScopeToggleSound } from "../audio";
import { _tapNdc } from "./input-fire";
import { handleKeyboardDown, handleKeyboardUp } from "./input-keyboard";

export interface DragState {
  active: boolean;
  moved: boolean;
  x: number;
  y: number;
  startX: number;
  startY: number;
}

export function bindShooterDomListeners({
  dom,
  bridge,
  tapMode,
  center,
  fireAt,
  dragRef,
  lastTapKeyRef,
  sensRef,
}: {
  dom: HTMLElement;
  bridge: React.RefObject<SceneBridge>;
  tapMode: boolean;
  center: THREE.Vector2;
  fireAt: (ndcPoint: THREE.Vector2) => void;
  dragRef: React.RefObject<DragState>;
  lastTapKeyRef: React.RefObject<{ code: string; time: number }>;
  sensRef: React.RefObject<number>;
}): () => void {
  const onPointerDown = (e: PointerEvent) => {
    const b = bridge.current;
    if (e.button === 2) {
      e.preventDefault();
      b.scopeHold = true;
      b.scoping = true;
      playScopeToggleSound(true);
      return;
    }
    if (e.button !== 0) return;
    if (tapMode) {
      const rect = dom.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      fireAt(_tapNdc.set(nx, ny));
      return;
    }
    b.triggerHeld = true;
    if (document.pointerLockElement === dom || b.scoping) {
      fireAt(center);
      if (document.pointerLockElement === dom) return;
    }
    dragRef.current = {
      active: true, moved: false,
      x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY,
    };
  };

  const onContextMenu = (e: MouseEvent) => e.preventDefault();

  const onWheel = (e: WheelEvent) => {
    const b = bridge.current;
    if (!b.scoping) return;
    e.preventDefault();
    const step = e.deltaY < 0 ? 1 : -1;
    b.scopeZoomIdx = cycleScopeZoomIndex(b.scopeZoomIdx, step, b.weaponId);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (tapMode) return;
    const b = bridge.current;
    const zoomMag = b.scoping ? getActiveZoomMagnification(b) : 1;
    const scopeRatio = b.scoping ? SCOPE_SENS_RATIO / Math.max(1, zoomMag * 0.55) : 1;
    const touchSlowdown = computeAimAssistSlowdown({
      aimedId: b.aimedId,
      isTouchOrGamepad: e.pointerType === "touch",
    });
    const k = sensRef.current * scopeRatio * touchSlowdown;
    if (document.pointerLockElement === dom) {
      b.yaw = wrapAngleRad(b.yaw - e.movementX * 0.0022 * k);
      b.pitch = Math.max(-0.65, Math.min(0.68, b.pitch - e.movementY * 0.0022 * k));
      return;
    }
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    if (Math.hypot(e.clientX - dragRef.current.startX, e.clientY - dragRef.current.startY) > 6) {
      dragRef.current.moved = true;
    }
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    b.yaw = wrapAngleRad(b.yaw - dx * 0.005 * k);
    b.pitch = Math.max(-0.65, Math.min(0.68, b.pitch - dy * 0.005 * k));
  };

  const onPointerUp = (e: PointerEvent) => {
    const b = bridge.current;
    if (e.button === 2) {
      b.scopeHold = false;
      b.scoping = Boolean(b.scopeToggle);
      return;
    }
    if (e.button === 0) b.triggerHeld = false;
    if (tapMode || document.pointerLockElement === dom) return;
    const wasDrag = dragRef.current.moved;
    dragRef.current.active = false;
    if (!wasDrag) {
      if (e.pointerType === "mouse") {
        dom.requestPointerLock?.();
        return;
      }
      if (!b.scoping) fireAt(center);
    }
  };

  const onKeyDown = (e: KeyboardEvent) => handleKeyboardDown(e, bridge, fireAt, center, lastTapKeyRef);
  const onKeyUp = (e: KeyboardEvent) => handleKeyboardUp(e, bridge.current);

  const onDeviceOrientation = (e: DeviceOrientationEvent) => {
    const b = bridge.current;
    if (!b.gyroEnabled || b.locked) return;
    const dyaw = Math.max(-0.015, Math.min(0.015, -(e.gamma ?? 0) * 0.00025));
    b.yaw = wrapAngleRad(b.yaw + dyaw);
    b.pitch = Math.max(-0.65, Math.min(0.68, b.pitch + Math.max(-0.012, Math.min(0.012, ((e.beta ?? 0) - 45) * 0.00018))));
  };

  const clearKeys = () => {
    const b = bridge.current;
    b.keys.w = b.keys.a = b.keys.s = b.keys.d = b.keys.shift = b.keys.c = false;
    b.scoping = false; b.scopeHold = false; b.scopeToggle = false;
    b.triggerHeld = false; b.holdingBreath = false; b.leanTarget = 0;
  };

  const onContextLost = (e: Event) => {
    e.preventDefault();
    clearKeys();
  };
  const onContextRestored = () => {
    clearKeys();
  };

  dom.addEventListener("pointerdown", onPointerDown);
  dom.addEventListener("contextmenu", onContextMenu);
  dom.addEventListener("wheel", onWheel, { passive: false });
  dom.addEventListener("webglcontextlost", onContextLost);
  dom.addEventListener("webglcontextrestored", onContextRestored);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", clearKeys);
  window.addEventListener("deviceorientation", onDeviceOrientation);
  return () => {
    dom.removeEventListener("pointerdown", onPointerDown);
    dom.removeEventListener("contextmenu", onContextMenu);
    dom.removeEventListener("wheel", onWheel);
    dom.removeEventListener("webglcontextlost", onContextLost);
    dom.removeEventListener("webglcontextrestored", onContextRestored);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("blur", clearKeys);
    window.removeEventListener("deviceorientation", onDeviceOrientation);
  };
}
