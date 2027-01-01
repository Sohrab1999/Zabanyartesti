/**
 * ابزار خالص مدیریت پشتهٔ بازگشت و مسیر مرور واژه‌ها (Back Stack & Breadcrumbs — فاز ۳).
 */

export const MAX_DICT_BREADCRUMBS = 8;

/** افزودن واژه به مسیر مرور با جلوگیری از تکرار متوالی و حذف چرخه‌های تکراری */
export function pushHistoryWord(trail: readonly string[], rawWord: string, max = MAX_DICT_BREADCRUMBS): string[] {
  const word = rawWord.trim();
  if (!word) return [...trail];
  const lower = word.toLowerCase();
  const last = trail[trail.length - 1];
  if (last && last.toLowerCase() === lower) return [...trail];
  const existingIdx = trail.findIndex((item) => item.toLowerCase() === lower);
  if (existingIdx >= 0) return trail.slice(0, existingIdx + 1);
  const next = [...trail, word];
  return next.length > max ? next.slice(next.length - max) : next;
}

/** بازگشت به یک اندیس مشخص در مسیر مرور */
export function sliceHistoryToIndex(trail: readonly string[], index: number): string[] {
  if (index < 0) return [];
  if (index >= trail.length) return [...trail];
  return trail.slice(0, index + 1);
}

/** افزودن یک وضعیت به پشتهٔ بازگشت پاپ‌آپ با سقف مشخص و حذف تکرار متوالی */
export function pushLookupBackStack<T extends { hit: { word: string } }>(
  stack: readonly T[],
  item: T,
  max = 10,
): T[] {
  const last = stack[stack.length - 1];
  if (last && last.hit.word.toLowerCase() === item.hit.word.toLowerCase()) return [...stack];
  const next = [...stack, item];
  return next.length > max ? next.slice(next.length - max) : next;
}
