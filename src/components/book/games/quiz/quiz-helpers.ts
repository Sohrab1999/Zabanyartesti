import type { QuizFeedbackOrigin } from "./quiz-actions";

export interface QuizKbSnapshot {
  chooseOption: (idx: number, origin?: QuizFeedbackOrigin) => void;
  nextQuestion: () => void;
  toggleStarCurrent?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onExplain?: () => void;
  playing: boolean;
  selected: number | null;
  options: number;
  allowRechoose?: boolean;
}

export function isQuizEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== "object") return false;
  const el = target as { tagName?: string; isContentEditable?: boolean };
  const tag = (el.tagName ?? "").toUpperCase();
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable === true;
}

export function handleQuizKeydown(e: KeyboardEvent, kb: QuizKbSnapshot): void {
  if (isQuizEditableTarget(e.target)) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (!kb.playing) return;
  if (typeof document !== "undefined" && document.querySelector('[role="dialog"], [role="alertdialog"]')) return;

  if (e.key === "s" || e.key === "S" || e.key === "س") {
    e.preventDefault();
    kb.toggleStarCurrent?.();
    return;
  }
  if ((e.key === "e" || e.key === "E" || e.key === "ث") && kb.selected !== null && !kb.allowRechoose) {
    e.preventDefault();
    kb.onExplain?.();
    return;
  }
  if (e.key === "ArrowRight") {
    e.preventDefault();
    kb.onPrev?.();
    return;
  }
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    kb.onNext?.();
    return;
  }
  if (e.key === "Enter" && (kb.selected !== null || kb.allowRechoose)) {
    e.preventDefault();
    kb.nextQuestion();
    return;
  }
  if (kb.selected !== null && !kb.allowRechoose) return;
  const fa = "۱۲۳۴".indexOf(e.key);
  const digit = fa >= 0 ? fa : "1234".indexOf(e.key);
  if (digit >= 0 && digit < kb.options) {
    e.preventDefault();
    kb.chooseOption(digit);
  }
}

export function resolveValidQuizLesson(
  override: { bookId: string | null; filter?: number; value: string } | null,
  bookId: string | null,
  lessonFilter: number | undefined,
  lessons: readonly { lesson: number }[] | undefined,
): string {
  const fallback = lessonFilter !== undefined ? String(lessonFilter) : "all";
  if (!override || override.bookId !== bookId || override.filter !== lessonFilter) return fallback;
  if (override.value === "all") return "all";
  if (!lessons || lessons.length === 0) return override.value;
  return lessons.some((l) => String(l.lesson) === override.value) ? override.value : fallback;
}
