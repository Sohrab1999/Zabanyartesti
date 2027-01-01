import type { BookId } from "../data/books/types";
import type { ChapterMeta, Conversation, GrammarLesson, Reading } from "../data/types";
import { resolveBookConversations } from "./conversation-synthesizer";
import { resolveBookGrammar, resolveBookVerbs } from "./grammar-verbs-synthesizer";
import { createResilientLoader } from "./lru-cache";
import {
  hasValidFa,
  splitSentences,
  tokenize,
  type ContextSentence,
  type ContextSourceInfo,
  type SentenceIndex,
  type StoredSentence,
} from "./word-in-context-text";
import { splitVerbForms } from "./word-morphology";

function lessonLabelFor(lesson: number, chapters: ChapterMeta[]): string | null {
  const ch = chapters.find((c) => c.id === lesson);
  if (ch) return ch.number;
  return lesson > 0 ? `درس ${lesson.toLocaleString("fa-IR")}` : null;
}

function pushUnit(store: StoredSentence[], unit: ContextSentence) {
  const en = unit.en.trim();
  if (!en) return;
  const sentence: ContextSentence = { ...unit, en };
  if (unit.paraEn !== undefined) sentence.paraSentenceStart = unit.paraEn.indexOf(en);
  store.push({ sentence, tokens: tokenize(en) });
}

export function buildSentenceIndex(
  bookId: BookId,
  readings: Reading[],
  conversations: Conversation[],
  grammar: GrammarLesson[],
  chapters: ChapterMeta[],
  verbs: { base: string; past: string; participle: string }[],
): SentenceIndex {
  const sentences: StoredSentence[] = [];

  for (const conv of conversations) {
    const source: ContextSourceInfo = {
      lessonLabel: lessonLabelFor(conv.lesson, chapters),
      contentType: "مکالمه",
      printedSource: conv.source ?? null,
    };
    conv.lines.forEach((line, li) => {
      if (!hasValidFa(line.fa)) return;
      pushUnit(sentences, {
        bookId, refKind: "conversation", refId: conv.id, sentIdx: li,
        en: line.en, fa: line.fa, level: "sentence", spanStart: 0, spanEnd: 0, source,
      });
    });
    if (conv.intro && hasValidFa(conv.intro.fa)) {
      const intro = conv.intro;
      splitSentences(intro.en).forEach((piece, pi) => {
        pushUnit(sentences, {
          bookId, refKind: "conversation", refId: `${conv.id}#intro`, sentIdx: pi,
          en: piece, fa: intro.fa, level: "paragraph", spanStart: 0, spanEnd: 0, source,
          paraEn: intro.en, paraFa: intro.fa,
        });
      });
    }
  }

  for (const gl of grammar) {
    const source: ContextSourceInfo = {
      lessonLabel: lessonLabelFor(gl.lesson, chapters),
      contentType: "مثال گرامر",
      printedSource: null,
    };
    let itemIdx = 0;
    for (const block of gl.blocks) {
      if (block.kind !== "examples" || !block.items) continue;
      for (const item of block.items) {
        if (hasValidFa(item.fa)) {
          pushUnit(sentences, {
            bookId, refKind: "grammar", refId: gl.id, sentIdx: itemIdx,
            en: item.en, fa: item.fa, level: "sentence", spanStart: 0, spanEnd: 0, source,
          });
        }
        itemIdx += 1;
      }
    }
  }

  for (const reading of readings) {
    const source: ContextSourceInfo = {
      lessonLabel: lessonLabelFor(reading.lesson, chapters),
      contentType: "متن خواندنی",
      printedSource: reading.source ?? null,
    };
    reading.paragraphs.forEach((para, pi) => {
      if (!hasValidFa(para.fa)) return;
      splitSentences(para.en).forEach((piece, si) => {
        pushUnit(sentences, {
          bookId, refKind: "reading", refId: `${reading.id}#p${pi}`, sentIdx: si,
          en: piece, fa: para.fa, level: "paragraph", spanStart: 0, spanEnd: 0, source,
          paraEn: para.en, paraFa: para.fa,
        });
      });
    });
  }

  for (const ch of chapters) {
    if (!ch.quote || !hasValidFa(ch.quote.fa)) continue;
    pushUnit(sentences, {
      bookId, refKind: "quote", refId: `ch${ch.id}`, sentIdx: 0,
      en: ch.quote.en, fa: ch.quote.fa, level: "sentence", spanStart: 0, spanEnd: 0,
      source: { lessonLabel: ch.number, contentType: "نقل‌قول", printedSource: ch.quote.source ?? null },
    });
  }

  const byToken = new Map<string, number[]>();
  sentences.forEach((s, i) => {
    for (const t of s.tokens) {
      const list = byToken.get(t.norm);
      if (list) list.push(i);
      else byToken.set(t.norm, [i]);
    }
  });

  const verbReverse = new Map<string, string>();
  const verbForward = new Map<string, string[]>();
  for (const vb of verbs) {
    const bases = splitVerbForms(vb.base);
    const inflected = [...splitVerbForms(vb.past), ...splitVerbForms(vb.participle)];
    const primaryBase = bases[0];
    if (!primaryBase) continue;
    for (const form of inflected) {
      if (!verbReverse.has(form)) verbReverse.set(form, primaryBase);
    }
    const allForms = [...new Set([...bases, ...inflected])];
    for (const b of bases) {
      const prev = verbForward.get(b) ?? [];
      verbForward.set(b, [...new Set([...prev, ...allForms])]);
    }
  }

  return { sentences, byToken, verbReverse, verbForward };
}

export type SentenceLoader = () => Promise<SentenceIndex>;

function gradedLoader(
  bookId: BookId,
  mods: {
    readings: () => Promise<{ READING_LIST: Reading[] }>;
    conversations: () => Promise<{ CONVERSATION_LIST: Conversation[] }>;
    grammar: () => Promise<{ GRAMMAR_LESSON_LIST: GrammarLesson[] }>;
    meta: () => Promise<{ CHAPTERS: ChapterMeta[] }>;
    verbs: () => Promise<{ IRREGULAR_VERBS: { base: string; past: string; participle: string }[] }>;
  },
): SentenceLoader {
  return async () => {
    const [r, c, g, m, v] = await Promise.all([mods.readings(), mods.conversations(), mods.grammar(), mods.meta(), mods.verbs()]);
    return buildSentenceIndex(bookId, r.READING_LIST, c.CONVERSATION_LIST, g.GRAMMAR_LESSON_LIST, m.CHAPTERS, v.IRREGULAR_VERBS);
  };
}

function readingsOnlyLoader(
  bookId: BookId,
  mods: { readings: () => Promise<{ READING_LIST: Reading[] }>; meta: () => Promise<{ CHAPTERS: ChapterMeta[] }> },
): SentenceLoader {
  return async () => {
    const [r, m] = await Promise.all([mods.readings(), mods.meta()]);
    const convs = resolveBookConversations([], r.READING_LIST).conversations;
    const grammar = resolveBookGrammar(bookId, [], m.CHAPTERS).lessons;
    const verbs = resolveBookVerbs([]).verbs;
    return buildSentenceIndex(bookId, r.READING_LIST, convs, grammar, m.CHAPTERS, verbs);
  };
}

export const SENTENCE_LOADERS: Record<BookId, SentenceLoader> = {
  "vision-one": gradedLoader("vision-one", { readings: () => import("../data/vision-one/readings"), conversations: () => import("../data/vision-one/conversations"), grammar: () => import("../data/vision-one/grammar"), meta: () => import("../data/vision-one/book-meta"), verbs: () => import("../data/vision-one/irregular-verbs") }),
  "grade-7": gradedLoader("grade-7", { readings: () => import("../data/grade-7/readings"), conversations: () => import("../data/grade-7/conversations"), grammar: () => import("../data/grade-7/grammar"), meta: () => import("../data/grade-7/book-meta"), verbs: () => import("../data/grade-7/irregular-verbs") }),
  "grade-8": gradedLoader("grade-8", { readings: () => import("../data/grade-8/readings"), conversations: () => import("../data/grade-8/conversations"), grammar: () => import("../data/grade-8/grammar"), meta: () => import("../data/grade-8/book-meta"), verbs: () => import("../data/grade-8/irregular-verbs") }),
  "grade-9": gradedLoader("grade-9", { readings: () => import("../data/grade-9/readings"), conversations: () => import("../data/grade-9/conversations"), grammar: () => import("../data/grade-9/grammar"), meta: () => import("../data/grade-9/book-meta"), verbs: () => import("../data/grade-9/irregular-verbs") }),
  "grade-11": gradedLoader("grade-11", { readings: () => import("../data/grade-11/readings"), conversations: () => import("../data/grade-11/conversations"), grammar: () => import("../data/grade-11/grammar"), meta: () => import("../data/grade-11/book-meta"), verbs: () => import("../data/grade-11/irregular-verbs") }),
  "grade-12": gradedLoader("grade-12", { readings: () => import("../data/grade-12/readings"), conversations: () => import("../data/grade-12/conversations"), grammar: () => import("../data/grade-12/grammar"), meta: () => import("../data/grade-12/book-meta"), verbs: () => import("../data/grade-12/irregular-verbs") }),
  collocations: readingsOnlyLoader("collocations", { readings: () => import("../data/collocations/readings"), meta: () => import("../data/collocations/book-meta") }),
  "hill-intro": readingsOnlyLoader("hill-intro", { readings: () => import("../data/hill-intro/readings"), meta: () => import("../data/hill-intro/book-meta") }),
  "hill-elem": readingsOnlyLoader("hill-elem", { readings: () => import("../data/hill-elem/readings"), meta: () => import("../data/hill-elem/book-meta") }),
  "hill-inter": readingsOnlyLoader("hill-inter", { readings: () => import("../data/hill-inter/readings"), meta: () => import("../data/hill-inter/book-meta") }),
  "hill-adv": readingsOnlyLoader("hill-adv", { readings: () => import("../data/hill-adv/readings"), meta: () => import("../data/hill-adv/book-meta") }),
};

const resilientSentenceLoader = createResilientLoader<BookId, SentenceIndex>(
  async (id) => SENTENCE_LOADERS[id](),
);

export function loadSentenceIndex(id: BookId): Promise<SentenceIndex | null> {
  return resilientSentenceLoader.load(id);
}

export function loadedSentenceIndexCount(): number {
  return resilientSentenceLoader.loadedCount();
}
