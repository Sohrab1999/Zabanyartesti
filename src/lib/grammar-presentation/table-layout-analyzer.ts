export type TableCellDirection = "ltr" | "rtl";

export interface TablePairItem {
  primary: string;
  secondary: string;
  primaryDir: TableCellDirection;
  secondaryDir: TableCellDirection;
}

export type AnalyzedGrammarTable =
  | {
      layout: "paired-grid";
      pairHeaders: [string, string];
      pairs: TablePairItem[];
    }
  | {
      layout: "compact-two-col";
      headers: [string, string];
      rows: [string, string][];
      colDirections: [TableCellDirection, TableCellDirection];
    }
  | {
      layout: "standard";
      headers: string[];
      rows: string[][];
      colDirections: TableCellDirection[];
    };

const PERSIAN_RE = /[\u0600-\u06FF]/;
const LATIN_RE = /[A-Za-z]/;

export function detectCellDirection(cell: string): TableCellDirection {
  const hasLatin = LATIN_RE.test(cell);
  const hasFa = PERSIAN_RE.test(cell);
  if (hasLatin && !hasFa) return "ltr";
  return "rtl";
}

function normHeader(h: string): string {
  return h.trim().replace(/\s+/g, " ");
}

function inferColumnDirections(colCount: number, rows: readonly (readonly string[])[]): TableCellDirection[] {
  const dirs: TableCellDirection[] = [];
  for (let c = 0; c < colCount; c += 1) {
    let ltrVotes = 0;
    let total = 0;
    for (const row of rows) {
      const cell = (row[c] ?? "").trim();
      if (!cell) continue;
      total += 1;
      if (detectCellDirection(cell) === "ltr") ltrVotes += 1;
    }
    dirs.push(total > 0 && ltrVotes / total >= 0.6 ? "ltr" : "rtl");
  }
  return dirs;
}

/**
 * تحلیل ساختار جداول درسنامه‌های گرامر برای انتخاب چیدمان شناختی مناسب:
 * ۱. جداول ۴ستونهٔ جفتیِ تکرارشونده (`[عبارت، معنی، عبارت، معنی]`) ← شبکهٔ کارت‌های جفتی (`paired-grid`)
 * ۲. جداول ۲ستونهٔ کوتاه (`[معرف، مثال]` یا `[صفت شمارش، معنی]`) ← جدول ۲ستونهٔ مجاور (`compact-two-col`)
 * ۳. جداول عمومی (۳+ ستون غیرتکراری) ← جدول استاندارد با جهت ستونی مشخص (`standard`)
 */
export function analyzeGrammarTable(
  headers: readonly string[],
  rows: readonly (readonly string[])[],
): AnalyzedGrammarTable {
  const cleanHeaders = headers.map((h) => h.trim());
  const colCount = cleanHeaders.length;

  if (
    colCount === 4 &&
    normHeader(cleanHeaders[0]!) === normHeader(cleanHeaders[2]!) &&
    normHeader(cleanHeaders[1]!) === normHeader(cleanHeaders[3]!)
  ) {
    const pairs: TablePairItem[] = [];
    for (const row of rows) {
      const leftPrimary = (row[0] ?? "").trim();
      const leftSecondary = (row[1] ?? "").trim();
      if (leftPrimary || leftSecondary) {
        pairs.push({
          primary: leftPrimary,
          secondary: leftSecondary,
          primaryDir: detectCellDirection(leftPrimary),
          secondaryDir: detectCellDirection(leftSecondary),
        });
      }
      const rightPrimary = (row[2] ?? "").trim();
      const rightSecondary = (row[3] ?? "").trim();
      if (rightPrimary || rightSecondary) {
        pairs.push({
          primary: rightPrimary,
          secondary: rightSecondary,
          primaryDir: detectCellDirection(rightPrimary),
          secondaryDir: detectCellDirection(rightSecondary),
        });
      }
    }
    return {
      layout: "paired-grid",
      pairHeaders: [cleanHeaders[0]!, cleanHeaders[1]!],
      pairs,
    };
  }

  const colDirections = inferColumnDirections(colCount, rows);

  if (colCount === 2) {
    const twoRows: [string, string][] = rows.map((r) => [(r[0] ?? "").trim(), (r[1] ?? "").trim()]);
    return {
      layout: "compact-two-col",
      headers: [cleanHeaders[0]!, cleanHeaders[1]!],
      rows: twoRows,
      colDirections: [colDirections[0] ?? "rtl", colDirections[1] ?? "rtl"],
    };
  }

  return {
    layout: "standard",
    headers: cleanHeaders,
    rows: rows.map((r) => r.map((c) => c.trim())),
    colDirections,
  };
}
