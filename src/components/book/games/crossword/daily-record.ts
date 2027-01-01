// ─── ذخیره و مقایسهٔ بهترین رکورد روزانهٔ جدول (per-book + YYYY-MM-DD) و خلاصهٔ متنی بدون اسپویل (TASK-016) ───

export interface CrosswordDailyRecord {
  date: string;
  stars: 1 | 2 | 3;
  secs: number;
  hints: number;
  words: number;
  updatedAt: number;
}

export interface DailyStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const DAILY_KEY_PREFIX = "visionone:crossword:daily-best";
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SEED_DATE_RE = /(\d{4}-\d{2}-\d{2})$/;
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const snapshotCache = new Map<string, { raw: string | null; date: string; value: CrosswordDailyRecord | null }>();

/** تبدیل رقم‌های انگلیسی به فارسی بدون جداکنندهٔ هزارگان */
export function toPersianDigitsRaw(input: string | number): string {
  return String(input).replace(/\d/g, (d) => FA_DIGITS[Number(d)] ?? d);
}

/** فرمت زمان M:SS با ارقام فارسی (خالص و مستقل از DOM) */
export function formatDailyTimeFa(secs: number): string {
  const safe = Math.max(0, Math.round(Number.isFinite(secs) ? secs : 0));
  return `${toPersianDigitsRaw(Math.floor(safe / 60))}:${toPersianDigitsRaw(String(safe % 60).padStart(2, "0"))}`;
}

/** تاریخ محلی امروز در قالب `YYYY-MM-DD` */
export function todayIsoDate(now: Date = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

/** استخراج تاریخ `YYYY-MM-DD` از `dailySeed` یا تاریخ محلی امروز */
export function extractDailyDate(dailySeed: string | null | undefined, fallback: Date = new Date()): string {
  return (dailySeed ? SEED_DATE_RE.exec(dailySeed)?.[1] : null) ?? todayIsoDate(fallback);
}

/** فرمت تاریخ `YYYY-MM-DD` به ارقام فارسی بدون جداکنندهٔ هزارگان (مناسب درون `<bdi dir="ltr">`) */
export function formatDailyDateFa(isoDate: string): string {
  return toPersianDigitsRaw(isoDate.trim());
}

export function getCrosswordDailyKey(bookId: string): string {
  return `${DAILY_KEY_PREFIX}:${bookId || "default"}`;
}

export function isValidCrosswordDailyRecord(raw: unknown): raw is CrosswordDailyRecord {
  if (!raw || typeof raw !== "object") return false;
  const r = raw as Partial<CrosswordDailyRecord>;
  return (
    typeof r.date === "string" && ISO_DATE_RE.test(r.date) &&
    (r.stars === 1 || r.stars === 2 || r.stars === 3) &&
    typeof r.secs === "number" && Number.isFinite(r.secs) && r.secs >= 1 &&
    typeof r.hints === "number" && Number.isFinite(r.hints) && r.hints >= 0 &&
    typeof r.words === "number" && Number.isFinite(r.words) && r.words >= 1
  );
}

/** مقایسهٔ رکورد روزانه: روز جدید همیشه جایگزین می‌شود؛ در یک روز، ستارهٔ بیشتر ← راهنمای کمتر ← زمان کمتر */
export function isBetterCrosswordDailyRecord(
  candidate: Pick<CrosswordDailyRecord, "date" | "stars" | "secs" | "hints">,
  prev: CrosswordDailyRecord | null,
): boolean {
  if (!prev || prev.date !== candidate.date) return true;
  if (candidate.stars !== prev.stars) return candidate.stars > prev.stars;
  if (candidate.hints !== prev.hints) return candidate.hints < prev.hints;
  return candidate.secs < prev.secs;
}

function defaultStorage(): DailyStorageLike | null {
  if (typeof window === "undefined") return null;
  try { return window.localStorage; } catch { return null; }
}

/** خواندن بهترین رکورد امروز با انقضای خودکار در روز بعد و کش ارجاعی برای `useSyncExternalStore` */
export function loadCrosswordDailyRecord(
  bookId: string,
  expectedDate: string = todayIsoDate(),
  storage: DailyStorageLike | null = defaultStorage(),
): CrosswordDailyRecord | null {
  if (!storage) return null;
  const key = getCrosswordDailyKey(bookId);
  let raw: string | null = null;
  try { raw = storage.getItem(key); } catch { return null; }
  const cached = snapshotCache.get(key);
  if (cached && cached.raw === raw && cached.date === expectedDate) return cached.value;

  let value: CrosswordDailyRecord | null = null;
  if (raw) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (isValidCrosswordDailyRecord(parsed) && parsed.date === expectedDate) value = parsed;
    } catch { value = null; }
  }
  snapshotCache.set(key, { raw, date: expectedDate, value });
  return value;
}

/** ذخیرهٔ رکورد روزانه در صورت بهتر بودن و اطلاع‌رسانی به اشتراک‌کنندگان */
export function saveCrosswordDailyAttempt(
  bookId: string,
  candidate: Omit<CrosswordDailyRecord, "updatedAt">,
  storage: DailyStorageLike | null = defaultStorage(),
  nowMs: number = Date.now(),
): { record: CrosswordDailyRecord; isNewBest: boolean } {
  const prev = loadCrosswordDailyRecord(bookId, candidate.date, storage);
  if (!isBetterCrosswordDailyRecord(candidate, prev) && prev) return { record: prev, isNewBest: false };
  const next: CrosswordDailyRecord = { ...candidate, updatedAt: nowMs };
  if (storage) {
    const key = getCrosswordDailyKey(bookId);
    try {
      const serialized = JSON.stringify(next);
      storage.setItem(key, serialized);
      snapshotCache.set(key, { raw: serialized, date: candidate.date, value: next });
      if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("visionone:game-data"));
    } catch { /* localStorage در دسترس نیست */ }
  }
  return { record: next, isNewBest: true };
}

/** ساخت خلاصهٔ متنی بدون اسپویل برای کپی و اشتراک‌گذاری نتیجهٔ جدول روزانه */
export function formatCrosswordDailyShareSummary(params: {
  date: string;
  stars: number;
  secs: number;
  hints: number;
  words: number;
  wrongChecked: number;
}): string {
  const starsSafe = Math.max(1, Math.min(3, Math.round(params.stars)));
  return [
    `جدول کلمات متقاطع — چالش روزانه ${formatDailyDateFa(params.date)}`,
    `ستاره: ${toPersianDigitsRaw(starsSafe)} از ۳ | زمان: ${formatDailyTimeFa(params.secs)}`,
    `واژه‌ها: ${toPersianDigitsRaw(params.words)} | راهنما: ${toPersianDigitsRaw(params.hints)} | خطا: ${toPersianDigitsRaw(params.wrongChecked)}`,
    "رکورد امروز من در جدول روزانه را امتحان کن!",
  ].join("\n");
}
