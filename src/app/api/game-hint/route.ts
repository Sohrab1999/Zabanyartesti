import { createAiJsonRoute } from "../_lib/ai-pipeline";
import { buildGameHintFallback } from "@/lib/ai-assessment-fallback";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const OFFLINE_MSG = "راهنما آفلاین در دسترس نیست";

const SYSTEM_PROMPT = `تو یک معلم زبان انگلیسی مهربان برای دانش‌آموز نوجوان ایرانی هستی. دانش‌آموز در یک بازی آموزشی زبان، واژه یا نکتهٔ گرامری را اشتباه جواب داده است. فقط به فارسی و در حداکثر ۲ جملهٔ کوتاه، همان واژه یا نکتهٔ گرامری را ساده و دلگرم‌کننده توضیح بده تا دفعهٔ بعد درست جواب بدهد. فهرست ننویس، از markdown استفاده نکن، حداکثر یک ایموجی. اگر اطلاعات کافی در درخواست نیست، یک نکتهٔ کلی و مفید دربارهٔ همان واژه بگو.`;

interface Mistake {
  prompt?: string;
  answer?: string;
  chosen?: string;
}

interface GameHintInput {
  game: string;
  mistakes: Record<string, string>[];
}

function shortenHint(raw: string): string {
  const text = raw.replace(/\s+/g, " ").trim();
  if (!text) return "";
  if (text.length <= 400) return text;
  const parts = text
    .split(/(?<=[.!?؟])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const two = parts.slice(0, 2).join(" ").trim();
  return two || text.slice(0, 400);
}

export const POST = createAiJsonRoute<GameHintInput, string>({
  guard: {
    key: "game-hint:post",
    limit: 8,
    windowMs: 60_000,
    burst: { limit: 4, windowMs: 10_000 },
    maxBodyBytes: 16_384,
    logRoute: "game-hint",
  },
  parseBodyError: "بدنهٔ درخواست JSON معتبر نیست",
  parseInput(rawBody) {
    const body = (rawBody ?? {}) as { game?: unknown; mistakes?: unknown };
    const game = typeof body.game === "string" ? body.game.trim() : "";
    if (game.length < 1 || game.length > 40) {
      return { ok: false, error: "نام بازی باید متنی بین ۱ تا ۴۰ کاراکتر باشد" };
    }
    if (!Array.isArray(body.mistakes) || body.mistakes.length < 1 || body.mistakes.length > 3) {
      return { ok: false, error: "خطاها باید آرایه‌ای با ۱ تا ۳ خطا باشند" };
    }

    const mistakes: Mistake[] = [];
    for (const raw of body.mistakes) {
      if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
        return { ok: false, error: "هر خطا باید یک شیء باشد" };
      }
      const item: Mistake = {};
      for (const key of ["prompt", "answer", "chosen"] as const) {
        const v = (raw as Record<string, unknown>)[key];
        if (v === undefined || v === null) continue;
        if (typeof v !== "string") {
          return { ok: false, error: `فیلد ${key} باید متن باشد` };
        }
        const t = v.trim();
        if (t.length > 160) {
          return { ok: false, error: "متن هر فیلد حداکثر ۱۶۰ کاراکتر است" };
        }
        if (t) item[key] = t;
      }
      mistakes.push(item);
    }

    const clean = mistakes.map((m) => {
      const o: Record<string, string> = {};
      if (m.prompt) o.prompt = m.prompt;
      if (m.answer) o.answer = m.answer;
      if (m.chosen) o.chosen = m.chosen;
      return o;
    });

    return { ok: true, data: { game, mistakes: clean } };
  },
  buildMessages({ game, mistakes }) {
    return [
      { role: "assistant", content: SYSTEM_PROMPT },
      { role: "user", content: JSON.stringify({ game, mistakes }) },
    ];
  },
  parseOutput: (raw) => {
    const hint = shortenHint(raw);
    return hint ? hint : null;
  },
  fallback: (input) => buildGameHintFallback(input),
  swallowModelError: true,
  formatResponse: (hint) => ({ hint }),
  emptyError: { message: OFFLINE_MSG, status: 503 },
  serverError: { message: "خطا در ساختن راهنمای مدرس بازی", status: 500 },
  logLabel: "game-hint",
});
