import type { BookData } from "@/data/books/types";
import { resolveBookDictionaryEntries } from "@/lib/dictionary/book-dict-fallback";
import { normalizeSearchText } from "@/lib/search-normalizer";

export interface BookIndex {
  vocab: { word: string; meaning: string; lesson: number; label: string; normPrimary: string; normSecondary: string }[];
  verbs: {
    base: string;
    past: string;
    participle: string;
    meaning: string;
    normPrimary: string;
    normSecondary: string;
    normPast: string;
    normPart: string;
  }[];
  dict: { word: string; pos: string; phonetic: string; definition: string; normPrimary: string; normSecondary: string }[];
  grammar: { id: string; lesson: number; title: string; titleFa: string; normTitle: string; normTitleFa: string; normSummary: string }[];
  texts: {
    id: string;
    lesson: number;
    refKind: "reading" | "conversation";
    title: string;
    titleFa: string;
    source: string;
    normTitle: string;
    normTitleFa: string;
    normBody: string;
  }[];
  quiz: { text: string; scope: string; lesson: number; normPrimary: string; normSecondary: string }[];
}

export function buildBookSearchIndex(data: BookData): BookIndex {
  const dictEntries = resolveBookDictionaryEntries(
    data.dictionary,
    data.vocab.all,
    data.readings,
  ).entries;

  return {
    vocab: data.vocab.all.map((v) => ({
      word: v.word,
      meaning: v.meaning,
      lesson: v.lesson,
      label: v.lessonLabel,
      normPrimary: normalizeSearchText(v.word),
      normSecondary: normalizeSearchText(v.meaning),
    })),
    verbs: data.verbs.map((v) => ({
      base: v.base,
      past: v.past,
      participle: v.participle,
      meaning: v.meaning,
      normPrimary: normalizeSearchText(v.base),
      normSecondary: normalizeSearchText(v.meaning),
      normPast: normalizeSearchText(v.past),
      normPart: normalizeSearchText(v.participle),
    })),
    dict: dictEntries.map((d) => ({
      word: d.word,
      pos: d.pos,
      phonetic: d.phonetic,
      definition: d.definition,
      normPrimary: normalizeSearchText(d.word),
      normSecondary: normalizeSearchText(`${d.definition} ${d.examples.join(" ")}`),
    })),
    grammar: data.grammar.lessons.map((g) => ({
      id: g.id,
      lesson: g.lesson,
      title: g.title,
      titleFa: g.titleFa,
      normTitle: normalizeSearchText(g.title),
      normTitleFa: normalizeSearchText(g.titleFa),
      normSummary: normalizeSearchText(g.summary),
    })),
    texts: [
      ...data.readings.map((r) => ({
        id: r.id,
        lesson: r.lesson,
        refKind: "reading" as const,
        title: r.title,
        titleFa: r.titleFa,
        source: r.source,
        normTitle: normalizeSearchText(r.title),
        normTitleFa: normalizeSearchText(r.titleFa),
        normBody: normalizeSearchText(r.paragraphs.slice(0, 2).map((p) => `${p.en} ${p.fa}`).join(" ")),
      })),
      ...data.conversations.map((c) => ({
        id: c.id,
        lesson: c.lesson,
        refKind: "conversation" as const,
        title: c.title,
        titleFa: c.titleFa,
        source: c.source,
        normTitle: normalizeSearchText(c.title),
        normTitleFa: normalizeSearchText(c.titleFa),
        normBody: normalizeSearchText(c.lines.slice(0, 3).map((l) => `${l.en} ${l.fa}`).join(" ")),
      })),
    ],
    quiz: data.quiz.seed.map((q) => ({
      text: q.text,
      scope: q.scope,
      lesson: q.lesson,
      normPrimary: normalizeSearchText(q.text),
      normSecondary: normalizeSearchText(q.scope),
    })),
  };
}
