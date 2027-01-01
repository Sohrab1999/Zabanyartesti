// ─── منطق خالص پشتهٔ واگرد (Undo، سقف ۳۰ گام) و پاک‌سازی حروف قفل‌نشدهٔ واژهٔ فعال (TASK-014) ───

import { cellKey, cellsOf, type Direction, type Placement } from "./grid-math";

export const MAX_UNDO_HISTORY = 30;

export interface HistorySnapshot {
  inputs: Record<string, string>;
  cursor: [number, number] | null;
  dir: Direction;
}

export interface UndoApplyResult {
  nextStack: HistorySnapshot[];
  nextInputs: Record<string, string>;
  nextCursor: [number, number] | null;
  nextDir: Direction;
}

export interface ClearWordResult {
  nextInputs: Record<string, string>;
  clearedCount: number;
  nextCursor: [number, number] | null;
}

type InputsMap = Readonly<Record<string, string>>;

function mergeLockedCells(
  restored: InputsMap,
  current: InputsMap,
  lockedCells: ReadonlySet<string>,
): Record<string, string> {
  const merged: Record<string, string> = { ...restored };
  for (const key of lockedCells) {
    const lockedVal = current[key];
    if (lockedVal !== undefined) merged[key] = lockedVal;
    else delete merged[key];
  }
  return merged;
}

function areInputsEqual(a: InputsMap, b: InputsMap): boolean {
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (const k of keysA) if (a[k] !== b[k]) return false;
  return true;
}

/** افزودن اسنپ‌شات تازه به پشتهٔ تاریخچه با حفظ سقف مجاز (پیش‌فرض ۳۰ گام) */
export function pushHistorySnapshot(
  stack: readonly HistorySnapshot[],
  snapshot: HistorySnapshot,
  maxSize = MAX_UNDO_HISTORY,
): HistorySnapshot[] {
  if (maxSize <= 0) return [];
  const copy: HistorySnapshot = {
    inputs: { ...snapshot.inputs },
    cursor: snapshot.cursor ? [snapshot.cursor[0], snapshot.cursor[1]] : null,
    dir: snapshot.dir,
  };
  const next = [...stack, copy];
  return next.length > maxSize ? next.slice(next.length - maxSize) : next;
}

/**
 * بازگرداندن آخرین تغییر مؤثر روی خانه‌های قفل‌نشده بدون دست‌زدن به سلول‌های قفل‌شده.
 * اسنپ‌شات‌هایی که صرفاً خانه‌های اکنون-قفل‌شده را تغییر می‌دادند به‌صورت ایمن رد می‌شوند.
 */
export function applyUndoSnapshot(
  stack: readonly HistorySnapshot[],
  currentInputs: InputsMap,
  lockedCells: ReadonlySet<string>,
): UndoApplyResult | null {
  for (let i = stack.length - 1; i >= 0; i--) {
    const snap = stack[i]!;
    const merged = mergeLockedCells(snap.inputs, currentInputs, lockedCells);
    if (!areInputsEqual(merged, currentInputs)) {
      return {
        nextStack: stack.slice(0, i),
        nextInputs: merged,
        nextCursor: snap.cursor ? [snap.cursor[0], snap.cursor[1]] : null,
        nextDir: snap.dir,
      };
    }
  }
  return null;
}

/** آیا حداقل یک گام قابل واگرد روی خانه‌های قفل‌نشده در پشته وجود دارد؟ */
export function hasUndoableChange(
  stack: readonly HistorySnapshot[],
  currentInputs: InputsMap,
  lockedCells: ReadonlySet<string>,
): boolean {
  return applyUndoSnapshot(stack, currentInputs, lockedCells) !== null;
}

/** پاک‌سازی حروف قفل‌نشدهٔ واژهٔ فعال بدون لمس تقاطع‌های قفل‌شده */
export function computeClearWordInputs(
  currentWord: Placement | null,
  inputs: InputsMap,
  lockedCells: ReadonlySet<string>,
): ClearWordResult | null {
  if (!currentWord) return null;
  const cells = cellsOf(currentWord);
  const nextInputs: Record<string, string> = { ...inputs };
  let clearedCount = 0;
  let firstUnlocked: [number, number] | null = null;

  for (const [r, c] of cells) {
    const k = cellKey(r, c);
    if (lockedCells.has(k)) continue;
    if (!firstUnlocked) firstUnlocked = [r, c];
    if (nextInputs[k]) {
      delete nextInputs[k];
      clearedCount += 1;
    }
  }
  if (clearedCount === 0) return null;
  return { nextInputs, clearedCount, nextCursor: firstUnlocked };
}

/** آیا واژهٔ فعال حداقل یک حرف قفل‌نشده برای پاک‌سازی دارد؟ */
export function hasClearableLetters(
  currentWord: Placement | null,
  inputs: InputsMap,
  lockedCells: ReadonlySet<string>,
): boolean {
  if (!currentWord) return false;
  return cellsOf(currentWord).some(([r, c]) => {
    const k = cellKey(r, c);
    return !lockedCells.has(k) && Boolean(inputs[k]);
  });
}
