/**
 * ۵ تمرین اصلی نخست (`q1..q5`) برای مبحث [g12-1-4] (`grade-12:g12-1-4`):
 * شامل ۴ تست عینی و رسمی درس ۱ (`QUESTIONS_LESSON_1` خطوط ۵۷، ۵۸، ۶۱، ۶۴) و تمرین تشریحی `for` از خط ۹۸۸ منبع.
 */

import type { PracticeItem } from "../types";

export const G12_1_4_CORE_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-1-4-q1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "The grammar test on conditional sentences was very long, ________ it took a long time to finish.",
    promptFa: "تست رسمی درس ۱ پایه دوازدهم (صفحهٔ ۴۹): رابطهٔ «علت ← نتیجه» را با حرف ربط همپایه‌ساز درست کامل کنید:",
    cueHighlight: "آزمون بسیار طولانی بود (علت) ← تمام کردن آن زمان زیادی برد (نتیجه) ← so",
    options: ["but", "so", "while", "or"],
    acceptedAnswers: ["so"],
    optionErrorMap: {
      0: "g12-1-4-so-for-direction-swap",
      2: "g12-1-4-so-for-direction-swap",
      3: "g12-1-4-so-for-direction-swap",
    },
    correctReasonFa: "تست رسمی خط ۵۷ درس ۱: جملهٔ دوم نتیجهٔ طولانی بودن آزمون است؛ پس «so» (بنابراین) درست است.",
    fullSentenceEn: "The grammar test on conditional sentences was very long, so it took a long time to finish.",
  },
  {
    id: "g12-1-4-q2",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "We should do a lot of homework, ________ we don't have enough time.",
    promptFa: "تست رسمی درس ۱ پایه دوازدهم (صفحهٔ ۴۹): رابطهٔ تضاد میان دو جملهٔ مستقل را کامل کنید:",
    cueHighlight: "تکلیف زیاد داریم ↔ زمان کافی نداریم (تضاد ← but)",
    options: ["since", "or", "so", "but"],
    acceptedAnswers: ["but"],
    optionErrorMap: {
      0: "g12-1-4-so-for-direction-swap",
      1: "g12-1-4-so-for-direction-swap",
      2: "g12-1-4-so-for-direction-swap",
    },
    correctReasonFa: "تست رسمی خط ۵۸ درس ۱: میان زیاد بودن تکلیف و کمبود وقت رابطهٔ تضاد وجود دارد، پس «but» صحیح است.",
    fullSentenceEn: "We should do a lot of homework, but we don't have enough time.",
  },
  {
    id: "g12-1-4-q3",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "Raman bought apples, oranges, carrots, lemons, ________ potatoes from the market in the city center.",
    promptFa: "تست رسمی درس ۱ پایه دوازدهم (صفحهٔ ۴۹): برای افزودن آخرین مورد یک فهرست هم‌جنس کدام حرف ربط مناسب است؟",
    cueHighlight: "فهرست موارد هم‌جنس (apples, oranges, carrots, lemons, ___ potatoes) ← and",
    options: ["Where", "so", "and", "nor"],
    acceptedAnswers: ["and"],
    optionErrorMap: {
      0: "g12-1-4-correlative-mismatch",
      1: "g12-1-4-so-for-direction-swap",
      3: "g12-1-4-nor-no-inversion",
    },
    correctReasonFa: "تست رسمی خط ۶۱ درس ۱: برای افزودن آیتم پایانی یک فهرست مثبت از «and» استفاده می‌شود.",
    fullSentenceEn: "Raman bought apples, oranges, carrots, lemons, and potatoes from the market in the city center.",
  },
  {
    id: "g12-1-4-q4",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "My brother was upset, ___ he had lost all his money.",
    promptFa: "مثال رسمی خط ۹۸۸ کتاب: جای خالی را با حرف ربط همپایه‌سازِ بیانگر «دلیل» (هم‌معنای because در FANBOYS) پر کنید:",
    cueHighlight: "ناراحت بود (نتیجه) ← تمام پولش را گم کرده بود (دلیل) ← for",
    acceptedAnswers: ["for"],
    itemErrorRules: [
      { errorCode: "g12-1-4-so-for-direction-swap", exactWrong: ["so", "but", "or", "yet", "because"], pattern: /^(?:so|but|or|yet|because)$/i },
      { errorCode: "g12-1-4-comma-after-fanboys", exactWrong: ["for,"], pattern: /^for,$/i },
    ],
    correctReasonFa: "طبق خط ۹۸۸ منبع، بند دوم دلیل ناراحتی برادر را بیان می‌کند؛ در گروه FANBOYS برای دلیل از «for» استفاده می‌کنیم (نه so).",
    fullSentenceEn: "My brother was upset, for he had lost all his money.",
  },
  {
    id: "g12-1-4-q5",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "I am going to do my homework, ________ take a shower as soon as I get home from school.",
    promptFa: "تست رسمی درس ۱ پایه دوازدهم (صفحهٔ ۴۹): برای بیان انتخاب میان دو کار جایگزین کدام گزینه درست است؟",
    cueHighlight: "انتخاب میان دو کار (تکلیف انجام دهم یا دوش بگیرم) ← or",
    options: ["yet", "but", "so", "or"],
    acceptedAnswers: ["or"],
    optionErrorMap: {
      0: "g12-1-4-so-for-direction-swap",
      1: "g12-1-4-so-for-direction-swap",
      2: "g12-1-4-so-for-direction-swap",
    },
    correctReasonFa: "تست رسمی خط ۶۴ درس ۱: حرف ربط «or» برای نمایش دو انتخاب جایگزین به کار می‌رود.",
    fullSentenceEn: "I am going to do my homework, or take a shower as soon as I get home from school.",
  },
];
