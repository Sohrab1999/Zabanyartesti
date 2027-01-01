// ─── الگوریتم تولید جدول کلمات متقاطع با شاخص حروف O(1) و برش زودهنگام (PERF-003) ───

import {
  canPlace, cellKey, cellsOf, createSeededRng, draftCellKey, parseDraftCellKey, parseKey,
  seededPickUnique, seededShuffle, todaySeedKey,
  type Candidate, type Cell, type CrosswordPuzzle, type Direction, type Placement,
} from "./grid-math";

export {
  canPlace, cellKey, cellsOf, createSeededRng, draftCellKey, parseDraftCellKey, parseKey,
  seededPickUnique, seededShuffle, todaySeedKey,
  type Candidate, type Cell, type CrosswordPuzzle, type Direction, type Placement,
};

interface RawPlaced { dir: Direction; row: number; col: number; word: string; raw: string; meaning: string; }
export interface PlacementPos { row: number; col: number; tryDir: Direction; }
export interface GenerateOptions { targetCount: number; maxSize?: number; attempts?: number; seed?: string | number; }

function indexWordLetters(
  letterIndex: Map<string, PlacementPos[]>,
  word: string, row: number, col: number, dir: Direction,
): void {
  const tryDir: Direction = dir === "across" ? "down" : "across";
  const dr = dir === "down" ? 1 : 0;
  const dc = dir === "across" ? 1 : 0;
  for (let j = 0; j < word.length; j++) {
    const ch = word[j]!;
    const bucket = letterIndex.get(ch);
    const pos: PlacementPos = { row: row + dr * j, col: col + dc * j, tryDir };
    if (bucket) bucket.push(pos);
    else letterIndex.set(ch, [pos]);
  }
}

/** فیلتر واژه‌های جاگیر در بوم که دست‌کم یک حرف مشترک با واژهٔ دیگری در استخر دارند */
function filterConnectableCandidates(pool: Candidate[], maxSize: number): Candidate[] {
  const unique: Candidate[] = [];
  const seen = new Set<string>();
  const letterFreq = new Map<string, number>();
  for (const c of pool) {
    if (c.word.length === 0 || c.word.length > maxSize || seen.has(c.word)) continue;
    seen.add(c.word);
    unique.push(c);
    for (const ch of new Set(c.word)) letterFreq.set(ch, (letterFreq.get(ch) ?? 0) + 1);
  }
  return unique.filter((c) => {
    for (let i = 0; i < c.word.length; i++) if ((letterFreq.get(c.word[i]!) ?? 0) >= 2) return true;
    return false;
  });
}

function attemptBuild(pool: Candidate[], targetCount: number, maxSize: number, rng: () => number): CrosswordPuzzle | null {
  const minRequired = Math.min(4, targetCount);
  if (pool.length < minRequired) return null;

  const grid: (string | null)[][] = Array.from({ length: maxSize }, () => Array<string | null>(maxSize).fill(null));
  const placed: RawPlaced[] = [];
  const letterIndex = new Map<string, PlacementPos[]>();
  const candidates = seededShuffle(pool, rng).sort((a, b) => b.word.length - a.word.length + (rng() - 0.5) * 1.5);
  const first = candidates[0]!;
  const startRow = Math.floor(maxSize / 2);
  const startCol = Math.max(0, Math.floor((maxSize - first.word.length) / 2));
  if (startCol + first.word.length > maxSize) return null;

  for (let i = 0; i < first.word.length; i++) grid[startRow]![startCol + i] = first.word[i]!;
  placed.push({ ...first, dir: "across", row: startRow, col: startCol });
  indexWordLetters(letterIndex, first.word, startRow, startCol, "across");

  let minR = startRow, maxR = startRow, minC = startCol, maxC = startCol + first.word.length - 1;
  const seenMoves = new Set<number>();

  for (let idx = 1; idx < candidates.length; idx++) {
    if (placed.length >= targetCount) break;
    if (placed.length + (candidates.length - idx) < minRequired) return null;

    const cand = candidates[idx]!;
    const len = cand.word.length;
    seenMoves.clear();
    let bestMove: { row: number; col: number; dir: Direction; score: number } | null = null;

    for (let i = 0; i < len; i++) {
      const matches = letterIndex.get(cand.word[i]!);
      if (!matches) continue;
      for (let m = 0; m < matches.length; m++) {
        const pos = matches[m]!;
        const row = pos.tryDir === "down" ? pos.row - i : pos.row;
        const col = pos.tryDir === "across" ? pos.col - i : pos.col;
        if (row < 0 || col < 0) continue;
        if (pos.tryDir === "across" ? col + len > maxSize : row + len > maxSize) continue;

        const moveKey = (row * maxSize + col) * 2 + (pos.tryDir === "across" ? 0 : 1);
        if (seenMoves.has(moveKey)) continue;
        seenMoves.add(moveKey);

        const check = canPlace(grid, maxSize, cand.word, row, col, pos.tryDir);
        if (!check.ok || check.intersections === 0) continue;

        const midR = row + (pos.tryDir === "down" ? len / 2 : 0);
        const midC = col + (pos.tryDir === "across" ? len / 2 : 0);
        const distFromCenter = Math.abs(midR - maxSize / 2) + Math.abs(midC - maxSize / 2);
        const score = check.intersections * 10 - distFromCenter + rng();
        if (!bestMove || score > bestMove.score) bestMove = { row, col, dir: pos.tryDir, score };
      }
    }

    if (bestMove) {
      const dr = bestMove.dir === "down" ? 1 : 0;
      const dc = bestMove.dir === "across" ? 1 : 0;
      for (let i = 0; i < len; i++) grid[bestMove.row + dr * i]![bestMove.col + dc * i] = cand.word[i]!;
      placed.push({ ...cand, dir: bestMove.dir, row: bestMove.row, col: bestMove.col });
      indexWordLetters(letterIndex, cand.word, bestMove.row, bestMove.col, bestMove.dir);
      const endR = bestMove.row + dr * (len - 1);
      const endC = bestMove.col + dc * (len - 1);
      if (bestMove.row < minR) minR = bestMove.row;
      if (endR > maxR) maxR = endR;
      if (bestMove.col < minC) minC = bestMove.col;
      if (endC > maxC) maxC = endC;
    }
  }

  if (placed.length < minRequired) return null;
  const rows = maxR - minR + 1, cols = maxC - minC + 1;
  const finalGrid: Cell[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({ letter: grid[minR + r]![minC + c] ?? "", num: null })),
  );
  const shifted = placed
    .map((p) => ({ ...p, row: p.row - minR, col: p.col - minC }))
    .sort((a, b) => a.row - b.row || a.col - b.col || (a.dir === "across" ? -1 : 1));
  const startNumMap = new Map<string, number>();
  let nextNum = 1;
  const placements: Placement[] = shifted.map((p, idx) => {
    const k = cellKey(p.row, p.col);
    let num = startNumMap.get(k);
    if (!num) { num = nextNum++; startNumMap.set(k, num); finalGrid[p.row]![p.col]!.num = num; }
    return { id: idx, num, dir: p.dir, row: p.row, col: p.col, word: p.word, raw: p.raw, meaning: p.meaning };
  });
  return { rows, cols, grid: finalGrid, placements };
}

/** اجرای چند تلاش و برگرداندن متراکم‌ترین جدول با بیشترین واژهٔ جای‌گذاری‌شده */
export function generateCrossword(pool: Candidate[], opts: GenerateOptions): CrosswordPuzzle | null {
  const maxSize = opts.maxSize ?? 13;
  const attempts = opts.attempts ?? 25;
  const connectable = filterConnectableCandidates(pool, maxSize);
  if (connectable.length < Math.min(4, opts.targetCount)) return null;

  const rng = createSeededRng(opts.seed);
  let best: CrosswordPuzzle | null = null;
  let bestScore = -Infinity;

  for (let a = 0; a < attempts; a++) {
    const p = attemptBuild(connectable, opts.targetCount, maxSize, rng);
    if (!p) continue;
    const score = p.placements.length * 100 - (p.rows + p.cols);
    if (score > bestScore) {
      bestScore = score;
      best = p;
      if (p.placements.length >= opts.targetCount) break;
    }
  }
  return best;
}
