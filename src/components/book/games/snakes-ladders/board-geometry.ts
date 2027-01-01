/**
 * محاسبهٔ خالص هندسهٔ شبکه، مسیرهای منحنی Bezier مارها، ریل‌های پله و اعتبارسنجی گراف بورد.
 * مستقل از React/DOM و قابل تست مستقیم با `node:test`.
 */

import type {
  BoardDefinition,
  BoardGeometry,
  BoardValidationResult,
  LadderGeom,
  SnakePathGeom,
} from "./types";

/**
 * موقعیت شبکهٔ هر خانه (۱ تا ۱۰۰) — شماره‌گذاری مارپیچی کلاسیک (Boustrophedon):
 * ردیف پایین (b = 0) از چپ بالا می‌رود، ردیف‌های فرد از راست (زیگزاگ).
 * چیدمان RTL است، پس ستون شبکه = ۱۰ − فاصله از چپ؛
 * خانهٔ ۱ → col 10 / row 10 (پایین-چپ) و خانهٔ ۱۰۰ → col 10 / row 1 (بالا-چپ).
 */
export const CELL_POS: ReadonlyArray<{ col: number; row: number }> = Array.from(
  { length: 100 },
  (_, i) => {
    const n = i + 1;
    const b = Math.floor((n - 1) / 10);
    const fromLeft = b % 2 === 0 ? (n - 1) % 10 : 9 - ((n - 1) % 10);
    return { col: 10 - fromLeft, row: 9 - b + 1 };
  },
);

/** مرکز هر خانه در مختصات SVG تخته (viewBox 0..1000) */
export function cellCenter(n: number): { x: number; y: number } {
  const safeN = Math.max(1, Math.min(100, n));
  const cpos = CELL_POS[safeN - 1]!;
  return { x: (10.5 - cpos.col) * 100, y: (cpos.row - 0.5) * 100 };
}

/** مسیر منحنی S-شکل مار از سر (`head`) تا دم (`tail`) */
export function snakePath(head: number, tail: number): string {
  const a = cellCenter(head);
  const b = cellCenter(tail);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const px = -dy / len;
  const py = dx / len;
  const w = Math.min(70, len * 0.22);
  const mx = (a.x + b.x) / 2;
  const my = (a.y + dy * 0.5);
  return `M ${a.x} ${a.y} C ${(mx + px * w).toFixed(1)} ${(my + py * w).toFixed(1)}, ${(mx - px * w).toFixed(1)} ${(my - py * w).toFixed(1)}, ${b.x} ${b.y}`;
}

/** هندسهٔ پله: دو ریل موازی + پله‌های عرضی (`rungs`) */
export function ladderGeom(
  base: number,
  top: number,
): { railA: string; railB: string; rungs: string[] } {
  const a = cellCenter(base);
  const b = cellCenter(top);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const px = (-dy / len) * 13;
  const py = (dx / len) * 13;
  const rail = (s: number): string =>
    `M ${(a.x + px * s).toFixed(1)} ${(a.y + py * s).toFixed(1)} L ${(b.x + px * s).toFixed(1)} ${(b.y + py * s).toFixed(1)}`;
  const n = Math.max(2, Math.round(len / 42));
  const rungs: string[] = [];
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const cx = a.x + dx * t;
    const cy = a.y + dy * t;
    rungs.push(
      `M ${(cx + px).toFixed(1)} ${(cy + py).toFixed(1)} L ${(cx - px).toFixed(1)} ${(cy - py).toFixed(1)}`,
    );
  }
  return { railA: rail(1), railB: rail(-1), rungs };
}

/** ساخت پویا و خالص هندسهٔ SVG برای هر بورد دلخواه */
export function buildBoardGeometry(
  board: Pick<BoardDefinition, "snakes" | "ladders">,
): BoardGeometry {
  const snakes: SnakePathGeom[] = Object.entries(board.snakes).map(([headStr, tail]) => {
    const head = Number(headStr);
    return {
      head,
      tail,
      d: snakePath(head, tail),
      hc: cellCenter(head),
    };
  });

  const ladders: LadderGeom[] = Object.entries(board.ladders).map(([baseStr, top]) => {
    const base = Number(baseStr);
    return {
      base,
      top,
      ...ladderGeom(base, top),
    };
  });

  return { snakes, ladders };
}

/**
 * اعتبارسنجی کامل گراف یک بورد (طبق اصل Critical Path Verification در اسکیل `level-design`):
 * ۱) بررسی صحت بازهٔ خانه‌ها (۲..۹۹) و جهت مار (`head > tail`) و پله (`base < top`)
 * ۲) بررسی عدم تداخل سر/دم مارها، پایه/بالای پله‌ها و خانه‌های ویژه
 * ۳) پیمایش BFS از خانهٔ ۰ با تاس ۱..۶ برای تضمین دسترس‌پذیری خانهٔ ۱۰۰ (نبود Soft-lock)
 */
export function validateBoardGraph(board: BoardDefinition): BoardValidationResult {
  const errors: string[] = [];
  const occupied = new Map<number, string>();

  const claim = (cell: number, role: string) => {
    if (!Number.isInteger(cell) || cell <= 1 || cell >= 100) {
      errors.push(`خانهٔ نامعتبر ${cell} برای ${role} (باید بین ۲ تا ۹۹ باشد)`);
      return;
    }
    const prev = occupied.get(cell);
    if (prev) {
      errors.push(`تداخل در خانهٔ ${cell} بین ${prev} و ${role}`);
    } else {
      occupied.set(cell, role);
    }
  };

  for (const [hStr, tail] of Object.entries(board.snakes)) {
    const head = Number(hStr);
    if (tail >= head) errors.push(`مار نامعتبر ${head}→${tail}: دم باید پایین‌تر از سر باشد`);
    claim(head, `سرِ مار (${head}→${tail})`);
    claim(tail, `دمِ مار (${head}→${tail})`);
  }

  for (const [bStr, top] of Object.entries(board.ladders)) {
    const base = Number(bStr);
    if (top <= base) errors.push(`پلهٔ نامعتبر ${base}→${top}: بالا باید بزرگتر از پایه باشد`);
    claim(base, `پایهٔ پله (${base}→${top})`);
    claim(top, `بالای پله (${base}→${top})`);
  }

  for (const [cellStr, kind] of Object.entries(board.specials)) {
    claim(Number(cellStr), `خانهٔ ویژه (${kind})`);
  }

  // پیمایش BFS برای بررسی دسترس‌پذیری خانهٔ ۱۰۰
  const visited = new Set<number>([0]);
  const queue: number[] = [0];
  let reachable100 = false;

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur >= 100) {
      reachable100 = true;
      break;
    }
    for (let dice = 1; dice <= 6; dice++) {
      let next = Math.min(100, cur + dice);
      if (board.snakes[next] !== undefined) next = board.snakes[next]!;
      else if (board.ladders[next] !== undefined) next = board.ladders[next]!;
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }

  if (!reachable100) {
    errors.push("خانهٔ ۱۰۰ از نقطهٔ شروع قابل دسترسی نیست (Soft-lock)");
  }

  return {
    valid: errors.length === 0 && reachable100,
    reachable100,
    errors,
  };
}
