/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [r2] (جزوهٔ Vision 1 — درس ۰، خط ۶۲):
 * استقلال was / were در منفی و سؤالی در برابر did / didn't + V1 برای افعال اصلی.
 */

import type { SpecialCaseModule } from "../types";

export const V1_R2_SPECIAL_CASE: SpecialCaseModule = {
  id: "v1-r2-special-was-were-vs-did",
  titleFa: "مورد ویژه: استقلال was / were در منفی و سؤالی در برابر did / didn't",
  sourceRefFa: "کتاب Vision 1 — درس ۰، بخش مشخصه‌های گذشته ساده (خط ۶۲)",
  generalRuleFa:
    "در گذشته ساده، وقتی جمله فعلِ کار (فعل اصلی مانند drink، play، go، sleep) دارد، برای منفی کردن از didn't + V1 و برای سؤالی کردن از Did + فاعل + V1 استفاده می‌کنیم.",
  specialConditionFa:
    "اما اگر فعل جمله «بودن» (was / were) باشد — یعنی در جمله صفت، اسم یا مکان داشته باشیم و فعل کار نباشد — منفی و سؤالی با خود was / were ساخته می‌شود (wasn't / weren't و Was / Were + فاعل) و هرگز did اضافه نمی‌شود.",
  generalLabelFa: "با فعل اصلی (did / didn't):",
  specialLabelFa: "با فعل to be (was / were):",
  comparisons: [
    {
      generalEn: "Did she drink milk?",
      specialEn: "Was she at home?",
      noteFa:
        "در جملهٔ اول drink فعل اصلی است پس از Did استفاده شده؛ در جملهٔ دوم at home مکان است و فعل کار نداریم، پس از Was استفاده می‌کنیم.",
      origin: "textbook",
    },
    {
      generalEn: "They didn't play.",
      specialEn: "They weren't ready.",
      noteFa:
        "در جملهٔ اول play فعل اصلی است (didn't play)؛ در جملهٔ دوم ready صفت است، پس با weren't منفی می‌شود.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "v1-r2-sc-diag",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "___ you tired last night?",
    promptFa: "جای خالی را با فعل کمکی درست گذشته ساده پر کنید (توجه کنید tired صفت است).",
    cueHighlight: "you / tired / last night",
    acceptedAnswers: ["Were"],
    itemErrorRules: [
      { errorCode: "r2-did-with-be", exactWrong: ["Did", "Did were", "Did be"] },
      { errorCode: "r2-was-were-agreement", exactWrong: ["Was"] },
      { errorCode: "r2-present-instead-of-past", exactWrong: ["Are", "Do"] },
    ],
    correctReasonFa:
      "چون tired صفت است (فعل کار نیست) و فاعل you همراه قید گذشتهٔ last night است، پرسش با Were ساخته می‌شود.",
    fullSentenceEn: "Were you tired last night?",
  },
  focusedHintFa:
    "در جملهٔ «___ you tired last night?» واژهٔ tired صفت است (فعل کار نیست)؛ بنابراین به جای Did باید از Were استفاده کنید. در مقابل، در «___ you sleep well last night?» چون sleep فعل اصلی است از Did استفاده می‌شود.",
  consolidationItems: [
    {
      id: "v1-r2-sc-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "The movie ___ interesting yesterday. (منفیِ was)",
      promptFa: "جملهٔ «The movie was interesting yesterday.» را منفی کنید.",
      cueHighlight: "The movie / interesting / yesterday",
      acceptedAnswers: ["wasn't", "was not"],
      itemErrorRules: [
        {
          errorCode: "r2-did-with-be",
          exactWrong: ["didn't be", "did not be", "didn't was", "did not was", "didn't"],
        },
        { errorCode: "r2-was-were-agreement", exactWrong: ["weren't", "were not"] },
        { errorCode: "r2-present-instead-of-past", exactWrong: ["isn't", "is not"] },
      ],
      correctReasonFa:
        "در این جمله interesting صفت است و فعل جمله was بوده است؛ پس بدون did، با wasn't / was not منفی می‌شود.",
      fullSentenceEn: "The movie wasn't interesting yesterday.",
    },
    {
      id: "v1-r2-sc-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "We ___ dinner at home. (منفیِ ate)",
      promptFa: "جملهٔ «We ate dinner at home.» را در زمان گذشته ساده منفی کنید.",
      cueHighlight: "ate → didn't + V1",
      acceptedAnswers: ["didn't eat", "did not eat"],
      itemErrorRules: [
        { errorCode: "r2-past-after-did", exactWrong: ["didn't ate", "did not ate"] },
        {
          errorCode: "r2-regularized-irregular",
          exactWrong: ["didn't eated", "did not eated", "eated"],
        },
        { errorCode: "r2-did-with-be", exactWrong: ["weren't eat", "wasn't eat"] },
        { errorCode: "r2-present-instead-of-past", exactWrong: ["don't eat", "do not eat"] },
      ],
      correctReasonFa:
        "اینجا eat فعلِ کار است؛ پس با didn't منفی می‌شود و شکل دوم ate به شکل سادهٔ eat برمی‌گردد.",
      fullSentenceEn: "We didn't eat dinner at home.",
    },
  ],
};
