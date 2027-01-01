/**
 * موتور سبک هایلایت متناظر انگلیسی-فارسی (Parallel Focus Highlighting)
 * و تجزیهٔ واژگان داخل جمله‌های مثال برای کلیک زنجیره‌ای (Recursive Mini-Lookup).
 */

export interface TextSpan {
  start: number;
  end: number;
}

export interface ExampleToken {
  text: string;
  lookupWord?: string;
  isTarget: boolean;
}

const FA_STOP_WORDS = new Set([
  "به", "در", "از", "با", "را", "که", "و", "یا", "این", "آن", "یک", "برای", "بر", "تا", "هم",
  "می", "نمی", "است", "بود", "شد", "شود", "کرد", "کردن", "شدن", "داشتن", "دادن", "گرفتن",
  "ساختن", "یافتن", "آوردن", "زدن", "خوردن", "رفتن", "آمدن", "ماندن", "گذشتن", "گذاشتن",
  "کسی", "چیزی", "فردی", "حالت", "نوعی", "بهترین", "بسیار", "خیلی", "خود", "همه", "هیچ",
]);

const FA_LIGHT_VERBS = [
  "کردن", "شدن", "دادن", "گرفتن", "ساختن", "یافتن", "آوردن", "زدن", "خوردن",
  "داشتن", "گذاشتن", "کشیدن", "رفتن", "آمدن", "بستن", "بردن", "افتادن", "انداختن",
];

const FA_IRREGULAR_STEMS: Record<string, readonly string[]> = {
  رفتن: ["رفت", "می‌رو", "نمی‌رو", "برو"],
  آمدن: ["آمد", "می‌آی", "نمی‌آی", "بیای"],
  دیدن: ["دید", "می‌بین", "نمی‌بین", "ببین"],
  گفتن: ["گفت", "می‌گوی", "نمی‌گوی", "بگوی"],
  نوشتن: ["نوشت", "می‌نویس", "نمی‌نویس", "بنویس"],
  خواندن: ["خواند", "می‌خوان", "نمی‌خوان", "بخوان"],
  گرفتن: ["گرفت", "می‌گیر", "نمی‌گیر", "بگیر"],
  دادن: ["داد", "می‌ده", "نمی‌ده", "بده"],
  داشتن: ["داشت", "دارد", "دارم", "داری", "داریم", "دارند"],
  کردن: ["کرد", "می‌کن", "نمی‌کن", "بکن"],
  شدن: ["شد", "می‌شو", "نمی‌شو", "بشو"],
  خواستن: ["خواست", "می‌خواه", "نمی‌خواه", "بخواه"],
  توانستن: ["توانست", "می‌توان", "نمی‌توان", "بتوان"],
  دانستن: ["دانست", "می‌دان", "نمی‌دان", "بدان"],
  آوردن: ["آورد", "می‌آور", "نمی‌آور", "بیاور"],
  بردن: ["برد", "می‌بر", "نمی‌بر", "ببر"],
  خوردن: ["خورد", "می‌خور", "نمی‌خور", "بخور"],
  یافتن: ["یافت", "می‌یاب", "نمی‌یاب", "بیاب"],
  ساختن: ["ساخت", "می‌ساز", "نمی‌ساز", "بساز"],
  نشستن: ["نشست", "می‌نشین", "نمی‌نشین", "بنشین"],
  ایستادن: ["ایستاد", "می‌ایست", "نمی‌ایست", "بایست"],
  شنیدن: ["شنید", "می‌شنو", "نمی‌شنو", "بشنو"],
  فهمیدن: ["فهمید", "می‌فهم", "نمی‌فهم", "بفهم"],
  خریدن: ["خرید", "می‌خر", "نمی‌خر", "بخر"],
  فروختن: ["فروخت", "می‌فروش", "نمی‌فروش", "بفروش"],
  گذاشتن: ["گذاشت", "می‌گذار", "نمی‌گذار", "بگذار"],
};

const FA_LETTER_RE = /[\u0600-\u06FF]/;
const EN_WORD_SPLIT_RE = /([A-Za-z]+(?:['’-][A-Za-z]+)*)/g;

/** نرمال‌سازی هم‌طول فارسی (۱-به-۱ برای حفظ دقیق اندیس‌های رشتهٔ اصلی) */
function normFaSameLength(text: string): string {
  return text
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/أ|إ|آ/g, "ا");
}

function addCandidate(out: Set<string>, raw: string) {
  const clean = normFaSameLength(raw)
    .replace(/[()«»""'.,!?؟؛:]/g, " ")
    .replace(/\u200C+/g, "\u200C")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length < 2 || FA_STOP_WORDS.has(clean)) return;
  out.add(clean);
  if (clean.includes("\u200C")) out.add(clean.replace(/\u200C/g, " "));
}

/** استخراج ریشه‌ها و معادل‌های محتوایی فارسی از معنای حس دیکشنری */
export function extractPersianFocusTerms(meanings: readonly (string | undefined)[]): string[] {
  const out = new Set<string>();
  for (const raw of meanings) {
    if (!raw) continue;
    const withoutParens = raw.replace(/\([^)]*\)/g, " ");
    const chunks = withoutParens.split(/[،,؛;/|–—-]+/);
    for (const chunk of chunks) {
      const trimmed = chunk.trim();
      if (!trimmed) continue;
      addCandidate(out, trimmed);

      const words = trimmed.split(/\s+/).filter(Boolean);
      const last = words[words.length - 1];
      if (words.length >= 2 && last && FA_LIGHT_VERBS.includes(last)) {
        addCandidate(out, words.slice(0, -1).join(" "));
      }
      for (const w of words) {
        const nw = normFaSameLength(w);
        if (FA_IRREGULAR_STEMS[nw]) {
          for (const stem of FA_IRREGULAR_STEMS[nw]) addCandidate(out, stem);
        } else if (nw.length >= 4 && (nw.endsWith("یدن") || nw.endsWith("اندن"))) {
          addCandidate(out, nw.slice(0, -1));
          addCandidate(out, nw.slice(0, -3));
        } else if (nw.length >= 4 && nw.endsWith("دن") && !FA_LIGHT_VERBS.includes(nw)) {
          addCandidate(out, nw.slice(0, -1));
        }
        if (nw.length >= 3 && !FA_STOP_WORDS.has(nw)) addCandidate(out, nw);
      }
    }
  }
  return Array.from(out).sort((a, b) => b.length - a.length);
}

/** یافتن بازه‌های متناظر واژهٔ هدف در جملهٔ فارسی (بدون تغییر در متن نمایشی و حداکثر ۲ بازه) */
export function findParallelFocusSpans(
  faText: string,
  meanings: readonly (string | undefined)[],
  maxSpans = 2,
): TextSpan[] {
  if (!faText || !FA_LETTER_RE.test(faText)) return [];
  const terms = extractPersianFocusTerms(meanings);
  if (terms.length === 0) return [];

  const normText = normFaSameLength(faText);
  const spans: TextSpan[] = [];
  const overlaps = (s: number, e: number) => spans.some((p) => s < p.end && e > p.start);

  for (const term of terms) {
    if (spans.length >= maxSpans) break;
    let from = 0;
    while (from < normText.length && spans.length < maxSpans) {
      const idx = normText.indexOf(term, from);
      if (idx === -1) break;
      from = idx + term.length;

      const prevCh = idx > 0 ? normText[idx - 1]! : " ";
      const prev2 = idx > 1 ? normText.slice(Math.max(0, idx - 3), idx) : "";
      const validLeft =
        !FA_LETTER_RE.test(prevCh) ||
        prevCh === "\u200C" ||
        prev2.endsWith("می") ||
        prev2.endsWith("نمی") ||
        prevCh === "ب" ||
        prevCh === "ن";
      if (!validLeft) continue;

      let end = idx + term.length;
      while (end < normText.length && (FA_LETTER_RE.test(normText[end]!) || normText[end] === "\u200C")) {
        end++;
      }
      if (end - (idx + term.length) > 5) continue;
      if (!overlaps(idx, end)) spans.push({ start: idx, end });
    }
  }

  return spans.sort((a, b) => a.start - b.start);
}

/** تجزیهٔ جملهٔ انگلیسی به توکن‌های قابل کلیک با تشخیص دقیق واژهٔ هدف (تک‌واژه یا عبارت) */
export function tokenizeExampleWords(sentence: string, headword: string): ExampleToken[] {
  const cleanHead = headword.trim().toLowerCase();
  if (!sentence) return [];

  const escaped = cleanHead.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const phraseRe =
    cleanHead.length >= 2
      ? new RegExp(`(\\b${escaped}(?:s|es|ed|ing|d|er|est|ly)?\\b)`, "gi")
      : null;

  const chunks = phraseRe ? sentence.split(phraseRe) : [sentence];
  const tokens: ExampleToken[] = [];

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    if (!chunk) continue;
    if (phraseRe && i % 2 === 1) {
      tokens.push({ text: chunk, isTarget: true });
      continue;
    }
    const subParts = chunk.split(EN_WORD_SPLIT_RE);
    for (const part of subParts) {
      if (!part) continue;
      if (/^[A-Za-z]/.test(part) && part.replace(/[^A-Za-z]/g, "").length >= 2) {
        const normWord = part.replace(/[\u2018\u2019]/g, "'").toLowerCase();
        tokens.push({ text: part, lookupWord: normWord, isTarget: false });
      } else {
        tokens.push({ text: part, isTarget: false });
      }
    }
  }
  return tokens;
}
