"use client";

import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import { seedReviewFromQuiz } from "@/lib/srs-store";
import { touchStreak } from "@/lib/streak-store";
import { recordStudySession } from "@/lib/goal-store";
import { bumpPlays, saveAttempt } from "../shared";
import { playSound } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { computeOnlineResult, type FinishedEvent } from "./engine";

export type DuelConnectionState = "idle" | "connecting" | "connected" | "reconnecting" | "offline-fallback";

export type DuelFetchResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; networkError?: boolean };

export async function postDuelJson<T>(
  url: string,
  body: Record<string, unknown>,
  timeoutMs = 5_000,
): Promise<DuelFetchResult<T>> {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      return { ok: false, error: typeof json.error === "string" ? json.error : "خطا در برقراری ارتباط با سرور" };
    }
    return { ok: true, data: json as T };
  } catch {
    return {
      ok: false,
      error: "ارتباط با سرور برقرار نشد — می‌توانی دوباره تلاش کنی یا فوراً آفلاین با ربات بازی کنی.",
      networkError: true,
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export async function getDuelJson<T>(url: string, timeoutMs = 5_000): Promise<DuelFetchResult<T>> {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      return { ok: false, error: typeof json.error === "string" ? json.error : "مورد درخواستی پیدا نشد" };
    }
    return { ok: true, data: json as T };
  } catch {
    return { ok: false, error: "عدم دسترسی به سرور", networkError: true };
  } finally {
    window.clearTimeout(timer);
  }
}

export function buildDuelInviteUrl(bookId: string, code: string): string {
  if (typeof window === "undefined") return "";
  const url = new URL(window.location.origin + window.location.pathname);
  if (bookId) url.searchParams.set("book", bookId);
  url.searchParams.set("view", "games");
  url.searchParams.set("duel", code);
  return url.toString();
}

export function buildChallengeShareUrl(bookId: string, challengeId: string): string {
  if (typeof window === "undefined") return "";
  const url = new URL(window.location.origin + window.location.pathname);
  if (bookId) url.searchParams.set("book", bookId);
  url.searchParams.set("view", "games");
  url.searchParams.set("challenge", challengeId);
  return url.toString();
}

export async function shareOrCopyLink(opts: {
  title: string;
  text: string;
  url: string;
}): Promise<"shared" | "copied" | "failed"> {
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({ title: opts.title, text: opts.text, url: opts.url });
      return "shared";
    } catch {
      // کاربر پنجرهٔ اشتراک‌گذاری را بست — fallback به کلیپ‌بورد
    }
  }
  try {
    await navigator.clipboard.writeText(opts.url);
    return "copied";
  } catch {
    return "failed";
  }
}

/** فیلتر سخت واژگان غلط برای صف مرور هوشمند (SRS) — گزینه‌های گرامری هرگز وارد SRS نمی‌شوند */
export function collectVocabularySrsTargets(
  packSummary: FinishedEvent["packSummary"],
  myAnswers: readonly (number | null)[],
): string[] {
  const targets: string[] = [];
  packSummary.forEach((q, qi) => {
    if (q.category !== "vocabulary") return;
    const picked = myAnswers[qi];
    if (picked !== undefined && picked !== null && picked !== q.answer) {
      const target = q.options[q.answer];
      if (target) targets.push(target);
    }
  });
  return targets;
}

/** تبدیل شمارهٔ درس مسابقه به قرارداد saveAttempt (درس ۱..N یا ۰ برای همه درس‌ها) */
export function resolveAttemptLesson(lesson: number | undefined): number {
  if (typeof lesson !== "number" || !Number.isFinite(lesson) || lesson <= 0) return 0;
  return Math.trunc(lesson);
}

export function recordArenaFinishEffects(input: {
  bookId: string;
  meId: string;
  finished: FinishedEvent;
  myAnswers: (number | null)[];
  mode: "online" | "offline-bot" | "ghost-challenge";
  lesson?: number;
}): number {
  const me = input.finished.finalScores.find((x) => x.id === input.meId);
  const opp = input.finished.finalScores.find((x) => x.id !== input.meId);
  const res = computeOnlineResult(me?.score, opp?.score);
  touchStreak();
  recordStudySession();
  bumpPlays(input.bookId, "duel-online");
  saveAttempt(input.bookId, "duel-online", {
    lesson: resolveAttemptLesson(input.lesson),
    total: input.finished.packSummary.length,
    correct: me?.correct ?? 0,
    duration: input.finished.duration,
    detail: {
      score: me?.score ?? 0,
      oppScore: opp?.score ?? 0,
      oppName: opp?.name ?? "",
      result: res,
      mode: input.mode,
    },
  });
  const srsTargets = collectVocabularySrsTargets(input.finished.packSummary, input.myAnswers);
  for (const target of srsTargets) seedReviewFromQuiz(target);
  playSound(res === "win" ? "record" : "finish");
  buzz(res === "win" ? "record" : "success");
  if (res === "win") {
    globalFeedbackBus.emit({ kind: "on_victory", tier: "large", scoreDelta: me?.score ?? 0, flashTone: "amber" });
  }
  return srsTargets.length;
}
