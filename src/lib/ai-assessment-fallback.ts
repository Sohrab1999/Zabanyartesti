import type { AnalysisPayload, CleanQuestion, DrillItem } from "@/app/api/error-analysis/schema";
import {
  isSimilarPayload,
  type ParsedSimilarInput,
  type SimilarPayload,
} from "@/app/api/similar-question/schema";
import { BOOKS, loadBookData } from "@/data/books/registry";
import type { BookId } from "@/data/books/types";

function resolveValidBookId(rawId?: string): BookId {
  const clean = (rawId ?? "").trim().toLowerCase();
  if (clean === "10" || clean === "vision1" || clean === "vision-1") return "vision-one";
  if (clean === "7") return "grade-7";
  if (clean === "8") return "grade-8";
  if (clean === "9") return "grade-9";
  if (clean === "11") return "grade-11";
  if (clean === "12") return "grade-12";
  const found = BOOKS.find((b) => b.id === clean);
  return found ? found.id : "vision-one";
}

const STATIC_BACKUP_DRILLS: DrillItem[] = [
  {
    text: "She ___ to the library every Tuesday afternoon.",
    options: ["goes", "go", "going", "went"],
    answer: 0,
    explain: "با قید تکرار every Tuesday و فاعل سوم‌شخص مفرد (She)، فعل زمان حال ساده با -es می‌آید.",
  },
  {
    text: "They ___ finished their science project before the bell rang.",
    options: ["had", "has", "are", "were"],
    answer: 0,
    explain: "وقتی کاری پیش از رویداد دیگری در گذشته کامل شده باشد (before the bell rang)، از ماضی بعید (had + p.p) استفاده می‌کنیم.",
  },
  {
    text: "Reading stories in English helps students ___ their vocabulary naturally.",
    options: ["expand", "drop", "forget", "hide"],
    answer: 0,
    explain: "واژهٔ expand به معنای «گسترش دادن» هم‌نشین طبیعی vocabulary است.",
  },
  {
    text: "We should take care ___ endangered animals in nature.",
    options: ["of", "at", "on", "to"],
    answer: 0,
    explain: "عبارت حرف اضافه‌ای صحیح take care of به معنای «مراقبت کردن از» است.",
  },
];

/**
 * موتور Fallback محلی برای `/api/error-analysis` — تحلیل اشتباهات آزمون و ساخت ۴ تست تمرینی هم‌خانواده.
 */
export async function buildErrorAnalysisFallback(input: {
  questions: CleanQuestion[];
  bookId: string;
  book?: { id?: string; title?: string; grade?: string };
}): Promise<AnalysisPayload> {
  const { questions, bookId, book } = input;
  const resolvedId = resolveValidBookId(bookId || book?.id);
  const bookData = await loadBookData(resolvedId);
  const bookTitle = book?.title?.trim() || bookData?.info.title || "کتاب درسی";

  const grammarCount = questions.filter((q) => q.category === "grammar").length;
  const isGrammarFocus = grammarCount >= Math.ceil(questions.length / 2);

  const sampleCorrects = questions
    .slice(0, 3)
    .map((q) => `«${q.options[q.answer] ?? q.options[0]}»`)
    .join("، ");

  const pattern = isGrammarFocus
    ? "دقت در ساختار فعل و نشانه‌های گرامری جمله"
    : "تشخیص هم‌نشینی واژگان و معنای دقیق در بافت جمله";

  const summary = `در بررسی ${questions.length.toLocaleString("fa-IR")} سؤال از «${bookTitle}»، بیشترین چالش مربوط به انتخاب گزینهٔ دقیق در بافت جمله (مانند ${sampleCorrects}) بوده است. در بسیاری از این تست‌ها، یک نشانهٔ کلیدی زمانی یا حرف اضافه در جمله وجود دارد که گزینهٔ درست را از گزینه‌های انحرافی جدا می‌کند.`;

  const tip = isGrammarFocus
    ? "نکتهٔ طلایی: قبل از دیدن گزینه‌ها، فاعل و قید زمان جمله (مثل yesterday، every day، before یا since) را خط بکش تا زمان فعل بلافاصله مشخص شود."
    : "نکتهٔ طلایی: کلمهٔ قبل و بعد از جای خالی را با هم بخوان تا کالوکیشن یا حرف اضافهٔ طبیعی عبارت را تشخیص دهی.";

  const inputTexts = new Set(questions.map((q) => q.text.trim().toLowerCase()));
  const drill: DrillItem[] = [];

  const targetCat = isGrammarFocus ? "grammar" : "vocabulary";
  const pool = bookData?.quiz.seed ?? [];
  const prioritized = [
    ...pool.filter((q) => q.category === targetCat),
    ...pool.filter((q) => q.category !== targetCat),
  ];

  for (const seed of prioritized) {
    if (drill.length >= 4) break;
    const text = seed.text.trim();
    if (!text || inputTexts.has(text.toLowerCase())) continue;
    if (!Array.isArray(seed.options) || seed.options.length !== 4) continue;
    const ansIdx = typeof seed.answer === "number" && seed.answer >= 0 && seed.answer < 4 ? seed.answer : 0;
    const correctOpt = seed.options[ansIdx] ?? seed.options[0];
    drill.push({
      text: text.slice(0, 400),
      options: seed.options.map((o) => o.trim().slice(0, 120)),
      answer: ansIdx,
      explain: `پاسخ درست گزینهٔ «${correctOpt}» است که با ساختار و معنای جمله در ${bookTitle} (${seed.scope}) مطابقت دارد.`,
    });
    inputTexts.add(text.toLowerCase());
  }

  for (const backup of STATIC_BACKUP_DRILLS) {
    if (drill.length >= 4) break;
    if (inputTexts.has(backup.text.toLowerCase())) continue;
    drill.push(backup);
    inputTexts.add(backup.text.toLowerCase());
  }

  return { pattern, summary, tip, drill: drill.slice(0, 4) };
}

/**
 * موتور Fallback محلی برای `/api/similar-question` — تولید تست مشابه و متفاوت از بانک کتاب فعال.
 */
export async function buildSimilarQuestionFallback(
  input: ParsedSimilarInput,
): Promise<SimilarPayload> {
  const resolvedId = resolveValidBookId(input.bookId || input.book?.id);
  const bookData = await loadBookData(resolvedId);
  const pool = bookData?.quiz.seed ?? [];

  const ordered = [
    ...pool.filter((q) => q.category === input.category),
    ...pool.filter((q) => q.category !== input.category),
  ];

  for (const q of ordered) {
    const ansIdx = typeof q.answer === "number" && q.answer >= 0 && q.answer < 4 ? q.answer : 0;
    const correctOpt = q.options[ansIdx] ?? q.options[0];
    const candidate: SimilarPayload = {
      text: q.text.trim().slice(0, 400),
      options: q.options.slice(0, 4).map((o) => o.trim().slice(0, 200)),
      answer: ansIdx,
      note: `این تست همان مهارت ${input.category === "grammar" ? "گرامری" : "واژگانی"} (${q.scope}) را با پاسخ کلیدی «${correctOpt}» می‌سنجد.`,
    };
    if (isSimilarPayload(candidate, input.text, input.options)) {
      return candidate;
    }
  }

  for (const d of STATIC_BACKUP_DRILLS) {
    const candidate: SimilarPayload = {
      text: d.text,
      options: d.options,
      answer: d.answer,
      note: d.explain,
    };
    if (isSimilarPayload(candidate, input.text, input.options)) {
      return candidate;
    }
  }

  return {
    text: "Which word best completes the sentence: 'Consistent daily practice leads to great ___ in learning English.'?",
    options: ["progress", "silence", "distance", "shadow"],
    answer: 0,
    note: "این تست کاربرد واژهٔ progress (پیشرفت) در بافت یادگیری زبان را می‌سنجد.",
  };
}

/**
 * موتور Fallback محلی برای `/api/game-hint` — تولید راهنمای کوتاه و دلگرم‌کنندهٔ معلم بازی.
 */
export function buildGameHintFallback(input: {
  game: string;
  mistakes: Record<string, string>[];
}): string {
  const first = input.mistakes[0] ?? {};
  const prompt = first.prompt?.trim() || "";
  const answer = first.answer?.trim() || "";
  const chosen = first.chosen?.trim() || "";

  if (answer && chosen && prompt) {
    return `برای «${prompt}»، پاسخ درست «${answer}» است و گزینهٔ «${chosen}» معنی یا کاربرد متفاوتی دارد. این جفت را به خاطر بسپار تا در دور بعدی امتیاز کامل بگیری! 💡`;
  }
  if (answer && prompt) {
    return `نکتهٔ کلیدی برای «${prompt}» پاسخ «${answer}» است. با دقت به ریشه و معنای این عبارت، دفعهٔ بعد خیلی راحت آن را تشخیص می‌دهی! 🌱`;
  }
  if (answer) {
    return `پاسخ درست در این مرحله «${answer}» بود. یک بار دیگر املای آن را مرور کن تا در حرکت بعدی بدرخشی! ✨`;
  }
  return "دقت به کلیدواژه‌های جمله و حذف گزینه‌های نامرتبط بهترین راه برای پیروزی در این بازی است. با تمرکز ادامه بده، عالی پیش می‌روی! 🌟";
}
