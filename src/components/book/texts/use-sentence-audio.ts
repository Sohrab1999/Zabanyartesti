"use client";

import { useCallback, useMemo } from "react";
import { flattenParagraphSentences, type SentenceRef } from "./sentence-splitter";
import { useSequentialAudio, type SequentialAudioController } from "./use-sequential-audio";

export interface SentenceAudioController extends SequentialAudioController {
  byParagraph: string[][];
  totalSentences: number;
  activeSentence: SentenceRef | null;
  activeParagraphIndex: number | null;
  activeSentenceIndex: number | null;
  playSentence: (paragraphIndex: number, sentenceIndex: number) => void;
  playParagraph: (paragraphIndex: number) => void;
}

export function useSentenceAudio(
  paragraphs: readonly { en: string }[],
  scopeId: string,
  options?: { onStartPlayback?: () => void },
): SentenceAudioController {
  const flattened = useMemo(() => flattenParagraphSentences(paragraphs), [paragraphs]);
  const sentenceTexts = useMemo(() => flattened.items.map((s) => s.text), [flattened.items]);

  const base = useSequentialAudio(sentenceTexts, scopeId, {
    onStartPlayback: options?.onStartPlayback,
  });

  const activeSentence =
    base.activeIndex !== null ? (flattened.items[base.activeIndex] ?? null) : null;

  const playSentence = useCallback(
    (paragraphIndex: number, sentenceIndex: number) => {
      const target = flattened.items.find(
        (s) => s.paragraphIndex === paragraphIndex && s.sentenceIndex === sentenceIndex,
      );
      if (target) base.playFrom(target.flatIndex);
    },
    [flattened.items, base],
  );

  const playParagraph = useCallback(
    (paragraphIndex: number) => {
      playSentence(paragraphIndex, 0);
    },
    [playSentence],
  );

  return {
    ...base,
    byParagraph: flattened.byParagraph,
    totalSentences: flattened.items.length,
    activeSentence,
    activeParagraphIndex: activeSentence?.paragraphIndex ?? null,
    activeSentenceIndex: activeSentence?.sentenceIndex ?? null,
    playSentence,
    playParagraph,
  };
}
