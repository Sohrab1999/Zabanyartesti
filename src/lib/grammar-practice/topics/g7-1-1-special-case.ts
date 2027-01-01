/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g7-1-1]` — معرفی خود (پایه هفتم، درس ۱، صفحه ۴۹).
 * محور کاربردی: تعدد معادل‌های نام خانوادگی (`last name / family name / surname`) و شکل مخفف `What's`.
 */

import type { SpecialCaseModule } from "../types";

export const G7_1_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-1-1-sc-surname-synonyms-whats",
  titleFa: "مورد ویژه: سه معادل نام خانوادگی و شکل مخفف What's",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — درس ۱، صفحه ۴۹: اسم و فامیل و مخفف What's)",
  generalRuleFa:
    "برای پرسیدن نام و نام خانوادگی به‌طور کلی از الگوی What is your name? استفاده می‌کنیم.",
  specialConditionFa:
    "هنگام پرسیدن فقط نام خانوادگی، هر سه عبارت last name و family name و surname هم‌معنی و معتبرند؛ همچنین شکل مخفف دقیق What is برابر با What's است (با آپاستروف دقیقاً پیش از s، نه Whats و نه Whats').",
  generalLabelFa: "پرسش نام کوچک یا کامل (First name / Full name):",
  specialLabelFa: "پرسش نام خانوادگی با مخفف What's و مترادف‌ها:",
  comparisons: [
    {
      generalEn: "What is your first name? — Hassan.",
      specialEn: "What's your last name? — Lotfi.",
      noteFa: "در مثال صفحه ۴۹ کتاب، Hassan نام کوچک (first name) و Lotfi نام خانوادگی (last name) است و What's مخفف What is می‌باشد.",
      origin: "textbook",
    },
    {
      generalEn: "What is your family name? — Ahmadi.",
      specialEn: "What's your surname? — Karimi.",
      noteFa: "هر سه عبارت last name و family name و surname در انگلیسی به معنی «نام خانوادگی» هستند.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g7-1-1-sc1-diag",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "If the other person answers only with their family name «Ahmadi», which question fits accurately?",
    promptFa: "اگر پاسخ طرف مقابل فقط نام خانوادگی «Ahmadi» باشد، کدام سؤال دقیقاً مناسب است؟",
    cueHighlight: "پاسخ فقط فامیل است ← family name / last name + وجود فعل is یا 's",
    options: [
      "What is your first name?",
      "What's your family name?",
      "What your last name?",
      "What is my last name?",
    ],
    acceptedAnswers: ["What's your family name?"],
    optionErrorMap: {
      0: "g7-1-1-first-last-swap",
      2: "g7-1-1-missing-verb-is",
      3: "g7-1-1-your-my-no-shift",
    },
    correctReasonFa: "پاسخ «احمدی» نام خانوادگی است و گزینهٔ درست هم از مترادف معتبر family name استفاده کرده و هم شکل مخفف صحیح What's (شامل فعل is) را دارد.",
    fullSentenceEn: "What's your family name? — Ahmadi.",
  },
  focusedHintFa:
    "پاسخ «احمدی» فقط نام خانوادگی است؛ پس باید سؤالی را انتخاب کنی که هم فعل is یا 's داشته باشد و هم شامل last name یا مترادف آن (family name / surname) باشد.",
  consolidationItems: [
    {
      id: "g7-1-1-sc1-c1",
      difficulty: "medium",
      format: "mcq",
      origin: "supplementary",
      promptEn: "Choose the completely accurate question when the answer is only the first name «Maryam»:",
      promptFa: "برای پاسخی که فقط نام کوچک «Maryam» است، کدام سؤال کاملاً درست است؟",
      cueHighlight: "نام کوچک ← first name | مخفف درست What is ← What's",
      options: [
        "What's your last name?",
        "What your first name?",
        "What's your first name?",
        "Whats' your first name?",
      ],
      acceptedAnswers: ["What's your first name?"],
      optionErrorMap: {
        0: "g7-1-1-first-last-swap",
        1: "g7-1-1-missing-verb-is",
        3: "g7-1-1-missing-verb-is",
      },
      correctReasonFa: "«مریم» نام کوچک (first name) است و شکل مخفف درست What is با آپاستروف قبل از s به صورت What's نوشته می‌شود.",
      fullSentenceEn: "What's your first name? — Maryam.",
    },
    {
      id: "g7-1-1-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "___ your surname? — It's Ahmadi.",
      promptFa: "ابتدای پرسش نام خانوادگی را با عبارت درست (شکل کامل یا مخفف What is) پر کنید:",
      cueHighlight: "هر دو پاسخ What's و What is پذیرفته می‌شوند (بدون حذف فعل is یا آپاستروف غلط)",
      acceptedAnswers: ["what's", "what is"],
      itemErrorRules: [
        {
          errorCode: "g7-1-1-missing-verb-is",
          exactWrong: ["what", "whats", "whats'", "what'is", "w'hat is"],
          pattern: /^(?:what|whats|whats'|what'is|w'hat\s+is)$/i,
        },
      ],
      correctReasonFa: "در ابتدای پرسش نام خانوادگی، هم What's و هم What is کاملاً درست است زیرا هر دو شامل فعل is هستند.",
      fullSentenceEn: "What's your surname? — It's Ahmadi.",
    },
  ],
};
