"use client";

import { getActiveBookSnapshot } from "@/lib/book-storage";

/**
 * تله‌متری جلسهٔ بازی و حلقهٔ یادگیری K3 (فاز G1-10 + فاز ۲ ارتقای KPI + رجیستری گارد خروج فاز ۱).
 *
 * قرارداد حریم خصوصی نوجوان:
 * - فقط فیلدهای بی‌نام ارسال می‌شود: کلید بازی، کلید کتاب (اختیاری)، سطح/اسکوپ،
 *   مدت رُندشده به ثانیه، دلیل پایان یا شمارش خطا — هیچ PII (نام/شناسهٔ دستگاه) نیست.
 * - مسیر: POST /api/client-log ← ذخیرهٔ پایدار در data/kpi-events.jsonl (fire-and-forget).
 */

export type GameSessionReason = "finish" | "exit" | "hidden" | "unmount" | "restart";

interface SessionMeta {
  /** کلید بازی — دقیقاً همان GAME_KEY بازی */
  game: string;
  /** شناسهٔ سطح/اسکوپ — رشتهٔ آزاد بدون PII مثل "1:6" یا "all" یا "hard" */
  level?: string;
  /** شناسهٔ جزوهٔ فعال (اختیاری — در صورت نبود، از کانتکست کتاب فعال خوانده می‌شود) */
  book?: string;
}

export interface GameSrsSeedMeta {
  game: string;
  level?: string;
  wrong: number;
  book?: string;
}

export interface GameSessionTracker {
  start: () => void;
  /** پایان عادی دور — پیش‌فرض reason=finish */
  end: (reason?: GameSessionReason) => void;
  /** رهاکردن دور نیمه‌کاره — پیش‌فرض reason=exit */
  abandon: (reason?: GameSessionReason) => void;
}

/** رجیستری سبک جلسات بازی فعال برای فعال‌سازی گارد خروج یکپارچه در آزمایشگاه */
const activeSessions = new Set<GameSessionTracker>();

export function hasActiveGameSession(): boolean {
  return activeSessions.size > 0;
}

export function abandonActiveGameSessions(reason: GameSessionReason = "exit"): number {
  if (activeSessions.size === 0) return 0;
  const list = Array.from(activeSessions);
  for (const session of list) {
    session.abandon(reason);
  }
  activeSessions.clear();
  return list.length;
}

export function clearActiveSessionsForTest(): void {
  activeSessions.clear();
}

function resolveBookTag(explicitBook?: string): string | undefined {
  const clean = (explicitBook ?? "").trim().toLowerCase();
  if (clean) return clean;
  try {
    return getActiveBookSnapshot() ?? undefined;
  } catch {
    return undefined;
  }
}

function post(message: string, meta: SessionMeta, extra: Record<string, string>): void {
  try {
    if (typeof window === "undefined") return;
    const book = resolveBookTag(meta.book);
    const payload = {
      level: "log",
      message,
      url: "",
      extra: {
        game: meta.game,
        ...(book ? { book } : {}),
        ...(meta.level ? { level: meta.level } : {}),
        ...extra,
      },
    };
    void fetch("/api/client-log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {
      /* ساکت — تله‌متری هرگز بازی را نمی‌شکند */
    });
  } catch {
    /* noop */
  }
}

/**
 * ردیاب جلسهٔ یک دور بازی — یک نمونه تازه به‌ازای هر دور.
 * هر جلسه فقط یک‌بار پایان/رهاکردن گزارش می‌دهد تا دور یک‌بار شمرده شود.
 */
export function createGameSession(meta: SessionMeta): GameSessionTracker {
  let startedAt: number | null = null;
  let reported = false;
  const resolvedBook = resolveBookTag(meta.book);
  const effectiveMeta: SessionMeta = { ...meta, book: resolvedBook };

  const duration = (): string =>
    String(startedAt ? Math.max(1, Math.round((Date.now() - startedAt) / 1000)) : 0);

  const tracker: GameSessionTracker = {
    start: () => {
      startedAt = Date.now();
      reported = false;
      activeSessions.add(tracker);
      post("game_session_start", effectiveMeta, {});
    },
    end: (reason: GameSessionReason = "finish") => {
      activeSessions.delete(tracker);
      if (reported || !startedAt) return;
      reported = true;
      post("game_session_end", effectiveMeta, { duration: duration(), reason });
    },
    abandon: (reason: GameSessionReason = "exit") => {
      activeSessions.delete(tracker);
      if (reported || !startedAt) return;
      reported = true;
      post("game_session_abandon", effectiveMeta, { duration: duration(), reason });
    },
  };

  return tracker;
}

/**
 * ثبت بی‌نام رویداد خطا در پایان/جریان بازی (`game_srs_seed`) جهت تغذیهٔ متریک K3
 * («کدام درس تمرین می‌خواهد؟») در داشبورد سلامت بازی‌ها.
 */
export function trackGameSrsSeed(meta: GameSrsSeedMeta): void {
  const wrongCount = Number.isFinite(meta.wrong) ? Math.floor(meta.wrong) : 0;
  if (wrongCount <= 0) return;
  post(
    "game_srs_seed",
    { game: meta.game, level: meta.level, book: meta.book },
    { wrong: String(wrongCount) },
  );
}
