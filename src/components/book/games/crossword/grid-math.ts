// ─── توابع هندسی جدول متقاطع + مولد اعداد شبه‌تصادفی مبتنی بر بذر (Seeded PRNG) ───

export type Direction = "across" | "down";

export interface Cell {
  letter: string;
  num: number | null;
}

export interface Placement {
  id: number;
  num: number;
  dir: Direction;
  row: number;
  col: number;
  word: string;
  raw: string;
  meaning: string;
}

export interface CrosswordPuzzle {
  rows: number;
  cols: number;
  grid: Cell[][];
  placements: Placement[];
}

export interface Candidate {
  word: string;
  raw: string;
  meaning: string;
}

export const cellKey = (r: number, c: number) => `${r}:${c}`;
export const parseKey = (k: string): [number, number] => {
  const [r, c] = k.split(":").map(Number);
  return [r, c];
};
export const draftCellKey = (r: number, c: number) => `${r},${c}`;
export function parseDraftCellKey(k: string): [number, number] | null {
  if (!/^\d+,\d+$/.test(k)) return null;
  const sep = k.indexOf(",");
  const r = Number(k.slice(0, sep));
  const c = Number(k.slice(sep + 1));
  if (!Number.isInteger(r) || !Number.isInteger(c) || r < 0 || c < 0) return null;
  return [r, c];
}

/** همهٔ خانه‌های یک واژه به ترتیب */
export function cellsOf(p: Placement): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < p.word.length; i++) {
    out.push([p.dir === "down" ? p.row + i : p.row, p.dir === "across" ? p.col + i : p.col]);
  }
  return out;
}

/** بررسی امکان قرار دادن واژه در (row, col, dir) روی بوم فعلی */
export function canPlace(
  grid: (string | null)[][], maxSize: number, word: string, row: number, col: number, dir: Direction,
): { ok: boolean; intersections: number } {
  const len = word.length, dr = dir === "down" ? 1 : 0, dc = dir === "across" ? 1 : 0;
  if (row < 0 || col < 0 || row + dr * (len - 1) >= maxSize || col + dc * (len - 1) >= maxSize) {
    return { ok: false, intersections: 0 };
  }
  const bR = row - dr, bC = col - dc;
  if (bR >= 0 && bC >= 0 && grid[bR][bC] !== null) return { ok: false, intersections: 0 };
  const aR = row + dr * len, aC = col + dc * len;
  if (aR < maxSize && aC < maxSize && grid[aR][aC] !== null) return { ok: false, intersections: 0 };

  let intersections = 0;
  for (let i = 0; i < len; i++) {
    const r = row + dr * i, c = col + dc * i, cur = grid[r][c];
    if (cur !== null) {
      if (cur !== word[i]) return { ok: false, intersections: 0 };
      intersections++;
    } else {
      const pr = dc, pc = dr;
      if (r - pr >= 0 && c - pc >= 0 && grid[r - pr][c - pc] !== null) return { ok: false, intersections: 0 };
      if (r + pr < maxSize && c + pc < maxSize && grid[r + pr][c + pc] !== null) return { ok: false, intersections: 0 };
    }
  }
  return { ok: true, intersections };
}

/** تبدیل رشته یا عدد بذر به عدد ۳۲ بیتی بدون علامت (FNV-1a) */
export function hashSeedString(seed: string | number): number {
  const str = String(seed);
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0 || 1;
}

/** مولد اعداد شبه‌تصادفی قطعی (Mulberry32) برای چالش روزانه؛ بدون بذر = Math.random */
export function createSeededRng(seed?: string | number): () => number {
  if (seed === undefined || seed === "") return Math.random;
  let state = hashSeedString(seed);
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** کلید بذر روزانه بر اساس تاریخ محلی `YYYY-MM-DD` */
export function todaySeedKey(scopePrefix = "daily"): string {
  const d = new Date();
  return `${scopePrefix}:${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** بر زدن آرایه با تابع RNG دلخواه (قطعی یا تصادفی) */
export function seededShuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** انتخاب یکتای قطعی بر اساس بذر */
export function seededPickUnique<T>(pool: readonly T[], count: number, keyOf: (item: T) => string, rng: () => number): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of seededShuffle(pool, rng)) {
    const k = keyOf(item);
    if (!seen.has(k)) { seen.add(k); out.push(item); if (out.length >= count) break; }
  }
  return out;
}
