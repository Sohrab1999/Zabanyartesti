/**
 * نرمال‌سازی متن برای جست‌وجوی دوزبانه (فارسی/عربی/انگلیسی) و برجسته‌سازی امن عبارت تطبیق‌یافته.
 * مستقل از DOM و قابل تست واحد مستقیم در Node/Bun.
 */

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

// حرکات و اعراب عربی + کشیده (تطویل)
const DIACRITICS_RE = /[\u064B-\u065F\u0670\u0640]/g;

/**
 * یکسان‌سازی حروف فارسی/عربی (`ي→ی`، `ك→ک`، `ة→ه`، `أ/إ/آ→ا`)، حذف اعراب،
 * تبدیل نیم‌فاصله (`\u200c`) به فاصله و یکسان‌سازی ارقام فارسی/عربی به انگلیسی.
 */
export function normalizeSearchText(input: string): string {
  if (!input) return "";
  let out = "";
  const stripped = input.replace(DIACRITICS_RE, "");

  for (let i = 0; i < stripped.length; i += 1) {
    const ch = stripped[i]!;
    if (ch === "ي" || ch === "ى" || ch === "ئ") {
      out += "ی";
      continue;
    }
    if (ch === "ك") {
      out += "ک";
      continue;
    }
    if (ch === "ة" || ch === "ۀ") {
      out += "ه";
      continue;
    }
    if (ch === "أ" || ch === "إ" || ch === "آ") {
      out += "ا";
      continue;
    }
    if (ch === "\u200c" || ch === "\u200f" || ch === "\u200e") {
      out += " ";
      continue;
    }
    const pi = PERSIAN_DIGITS.indexOf(ch);
    if (pi >= 0) {
      out += String(pi);
      continue;
    }
    const ai = ARABIC_DIGITS.indexOf(ch);
    if (ai >= 0) {
      out += String(ai);
      continue;
    }
    out += ch;
  }

  return out.toLowerCase().replace(/\s+/g, " ").trim();
}

export interface HighlightSegment {
  text: string;
  match: boolean;
}

/**
 * جداسازی ایمن زیررشتهٔ تطبیق‌یافته برای نمایش `<mark>` بدون استفاده از HTML خام.
 * با نرمال‌سازی کاراکتربه‌کاراکتر، تطبیق روی `ي/ی`، `ك/ک` و حروف بزرگ/کوچک را نیز پشتیبانی می‌کند.
 */
export function splitHighlightSegments(text: string, query: string): HighlightSegment[] {
  const needle = normalizeSearchText(query);
  if (!text || needle.length < 2) return [{ text, match: false }];

  // نگاشت هر کاراکتر متن نرمال‌شده به اندیس اصلی آن در `text`
  const normChars: string[] = [];
  const origIndices: number[] = [];
  let prevSpace = true;

  for (let i = 0; i < text.length; i += 1) {
    const raw = text[i]!;
    if (DIACRITICS_RE.test(raw)) {
      DIACRITICS_RE.lastIndex = 0;
      continue;
    }
    const ch = normalizeSearchText(raw);
    const normalized = ch === "" ? " " : ch;
    if (normalized === " ") {
      if (prevSpace) continue;
      prevSpace = true;
    } else {
      prevSpace = false;
    }
    normChars.push(normalized);
    origIndices.push(i);
  }

  const hay = normChars.join("");
  const matchIdx = hay.indexOf(needle);
  if (matchIdx < 0) return [{ text, match: false }];

  const startOrig = origIndices[matchIdx]!;
  const endNormIdx = matchIdx + needle.length - 1;
  const endOrig = (origIndices[endNormIdx] ?? text.length - 1) + 1;

  const segments: HighlightSegment[] = [];
  if (startOrig > 0) segments.push({ text: text.slice(0, startOrig), match: false });
  segments.push({ text: text.slice(startOrig, endOrig), match: true });
  if (endOrig < text.length) segments.push({ text: text.slice(endOrig), match: false });
  return segments;
}
