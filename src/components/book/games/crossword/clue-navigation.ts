// ─── ناوبری خالص سرنخ‌های جدول متقاطع (سرنخ قبلی/بعدی + پرش خودکار به واژهٔ ناتمام) — TASK-013 ───

import { cellKey, cellsOf, type CrosswordPuzzle, type Placement } from "./grid-math";

export interface ClueNavTargetLike {
  tagName?: string;
  closest?: (selector: string) => unknown;
}

/** مرتب‌سازی یکنواخت سرنخ‌ها: ابتدا افقی به ترتیب شماره، سپس عمودی به ترتیب شماره */
export function orderCrosswordClues(puzzle: CrosswordPuzzle | null): Placement[] {
  if (!puzzle || puzzle.placements.length === 0) return [];
  return [...puzzle.placements].sort((a, b) => {
    if (a.dir !== b.dir) return a.dir === "across" ? -1 : 1;
    if (a.num !== b.num) return a.num - b.num;
    return a.id - b.id;
  });
}

/** یافتن اولین خانهٔ خالی واژهٔ انتخاب‌شده یا خانهٔ آغاز آن */
export function findEntryCellForClue(
  placement: Placement,
  inputs: Readonly<Record<string, string>>,
): [number, number] {
  return (
    cellsOf(placement).find(([r, c]) => !inputs[cellKey(r, c)]) ?? [
      placement.row,
      placement.col,
    ]
  );
}

/** یافتن سرنخ بعدی (+1) یا قبلی (-1) در ترتیب استاندارد جدول با چرخش حلقوی */
export function findAdjacentClue(
  puzzle: CrosswordPuzzle | null,
  currentWord: Placement | null,
  delta: 1 | -1,
): Placement | null {
  const ordered = orderCrosswordClues(puzzle);
  if (ordered.length === 0) return null;
  if (!currentWord) return delta === 1 ? ordered[0]! : ordered[ordered.length - 1]!;
  const idx = ordered.findIndex((p) => p.id === currentWord.id);
  if (idx < 0) return ordered[0]!;
  return ordered[(idx + delta + ordered.length) % ordered.length]!;
}

/** یافتن نزدیک‌ترین واژهٔ حل‌نشدهٔ بعدی پس از تکمیل واژهٔ فعال (Auto-Jump) */
export function findNextUnsolvedClue(
  puzzle: CrosswordPuzzle | null,
  currentWord: Placement | null,
  solved: ReadonlySet<number>,
): Placement | null {
  const ordered = orderCrosswordClues(puzzle);
  if (ordered.length === 0) return null;
  const startIdx = currentWord ? ordered.findIndex((p) => p.id === currentWord.id) : -1;
  for (let offset = 1; offset <= ordered.length; offset++) {
    const candidate = ordered[(startIdx + offset + ordered.length) % ordered.length]!;
    if (!solved.has(candidate.id)) return candidate;
  }
  return null;
}

/** آیا کلید Tab/Shift+Tab باید برای جابه‌جایی سرنخ‌ها توسط جدول رهگیری شود؟ */
export function shouldHandleCrosswordTab(
  activeElement: ClueNavTargetLike | null | undefined,
): boolean {
  if (!activeElement) return true;
  const tag = (activeElement.tagName ?? "").toUpperCase();
  if (tag === "BODY" || tag === "HTML") return true;
  if (typeof activeElement.closest === "function") {
    return (
      activeElement.closest('[role="grid"]') !== null ||
      activeElement.closest("[data-cw-clue-bar]") !== null
    );
  }
  return false;
}
