/**
 * قرارداد، ثابت‌ها، مشخصات بسته‌های ماژولار EN↔FA و منطق خالص وضعیت
 * برای موتور مترجم آفلاین TinyTranslate در مرورگر (تک‌نخی و سازگار با iframe).
 */

export const TINY_TRANSLATE_CACHE_NAME = "visionone-tinytranslate-v1";
export const TINY_TRANSLATE_CDN_ROOT = "https://dkaraush.github.io/tinytranslate";
export const TINY_TRANSLATE_VERSION_QUERY = "v=61229-links";
export const TINY_TRANSLATE_WORKER_URL = "/workers/tiny-translate.worker.js";
export const TINY_TRANSLATE_WASM_EST_BYTES = 450_000;

export const TINY_TRANSLATE_WASM_CANDIDATES = [
  "tinytranslate-relaxed.wasm",
  "tinytranslate.wasm",
  "tinytranslate-scalar.wasm",
] as const;

export type TinyTranslateLang = "en" | "fa";
export type TinyTranslateStatus = "idle" | "downloading" | "ready" | "error" | "unsupported";

export interface TinyTranslatePackSpec {
  key: string;
  kind: "core" | "lang" | "in" | "out";
  lang?: TinyTranslateLang;
  file: string;
  labelFa: string;
  estimatedBytes: number;
}

/** ۷ بستهٔ رسمی ماژولار TinyTranslate برای ترجمهٔ دوطرفهٔ انگلیسی ↔ فارسی */
export const TINY_TRANSLATE_EN_FA_PACKS: readonly TinyTranslatePackSpec[] = [
  { key: "core", kind: "core", file: "core.ttpack.gz", labelFa: "هستهٔ مرکزی مدل", estimatedBytes: 25_417_297 },
  { key: "lang:en", kind: "lang", lang: "en", file: "en.ttpack.gz", labelFa: "واژه‌نامهٔ انگلیسی", estimatedBytes: 3_379_341 },
  { key: "in:en", kind: "in", lang: "en", file: "en_in.ttpack.gz", labelFa: "رمزگذار ورودی انگلیسی", estimatedBytes: 7_045_355 },
  { key: "out:en", kind: "out", lang: "en", file: "en_out.ttpack.gz", labelFa: "رمزگشای خروجی انگلیسی", estimatedBytes: 7_479_962 },
  { key: "lang:fa", kind: "lang", lang: "fa", file: "fa.ttpack.gz", labelFa: "واژه‌نامهٔ فارسی", estimatedBytes: 3_387_800 },
  { key: "in:fa", kind: "in", lang: "fa", file: "fa_in.ttpack.gz", labelFa: "رمزگذار ورودی فارسی", estimatedBytes: 6_999_241 },
  { key: "out:fa", kind: "out", lang: "fa", file: "fa_out.ttpack.gz", labelFa: "رمزگشای خروجی فارسی", estimatedBytes: 7_398_815 },
];

export const TINY_TRANSLATE_TOTAL_EST_BYTES =
  TINY_TRANSLATE_WASM_EST_BYTES +
  TINY_TRANSLATE_EN_FA_PACKS.reduce((sum, p) => sum + p.estimatedBytes, 0);

export interface TinyTranslateSnapshot {
  status: TinyTranslateStatus;
  progressPct: number;
  downloadedBytes: number;
  totalBytes: number;
  cachedBytes: number;
  cachedFiles: number;
  currentFileLabel: string | null;
  errorFa: string | null;
  readyPairs: readonly string[];
  supported: boolean;
}

export interface TinyTranslateEnvFlags {
  hasWorker?: boolean;
  hasWebAssembly?: boolean;
  hasFetch?: boolean;
}

export function buildTinyTranslateModelUrl(file: string): string {
  return `${TINY_TRANSLATE_CDN_ROOT}/models/${file}?${TINY_TRANSLATE_VERSION_QUERY}`;
}

export function buildTinyTranslateWasmUrl(file: string): string {
  return `${TINY_TRANSLATE_CDN_ROOT}/web/${file}?${TINY_TRANSLATE_VERSION_QUERY}`;
}

export function isTinyTranslateEnvironmentSupported(flags?: TinyTranslateEnvFlags): boolean {
  const hasWorker = flags?.hasWorker ?? typeof Worker === "function";
  const hasWebAssembly = flags?.hasWebAssembly ?? typeof WebAssembly === "object";
  const hasFetch = flags?.hasFetch ?? typeof fetch === "function";
  return Boolean(hasWorker && hasWebAssembly && hasFetch);
}

export function createInitialTinyTranslateSnapshot(supported: boolean): TinyTranslateSnapshot {
  return {
    status: supported ? "idle" : "unsupported",
    progressPct: 0,
    downloadedBytes: 0,
    totalBytes: TINY_TRANSLATE_TOTAL_EST_BYTES,
    cachedBytes: 0,
    cachedFiles: 0,
    currentFileLabel: null,
    errorFa: supported ? null : "مرورگر فعلی از Web Worker یا WebAssembly پشتیبانی نمی‌کند.",
    readyPairs: [],
    supported,
  };
}

export function computeDownloadPercent(downloadedBytes: number, totalBytes: number): number {
  if (!Number.isFinite(totalBytes) || totalBytes <= 0) return 0;
  const pct = Math.round((Math.max(0, downloadedBytes) / totalBytes) * 100);
  return Math.max(0, Math.min(100, pct));
}

export function formatBytesFa(bytes: number): string {
  const safe = Math.max(0, Number.isFinite(bytes) ? bytes : 0);
  const mb = safe / (1024 * 1024);
  if (mb < 0.05) return "۰ مگابایت";
  return `${mb.toFixed(1).replace(/\./g, "٫").replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)] ?? d)} مگابایت`;
}

export function describeTinyTranslateErrorFa(err: unknown): string {
  if (err instanceof Error) {
    if (err.name === "AbortError") return "دانلود مترجم آفلاین لغو شد.";
    if (/network|failed to fetch|load failed/i.test(err.message)) {
      return "اتصال به سرور دانلود مدل برقرار نشد؛ لطفاً اینترنت خود را بررسی کنید و دوباره تلاش کنید.";
    }
    if (/worker|wasm|webassembly/i.test(err.message)) {
      return "راه‌اندازی موتور WebAssembly در این مرورگر ممکن نشد.";
    }
  }
  return "در بارگذاری مترجم آفلاین خطایی رخ داد؛ لطفاً دوباره تلاش کنید.";
}
