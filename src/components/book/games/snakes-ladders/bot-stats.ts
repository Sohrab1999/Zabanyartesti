/**
 * ذخیرهٔ پایدار آمار برد و باخت مقابل ربات به تفکیک هر کتاب (`localStorage`).
 * جایگزین متغیر صرفاً درون RAM (`vsBotSession`) و حذف نسبت نادرست کل بردها به بازی یک کتاب.
 */

export interface VsBotBookStats {
  wins: number;
  losses: number;
}

const MEMORY_FALLBACK = new Map<string, VsBotBookStats>();

export function getVsBotStatsKey(bookId: string): string {
  return `visionone:snakes:bot-stats:${bookId || "default"}`;
}

export function readVsBotStats(bookId: string = "default"): VsBotBookStats {
  const scope = bookId || "default";
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(getVsBotStatsKey(scope));
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<VsBotBookStats>;
        if (
          typeof parsed.wins === "number" &&
          Number.isFinite(parsed.wins) &&
          parsed.wins >= 0 &&
          typeof parsed.losses === "number" &&
          Number.isFinite(parsed.losses) &&
          parsed.losses >= 0
        ) {
          return { wins: Math.floor(parsed.wins), losses: Math.floor(parsed.losses) };
        }
      }
    } catch {
      /* localStorage unavailable */
    }
  }
  const mem = MEMORY_FALLBACK.get(scope);
  return mem ? { ...mem } : { wins: 0, losses: 0 };
}

function writeVsBotStats(bookId: string, stats: VsBotBookStats): void {
  const scope = bookId || "default";
  MEMORY_FALLBACK.set(scope, { ...stats });
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(getVsBotStatsKey(scope), JSON.stringify(stats));
    } catch {
      /* localStorage unavailable */
    }
  }
}

export function recordVsBotSessionResult(humanWon: boolean, bookId: string = "default"): VsBotBookStats {
  const cur = readVsBotStats(bookId);
  const next: VsBotBookStats = humanWon
    ? { wins: cur.wins + 1, losses: cur.losses }
    : { wins: cur.wins, losses: cur.losses + 1 };
  writeVsBotStats(bookId, next);
  return next;
}

export function resetVsBotSession(bookId?: string): void {
  if (bookId) {
    MEMORY_FALLBACK.delete(bookId);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(getVsBotStatsKey(bookId));
      } catch { /* ignore */ }
    }
    return;
  }
  MEMORY_FALLBACK.clear();
  if (typeof window !== "undefined") {
    try {
      const prefix = "visionone:snakes:bot-stats:";
      for (let i = window.localStorage.length - 1; i >= 0; i -= 1) {
        const k = window.localStorage.key(i);
        if (k?.startsWith(prefix)) window.localStorage.removeItem(k);
      }
    } catch { /* ignore */ }
  }
}
