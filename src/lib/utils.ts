import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** تبدیل عدد یا رشتهٔ عددی به ارقام فارسی؛ در صورت نامعتبر بودن عدد (NaN/Infinity) «۰» برمی‌گرداند */
export function faNum(v: number | string): string {
  if (typeof v === "number") {
    return Number.isFinite(v) ? v.toLocaleString("fa-IR") : "۰";
  }
  return String(v).replace(/\d/g, (d) => FA_DIGITS[Number(d)] ?? d);
}

/** قالب‌بندی زمان ثانیه به mm:ss با ارقام فارسی */
export function fmtTime(sec: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${faNum(m)}:${faNum(String(s).padStart(2, "0"))}`;
}

/**
 * الگوریتم استاندارد و بدون سوگیری Fisher–Yates برای برهم‌زدن آرایه در زمان O(N).
 * آرایهٔ ورودی را تغییر نمی‌دهد و یک آرایهٔ جدید برمی‌گرداند.
 */
export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i]!;
    out[i] = out[j]!;
    out[j] = tmp;
  }
  return out;
}

/** انتخاب n عضو یکتا (بر اساس کلید) از یک استخر بدون تغییر آرایهٔ ورودی */
export function pickUnique<T>(
  pool: readonly T[],
  n: number,
  keyOf: (item: T) => string,
  rng: () => number = Math.random,
): T[] {
  const seen = new Set<string>();
  const candidates = pool.filter((item) => {
    const k = keyOf(item);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  return shuffle(candidates, rng).slice(0, Math.min(n, candidates.length));
}

