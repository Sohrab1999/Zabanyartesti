import type { VocabEntry } from "@/data/types";
import type { SrsGrade } from "@/lib/srs-engine";
import type { SrsItem } from "@/lib/srs-store";
import type { QueueCard } from "../review/review-engine";
import type { GradesByIndex } from "./flashcard-session";

export type SessionPhase = "setup" | "playing" | "done";

export const MAX_REQUEUE_PER_CARD = 2;
export const REQUEUE_MIN_OFFSET = 3;
export const REQUEUE_MAX_OFFSET = 5;
export const DEFAULT_REQUEUE_OFFSET = 4;

export interface UnifiedStudyCard {
  key: string;
  kind: "word" | "verb";
  front: string;
  meaning: string;
  lesson: number;
  lessonLabel: string;
  grade?: number | string;
  phonetic?: string;
  example?: string;
  past?: string;
  participle?: string;
  isNewCard: boolean;
  lapses: number;
  isRequeue?: boolean;
  requeueCount?: number;
}

export interface UndoSnapshot {
  cardKey: string;
  prevSrsItem: SrsItem | undefined;
  prevIndex: number;
  prevGrades: GradesByIndex;
  prevQueue: UnifiedStudyCard[];
  wasFirstGrade: boolean;
  prevGradedKeys: string[];
}

export interface SessionOutcome {
  originalCount: number;
  gradedCount: number;
  skippedCount: number;
  knownCount: number;
  hardCount: number;
  againCount: number;
  correctCount: number;
  accuracyPct: number;
  requeuedCount: number;
  missedCards: UnifiedStudyCard[];
}

export function vocabToStudyCard(w: VocabEntry, srsItem?: SrsItem): UnifiedStudyCard {
  return {
    key: w.word,
    kind: "word",
    front: w.word,
    meaning: w.meaning,
    lesson: w.lesson,
    lessonLabel: w.lessonLabel || (w.lesson === 0 && w.grade ? `پایه ${w.grade}` : `درس ${w.lesson}`),
    grade: w.grade,
    phonetic: w.phonetic,
    example: w.example,
    isNewCard: !srsItem || srsItem.reps === 0,
    lapses: srsItem?.lapses ?? 0,
  };
}

export function queueCardToStudyCard(c: QueueCard): UnifiedStudyCard {
  return {
    key: c.key,
    kind: c.kind,
    front: c.front,
    meaning: c.meaning,
    lesson: 0,
    lessonLabel: c.lessonLabel,
    phonetic: c.phonetic,
    example: c.example,
    past: c.past,
    participle: c.participle,
    isNewCard: c.isNewCard,
    lapses: c.lapses,
  };
}

/**
 * زمان‌بندی بازآموزی درون‌جلسه‌ای (In-Session Re-Queue):
 * اگر کاربر نمرهٔ ۰ («نمی‌دونم») داد و سقف تکرار این کارت در جلسه پر نشده بود،
 * نسخه‌ای با `isRequeue: true` بین ۳ تا ۵ خانه جلوتر در صف قرار می‌گیرد.
 */
export function scheduleRequeueCard(
  queue: readonly UnifiedStudyCard[],
  currentIndex: number,
  card: UnifiedStudyCard,
  grade: SrsGrade,
  maxRequeues: number = MAX_REQUEUE_PER_CARD,
  offset: number = DEFAULT_REQUEUE_OFFSET,
): { queue: UnifiedStudyCard[]; requeued: boolean } {
  const prevCount = card.requeueCount ?? 0;
  if (grade !== 0 || prevCount >= maxRequeues) {
    return { queue: [...queue], requeued: false };
  }
  const safeOffset = Math.min(REQUEUE_MAX_OFFSET, Math.max(REQUEUE_MIN_OFFSET, Math.floor(offset)));
  const insertAt = Math.min(queue.length, currentIndex + safeOffset);
  const copy: UnifiedStudyCard = {
    ...card,
    isRequeue: true,
    requeueCount: prevCount + 1,
  };
  const nextQueue = [...queue];
  nextQueue.splice(insertAt, 0, copy);
  return { queue: nextQueue, requeued: true };
}

/**
 * محاسبهٔ دقیق آمار پایان جلسه منحصراً بر پایهٔ کارت‌های واقعاً درجه‌بندی‌شده:
 * رد کردن کارت‌ها با کلیدهای پیمایش هرگز امتیاز صحیح یا درصد تقلبی نمی‌سازد.
 */
export function summarizeSessionOutcome(
  queue: readonly UnifiedStudyCard[],
  grades: GradesByIndex,
): SessionOutcome {
  const originalCards = new Map<string, UnifiedStudyCard>();
  const latestGradeByKey = new Map<string, SrsGrade>();
  const hadMissKeys = new Set<string>();
  let requeuedCount = 0;

  for (let i = 0; i < queue.length; i++) {
    const card = queue[i]!;
    if (card.isRequeue) requeuedCount++;
    else if (!originalCards.has(card.key)) originalCards.set(card.key, card);

    const g = grades[i];
    if (g !== undefined) {
      latestGradeByKey.set(card.key, g);
      if (g === 0 || g === 1) hadMissKeys.add(card.key);
    }
  }

  let knownCount = 0;
  let hardCount = 0;
  let againCount = 0;
  for (const g of latestGradeByKey.values()) {
    if (g === 2) knownCount++;
    else if (g === 1) hardCount++;
    else againCount++;
  }

  const originalCount = originalCards.size;
  const gradedCount = latestGradeByKey.size;
  const skippedCount = Math.max(0, originalCount - gradedCount);
  const correctCount = knownCount + hardCount;
  const accuracyPct = gradedCount > 0 ? Math.round((correctCount / gradedCount) * 100) : 0;

  const missedCards: UnifiedStudyCard[] = [];
  for (const [key, baseCard] of originalCards) {
    if (hadMissKeys.has(key)) {
      missedCards.push({ ...baseCard, isRequeue: false, requeueCount: 0 });
    }
  }

  return {
    originalCount,
    gradedCount,
    skippedCount,
    knownCount,
    hardCount,
    againCount,
    correctCount,
    accuracyPct,
    requeuedCount,
    missedCards,
  };
}

/** گارد کامل صفحه‌کلید در برابر فوکوس روی فیلدهای ورودی، انتخابگرها و نواحی قابل‌ویرایش */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== "object") return false;
  const el = target as {
    tagName?: unknown;
    isContentEditable?: unknown;
    getAttribute?: (name: string) => string | null;
  };
  const tag = typeof el.tagName === "string" ? el.tagName.toUpperCase() : "";
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (el.isContentEditable === true) return true;
  const ce = typeof el.getAttribute === "function" ? el.getAttribute("contenteditable") : null;
  return ce === "" || ce === "true" || ce === "plaintext-only";
}
