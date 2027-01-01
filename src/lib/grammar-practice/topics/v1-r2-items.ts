/**
 * ۶ تمرین اصلی مرحله‌بندی‌شدهٔ مبحث [r2] (ساده، متوسط، دشوار) در ۳ قالب MCQ، جای‌خالی و مرتب‌سازی.
 */

import type { PracticeItem } from "../types";

export const V1_R2_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-r2-q1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "I ___ football in the park yesterday.",
    promptFa: "بر اساس قید زمان yesterday، شکل درست فعل باقاعدهٔ play را انتخاب کنید.",
    cueHighlight: "yesterday",
    options: ["played", "play", "was play", "did played"],
    acceptedAnswers: ["played"],
    optionErrorMap: {
      1: "r2-present-instead-of-past",
      2: "r2-did-with-be",
      3: "r2-past-after-did",
    },
    transferItemId: "v1-r2-tr-1",
    correctReasonFa:
      "قید زمان yesterday نشان‌دهندهٔ گذشته ساده است و فعل play باقاعده است؛ پس با -ed به‌صورت played می‌آید.",
    fullSentenceEn: "I played football in the park yesterday.",
  },
  {
    id: "v1-r2-q2",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "We ___ a good dinner at this restaurant last night.",
    promptFa: "شکل گذشتهٔ فعل بی‌قاعدهٔ eat را برای قید last night انتخاب کنید.",
    cueHighlight: "last night",
    options: ["ate", "eated", "eat", "did ate"],
    acceptedAnswers: ["ate"],
    optionErrorMap: {
      1: "r2-regularized-irregular",
      2: "r2-present-instead-of-past",
      3: "r2-past-after-did",
    },
    transferItemId: "v1-r2-tr-1",
    reasoningQuestionFa: "چرا در این جمله به جای eated گزینهٔ ate را انتخاب کردید؟",
    reasoningChoicesFa: [
      "چون eat فعل بی‌قاعده است و شکل دوم آن در جدول کتاب ate است",
      "چون فاعل We جمع است و eated فقط برای مفرد می‌آید",
      "چون last night همیشه با زمان حال می‌آید",
    ],
    correctReasonFa:
      "فعل eat بی‌قاعده است و -ed نمی‌گیرد؛ شکل دوم آن در جدول کتاب ate است.",
    fullSentenceEn: "We ate a good dinner at this restaurant last night.",
  },
  {
    id: "v1-r2-q3",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "He ___ (not / go) to school two days ago.",
    promptFa: "جمله را در زمان گذشته ساده منفی کنید (صورت مخفف یا کامل هر دو پذیرفته است).",
    cueHighlight: "two days ago",
    acceptedAnswers: ["didn't go", "did not go"],
    itemErrorRules: [
      { errorCode: "r2-past-after-did", exactWrong: ["didn't went", "did not went"] },
      {
        errorCode: "r2-regularized-irregular",
        exactWrong: ["didn't goed", "did not goed", "goed", "wented"],
      },
      { errorCode: "r2-did-with-be", exactWrong: ["wasn't go", "was not go"] },
      {
        errorCode: "r2-present-instead-of-past",
        exactWrong: ["doesn't go", "does not go", "don't go", "do not go"],
      },
    ],
    transferItemId: "v1-r2-tr-1",
    correctReasonFa:
      "با قید گذشتهٔ two days ago، فعل اصلی go با didn't / did not منفی می‌شود و خودش به شکل ساده (V1) می‌ماند.",
    fullSentenceEn: "He didn't go to school two days ago.",
  },
  {
    id: "v1-r2-q4",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "Did she ___ (drink) some milk last night?",
    promptFa:
      "شکل درست فعل drink را پس از Did بنویسید (نکته: واژهٔ some عین مثال کتاب است و اینجا بیانگر انتظار مثبت/نقل کتاب است).",
    cueHighlight: "Did she ___ / last night",
    acceptedAnswers: ["drink"],
    itemErrorRules: [
      { errorCode: "r2-past-after-did", exactWrong: ["drank", "drunk"] },
      { errorCode: "r2-regularized-irregular", exactWrong: ["drinked", "dranked"] },
      { errorCode: "r2-present-instead-of-past", exactWrong: ["drinks", "drinking"] },
    ],
    transferItemId: "v1-r2-tr-1",
    correctReasonFa:
      "نشانهٔ گذشته را Did گرفته است؛ بنابراین فعل اصلی همیشه به شکل سادهٔ خود (drink) برمی‌گردد.",
    fullSentenceEn: "Did she drink some milk last night?",
  },
  {
    id: "v1-r2-q5",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "The movie ___ (not / be) interesting 3 months ago.",
    promptFa: "فعل بودن (be) را در زمان گذشته ساده منفی کنید (مخفف یا کامل).",
    cueHighlight: "The movie / interesting / 3 months ago",
    acceptedAnswers: ["wasn't", "was not"],
    itemErrorRules: [
      {
        errorCode: "r2-did-with-be",
        exactWrong: ["didn't be", "did not be", "didn't was", "did not was", "didn't"],
      },
      { errorCode: "r2-was-were-agreement", exactWrong: ["weren't", "were not"] },
      { errorCode: "r2-present-instead-of-past", exactWrong: ["isn't", "is not", "aren't"] },
    ],
    transferItemId: "v1-r2-tr-2",
    correctReasonFa:
      "در حضور صفت interesting و فاعل مفرد The movie، گذشتهٔ منفی فعل be بدون did به‌صورت wasn't / was not ساخته می‌شود.",
    fullSentenceEn: "The movie wasn't interesting 3 months ago.",
  },
  {
    id: "v1-r2-q6",
    difficulty: "hard",
    format: "word-order",
    origin: "supplementary",
    promptEn: "واژه‌ها را مرتب کنید تا پرسش صحیح گذشته ساده با فعل بودن ساخته شود:",
    promptFa: "به جایگاه فعل Were در ابتدای پرسش و نبود Did کنار صفت tired دقت کنید.",
    cueHighlight: "Were + S + Adj?",
    wordBank: ["tired", "Were", "last night", "you", "?"],
    acceptedAnswers: ["Were you tired last night?", "Were you tired last night"],
    itemErrorRules: [
      { errorCode: "r2-was-were-agreement", exactWrong: ["Was you tired last night?"] },
      { errorCode: "r2-did-with-be", exactWrong: ["Did you tired last night?"] },
    ],
    transferItemId: "v1-r2-tr-2",
    reasoningQuestionFa:
      "چرا در جملهٔ «Were you tired last night?» از Did استفاده نکردید اما در «Did she drink milk?» از Did استفاده کردید؟",
    reasoningChoicesFa: [
      "چون tired صفت است و فعل کار نداریم، اما drink فعل اصلی (کار) است",
      "چون last night فقط در جمله‌های با Were به کار می‌رود",
      "چون ضمیر you هرگز با Did در گذشته ساده نمی‌آید",
    ],
    correctReasonFa:
      "چون tired صفت است، پرسش گذشته با آوردن Were به ابتدای جمله پیش از فاعل you ساخته می‌شود (بدون Did).",
    fullSentenceEn: "Were you tired last night?",
  },
];
