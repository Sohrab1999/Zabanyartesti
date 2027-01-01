import { awardQuizActivity } from "@/lib/gamification";
import { recordStudySession } from "@/lib/goal-store";
import { recordGuestAttemptIdLocal } from "@/lib/guest-attempts-store";
import { resolveMistake } from "@/lib/mistakes-store";
import { enqueueOffline } from "@/lib/offline-queue";
import { safeReadJson } from "@/lib/safe-json";
import { touchStreak } from "@/lib/streak-store";

export const LIST_CAP = 100;
export const PRACTICE_CAP = 10;
export const EXPLAIN_NONE = "توضیحی ثبت نشده";

export interface NotebookQ {
  id: string;
  text: string;
  options: string[];
  answer: number;
  category: string;
  lesson: number;
  explanation: string | null;
}

export interface PracticeSession {
  qs: NotebookQ[];
  picks: (number | null)[];
  startedAt?: number;
}

export function formatNotebookCategory(raw?: string): string {
  const c = (raw ?? "").trim().toLowerCase();
  if (c === "grammar" || c.includes("گرامر")) return "گرامر";
  if (c === "vocabulary" || c === "vocab" || c.includes("واژ")) return "واژگان";
  return raw?.trim() ? raw.trim() : "عمومی";
}

export function isValidQ(q: unknown): q is NotebookQ {
  if (typeof q !== "object" || q === null) return false;
  const o = q as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    typeof o.text === "string" &&
    Array.isArray(o.options) &&
    o.options.every((x) => typeof x === "string") &&
    typeof o.answer === "number"
  );
}

let jalaliFmt: Intl.DateTimeFormat | null = null;

export function formatJalali(at: string): string {
  if (!at) return "—";
  const d = new Date(at);
  if (Number.isNaN(d.getTime())) return "—";
  try {
    if (!jalaliFmt) jalaliFmt = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" });
    return jalaliFmt.format(d);
  } catch {
    return "—";
  }
}

export function applyNotebookOptionPick(
  session: PracticeSession,
  idx: number,
  optionIndex: number,
): { nextSession: PracticeSession; completed: boolean; correctCount: number } | null {
  const q = session.qs[idx];
  if (!q || session.picks[idx] !== null) return null;
  const nextPicks = [...session.picks];
  nextPicks[idx] = optionIndex;
  if (optionIndex === q.answer) resolveMistake(q.id);
  const completed = idx + 1 >= session.qs.length && nextPicks.every((p) => p !== null);
  const correctCount = session.qs.reduce(
    (acc, qq, k) => acc + (nextPicks[k] === qq.answer ? 1 : 0),
    0,
  );
  if (completed) {
    recordStudySession();
    touchStreak();
    awardQuizActivity(correctCount, nextPicks.length);
  }
  return { nextSession: { ...session, picks: nextPicks }, completed, correctCount };
}

export function persistNotebookPracticeAttempt(args: {
  qs: NotebookQ[];
  picks: (number | null)[];
  correctCount: number;
  durationSec: number;
  bookId: string | null;
}): void {
  const { qs, picks, correctCount, durationSec, bookId } = args;
  if (qs.length === 0) return;
  const attemptBody = {
    category: "review",
    lesson: 0,
    total: qs.length,
    correct: correctCount,
    duration: Math.max(1, Math.round(durationSec)),
    detail: qs.map((q, i) => ({ id: q.id, chosen: picks[i], answer: q.answer })),
    book: bookId,
  };
  fetch("/api/attempts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(attemptBody),
  })
    .then(async (res) => {
      if (!res.ok && res.status >= 500) throw new Error("server");
      const data = await safeReadJson<{ id?: string }>(res);
      if (data?.id) recordGuestAttemptIdLocal(data.id);
      if (res.ok && typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("visionone:attempt-saved"));
      }
    })
    .catch(() => {
      enqueueOffline({ url: "/api/attempts", method: "POST", body: attemptBody });
    });
}

export async function fetchNotebookQuestions(
  ids: string[],
  bookId: string,
  signal: AbortSignal,
): Promise<{ ok: boolean; qs: NotebookQ[]; error?: string }> {
  const res = await fetch(
    `/api/questions?ids=${encodeURIComponent(ids.join(","))}&book=${encodeURIComponent(bookId)}`,
    { signal },
  );
  const json = (await res.json().catch(() => null)) as { questions?: unknown[]; error?: string } | null;
  const qs = (json?.questions ?? []).filter(isValidQ);
  return { ok: res.ok && qs.length > 0, qs, error: json?.error };
}
