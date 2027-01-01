/**
 * نرمال‌ساز و توابع خالص مدیریت پیشرفت تمرین هر مبحث در `vision_grammar_studio_v2`.
 * کاملاً مجزا از `completedByBook` («مطالعه شد») و بدون ذخیرهٔ هیچ دادهٔ شخصی.
 */

export interface GrammarTopicPracticeRecord {
  passed: boolean;
  passedAt?: number;
  correctCount: number;
  formatsPassed: string[];
  specialCasePassed: boolean;
  lastErrorCodes: string[];
}

export type PracticeProgressByBook = Record<string, Record<string, GrammarTopicPracticeRecord>>;

function dedupeCleanTokens(raw: unknown, maxItems = 12): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const cleaned = item.trim();
    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      out.push(cleaned);
      if (out.length >= maxItems) break;
    }
  }
  return out;
}

export function normalizePracticeRecord(raw: unknown): GrammarTopicPracticeRecord | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const passed = typeof obj.passed === "boolean" ? obj.passed : false;
  const correctCount =
    typeof obj.correctCount === "number" && Number.isFinite(obj.correctCount) && obj.correctCount >= 0
      ? Math.floor(obj.correctCount)
      : 0;
  const specialCasePassed =
    typeof obj.specialCasePassed === "boolean" ? obj.specialCasePassed : false;
  const formatsPassed = dedupeCleanTokens(obj.formatsPassed, 6);
  const lastErrorCodes = dedupeCleanTokens(obj.lastErrorCodes, 8);
  const passedAt =
    typeof obj.passedAt === "number" && Number.isFinite(obj.passedAt) && obj.passedAt > 0
      ? Math.floor(obj.passedAt)
      : undefined;

  return {
    passed,
    ...(passedAt !== undefined ? { passedAt } : {}),
    correctCount,
    formatsPassed,
    specialCasePassed,
    lastErrorCodes,
  };
}

/** مهاجرت/نرمال‌سازی امن `practiceProgressByBook` (برای کاربران قدیمی `{}` برمی‌گرداند) */
export function normalizePracticeProgressByBook(raw: unknown): PracticeProgressByBook {
  if (!raw || typeof raw !== "object") return {};
  const out: PracticeProgressByBook = {};
  for (const [bookKey, lessonsRaw] of Object.entries(raw as Record<string, unknown>)) {
    const cleanBook = bookKey.trim();
    if (!cleanBook || !lessonsRaw || typeof lessonsRaw !== "object") continue;
    const cleanLessons: Record<string, GrammarTopicPracticeRecord> = {};
    for (const [lessonKey, recRaw] of Object.entries(lessonsRaw as Record<string, unknown>)) {
      const cleanLesson = lessonKey.trim();
      const rec = cleanLesson ? normalizePracticeRecord(recRaw) : null;
      if (cleanLesson && rec) cleanLessons[cleanLesson] = rec;
    }
    if (Object.keys(cleanLessons).length > 0) out[cleanBook] = cleanLessons;
  }
  return out;
}

export function getPracticeRecordForLesson(
  state: { practiceProgressByBook: PracticeProgressByBook },
  bookId: string | null | undefined,
  lessonId: string | null | undefined,
): GrammarTopicPracticeRecord | undefined {
  if (!bookId || !lessonId) return undefined;
  return state.practiceProgressByBook[bookId]?.[lessonId];
}

export function upsertPracticeRecord(
  progressByBook: PracticeProgressByBook,
  bookId: string,
  lessonId: string,
  record: GrammarTopicPracticeRecord,
): PracticeProgressByBook {
  const cleanBook = bookId.trim();
  const cleanLesson = lessonId.trim();
  const normalized = normalizePracticeRecord(record);
  if (!cleanBook || !cleanLesson || !normalized) return progressByBook;
  return {
    ...progressByBook,
    [cleanBook]: {
      ...(progressByBook[cleanBook] ?? {}),
      [cleanLesson]: normalized,
    },
  };
}

export function removePracticeRecord(
  progressByBook: PracticeProgressByBook,
  bookId: string,
  lessonId: string,
): PracticeProgressByBook {
  const cleanBook = bookId.trim();
  const cleanLesson = lessonId.trim();
  if (!cleanBook || !cleanLesson || !progressByBook[cleanBook]?.[cleanLesson]) {
    return progressByBook;
  }
  const restLessons = { ...progressByBook[cleanBook] };
  delete restLessons[cleanLesson];
  const out = { ...progressByBook };
  if (Object.keys(restLessons).length === 0) delete out[cleanBook];
  else out[cleanBook] = restLessons;
  return out;
}
