import { bookPromptLine } from "../_lib/book";
import { BoundedCache, sha1Of } from "../_lib/ai-guard";
import { createAiJsonRoute } from "../_lib/ai-pipeline";
import { buildSimilarQuestionFallback } from "@/lib/ai-assessment-fallback";
import {
  extractSimilar,
  type ParsedSimilarInput,
  parseSimilarRequest,
  SIMILAR_SYSTEM_PROMPT,
  type SimilarPayload,
} from "./schema";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const DAILY_LIMIT = 25;
const SIMILAR_CACHE = new BoundedCache(200);

export const POST = createAiJsonRoute<ParsedSimilarInput, SimilarPayload>({
  guard: {
    key: "similar-question:post",
    limit: 12,
    windowMs: 60_000,
    burst: { limit: 4, windowMs: 10_000 },
    maxBodyBytes: 16_384,
    logRoute: "similar-question",
  },
  parseBodyError: "بدنهٔ درخواست JSON معتبر نیست",
  parseInput: parseSimilarRequest,
  cache: {
    store: SIMILAR_CACHE,
    keyOf: ({ text, answer, bookId }) => sha1Of(`${text}|${answer}|${bookId}`),
    deserialize: (raw, { text, options }) => extractSimilar(raw, text, options),
  },
  quota: {
    scope: "similar-question",
    limit: DAILY_LIMIT,
    error: "سقف روزانهٔ سؤال‌ساز مشابه پر شد — فردا دوباره تلاش کن! 🌱",
  },
  buildMessages({ text, options, answer, category, book }) {
    const system = `${SIMILAR_SYSTEM_PROMPT}\n\n${bookPromptLine(book)}`;
    const categoryLine =
      category === "grammar"
        ? "نوع تست: گرامر"
        : category === "vocabulary"
          ? "نوع تست: واژگان"
          : "";
    const user = [
      "تست نمونه:",
      `Question: ${text}`,
      `Options: ${options.map((o, i) => `${"abcd"[i]}) ${o}`).join(" | ")}`,
      `Correct answer: ${options[answer]}`,
      categoryLine,
      "حالا دقیقاً یک تست مشابهِ متفاوت بساز و فقط JSON بده.",
    ]
      .filter(Boolean)
      .join("\n");
    return [
      { role: "assistant", content: system },
      { role: "user", content: user },
    ];
  },
  parseOutput: (raw, { text, options }) => extractSimilar(raw, text, options),
  retry: {
    maxAttempts: 3,
    nudgePrompt:
      "پاسخ قبلی معتبر نبود. فقط JSON خالص بده: دقیقاً ۴ گزینهٔ یکتا، «answer» عدد ۰ تا ۳، متن سؤال و گزینهٔ درست حتماً متفاوت از تست نمونه، و «note» یک جملهٔ فارسی.",
  },
  fallback: (input) => buildSimilarQuestionFallback(input),
  formatResponse: (question, cached) =>
    cached ? { question, cached: true } : { question },
  emptyError: {
    message: "سؤال مشابه ساخته نشد — چند لحظه بعد دوباره تلاش کن",
  },
  serverError: {
    message: "خطا در ارتباط با سؤال‌ساز مشابه",
  },
  logLabel: "similar-question",
});
