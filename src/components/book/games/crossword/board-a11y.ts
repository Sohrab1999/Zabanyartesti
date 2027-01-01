import { faNum } from "@/lib/utils";
import { cellKey, type CrosswordPuzzle } from "./grid-math";

/**
 * تعیین کلید یکتای سلول دارای `tabIndex=0` (Roving TabIndex):
 * اگر مکان‌نما روی یک سلول حرف‌دار معتبر باشد همان سلول انتخاب می‌شود؛
 * در غیر این صورت نخستین سلول حرف‌دار جدول برگردانده می‌شود تا دقیقاً یک سلول قابل Tab باشد.
 */
export function resolveRovingFocusKey(
  puzzle: CrosswordPuzzle,
  cursor: [number, number] | null,
): string | null {
  if (cursor) {
    const [r, c] = cursor;
    const cell = puzzle.grid[r]?.[c];
    if (cell && cell.letter !== "") return cellKey(r, c);
  }
  for (let r = 0; r < puzzle.rows; r++) {
    const row = puzzle.grid[r];
    if (!row) continue;
    for (let c = 0; c < puzzle.cols; c++) {
      if (row[c]?.letter) return cellKey(r, c);
    }
  }
  return null;
}

/** ساخت برچسب دسترس‌پذیر فارسی برای هر سلول جدول متقاطع */
export function buildGridCellAriaLabel(
  r: number,
  c: number,
  num: number | null,
  val: string,
): string {
  const numPart = num !== null ? `، شماره ${faNum(num)}` : "";
  const valPart = val ? `، حرف ${val}` : "، خالی";
  return `ردیف ${faNum(r + 1)} ستون ${faNum(c + 1)}${numPart}${valPart}`;
}
