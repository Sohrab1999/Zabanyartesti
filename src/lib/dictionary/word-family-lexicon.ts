import { cleanHeadword } from "../word-clean";
import type { UniversalDictEntry, WordFamilyItem } from "./types";
import { WORD_FAMILY_GROUPS_A } from "./word-family-data-a";
import { WORD_FAMILY_GROUPS_B } from "./word-family-data-b";

interface RawFamilyMember {
  word: string;
  pos: string;
}

export const ALL_WORD_FAMILY_GROUPS: readonly (readonly string[])[] = [
  ...WORD_FAMILY_GROUPS_A,
  ...WORD_FAMILY_GROUPS_B,
];

const FAMILY_BY_WORD: ReadonlyMap<string, readonly RawFamilyMember[]> = (() => {
  const map = new Map<string, RawFamilyMember[]>();
  for (const group of ALL_WORD_FAMILY_GROUPS) {
    const parsed: RawFamilyMember[] = group
      .map((item) => {
        const [word, pos] = item.split("|");
        return { word: (word ?? "").trim().toLowerCase(), pos: (pos ?? "").trim() };
      })
      .filter((m) => Boolean(m.word));
    for (const member of parsed) {
      if (!map.has(member.word)) map.set(member.word, parsed);
    }
  }
  return map;
})();

export const WORD_FAMILY_GROUP_COUNT = ALL_WORD_FAMILY_GROUPS.length;
export const WORD_FAMILY_MEMBER_COUNT = FAMILY_BY_WORD.size;

function shortGlossFa(raw?: string): string | undefined {
  if (!raw) return undefined;
  const first = raw.split(/[؛،(]/)[0]?.trim();
  if (!first) return undefined;
  return first.length <= 28 ? first : `${first.slice(0, 26).trim()}…`;
}

/** بازیابی اعضای خانوادهٔ کلمات برای هر واژه (دوطرفه: جست‌وجوی هر عضو، بقیهٔ اعضا را نشان می‌دهد) */
export function lookupWordFamily(
  headword: string,
  entries?: Map<string, UniversalDictEntry>,
): WordFamilyItem[] {
  const key = (cleanHeadword(headword) || headword).toLowerCase();
  if (!key || key.includes(" ")) return [];
  const members = FAMILY_BY_WORD.get(key);
  if (!members) return [];

  return members
    .filter((m) => m.word !== key)
    .map((m) => {
      const target = entries?.get(m.word);
      const meaningFa = shortGlossFa(target?.senses[0]?.meaningFa);
      return {
        word: m.word,
        pos: m.pos || target?.senses[0]?.pos,
        ...(meaningFa ? { meaningFa } : {}),
      };
    });
}

/** تکمیل خانوادهٔ کلمات یک مدخل جامع بدون تکرار اعضای موجود */
export function applyWordFamilyEnrichment(
  entry: UniversalDictEntry,
  entries?: Map<string, UniversalDictEntry>,
): void {
  const curated = lookupWordFamily(entry.headword, entries);
  if (curated.length === 0) return;

  const existing = new Set(entry.wordFamily.map((f) => f.word.toLowerCase()));
  for (const item of curated) {
    const k = item.word.toLowerCase();
    if (existing.has(k)) continue;
    existing.add(k);
    entry.wordFamily.push(item);
    if (entry.wordFamily.length >= 6) break;
  }
}
