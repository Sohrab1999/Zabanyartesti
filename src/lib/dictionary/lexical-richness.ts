import { applyCoreCollocations } from "./collocations-core-bank";
import { applyCoreDefinitions } from "./core-definitions-bank";
import { applyCorePhonetics } from "./phonetics-core-bank";
import type { UniversalDictEntry } from "./types";
import { applyWordFamilyEnrichment } from "./word-family-lexicon";

/**
 * غنی‌سازی جامع زبانی نسل ۵ (فاز ۴):
 * تکمیل آوانگار UK/US، تعریف انگلیسی ساده، هم‌آیندهای کلیدی و خانوادهٔ کلمات دوطرفه.
 */
export function applyLexicalRichness(
  entry: UniversalDictEntry,
  entries?: Map<string, UniversalDictEntry>,
): void {
  applyCorePhonetics(entry);
  applyCoreDefinitions(entry);
  applyCoreCollocations(entry);
  applyWordFamilyEnrichment(entry, entries);
}
