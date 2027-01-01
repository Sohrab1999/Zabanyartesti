/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-5-3]` — زمان حال استمراری و صفت (`Present Continuous & Adjectives`).
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۵ (صفحات ۸۱ تا ۸۳).
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_5_3_REINFORCEMENT_ITEMS, G7_5_3_TRANSFER_ITEMS } from "./g7-5-3-extra-items";
import { G7_5_3_ITEMS } from "./g7-5-3-items";
import { G7_5_3_ERROR_RULES, G7_5_3_REMEDIATION } from "./g7-5-3-rules";
import { G7_5_3_SPECIAL_CASE } from "./g7-5-3-special-case";

export const G7_5_3_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-5-3",
  lessonNumber: 5,
  titleFa: "زمان حال استمراری و صفت",
  titleEn: "Present Continuous & Adjectives",
  prerequisites: [
    { id: "g7-1-2", labelFa: "انتخاب درست افعال کمکی am / is / are برای فاعل‌ها از مبحث g7-1-2" },
    { id: "g7-4-1", labelFa: "کاربرد a/an پیش از صفت و اسم مفرد شمارش‌پذیر از مبحث g7-4-1" },
    { id: "g7-5-1", labelFa: "نام پوشاک و توصیف آن‌ها در درس ۵ از مبحث g7-5-1" },
  ],
  diagnosticItems: [
    {
      id: "g7-5-3-diag-1",
      promptFa: "در عبارت فارسی «یک ماشین آبی»، آیا در انگلیسی اول رنگ می‌آید یا اسم ماشین؟",
      promptEn: "In English, does the color come before or after the noun in 'a blue car'?",
      options: [
        "اول رنگ (صفت) و سپس اسم: a blue car",
        "اول اسم و سپس رنگ مانند فارسی: a car blue",
      ],
      correctIndex: 0,
      explanationFa: "در انگلیسی برعکس فارسی، صفت و رنگ همیشه پیش از اسم قرار می‌گیرند: a blue car.",
    },
    {
      id: "g7-5-3-diag-2",
      promptFa: "برای ضمیر She کدام فعل to be (am / is / are) را انتخاب می‌کنیم؟",
      promptEn: "Which form of 'to be' do we choose for the pronoun 'She'?",
      options: [
        "is (برای اسم مفرد و ضمایر سوم شخص مفرد)",
        "are (برای اسم‌های جمع و ضمایر جمع)",
      ],
      correctIndex: 0,
      explanationFa: "مطابق جدول صفحه ۸۱ کتاب، برای اسم مفرد و ضمایر سوم شخص مفرد (He / She / It) از is استفاده می‌کنیم.",
    },
  ],
  examples: [
    {
      en: "She is wearing a brown scarf now.",
      fa: "او (مؤنث) الان یک شال قهوه‌ای پوشیده است.",
      origin: "textbook",
      noteFa: "مثال اصلی صفحه ۸۱ کتاب: ساختار کامل حال استمراری + رنگ پیش از اسم.",
    },
    {
      en: "You have a blue car.",
      fa: "تو یک ماشین آبی داری.",
      origin: "textbook",
      noteFa: "مثال صفحه ۸۳ کتاب: قرارگیری صفت رنگ blue پیش از اسم car.",
    },
    {
      en: "They are short.",
      fa: "آنها کوتاه‌قد هستند.",
      origin: "textbook",
      noteFa: "مثال صفحه ۸۳ کتاب: کاربرد صفت به‌تنهایی پس از to be (بدون a و بدون s جمع).",
    },
    {
      en: "Yellow / Green / Pink / Blue / Red / Grey / Brown",
      fa: "زرد / سبز / صورتی / آبی / قرمز / خاکستری / قهوه‌ای",
      origin: "textbook",
      noteFa: "۷ رنگ اصلی کتاب در درس ۵ که همگی به‌عنوان صفت پیش از اسم می‌آیند.",
    },
    {
      en: "I am reading a book now.",
      fa: "من الان دارم یک کتاب می‌خوانم.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی حال استمراری با فعل بدون تغییر املایی read.",
    },
    {
      en: "He is wearing a green shirt.",
      fa: "او یک پیراهن سبز پوشیده است.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی ترکیب حال استمراری و رنگ پیش از پوشاک.",
    },
    {
      en: "He is a tall boy.",
      fa: "او یک پسر قدبلند است.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: صفت ظاهری tall پیش از اسم مفرد boy همراه با حرف تعریف a.",
    },
    {
      en: "She is young.",
      fa: "او جوان است.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: صفت ظاهری young به‌تنهایی پس از فعل is بدون a.",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. سه نشانه را بررسی کنید: (۱) آیا فعل کمکی هماهنگ am/is/are متناسب با فاعل آمده است؟ (۲) آیا در حال استمراری به آخر فعل اصلی پسوند ing اضافه شده است؟ (۳) آیا صفت یا رنگ پیش از اسم و بدون s جمع نوشته شده است؟",
  errorTaxonomy: G7_5_3_ERROR_RULES,
  specialCase: G7_5_3_SPECIAL_CASE,
  remediation: G7_5_3_REMEDIATION,
  items: G7_5_3_ITEMS,
  transferItems: G7_5_3_TRANSFER_ITEMS,
  reinforcementItems: G7_5_3_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: توصیف لباس در حال پوشیدن و توصیف قد یا سن با to be",
    instructionsFa:
      "بدون نگاه به صفحات ۸۱ تا ۸۳ کتاب، دو جملهٔ کوتاه انگلیسی (هر کدام حداقل ۳ واژه) بنویسید: (۱) یک جملهٔ حال استمراری دربارهٔ لباسی که کسی همین الان پوشیده است با رنگ پیش از اسم پوشاک (مانند He is wearing a green shirt now.)؛ (۲) یک جمله دربارهٔ قد یا سن او با فعل to be و یکی از صفات tall / short / young / old (مانند She is young. یا He is a tall boy.).",
    prompts: [
      {
        id: "g7-5-3-ret-wearing",
        labelFa: "۱. جملهٔ حال استمراری دربارهٔ لباسی که کسی همین الان پوشیده است با رنگ قبل از اسم (مانند He is wearing a green shirt now.):",
        placeholderEn: "He is wearing a green shirt now.",
        requiredCues: [],
        targetTense: "g7-5-3-wearing-now-description",
      },
      {
        id: "g7-5-3-ret-appearance",
        labelFa: "۲. جملهٔ توصیف قد یا سن با to be و صفت (tall / short / young / old) بدون a در نبود اسم (مانند She is young.):",
        placeholderEn: "She is young.",
        requiredCues: [],
        targetTense: "g7-5-3-appearance-to-be-description",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
