/**
 * چرخهٔ ۶مرحله‌ای استثنای منبع مبحث `[g7-2-3]` — مالکیت اسم جمعِ `s`-دار (`s'`) در برابر مفرد (`'s`).
 * پایه هفتم · درس ۲ · صفحه ۵۵ جزوه (خط ۳۳۵ `src/data/grade-7/grammar.ts`).
 */

import type { SpecialCaseModule } from "../types";

export const G7_2_3_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-2-3-sc-plural-s-apostrophe",
  titleFa: "مورد ویژه: جایگاه آپاستروف در مالکیت اسم جمعِ s-دار (s') در برابر مفرد ('s)",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — درس ۲، صفحه ۵۵: Student's name در برابر Students' names)",
  generalRuleFa:
    "برای نشان دادن مالکیت جانداران مفرد (یک نفر)، آپاستروف و s را به آخر اسم مالک اضافه می‌کنیم (مانند Student's name = اسم یک دانش‌آموز).",
  specialConditionFa:
    "اگر اسم مالک جمع باشد و خودش به حرف s ختم شود، دیگر s دوم اضافه نمی‌کنیم و فقط علامت آپاستروف را دقیقاً بعد از s جمع قرار می‌دهیم (مانند Students' names = اسامی دانش‌آموزان).",
  generalLabelFa: "مالک مفرد ('s):",
  specialLabelFa: "مالک جمعِ s-دار (s'):",
  comparisons: [
    {
      generalEn: "the student's name",
      specialEn: "the students' names",
      noteFa: "در مفرد آپاستروف پیش از s می‌آید، اما در جمعِ s-دار آپاستروف دقیقاً پس از s قرار می‌گیرد.",
      origin: "textbook",
    },
    {
      generalEn: "teacher's book",
      specialEn: "teachers' class (NOT teachers's class)",
      noteFa: "با جمعِ teachers دیگر s دوم اضافه نمی‌شود؛ صورت teachers's نادرست است.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g7-2-3-sc1-diag",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the correct possessive form for 'کلاسِ معلمان' (plural teachers):",
    promptFa: "کدام گزینه شکل درست «کلاسِ معلمان» (چند معلم) است؟",
    cueHighlight: "معلمان جمعِ s-دار است (teachers) ← فقط آپاستروف پس از s",
    options: ["teachers' class", "teacher's class", "teachers's class", "class's teachers"],
    acceptedAnswers: ["teachers' class"],
    optionErrorMap: {
      1: "g7-2-3-plural-apostrophe-position",
      2: "g7-2-3-plural-apostrophe-position",
      3: "g7-2-3-possessive-order-persian",
    },
    correctReasonFa: "چون معلمان جمع است و teachers به s ختم می‌شود، فقط آپاستروف بعد از s می‌آید: teachers' class.",
    fullSentenceEn: "teachers' class",
  },
  focusedHintFa:
    "واژهٔ «معلمان» جمع است (teachers) و خودش به s ختم می‌شود؛ پس s دوم را حذف کن و آپاستروف را دقیقاً پس از s بگذار: teachers' class.",
  consolidationItems: [
    {
      id: "g7-2-3-sc1-c1",
      difficulty: "medium",
      format: "mcq",
      origin: "supplementary",
      promptEn: "Choose the correct possessive form for 'کیفِ پسران' (plural boys):",
      promptFa: "شکل درست «کیفِ پسران» (چند پسر) به انگلیسی کدام است؟",
      cueHighlight: "پسران (boys) جمعِ s-دار ← the boys' bags",
      options: ["the boy's bags", "the boys' bags", "the boys's bags", "the bags' boys"],
      acceptedAnswers: ["the boys' bags"],
      optionErrorMap: {
        0: "g7-2-3-plural-apostrophe-position",
        2: "g7-2-3-plural-apostrophe-position",
        3: "g7-2-3-possessive-order-persian",
      },
      correctReasonFa: "برای مالک جمع boys، آپاستروف دقیقاً پس از s قرار می‌گیرد و s اضافه ندارد: the boys' bags.",
      fullSentenceEn: "the boys' bags",
    },
    {
      id: "g7-2-3-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "This is the ___ room. (اتاقِ معلمان — teachers)",
      promptFa: "شکل مالکیت جمع کلمهٔ teachers را در جای‌خالی بنویسید:",
      cueHighlight: "teachers به s ختم می‌شود ← فقط آپاستروف پس از s",
      acceptedAnswers: ["teachers'"],
      itemErrorRules: [
        {
          errorCode: "g7-2-3-plural-apostrophe-position",
          exactWrong: ["teacher's", "teachers's", "teachers", "teacher"],
          pattern: /^(?:teacher's|teachers's|teachers|teacher)$/i,
        },
      ],
      correctReasonFa: "چون teachers اسم جمع s-دار است، بدون افزودن s دوم فقط آپاستروف پس از s می‌گذاریم: teachers' room.",
      fullSentenceEn: "This is the teachers' room.",
    },
  ],
};
