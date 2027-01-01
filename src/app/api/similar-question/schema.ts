/**
 * مدل‌های داده، اعتبارسنجی ورودی و پارس خروجی LLM برای مسیر `/api/similar-question`.
 * تفکیک‌شده از `route.ts` برای رعایت سقف خطوط کد و تفکیک لایه‌ها.
 */

import { parseAiJson } from "../_lib/ai-pipeline";

export const SIMILAR_SYSTEM_PROMPT = `تو طراح تست زبان انگلیسی پایهٔ دهم دبیرستان ایران هستی. از روی تست نمونه، دقیقاً یک تست جدید با همان نکتهٔ گرامری/واژگانی بساز، ولی محتوای متفاوت:
- جملهٔ سؤال جدید باید کاملاً متفاوت از نمونه باشد (واژه‌ها و موقعیت جدید، همان الگو).
- گزینهٔ درستِ تست جدید یکتا باشد و متن آن نباید عین گزینهٔ درست نمونه باشد — معادل یا شکلی دیگر از همان نکته.
- سه گزینهٔ دیگر غلطِ منطقی و هم‌خانوادهٔ گزینهٔ درست باشند (هم‌ردهٔ گرامری/واژگانی که آزمون‌گیرنده را واقعاً درگیر کند) و هیچ دو گزینه‌ای عین هم نباشند.
- سطح دشواری تقریباً برابر نمونه و مناسب پایهٔ دانش‌آموز باشد.
- «note» یک جملهٔ فارسی کوتاه است: چه نکته‌ای در این تست سنجیده می‌شود.
خروجی فقط JSON خالص: {"text":"...","options":["...","...","...","..."],"answer":0,"note":"یک جمله فارسی: چه نکته‌ای تست می‌شود"} — همیشه دقیقاً ۴ گزینه و «answer» عدد ۰ تا ۳ (ایندکس گزینهٔ درست). هیچ متن اضافه‌ای خارج از JSON ننویس.`;

export interface SimilarPayload {
  text: string;
  options: string[];
  answer: number;
  note: string;
}

export interface ParsedSimilarInput {
  text: string;
  options: string[];
  answer: number;
  category: string;
  bookId: string;
  book?: { id?: string; title?: string; grade?: string };
}

/** اعتبارسنجی سخت خروجی LLM — تست باید واقعاً «مشابه ولی متفاوت» باشد */
export function isSimilarPayload(
  v: unknown,
  srcText: string,
  srcOptions: string[],
): v is SimilarPayload {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  if (typeof o.text !== "string") return false;
  const text = o.text.trim();
  if (text.length < 5 || text.length > 400) return false;
  if (text.toLowerCase() === srcText.trim().toLowerCase()) return false;
  if (!Array.isArray(o.options) || o.options.length !== 4) return false;
  if (!o.options.every((x) => typeof x === "string" && x.trim().length > 0))
    return false;
  const opts = o.options.map((x) => (x as string).trim().toLowerCase());
  if (new Set(opts).size !== 4) return false;
  if (
    typeof o.answer !== "number" ||
    !Number.isInteger(o.answer) ||
    o.answer < 0 ||
    o.answer > 3
  )
    return false;
  const srcSet = new Set(srcOptions.map((x) => x.trim().toLowerCase()));
  if (opts.every((x) => srcSet.has(x))) return false;
  if (typeof o.note !== "string" || o.note.trim().length < 2) return false;
  return true;
}

/** حذف پیشوندهای حرفی مدل‌مانند «a)» / «b.» / «c -» از ابتدای گزینه‌ها */
export function stripOptionPrefix(x: string): string {
  return x.replace(/^\s*[a-dA-D][).\-:]\s*/, "").trim();
}

/** استخراج JSON با parseAiJson و اعتبارسنجی ساختار خروجی */
export function extractSimilar(
  raw: string,
  srcText: string,
  srcOptions: string[],
): SimilarPayload | null {
  return parseAiJson(raw, (parsed) => {
    if (!isSimilarPayload(parsed, srcText, srcOptions)) return null;
    return {
      text: parsed.text.trim().slice(0, 400),
      options: parsed.options.map((x) => stripOptionPrefix(x).slice(0, 200)),
      answer: parsed.answer,
      note: parsed.note.trim().slice(0, 300),
    };
  });
}

/** اعتبارسنجی بدنهٔ درخواست سؤال مشابه */
export function parseSimilarRequest(
  raw: unknown,
): { ok: true; data: ParsedSimilarInput } | { ok: false; error: string } {
  const body = (raw ?? {}) as {
    text?: unknown;
    options?: unknown;
    answer?: unknown;
    category?: unknown;
    book?: { id?: string; title?: string; grade?: string };
  };

  const text =
    typeof body.text === "string"
      ? body.text.replace(/\s+/g, " ").trim().slice(0, 400)
      : "";
  if (!text) {
    return { ok: false, error: "متن سؤال نمونه را بفرست" };
  }
  if (
    !Array.isArray(body.options) ||
    body.options.length < 2 ||
    body.options.length > 6 ||
    !body.options.every((x) => typeof x === "string" && x.trim().length > 0)
  ) {
    return {
      ok: false,
      error: "گزینه‌ها باید آرایه‌ای با ۲ تا ۶ گزینهٔ غیرخالی باشند",
    };
  }
  const options = (body.options as string[]).map((x) =>
    x.replace(/\s+/g, " ").trim().slice(0, 200),
  );
  if (
    typeof body.answer !== "number" ||
    !Number.isInteger(body.answer) ||
    body.answer < 0 ||
    body.answer >= options.length
  ) {
    return { ok: false, error: "شمارهٔ پاسخ درست نامعتبر است" };
  }
  const answer = body.answer;
  const category =
    typeof body.category === "string" && body.category.trim()
      ? body.category.trim().slice(0, 40)
      : "";
  const bookId =
    typeof body.book?.id === "string" ? body.book.id.slice(0, 40) : "";

  return {
    ok: true,
    data: { text, options, answer, category, bookId, book: body.book },
  };
}
