"use client";

/**
 * اشتراک‌گذاری و دانلود کارت نتیجهٔ بازی (فاز ۱-۲ — تفکیک‌شده از منطق ترسیم Canvas).
 */

import { downloadBlob } from "@/lib/download-blob";
import {
  drawResultCard,
  RESULT_CARD_HEIGHT,
  RESULT_CARD_WIDTH,
  type ResultCardOptions,
} from "./result-share-canvas";

export type { ResultCardOptions, ResultCardStat } from "./result-share-canvas";

/** نام فایل خروجی PNG */
export const RESULT_CARD_FILENAME = "vision-one-result.png";

/** نتیجهٔ جریان اشتراک — «cancelled» یعنی لغو کاربر (بی‌صدا) */
export type ResultShareOutcome = "shared" | "saved" | "cancelled" | "failed";

/**
 * ساخت بلاک PNG کارت نتیجه (1080×1350).
 * فقط در مرورگر و از مسیر کنش کاربر صدا زده می‌شود.
 */
export async function buildResultCard(opts: ResultCardOptions): Promise<Blob> {
  if (typeof document === "undefined") {
    throw new Error("buildResultCard only runs in the browser");
  }

  try {
    await document.fonts.load("bold 88px Estedad");
    await document.fonts.load("bold 46px Estedad");
    await document.fonts.load("600 36px Estedad");
  } catch {
    /* فونت نبود — با fallback می‌کشیم */
  }

  const canvas = document.createElement("canvas");
  canvas.width = RESULT_CARD_WIDTH;
  canvas.height = RESULT_CARD_HEIGHT;
  drawResultCard(canvas, opts);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error("canvas.toBlob returned null"));
    }, "image/png");
  });
}

/**
 * اشتراک‌گذاری کارت نتیجه — Web Share API با فایل، فالبک دانلود مستقیم.
 */
export async function shareOrDownloadResultCard(
  opts: ResultCardOptions,
): Promise<ResultShareOutcome> {
  let blob: Blob;
  try {
    blob = await buildResultCard(opts);
  } catch {
    return "failed";
  }

  const file = new File([blob], RESULT_CARD_FILENAME, { type: "image/png" });
  const files = [file];
  if (typeof navigator !== "undefined" && navigator.canShare?.({ files })) {
    try {
      await navigator.share({
        files,
        title: `نتیجهٔ ${opts.gameName} — ویژن‌وان`,
        text: `نتیجهٔ من توی «${opts.gameName}» — ویژن‌وان 🎮⭐`,
      });
      return "shared";
    } catch {
      return "cancelled";
    }
  }

  downloadBlob(blob, RESULT_CARD_FILENAME);
  return "saved";
}
