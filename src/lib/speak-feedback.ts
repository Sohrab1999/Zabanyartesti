"use client";

import { toast } from "sonner";
import { describeSpeakErrorFa, type SpeakErrorCode } from "./voice-helpers";

/**
 * ابزارهای جانبی پخش صوت (`playbackRate` با حفظ زیر و بمی صدا + توست خطای کنترل‌شده با throttle).
 */

const ERROR_TOAST_THROTTLE_MS = 4000;
let lastErrorToastAt = 0;

/** نمایش کنترل‌شدهٔ خطای فارسی تلفظ (جلوگیری از اسپم توست در کلیک‌های پی‌درپی) */
export function notifySpeakError(
  code: SpeakErrorCode,
  retryHint?: string | number,
  onError?: (code: SpeakErrorCode, message: string) => void,
): void {
  const message = describeSpeakErrorFa(code, retryHint);
  onError?.(code, message);
  const now = Date.now();
  if (now - lastErrorToastAt >= ERROR_TOAST_THROTTLE_MS) {
    lastErrorToastAt = now;
    toast.warning(message, { id: "visionone-speak-error" });
  }
}

/** اعمال سرعت پخش ایمن همراه با حفظ گام صدا (`preservesPitch = true`) */
export function applyPlaybackRate(audio: HTMLAudioElement, speed: number): void {
  audio.playbackRate = Math.min(Math.max(speed, 0.5), 2);
  const ext = audio as HTMLAudioElement & {
    preservesPitch?: boolean;
    mozPreservesPitch?: boolean;
    webkitPreservesPitch?: boolean;
  };
  ext.preservesPitch = true;
  if ("mozPreservesPitch" in ext) ext.mozPreservesPitch = true;
  if ("webkitPreservesPitch" in ext) ext.webkitPreservesPitch = true;
}
