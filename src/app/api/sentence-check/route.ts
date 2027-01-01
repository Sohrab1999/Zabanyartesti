import { bookPromptLine } from "../_lib/book";
import { BoundedCache, sha1Of } from "../_lib/ai-guard";
import { createAiJsonRoute, parseAiJson } from "../_lib/ai-pipeline";
import {
  evaluateSentenceLocally,
  type SentenceCheckInput,
  type SentenceCheckPayload,
} from "@/lib/sentence-checker";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const DAILY_LIMIT = 30;
const SENTENCE_CACHE = new BoundedCache(300);

const SYSTEM_PROMPT = `تو ارزیاب جمله‌سازی زبان انگلیسی برای دانش‌آموز ایرانی هستی. جملهٔ انگلیسی دانش‌آموز و واژهٔ هدف را بررسی کن و خروجی را دقیقاً به صورت JSON با این کلیدها برگردان:
{"valid": true|false, "score": 0..100, "feedbackFa": "بازخورد کوتاه فارسی (۱ تا ۲ جمله)", "correctedSentence": "شکل اصلاح‌شدهٔ جمله به انگلیسی", "grammarTipFa": "یک نکتهٔ کوتاه گرامری یا واژگانی به فارسی"}
هیچ متنی خارج از JSON ننویس.`;

function extractSentenceCheck(raw: string): SentenceCheckPayload | null {
  return parseAiJson(raw, (parsed) => {
    if (typeof parsed !== "object" || parsed === null) return null;
    const o = parsed as Record<string, unknown>;
    if (
      typeof o.valid !== "boolean" ||
      typeof o.score !== "number" ||
      typeof o.feedbackFa !== "string" ||
      !o.feedbackFa.trim() ||
      typeof o.correctedSentence !== "string" ||
      !o.correctedSentence.trim() ||
      typeof o.grammarTipFa !== "string" ||
      !o.grammarTipFa.trim()
    ) {
      return null;
    }
    return {
      valid: o.valid,
      score: Math.max(0, Math.min(100, Math.round(o.score))),
      feedbackFa: o.feedbackFa.trim().slice(0, 400),
      correctedSentence: o.correctedSentence.trim().slice(0, 400),
      grammarTipFa: o.grammarTipFa.trim().slice(0, 300),
    };
  });
}

export const POST = createAiJsonRoute<SentenceCheckInput, SentenceCheckPayload>({
  guard: {
    key: "sentence-check:post",
    limit: 20,
    windowMs: 60_000,
    burst: { limit: 6, windowMs: 10_000 },
    maxBodyBytes: 16_384,
    logRoute: "sentence-check",
  },
  parseBodyError: "بدنهٔ درخواست JSON معتبر نیست",
  parseInput(raw) {
    const body = (raw ?? {}) as {
      sentence?: unknown;
      word?: unknown;
      book?: { id?: string; title?: string; grade?: string };
    };
    const sentence =
      typeof body.sentence === "string" ? body.sentence.replace(/\s+/g, " ").trim() : "";
    if (!sentence || sentence.length < 2) {
      return { ok: false, error: "لطفاً یک جملهٔ انگلیسی برای بررسی بنویس" };
    }
    if (sentence.length > 400) {
      return { ok: false, error: "حداکثر طول جمله ۴۰۰ کاراکتر است" };
    }
    const word =
      typeof body.word === "string" ? body.word.trim().slice(0, 80) : undefined;
    return { ok: true, data: { sentence, word, book: body.book } };
  },
  cache: {
    store: SENTENCE_CACHE,
    keyOf: ({ sentence, word, book }) =>
      sha1Of(`sentence-check|${sentence.toLowerCase()}|${(word ?? "").toLowerCase()}|${book?.id ?? ""}`),
    deserialize: (raw) => extractSentenceCheck(raw),
  },
  quota: {
    scope: "sentence-check",
    limit: DAILY_LIMIT,
    error: "سقف روزانهٔ بررسی جمله‌سازی پر شد — فردا دوباره تلاش کن!",
  },
  buildMessages({ sentence, word, book }) {
    const system = `${SYSTEM_PROMPT}\n\n${bookPromptLine(book)}`;
    const user = [
      word ? `Target word: ${word}` : "",
      `Student sentence: ${sentence}`,
    ]
      .filter(Boolean)
      .join("\n");
    return [
      { role: "assistant", content: system },
      { role: "user", content: user },
    ];
  },
  parseOutput: (raw) => extractSentenceCheck(raw),
  fallback: (input) => evaluateSentenceLocally(input),
  formatResponse: (payload, cached) =>
    cached ? { ...payload, cached: true } : { ...payload },
  emptyError: { message: "بازخوردی برای جمله تولید نشد" },
  serverError: { message: "خطا در ارزیابی جمله" },
  logLabel: "sentence-check",
});
