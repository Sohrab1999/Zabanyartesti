import type { BookId } from "@/data/books/types";
import type { DuelEngineResult, DuelRoomCategory, GhostChallenge } from "./room-types";
import {
  generateChallengeId,
  getChallenge,
  pruneExpiredChallenges,
  setChallenge,
} from "./room-store";

export function sanitizePlayerName(raw: unknown): string {
  const clean = String(raw ?? "").trim().replace(/\s+/g, " ").slice(0, 24);
  return clean || "بازیکن";
}

export interface CreateGhostChallengeInput {
  book: BookId;
  lesson: number;
  category: DuelRoomCategory;
  rounds: number;
  creatorName: string;
  creatorScore: number;
  creatorCorrect: number;
  duration: number;
  questionDeltas?: number[];
  questions: Array<{ id: string; text: string; options: string[]; answer: number; lesson?: number; category?: string }>;
  now?: number;
}

function sanitizeQuestionDeltas(raw: unknown, maxLen: number): number[] | undefined {
  if (!Array.isArray(raw) || raw.length === 0) return undefined;
  const clean = raw
    .slice(0, maxLen)
    .map((v) => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(30, Math.trunc(v))) : 0));
  return clean.length > 0 ? clean : undefined;
}

export function createGhostChallenge(
  input: CreateGhostChallengeInput,
): DuelEngineResult<GhostChallenge> {
  const now = input.now ?? Date.now();
  pruneExpiredChallenges(now);
  if (!Array.isArray(input.questions) || input.questions.length === 0) {
    return { ok: false, error: "سؤالی برای ثبت چالش وجود ندارد", status: 400 };
  }
  const safeQuestions = input.questions
    .filter(
      (q) =>
        q &&
        typeof q.text === "string" &&
        Array.isArray(q.options) &&
        q.options.length >= 2 &&
        Number.isInteger(q.answer) &&
        q.answer >= 0 &&
        q.answer < q.options.length,
    )
    .slice(0, 15)
    .map((q, idx) => ({
      id: typeof q.id === "string" && q.id ? q.id : `gc-${idx}`,
      text: q.text.slice(0, 400),
      options: q.options.slice(0, 4).map((o) => String(o).slice(0, 200)),
      answer: q.answer,
      ...(typeof q.lesson === "number" && Number.isFinite(q.lesson) ? { lesson: Math.trunc(q.lesson) } : {}),
      ...(typeof q.category === "string" && q.category.trim() ? { category: q.category.trim().slice(0, 32) } : {}),
    }));

  if (safeQuestions.length === 0) {
    return { ok: false, error: "ساختار سؤالات چالش معتبر نیست", status: 400 };
  }

  const questionDeltas = sanitizeQuestionDeltas(input.questionDeltas, safeQuestions.length);

  const ch: GhostChallenge = {
    id: generateChallengeId(),
    book: input.book,
    lesson: input.lesson,
    category: input.category,
    rounds: safeQuestions.length,
    creatorName: sanitizePlayerName(input.creatorName),
    creatorScore: Math.max(0, Math.trunc(input.creatorScore)),
    creatorCorrect: Math.max(0, Math.trunc(input.creatorCorrect)),
    duration: Math.max(1, Math.trunc(input.duration)),
    ...(questionDeltas ? { questionDeltas } : {}),
    questions: safeQuestions,
    createdAt: now,
  };
  setChallenge(ch, now);
  return { ok: true, data: ch };
}

export function lookupGhostChallenge(id: string, now = Date.now()): GhostChallenge | null {
  pruneExpiredChallenges(now);
  return getChallenge(id.trim().toUpperCase(), now) ?? null;
}
