import type { GrammarPracticeTopic, PracticeItem } from "../types";

export function makeFixtureItem(
  id: string,
  format: PracticeItem["format"],
  ans: string,
  extra?: Partial<PracticeItem>,
): PracticeItem {
  return {
    id,
    difficulty: "easy",
    format,
    origin: "supplementary",
    promptEn: `Prompt ${id}`,
    acceptedAnswers: [ans],
    correctReasonFa: "توضیح قاعده",
    fullSentenceEn: `Full ${ans}`,
    ...extra,
  };
}

export function buildSessionFixtureTopic(): GrammarPracticeTopic {
  return {
    bookId: "vision-one",
    lessonId: "r1",
    lessonNumber: 0,
    titleFa: "مرور حال ساده و استمراری",
    titleEn: "Present Simple & Continuous",
    prerequisites: [{ id: "g9-3-1", labelFa: "حال ساده" }],
    ambiguousFallbackFa: "پاسخ را دوباره بررسی کنید.",
    diagnosticItems: [
      { id: "d1", promptFa: "تشخیصی", options: ["A", "B"], correctIndex: 0, explanationFa: "توضیح" },
    ],
    examples: [],
    errorTaxonomy: [
      {
        code: "r1-missing-s",
        titleFa: "حذف s سوم شخص",
        signalFa: "He/She/It",
        hints: { hint1Fa: "راهنما ۱", hint2Fa: "راهنما ۲", finalAnswerFa: "پاسخ نهایی", ruleSummaryFa: "خلاصه" },
      },
      {
        code: "r1-missing-be",
        titleFa: "حذف to be",
        signalFa: "right now",
        hints: { hint1Fa: "کمکی ۱", hint2Fa: "کمکی ۲", finalAnswerFa: "پاسخ کمکی", ruleSummaryFa: "خلاصه کمکی" },
      },
    ],
    specialCase: {
      id: "sc-adv",
      titleFa: "قید تکرار",
      sourceRefFa: "کتاب خط ۳۵",
      generalRuleFa: "قبل از فعل اصلی",
      specialConditionFa: "بعد از to be",
      comparisons: [],
      diagnosticItem: makeFixtureItem("sc-diag", "mcq", "is always", {
        options: ["always is", "is always"],
        optionErrorMap: { 0: "r1-missing-be" },
      }),
      focusedHintFa: "بعد از am/is/are می‌آید",
      consolidationItems: [makeFixtureItem("sc-cons-1", "fill-blank", "is never")],
    },
    remediation: {
      triggerAfterConsecutive: 2,
      titleFa: "مقایسه",
      comparisonRows: [],
      reinforcementItemIds: ["ref-1", "ref-2"],
    },
    items: [
      makeFixtureItem("q1", "fill-blank", "plays", {
        itemErrorRules: [
          { errorCode: "r1-missing-s", exactWrong: ["play"] },
          { errorCode: "r1-missing-be", exactWrong: ["playing"] },
        ],
        transferItemId: "tr-1",
      }),
      makeFixtureItem("q2", "fill-blank", "reads", {
        itemErrorRules: [{ errorCode: "r1-missing-s", exactWrong: ["read"] }],
      }),
      makeFixtureItem("q3", "fill-blank", "works"),
      makeFixtureItem("q4", "fill-blank", "studies"),
      makeFixtureItem("q5", "mcq", "are eating", {
        options: ["eat", "are eating"],
        optionErrorMap: { 0: "r1-missing-be" },
      }),
    ],
    transferItems: [makeFixtureItem("tr-1", "fill-blank", "watches")],
    reinforcementItems: [
      makeFixtureItem("ref-1", "fill-blank", "goes"),
      makeFixtureItem("ref-2", "fill-blank", "teaches"),
    ],
    retrievalPrompt: {
      titleFa: "تمرین بازیابی",
      instructionsFa: "دو جمله بنویسید.",
      prompts: [
        { id: "habit", labelFa: "عادت", placeholderEn: "...", requiredCues: ["on fridays", "every"], targetTense: "present-simple" },
        { id: "now", labelFa: "اکنون", placeholderEn: "...", requiredCues: ["right now", "at the moment", "at present", "at the present"], targetTense: "present-continuous" },
      ],
    },
    completionRule: { minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true },
  };
}
