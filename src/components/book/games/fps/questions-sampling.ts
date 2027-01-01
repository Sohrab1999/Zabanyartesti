"use client";

/**
 * توابع خالص نمونه‌برداری سریع O(1)/O(k)، بر زدن درجا و شکستن واژه (`V6-OPT-8.1`)
 */

export function shuffleInPlace<T>(a: T[], rng: () => number = Math.random): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = a[i]!;
    a[i] = a[j]!;
    a[j] = tmp;
  }
  return a;
}

export function shuffleWithRng<T>(arr: readonly T[], rng: () => number = Math.random): T[] {
  return shuffleInPlace([...arr], rng);
}

let _indexScratch = new Uint16Array(256);

/** انتخاب سریع `count` اندیس یکتا و تصادفی در زمان O(count) با Partial Fisher-Yates و بافر بازاستفاده‌شده */
export function sampleUniqueIndices(
  len: number,
  count: number,
  rng: () => number = Math.random,
): number[] {
  const k = Math.min(len, Math.max(0, count));
  if (k === 0) return [];
  if (_indexScratch.length < len) _indexScratch = new Uint16Array(len);
  const pool = _indexScratch;
  for (let i = 0; i < len; i++) pool[i] = i;
  const out = new Array<number>(k);
  for (let i = 0; i < k; i++) {
    const j = i + Math.floor(rng() * (len - i));
    const chosen = pool[j]!;
    pool[j] = pool[i]!;
    out[i] = chosen;
  }
  return out;
}

/**
 * ساخت مستقیم آرایهٔ گزینه‌های بر خورده (`[target, ...distractors]`) از آرایه‌های پیش‌ایندکس‌شده
 * با فقط ۱ تخصیص آرایه به ازای هر سؤال و بدون `.toLowerCase()` تکراری (`V6-OPT-8.1`).
 */
export function buildIndexedShuffledOptions(
  targetWord: string,
  targetLower: string,
  values: readonly string[],
  lowerValues: readonly string[],
  distractorCount: number,
  rng: () => number = Math.random,
): string[] {
  const len = values.length;
  const options: string[] = [targetWord];
  if (len === 0 || distractorCount <= 0) return options;

  let l1 = "";
  let l2 = "";
  let l3 = "";
  let pickedCount = 0;
  const maxProbes = Math.min(len * 2, distractorCount * 6 + 6);

  for (let attempt = 0; attempt < maxProbes && pickedCount < distractorCount; attempt++) {
    const idx = Math.floor(rng() * len);
    const low = lowerValues[idx]!;
    if (low === targetLower || low === l1 || low === l2 || low === l3) continue;
    if (pickedCount === 0) l1 = low;
    else if (pickedCount === 1) l2 = low;
    else if (pickedCount === 2) l3 = low;
    pickedCount++;
    options.push(values[idx]!);
  }
  if (pickedCount < distractorCount) {
    const start = Math.floor(rng() * len);
    for (let offset = 0; offset < len && pickedCount < distractorCount; offset++) {
      const idx = (start + offset) % len;
      const low = lowerValues[idx]!;
      if (low === targetLower || low === l1 || low === l2 || low === l3) continue;
      if (pickedCount === 0) l1 = low;
      else if (pickedCount === 1) l2 = low;
      else if (pickedCount === 2) l3 = low;
      pickedCount++;
      options.push(values[idx]!);
    }
  }
  return shuffleInPlace(options, rng);
}

/** انتخاب سریع O(1) گزینه‌های انحرافی بدون تکرار و بدون نیاز به filter/shuffle تودرتوی O(N²) */
export function pickRandomDistractors<T>(
  items: readonly T[],
  count: number,
  getValue: (item: T) => string,
  isExcluded: (lowerValue: string) => boolean,
  rng: () => number = Math.random,
): string[] {
  const len = items.length;
  if (len === 0 || count <= 0) return [];
  const picked: string[] = [];
  const pickedLower: string[] = [];
  const maxProbes = Math.min(len * 2, count * 6 + 6);

  for (let attempt = 0; attempt < maxProbes && picked.length < count; attempt++) {
    const val = getValue(items[Math.floor(rng() * len)]!);
    const low = val.toLowerCase();
    if (isExcluded(low) || pickedLower.includes(low)) continue;
    pickedLower.push(low);
    picked.push(val);
  }

  if (picked.length < count) {
    const start = Math.floor(rng() * len);
    for (let offset = 0; offset < len && picked.length < count; offset++) {
      const val = getValue(items[(start + offset) % len]!);
      const low = val.toLowerCase();
      if (isExcluded(low) || pickedLower.includes(low)) continue;
      pickedLower.push(low);
      picked.push(val);
    }
  }
  return picked;
}

/** شکستن یک واژه انگلیسی به ۳ بخش متوالی برای اسنایپ املایی */
export function splitWordIntoChunks(word: string): string[] {
  const clean = word.trim().replace(/\s+/g, "");
  if (clean.length <= 3) return [clean];
  const step = Math.max(1, Math.floor(clean.length / 3));
  const c1 = clean.slice(0, step);
  const c2 = clean.slice(step, step * 2);
  const c3 = clean.slice(step * 2);
  return [c1, c2, c3].filter((c) => c.length > 0);
}
