import crypto from "node:crypto";
import { db } from "@/lib/db";
import { normalizeExampleKey } from "./bilingual-corpus";
import { PERSIAN_RE } from "./local-aggregator-suggest";

const EXAMPLE_KEY_PREFIX = "ex::";
const memoryCache = new Map<string, string>();
const MAX_MEMORY_ENTRIES = 1000;
const MIN_SENTENCE_LEN = 3;
const MAX_SENTENCE_LEN = 260;
const LATIN_LETTER_RE = /[A-Za-z]/;
const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;

/** اعتبارسنجی امن ورودی درخواست ترجمهٔ خودکار جملهٔ مثال */
export function validateTranslateExampleInput(raw: unknown):
  | { ok: true; sentence: string; headword?: string }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "بدنهٔ درخواست نامعتبر است." };
  }
  const obj = raw as { sentence?: unknown; headword?: unknown };
  if (typeof obj.sentence !== "string") {
    return { ok: false, error: "جملهٔ انگلیسی ارسال نشده است." };
  }
  const sentence = obj.sentence.replace(CONTROL_CHARS_RE, " ").replace(/\s+/g, " ").trim();
  if (sentence.length < MIN_SENTENCE_LEN || sentence.length > MAX_SENTENCE_LEN || !LATIN_LETTER_RE.test(sentence)) {
    return { ok: false, error: "جملهٔ انگلیسی باید بین ۳ تا ۲۶۰ نویسه و شامل حروف انگلیسی باشد." };
  }
  const headword =
    typeof obj.headword === "string"
      ? obj.headword.replace(CONTROL_CHARS_RE, " ").replace(/\s+/g, " ").trim().slice(0, 60) || undefined
      : undefined;
  return { ok: true, sentence, headword };
}

/** ساخت کلید پایدار و یکتا برای ذخیرهٔ ترجمهٔ یک جمله در جدول کش دائمی */
export function buildExampleCacheHeadword(sentence: string): string | null {
  const norm = normalizeExampleKey(sentence);
  if (!norm) return null;
  const hash = crypto.createHash("sha256").update(norm).digest("hex").slice(0, 32);
  return `${EXAMPLE_KEY_PREFIX}${hash}`;
}

function setMemory(key: string, fa: string) {
  if (memoryCache.size >= MAX_MEMORY_ENTRIES) {
    const firstKey = memoryCache.keys().next().value;
    if (firstKey) memoryCache.delete(firstKey);
  }
  memoryCache.set(key, fa);
}

/** خواندن ترجمهٔ فارسی ذخیره‌شده برای یک جمله (ابتدا RAM، سپس کش دائمی دیتابیس) */
export async function readCachedExampleTranslation(sentence: string): Promise<string | null> {
  const dbKey = buildExampleCacheHeadword(sentence);
  if (!dbKey) return null;
  const inMem = memoryCache.get(dbKey);
  if (inMem) return inMem;

  try {
    const row = await db.dictionaryEnrichment.findUnique({ where: { headword: dbKey } });
    if (!row) return null;
    const parsed = JSON.parse(row.payload) as { fa?: unknown };
    if (typeof parsed?.fa === "string" && PERSIAN_RE.test(parsed.fa)) {
      const fa = parsed.fa.trim();
      setMemory(dbKey, fa);
      return fa;
    }
    return null;
  } catch {
    return null;
  }
}

/** ذخیرهٔ دائمی ترجمهٔ فارسی یک جمله در کش سرور (Generate Once, Serve Forever) */
export async function saveCachedExampleTranslation(
  sentence: string,
  faRaw: string,
  headword?: string,
): Promise<boolean> {
  const dbKey = buildExampleCacheHeadword(sentence);
  const fa = faRaw.trim().replace(/\s+/g, " ").slice(0, 320);
  if (!dbKey || !fa || !PERSIAN_RE.test(fa)) return false;

  setMemory(dbKey, fa);
  try {
    const payload = JSON.stringify({
      en: sentence.trim().slice(0, 260),
      fa,
      headword: headword?.trim().slice(0, 60) || undefined,
    });
    await db.dictionaryEnrichment.upsert({
      where: { headword: dbKey },
      update: { payload, source: "ai" },
      create: { headword: dbKey, payload, source: "ai" },
    });
    return true;
  } catch {
    return false;
  }
}

/** برای پاک‌سازی کش حافظه در تست‌های واحد */
export function clearExampleMemoryCacheForTests() {
  memoryCache.clear();
}
