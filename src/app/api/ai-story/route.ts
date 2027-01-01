import { bookPromptLine } from "../_lib/book";
import { BoundedCache, cleanWordList, sha1Of } from "../_lib/ai-guard";
import { createAiJsonRoute, parseAiJson } from "../_lib/ai-pipeline";
import { STORY_RESPONSE_SCHEMA } from "../_lib/ai-schemas";
import { buildStoryFallbackPayload } from "@/lib/ai-pedagogical-fallback";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const DAILY_LIMIT = 20;
const MIN_WORDS = 3;
const MAX_WORDS = 12;
const STORY_CACHE = new BoundedCache(300);

const SYSTEM_PROMPT = `تو داستان‌نویس نوجوان‌پسند هستی. یک داستان کوتاه سرگرم‌کننده (۸۰ تا ۱۴۰ کلمه انگلیسی، سطح A2) بنویس که همهٔ واژه‌های داده‌شده را در دلش داشته باشد. هر واژه باید حداقل یک بار دقیقاً به شکل داده‌شده (بدون تصریف که هایلایت بشکند — تصریف مجاز است اما حداقل یک بار شکل اصلی بیاید) در داستان بیاید. در پایان داستان یک سؤال فهم مطلب انگلیسی ساده با ۳ گزینه بنویس. فرمت خروجی دقیقاً JSON: {"story": "...", "question": "...", "options": ["..","..",".."], "answer": 0..2} — هیچ متن اضافه‌ای خارج از JSON ننویس.`;

interface StoryPayload {
  story: string;
  question: string;
  options: string[];
  answer: number;
}

interface StoryInput {
  words: string[];
  lesson: number;
  book?: { id?: string; title?: string; grade?: string };
}

function isStoryPayload(v: unknown): v is StoryPayload {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.story === "string" &&
    o.story.trim().length >= 40 &&
    typeof o.question === "string" &&
    o.question.trim().length > 0 &&
    Array.isArray(o.options) &&
    o.options.length === 3 &&
    o.options.every((x) => typeof x === "string" && x.trim().length > 0) &&
    typeof o.answer === "number" &&
    Number.isInteger(o.answer) &&
    o.answer >= 0 &&
    o.answer <= 2
  );
}

function extractStory(raw: string): StoryPayload | null {
  return parseAiJson(raw, (parsed) => {
    if (!isStoryPayload(parsed)) return null;
    return {
      story: parsed.story.trim().slice(0, 4000),
      question: parsed.question.trim().slice(0, 300),
      options: parsed.options.map((x) => x.trim().slice(0, 200)),
      answer: parsed.answer,
    };
  });
}

export const POST = createAiJsonRoute<StoryInput, StoryPayload>({
  guard: {
    key: "ai-story:post",
    limit: 12,
    windowMs: 60_000,
    burst: { limit: 4, windowMs: 10_000 },
    maxBodyBytes: 16_384,
    logRoute: "ai-story",
  },
  parseInput(raw) {
    const body = (raw ?? {}) as {
      words?: unknown;
      lesson?: unknown;
      book?: { id?: string; title?: string; grade?: string };
    };
    const words = cleanWordList(body.words, MAX_WORDS);
    if (words.length < MIN_WORDS) {
      return {
        ok: false,
        error: `حداقل ${MIN_WORDS} و حداکثر ${MAX_WORDS} واژه انتخاب کن تا داستان ساخته شود`,
      };
    }
    const lesson =
      typeof body.lesson === "number" && Number.isFinite(body.lesson)
        ? Math.max(0, Math.min(12, Math.trunc(body.lesson)))
        : 0;
    return { ok: true, data: { words, lesson, book: body.book ?? {} } };
  },
  cache: {
    store: STORY_CACHE,
    keyOf: ({ words }) =>
      sha1Of(`ai-story|${words.map((w) => w.toLowerCase()).sort().join(",")}`),
    deserialize: (raw) => extractStory(raw),
  },
  quota: {
    scope: "ai-story",
    limit: DAILY_LIMIT,
    error: "سقف روزانهٔ داستان‌ساز پر شد — فردا دوباره برگرد.",
  },
  buildMessages({ words, lesson, book }) {
    const lessonLine =
      lesson > 0 ? `شمارهٔ درس کتاب: ${lesson}` : "واژه‌های مرور پایه‌های قبل";
    const user = [
      `واژه‌ها (هر واژه حداقل یک بار دقیقاً به همین شکل در داستان بیاید): ${words.join(", ")}`,
      lessonLine,
      bookPromptLine(book),
    ].join("\n");
    return [
      { role: "assistant", content: SYSTEM_PROMPT },
      { role: "user", content: user },
    ];
  },
  responseSchema: STORY_RESPONSE_SCHEMA,
  parseOutput: (raw) => extractStory(raw),
  retry: {
    maxAttempts: 2,
    nudgePrompt: "پاسخ قبلی JSON معتبر نبود. فقط JSON بده — بدون هیچ متن اضافه‌ای.",
  },
  fallback: (input) => buildStoryFallbackPayload(input),
  formatResponse: (payload, cached) =>
    cached ? { ...payload, cached: true } : { ...payload },
  emptyError: {
    message: "داستان ساخته نشد — چند لحظه بعد دوباره تلاش کن",
  },
  serverError: {
    message: "خطا در ارتباط با داستان‌ساز هوشمند",
  },
  logLabel: "ai-story",
});
