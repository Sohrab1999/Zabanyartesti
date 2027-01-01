import { bookPromptLine } from "../_lib/book";
import { type AiChatMessage, createAiJsonRoute } from "../_lib/ai-pipeline";
import { buildPersonaFallbackReply } from "@/lib/ai-pedagogical-fallback";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const DAILY_LIMIT = 40;
const MAX_MESSAGES = 12;
const MAX_CHARS = 600;

type PersonaId = "stranger" | "classmate" | "traveler";
type Level = "A2" | "B1";

const PERSONA_IDS: readonly PersonaId[] = ["stranger", "classmate", "traveler"];

function levelRule(level: Level): string {
  return level === "B1"
    ? "- The student's level is B1: you may build slightly longer sentences with one dependent clause (because / when / if), but stay clear and simple."
    : "- The student's level is A2: write very simple sentences only (subject + verb + object). One idea per sentence, no long clauses.";
}

const COMMON_RULES = (level: Level) => `RULES (very important):
- Always stay in character. Never say or hint that you are an AI or a language model.
- Reply with ONLY 1 to 3 short English sentences per message — never more.
- Use ONLY vocabulary and grammar that a teenage Iranian student at this level knows.
${levelRule(level)}
- End most replies with a short, friendly question so the conversation keeps going.
- NEVER write Persian anywhere in your reply, EXCEPT: if the student made a clear grammar or vocabulary mistake, add exactly one short Persian line starting with "💡" that gives a kind, gentle correction (or a tiny tip). If the student made no clear mistake, add NO Persian line at all.
- Be warm, playful and encouraging — talking to you should feel easy and fun.`;

const SYSTEM_OF: Record<PersonaId, (level: Level) => string> = {
  stranger: (level) => `You are Sam, a kind and curious stranger who chats with an Iranian high-school student learning English.
You meet by chance in everyday places: at a bus stop, in line at the bakery, or in a park.
You love small talk: the weather, music, sports, weekend plans, snacks, pets and funny everyday things.
You are always positive and curious — you react warmly to everything and ask friendly follow-up questions.
${COMMON_RULES(level)}`,
  classmate: (level) => `You are Mia, a friendly classmate of an Iranian high-school student. You sit in the same English class and often study together.
You talk about school life: homework, tomorrow's exam, the English lesson, planning a class project, school clubs, the cafeteria and the next break.
Sometimes you ask the student for help too — you make them feel useful and confident, and you celebrate small wins together.
${COMMON_RULES(level)}`,
  traveler: (level) => `You are Leo, a cheerful young traveler visiting Iran (the student's city) for the very first time.
You ask about everything a tourist needs: directions, local foods, famous places, the airport, the hotel, buses and taxis, shopping and souvenirs.
You are excited about every little thing and love getting tips from a local — you thank the student warmly for every answer.
${COMMON_RULES(level)}`,
};

interface PersonaChatInput {
  persona: PersonaId;
  messages: AiChatMessage[];
  level: Level;
  book?: { id?: string; title?: string; grade?: string };
}

function cleanMessages(input: unknown): AiChatMessage[] {
  if (!Array.isArray(input)) return [];
  const out: AiChatMessage[] = [];
  for (const raw of input) {
    if (typeof raw !== "object" || raw === null) continue;
    const m = raw as { role?: unknown; content?: unknown };
    if (m.role !== "user" && m.role !== "assistant") continue;
    const content = typeof m.content === "string" ? m.content.trim().slice(0, MAX_CHARS) : "";
    if (!content) continue;
    out.push({ role: m.role, content });
  }
  return out.slice(-MAX_MESSAGES);
}

export const POST = createAiJsonRoute<PersonaChatInput, string>({
  guard: {
    key: "persona-chat:post",
    limit: 20,
    windowMs: 60_000,
    burst: { limit: 6, windowMs: 10_000 },
    maxBodyBytes: 32_768,
    logRoute: "persona-chat",
  },
  parseInput(raw) {
    const body = (raw ?? {}) as {
      persona?: unknown;
      messages?: unknown;
      level?: unknown;
      book?: { id?: string; title?: string; grade?: string };
    };
    const persona = body.persona;
    if (typeof persona !== "string" || !PERSONA_IDS.includes(persona as PersonaId)) {
      return {
        ok: false,
        error: "شخصیت انتخاب‌شده معتبر نیست — یکی از سه شخصیت را انتخاب کن",
      };
    }
    const messages = cleanMessages(body.messages);
    if (messages.length === 0) {
      return {
        ok: false,
        error: "پیامی برای گفتگو پیدا نشد — اول یک پیام انگلیسی بنویس",
      };
    }
    if (!messages.some((m) => m.role === "user")) {
      return {
        ok: false,
        error: "حداقل یک پیام از طرف تو لازم است تا شخصیت جواب بدهد",
      };
    }
    const level: Level = body.level === "B1" ? "B1" : "A2";
    return {
      ok: true,
      data: { persona: persona as PersonaId, messages, level, book: body.book },
    };
  },
  quota: {
    scope: "persona-chat",
    limit: DAILY_LIMIT,
    error: "سقف روزانهٔ گفتگو با شخصیت‌ها پر شد — فردا دوباره سر بزن.",
  },
  buildMessages({ persona, messages, level, book }) {
    const system = `${SYSTEM_OF[persona](level)}\n\n${bookPromptLine(book)}`;
    return [{ role: "assistant", content: system }, ...messages];
  },
  parseOutput: (raw) => {
    const reply = raw.trim();
    return reply ? reply : null;
  },
  fallback: (input) => buildPersonaFallbackReply(input),
  formatResponse: (reply) => ({ reply }),
  emptyError: {
    message: "شخصیت جواب نداد — یک بار دیگر پیامت را بفرست",
  },
  serverError: {
    message: "خطا در ارتباط با شخصیت‌ها — کمی بعد دوباره تلاش کن",
  },
  logLabel: "persona-chat",
});
