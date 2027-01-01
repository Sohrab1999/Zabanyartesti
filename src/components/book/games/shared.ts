"use client";

import { awardGameActivity } from "@/lib/gamification";
import { KPI_GAME_LABELS, getCanonicalGameTitle } from "@/lib/games-catalog";
import { recordGuestAttemptIdLocal } from "@/lib/guest-attempts-store";
import { enqueueOffline } from "@/lib/offline-queue";
import { emitRecord } from "@/lib/xp-store";
import { readUserName } from "@/lib/name-store";
import { safeReadJson } from "@/lib/safe-json";
import { faNum, fmtTime, pickUnique, shuffle } from "@/lib/utils";
import { trackGameSrsSeed } from "./kit/telemetry";

export { faNum, fmtTime, pickUnique, shuffle };

/**
 * ابزار مشترک آزمایشگاه بازی‌های فکری (رکوردهای شخصی، شمارندهٔ دورها، ثبت امتیاز و تله‌متری K3).
 */

/** توصیف فارسی یک گزینه برای aria-label فناوری‌های کمکی */
export function describeOption(text: string, idx: number): string {
  return `گزینه ${faNum(idx + 1)}: ${text}`;
}

export function bestKeyOf(bookId: string, game: string, scope: string): string {
  return `visionone:game-best:${bookId}:${game}:${scope}`;
}

function playsKeyOf(bookId: string): string {
  return `visionone:game-plays:${bookId}`;
}

export function subscribeGameData(cb: () => void): () => void {
  window.addEventListener("storage", cb);
  window.addEventListener("visionone:game-data", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("visionone:game-data", cb);
  };
}

export function notifyGameData(): void {
  try {
    window.dispatchEvent(new CustomEvent("visionone:game-data"));
  } catch {
    /* noop */
  }
}

export const GAME_TITLES: Record<string, string> = KPI_GAME_LABELS;

export function gameTitleOf(game: string): string {
  return getCanonicalGameTitle(game);
}

export function loadBest<T>(bookId: string, game: string, scope: string): T | null {
  try {
    const raw = localStorage.getItem(bestKeyOf(bookId, game, scope));
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function saveBest<T>(bookId: string, game: string, scope: string, value: T): void {
  const key = bestKeyOf(bookId, game, scope);
  try {
    const raw = localStorage.getItem(key);
    const old = raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
    localStorage.setItem(key, JSON.stringify(value));
    if (value && typeof value === "object") {
      const v = value as Record<string, unknown>;
      const num = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
      let isRecord = false;
      let label = "";
      if (num(v.score)) {
        const oldScore = num(old?.score) ? (old!.score as number) : -Infinity;
        if (v.score > oldScore) {
          isRecord = true;
          label = `${gameTitleOf(game)} — ${faNum(v.score)} امتیاز`;
        }
      } else if (num(v.time)) {
        const oldTime = num(old?.time) ? (old!.time as number) : Infinity;
        if (v.time < oldTime) {
          isRecord = true;
          label = `${gameTitleOf(game)} — زمان ${fmtTime(v.time)}`;
        }
      } else if (num(v.moves)) {
        const oldMoves = num(old?.moves) ? (old!.moves as number) : Infinity;
        if (v.moves < oldMoves) {
          isRecord = true;
          label = `${gameTitleOf(game)} — ${faNum(v.moves)} حرکت`;
        }
      }
      if (isRecord) emitRecord(label);
    }
  } catch {
    /* noop */
  }
  notifyGameData();
}

export function getPlays(bookId: string): Record<string, number> {
  try {
    const raw = localStorage.getItem(playsKeyOf(bookId));
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function bumpPlays(bookId: string, game: string): void {
  try {
    const map = getPlays(bookId);
    map[game] = (map[game] ?? 0) + 1;
    localStorage.setItem(playsKeyOf(bookId), JSON.stringify(map));
  } catch {
    /* noop */
  }
  notifyGameData();
}

export interface AttemptPayload {
  lesson: number;
  total: number;
  correct: number;
  duration: number;
  detail?: unknown;
}

export function saveAttempt(bookId: string, game: string, p: AttemptPayload): void {
  awardGameActivity({ game, correct: p.correct, total: p.total });
  const wrong = Math.max(0, Math.floor(p.total) - Math.floor(p.correct));
  if (wrong > 0) {
    const levelTag = p.lesson > 0 ? `${bookId}:${p.lesson}` : `${bookId}:all`;
    trackGameSrsSeed({ game, book: bookId, level: levelTag, wrong });
  }
  const payload = {
    book: bookId,
    category: game,
    lesson: p.lesson,
    total: p.total,
    correct: p.correct,
    duration: p.duration,
    detail: p.detail,
    name: readUserName() || undefined,
  };
  fetch("/api/attempts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
    .then(async (res) => {
      if (!res.ok) {
        if (res.status >= 500 || res.status === 429 || res.status === 408) {
          enqueueOffline({ url: "/api/attempts", method: "POST", body: payload });
        }
        return;
      }
      const data = await safeReadJson<{ id?: string }>(res);
      if (data?.id) recordGuestAttemptIdLocal(data.id);
      try {
        window.dispatchEvent(new CustomEvent("visionone:attempt-saved"));
      } catch {
        /* noop */
      }
    })
    .catch(() => {
      enqueueOffline({ url: "/api/attempts", method: "POST", body: payload });
    });
}
