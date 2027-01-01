import type { BookId } from "../data/books/types";
import type { DictEntry, IrregularVerb, VocabEntry } from "../data/types";
import { resolveBookVerbs } from "./grammar-verbs-synthesizer";
import { createResilientLoader } from "./lru-cache";
import {
  inflectionCandidates,
  normalizeWord as normalize,
  splitVerbForms,
} from "./word-morphology";

export { inflectionCandidates, normalize };

export type CrossBookSourceGroup = "graded" | "supplemental";

export interface CrossBookHit {
  bookId: BookId;
  bookTitle: string;
  emoji: string;
  gradeLabel: string;
  lessonLabel: string | null;
  word: string;
  meaning: string;
  pos?: string;
  phonetic?: string;
  definition?: string;
  kind: "vocab" | "dict" | "verb";
  view: "vocab" | "dict" | "verbs";
  sourceGroup?: CrossBookSourceGroup;
}

const GRADE_RANK: Partial<Record<BookId, number>> = {
  "grade-7": 7,
  "grade-8": 8,
  "grade-9": 9,
  "vision-one": 10,
  "grade-11": 11,
  "grade-12": 12,
};

export const GRADED_IDS: BookId[] = ["grade-7", "grade-8", "grade-9", "vision-one", "grade-11", "grade-12"];
export const UNGRADED_ORDER: BookId[] = ["collocations", "hill-intro", "hill-elem", "hill-inter", "hill-adv"];

export function proximityRank(active: BookId, other: BookId): number {
  const a = GRADE_RANK[active];
  const b = GRADE_RANK[other];
  if (a !== undefined && b !== undefined) return Math.abs(a - b);
  if (b === undefined) return 100 + Math.max(0, UNGRADED_ORDER.indexOf(other));
  return 50 + b;
}

export function isGradedBookId(id: BookId): boolean {
  return GRADE_RANK[id] !== undefined;
}

export interface BookLightIndex {
  vocab: Map<string, VocabEntry>;
  dict: Map<string, DictEntry>;
  verbByForm: Map<string, IrregularVerb>;
  lessonLabels: Map<number, string>;
}

function buildIndex(
  vocabList: VocabEntry[],
  dictList: DictEntry[],
  verbs: IrregularVerb[],
  lessonLabels: { lesson: number; label: string }[],
): BookLightIndex {
  const vocab = new Map<string, VocabEntry>();
  for (const v of vocabList) {
    const key = normalize(v.word);
    if (key && !vocab.has(key)) vocab.set(key, v);
  }
  const dict = new Map<string, DictEntry>();
  for (const d of dictList) {
    const key = normalize(d.word);
    if (key && !dict.has(key)) dict.set(key, d);
  }
  const verbByForm = new Map<string, IrregularVerb>();
  for (const vb of verbs) {
    const forms = [
      ...splitVerbForms(vb.base),
      ...splitVerbForms(vb.past),
      ...splitVerbForms(vb.participle),
    ];
    for (const key of forms) {
      if (key && !verbByForm.has(key)) verbByForm.set(key, vb);
    }
  }
  const labels = new Map<number, string>();
  for (const l of lessonLabels) labels.set(l.lesson, l.label);
  return { vocab, dict, verbByForm, lessonLabels: labels };
}

function buildUngradedIndex(
  vocabList: VocabEntry[],
  lessonLabels: { lesson: number; label: string }[],
): BookLightIndex {
  return buildIndex(vocabList, [], resolveBookVerbs([]).verbs, lessonLabels);
}

const LIGHT_LOADERS: Partial<Record<BookId, () => Promise<BookLightIndex>>> = {
  "vision-one": async () => {
    const [v, d, w] = await Promise.all([import("../data/vision-one/vocab"), import("../data/vision-one/dictionary"), import("../data/vision-one/irregular-verbs")]);
    return buildIndex(v.ALL_VOCAB, d.DICTIONARY, w.IRREGULAR_VERBS, v.VOCAB_LESSONS);
  },
  "grade-7": async () => {
    const [v, d, w] = await Promise.all([import("../data/grade-7/vocab"), import("../data/grade-7/dictionary"), import("../data/grade-7/irregular-verbs")]);
    return buildIndex(v.ALL_VOCAB, d.DICTIONARY, w.IRREGULAR_VERBS, v.VOCAB_LESSONS);
  },
  "grade-8": async () => {
    const [v, d, w] = await Promise.all([import("../data/grade-8/vocab"), import("../data/grade-8/dictionary"), import("../data/grade-8/irregular-verbs")]);
    return buildIndex(v.ALL_VOCAB, d.DICTIONARY, w.IRREGULAR_VERBS, v.VOCAB_LESSONS);
  },
  "grade-9": async () => {
    const [v, d, w] = await Promise.all([import("../data/grade-9/vocab"), import("../data/grade-9/dictionary"), import("../data/grade-9/irregular-verbs")]);
    return buildIndex(v.ALL_VOCAB, d.DICTIONARY, w.IRREGULAR_VERBS, v.VOCAB_LESSONS);
  },
  "grade-11": async () => {
    const [v, d, w] = await Promise.all([import("../data/grade-11/vocab"), import("../data/grade-11/dictionary"), import("../data/grade-11/irregular-verbs")]);
    return buildIndex(v.ALL_VOCAB, d.DICTIONARY, w.IRREGULAR_VERBS, v.VOCAB_LESSONS);
  },
  "grade-12": async () => {
    const [v, d, w] = await Promise.all([import("../data/grade-12/vocab"), import("../data/grade-12/dictionary"), import("../data/grade-12/irregular-verbs")]);
    return buildIndex(v.ALL_VOCAB, d.DICTIONARY, w.IRREGULAR_VERBS, v.VOCAB_LESSONS);
  },
  collocations: async () => {
    const v = await import("../data/collocations/vocab");
    return buildUngradedIndex(v.ALL_VOCAB, v.VOCAB_LESSONS);
  },
  "hill-intro": async () => {
    const v = await import("../data/hill-intro/vocab");
    return buildUngradedIndex(v.VOCAB_ALL, v.VOCAB_LESSONS);
  },
  "hill-elem": async () => {
    const v = await import("../data/hill-elem/vocab");
    return buildUngradedIndex(v.VOCAB_ALL, v.VOCAB_LESSONS);
  },
  "hill-inter": async () => {
    const v = await import("../data/hill-inter/vocab");
    return buildUngradedIndex(v.VOCAB_ALL, v.VOCAB_LESSONS);
  },
  "hill-adv": async () => {
    const v = await import("../data/hill-adv/vocab");
    return buildUngradedIndex(v.VOCAB_ALL, v.VOCAB_LESSONS);
  },
};

export const indexCache = new Map<BookId, BookLightIndex>();
const resilientIndexLoader = createResilientLoader<BookId, BookLightIndex>(
  async (id) => {
    const loader = LIGHT_LOADERS[id];
    return loader ? loader() : null;
  },
  indexCache,
);

export function loadIndex(id: BookId): Promise<BookLightIndex | null> {
  return resilientIndexLoader.load(id);
}

export function loadedIndexCount(): number {
  return resilientIndexLoader.loadedCount();
}
