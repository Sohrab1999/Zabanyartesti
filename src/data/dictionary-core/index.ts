import { CORE_SHARD_A_F } from "./shard-a-f";
import { CORE_SHARD_G_M } from "./shard-g-m";
import { CORE_SHARD_N_S } from "./shard-n-s";
import { CORE_SHARD_T_Z } from "./shard-t-z";
import type { CoreDictionaryShard, CoreDictWord } from "./types";

export type { CoreCollocation, CoreDictionaryShard, CoreDictWord } from "./types";

export const CORE_DICTIONARY_SHARDS: readonly CoreDictionaryShard[] = [
  { id: "a-f", rangeLabel: "A–F", words: CORE_SHARD_A_F },
  { id: "g-m", rangeLabel: "G–M", words: CORE_SHARD_G_M },
  { id: "n-s", rangeLabel: "N–S", words: CORE_SHARD_N_S },
  { id: "t-z", rangeLabel: "T–Z", words: CORE_SHARD_T_Z },
];

export const CORE_DICTIONARY_WORDS: readonly CoreDictWord[] = CORE_DICTIONARY_SHARDS.flatMap(
  (shard) => shard.words,
);

const coreByHeadword = new Map<string, CoreDictWord>();
for (const word of CORE_DICTIONARY_WORDS) {
  coreByHeadword.set(word.headword.toLowerCase(), word);
}

function candidateStems(norm: string): string[] {
  const out = [norm];
  if (norm.length > 4 && norm.endsWith("ies")) out.push(`${norm.slice(0, -3)}y`);
  if (norm.length > 4 && norm.endsWith("ied")) out.push(`${norm.slice(0, -3)}y`);
  if (norm.length > 5 && norm.endsWith("ing")) {
    const base = norm.slice(0, -3);
    out.push(base, `${base}e`);
    if (base.length > 2 && base[base.length - 1] === base[base.length - 2]) {
      out.push(base.slice(0, -1));
    }
  }
  if (norm.length > 4 && norm.endsWith("ed")) {
    const base = norm.slice(0, -2);
    out.push(base, `${base}e`);
    if (base.length > 2 && base[base.length - 1] === base[base.length - 2]) {
      out.push(base.slice(0, -1));
    }
  }
  if (norm.length > 4 && norm.endsWith("es")) out.push(norm.slice(0, -2), norm.slice(0, -1));
  if (norm.length > 3 && norm.endsWith("s")) out.push(norm.slice(0, -1));
  return out;
}

export function getCoreDictionaryCount(): number {
  return CORE_DICTIONARY_WORDS.length;
}

export function lookupCoreDictionaryWord(raw: string): CoreDictWord | null {
  const norm = raw.trim().toLowerCase().replace(/[^a-z'-]+/g, "");
  if (!norm) return null;
  for (const cand of candidateStems(norm)) {
    const hit = coreByHeadword.get(cand);
    if (hit) return hit;
  }
  return null;
}
