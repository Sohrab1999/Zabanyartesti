import { bookPromptLine } from "../_lib/book";
import { BoundedCache, cleanWordList, sha1Of } from "../_lib/ai-guard";
import { createAiJsonRoute } from "../_lib/ai-pipeline";
import { buildTeacherFallbackReply } from "@/lib/ai-pedagogical-fallback";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const DAILY_LIMIT = 30;
const MAX_WORDS = 15;
const TEACHER_CACHE = new BoundedCache(300);

const SYSTEM_PROMPT = `تو «معلم خصوصی» زبان انگلیسی برای دانش‌آموز ایرانی هستی. موضوع گرامری داده‌شده را با حداکثر ۳ مثال انگلیسی توضیح بده که در هر مثال حتماً از واژه‌های خود دانش‌آموز استفاده شود.

سطح‌بندی:
- A2: جمله‌های کوتاه و ساده (فعل + فاعل + مفعول)
- B1: کمی پیچیده‌تر (بندهای وابسته، اتصال جمله‌ها)

ساختار پاسخ فارسی (حداکثر ۱۲۰ کلمه، نوجوان‌پسند، بدون مقدمه‌چینی):
نکتهٔ اصلی: (یک تا دو جمله توضیح ساده)
مثال‌ها:
۱) (مثال انگلیسی با واژه‌های او) — (ترجمه فارسی)
۲) (مثال انگلیسی با واژه‌های او) — (ترجمه فارسی)
۳) (مثال انگلیسی با واژه‌های او) — (ترجمه فارسی)
نکتهٔ طلایی: (یک نکتهٔ کوتاه برای حفظ کردن)`;

interface TeacherInput {
  topic: string;
  words: string[];
  level: "A2" | "B1";
  bookId: string;
  book?: { id?: string; title?: string; grade?: string };
}

function cleanLevel(input: unknown): "A2" | "B1" {
  return input === "B1" ? "B1" : "A2";
}

function cleanTopic(input: unknown): string {
  if (typeof input !== "string") return "";
  return input.replace(/\s+/g, " ").trim().slice(0, 80);
}

export const POST = createAiJsonRoute<TeacherInput, string>({
  guard: {
    key: "ai-teacher:post",
    limit: 15,
    windowMs: 60_000,
    burst: { limit: 5, windowMs: 10_000 },
    maxBodyBytes: 16_384,
    logRoute: "ai-teacher",
  },
  parseInput(raw) {
    const body = (raw ?? {}) as {
      topic?: unknown;
      words?: unknown;
      level?: unknown;
      book?: { id?: string; title?: string; grade?: string };
    };
    const topic = cleanTopic(body.topic);
    const words = cleanWordList(body.words, MAX_WORDS);
    const level = cleanLevel(body.level);
    if (!topic) {
      return { ok: false, error: "موضوع گرامری را انتخاب کن" };
    }
    if (words.length === 0) {
      return {
        ok: false,
        error: "حداقل یک واژه انتخاب کن تا مثال‌ها با واژه‌های خودت ساخته شود",
      };
    }
    const bookId = typeof body.book?.id === "string" ? body.book.id.slice(0, 40) : "";
    return { ok: true, data: { topic, words, level, bookId, book: body.book } };
  },
  cache: {
    store: TEACHER_CACHE,
    keyOf: ({ topic, words, level, bookId }) =>
      sha1Of(`${topic}|${words.join(",").toLowerCase()}|${level}|${bookId}`),
    deserialize: (raw) => (raw.trim() ? raw : null),
  },
  quota: {
    scope: "ai-teacher",
    limit: DAILY_LIMIT,
    error:
      "سقف روزانهٔ معلم خصوصی پر شد — فردا برگرد یا فعلاً با داستان‌ساز تمرین کن.",
  },
  buildMessages({ topic, words, level, book }) {
    const system = `${SYSTEM_PROMPT}\n\n${bookPromptLine(book)}`;
    const user = `موضوع گرامری: ${topic}\nسطح: ${level}\nواژه‌های خود دانش‌آموز (مثال‌ها باید با این‌ها ساخته شود): ${words.join("، ")}`;
    return [
      { role: "assistant", content: system },
      { role: "user", content: user },
    ];
  },
  parseOutput: (raw) => {
    const reply = raw.trim();
    return reply ? reply : null;
  },
  fallback: (input) => buildTeacherFallbackReply(input),
  formatResponse: (reply, cached) =>
    cached ? { reply, cached: true } : { reply },
  emptyError: {
    message: "توضیحی ساخته نشد — دوباره تلاش کن",
  },
  serverError: {
    message: "خطا در ارتباط با معلم خصوصی — کمی بعد دوباره تلاش کن",
  },
  logLabel: "ai-teacher",
});
