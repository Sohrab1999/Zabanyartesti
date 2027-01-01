/**
 * تمرین‌های تقویتی (`ref-1..2`) و انتقالی (`tr-1..2`) برای مبحث [g12-1-4] (`grade-12:g12-1-4`):
 * - `ref-1`: تقابل جهت علت و معلول در `so` (خط ۹۷۹) و `for` (خط ۹۸۹)
 * - `ref-2`: جایگاه استاندارد کاما پیش از FANBOYS (خط ۹۷۷ منبع؛ تلهٔ `so,`)
 * - `tr-1`: تست رسمی درس ۱ (`QUESTIONS_LESSON_1` خط ۵۹) با تضاد `but`
 * - `tr-2`: جفت ربطی `both ... and` (خط ۱۰۴۵ منبع)
 */

import type { PracticeItem } from "../types";

export const G12_1_4_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-1-4-ref-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "(a) Saeed studied a lot for the exam, ___ he passed it. / (b) He is heavy, ___ he has too many cakes and biscuits.",
    promptFa: "تمرین تقویتی ۱ (خطوط ۹۷۹ و ۹۸۹ منبع): جفت درست برای تفکیک جهت «نتیجه (so)» و «دلیل (for)» را انتخاب کنید:",
    cueHighlight: "(a) علت ← نتیجه (so) | (b) نتیجه ← دلیل (for = because)",
    options: ["so / for", "for / so", "so / so", "for / for"],
    acceptedAnswers: ["so / for"],
    optionErrorMap: {
      1: "g12-1-4-so-for-direction-swap",
      2: "g12-1-4-so-for-direction-swap",
      3: "g12-1-4-so-for-direction-swap",
    },
    correctReasonFa: "در (a) قبول شدن نتیجهٔ درس خواندن است (so) و در (b) خوردن بیش از حد کیک و بیسکویت دلیل اضافه‌وزن است (for).",
    fullSentenceEn: "Saeed studied a lot for the exam, so he passed it. / He is heavy, for he has too many cakes and biscuits.",
  },
  {
    id: "g12-1-4-ref-2",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the exact punctuation and conjunction (line 977): He was very hungry ________ he ate all the food.",
    promptFa: "تمرین تقویتی ۲ (نقطه‌گذاری استاندارد نگارش): جایگاه دقیق کاما همراه حرف ربط نتیجه را انتخاب کنید:",
    cueHighlight: "کاما همیشه «پیش از» حرف ربط FANBOYS می‌آید (نه بعد از آن)",
    options: [", so", "so,", ", for", "for,"],
    acceptedAnswers: [", so"],
    optionErrorMap: {
      1: "g12-1-4-comma-after-fanboys",
      2: "g12-1-4-so-for-direction-swap",
      3: "g12-1-4-comma-after-fanboys",
    },
    correctReasonFa: "در جملهٔ مرکب، میان دو جملهٔ کامل ابتدا کاما و سپس حرف ربط «so» می‌آید: «He was very hungry, so he ate all the food.»",
    fullSentenceEn: "He was very hungry, so he ate all the food.",
  },
];

export const G12_1_4_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-1-4-tr-1",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "Our English teacher is a very strict person, ________ all of the students really like him.",
    promptFa: "تمرین انتقالی ۱ (تست رسمی خط ۵۹ درس ۱، صفحهٔ ۴۹): رابطهٔ تضاد را با حرف ربط صحیح کامل کنید:",
    cueHighlight: "بسیار سخت‌گیر است ↔ همهٔ دانش‌آموزان واقعاً دوستش دارند ← تضاد (but)",
    options: ["when", "but", "so", "or"],
    acceptedAnswers: ["but"],
    optionErrorMap: {
      0: "g12-1-4-so-for-direction-swap",
      2: "g12-1-4-so-for-direction-swap",
      3: "g12-1-4-so-for-direction-swap",
    },
    correctReasonFa: "تست رسمی خط ۵۹ درس ۱: میان سخت‌گیری معلم و علاقهٔ زیاد دانش‌آموزان تضاد وجود دارد، پس «but» درست است.",
    fullSentenceEn: "Our English teacher is a very strict person, but all of the students really like him.",
  },
  {
    id: "g12-1-4-tr-2",
    difficulty: "hard",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "I'll have both the cheesecake ___ the hot chocolate.",
    promptFa: "تمرین انتقالی ۲ (مثال خط ۱۰۴۵ منبع): زوج دقیق حرف ربط جفتی «both ... ___» را بنویسید:",
    cueHighlight: "جفت ثابت کتاب (خط ۱۰۳۱ و ۱۰۴۵): both ... and",
    acceptedAnswers: ["and"],
    itemErrorRules: [
      { errorCode: "g12-1-4-correlative-mismatch", exactWrong: ["or", "nor", "but", "with"], pattern: /^(?:or|nor|but|with)$/i },
    ],
    correctReasonFa: "در حروف ربط جفتی، همراه «both» همواره «and» به کار می‌رود (نه or یا with).",
    fullSentenceEn: "I'll have both the cheesecake and the hot chocolate.",
  },
];
