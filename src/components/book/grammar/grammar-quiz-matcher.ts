import type { GrammarLesson, QuizQuestionSeed } from "@/data/types";

export interface GrammarPracticeItem {
  id: string;
  source: "quiz-seed" | "lesson-cloze";
  promptEn: string;
  options: string[];
  answerIndex: number;
  explanationFa?: string;
  fullSentenceEn: string;
}

const FOCUS_DISTRACTORS: Record<string, [string, string, string]> = {
  was: ["were", "had", "is"],
  were: ["was", "have", "are"],
  had: ["has", "have", "will"],
  have: ["has", "had", "are"],
  has: ["have", "had", "is"],
  will: ["would", "did", "was"],
  would: ["will", "can", "had"],
  can: ["could", "must", "will"],
  could: ["can", "should", "was"],
  should: ["must", "would", "can"],
  must: ["should", "might", "could"],
  might: ["must", "will", "should"],
  who: ["which", "where", "when"],
  which: ["who", "where", "when"],
  where: ["which", "who", "when"],
  while: ["when", "during", "after"],
  when: ["while", "where", "which"],
  made: ["did", "took", "had"],
  make: ["do", "take", "have"],
  do: ["make", "take", "did"],
  did: ["made", "done", "was"],
  done: ["did", "made", "been"],
  take: ["make", "do", "have"],
  took: ["made", "did", "taken"],
  taken: ["took", "made", "done"],
  depends: ["depend", "proud", "interested"],
  depend: ["depends", "made", "take"],
  proud: ["interested", "keen", "afraid"],
  interested: ["proud", "fond", "keen"],
  been: ["being", "be", "was"],
  being: ["been", "be", "is"],
  than: ["that", "then", "as"],
  more: ["most", "much", "very"],
  most: ["more", "much", "very"],
  himself: ["herself", "themselves", "myself"],
  herself: ["himself", "myself", "yourself"],
  themselves: ["himself", "ourselves", "yourself"],
  myself: ["yourself", "himself", "ourselves"],
  yourself: ["myself", "himself", "themselves"],
  already: ["yet", "ever", "since"],
  since: ["for", "from", "while"],
  for: ["since", "during", "while"],
  on: ["in", "at", "of"],
  of: ["in", "on", "for"],
  in: ["on", "at", "of"],
};

function buildSafeClozeFromExamples(
  lesson: GrammarLesson,
  needed: number,
  excludeTexts: Set<string>,
): GrammarPracticeItem[] {
  const results: GrammarPracticeItem[] = [];
  let seq = 0;

  for (const block of lesson.blocks) {
    if (block.kind !== "examples" || !block.items) continue;
    for (const item of block.items) {
      if (results.length >= needed) return results;
      const key = item.en.trim().toLowerCase();
      if (!key || excludeTexts.has(key)) continue;

      const rawTokens = item.en.trim().split(/\s+/);
      const cleaned = rawTokens.map((t) => t.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, ""));
      const targetIdx = cleaned.findIndex((w) => FOCUS_DISTRACTORS[w.toLowerCase()] !== undefined);
      if (targetIdx < 0) continue;

      const answerWord = cleaned[targetIdx];
      const distractors = FOCUS_DISTRACTORS[answerWord.toLowerCase()];
      const promptEn = rawTokens
        .map((tok, idx) => (idx === targetIdx ? tok.replace(answerWord, "________") : tok))
        .join(" ");

      const rawOptions = [answerWord, distractors[0], distractors[1], distractors[2]];
      const shift = (lesson.id.length + seq) % rawOptions.length;
      const options = [...rawOptions.slice(shift), ...rawOptions.slice(0, shift)];
      const answerIndex = options.indexOf(answerWord);

      excludeTexts.add(key);
      results.push({
        id: `${lesson.id}:cloze:${seq}`,
        source: "lesson-cloze",
        promptEn,
        options,
        answerIndex,
        explanationFa: item.fa ? `معنی جملهٔ استاندارد: «${item.fa}»` : undefined,
        fullSentenceEn: item.en,
      });
      seq += 1;
    }
  }
  return results;
}

/**
 * استخراج بستهٔ تمرین معتبر برای انتهای هر درسنامهٔ گرامر:
 * اولویت نخست با سؤالات واقعی `category === "grammar"` هم‌درس در `data.quiz.seed` (همراه با توضیح فارسی)
 * و در صورت کمبود، تکمیل با جملات مثال همین درسنامه و گزینه‌ساز معتبر (بدون تولید کلمات جعلی `+ed`/`+s`).
 */
export function buildGrammarPracticeSet(
  lesson: GrammarLesson,
  bookQuizSeed: readonly QuizQuestionSeed[],
  maxItems = 3,
): GrammarPracticeItem[] {
  const limit = Math.max(1, maxItems);
  const realQuestions = bookQuizSeed.filter(
    (q) =>
      q.category === "grammar" &&
      q.lesson === lesson.lesson &&
      q.options.length >= 2 &&
      q.answer >= 0 &&
      q.answer < q.options.length,
  );

  // تنوع بین چند درسنامهٔ یک درس با آفست پایدار بر اساس شناسهٔ درسنامه
  const idSeed = lesson.id.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const startOffset = realQuestions.length > limit ? idSeed % realQuestions.length : 0;
  const pickedReal: GrammarPracticeItem[] = [];
  const usedTexts = new Set<string>();

  for (let i = 0; i < Math.min(limit, realQuestions.length); i++) {
    const q = realQuestions[(startOffset + i) % realQuestions.length];
    const answerText = q.options[q.answer] ?? "";
    const fullSentenceEn = q.text.includes("____")
      ? q.text.replace(/_{3,}/, answerText)
      : `${q.text} ${answerText}`.trim();
    usedTexts.add(fullSentenceEn.toLowerCase());
    pickedReal.push({
      id: `${lesson.id}:seed:${i}`,
      source: "quiz-seed",
      promptEn: q.text,
      options: q.options,
      answerIndex: q.answer,
      explanationFa: q.explanation,
      fullSentenceEn,
    });
  }

  if (pickedReal.length >= limit) return pickedReal;
  const fallback = buildSafeClozeFromExamples(lesson, limit - pickedReal.length, usedTexts);
  return [...pickedReal, ...fallback];
}

/** شمارش کل سؤالات گرامری کتاب (یا یک درس مشخص) برای نمایش روی دکمهٔ پل آزمون */
export function countGrammarQuizQuestions(
  bookQuizSeed: readonly QuizQuestionSeed[],
  lessonNumber?: number,
): number {
  let total = 0;
  for (const q of bookQuizSeed) {
    if (q.category !== "grammar") continue;
    if (lessonNumber !== undefined && q.lesson !== lessonNumber) continue;
    total += 1;
  }
  return total;
}
