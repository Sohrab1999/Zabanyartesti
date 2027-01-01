/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g7-2-2]` — کلمه پرسشی `Who` و فعل کمکی `Can` (پایه هفتم، درس ۲، صفحه ۵۴).
 * محور منبع‌دار (خطوط ۲۸۸ و ۲۹۳): حذف کامل فاعل با `Who` و بی‌تغییر ماندن `can + V1` حتی برای سوم‌شخص مفرد.
 */

import type { SpecialCaseModule } from "../types";

export const G7_2_2_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-2-2-sc-who-subject-drop-and-can-base",
  titleFa: "مورد ویژه: حذف فاعل با Who و بی‌تغییر ماندن فعل بعد از can حتی برای He / She / Saro",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — درس ۲، صفحه ۵۴: نکات Who و Can)",
  generalRuleFa:
    "در بسیاری از جمله‌های انگلیسی ممکن است فعل برای سوم‌شخص مفرد (He / She) تغییر کند یا برای ساخت سؤال جای فاعل و فعل عوض شود.",
  specialConditionFa:
    "در این مبحث دو قانون طلایی وجود دارد: (۱) در سؤال فاعلی با Who فاعل جمله به طور کامل حذف می‌شود و Who دقیقاً جای آن می‌نشیند؛ (۲) پس از فعل کمکی can حتی برای He، She یا اسم یک نفر مانند Saro و Mina، فعل اصلی همیشه ساده (V1) می‌ماند و هیچ -s، -ing یا to نمی‌گیرد.",
  generalLabelFa: "الگوی سالم و درست:",
  specialLabelFa: "تلهٔ رایج (نادرست):",
  comparisons: [
    {
      generalEn: "Saro can play football.",
      specialEn: "NOT Saro can plays / NOT can to play",
      noteFa: "با وجود اینکه Saro یک نفر است، چون فعل کمکی can در جمله آمده، فعل اصلی (play) بدون هیچ پسوند -s و بدون to می‌آید.",
      origin: "textbook",
    },
    {
      generalEn: "Hani is a doctor. -> Who is a doctor?",
      specialEn: "NOT Who Hani is a doctor?",
      noteFa: "وقتی دربارهٔ فاعل (Hani) با Who می‌پرسیم، نام فاعل را حذف می‌کنیم تا کنار Who تکرار نشود.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g7-2-2-sc1-diag",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the grammatically correct sentence with can:",
    promptFa: "کدام جمله با فعل کمکی can برای فاعل He کاملاً درست است؟",
    cueHighlight: "پس از can حتی برای He فعل اصلی همیشه ساده (V1) است ← swim",
    options: ["He can swims.", "He can to swim.", "He can swim.", "He can swimming."],
    acceptedAnswers: ["He can swim."],
    optionErrorMap: {
      0: "g7-2-2-verb-inflected-after-can",
      1: "g7-2-2-verb-inflected-after-can",
      3: "g7-2-2-verb-inflected-after-can",
    },
    correctReasonFa: "پس از فعل کمکی can هیچ -s، هیچ to و هیچ -ing به فعل اصلی اضافه نمی‌شود؛ بنابراین He can swim. تنها جملهٔ درست است.",
    fullSentenceEn: "He can swim.",
  },
  focusedHintFa:
    "به حضور can پیش از فعل نگاه کن: پس از can حتی برای He هرگز به فعل -s، -ing یا to اضافه نمی‌کنیم؛ شکل سادهٔ فعل یعنی swim را انتخاب کن.",
  consolidationItems: [
    {
      id: "g7-2-2-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Mina can ___ a bike. (ride)",
      promptFa: "شکل درست فعل ride را پس از can در جای‌خالی بنویسید:",
      cueHighlight: "فعل کمکی can + شکل سادهٔ فعل (V1) ← ride",
      acceptedAnswers: ["ride"],
      itemErrorRules: [
        {
          errorCode: "g7-2-2-verb-inflected-after-can",
          exactWrong: ["rides", "riding", "to ride", "rode"],
          pattern: /^(?:rides|riding|to\s+ride|rode)$/i,
        },
      ],
      correctReasonFa: "بعد از can حتی برای فاعل مفرد Mina فعل به شکل ساده (ride) می‌آید و پسوند -s یا -ing نمی‌گیرد.",
      fullSentenceEn: "Mina can ride a bike.",
    },
    {
      id: "g7-2-2-sc1-c2",
      difficulty: "medium",
      format: "mcq",
      origin: "supplementary",
      promptEn: "Mrs. Karimi is our teacher. -> Make a question with Who:",
      promptFa: "کدام گزینه تبدیل درست جملهٔ Mrs. Karimi is our teacher. به سؤال فاعلی با Who است؟",
      cueHighlight: "حذف کامل فاعل (Mrs. Karimi) و قرار دادن Who در جایگاه فاعل",
      options: [
        "Who Mrs. Karimi is our teacher?",
        "Who is our teacher?",
        "What is our teacher?",
        "Who is Mrs. Karimi our teacher?",
      ],
      acceptedAnswers: ["Who is our teacher?"],
      optionErrorMap: {
        0: "g7-2-2-who-keeps-subject",
        2: "g7-2-2-who-vs-what",
        3: "g7-2-2-who-keeps-subject",
      },
      correctReasonFa: "برای ساخت سؤال با Who، فاعل جمله (Mrs. Karimi) را کاملاً حذف می‌کنیم و Who را به جای آن می‌گذاریم: Who is our teacher?",
      fullSentenceEn: "Who is our teacher?",
    },
  ],
};
