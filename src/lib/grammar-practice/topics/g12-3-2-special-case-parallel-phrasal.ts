/**
 * مورد ویژهٔ ۱ مبحث [g12-3-2]: افعال مجهول موازی با «and» (`must be built and given` — خط ۶۶)
 * و عبارات فعلی حرف‌اضافه‌دار (`must be put an end to` — خط ۵۸).
 */

import type { SpecialCaseModule } from "../types";

export const G12_3_2_SPECIAL_CASE_PARALLEL_PHRASAL: SpecialCaseModule = {
  id: "g12-3-2-sc-parallel-phrasal",
  titleFa: "مورد ویژه ۱: دو فعل مجهول موازی با «and» و عبارات حرف‌اضافه‌دار (put an end to)",
  sourceRefFa: "تست‌های رسمی درس ۳ (ص ۱۴۹ خط ۵۸ و ص ۱۵۰ خط ۶۶ کتاب)",
  generalRuleFa:
    "در مجهول سادهٔ افعال ناقص، پس از فعل ناقص یک «be» و یک شکل سوم فعل می‌آوریم: «Object + Modal + be + P.P.» (مانند «The parents should be called.»).",
  specialConditionFa:
    "دو نکتهٔ کنکوری درس ۳: (۱) هرگاه دو فعل مجهول با «and» زیر چتر یک فعل ناقص بیایند، کلمهٔ «be» پیش از فعل دوم تکرار نمی‌شود اما هر دو فعل حتماً باید شکل سوم (P.P.) باشند («must be built and given» نه «be built and give»!)؛ (۲) در عبارات فعلی حرف‌اضافه‌دار مانند «put an end to something»، هنگام مجهول‌سازی، کل دنبالهٔ «an end to» پس از «be put» حفظ می‌شود.",
  generalLabelFa: "خطای رایج (تلهٔ کنکور):",
  specialLabelFa: "ساختار صحیح و استاندارد:",
  comparisons: [
    {
      generalEn: "NOT: More apartments must be built and give to the workers.",
      specialEn: "More apartments must be built and given to the workers.",
      noteFa: "تست خط ۶۶ منبع: هر دو فعل «built» و «given» زیر چتر «must be» هستند؛ پس هر دو باید شکل سوم (P.P.) باشند.",
      origin: "textbook",
    },
    {
      generalEn: "NOT: This discussion should put an end to before anything happens.",
      specialEn: "This discussion must be put an end to before something serious happens.",
      noteFa: "تست خط ۵۸ منبع: «this discussion» پذیرندهٔ عمل است (مجهول) و کل عبارت «an end to» پس از «be put» حفظ می‌شود.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g12-3-2-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the structurally correct parallel modal passive sentence:",
    promptFa: "کدام جمله از نظر ساختار مجهول دوفعلی افعال ناقص کاملاً درست است؟",
    cueHighlight: "هم «be» پیش از فعل اول و هم «P.P.» برای هر دو فعل دو سوی «and»",
    options: [
      "The rooms must be cleaned and paint.",
      "The rooms must be cleaned and painted.",
      "The rooms must cleaned and painted.",
    ],
    acceptedAnswers: ["The rooms must be cleaned and painted."],
    optionErrorMap: {
      0: "g12-3-2-v1-instead-of-pp",
      2: "g12-3-2-missing-be",
    },
    correctReasonFa:
      "در «must be cleaned and painted»، هم «be» پیش از فعل اول آمده و هم هر دو فعل «cleaned» و «painted» شکل سوم (P.P.) هستند.",
    fullSentenceEn: "The rooms must be cleaned and painted.",
  },
  focusedHintFa:
    "دو شرط را هم‌زمان چک کن: (۱) آیا «be» پس از فعل ناقص حضور دارد؟ (۲) آیا هر دو فعل دو سوی «and» شکل سوم (P.P.) هستند؟ در گزینهٔ اول «paint» شکل ساده است و در گزینهٔ سوم «be» جا افتاده است.",
  consolidationItems: [
    {
      id: "g12-3-2-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Plastic bottles ________ to protect nature. (should / collect and recycle)",
      promptFa: "جملهٔ «They should collect and recycle plastic bottles.» را با مجهول دوفعلی کامل کنید:",
      cueHighlight: "should + be + P.P. (collected) + and + P.P. (recycled)",
      acceptedAnswers: ["should be collected and recycled"],
      itemErrorRules: [
        { errorCode: "g12-3-2-v1-instead-of-pp", pattern: /collected\s+and\s+recycle\b/i },
        { errorCode: "g12-3-2-missing-be", pattern: /^should\s+collected/i },
      ],
      correctReasonFa: "هر دو فعل موازی زیر چتر «should be» به شکل سوم می‌روند: «should be collected and recycled».",
      fullSentenceEn: "Plastic bottles should be collected and recycled to protect nature.",
    },
    {
      id: "g12-3-2-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "This loud noise ________ immediately. (must / put an end to)",
      promptFa: "عبارت حرف‌اضافه‌دار «put an end to» را به صورت مجهول با «must» کامل کنید (حرف اضافه را حفظ کنید):",
      cueHighlight: "must + be + put + an end to",
      acceptedAnswers: ["must be put an end to"],
      itemErrorRules: [
        { errorCode: "g12-3-2-active-for-passive", pattern: /^must\s+put\b/i },
      ],
      correctReasonFa: "شکل سوم «put» همان «put» است و دنبالهٔ «an end to» بدون حذف پس از آن حفظ می‌شود.",
      fullSentenceEn: "This loud noise must be put an end to immediately.",
    },
    {
      id: "g12-3-2-sc1-c3",
      difficulty: "hard",
      format: "mcq",
      origin: "supplementary",
      promptEn: "The damaged bridge must ________ before winter begins.",
      promptFa: "کدام گزینه ساختار مجهول دوفعلی با «must» را بدون حذف «be» و با موازنهٔ دقیق کامل می‌کند؟",
      cueHighlight: "must + be + P.P. and P.P.",
      options: [
        "be repaired and reopened",
        "be repaired and reopen",
        "repaired and reopened",
        "be repair and reopened",
      ],
      acceptedAnswers: ["be repaired and reopened"],
      optionErrorMap: {
        1: "g12-3-2-v1-instead-of-pp",
        2: "g12-3-2-missing-be",
        3: "g12-3-2-v1-instead-of-pp",
      },
      correctReasonFa: "«be repaired and reopened» هم «be» دارد و هم هر دو فعل را به شکل سوم (P.P.) آورده است.",
      fullSentenceEn: "The damaged bridge must be repaired and reopened before winter begins.",
    },
  ],
};
