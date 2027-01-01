import type { VocabEntry } from "@/data/types";
import { createSeededRng, seededPickUnique, seededShuffle, todaySeedKey } from "../crossword/grid-math";

export { createSeededRng, seededPickUnique, seededShuffle, todaySeedKey };

export type Phase = "setup" | "playing" | "done";

/** یک خانه جدول */
export interface Cell {
  row: number;
  col: number;
}

/** وضعیت درگ فعال: سلول شروع + آخرین سلول زیر اشاره‌گر */
export interface DragState {
  from: Cell;
  to: Cell;
}

/** واژه ورودی الگوریتم — base برای جدول، raw برای SRS/نمایش */
export interface PuzzleWord {
  base: string;
  raw: string;
  meaning: string;
}

/** یک واژه جاگرفته در جدول */
export interface Placement {
  base: string;
  raw: string;
  meaning: string;
  cells: [number, number][];
}

export interface Puzzle {
  grid: string[][];
  placements: Placement[];
}

/** شکل رکورد شخصی — کمترین زمان (ثانیه) */
export interface BestRecord {
  time: number;
}

export const GAME_KEY = "word-search";
export const ALL_LESSONS = -1;
export const WORD_COUNT_OPTIONS = [6, 8, 10];
export const SIZE_OPTIONS = [8, 10];
/** جهت‌های مجاز جای‌گذاری (فقط forward): راست · پایین · قطر راست-پایین · قطر دیگر */
export const DIRS: [number, number][] = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];
export const FINISH_DELAY_MS = 650;

/** واژهٔ کتاب → واژهٔ جدول: حذف پرانتزها + حروف بزرگ (مثل «commit (a crime)» → «COMMIT») */
export function baseWordOf(word: string): string {
  return word.replace(/\s*\([^)]*\)\s*/g, " ").trim().toUpperCase();
}

/** استخر معتبر: پایه ۳..۹ حرف لاتینِ خالص (بدون فاصله) + حذف تکراری بر اساس پایه */
export function validWordList(pool: VocabEntry[]): VocabEntry[] {
  const seen = new Set<string>();
  return pool.filter((w) => {
    const base = baseWordOf(w.word);
    if (!/^[A-Z]{3,9}$/.test(base)) return false;
    if (seen.has(base)) return false;
    seen.add(base);
    return true;
  });
}

/** محاسبهٔ پیکان و برچسب فارسی جهت واژه برای لایهٔ اول راهنمای مرحله‌ای */
export function directionArrowOf(cells: [number, number][]): { arrow: string; labelFa: string } {
  if (cells.length < 2) return { arrow: "→", labelFa: "افقی به راست" };
  const dr = Math.sign(cells[1]![0] - cells[0]![0]);
  const dc = Math.sign(cells[1]![1] - cells[0]![1]);
  if (dr === 0 && dc === 1) return { arrow: "→", labelFa: "افقی (چپ به راست)" };
  if (dr === 1 && dc === 0) return { arrow: "↓", labelFa: "عمودی (بالا به پایین)" };
  if (dr === 1 && dc === 1) return { arrow: "↘", labelFa: "مورب (راست-پایین)" };
  if (dr === 1 && dc === -1) return { arrow: "↙", labelFa: "مورب (چپ-پایین)" };
  return { arrow: "↔", labelFa: "خط مستقیم" };
}

/** خانه‌های بین دو خانهٔ هم‌خط (سطر/ستون/قطر) — غیرهم‌خط = null */
export function pathBetween(a: Cell, b: Cell): Cell[] | null {
  const dr = Math.sign(b.row - a.row);
  const dc = Math.sign(b.col - a.col);
  const aligned = a.row === b.row || a.col === b.col || Math.abs(b.row - a.row) === Math.abs(b.col - a.col);
  if (!aligned) return null;
  const cells: Cell[] = [{ row: a.row, col: a.col }];
  let r = a.row;
  let c = a.col;
  while (r !== b.row || c !== b.col) {
    r += dr;
    c += dc;
    cells.push({ row: r, col: c });
  }
  return cells;
}

/** مسیر موقت درگ با snap به نزدیک‌ترین جهت مجاز (۸ جهت) و clamp داخل جدول */
export function dragPathBetween(from: Cell, to: Cell, size: number): Cell[] {
  const dr = to.row - from.row;
  const dc = to.col - from.col;
  if (dr === 0 && dc === 0) return [{ row: from.row, col: from.col }];
  const step = Math.PI / 4;
  const snapIdx = Math.round(Math.atan2(dr, dc) / step);
  const dirR = Math.round(Math.sin(snapIdx * step));
  const dirC = Math.round(Math.cos(snapIdx * step));
  let len = Math.round((dr * dirR + dc * dirC) / (dirR * dirR + dirC * dirC));
  if (len < 1) len = 1;
  const roomR = dirR > 0 ? size - 1 - from.row : dirR < 0 ? from.row : size - 1;
  const roomC = dirC > 0 ? size - 1 - from.col : dirC < 0 ? from.col : size - 1;
  len = Math.min(len, dirR === 0 ? roomC : dirC === 0 ? roomR : Math.min(roomR, roomC));
  const cells: Cell[] = [{ row: from.row, col: from.col }];
  for (let i = 1; i <= len; i++) {
    cells.push({ row: from.row + i * dirR, col: from.col + i * dirC });
  }
  return cells;
}

/** یک دور ساخت جدول — واژه‌های جا نشده حذف می‌شوند */
export function buildOnce(words: PuzzleWord[], size: number, rng: () => number = Math.random): Puzzle {
  const grid: (string | null)[][] = Array.from({ length: size }, () => Array<string | null>(size).fill(null));
  const placements: Placement[] = [];
  const sorted = words
    .filter((w) => w.base.length <= size)
    .sort((a, b) => b.base.length - a.base.length);
  for (const w of sorted) {
    const L = w.base.length;
    for (let t = 0; t < 200; t++) {
      const [dr, dc] = DIRS[Math.floor(rng() * DIRS.length)]!;
      const rMin = dr === -1 ? L - 1 : 0;
      const rMax = dr === 1 ? size - L : size - 1;
      const cMin = dc === -1 ? L - 1 : 0;
      const cMax = dc === 1 ? size - L : size - 1;
      if (rMin > rMax || cMin > cMax) continue;
      const r0 = rMin + Math.floor(rng() * (rMax - rMin + 1));
      const c0 = cMin + Math.floor(rng() * (cMax - cMin + 1));
      let ok = true;
      for (let i = 0; i < L; i++) {
        const cell = grid[r0 + i * dr]![c0 + i * dc];
        if (cell !== null && cell !== w.base[i]) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;
      const cells: [number, number][] = [];
      for (let i = 0; i < L; i++) {
        const r = r0 + i * dr;
        const c = c0 + i * dc;
        grid[r]![c] = w.base[i]!;
        cells.push([r, c]);
      }
      placements.push({ base: w.base, raw: w.raw, meaning: w.meaning, cells });
      break;
    }
  }
  const bag: string[] = [];
  for (const p of placements) {
    for (const ch of p.base) bag.push(ch);
  }
  const finalGrid: string[][] = grid.map((row) =>
    row.map((cell) => {
      if (cell !== null) return cell;
      if (bag.length > 0 && rng() < 0.5) return bag[Math.floor(rng() * bag.length)]!;
      return String.fromCharCode(65 + Math.floor(rng() * 26));
    }),
  );
  return { grid: finalGrid, placements };
}

/** ساخت پازل — تابع خالص؛ اگر کمتر از ۴ واژه جا شد از نو می‌سازد (تا ۱۰ بار) */
export function generatePuzzle(words: PuzzleWord[], size: number, rng: () => number = Math.random): Puzzle {
  let last: Puzzle = { grid: [], placements: [] };
  for (let round = 0; round < 10; round++) {
    const p = buildOnce(words, size, rng);
    last = p;
    if (p.placements.length >= 4) break;
  }
  return last;
}

export function calcWordSearchStars(wrongCount: number): 1 | 2 | 3 {
  return wrongCount === 0 ? 3 : wrongCount <= 2 ? 2 : 1;
}

export function resolveWordSearchLesson(current: number, lessons: readonly (number | { lesson: number })[]): number {
  if (current === ALL_LESSONS) return ALL_LESSONS;
  const nums = lessons.map((l) => (typeof l === "number" ? l : l.lesson));
  return nums.includes(current) ? current : (nums[0] ?? ALL_LESSONS);
}


