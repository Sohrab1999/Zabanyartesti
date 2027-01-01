/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-4-2]` — سؤالی کردن `to be`، پاسخ کوتاه و مالکیت `'s`.
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۴ (صفحه ۷۳).
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_4_2_REINFORCEMENT_ITEMS, G7_4_2_TRANSFER_ITEMS } from "./g7-4-2-extra-items";
import { G7_4_2_ITEMS } from "./g7-4-2-items";
import { G7_4_2_ERROR_RULES, G7_4_2_REMEDIATION } from "./g7-4-2-rules";
import { G7_4_2_SPECIAL_CASE } from "./g7-4-2-special-case";

export const G7_4_2_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-4-2",
  lessonNumber: 4,
  titleFa: "سوالی کردن، پاسخ کوتاه و مالکیت با 's",
  titleEn: "Questions, Short Answers & Possessive 's",
  prerequisites: [
    {
      id: "g7-1-2",
      labelFa: "کاربرد فعل to be (am / is / are) در جمله از مبحث g7-1-2",
    },
    {
      id: "g7-2-1",
      labelFa: "کاربرد this و that برای اشاره به افراد و اشیاء از مبحث g7-2-1",
    },
    {
      id: "g7-2-3",
      labelFa: "آشنایی اولیه با مالکیت جانداران با 's از درس ۲",
    },
  ],
  diagnosticItems: [
    {
      id: "g7-4-2-diag-1",
      promptFa: "در جملهٔ That is your father. فعل to be کدام کلمه است؟",
      promptEn: "In the sentence 'That is your father.', which word is the verb 'to be'?",
      options: ["is (فعل to be که برای سؤالی کردن به اول جمله می‌آید)", "father (اسم نسبت در پایان جمله)"],
      correctIndex: 0,
      explanationFa: "فعل جمله is است؛ برای سؤالی کردن همین فعل را به ابتدای جمله منتقل می‌کنیم: Is that your father?",
    },
    {
      id: "g7-4-2-diag-2",
      promptFa: "برای «مادر تو» (your mother) در پاسخ کوتاه از کدام ضمیر فاعلی (he / she / it) استفاده می‌کنیم؟",
      promptEn: "For 'your mother' in a short answer, which subject pronoun should we use?",
      options: ["she (ضمیر فاعلی مؤنث: Yes, she is.)", "he (ضمیر فاعلی مذکر)"],
      correctIndex: 0,
      explanationFa: "در پاسخ کوتاه به جای تکرار اسم، از ضمیر فاعلی هم‌جنس استفاده می‌کنیم؛ پس برای your mother از she می‌آوریم: Yes, she is.",
    },
  ],
  examples: [
    {
      en: "That is your father. → Is that your father?",
      fa: "آن پدر توست. (جمله خبری) → آیا آن پدر توست؟ (جمله سوالی)",
      origin: "textbook",
      noteFa: "مثال عینی صفحه ۷۳ کتاب: برای سؤالی کردن، فعل is به ابتدای جمله قبل از فاعل می‌آید.",
    },
    {
      en: "Is that your mother? — Yes, she is.",
      fa: "آیا آن مادر توست؟ — بله، او هست.",
      origin: "textbook",
      noteFa: "مثال عینی صفحه ۷۳ کتاب: در پاسخ کوتاه مثبت، ضمیر فاعلی (she) همراه با شکل کامل فعل (is) می‌آید.",
    },
    {
      en: "Ali's brother / Ali's dog / Ali's book",
      fa: "برادر علی / سگ علی / کتاب علی",
      origin: "textbook",
      noteFa: "جدول عینی صفحه ۷۳ کتاب: الگوی مالکیت جانداران همیشه «جاندار + 's + شیء یا نسبت» است.",
    },
    {
      en: "Is Ali your brother? — Yes, he is. / No, he isn't.",
      fa: "آیا علی برادر توست؟ — بله، هست. / نه، نیست.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای مقایسهٔ پاسخ کوتاه مثبت (بدون مخفف) و منفی (با مخفف مجاز).",
    },
    {
      en: "Are you a student? — Yes, I am.",
      fa: "آیا تو دانش‌آموز هستی؟ — بله، هستم.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای الزام شکل کامل am در پاسخ کوتاه مثبت (نه Yes, I'm.).",
    },
    {
      en: "Sara's sister",
      fa: "خواهر سارا",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای الگوی مالکیت جاندار مفرد با 's.",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. بدون نگرانی ابتدا بررسی کنید: (۱) در سؤال بله/خیر آیا فعل is/are/am را به ابتدای جمله آورده‌اید؟ (۲) در پاسخ کوتاه مثبت آیا اسم را به ضمیر (he/she/it/I) تبدیل کرده و فعل را بدون مخفف نوشته‌اید؟ (۳) در مالکیت آیا مالک با 's اول آمده است؟",
  errorTaxonomy: G7_4_2_ERROR_RULES,
  specialCase: G7_4_2_SPECIAL_CASE,
  remediation: G7_4_2_REMEDIATION,
  items: G7_4_2_ITEMS,
  transferItems: G7_4_2_TRANSFER_ITEMS,
  reinforcementItems: G7_4_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: سؤالی کردن جملهٔ تازه + نوشتن پاسخ کوتاه مثبت",
    instructionsFa:
      "بدون نگاه به صفحه ۷۳ کتاب دو بخش زیر را به انگلیسی بنویسید: (۱) جملهٔ This is Ali's brother. (یا یک جملهٔ تازه با to be) را سؤالی کنید (مانند Is this Ali's brother?)؛ (۲) پاسخ کوتاه مثبت آن را با ضمیر فاعلی و شکل کامل فعل بدون مخفف بنویسید (مانند Yes, he is.).",
    prompts: [
      {
        id: "g7-4-2-ret-question",
        labelFa: "۱. سؤالی کردن یک جملهٔ تازه با انتقال to be به ابتدا (مانند Is this Ali's brother?):",
        placeholderEn: "Is this Ali's brother?",
        requiredCues: [],
        targetTense: "g7-4-2-to-be-question-transform",
      },
      {
        id: "g7-4-2-ret-short-answer",
        labelFa: "۲. نوشتن پاسخ کوتاه مثبت با ضمیر فاعلی و بدون مخفف (مانند Yes, he is.):",
        placeholderEn: "Yes, he is.",
        requiredCues: [],
        targetTense: "g7-4-2-positive-short-answer",
      },
    ],
  },
  completionRule: { minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true },
};
