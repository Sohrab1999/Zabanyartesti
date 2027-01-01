/**
 * بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی مبحث `[g7-5-3]` (زمان حال استمراری و صفت).
 * منطبق با قرارداد `RetrievalCheckItem` و بدون وابستگی به React/DOM یا بک‌تیک خام در متن‌های فارسی.
 */

import {
  analyzeAppearanceToBeSentence,
  analyzeWearingNowSentence,
  detectAdjectiveAfterNounError,
  detectBareArticleWithAppearanceAdjError,
  detectMissingIngAfterToBeError,
  detectMissingToBeBeforeIngError,
  detectPluralizedAdjectiveError,
} from "./present-continuous-adjectives";
import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

function mkCheck(id: string, labelFa: string, passed: boolean, passFa: string, hintFa: string): RetrievalCheckItem {
  return { id, labelFa, passed, severity: passed ? "pass" : "hint", feedbackFa: passed ? passFa : hintFa };
}

function buildWearingNowChecks(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeWearingNowSentence(trimmed);
  const missingBe = detectMissingToBeBeforeIngError(trimmed);
  const missingIng = detectMissingIngAfterToBeError(trimmed);
  const adjAfterNoun = detectAdjectiveAfterNounError(trimmed);
  const pluralAdj = detectPluralizedAdjectiveError(trimmed);

  return [
    mkCheck(
      "g7-5-3-wearing-be",
      "حضور فاعل معتبر و فعل کمکی هماهنگ am/is/are",
      a.hasValidSubjectAndBe,
      "فاعل و فعل کمکی حال استمراری (am/is/are) با یکدیگر هماهنگ و کامل هستند.",
      missingBe
        ? "در زمان حال استمراری پیش از فعل ingدار باید فعل کمکی هماهنگ am/is/are بیاید (مانند He is wearing a green shirt now.)."
        : "جمله را با یک فاعل انگلیسی و فعل کمکی هماهنگ am/is/are آغاز کنید (مانند He is wearing a green shirt now.).",
    ),
    mkCheck(
      "g7-5-3-wearing-ing",
      "کاربرد شکل صحیح حال استمراری wearing (با پسوند ing)",
      a.hasWearingIng,
      "فعل wearing با پسوند ing در ساختار حال استمراری به‌درستی نوشته شده است.",
      missingIng
        ? "پس از am/is/are شکل سادهٔ wear کافی نیست؛ حتماً پسوند ing اضافه کنید و بنویسید wearing."
        : "برای بیان لباسی که الان پوشیده شده است از شکل wearing استفاده کنید (مانند She is wearing a blue scarf now.).",
    ),
    mkCheck(
      "g7-5-3-wearing-color-order",
      "قرارگیری صفت رنگ پیش از نام پوشاک و بدون s جمع",
      a.hasColorBeforeClothingNoPlural,
      "صفت رنگ به‌درستی پیش از نام پوشاک و بدون پسوند s جمع قرار گرفته است.",
      pluralAdj
        ? "صفت و رنگ در انگلیسی هرگز s جمع نمی‌گیرد (به‌جای greens یا blues بنویسید green shirt یا blue scarf)."
        : adjAfterNoun
          ? "برعکس فارسی، در انگلیسی ابتدا رنگ و سپس نام پوشاک می‌آید (به‌جای shirt green بنویسید a green shirt)."
          : "یک صفت رنگ معتبر را درست قبل از نام پوشاک بنویسید (مانند a green shirt یا a blue scarf).",
    ),
  ];
}

function buildAppearanceChecks(trimmed: string): RetrievalCheckItem[] {
  const a = analyzeAppearanceToBeSentence(trimmed);
  const pluralAdj = detectPluralizedAdjectiveError(trimmed);
  const bareArticle = detectBareArticleWithAppearanceAdjError(trimmed);
  const adjAfterNoun = detectAdjectiveAfterNounError(trimmed);

  return [
    mkCheck(
      "g7-5-3-appearance-be",
      "حضور فاعل معتبر و فعل کمکی هماهنگ am/is/are",
      a.hasValidSubjectAndBe,
      "فاعل و فعل to be (am/is/are) با یکدیگر به‌درستی هماهنگ شده‌اند.",
      "یک فاعل معتبر همراه با فعل هماهنگ am/is/are بنویسید (مانند He is tall. یا She is young.).",
    ),
    mkCheck(
      "g7-5-3-appearance-adj",
      "کاربرد یکی از صفات قد یا سن (tall / short / young / old) بدون s جمع",
      a.hasAppearanceAdjNoPlural,
      "صفت ظاهر یا سن به‌درستی و بدون s جمع در جمله به کار رفته است.",
      pluralAdj
        ? "صفات ظاهری مانند tall، short، young و old حتی برای فاعل جمع هرگز s جمع نمی‌گیرند (مانند They are short.)."
        : "از یکی از صفات قد یا سن کتاب (tall، short، young یا old) استفاده کنید (مانند He is tall. یا She is young.).",
    ),
    mkCheck(
      "g7-5-3-appearance-article",
      "رعایت قانون a/an (حذف a/an در نبود اسم یا آوردن اسم پس از صفت)",
      a.hasValidArticlePattern,
      "قانون کاربرد دوگانهٔ صفت (بدون a/an به‌تنهایی پس از to be یا با a/an پیش از اسم) به‌درستی رعایت شده است.",
      bareArticle
        ? "وقتی پس از صفت اسمی نیامده است، a یا an نیاورید؛ به‌جای He is a tall. بنویسید He is tall. یا He is a tall boy."
        : adjAfterNoun
          ? "در ترکیب اسم و صفت، صفت باید پیش از اسم بیاید (به‌جای a boy tall بنویسید a tall boy)."
          : "صفت را به‌تنهایی پس از to be (مانند She is young.) یا همراه با a/an پیش از اسم (مانند He is a tall boy.) بنویسید.",
    ),
  ];
}

export function checkPresentContinuousAdjectivesRetrievalSentence(
  sentence: string,
  _lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const trimmed = sentence.trim();
  const checks =
    field.targetTense === "g7-5-3-appearance-to-be-description"
      ? buildAppearanceChecks(trimmed)
      : buildWearingNowChecks(trimmed);
  return {
    fieldId: field.id,
    sentence,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
