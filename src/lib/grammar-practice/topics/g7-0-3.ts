/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-0-3]` — مرور ضمایر و صفات ملکی (`Pronouns & Possessives — Review`).
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۰ (مرور شروع، صفحه ۴۲).
 * سومین مبحث پایه هفتم (`۳ / ۲۱`) و سی‌ودومین مبحث ثبت‌شده در رجیستری سراسری.
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_0_3_REINFORCEMENT_ITEMS, G7_0_3_TRANSFER_ITEMS } from "./g7-0-3-extra-items";
import { G7_0_3_ITEMS } from "./g7-0-3-items";
import { G7_0_3_ERROR_RULES, G7_0_3_REMEDIATION } from "./g7-0-3-rules";
import { G7_0_3_SPECIAL_CASE } from "./g7-0-3-special-case";

export const G7_0_3_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-0-3",
  lessonNumber: 0,
  titleFa: "ضمایر و صفات ملکی — مرور (Pronouns & Possessives)",
  titleEn: "Pronouns & Possessives (Review)",
  prerequisites: [
    {
      id: "g7-0-1",
      labelFa: "شناخت الفبای انگلیسی و بزرگ‌نویسی همیشگی ضمیر I از مبحث g7-0-1",
    },
  ],
  diagnosticItems: [
    {
      id: "g7-0-3-diag-1",
      promptFa: "به جای نام «مریم» در ابتدای جمله، کدام ضمیر فاعلی (He / She / It) قرار می‌گیرد؟",
      promptEn: "Which subject pronoun replaces the name 'Maryam'?",
      options: ["She", "He", "It"],
      correctIndex: 0,
      explanationFa: "برای یک خانم (مفرد مؤنث) از ضمیر فاعلی She استفاده می‌کنیم.",
    },
    {
      id: "g7-0-3-diag-2",
      promptFa: "برای بیان «کتابِ من» دقیقاً قبل از اسم book، کدام کلمه درست است: I یا My؟",
      promptEn: "Which word completes '___ book' (my book): I or My?",
      options: ["My", "I"],
      correctIndex: 0,
      explanationFa: "چون بلافاصله بعد از جای‌خالی اسم (book) آمده است، باید از صفت ملکی My استفاده کنیم.",
    },
  ],
  examples: [
    {
      en: "What is she?",
      fa: "او چه‌کاره است؟ (مثال عینی صفحه ۴۲ کتاب — کلمهٔ شغل در سؤال با What حذف شده است).",
      origin: "textbook",
      noteFa: "نکتهٔ منبع: What برای پرسیدن شغل یا شناسایی به کار می‌رود و شغل در جملهٔ پرسشی حذف می‌شود.",
    },
    {
      en: "She is a nurse.",
      fa: "او پرستار است. (مثال عینی صفحه ۴۲ کتاب — ضمیر فاعلی She قبل از فعل is).",
      origin: "textbook",
      noteFa: "ضمیر فاعلی She جایگزین اسم مؤنث مفرد شده و پیش از فعل is آمده است.",
    },
    {
      en: "He is a student. His bag is blue.",
      fa: "او دانش‌آموز است. کیفِ او آبی است. (تفکیک ضمیر فاعلی He قبل از فعل و صفت ملکی His قبل از اسم).",
      origin: "supplementary",
      noteFa: "مثال تکمیلی همسو با جداول ۸تایی ضمایر فاعلی و صفات ملکی منبع.",
    },
    {
      en: "They are brothers. Their house is big.",
      fa: "آن‌ها برادر هستند. خانهٔ آن‌ها بزرگ است. (جفت جمع They قبل از فعل ↔ Their قبل از اسم).",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای تثبیت ضمایر و صفات ملکی جمع.",
    },
    {
      en: "What is he? He is a teacher.",
      fa: "او چه‌کاره است؟ او معلم است. (تمرین سؤال و پاسخ شغلی با What و ضمیر مذکر He).",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای کاربرد هم‌زمان What و ضمیر فاعلی.",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما در الگوی خطاهای شناخته‌شده قرار نگرفت. بدون نگرانی یک بار دیگر بررسی کنید: آیا جای‌خالی قبل از فعل جمله است (که ضمیر فاعلی مثل I, He, She, They می‌خواهد) یا دقیقاً قبل از اسم است (که صفت ملکی مثل My, His, Her, Their می‌خواهد)؟ یادآوری شفاف: درس ۰ در بانک تست کتاب سؤالی ندارد و تمرین‌های این مبحث بر پایهٔ جداول صفحه ۴۲ و مثال‌های تکمیلی طراحی شده‌اند.",
  errorTaxonomy: G7_0_3_ERROR_RULES,
  specialCase: G7_0_3_SPECIAL_CASE,
  remediation: G7_0_3_REMEDIATION,
  items: G7_0_3_ITEMS,
  transferItems: G7_0_3_TRANSFER_ITEMS,
  reinforcementItems: G7_0_3_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: جفت ضمیر فاعلی و صفت ملکی + سؤال و پاسخ شغلی با What",
    instructionsFa:
      "بدون نگاه به جدول صفحه ۴۲ دو مورد زیر را بنویسید: (۱) یک جفت جملهٔ تازه شامل ضمیر فاعلی قبل از فعل و صفت ملکی متناظر قبل از اسم (مانند جفت They are students و Their teacher is kind)؛ (۲) یک پرسش کوتاه شغلی با What (بدون آوردن شغل داخل سؤال) و پاسخ آن با ضمیر فاعلی.",
    prompts: [
      {
        id: "g7-0-3-ret-pair",
        labelFa: "۱. جفت جملهٔ ترکیبی ضمیر فاعلی + صفت ملکی (مانند الگوی زیر):",
        placeholderEn: "They are students. Their teacher is kind.",
        requiredCues: [],
        targetTense: "g7-0-3-pronoun-possessive-pair",
      },
      {
        id: "g7-0-3-ret-what",
        labelFa: "۲. پرسش و پاسخ شغلی کوتاه با What (بدون آوردن عنوان شغل داخل سؤال):",
        placeholderEn: "What is he? He is a teacher.",
        requiredCues: [],
        targetTense: "g7-0-3-what-job-qa",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 3, requireSpecialCase: true },
};
