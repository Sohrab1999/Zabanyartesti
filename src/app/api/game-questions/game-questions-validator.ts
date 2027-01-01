export const UNAVAILABLE = "سؤال هوشمند همین حالا آماده نشد — بعداً تلاش کن";

export interface PoolItem {
  word: string;
  meaning: string;
}

export interface AiQuestion {
  word: string;
  sentence: string;
  options: string[];
  answerIndex: number;
}

export type GameKey = "cloze" | "speed-quiz";

export const WORD_MAX = 80;
export const SENTENCE_MAX = 200;

export function normKey(s: string): string {
  return s
    .replace(/\u200c/g, "")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function stripOptionPrefix(x: string): string {
  return x.replace(/^\s*(?:[a-eA-E]|[1-6])[).\-:]\s*/, "").trim();
}

export interface PoolIndex {
  items: PoolItem[];
  wordOf: Map<string, string>;
  meaningOwnerOf: Map<string, string>;
}

export function buildPoolIndex(raw: PoolItem[]): PoolIndex {
  const wordOf = new Map<string, string>();
  const meaningOwnerOf = new Map<string, string>();
  const items: PoolItem[] = [];
  for (const it of raw) {
    const wk = normKey(it.word);
    if (!wk || wordOf.has(wk)) continue;
    wordOf.set(wk, it.word);
    const mk = normKey(it.meaning);
    if (mk && !meaningOwnerOf.has(mk)) meaningOwnerOf.set(mk, it.word);
    items.push(it);
  }
  return { items, wordOf, meaningOwnerOf };
}

function asPoolWord(opt: string, pool: PoolIndex): string | null {
  const direct = pool.wordOf.get(normKey(opt));
  if (direct) return direct;
  return pool.wordOf.get(normKey(stripOptionPrefix(opt))) ?? null;
}

function asPoolMeaning(opt: string, pool: PoolIndex): string | null {
  const direct = pool.meaningOwnerOf.get(normKey(opt));
  if (direct) return direct;
  return pool.meaningOwnerOf.get(normKey(stripOptionPrefix(opt))) ?? null;
}

export function validateQuestion(v: unknown, game: GameKey, pool: PoolIndex): AiQuestion | null {
  if (typeof v !== "object" || v === null) return null;
  const o = v as Record<string, unknown>;

  if (typeof o.word !== "string") return null;
  const word = o.word.replace(/\s+/g, " ").trim();
  if (!word || word.length > WORD_MAX) return null;
  if (typeof o.sentence !== "string") return null;
  const sentence = o.sentence.replace(/\s+/g, " ").trim();
  if (!sentence || sentence.length > SENTENCE_MAX) return null;
  if (!Array.isArray(o.options) || o.options.length < 2 || o.options.length > 6) return null;
  const options: string[] = [];
  for (const raw of o.options) {
    if (typeof raw !== "string") return null;
    const opt = raw.replace(/\s+/g, " ").trim();
    if (!opt || opt.length > WORD_MAX) return null;
    options.push(opt);
  }
  if (
    typeof o.answerIndex !== "number" ||
    !Number.isInteger(o.answerIndex) ||
    o.answerIndex < 0 ||
    o.answerIndex >= options.length
  ) {
    return null;
  }

  const seenOpt = new Set<string>();
  for (const opt of options) {
    const k = normKey(opt);
    if (seenOpt.has(k)) return null;
    seenOpt.add(k);
  }

  const canonical = pool.wordOf.get(normKey(word));
  if (!canonical) return null;

  if (game === "cloze") {
    const words = options.map((opt) => asPoolWord(opt, pool));
    if (words.some((w) => w === null)) return null;
    if (words[o.answerIndex] !== canonical) return null;
    if (!/_{3,}/.test(sentence)) return null;
    const leak = new RegExp("\\b" + word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
    if (leak.test(sentence)) return null;
  } else {
    const meanings = options.map((opt) => asPoolMeaning(opt, pool));
    if (meanings.some((m) => m === null)) return null;
    if (meanings[o.answerIndex] !== canonical) return null;
  }

  return { word: canonical, sentence, options, answerIndex: o.answerIndex };
}

export function extractQuestions(raw: string): unknown[] | null {
  const m = /\[[\s\S]*\]/.exec(raw);
  if (!m) return null;
  try {
    const parsed: unknown = JSON.parse(m[0]);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function systemPromptFor(game: GameKey): string {
  const shape =
    game === "cloze"
      ? `- «sentence» یک جملهٔ انگلیسی ساده و طبیعی (۶ تا ۱۸ واژه، مناسب دانش‌آموز ایرانی) است که واژهٔ هدف در آن حذف و به‌جایش دقیقاً ___ (سه زیرخط) گذاشته شده؛ جمله هرگز نباید خودِ واژهٔ هدف را داشته باشد.
- «options» دقیقاً ۴ واژهٔ انگلیسی است که عیناً از ستون word استخر کپی شده‌اند: ۱ واژهٔ درست + ۳ واژهٔ دیگر از استخر به‌عنوان مزاحم.`
      : `- «sentence» یک سؤال کوتاه انگلیسی دربارهٔ معنی واژهٔ هدف است، مثلاً: What is the meaning of "forest"? — واژهٔ هدف داخل سؤال آمده.
- «options» دقیقاً ۴ معنی فارسی است که عیناً از ستون meaning استخر کپی شده‌اند: ۱ معنیِ درستِ همان واژه + ۳ معنیِ دیگر از استخر به‌عنوان مزاحم.`;
  return `تو طراح سؤال زبان انگلیسی اپ آموزشی «ویژن‌وان» هستی و فقط از واژه‌های داده‌شده سؤال می‌سازی.
EN: Use ONLY the exact entries of the given pool. Never invent or use any word/meaning outside the pool. Copy option texts verbatim from the pool (no spelling or spacing changes).
قواعد الزامی:
- فقط از واژه‌های داده‌شده در استخر استفاده کن؛ هیچ واژه یا معنی بیرون از لیست نساز.
- options باید از meanings/words همان pool انتخاب شوند و عیناً کپی شوند؛ هیچ واژهٔ بیرون از لیست نساز.
- هر سؤال واژهٔ متفاوتی از استخر را بپرسد (بدون تکرار واژه).
${shape}
- «answerIndex» اندیس صفر-مبنای گزینهٔ درست است.
خروجی فقط JSON خالص: آرایه‌ای از {"word":"...","sentence":"...","options":["...","...","...","..."],"answerIndex":0} — بدون markdown، بدون هیچ متن اضافه.`;
}
