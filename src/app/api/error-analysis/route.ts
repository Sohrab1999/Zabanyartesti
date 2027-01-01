import { BoundedCache, sha1Of } from "../_lib/ai-guard";
import { createAiJsonRoute } from "../_lib/ai-pipeline";
import { ERROR_ANALYSIS_RESPONSE_SCHEMA } from "../_lib/ai-schemas";
import { buildErrorAnalysisFallback } from "@/lib/ai-assessment-fallback";
import {
  type AnalysisPayload,
  buildErrorAnalysisUserPrompt,
  type CleanQuestion,
  cleanQuestions,
  ERROR_ANALYSIS_SYSTEM_PROMPT,
  extractAnalysis,
} from "./schema";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const DAILY_LIMIT = 12;
const ANALYSIS_CACHE = new BoundedCache(120);

interface ErrorAnalysisInput {
  questions: CleanQuestion[];
  bookId: string;
  book?: { id?: string; title?: string; grade?: string };
}

export const POST = createAiJsonRoute<ErrorAnalysisInput, AnalysisPayload>({
  guard: {
    key: "error-analysis:post",
    limit: 8,
    windowMs: 60_000,
    burst: { limit: 3, windowMs: 10_000 },
    maxBodyBytes: 32_768,
    logRoute: "error-analysis",
  },
  parseInput(raw) {
    const body = (raw ?? {}) as {
      questions?: unknown;
      book?: { id?: string; title?: string; grade?: string };
    };
    const questions = cleanQuestions(body.questions);
    if (!questions) {
      return {
        ok: false,
        error:
          "سؤال‌های غلط ارسالی معتبر نیست — حداقل ۱ سؤال با متن، گزینه‌ها و پاسخ درست لازم است",
      };
    }
    const bookId = typeof body.book?.id === "string" ? body.book.id.slice(0, 40) : "";
    return { ok: true, data: { questions, bookId, book: body.book } };
  },
  cache: {
    store: ANALYSIS_CACHE,
    keyOf: ({ questions, bookId }) =>
      sha1Of(
        `error-analysis|${questions
          .map((q) => `${q.text}|${q.options.join(",")}|${q.answer}|${q.category ?? ""}`)
          .join(";;")}|${bookId}`,
      ),
    deserialize: (raw) => extractAnalysis(raw),
  },
  quota: {
    scope: "error-analysis",
    limit: DAILY_LIMIT,
    error:
      "سقف روزانهٔ تحلیل خطاها پر شد — فردا برگرد یا فعلاً با تمرین‌های آزمون ادامه بده.",
  },
  buildMessages({ questions, book }) {
    return [
      { role: "assistant", content: ERROR_ANALYSIS_SYSTEM_PROMPT },
      { role: "user", content: buildErrorAnalysisUserPrompt(questions, book) },
    ];
  },
  responseSchema: ERROR_ANALYSIS_RESPONSE_SCHEMA,
  parseOutput: (raw) => extractAnalysis(raw),
  retry: {
    maxAttempts: 2,
    nudgePrompt:
      "پاسخ قبلی JSON معتبر نبود. فقط JSON خالص بده — بدون هیچ متن اضافه‌ای.",
  },
  fallback: (input) => buildErrorAnalysisFallback(input),
  formatResponse: (analysis, cached) =>
    cached ? { analysis, cached: true } : { analysis },
  emptyError: {
    message: "تحلیل خطاها ساخته نشد — چند لحظه بعد دوباره تلاش کن",
  },
  serverError: {
    message: "خطا در ارتباط با تحلیلگر خطاها — کمی بعد دوباره تلاش کن",
  },
  logLabel: "error-analysis",
});
