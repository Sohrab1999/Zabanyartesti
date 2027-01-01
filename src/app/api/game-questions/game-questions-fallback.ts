import {
  normKey,
  SENTENCE_MAX,
  validateQuestion,
  type AiQuestion,
  type GameKey,
  type PoolIndex,
  type PoolItem,
} from "./game-questions-validator";

const CLOZE_TEMPLATES = [
  (clue: string) => `In this English lesson about "${clue}", the best word for the blank is ___.`,
  (clue: string) => `When talking about "${clue}", speakers use ___ in this context.`,
  (clue: string) => `Choose the word that means "${clue}" to complete the sentence: ___.`,
  (clue: string) => `To express the meaning of "${clue}" accurately, we put ___ here.`,
  (clue: string) => `Based on the clue "${clue}", fill in the missing vocabulary item: ___.`,
];

function sanitizeClueForCloze(meaning: string, word: string): string {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const withoutWord = meaning.replace(new RegExp(escaped, "gi"), "…").trim();
  const safe = withoutWord.length > 0 ? withoutWord : "این مفهوم کلیدی درس";
  return safe.slice(0, 60);
}

/**
 * مولد آموزشی محلی و قطعی برای ساخت سؤالات بازی‌های `cloze` و `speed-quiz`
 * از روی استخر واژگان ارسالی، زمانی که سرویس ابری در دسترس نباشد.
 */
export function buildLocalGameQuestions(
  game: GameKey,
  pool: PoolIndex,
  count: number,
): AiQuestion[] {
  const results: AiQuestion[] = [];
  const targetCount = Math.max(1, Math.min(5, count));

  if (game === "cloze") {
    const items = pool.items;
    if (items.length < 4) return [];

    for (let i = 0; i < items.length && results.length < targetCount; i++) {
      const target = items[i]!;
      const distractors: string[] = [];
      for (let offset = 1; offset < items.length && distractors.length < 3; offset++) {
        const candidate = items[(i + offset) % items.length]!;
        if (normKey(candidate.word) !== normKey(target.word)) {
          distractors.push(candidate.word);
        }
      }
      if (distractors.length < 3) continue;

      const answerIndex = i % 4;
      const options = [...distractors];
      options.splice(answerIndex, 0, target.word);

      const clue = sanitizeClueForCloze(target.meaning, target.word);
      const rawSentence = CLOZE_TEMPLATES[i % CLOZE_TEMPLATES.length]!(clue).slice(0, SENTENCE_MAX);
      const validated = validateQuestion(
        {
          word: target.word,
          sentence: rawSentence,
          options,
          answerIndex,
        },
        "cloze",
        pool,
      );
      if (validated) results.push(validated);
    }
    return results;
  }

  // برای speed-quiz هر گزینه باید معنی متمایزی در meaningOwnerOf داشته باشد
  const uniqueMeaningItems: PoolItem[] = pool.items.filter(
    (it) => pool.meaningOwnerOf.get(normKey(it.meaning)) === it.word,
  );
  if (uniqueMeaningItems.length < 4) return [];

  for (let i = 0; i < uniqueMeaningItems.length && results.length < targetCount; i++) {
    const target = uniqueMeaningItems[i]!;
    const distractors: string[] = [];
    for (let offset = 1; offset < uniqueMeaningItems.length && distractors.length < 3; offset++) {
      const candidate = uniqueMeaningItems[(i + offset) % uniqueMeaningItems.length]!;
      if (normKey(candidate.meaning) !== normKey(target.meaning)) {
        distractors.push(candidate.meaning);
      }
    }
    if (distractors.length < 3) continue;

    const answerIndex = i % 4;
    const options = [...distractors];
    options.splice(answerIndex, 0, target.meaning);

    const sentence = `What is the Persian meaning of "${target.word}"?`.slice(0, SENTENCE_MAX);
    const validated = validateQuestion(
      {
        word: target.word,
        sentence,
        options,
        answerIndex,
      },
      "speed-quiz",
      pool,
    );
    if (validated) results.push(validated);
  }

  return results;
}
