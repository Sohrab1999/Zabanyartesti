import { buildTutorSystemPrompt } from "../_lib/book";
import { type AiChatMessage, createAiJsonRoute } from "../_lib/ai-pipeline";
import { buildTutorFallbackReply } from "@/lib/ai-pedagogical-fallback";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const RATE_LIMIT = 30;
const RATE_WINDOW_MS = 60_000;
const DAILY_LIMIT = 30;

interface TutorInput {
  messages: AiChatMessage[];
  book?: { id?: string; title?: string; grade?: string };
}

export const POST = createAiJsonRoute<TutorInput, string>({
  guard: {
    key: "tutor:post",
    limit: RATE_LIMIT,
    windowMs: RATE_WINDOW_MS,
    burst: { limit: 8, windowMs: 10_000 },
    maxBodyBytes: 32_768,
    logRoute: "tutor",
  },
  parseInput(raw) {
    const { messages, book } = (raw ?? {}) as {
      messages?: AiChatMessage[];
      book?: { id?: string; title?: string; grade?: string };
    };
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return { ok: false, error: "پیامی ارسال نشده" };
    }
    const trimmed = messages
      .filter((m) => m.role === "user" || m.role === "assistant")
      .slice(-12)
      .map((m) => ({
        role: m.role,
        content: String(m.content).slice(0, 1500),
      }));
    return { ok: true, data: { messages: trimmed, book } };
  },
  quota: {
    scope: "tutor",
    limit: DAILY_LIMIT,
    error: "سقف روزانهٔ دستیار هوشمند پر شد — فردا دوباره برگرد.",
    includeRetryAfter: true,
  },
  buildMessages({ messages, book }) {
    const systemPrompt = buildTutorSystemPrompt(book);
    return [{ role: "assistant", content: systemPrompt }, ...messages];
  },
  parseOutput: (raw) => {
    const reply = raw.trim();
    return reply ? raw : null;
  },
  fallback: (input) => buildTutorFallbackReply(input),
  formatResponse: (reply) => ({ reply }),
  emptyError: { message: "پاسخی دریافت نشد، دوباره تلاش کنید" },
  serverError: { message: "خطا در ارتباط با دستیار هوشمند" },
  logLabel: "tutor",
});
