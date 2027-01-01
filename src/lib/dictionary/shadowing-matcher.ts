export type ShadowTokenStatus = "exact" | "close" | "missed";

export interface ShadowWordDiff {
  target: string;
  spoken?: string;
  status: ShadowTokenStatus;
}

export interface ShadowEvaluation {
  score: number;
  exactCount: number;
  closeCount: number;
  missedCount: number;
  tokens: ShadowWordDiff[];
  feedbackFa: string;
  silentLetterTip?: string;
}

/** نکات تلفظی ویژهٔ فارسی‌زبانان برای واژگان دارای حرف ناخوانا یا املای فریبنده */
const SILENT_LETTER_TIPS: Record<string, string> = {
  comb: "حرف b در پایان comb ناخوانا است (تلفظ نزدیک به «کوم» /kəʊm/).",
  climb: "حرف b در پایان climb خوانده نمی‌شود (تلفظ نزدیک به «کلایم»).",
  thumb: "حرف b در پایان thumb ناخوانا است (تلفظ نزدیک به «ثام»).",
  debt: "حرف b در debt ناخوانا است (تلفظ نزدیک به «دِت»).",
  doubt: "حرف b در doubt ناخوانا است (تلفظ نزدیک به «دائوت»).",
  subtle: "حرف b در subtle خوانده نمی‌شود (تلفظ نزدیک به «ساتِل»).",
  enough: "ترکیب gh در پایان enough صدای «ف» می‌دهد (تلفظ نزدیک به «ایناف»).",
  tough: "ترکیب gh در پایان tough صدای «ف» می‌دهد (تلفظ نزدیک به «تاف»).",
  rough: "ترکیب gh در پایان rough صدای «ف» می‌دهد (تلفظ نزدیک به «راف»).",
  cough: "ترکیب gh در پایان cough صدای «ف» می‌دهد (تلفظ نزدیک به «کاف»).",
  though: "ترکیب gh در though کاملاً ناخوانا است (تلفظ نزدیک به «ذو»).",
  through: "ترکیب gh در through ناخوانا است (تلفظ نزدیک به «ثرو»).",
  thought: "ترکیب gh در thought ناخوانا است (تلفظ نزدیک به «ثات»).",
  island: "حرف s در island ناخوانا است (تلفظ نزدیک به «آیلَند»).",
  knife: "حرف k در ابتدای knife ناخوانا است (تلفظ نزدیک به «نایف»).",
  knight: "حرف k و ترکیب gh در knight ناخوانا هستند (تلفظ نزدیک به «نایت»).",
  know: "حرف k در ابتدای know ناخوانا است (تلفظ نزدیک به «نو»).",
  knee: "حرف k در ابتدای knee ناخوانا است (تلفظ نزدیک به «نی»).",
  knock: "حرف k در ابتدای knock ناخوانا است (تلفظ نزدیک به «ناک»).",
  listen: "حرف t در listen ناخوانا است (تلفظ نزدیک به «لیسِن»).",
  castle: "حرف t در castle ناخوانا است (تلفظ نزدیک به «کاسِل»).",
  often: "حرف t در often در بیشتر لهجه‌ها ناخوانا است (تلفظ رایج «آفِن»).",
  honest: "حرف h در ابتدای honest ناخوانا است (تلفظ نزدیک به «آنِست»).",
  hour: "حرف h در ابتدای hour ناخوانا است (تلفظ نزدیک به «آوِر»).",
  write: "حرف w در ابتدای write ناخوانا است (تلفظ نزدیک به «رایت»).",
  wrong: "حرف w در ابتدای wrong ناخوانا است (تلفظ نزدیک به «رانگ»).",
  answer: "حرف w در answer ناخوانا است (تلفظ نزدیک به «آنسِر»).",
  sword: "حرف w در sword ناخوانا است (تلفظ نزدیک به «سورد»).",
  receipt: "حرف p در receipt ناخوانا است (تلفظ نزدیک به «ریسیت»).",
  psychology: "حرف p در ابتدای psychology ناخوانا است (تلفظ نزدیک به «سایکالِجی»).",
  wednesday: "حرف d اول در Wednesday خوانده نمی‌شود (تلفظ نزدیک به «ونزدی»).",
  autumn: "حرف n در پایان autumn ناخوانا است (تلفظ نزدیک به «آتِم»).",
  column: "حرف n در پایان column ناخوانا است (تلفظ نزدیک به «کالِم»).",
  foreign: "حرف g در foreign ناخوانا است (تلفظ نزدیک به «فارِن»).",
  sign: "حرف g در sign ناخوانا است (تلفظ نزدیک به «ساین»).",
  design: "حرف g در design ناخوانا است (تلفظ نزدیک به «دیزاین»).",
  salmon: "حرف l در salmon ناخوانا است (تلفظ نزدیک به «سَمِن»).",
  calm: "حرف l در calm ناخوانا است (تلفظ نزدیک به «کام»).",
  half: "حرف l در half ناخوانا است (تلفظ نزدیک به «هَف / هاف»).",
  walk: "حرف l در walk ناخوانا است (تلفظ نزدیک به «واک»).",
  talk: "حرف l در talk ناخوانا است (تلفظ نزدیک به «تاک»).",
};

function normalizeToken(token: string): string {
  return token.toLowerCase().replace(/[\u2018\u2019']/g, "").replace(/[^a-z0-9]/g, "");
}

function tokenizeDisplay(text: string): { display: string; norm: string }[] {
  return text
    .trim()
    .split(/\s+/)
    .map((raw) => ({ display: raw.replace(/^[.,!?;:"()]+|[.,!?;:"()]+$/g, "") || raw, norm: normalizeToken(raw) }))
    .filter((t) => t.norm.length > 0);
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0]!;
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j]!;
      dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j]!, dp[j - 1]!);
      prev = temp;
    }
  }
  return dp[b.length]!;
}

function wordSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const maxLen = Math.max(a.length, b.length);
  return Math.max(0, 1 - levenshtein(a, b) / maxLen);
}

/** یافتن نکتهٔ حرف ناخوانا برای خود واژه یا اولین واژهٔ حساس در جملهٔ هدف */
export function getSilentLetterTip(targetText: string): string | undefined {
  for (const tok of tokenizeDisplay(targetText)) {
    const tip = SILENT_LETTER_TIPS[tok.norm];
    if (tip) return tip;
  }
  return undefined;
}

/** مقایسهٔ کلمه‌به‌کلمهٔ گفتار کاربر با واژه یا جملهٔ هدف (هم‌ترازی DP برای جلوگیری از خطای شیفت) */
export function evaluateShadowingSpeech(targetText: string, spokenText: string): ShadowEvaluation {
  const targetTokens = tokenizeDisplay(targetText);
  const spokenTokens = tokenizeDisplay(spokenText);
  const silentLetterTip = getSilentLetterTip(targetText);

  if (targetTokens.length === 0) {
    return { score: 0, exactCount: 0, closeCount: 0, missedCount: 0, tokens: [], feedbackFa: "متن هدفی برای تمرین وجود ندارد.", silentLetterTip };
  }

  const m = targetTokens.length;
  const n = spokenTokens.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  const scorePair = (ti: number, si: number): number => {
    const t = targetTokens[ti]!.norm;
    const s = spokenTokens[si]!.norm;
    if (t === s) return 1;
    const sim = wordSimilarity(t, s);
    return sim >= 0.6 ? 0.6 : -0.25;
  };

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i]![j] = Math.max(dp[i - 1]![j]!, dp[i]![j - 1]!, dp[i - 1]![j - 1]! + scorePair(i - 1, j - 1));
    }
  }

  const aligned = new Map<number, string>();
  let i = m;
  let j = n;
  while (i > 0 && j > 0) {
    const diag = dp[i - 1]![j - 1]! + scorePair(i - 1, j - 1);
    if (Math.abs(dp[i]![j]! - diag) < 1e-6 && scorePair(i - 1, j - 1) > 0) {
      aligned.set(i - 1, spokenTokens[j - 1]!.display);
      i--;
      j--;
    } else if (dp[i - 1]![j]! >= dp[i]![j - 1]!) {
      i--;
    } else {
      j--;
    }
  }

  let exactCount = 0;
  let closeCount = 0;
  let missedCount = 0;
  const tokens: ShadowWordDiff[] = targetTokens.map((t, idx) => {
    const sp = aligned.get(idx);
    if (!sp) { missedCount++; return { target: t.display, status: "missed" }; }
    const normSp = normalizeToken(sp);
    if (normSp === t.norm) { exactCount++; return { target: t.display, spoken: sp, status: "exact" }; }
    closeCount++;
    return { target: t.display, spoken: sp, status: "close" };
  });

  const score = Math.round(((exactCount + closeCount * 0.6) / m) * 100);
  const feedbackFa =
    score >= 90 ? "عالی! تلفظ بسیار واضح و دقیق بود."
      : score >= 65 ? "خوب بود! روی واژه‌های زرد و قرمز یک بار دیگر مکث کن."
        : "نیاز به یک بار تمرین بیشتر دارد؛ ابتدا روی پخش آهسته بزن و دوباره بگو.";

  return { score, exactCount, closeCount, missedCount, tokens, feedbackFa, silentLetterTip };
}

/** تبدیل خطاهای دسترسی و نبود میکروفون مرورگر به پیام فارسی شفاف */
export function formatMicErrorFa(err: unknown): string {
  const name = err instanceof Error ? err.name : typeof err === "string" ? err : "";
  const msg = err instanceof Error ? err.message : "";
  if (/NotAllowed|PermissionDenied|SecurityError/i.test(name + msg)) {
    return "دسترسی به میکروفون داده نشد؛ لطفاً از تنظیمات مرورگر اجازهٔ میکروفون را فعال کنید.";
  }
  if (/NotFound|DevicesNotFound/i.test(name + msg)) {
    return "میکروفونی روی دستگاه شما پیدا نشد.";
  }
  if (/NotReadable|TrackStartError/i.test(name + msg)) {
    return "میکروفون توسط برنامهٔ دیگری در حال استفاده است.";
  }
  return "دریافت صدا ناموفق بود؛ لطفاً میکروفون را بررسی کرده و دوباره تلاش کنید.";
}
