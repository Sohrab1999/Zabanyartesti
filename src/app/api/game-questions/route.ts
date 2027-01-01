import { NextRequest, NextResponse } from "next/server";
import { checkRate, rateLimited } from "../_lib/rate-limit";
import { buildLocalGameQuestions } from "./game-questions-fallback";
import {
  buildPoolIndex,
  extractQuestions,
  normKey,
  systemPromptFor,
  UNAVAILABLE,
  validateQuestion,
  WORD_MAX,
  type AiQuestion,
  type PoolItem,
} from "./game-questions-validator";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const rl = checkRate(req, "game-questions:post", 10, 60_000);
  if (!rl.ok) return rateLimited(rl.retryAfter);

  try {
    let body: { game?: unknown; pool?: unknown; count?: unknown };
    try {
      body = (await req.json()) as typeof body;
    } catch {
      return NextResponse.json({ error: "بدنهٔ درخواست JSON معتبر نیست" }, { status: 400 });
    }

    if (body.game !== "cloze" && body.game !== "speed-quiz") {
      return NextResponse.json(
        { error: "نوع بازی فقط cloze یا speed-quiz می‌تواند باشد" },
        { status: 400 },
      );
    }
    const game = body.game;

    if (!Array.isArray(body.pool) || body.pool.length < 4 || body.pool.length > 40) {
      return NextResponse.json(
        { error: "استخر واژه‌ها باید آرایه‌ای با ۴ تا ۴۰ عضو باشد" },
        { status: 400 },
      );
    }
    const rawPool: PoolItem[] = [];
    for (const item of body.pool) {
      if (typeof item !== "object" || item === null) {
        return NextResponse.json(
          { error: "هر عضو استخر باید شیءای با word و meaning باشد" },
          { status: 400 },
        );
      }
      const o = item as Record<string, unknown>;
      if (typeof o.word !== "string" || typeof o.meaning !== "string") {
        return NextResponse.json(
          { error: "هر عضو استخر باید word و meaning رشته‌ای غیرخالی داشته باشد" },
          { status: 400 },
        );
      }
      const word = o.word.replace(/\s+/g, " ").trim().slice(0, WORD_MAX);
      const meaning = o.meaning.replace(/\s+/g, " ").trim().slice(0, WORD_MAX);
      if (!word || !meaning) {
        return NextResponse.json(
          { error: "word و meaning هر عضو استخر باید غیرخالی باشند" },
          { status: 400 },
        );
      }
      rawPool.push({ word, meaning });
    }

    const count = body.count === undefined ? 3 : body.count;
    if (typeof count !== "number" || !Number.isInteger(count) || count < 1 || count > 5) {
      return NextResponse.json(
        { error: "تعداد سؤال باید عدد صحیح بین ۱ تا ۵ باشد" },
        { status: 400 },
      );
    }

    const pool = buildPoolIndex(rawPool);
    if (pool.items.length < 4) {
      return NextResponse.json(
        { error: "استخر واژه‌ها باید حداقل ۴ واژهٔ یکتا داشته باشد" },
        { status: 400 },
      );
    }

    const askFor = Math.min(count + 2, 7);
    const list = pool.items
      .map((it, i) => `${i + 1}. word: "${it.word}" — meaning: "${it.meaning}"`)
      .join("\n");
    const user = [
      "استخر واژه‌های همین کتاب (فقط از همین‌ها استفاده کن):",
      list,
      `حالا دقیقاً ${askFor} سؤال از واژه‌های بالا بساز و فقط آرایهٔ JSON بده.`,
    ].join("\n");

    let questions: AiQuestion[] = [];
    try {
      const ZAI = (await import("z-ai-web-dev-sdk")).default;
      const zai = await ZAI.create();

      for (let attempt = 0; attempt < 2 && questions.length === 0; attempt++) {
        try {
          const completion = await zai.chat.completions.create({
            messages: [
              { role: "assistant", content: systemPromptFor(game) },
              {
                role: "user",
                content:
                  attempt === 0
                    ? user
                    : `${user}\n(پاسخ قبلی معتبر نبود — فقط آرایهٔ JSON خالص با قالب خواسته‌شده بده.)`,
              },
            ],
            thinking: { type: "disabled" },
          });
          const raw = completion.choices[0]?.message?.content ?? "";
          const parsed = extractQuestions(raw);
          if (!parsed) continue;
          const valid = parsed
            .map((q) => validateQuestion(q, game, pool))
            .filter((q): q is AiQuestion => q !== null);
          const seenWord = new Set<string>();
          questions = valid.filter((q) => {
            const k = normKey(q.word);
            if (seenWord.has(k)) return false;
            seenWord.add(k);
            return true;
          });
        } catch {
          /* retry or fall back to local pedagogical generator */
        }
      }
    } catch {
      /* SDK init failed; use local pedagogical generator below */
    }

    if (questions.length === 0) {
      const localQuestions = buildLocalGameQuestions(game, pool, count);
      if (localQuestions.length > 0) {
        return NextResponse.json(
          { questions: localQuestions.slice(0, count), fallback: true },
          { headers: { "X-AI-Fallback": "pedagogical-local" } },
        );
      }
      return NextResponse.json({ error: UNAVAILABLE }, { status: 503 });
    }

    return NextResponse.json({ questions: questions.slice(0, count) });
  } catch (e) {
    console.error("POST /api/game-questions error:", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: UNAVAILABLE }, { status: 503 });
  }
}
