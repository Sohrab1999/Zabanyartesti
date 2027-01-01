import { bookPromptLine } from "../_lib/book";
import { createAiJsonRoute } from "../_lib/ai-pipeline";
import { buildExplainFallbackReply } from "@/lib/ai-pedagogical-fallback";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const RATE_LIMIT = 30;
const RATE_WINDOW_MS = 60_000;
const DAILY_LIMIT = 30;

interface ExplainInput {
  text: string;
  options: string[];
  answer: number;
  book?: { id?: string; title?: string; grade?: string };
}

export const POST = createAiJsonRoute<ExplainInput, string>({
  guard: {
    key: "explain:post",
    limit: RATE_LIMIT,
    windowMs: RATE_WINDOW_MS,
    burst: { limit: 8, windowMs: 10_000 },
    maxBodyBytes: 16_384,
    logRoute: "explain",
  },
  parseInput(raw) {
    const { text, options, answer, book } = (raw ?? {}) as {
      text?: string;
      options?: string[];
      answer?: number;
      book?: { id?: string; title?: string; grade?: string };
    };
    if (!text || !options || typeof answer !== "number") {
      return { ok: false, error: "داده نامعتبر" };
    }
    return { ok: true, data: { text, options, answer, book } };
  },
  quota: {
    scope: "explain",
    limit: DAILY_LIMIT,
    error: "سقف روزانهٔ توضیح هوشمند پر شد — فردا دوباره بیا! 🌱",
    includeRetryAfter: true,
  },
  buildMessages({ text, options, answer, book }) {
    const correctOption = options[answer] ?? "";
    const system = `تو معلم باتجربه زبان انگلیسی دبیرستان ایران هستی. برای تست گرامر/واژگان داده‌شده، به فارسی ساده توضیح بده:
- یک نکته گرامری یا واژگانی کلیدی که حل تست به آن وابسته است
- یک مثال کوتاه انگلیسی با ترجمه فارسی
قوانین: حداکثر ۶۰ کلمه فارسی. گزینه‌های غلط را لیست نکن و درباره آن‌ها توضیح نده. فقط نکته اصلی + مثال. بدون مقدمه‌چینی.
${bookPromptLine(book)}`;
    const user = `Question: ${text}\nOptions: ${options.map((o, i) => `${"abcd"[i]}) ${o}`).join(" | ")}\nCorrect answer: ${correctOption}`;
    return [
      { role: "assistant", content: system },
      { role: "user", content: user },
    ];
  },
  parseOutput: (raw) => {
    const explanation = raw.trim();
    return explanation ? explanation : null;
  },
  fallback: (input) => buildExplainFallbackReply(input),
  formatResponse: (explanation) => ({ explanation }),
  emptyError: { message: "توضیحی تولید نشد" },
  serverError: { message: "خطا در تولید توضیح" },
  logLabel: "explain",
});
