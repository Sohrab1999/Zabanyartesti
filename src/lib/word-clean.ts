/**
 * ماژول نرمال‌ساز هوشمند سرواژه، استخراج نقش دستوری درون‌خطی و تمیزسازی متن تلفظ (فاز ۱-۱).
 *
 * مسئولیت‌ها:
 *  ۱. حذف برچسب‌های دستوری درون‌خطی مانند `(n, v)`، `(adj)`، `(n, adj, v)` از رشتهٔ واژه.
 *  ۲. استخراج خودکار نقش دستوری (`extractInlinePos`) برای واژه‌هایی که فیلد `pos` مجزا ندارند.
 *  ۳. باز کردن معادل‌های دارای علامت مساوی مانند `fall = autumn` و `nobody = no one`.
 *  ۴. حذف آلودگی‌های غیرانگلیسی درون‌خطی مانند `((ببر))` یا `«پَسپُرت»` و فرم‌های گذشته مثل `find (found)`.
 *  ۵. آماده‌سازی متن تمیز برای موتور تلفظ صوتی (`cleanSpeechText`).
 */

/** الگوی تشخیص برچسب‌های نقش دستوری داخل پرانتز مانند `(n)`, `(n, v)`, `(n,adj)`, `(n, adj, v)`, `(phr.v.)` */
const INLINE_POS_PAREN_RE =
  /\(\s*((?:(?:n|v|adj|adv|prep|conj|pron|det|interj|phr(?:\.\s*v)?)\.?\s*(?:,|\/|\s)\s*)*(?:n|v|adj|adv|prep|conj|pron|det|interj|phr(?:\.\s*v)?)\.?)\s*\)/gi;

/** فرم‌های گذشته یا توضیحات انگلیسی داخل پرانتز که بخشی از عبارت حرف‌اضافه‌ای نیستند */
const NON_PHRASE_PAREN_SET = new Set([
  "found",
  "sold",
  "spent",
  "shone",
  "compact disk",
  "years old",
]);

/** کاراکترهای فارسی/عربی و گیومه‌های تزئینی */
const NON_LATIN_NOISE_RE = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF«»]+/g;

/** نرمال‌سازی پایهٔ رشتهٔ انگلیسی (آپاستروف استاندارد، حذف علائم اضافی، حروف کوچک) */
export function normalizeAsciiWord(raw: string): string {
  return raw
    .replace(/[’‘`]/g, "'")
    .replace(/\s*-\s*/g, "-")
    .replace(/[^A-Za-z0-9' \-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/**
 * استخراج نقش دستوری درون‌خطی از رشتهٔ واژه (در صورت وجود).
 * مثال: `"light (n, adj, v)"` -> `"n., adj., v."`
 */
export function extractInlinePos(raw: string, existingPos?: string): string | undefined {
  if (existingPos && existingPos.trim()) return existingPos.trim();
  const match = INLINE_POS_PAREN_RE.exec(raw);
  INLINE_POS_PAREN_RE.lastIndex = 0;
  if (!match?.[1]) return undefined;
  const parts = match[1]
    .split(/[,/]|\s+/)
    .map((p) => p.trim().replace(/\.$/, "").toLowerCase())
    .filter(Boolean);
  if (parts.length === 0) return undefined;
  return parts.map((p) => `${p}.`).join(", ");
}

/**
 * استخراج سرواژهٔ تمیز انگلیسی برای نمایش یا تطبیق پایه.
 * مثال‌ها:
 *  - `"order (n)"` -> `"order"`
 *  - `"dress (n, v)"` -> `"dress"`
 *  - `"find (found)"` -> `"find"`
 *  - `"tiger ((ببر))"` -> `"tiger"`
 *  - `"passport «پَسپُرت»"` -> `"passport"`
 *  - `"fall = autumn"` -> `"fall"`
 */
export function cleanHeadword(raw: string): string {
  const firstSide = raw.split("=")[0] ?? raw;
  const withoutNoise = firstSide
    .replace(NON_LATIN_NOISE_RE, " ")
    .replace(INLINE_POS_PAREN_RE, " ")
    .replace(/\(\s*\)/g, " ")
    .replace(/\(([^)]*)\)/g, (_full, inner: string) => {
      const cleanInner = inner.trim().toLowerCase();
      if (!cleanInner || NON_PHRASE_PAREN_SET.has(cleanInner)) return " ";
      return " ";
    });
  return normalizeAsciiWord(withoutNoise);
}

/**
 * تولید تمام کلیدهای نرمال‌شدهٔ قابل‌جست‌وجو برای یک مدخل واژه:
 *  - برای `"fall = autumn"` -> `["fall", "autumn"]`
 *  - برای `"depend (on)"` -> `["depend", "depend on"]`
 *  - برای `"(the) Caspian Sea"` -> `["caspian sea", "the caspian sea"]`
 *  - برای `"order (n)"` -> `["order"]`
 */
export function expandHeadwordVariants(raw: string): string[] {
  const out = new Set<string>();
  const sides = raw.split("=").map((s) => s.trim()).filter(Boolean);

  for (const side of sides) {
    const base = cleanHeadword(side);
    if (base) out.add(base);

    const strippedPos = side
      .replace(NON_LATIN_NOISE_RE, " ")
      .replace(INLINE_POS_PAREN_RE, " ");

    if (/\([^)]+\)/.test(strippedPos)) {
      const expanded = strippedPos.replace(/\(([^)]+)\)/g, (_m, inner: string) => {
        const cleanInner = inner.trim().toLowerCase();
        if (NON_PHRASE_PAREN_SET.has(cleanInner)) return " ";
        return ` ${inner} `;
      });
      const normExpanded = normalizeAsciiWord(expanded);
      if (normExpanded) out.add(normExpanded);
    }
  }
  return [...out];
}

/**
 * تمیزسازی متن واژه پیش از ارسال به موتور تلفظ (`SpeakButton`).
 * حروف راهنمای دستوری مثل `(n, v)` و کاراکترهای فارسی را حذف می‌کند تا فقط خود واژه خوانده شود.
 */
export function cleanSpeechText(raw: string): string {
  const cleaned = raw
    .replace(NON_LATIN_NOISE_RE, " ")
    .replace(INLINE_POS_PAREN_RE, " ")
    .replace(/\(\s*\)/g, " ")
    .replace(/\(([^)]+)\)/g, (_m, inner: string) => {
      const cleanInner = inner.trim().toLowerCase();
      if (NON_PHRASE_PAREN_SET.has(cleanInner)) return "";
      return ` ${inner.trim()} `;
    })
    .replace(/\s*=\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();

  return cleaned || raw.trim();
}

/** تشخیص کاراکترهای واقعی آوانگاری بین‌المللی (IPA) */
const IPA_SYMBOL_RE = /[ˈˌːəɪʊɔæɑʌɜʃʒθðŋɒɛɪ̈ʊ̈]/;
/** جلوگیری از نشت برچسب‌های فارسی/عربی (مثل «داستان ۱» یا «درس ۲») به فیلد phonetic */
const NON_IPA_SCRIPT_RE = /[\u0600-\u06FF]/;

/**
 * پالایش و انتخاب بهترین آوانگاری (فاز ۳-۱ + پاک‌سازی فاز ۰):
 * ۱. اگر آوانگاری خام شامل حروف فارسی/عربی باشد یا صرفاً تکرار خودِ کلمه باشد، حذف/جایگزین می‌شود.
 * ۲. اگر آوانگاری استاندارد IPA در اطلس موجود باشد و آوانگاری خام فاقد نمادهای IPA باشد،
 *    نسخهٔ استاندارد IPA اطلس جایگزین می‌شود.
 */
export function resolveBestPhonetic(
  word: string,
  rawPhonetic?: string,
  atlasUk?: string,
  atlasUs?: string,
): string {
  const head = cleanHeadword(word);
  const atlasIpa = (atlasUk || atlasUs || "").trim();
  const raw = (rawPhonetic || "").trim();
  if (!raw || NON_IPA_SCRIPT_RE.test(raw)) return atlasIpa;

  const bareRaw = raw
    .replace(/^[/[\s]+|[/\]\s]+$/g, "")
    .trim()
    .toLowerCase();

  if (!bareRaw || (head && bareRaw === head)) {
    return atlasIpa;
  }

  const hasIpaSymbol = IPA_SYMBOL_RE.test(raw);
  if (!hasIpaSymbol && (bareRaw.includes(" ") || /gh|ough|ph|ck|qu|kk|kw/.test(bareRaw))) {
    return atlasIpa;
  }

  if (atlasIpa && !hasIpaSymbol && IPA_SYMBOL_RE.test(atlasIpa)) {
    return atlasIpa;
  }

  return raw;
}

