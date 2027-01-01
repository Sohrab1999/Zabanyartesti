/**
 * تمرین‌های انتقالی (پس از راهنمای نهایی) و تمرین‌های تقویتی (پس از کارت بازآموزی)
 * برای مبحث vision-one:r1 در بافت‌های تازه.
 */

import type { PracticeItem } from "../types";

export const V1_R1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-r1-tr-1",
    difficulty: "easy",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Mina ___ (walk) to school every morning.",
    promptFa: "تمرین تازه: فعل داخل پرانتز را با توجه به قید تکرار و فاعل صرف کنید.",
    cueHighlight: "every morning",
    acceptedAnswers: ["walks"],
    itemErrorRules: [
      { errorCode: "r1-missing-third-person-s", exactWrong: ["walk"] },
      { errorCode: "r1-tense-confusion", exactWrong: ["is walking", "are walking"] },
      { errorCode: "r1-missing-be-in-continuous", exactWrong: ["walking"] },
    ],
    correctReasonFa:
      "every morning نشانهٔ حال ساده است و چون Mina سوم شخص مفرد است، فعل walks با s می‌آید.",
    fullSentenceEn: "Mina walks to school every morning.",
  },
  {
    id: "v1-r1-tr-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Listen! The children ___ (sing) in the yard right now.",
    promptFa: "تمرین تازه: فعل را متناسب با لحظهٔ اکنون و فاعل جمع صرف کنید.",
    cueHighlight: "Listen! / right now",
    acceptedAnswers: ["are singing", "'re singing"],
    itemErrorRules: [
      { errorCode: "r1-tense-confusion", exactWrong: ["sing", "sings"] },
      { errorCode: "r1-missing-be-in-continuous", exactWrong: ["singing"] },
      { errorCode: "r1-wrong-be-agreement", exactWrong: ["is singing", "am singing"] },
    ],
    correctReasonFa:
      "Listen! و right now حال استمراری می‌خواهند و فاعل The children جمع است؛ پس are singing درست است.",
    fullSentenceEn: "Listen! The children are singing in the yard right now.",
  },
  {
    id: "v1-r1-tr-3",
    difficulty: "hard",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Does Ali often ___ (read) storybooks on weekends?",
    promptFa: "تمرین تازه: شکل صحیح فعل اصلی را پس از Does بنویسید.",
    cueHighlight: "Does + subject + often",
    acceptedAnswers: ["read"],
    itemErrorRules: [
      { errorCode: "r1-double-inflection-with-does", exactWrong: ["reads"] },
      { errorCode: "r1-tense-confusion", exactWrong: ["reading", "is reading"] },
    ],
    correctReasonFa:
      "با وجود Does در ابتدای سؤال، فعل اصلی باید به‌شکل ساده (read) و بدون s نوشته شود.",
    fullSentenceEn: "Does Ali often read storybooks on weekends?",
  },
];

export const V1_R1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-r1-ref-1",
    difficulty: "easy",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "My brother ___ (study) English every evening.",
    promptFa: "تمرین تقویتی ۱: با توجه به every evening و فاعل مفرد، فعل را کامل کنید.",
    cueHighlight: "every evening",
    acceptedAnswers: ["studies"],
    itemErrorRules: [
      { errorCode: "r1-missing-third-person-s", exactWrong: ["study", "studys"] },
      { errorCode: "r1-tense-confusion", exactWrong: ["is studying", "are studying"] },
      { errorCode: "r1-missing-be-in-continuous", exactWrong: ["studying"] },
    ],
    correctReasonFa:
      "every evening نشانهٔ عادت در حال ساده است و با فاعل مفرد My brother، فعل study به studies تبدیل می‌شود.",
    fullSentenceEn: "My brother studies English every evening.",
  },
  {
    id: "v1-r1-ref-2",
    difficulty: "easy",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Be quiet! The baby ___ (sleep) right now.",
    promptFa: "تمرین تقویتی ۲: با توجه به right now، ساختار کامل حال استمراری را بنویسید.",
    cueHighlight: "Be quiet! / right now",
    acceptedAnswers: ["is sleeping", "'s sleeping"],
    itemErrorRules: [
      { errorCode: "r1-tense-confusion", exactWrong: ["sleeps", "sleep"] },
      { errorCode: "r1-missing-be-in-continuous", exactWrong: ["sleeping"] },
      { errorCode: "r1-wrong-be-agreement", exactWrong: ["are sleeping", "am sleeping"] },
    ],
    correctReasonFa:
      "right now نشانهٔ لحظهٔ اکنون است و برای فاعل مفرد The baby از is sleeping استفاده می‌کنیم.",
    fullSentenceEn: "Be quiet! The baby is sleeping right now.",
  },
];
