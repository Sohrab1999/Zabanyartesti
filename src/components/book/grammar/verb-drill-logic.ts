import type { IrregularVerb } from "@/data/types";
import { classifyIrregularVerbPattern } from "./grammar-prefs";
import type { VerbPatternFilter, VerbPatternId } from "./grammar-state-model";

export interface IrregularVerbWithPattern extends IrregularVerb {
  pattern: VerbPatternId;
}

export interface VerbDrillQueueOptions {
  patternFilter?: VerbPatternFilter;
  weakVerbs?: readonly string[];
  masteredVerbs?: readonly string[];
  weakOnly?: boolean;
  size?: number;
}

function normalizeToken(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, " ");
}

/**
 * تطبیق هوشمند ورودی کاربر با شکل استاندارد فعل بی‌قاعده:
 * پشتیبانی از فرم‌های چندگانه با `/` (مثلاً `was / were` یا `got / gotten`)؛
 * کاربر هم می‌تواند یکی از فرم‌های مجاز را بنویسد (`was` یا `were`) و هم هر دو را با اسلش (`was/were`).
 */
export function matchVerbFormInput(input: string, expected: string): boolean {
  const cleanInput = normalizeToken(input);
  if (!cleanInput) return false;

  const cleanExpected = normalizeToken(expected);
  if (cleanInput === cleanExpected) return true;

  const compactExpected = cleanExpected.replace(/\s*\/\s*/g, "/");
  const compactInput = cleanInput.replace(/\s*\/\s*/g, "/");
  if (compactInput === compactExpected) return true;

  const alternatives = cleanExpected
    .split("/")
    .map((part) => part.trim())
    .filter(Boolean);
  return alternatives.some((alt) => cleanInput === alt);
}

/**
 * ساخت صف تمرین فعال افعال بی‌قاعده با اولویت‌بندی آموزشی:
 * ۱) افعال سخت/اشتباه‌شده (`weakVerbs`)، ۲) افعال تمرین‌نشده، ۳) افعال مسلط‌شده (`masteredVerbs`).
 */
export function buildVerbDrillQueue(
  verbs: readonly IrregularVerb[],
  options: VerbDrillQueueOptions = {},
): IrregularVerbWithPattern[] {
  const {
    patternFilter = "all",
    weakVerbs = [],
    masteredVerbs = [],
    weakOnly = false,
    size = 5,
  } = options;

  const weakSet = new Set(weakVerbs.map((v) => v.trim().toLowerCase()));
  const masteredSet = new Set(masteredVerbs.map((v) => v.trim().toLowerCase()));

  const withPattern: IrregularVerbWithPattern[] = verbs.map((v) => ({
    ...v,
    pattern: classifyIrregularVerbPattern(v),
  }));

  const scoped = withPattern.filter((v) => {
    if (patternFilter !== "all" && v.pattern !== patternFilter) return false;
    if (weakOnly && !weakSet.has(v.base.trim().toLowerCase())) return false;
    return true;
  });

  const bucketWeak: IrregularVerbWithPattern[] = [];
  const bucketUnseen: IrregularVerbWithPattern[] = [];
  const bucketMastered: IrregularVerbWithPattern[] = [];

  for (const v of scoped) {
    const key = v.base.trim().toLowerCase();
    if (weakSet.has(key)) bucketWeak.push(v);
    else if (masteredSet.has(key)) bucketMastered.push(v);
    else bucketUnseen.push(v);
  }

  const ordered = [...bucketWeak, ...bucketUnseen, ...bucketMastered];
  return ordered.slice(0, Math.max(1, size));
}
