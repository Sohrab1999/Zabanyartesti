import type { CefrLevel, DictRegister } from "@/lib/dictionary/types";

export interface CoreCollocation {
  phrase: string;
  meaningFa: string;
}

export interface CoreDictWord {
  headword: string;
  pos: string;
  meaningFa: string;
  naturalFa?: string;
  definitionEn: string;
  cefr: CefrLevel;
  uk: string;
  us: string;
  topic: string;
  example: { en: string; fa: string };
  synonyms?: string[];
  antonyms?: string[];
  collocations?: CoreCollocation[];
  pattern?: string;
  usageNoteFa?: string;
  commonMistakeFa?: string;
  register?: DictRegister;
}

export interface CoreDictionaryShard {
  id: "a-f" | "g-m" | "n-s" | "t-z";
  rangeLabel: string;
  words: readonly CoreDictWord[];
}
