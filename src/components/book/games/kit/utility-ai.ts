/**
 * utility-ai.ts — موتور مشترک و خالص هوش مصنوعی مطلوبیت (`Utility AI`)
 * بر پایهٔ اسکیل `.agents/skills/ai-behavior-trees-utility-ai` (`references/utility-ai-system.md`).
 * شامل منحنی‌های پاسخ نرمال‌شدهٔ `0..1`، ضریب جبران Dave Mark (`Compensate`)، هیسترزیس و انتخاب Softmax.
 */

export interface ScoredCandidate<TId extends string = string> {
  id: TId;
  score: number;
  labelFa?: string;
}

/** محدودسازی عدد در بازهٔ استاندارد `[0, 1]` */
export function clamp01(x: number): number {
  if (Number.isNaN(x)) return 0;
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

/**
 * نرمال‌سازی یک مقدار خام از بازهٔ `[a, b]` به `[0, 1]`.
 * از بازه‌های معکوس (`a > b`، مثل فاصلهٔ کمتر = امتیاز بیشتر) نیز پشتیبانی می‌کند.
 */
export function inverseLerp01(x: number, a: number, b: number): number {
  if (a === b) return x >= b ? 1 : 0;
  return clamp01((x - a) / (b - a));
}

/** منحنی خطی با شیب و عرض از مبدأ اختیاری */
export function linear01(t: number, slope = 1, yIntercept = 0): number {
  return clamp01(slope * clamp01(t) + yIntercept);
}

/** منحنی چندجمله‌ای (`exponent > 1`: شروع کند و پایان تند؛ `exponent < 1`: رشد سریع اولیه) */
export function polynomial01(t: number, exponent: number): number {
  return clamp01(Math.pow(clamp01(t), Math.max(0.05, exponent)));
}

/** منحنی درجه دوم (مناسب برای حساسیت در مقادیر بالا) */
export function quadratic01(t: number): number {
  const c = clamp01(t);
  return c * c;
}

/** منحنی درجه دوم معکوس (رشد سریع در ابتدا و اشباع نرم در انتها) */
export function inverseQuadratic01(t: number): number {
  const inv = 1 - clamp01(t);
  return clamp01(1 - inv * inv);
}

/** منحنی نمایی نرمال‌شده در بازهٔ `[0, 1]` */
export function exponential01(t: number, k = 4): number {
  const c = clamp01(t);
  const denom = Math.exp(k) - 1;
  if (Math.abs(denom) < 1e-6) return c;
  return clamp01((Math.exp(k * c) - 1) / denom);
}

/** منحنی سیگموئید / لجستیک (مناسب برای آستانه‌های بحرانی نرم حول `mid`) */
export function sigmoid01(t: number, k = 8, mid = 0.5): number {
  const c = clamp01(t);
  return clamp01(1 / (1 + Math.exp(-k * (c - mid))));
}

/** منحنی Smoothstep استاندارد (`3t^2 - 2t^3`) با مشتق صفر در دو سر بازه */
export function smoothstep01(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

/**
 * ضریب جبران Dave Mark (`Compensation Factor`) برای ضرب چند ملاحظهٔ `0..1`.
 * مانع از آن می‌شود که تعدد فاکتورها امتیاز نهایی را به‌طور غیرمنصفانه به صفر نزدیک کند،
 * در حالی که فاکتور صفر همچنان کل عمل را وتو (`0`) می‌کند.
 */
export function compensateScore(product: number, count: number): number {
  const p = clamp01(product);
  if (count <= 1 || p <= 0) return p;
  const modFactor = 1 - 1 / count;
  const makeUp = (1 - p) * modFactor;
  return clamp01(p + makeUp * p);
}

/** ترکیب آرایه‌ای از ملاحظات نرمال‌شدهٔ `0..1` با ضریب جبران و وزن پایه */
export function evaluateConsiderations(factors: readonly number[], weight = 1): number {
  if (factors.length === 0) return clamp01(weight);
  let product = 1;
  for (let i = 0; i < factors.length; i++) {
    product *= clamp01(factors[i] ?? 0);
  }
  return clamp01(weight * compensateScore(product, factors.length));
}

/**
 * انتخاب بهترین گزینه (`Argmax`) همراه با پاداش لَختی/هیسترزیس (`inertiaBonus`)
 * برای جلوگیری از نوسان تصمیم ربات در امتیازهای نزدیک به هم.
 */
export function selectBestWithHysteresis<TId extends string>(
  candidates: readonly ScoredCandidate<TId>[],
  currentId?: TId | null,
  inertiaBonus = 0.04,
): ScoredCandidate<TId> {
  if (candidates.length === 0) {
    throw new Error("selectBestWithHysteresis requires at least one candidate");
  }
  let best = candidates[0]!;
  let bestEffective = best.score + (best.id === currentId ? inertiaBonus : 0);

  for (let i = 1; i < candidates.length; i++) {
    const c = candidates[i]!;
    const eff = c.score + (c.id === currentId ? inertiaBonus : 0);
    if (eff > bestEffective) {
      bestEffective = eff;
      best = c;
    }
  }
  return best;
}

/** انتخاب احتمالی مبتنی بر توزیع Softmax پایدار عددی (کم‌کردن `maxScore` قبل از `exp`) */
export function selectSoftmax<TId extends string>(
  candidates: readonly ScoredCandidate<TId>[],
  rng: () => number = Math.random,
  temperature = 0.18,
): ScoredCandidate<TId> {
  if (candidates.length === 0) {
    throw new Error("selectSoftmax requires at least one candidate");
  }
  const t = Math.max(temperature, 1e-4);
  let maxScore = -Infinity;
  for (let i = 0; i < candidates.length; i++) {
    if (candidates[i]!.score > maxScore) maxScore = candidates[i]!.score;
  }
  const weights: number[] = [];
  let sum = 0;
  for (let i = 0; i < candidates.length; i++) {
    const w = Math.exp((candidates[i]!.score - maxScore) / t);
    weights.push(w);
    sum += w;
  }
  let roll = clamp01(rng()) * sum;
  for (let i = 0; i < candidates.length; i++) {
    roll -= weights[i]!;
    if (roll <= 0) return candidates[i]!;
  }
  return candidates[candidates.length - 1]!;
}
