import { faNum } from "@/lib/class-store";

export interface GlossaryEntry {
  en: string;
  fa?: string;
}

export interface GlossaryCategory {
  id: string;
  indexLabel: string;
  shortLabel: string;
  title: string;
  entries: GlossaryEntry[];
}

const LEADING_INDEX_RE = /^([۰-۹0-9]+)\s*[)ـ.\-:]\s*/;
const BILINGUAL_ENTRY_RE = /^([A-Za-z][A-Za-z0-9\s'’.\-/]*?)(?:\s+([\u0600-\u06FF].*))?$/;
const COMMA_SPLIT_RE = /[،,]/;

function splitRawEntries(cell: string): string[] {
  return cell
    .split(COMMA_SPLIT_RE)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function parseGlossaryEntry(raw: string): GlossaryEntry | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;
  const match = cleaned.match(BILINGUAL_ENTRY_RE);
  if (!match) return null;
  const en = match[1].trim();
  const fa = match[2]?.trim();
  return fa ? { en, fa } : { en };
}

export function deriveShortCategoryLabel(fullTitle: string): string {
  const clean = fullTitle.trim();
  if (clean.length <= 24) return clean;

  if (clean.includes("چند ماده")) return "مواد ترکیبی";
  if (clean.includes("یک مجموعه")) return "اسامی مجموعه‌ای";
  if (clean.includes("رشته‌های تحصیلی")) return "رشته‌های تحصیلی";

  const beforeRelative = clean.split(/\s+که\s+/)[0]?.trim() ?? clean;
  if (beforeRelative.length >= 6 && beforeRelative.length <= 24) {
    return beforeRelative;
  }

  if (clean.includes("،")) {
    const parts = clean.split("،").map((p) => p.trim()).filter(Boolean);
    const first = parts[0] ?? "";
    const lastPart = parts[parts.length - 1] ?? "";
    const afterAnd = lastPart.includes(" و ") ? lastPart.split(" و ").pop()?.trim() : lastPart;
    if (first && afterAnd && first !== afterAnd) {
      const pair = `${first} و ${afterAnd}`;
      if (pair.length <= 24) return pair;
    }
  }

  return `${clean.slice(0, 21).trim()}…`;
}

/**
 * تشخیص خودکار جدول‌های دو‌ستونهٔ فهرستیِ پرتراکم (مثل ۹ دسته اسامی غیرقابل‌شمارش
 * یا ۴ دسته افعال حالتی) و تبدیل بدون اتلاف داده به ساختار دسته‌بندی‌شده.
 */
export function parseCategoryGlossaryTable(
  headers?: readonly string[],
  rows?: readonly (readonly string[])[],
): GlossaryCategory[] | null {
  if (!headers || !rows || headers.length !== 2 || rows.length < 4) {
    return null;
  }

  let qualifyingRows = 0;
  const parsed: GlossaryCategory[] = [];

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    if (!row || row.length !== 2) return null;

    const rawCategory = row[0].trim();
    const rawTokens = splitRawEntries(row[1]);
    if (rawTokens.length === 0) return null;

    const entries: GlossaryEntry[] = [];
    for (const token of rawTokens) {
      const entry = parseGlossaryEntry(token);
      if (!entry) return null;
      entries.push(entry);
    }

    if (entries.length >= 5) {
      qualifyingRows += 1;
    }

    const indexMatch = rawCategory.match(LEADING_INDEX_RE);
    const indexLabel = indexMatch ? faNum(indexMatch[1]) : faNum(i + 1);
    const title = indexMatch ? rawCategory.slice(indexMatch[0].length).trim() : rawCategory;

    parsed.push({
      id: `cat-${i + 1}`,
      indexLabel,
      shortLabel: deriveShortCategoryLabel(title),
      title,
      entries,
    });
  }

  if (qualifyingRows < Math.ceil(rows.length * 0.75)) {
    return null;
  }

  return parsed;
}
