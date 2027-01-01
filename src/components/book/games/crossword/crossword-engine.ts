// ─── موتور خالص دامنهٔ جدول متقاطع — فاقد هرگونه ایمپورت React یا DOM (ARCH-003) ───

import { cellKey, cellsOf, type CrosswordPuzzle, type Direction, type Placement } from "./grid-math";

export interface BackspaceStepResult { nextInputs: Record<string, string> | null; nextCursor: [number, number] | null; }
export interface WordErrorResult { badCells: string[]; chosenPattern: string; }
export interface HintTargetResult { cell: [number, number]; key: string; letter: string; }
export interface CellSelectionResult { nextCursor: [number, number]; nextDir: Direction; }
type InputsMap = Readonly<Record<string, string>>;

/** یافتن واژهٔ فعال زیر مکان‌نما با اولویت جهت جاری */
export function resolveCurrentWord(puzzle: CrosswordPuzzle | null, cursor: [number, number] | null, dir: Direction): Placement | null {
  if (!puzzle || !cursor) return null;
  const [r, c] = cursor;
  const cov = puzzle.placements.filter((p) => cellsOf(p).some(([pr, pc]) => pr === r && pc === c));
  return cov.find((p) => p.dir === dir) ?? cov[0] ?? null;
}

/** مجموعهٔ کلید خانه‌های واژهٔ فعال */
export function computeActiveWordCells(currentWord: Placement | null): Set<string> {
  const s = new Set<string>();
  if (currentWord) for (const [r, c] of cellsOf(currentWord)) s.add(cellKey(r, c));
  return s;
}

/** مجموعهٔ کلید خانه‌های قفل‌شدهٔ واژگان حل‌شده */
export function computeLockedCells(puzzle: CrosswordPuzzle | null, solved: ReadonlySet<number>): Set<string> {
  const s = new Set<string>();
  if (!puzzle) return s;
  for (const p of puzzle.placements) if (solved.has(p.id)) for (const [r, c] of cellsOf(p)) s.add(cellKey(r, c));
  return s;
}

/** یافتن واژگان تازه حل‌شده بر اساس ورودی‌های جدید */
export function findNewlySolved(puzzle: CrosswordPuzzle | null, solved: ReadonlySet<number>, nextInputs: InputsMap): Placement[] {
  if (!puzzle) return [];
  return puzzle.placements.filter(
    (p) => !solved.has(p.id) && cellsOf(p).every(([r, c], i) => nextInputs[cellKey(r, c)] === p.word[i]),
  );
}

/** محاسبهٔ نقشهٔ تأخیر موج نورانی (Cascade Glow) برای واژگان تازه حل‌شده */
export function computeCascadeCells(newlySolved: readonly Placement[], stepMs = 55): Map<string, number> {
  const cascade = new Map<string, number>();
  for (const p of newlySolved) cellsOf(p).forEach(([r, c], idx) => cascade.set(cellKey(r, c), idx * stepMs));
  return cascade;
}

/** محاسبهٔ مکان‌نمای بعدی پس از تایپ در واژهٔ فعال (اولین خانهٔ خالیِ پیش‌رو یا خانهٔ بعدی) */
export function computeNextCursor(currentWord: Placement | null, fromR: number, fromC: number, nextInputs: InputsMap): [number, number] | null {
  if (!currentWord) return null;
  const cells = cellsOf(currentWord);
  const idx = cells.findIndex(([r, c]) => r === fromR && c === fromC);
  if (idx < 0) return null;
  for (let i = idx + 1; i < cells.length; i++) if (!nextInputs[cellKey(cells[i]![0], cells[i]![1])]) return cells[i]!;
  return idx + 1 < cells.length ? cells[idx + 1]! : null;
}

/** محاسبهٔ اثر خالص کلید Backspace روی حروف و مکان‌نما */
export function computeBackspaceStep(
  puzzle: CrosswordPuzzle | null,
  cursor: [number, number] | null,
  currentWord: Placement | null,
  inputs: InputsMap,
  lockedCells: ReadonlySet<string>,
): BackspaceStepResult {
  if (!puzzle || !cursor) return { nextInputs: null, nextCursor: null };
  const [r, c] = cursor, k = cellKey(r, c);
  if (inputs[k] && !lockedCells.has(k)) {
    const next = { ...inputs }; delete next[k];
    return { nextInputs: next, nextCursor: null };
  }
  if (!currentWord) return { nextInputs: null, nextCursor: null };
  const cells = cellsOf(currentWord), idx = cells.findIndex(([cr, cc]) => cr === r && cc === c);
  if (idx <= 0) return { nextInputs: null, nextCursor: null };
  const prev = cells[idx - 1]!, pk = cellKey(prev[0], prev[1]);
  if (!lockedCells.has(pk) && inputs[pk]) {
    const next = { ...inputs }; delete next[pk];
    return { nextInputs: next, nextCursor: prev };
  }
  return { nextInputs: null, nextCursor: prev };
}

/** بررسی خطاهای املایی واژهٔ فعال و ساخت الگوی پاسخ برای مربی راهنما */
export function evaluateWordErrors(puzzle: CrosswordPuzzle | null, currentWord: Placement | null, inputs: InputsMap): WordErrorResult {
  if (!puzzle || !currentWord) return { badCells: [], chosenPattern: "" };
  const badCells: string[] = [], chosen: string[] = [];
  for (const [r, c] of cellsOf(currentWord)) {
    const k = cellKey(r, c), val = inputs[k];
    chosen.push(val ?? "_");
    if (val && val !== puzzle.grid[r]![c]!.letter) badCells.push(k);
  }
  return { badCells, chosenPattern: chosen.join("") };
}

/** انتخاب خانهٔ هدف برای راهنمای «کشف یک حرف» */
export function pickHintTarget(
  puzzle: CrosswordPuzzle | null,
  cursor: [number, number] | null,
  currentWord: Placement | null,
  inputs: InputsMap,
): HintTargetResult | null {
  if (!puzzle || !cursor) return null;
  const [cr, cc] = cursor;
  const target: [number, number] | null = inputs[cellKey(cr, cc)] !== puzzle.grid[cr]![cc]!.letter
    ? [cr, cc]
    : currentWord ? cellsOf(currentWord).find(([r, c]) => inputs[cellKey(r, c)] !== puzzle.grid[r]![c]!.letter) ?? null : null;
  if (!target) return null;
  return { cell: target, key: cellKey(target[0], target[1]), letter: puzzle.grid[target[0]]![target[1]]!.letter };
}

/** تغییر جهت روی مکان‌نما فقط اگر واژه‌ای در جهت مقابل از این خانه عبور کند */
export function toggleDirectionAtCursor(puzzle: CrosswordPuzzle | null, cursor: [number, number] | null, dir: Direction): Direction | null {
  if (!puzzle || !cursor) return null;
  const [r, c] = cursor, nextDir: Direction = dir === "across" ? "down" : "across";
  return puzzle.placements.some((p) => p.dir === nextDir && cellsOf(p).some(([pr, pc]) => pr === r && pc === c)) ? nextDir : null;
}

/** محاسبهٔ مکان‌نما و جهت جدید هنگام کلیک/لمس روی یک خانه */
export function resolveCellSelection(
  puzzle: CrosswordPuzzle | null, cursor: [number, number] | null, dir: Direction, r: number, c: number,
): CellSelectionResult | null {
  if (!puzzle || !puzzle.grid[r]?.[c]?.letter) return null;
  if (cursor && cursor[0] === r && cursor[1] === c) {
    const toggled = toggleDirectionAtCursor(puzzle, cursor, dir);
    return toggled ? { nextCursor: cursor, nextDir: toggled } : null;
  }
  const cov = puzzle.placements.filter((p) => cellsOf(p).some(([pr, pc]) => pr === r && pc === c));
  return { nextCursor: [r, c], nextDir: cov.length > 0 && !cov.some((p) => p.dir === dir) ? cov[0]!.dir : dir };
}
