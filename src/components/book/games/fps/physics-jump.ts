/**
 * physics-jump.ts — مدیریت پرش زمینی، پرش دوگانه (Air Jump)، بافر پرش و زمان کایوتی
 */

import { SceneBridge } from "./types";
import { JUMP_V } from "./constants";

/**
 * ثبت و اجرای پرش زمینی، پرش دوگانه در هوا یا ذخیره در بافر ورودی پرش
 */
export function queuePlayerJump(b: SceneBridge): boolean {
  if (b.locked) return false;
  const mult = b.jumpMult > 0 ? b.jumpMult : 1;

  if (b.isGrounded || b.coyoteTimer > 0) {
    b.jumpVy = JUMP_V * mult;
    b.coyoteTimer = 0;
    b.jumpBufferTimer = 0;
    b.airJumpsLeft = 1;
    b.keys.c = false;
    b.slideTimer = 0;
    b.isGrounded = false;
    return true;
  }

  if (b.airJumpsLeft > 0) {
    b.jumpVy = JUMP_V * 0.95 * mult;
    b.airJumpsLeft--;
    b.jumpBufferTimer = 0;
    b.keys.c = false;
    b.slideTimer = 0;
    return true;
  }

  b.jumpBufferTimer = 0.12;
  return true;
}
