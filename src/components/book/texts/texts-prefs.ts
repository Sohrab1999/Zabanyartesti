export type TranslationMode = "visible" | "blur" | "drawer" | "hidden";
export type ReadingLayoutMode = "stacked" | "side-by-side" | "english-only";
export type TextsFontScale = "normal" | "large";
export type RolePlaySpeaker = "all" | "first" | "second";
export type ExerciseSelfGrade = "correct" | "review";

export interface TextsStudioPrefs {
  translationMode: TranslationMode;
  readingLayout: ReadingLayoutMode;
  highlightTargetWords: boolean;
  fontScale: TextsFontScale;
  rolePlaySpeaker: RolePlaySpeaker;
}

export interface ReadingPassageStats {
  wordCount: number;
  estimatedMinutes: number;
  targetVocabCount: number;
  paragraphCount: number;
}

export interface ExerciseProgressSummary {
  totalItems: number;
  answeredCount: number;
  correctCount: number;
  reviewCount: number;
  percent: number;
}

export const DEFAULT_TEXTS_PREFS: TextsStudioPrefs = {
  translationMode: "blur",
  readingLayout: "stacked",
  highlightTargetWords: true,
  fontScale: "normal",
  rolePlaySpeaker: "all",
};

export function normalizeTextsPrefs(raw: unknown): TextsStudioPrefs {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_TEXTS_PREFS };
  const obj = raw as Record<string, unknown>;
  const translationMode: TranslationMode =
    obj.translationMode === "blur" ||
    obj.translationMode === "drawer" ||
    obj.translationMode === "hidden" ||
    obj.translationMode === "visible"
      ? obj.translationMode
      : DEFAULT_TEXTS_PREFS.translationMode;
  const readingLayout: ReadingLayoutMode =
    obj.readingLayout === "stacked" || obj.readingLayout === "side-by-side" || obj.readingLayout === "english-only"
      ? obj.readingLayout
      : DEFAULT_TEXTS_PREFS.readingLayout;
  const highlightTargetWords =
    typeof obj.highlightTargetWords === "boolean"
      ? obj.highlightTargetWords
      : DEFAULT_TEXTS_PREFS.highlightTargetWords;
  const fontScale: TextsFontScale =
    obj.fontScale === "large" || obj.fontScale === "normal"
      ? obj.fontScale
      : DEFAULT_TEXTS_PREFS.fontScale;
  const rolePlaySpeaker: RolePlaySpeaker =
    obj.rolePlaySpeaker === "first" || obj.rolePlaySpeaker === "second" || obj.rolePlaySpeaker === "all"
      ? obj.rolePlaySpeaker
      : DEFAULT_TEXTS_PREFS.rolePlaySpeaker;

  return { translationMode, readingLayout, highlightTargetWords, fontScale, rolePlaySpeaker };
}

export function computeReadingStats(
  paragraphs: readonly { en: string }[],
  targetVocabSet?: ReadonlySet<string>,
): ReadingPassageStats {
  let wordCount = 0;
  const matchedTargets = new Set<string>();

  for (const p of paragraphs) {
    const tokens = p.en
      .trim()
      .split(/\s+/)
      .map((t) => t.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, "").toLowerCase())
      .filter((t) => t.length > 0);
    wordCount += tokens.length;
    if (targetVocabSet) {
      for (const tok of tokens) {
        if (targetVocabSet.has(tok)) matchedTargets.add(tok);
      }
    }
  }

  const estimatedMinutes = Math.max(1, Math.ceil(wordCount / 130));
  return {
    wordCount,
    estimatedMinutes,
    targetVocabCount: matchedTargets.size,
    paragraphCount: paragraphs.length,
  };
}

export function isRoleTurnForLine(rolePlaySpeaker: RolePlaySpeaker, lineIndex: number): boolean {
  if (rolePlaySpeaker === "all") return false;
  const isFirstSpeaker = lineIndex % 2 === 0;
  return rolePlaySpeaker === "first" ? isFirstSpeaker : !isFirstSpeaker;
}

export function summarizeExerciseProgress(
  totalItems: number,
  grades: Readonly<Record<number, ExerciseSelfGrade | undefined>>,
): ExerciseProgressSummary {
  let correctCount = 0;
  let reviewCount = 0;
  for (let i = 0; i < totalItems; i++) {
    const g = grades[i];
    if (g === "correct") correctCount += 1;
    else if (g === "review") reviewCount += 1;
  }
  const answeredCount = correctCount + reviewCount;
  const percent = totalItems > 0 ? Math.round((answeredCount / totalItems) * 100) : 0;
  return { totalItems, answeredCount, correctCount, reviewCount, percent };
}
