import { normalizePracticeProgressByBook, type PracticeProgressByBook } from "./grammar-practice-progress";

export * from "./grammar-practice-progress";

export type VerbMaskMode = "none" | "past" | "participle" | "both";
export type VerbPatternId = "AAA" | "ABB" | "ABA" | "ABC";
export type VerbPatternFilter = "all" | VerbPatternId;
export type VerbMasteryStatus = "mastered" | "weak" | "neutral";
export type StudyViewMode = "guided" | "full" | "cheatsheet";

export interface GrammarStudioPrefs {
  completedLessonIds: string[];
  hideExampleTranslations: boolean;
  verbMaskMode: VerbMaskMode;
  verbPatternFilter: VerbPatternFilter;
  studyViewMode: StudyViewMode;
}

export interface GrammarStudioState extends GrammarStudioPrefs {
  completedByBook: Record<string, string[]>;
  practiceProgressByBook: PracticeProgressByBook;
  lastLessonByBook: Record<string, string>;
  masteredVerbs: string[];
  weakVerbs: string[];
}

export const DEFAULT_GRAMMAR_PREFS: GrammarStudioPrefs = {
  completedLessonIds: [],
  hideExampleTranslations: false,
  verbMaskMode: "none",
  verbPatternFilter: "all",
  studyViewMode: "guided",
};

export const DEFAULT_GRAMMAR_STUDIO_STATE: GrammarStudioState = {
  ...DEFAULT_GRAMMAR_PREFS,
  completedByBook: {},
  practiceProgressByBook: {},
  lastLessonByBook: {},
  masteredVerbs: [],
  weakVerbs: [],
};

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** تبدیل ارقام فارسی و عربی به لاتین و نرمال‌سازی فاصله/حروف برای جست‌وجوی دقیق */
export function normalizePersianDigits(raw: string): string {
  let out = "";
  for (const ch of raw) {
    const pi = PERSIAN_DIGITS.indexOf(ch);
    if (pi >= 0) { out += String(pi); continue; }
    const ai = ARABIC_DIGITS.indexOf(ch);
    out += ai >= 0 ? String(ai) : ch;
  }
  return out;
}

function dedupeStrings(raw: unknown, lowercase = false): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const cleaned = lowercase ? item.trim().toLowerCase() : item.trim();
    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      out.push(cleaned);
    }
  }
  return out;
}

export function normalizeGrammarPrefs(raw: unknown): GrammarStudioPrefs {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_GRAMMAR_PREFS };
  const obj = raw as Record<string, unknown>;
  const completedLessonIds = dedupeStrings(obj.completedLessonIds);
  const hideExampleTranslations =
    typeof obj.hideExampleTranslations === "boolean"
      ? obj.hideExampleTranslations
      : DEFAULT_GRAMMAR_PREFS.hideExampleTranslations;
  const verbMaskMode: VerbMaskMode =
    obj.verbMaskMode === "past" || obj.verbMaskMode === "participle" || obj.verbMaskMode === "both" || obj.verbMaskMode === "none"
      ? obj.verbMaskMode
      : DEFAULT_GRAMMAR_PREFS.verbMaskMode;
  const verbPatternFilter: VerbPatternFilter =
    obj.verbPatternFilter === "AAA" || obj.verbPatternFilter === "ABB" || obj.verbPatternFilter === "ABA" || obj.verbPatternFilter === "ABC" || obj.verbPatternFilter === "all"
      ? obj.verbPatternFilter
      : DEFAULT_GRAMMAR_PREFS.verbPatternFilter;
  const studyViewMode: StudyViewMode =
    obj.studyViewMode === "guided" || obj.studyViewMode === "full" || obj.studyViewMode === "cheatsheet"
      ? obj.studyViewMode
      : DEFAULT_GRAMMAR_PREFS.studyViewMode;

  return { completedLessonIds, hideExampleTranslations, verbMaskMode, verbPatternFilter, studyViewMode };
}

/** تشخیص کتابِ متعلق به شناسه‌های یکتای نسخهٔ ۱ هنگام مهاجرت (بدون نشت `story-g-*`) */
export function inferLegacyGrammarBookId(lessonId: string): string | null {
  if (lessonId.startsWith("g7-")) return "grade-7";
  if (lessonId.startsWith("g8-")) return "grade-8";
  if (lessonId.startsWith("g9-")) return "grade-9";
  if (lessonId.startsWith("g11-")) return "grade-11";
  if (lessonId.startsWith("g12-")) return "grade-12";
  if (lessonId.startsWith("colloc-")) return "collocations";
  if (/^(r\d+|l\d+-g\d+)$/.test(lessonId)) return "vision-one";
  return null;
}

export function mapLegacyCompletedIdsToBooks(ids: readonly string[]): Record<string, string[]> {
  const byBook: Record<string, string[]> = {};
  for (const id of ids) {
    const book = inferLegacyGrammarBookId(id);
    if (!book) continue;
    const list = byBook[book] ?? [];
    if (!list.includes(id)) list.push(id);
    byBook[book] = list;
  }
  return byBook;
}

export function normalizeGrammarStudioState(raw: unknown): GrammarStudioState {
  const basePrefs = normalizeGrammarPrefs(raw);
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_GRAMMAR_STUDIO_STATE, ...basePrefs };
  }
  const obj = raw as Record<string, unknown>;

  const completedByBook: Record<string, string[]> = {};
  if (obj.completedByBook && typeof obj.completedByBook === "object") {
    for (const [book, ids] of Object.entries(obj.completedByBook as Record<string, unknown>)) {
      const cleanBook = book.trim();
      const normalizedIds = dedupeStrings(ids);
      if (cleanBook && normalizedIds.length > 0) completedByBook[cleanBook] = normalizedIds;
    }
  }

  const lastLessonByBook: Record<string, string> = {};
  if (obj.lastLessonByBook && typeof obj.lastLessonByBook === "object") {
    for (const [book, lessonId] of Object.entries(obj.lastLessonByBook as Record<string, unknown>)) {
      const cleanBook = book.trim();
      if (cleanBook && typeof lessonId === "string" && lessonId.trim()) {
        lastLessonByBook[cleanBook] = lessonId.trim();
      }
    }
  }

  const masteredVerbs = dedupeStrings(obj.masteredVerbs, true);
  const masteredSet = new Set(masteredVerbs);
  const weakVerbs = dedupeStrings(obj.weakVerbs, true).filter((v) => !masteredSet.has(v));
  const practiceProgressByBook = normalizePracticeProgressByBook(obj.practiceProgressByBook);

  return { ...basePrefs, completedByBook, practiceProgressByBook, lastLessonByBook, masteredVerbs, weakVerbs };
}

export function getCompletedLessonsForBook(
  state: Pick<GrammarStudioState, "completedByBook">,
  bookId: string | null | undefined,
): string[] {
  if (!bookId) return [];
  return state.completedByBook[bookId] ?? [];
}

export function toggleBookLessonCompleted(
  completedByBook: Record<string, string[]>,
  bookId: string,
  lessonId: string,
): Record<string, string[]> {
  const cleanBook = bookId.trim();
  const cleanLesson = lessonId.trim();
  if (!cleanBook || !cleanLesson) return completedByBook;
  const current = completedByBook[cleanBook] ?? [];
  const next = current.includes(cleanLesson)
    ? current.filter((id) => id !== cleanLesson)
    : [...current, cleanLesson];
  const out = { ...completedByBook };
  if (next.length === 0) delete out[cleanBook];
  else out[cleanBook] = next;
  return out;
}

export function markVerbStatus(
  state: Pick<GrammarStudioState, "masteredVerbs" | "weakVerbs">,
  verbBase: string,
  status: VerbMasteryStatus,
): { masteredVerbs: string[]; weakVerbs: string[] } {
  const key = verbBase.trim().toLowerCase();
  if (!key) return { masteredVerbs: state.masteredVerbs, weakVerbs: state.weakVerbs };
  const mastered = state.masteredVerbs.filter((v) => v !== key);
  const weak = state.weakVerbs.filter((v) => v !== key);
  if (status === "mastered") mastered.push(key);
  else if (status === "weak") weak.push(key);
  return { masteredVerbs: mastered, weakVerbs: weak };
}
