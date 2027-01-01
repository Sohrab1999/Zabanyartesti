/**
 * احراز هویت زمان‌ثابت (Timing-Safe) برای کلید معلم کلاس مجازی (فاز ۲ نقشهٔ راه ممیزی معماری).
 *
 * چرا `timingSafeEqual` روی هش SHA-256؟
 * ۱. مقایسهٔ مستقیم رشته‌ای (`!==` یا `===`) در V8 به محض دیدن اولین بایت متفاوت خارج می‌شود
 *    و امکان حملهٔ جانبی زمانی (Timing Side-Channel Attack) را فراهم می‌کند.
 * ۲. تابع `crypto.timingSafeEqual` نیازمند بافرهای هم‌طول است؛ با هش کردن هر دو کلید با
 *    `SHA-256` (همیشه ۳۲ بایت)، هم خطای `RangeError` در طول‌های متفاوت حذف می‌شود و هم طول کلید
 *    واقعی از طریق زمان پاسخ لو نمی‌رود.
 */

import { createHash, timingSafeEqual } from "node:crypto";
import { cleanKey, isValidKey } from "./state";

function sha256Buffer(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

/**
 * بررسی زمان‌ثابت تطابق کلید ارسالی معلم با کلید ذخیره‌شدهٔ کلاس.
 * تنها زمانی `true` برمی‌گرداند که هر دو کلید معتبر باشند و دقیقاً یکسان باشند.
 */
export function verifyTeacherKey(
  provided: unknown,
  expected: unknown,
): boolean {
  const cleanProvided =
    typeof provided === "string" ? cleanKey(provided) : "";
  const cleanExpected =
    typeof expected === "string" ? cleanKey(expected) : "";

  const validProvided = isValidKey(cleanProvided);
  const validExpected = isValidKey(cleanExpected);

  // همیشه هر دو هش و timingSafeEqual اجرا می‌شوند تا مسیر زمانی ثابتی طی شود
  const hashProvided = sha256Buffer(cleanProvided);
  const hashExpected = sha256Buffer(cleanExpected);
  const hashesMatch = timingSafeEqual(hashProvided, hashExpected);

  if (!validProvided || !validExpected) {
    return false;
  }

  return (
    hashesMatch &&
    Buffer.byteLength(cleanProvided, "utf8") ===
      Buffer.byteLength(cleanExpected, "utf8")
  );
}
