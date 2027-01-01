/**
 * input-gamepad.ts — خوانش وضعیت دستهٔ بازی (HTML5 Gamepad API — `V5-FPS-8.1`)
 * چرخش آزاد ۳۶۰ درجه و پرش با سیستم بافر و Coyote Time
 */

import { SceneBridge } from "../types";
import { SCOPE_SENS_RATIO } from "../constants";
import { computeAimAssistSlowdown } from "../active-reload";
import {
  queuePlayerJump,
  triggerTacticalDash,
  triggerTacticalSlide,
  wrapAngleRad,
} from "../physics";
import { playDashSound, playSlideSound, setConnectedGamepadFlag } from "../audio";

export interface GamepadEdgeState {
  rtWasDown: boolean;
  jumpWasDown: boolean;
  slideWasDown: boolean;
  dashWasDown: boolean;
  reloadWasDown: boolean;
  empWasDown: boolean;
}

export function pollGamepadState(
  b: SceneBridge,
  edge: GamepadEdgeState,
  sens: number,
  dt: number,
  onShootCenter: () => void,
  onReload?: () => void,
  onEmp?: () => void,
): void {
  if (typeof navigator === "undefined" || typeof navigator.getGamepads !== "function") return;
  let pads: (Gamepad | null)[];
  try {
    pads = navigator.getGamepads();
  } catch {
    return;
  }
  const pad = pads.find((p) => p && p.connected) ?? null;
  const isConnected = Boolean(pad);
  if (b.gamepadConnected !== isConnected) {
    b.gamepadConnected = isConnected;
    setConnectedGamepadFlag(isConnected);
  }
  if (!pad) return;

  const deadzone = 0.14;
  const applyDz = (v: number) =>
    Math.abs(v) < deadzone ? 0 : (v - Math.sign(v) * deadzone) / (1 - deadzone);

  const lx = applyDz(pad.axes[0] ?? 0);
  const ly = applyDz(pad.axes[1] ?? 0);
  const rx = applyDz(pad.axes[2] ?? 0);
  const ry = applyDz(pad.axes[3] ?? 0);

  if (Math.abs(lx) > 0.01 || Math.abs(ly) > 0.01) {
    b.joyVec.x = lx;
    b.joyVec.y = ly;
  }

  // چرخش آزاد ۳۶۰ درجه با آنالوگ راست بدون قفل شدن افقی
  const aimSlowdown = computeAimAssistSlowdown({ aimedId: b.aimedId, isTouchOrGamepad: true });
  const k = sens * (b.scoping ? SCOPE_SENS_RATIO : 1) * aimSlowdown;
  if (Math.abs(rx) > 0.01 || Math.abs(ry) > 0.01) {
    b.yaw = wrapAngleRad(b.yaw - rx * 2.3 * k * dt);
    b.pitch = Math.max(-0.65, Math.min(0.68, b.pitch - ry * 1.8 * k * dt));
  }

  // LT (6): اسکوپ
  const ltDown = (pad.buttons[6]?.value ?? 0) > 0.35;
  if (ltDown !== b.scoping && ltDown) {
    b.scoping = true;
  }

  // RT (7): شلیک
  const rtDown = (pad.buttons[7]?.value ?? 0) > 0.45;
  if (rtDown && !edge.rtWasDown) {
    onShootCenter();
  }
  edge.rtWasDown = rtDown;

  // A (0): پرش / پرش دوگانه
  const aDown = Boolean(pad.buttons[0]?.pressed);
  if (aDown && !edge.jumpWasDown) {
    queuePlayerJump(b);
  }
  edge.jumpWasDown = aDown;

  // B (1): نشستن / اسلاید تاکتیکی
  const bDown = Boolean(pad.buttons[1]?.pressed);
  if (bDown && !edge.slideWasDown) {
    if (triggerTacticalSlide(b)) {
      playSlideSound();
    } else {
      b.keys.c = !b.keys.c;
    }
  }
  edge.slideWasDown = bDown;

  // X (2): تعویض خشاب
  const xDown = Boolean(pad.buttons[2]?.pressed);
  if (xDown && !edge.reloadWasDown) {
    onReload?.();
  }
  edge.reloadWasDown = xDown;

  // LB (4): جهش سریع Dash
  const lbDown = Boolean(pad.buttons[4]?.pressed);
  if (lbDown && !edge.dashWasDown) {
    const nowMs = typeof performance !== "undefined" ? performance.now() : 0;
    if (triggerTacticalDash(b, lx || 1, -ly, nowMs)) {
      playDashSound();
    }
  }
  edge.dashWasDown = lbDown;

  // RB (5): پالس EMP 50/50
  const rbDown = Boolean(pad.buttons[5]?.pressed);
  if (rbDown && !edge.empWasDown) {
    onEmp?.();
  }
  edge.empWasDown = rbDown;
}
