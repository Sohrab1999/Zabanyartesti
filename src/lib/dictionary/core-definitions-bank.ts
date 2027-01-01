import { cleanHeadword } from "../word-clean";
import { CORE_DEFINITIONS_A } from "./core-definitions-data-a";
import { CORE_DEFINITIONS_B } from "./core-definitions-data-b";
import type { UniversalDictEntry } from "./types";

/**
 * بانک تعریف انگلیسی ساده و استاندارد (سطح A2–B1) برای ۲۳۰+ واژهٔ پرتکرار (۳ تا ۵ کتاب) بدون definitionEn.
 */
export const CORE_DEFINITIONS_BANK: Readonly<Record<string, string>> = {
  ...CORE_DEFINITIONS_A,
  ...CORE_DEFINITIONS_B,
};

export const CORE_DEFINITIONS_COUNT = Object.keys(CORE_DEFINITIONS_BANK).length;

/** تکمیل تعریف انگلیسی ساده (definitionEn) در حس اول مدخل هنگام خالی بودن */
export function applyCoreDefinitions(entry: UniversalDictEntry): void {
  const key = (cleanHeadword(entry.headword) || entry.headword).toLowerCase();
  const def = CORE_DEFINITIONS_BANK[key];
  if (!def || entry.senses.length === 0) return;
  if (!entry.senses.some((s) => Boolean(s.definitionEn?.trim()))) {
    entry.senses[0]!.definitionEn = def;
  }
}
