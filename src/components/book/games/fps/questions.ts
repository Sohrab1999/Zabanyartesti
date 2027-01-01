"use client";

/**
 * سازنده بانک سؤال‌های بازی شوتر — تولید استخر سؤالات و گزینه‌ها
 */

import {
  ALL_LESSONS,
  DISTRACTORS_HIGH,
  DISTRACTORS_LOW,
  MIN_POOL_QUIZ,
  MIN_POOL_WORD,
  type Quality,
} from "./constants";
import { hashChallengeSeed, mulberry32 } from "./contracts";
import {
  FpsLesson as Lesson,
  FpsQuestion,
  FpsVocabItem as VocabWord,
  Mode,
} from "./types";
import {
  bookDataToLessons,
  buildIndexedShuffledOptions,
  pickRandomDistractors,
  sampleUniqueIndices,
  shuffleWithRng,
  splitWordIntoChunks,
} from "./questions-builder";
import {
  buildDialogueReflexPool,
  buildSentenceChainPool,
  buildSpellingSniperPool,
  buildSynonymClashPool,
} from "./questions-modes";

export { bookDataToLessons, pickRandomDistractors, splitWordIntoChunks };

interface IndexedWordBank {
  items: VocabWord[];
  words: string[];
  lowerWords: string[];
  lessons: number[];
}

const wordBankIndexCache = new WeakMap<Lesson[], Map<number, IndexedWordBank>>();

function getIndexedWordBank(lessons: Lesson[], lessonFilter: number): IndexedWordBank {
  let byFilter = wordBankIndexCache.get(lessons);
  if (!byFilter) {
    byFilter = new Map();
    wordBankIndexCache.set(lessons, byFilter);
  }
  const cached = byFilter.get(lessonFilter);
  if (cached) return cached;

  const items: VocabWord[] = [];
  const words: string[] = [];
  const lowerWords: string[] = [];
  const lessonNums: number[] = [];
  for (const l of lessons) {
    if (lessonFilter !== ALL_LESSONS && l.number !== lessonFilter) continue;
    for (const v of l.vocabulary) {
      items.push(v);
      words.push(v.word);
      lowerWords.push(v.word.toLowerCase());
      lessonNums.push(l.number);
    }
  }
  const bank: IndexedWordBank = { items, words, lowerWords, lessons: lessonNums };
  byFilter.set(lessonFilter, bank);
  return bank;
}

export function buildPool(
  lessons: Lesson[],
  lessonFilter: number,
  mode: Mode,
  quality: Quality = "high",
  seedCode = "",
): FpsQuestion[] {
  const distractorCount = quality === "low" ? DISTRACTORS_LOW : DISTRACTORS_HIGH;
  const rng =
    seedCode.trim().length > 0
      ? mulberry32(hashChallengeSeed(`${seedCode}:${lessonFilter}:${mode}`))
      : Math.random;

  const picked =
    lessonFilter === ALL_LESSONS
      ? lessons
      : lessons.filter((l) => l.number === lessonFilter);

  if (mode === "sentence-chain") {
    return buildSentenceChainPool(picked, rng) ?? [];
  }
  if (mode === "synonym-clash") {
    return buildSynonymClashPool(lessonFilter, distractorCount, rng);
  }
  if (mode === "dialogue-reflex") {
    return buildDialogueReflexPool(picked, distractorCount, rng) ?? [];
  }

  if (mode === "quiz-shot") {
    const qs: FpsQuestion[] = [];
    for (const l of picked) {
      for (const q of l.quizzes) {
        if (q.options.length < 2) continue;
        const correctOpt = q.options[q.answer];
        if (!correctOpt) continue;
        const trimmedOpts =
          quality === "low" && q.options.length > 3
            ? shuffleWithRng(
                [
                  correctOpt,
                  ...shuffleWithRng(
                    q.options.filter((_, idx) => idx !== q.answer),
                    rng,
                  ).slice(0, DISTRACTORS_LOW),
                ],
                rng,
              )
            : shuffleWithRng(q.options, rng);
        qs.push({
          prompt: q.question,
          subPrompt: `درس ${l.number}: ${l.title} — به گزینه درست شلیک کن`,
          options: trimmedOpts,
          correct: correctOpt,
          explain: q.explanation,
          lesson: l.number,
        });
      }
    }
    if (qs.length < MIN_POOL_QUIZ) return [];
    return shuffleWithRng(qs, rng).slice(0, 16);
  }

  const bank = getIndexedWordBank(lessons, lessonFilter);
  if (bank.items.length < MIN_POOL_WORD) return [];

  if (mode === "spelling-sniper") {
    const wordsWithLesson = bank.items.map((v, i) => ({ ...v, lesson: bank.lessons[i]! }));
    return buildSpellingSniperPool(wordsWithLesson, quality, rng);
  }

  const limit = mode === "rapid-fire" ? 24 : 18;
  const chosenIndices = sampleUniqueIndices(bank.items.length, limit, rng);
  const built: FpsQuestion[] = new Array<FpsQuestion>(chosenIndices.length);

  for (let i = 0; i < chosenIndices.length; i++) {
    const idx = chosenIndices[i]!;
    const w = bank.items[idx]!;
    const lesson = bank.lessons[idx]!;
    const options = buildIndexedShuffledOptions(
      w.word,
      bank.lowerWords[idx]!,
      bank.words,
      bank.lowerWords,
      distractorCount,
      rng,
    );

    built[i] =
      mode === "listening-hunt"
        ? {
            prompt: "🔊 به تلفظ گوش بده و به املای درست شلیک کن",
            subPrompt: `درس ${lesson} · راهنمای معنی: «${w.fa}»`,
            options,
            correct: w.word,
            speakText: w.word,
            explain: `${w.word} = ${w.fa} — ${w.exampleEn}`,
            lesson,
          }
        : {
            prompt: w.fa,
            subPrompt: `درس ${lesson} · معادل انگلیسی را در میدان پیدا کن`,
            options,
            correct: w.word,
            speakText: w.word,
            explain: `${w.word} (${w.pos}) — ${w.exampleEn}`,
            lesson,
          };
  }

  return built;
}
