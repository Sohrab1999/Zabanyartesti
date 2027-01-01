import { faNum, fmtTime, subscribeGameData } from "../shared";
import type { GameKey } from "./catalog";

/**
 * کش تک‌پاسهٔ رکوردهای شخصی هر کتاب در localStorage:
 * به‌جای ۱۵ پیمایش کامل localStorage (یک بار برای هر کارت)، در هر کتاب فقط یک‌بار
 * کلیدهای `visionone:game-best:${bookId}:` اسکن و برچسب بهترین رکورد هر بازی محاسبه می‌شود.
 */
interface BestBucket {
  score: number;
  label: string;
}

const bookBestCache = new Map<string, Map<string, string>>();

export function clearBestLabelCache(): void {
  bookBestCache.clear();
}

function scanBookBestLabels(bookId: string): Map<string, string> {
  const buckets = new Map<string, BestBucket>();
  const prefix = `visionone:game-best:${bookId}:`;

  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith(prefix)) continue;

      const rest = k.slice(prefix.length);
      const colonIdx = rest.indexOf(":");
      const gameKey = colonIdx >= 0 ? rest.slice(0, colonIdx) : rest;
      if (!gameKey) continue;

      const v = JSON.parse(localStorage.getItem(k) ?? "null") as {
        score?: number;
        time?: number;
        moves?: number;
      } | null;
      if (!v) continue;

      let rank = -Infinity;
      let label: string | null = null;
      if (typeof v.score === "number") {
        rank = v.score;
        label = `${faNum(v.score)} امتیاز`;
      } else if (typeof v.moves === "number") {
        rank = -v.moves;
        label = `${faNum(v.moves)} حرکت`;
      } else if (typeof v.time === "number") {
        rank = -v.time;
        label = fmtTime(v.time);
      }

      if (!label) continue;
      const prev = buckets.get(gameKey);
      if (!prev || rank > prev.score) {
        buckets.set(gameKey, { score: rank, label });
      }
    }
  } catch {
    return new Map();
  }

  const labels = new Map<string, string>();
  for (const [gameKey, bucket] of buckets.entries()) {
    labels.set(gameKey, bucket.label);
  }
  return labels;
}

export function bestLabelOf(bookId: string, game: GameKey): string | null {
  if (!bookId) return null;
  let bookMap = bookBestCache.get(bookId);
  if (!bookMap) {
    bookMap = scanBookBestLabels(bookId);
    bookBestCache.set(bookId, bookMap);
  }
  return bookMap.get(game) ?? null;
}

export function subscribeBestData(cb: () => void): () => void {
  bookBestCache.clear();
  return subscribeGameData(() => {
    bookBestCache.clear();
    cb();
  });
}
