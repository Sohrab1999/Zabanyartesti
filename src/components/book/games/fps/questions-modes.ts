"use client";

/**
 * سازنده‌های تخصصی حالت‌های زنجیره جمله، مترادف/متضاد، مکالمه و اسنایپ املایی
 */

import { cleanToken, tokenizeSentence } from "./chain";
import { MIN_POOL_CHAIN, MIN_POOL_QUIZ, MIN_POOL_WORD } from "./constants";
import { FpsLesson as Lesson, FpsQuestion, FpsVocabItem as VocabWord } from "./types";
import {
  pickRandomDistractors,
  shuffleWithRng,
  splitWordIntoChunks,
  VISION1_RELATIONS,
} from "./questions-builder";

export function buildSentenceChainPool(
  picked: Lesson[],
  rng: () => number,
): FpsQuestion[] | null {
  const chainQs: FpsQuestion[] = [];
  const seen = new Set<string>();
  for (const l of picked) {
    for (const conv of l.conversations) {
      for (const line of conv.lines) {
        const tokens = tokenizeSentence(line.en);
        if (!tokens) continue;
        const key = tokens.join(" ").toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        chainQs.push({
          prompt: line.fa,
          subPrompt: `درس ${l.number} · مکالمه ${line.speaker} (${tokens.length} کلمه)`,
          options: tokens,
          correct: tokens[0]!,
          speakText: line.en,
          explain: `${line.en} — ${line.fa}`,
          lesson: l.number,
          chainTokens: tokens,
        });
      }
    }
  }
  if (chainQs.length < MIN_POOL_CHAIN) return [];
  return shuffleWithRng(chainQs, rng).slice(0, 14);
}

export function buildSynonymClashPool(
  lessonFilter: number,
  distractorCount: number,
  rng: () => number,
): FpsQuestion[] {
  const relPool = VISION1_RELATIONS.filter(
    (r) => lessonFilter === -1 || r.lesson === lessonFilter,
  );
  const activeRels = relPool.length >= 4 ? relPool : VISION1_RELATIONS;
  const allTargets = VISION1_RELATIONS.map((r) => r.target);
  const selectedRels = shuffleWithRng(activeRels, rng).slice(0, 16);
  return selectedRels.map((r) => {
    const targetLower = r.target.toLowerCase();
    const wordLower = r.word.toLowerCase();
    const others = pickRandomDistractors(
      allTargets,
      distractorCount,
      (t) => t,
      (low) => low === targetLower || low === wordLower,
      rng,
    );
    const options = shuffleWithRng([r.target, ...others], rng);
    const badge = r.relKind === "synonym" ? "مترادف (=)" : "متضاد (≠)";
    return {
      prompt: `${r.word}`,
      subPrompt: `${badge} واژه «${r.word}» (${r.fa}) کدام است؟`,
      options,
      correct: r.target,
      speakText: r.word,
      explain: `${r.word} (${r.fa}) ${r.relKind === "synonym" ? "=" : "≠"} ${r.target}`,
      lesson: r.lesson,
      relKind: r.relKind,
    };
  });
}

export function buildDialogueReflexPool(
  picked: Lesson[],
  distractorCount: number,
  rng: () => number,
): FpsQuestion[] | null {
  const pairs: Array<{
    lineAEn: string;
    lineAFa: string;
    speakerA: string;
    lineBEn: string;
    lineBFa: string;
    speakerB: string;
    lesson: number;
  }> = [];
  for (const l of picked) {
    for (const conv of l.conversations) {
      for (let i = 0; i < conv.lines.length - 1; i++) {
        const a = conv.lines[i]!;
        const b = conv.lines[i + 1]!;
        if (a.en.trim().length >= 4 && b.en.trim().length >= 4) {
          pairs.push({
            lineAEn: a.en.trim(),
            lineAFa: a.fa.trim(),
            speakerA: a.speaker,
            lineBEn: b.en.trim(),
            lineBFa: b.fa.trim(),
            speakerB: b.speaker,
            lesson: l.number,
          });
        }
      }
    }
  }
  if (pairs.length < MIN_POOL_QUIZ) return [];
  const allResponses = pairs.map((p) => p.lineBEn);
  const selectedPairs = shuffleWithRng(pairs, rng).slice(0, 14);
  return selectedPairs.map((p) => {
    const correctLower = p.lineBEn.toLowerCase();
    const distractors = pickRandomDistractors(
      allResponses,
      distractorCount,
      (resp) => resp,
      (low) => low === correctLower,
      rng,
    );
    const options = shuffleWithRng([p.lineBEn, ...distractors], rng);
    return {
      prompt: `${p.speakerA}: "${p.lineAEn}"`,
      subPrompt: `درس ${p.lesson} · پاسخ ${p.speakerB} (${p.lineAFa})`,
      options,
      correct: p.lineBEn,
      speakText: p.lineAEn,
      explain: `${p.speakerB}: "${p.lineBEn}" — ${p.lineBFa}`,
      lesson: p.lesson,
    };
  });
}

export function buildSpellingSniperPool(
  words: Array<VocabWord & { lesson: number }>,
  quality: "high" | "low",
  rng: () => number,
): FpsQuestion[] {
  const multiWords = words.filter((w) => cleanToken(w.word).length >= 5);
  const sourceWords = multiWords.length >= MIN_POOL_WORD ? multiWords : words;
  const decoyChunks = ["tion", "ment", "ing", "ness", "pre", "con", "able", "ture"];
  const spellQs: FpsQuestion[] = sourceWords.map((w) => {
    const cleaned = cleanToken(w.word) || w.word.trim();
    const chunks = splitWordIntoChunks(cleaned);
    const decoy = decoyChunks.find((d) => !chunks.includes(d)) ?? "ly";
    const options = quality === "low" ? chunks : [...chunks, decoy].slice(0, 4);
    return {
      prompt: w.fa,
      subPrompt: `درس ${w.lesson} · املای واژه را به ترتیب شکار کن (${chunks.length} بخش)`,
      options,
      correct: chunks[0]!,
      speakText: w.word,
      explain: `${w.word} (${chunks.join(" · ")}) = ${w.fa}`,
      lesson: w.lesson,
      spellChunks: chunks,
    };
  });
  return shuffleWithRng(spellQs, rng).slice(0, 16);
}
