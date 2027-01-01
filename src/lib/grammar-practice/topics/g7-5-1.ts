/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-5-1]` — اشیای دوقسمتی همیشه جمع (`Always-Plural Pair Items`).
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۵ (صفحه ۸۲).
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_5_1_REINFORCEMENT_ITEMS, G7_5_1_TRANSFER_ITEMS } from "./g7-5-1-extra-items";
import { G7_5_1_ITEMS } from "./g7-5-1-items";
import { G7_5_1_ERROR_RULES, G7_5_1_REMEDIATION } from "./g7-5-1-rules";
import { G7_5_1_SPECIAL_CASE } from "./g7-5-1-special-case";

export const G7_5_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-5-1",
  lessonNumber: 5,
  titleFa: "اشیای دوقسمتی همیشه جمع",
  titleEn: "Always-Plural Pair Items",
  prerequisites: [
    {
      id: "g7-1-2",
      labelFa: "کاربرد فعل جمع are در برابر is از مبحث g7-1-2",
    },
    {
      id: "g7-2-1",
      labelFa: "صفات اشارهٔ جمع these و those در برابر this و that از مبحث g7-2-1",
    },
    {
      id: "g7-4-1",
      labelFa: "ممنوعیت کاربرد a/an پیش از اسم‌های جمع از مبحث g7-4-1",
    },
  ],
  diagnosticItems: [
    {
      id: "g7-5-1-diag-1",
      promptFa: "در فارسی می‌گوییم «یک عینک» یا «شلوار من آبی است»؛ آیا glasses و trousers در انگلیسی مفردند یا جمع؟",
      promptEn: "Are 'glasses' and 'trousers' singular or plural in English?",
      options: [
        "جمع (همیشه با s/es پایانی و فعل جمع می‌آیند)",
        "مفرد (با a و فعل مفرد is می‌آیند)",
      ],
      correctIndex: 0,
      explanationFa: "اشیای دوقسمتی صفحه ۸۲ مانند glasses و trousers در انگلیسی همیشه جمع به کار می‌روند.",
    },
    {
      id: "g7-5-1-diag-2",
      promptFa: "برای اسم‌های همیشه جمع مانند shoes و glasses در انگلیسی از فعل is استفاده می‌کنیم یا are؟",
      promptEn: "Do we use 'is' or 'are' with always-plural items like 'shoes' and 'glasses'?",
      options: [
        "are (فعل جمع برای اسم‌های دوقسمتی)",
        "is (فعل مفرد مطابق ترجمهٔ فارسی)",
      ],
      correctIndex: 0,
      explanationFa: "چون این پوشاک همیشه جمع هستند، فعل آن‌ها نیز همیشه جمع (are) و صفت اشارهٔ آن‌ها these/those است.",
    },
  ],
  examples: [
    {
      en: "shoes / sandals / socks / gloves",
      fa: "کفش‌ها / صندل‌ها / جوراب‌ها / دستکش‌ها",
      origin: "textbook",
      noteFa: "۴ واژهٔ نخست فهرست صفحه ۸۲ کتاب (اشیای دوقسمتی همیشه جمع).",
    },
    {
      en: "glasses / pants / trousers",
      fa: "عینک / شلوار / شلوار",
      origin: "textbook",
      noteFa: "۳ واژهٔ بعدی فهرست صفحه ۸۲ کتاب (با وجود ترجمهٔ مفرد فارسی، در انگلیسی همیشه جمع‌اند).",
    },
    {
      en: "His glasses are black.",
      fa: "عینک او مشکی است.",
      origin: "supplementary",
      noteFa: "مثال جمله‌ای تکمیلی: کاربرد فعل جمع are برای glasses.",
    },
    {
      en: "These trousers are blue.",
      fa: "این شلوار آبی است.",
      origin: "supplementary",
      noteFa: "مثال جمله‌ای تکمیلی: هماهنگی صفت اشارهٔ جمع These و فعل are با trousers.",
    },
    {
      en: "She is wearing white socks.",
      fa: "او جوراب سفید پوشیده است.",
      origin: "supplementary",
      noteFa: "مثال جمله‌ای تکمیلی: حفظ s جمع بدون a پیش از socks.",
    },
    {
      en: "I need a pair of shoes.",
      fa: "من به یک جفت کفش نیاز دارم.",
      origin: "supplementary",
      noteFa: "نکتهٔ تکمیلی: شمارش یک جفت با عبارت a pair of + شکل جمع پوشاک.",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. سه نشانه را بررسی کنید: (۱) آیا شیء دوقسمتی است و پسوند s/es پایانی را حفظ کرده؟ (۲) آیا a/an پیش از آن نیامده (مگر با نکتهٔ تکمیلی a pair of)؟ (۳) آیا فعل جمع are و صفت اشارهٔ these/those به کار رفته است؟",
  errorTaxonomy: G7_5_1_ERROR_RULES,
  specialCase: G7_5_1_SPECIAL_CASE,
  remediation: G7_5_1_REMEDIATION,
  items: G7_5_1_ITEMS,
  transferItems: G7_5_1_TRANSFER_ITEMS,
  reinforcementItems: G7_5_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: توصیف gloves و sandals با رنگ و فعل جمع are",
    instructionsFa:
      "بدون نگاه به صفحه ۸۲ کتاب، دو جملهٔ کوتاه انگلیسی (هر کدام حداقل ۳ واژه) برای توصیف دو پوشاک دوقسمتی بنویسید: (۱) یک جمله برای توصیف gloves با یک رنگ و فعل are (مانند My gloves are brown.)؛ (۲) یک جمله برای توصیف sandals با یک رنگ و فعل are (مانند Those blue sandals are nice.).",
    prompts: [
      {
        id: "g7-5-1-ret-gloves",
        labelFa: "۱. جملهٔ توصیفی برای دستکش‌ها (gloves) با یک رنگ و فعل جمع are (مانند My gloves are brown.):",
        placeholderEn: "My gloves are brown.",
        requiredCues: [],
        targetTense: "g7-5-1-pair-item-gloves-description",
      },
      {
        id: "g7-5-1-ret-sandals",
        labelFa: "۲. جملهٔ توصیفی برای صندل‌ها (sandals) با یک رنگ و فعل جمع are (مانند Those blue sandals are nice.):",
        placeholderEn: "Those blue sandals are nice.",
        requiredCues: [],
        targetTense: "g7-5-1-pair-item-sandals-description",
      },
    ],
  },
  completionRule: { minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true },
};
