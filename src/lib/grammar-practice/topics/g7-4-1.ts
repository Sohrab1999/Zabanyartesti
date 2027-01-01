/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-4-1]` — حرف تعریف نامعین a/an و قواعد جمع (`a / an & Plural Rules`).
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۴ (صفحه ۷۳).
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_4_1_REINFORCEMENT_ITEMS, G7_4_1_TRANSFER_ITEMS } from "./g7-4-1-extra-items";
import { G7_4_1_ITEMS } from "./g7-4-1-items";
import { G7_4_1_ERROR_RULES, G7_4_1_REMEDIATION } from "./g7-4-1-rules";
import { G7_4_1_SPECIAL_CASE } from "./g7-4-1-special-case";

export const G7_4_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-4-1",
  lessonNumber: 4,
  titleFa: "حرف تعریف نامعین a/an و قواعد جمع",
  titleEn: "a / an & Plural Rules",
  prerequisites: [
    {
      id: "g7-0-1",
      labelFa: "شناخت ۵ حرف صدادار (a, e, i, o, u) از مبحث g7-0-1",
    },
    {
      id: "g7-1-2",
      labelFa: "ساختار جمله‌های ساده با is/are و جمع اسامی از مبحث g7-1-2",
    },
  ],
  diagnosticItems: [
    {
      id: "g7-4-1-diag-1",
      promptFa: "واژهٔ apple با حرف صدادار شروع می‌شود یا حرف بی‌صدا؟",
      promptEn: "Does the word 'apple' start with a vowel letter or a consonant letter?",
      options: [
        "حرف صدادار (a — پس قبل از آن an می‌آید)",
        "حرف بی‌صدا (پس قبل از آن a می‌آید)",
      ],
      correctIndex: 0,
      explanationFa: "پنج حرف صدادار در انگلیسی (a, e, i, o, u) هستند؛ چون apple با a شروع می‌شود، حرف تعریف آن an است (an apple).",
    },
    {
      id: "g7-4-1-diag-2",
      promptFa: "در عبارت زیر (پیش از English teacher) کدام کلمه دقیقاً بلافاصله بعد از جای‌خالی قرار دارد؟",
      promptEn: "In '___ English teacher', which word comes immediately after the blank?",
      options: [
        "English (صفتِ قبل از اسم — که با E صدادار شروع می‌شود)",
        "teacher (اسمِ آخر عبارت — که با t بی‌صدا شروع می‌شود)",
      ],
      correctIndex: 0,
      explanationFa: "ملاک انتخاب a یا an همیشه حرف اول کلمه‌ای است که دقیقاً بعد از جای‌خالی می‌آید (English ← an English teacher).",
    },
  ],
  examples: [
    { en: "An apple", fa: "یک سیب", origin: "textbook", noteFa: "مثال عینی صفحه ۷۳ کتاب: an پیش از اسم مفرد صدادار." },
    { en: "An English teacher", fa: "یک معلم انگلیسی", origin: "textbook", noteFa: "مثال عینی صفحه ۷۳ کتاب: an بر اساس حرف اول صفت English." },
    { en: "family → families", fa: "خانواده → خانواده‌ها", origin: "textbook", noteFa: "مثال عینی صفحه ۷۳ کتاب: تبدیل y به ies پس از حرف بی‌صدا." },
    { en: "a book / an orange", fa: "یک کتاب / یک پرتقال", origin: "supplementary", noteFa: "مقایسهٔ سریع حرف بی‌صدا (a) در برابر حرف صدادار (an)." },
    { en: "a big apple / an old car", fa: "یک سیب بزرگ / یک ماشین قدیمی", origin: "supplementary", noteFa: "اثر صفت پیش از اسم بر انتخاب a یا an." },
    { en: "baby → babies", fa: "نوزاد → نوزادها", origin: "supplementary", noteFa: "نمونهٔ تکمیلی قاعدهٔ صامت + y ← ies." },
    { en: "boy → boys", fa: "پسر → پسرها", origin: "supplementary", noteFa: "مقایسهٔ صدادار + y که فقط s می‌گیرد (نه boies)." },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. دو نشانه را بررسی کنید: (۱) حرف اول کلمه‌ای که دقیقاً بعد از a/an آمده صدادار است یا بی‌صدا و آیا اسم مفرد است؟ (۲) در جمع بستن، حرف قبل از y بی‌صداست تا ies بگیرد یا صدادار است؟",
  errorTaxonomy: G7_4_1_ERROR_RULES,
  specialCase: G7_4_1_SPECIAL_CASE,
  remediation: G7_4_1_REMEDIATION,
  items: G7_4_1_ITEMS,
  transferItems: G7_4_1_TRANSFER_ITEMS,
  reinforcementItems: G7_4_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۳بخشی: اسم صدادار، عبارت «صفت + اسم» و جمع صامت + y",
    instructionsFa:
      "بدون نگاه به صفحه ۷۳ کتاب، سه عبارت یا جملهٔ کوتاه انگلیسی (حداقل ۳ واژه) بنویسید: (۱) یک جملهٔ کوتاه با an پیش از اسم مفرد صدادار (مانند This is an orange.)؛ (۲) یک عبارت «a/an + صفت + اسم مفرد» (مانند an old car یا a big apple)؛ (۳) یک جملهٔ کوتاه با جمع یک اسم مختوم به صامت + y (مانند There are two families. یا Iran has many cities.).",
    prompts: [
      {
        id: "g7-4-1-ret-vowel-noun",
        labelFa: "۱. یک جملهٔ کوتاه (حداقل ۳ واژه) با an پیش از اسم مفردِ صدادار (مانند This is an orange.):",
        placeholderEn: "This is an orange.",
        requiredCues: [],
        targetTense: "g7-4-1-vowel-noun-article",
      },
      {
        id: "g7-4-1-ret-adj-noun",
        labelFa: "۲. یک عبارت ۳بخشی «a/an + صفت + اسم مفرد» (مانند an old car یا a big apple):",
        placeholderEn: "an old car",
        requiredCues: [],
        targetTense: "g7-4-1-adj-noun-article",
      },
      {
        id: "g7-4-1-ret-y-plural",
        labelFa: "۳. یک جملهٔ کوتاه (حداقل ۳ واژه) با جمع اسم مختوم به صامت + y (مانند There are two families.):",
        placeholderEn: "There are two families.",
        requiredCues: [],
        targetTense: "g7-4-1-consonant-y-plural",
      },
    ],
  },
  completionRule: { minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true },
};
