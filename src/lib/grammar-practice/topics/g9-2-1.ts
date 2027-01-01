/**
 * ماژول کامل تمرین تطبیقی مبحث [g9-2-1] — زمان حال استمراری (Present Continuous Tense).
 * پایه نهم · grade-9 (Prospect 3) · درس ۲ (Travel، صفحات ۴۱ تا ۴۴ کتاب).
 */

import type { GrammarPracticeTopic } from "../types";
import { G9_2_1_REINFORCEMENT_ITEMS, G9_2_1_TRANSFER_ITEMS } from "./g9-2-1-extra-items";
import { G9_2_1_ITEMS } from "./g9-2-1-items";
import { G9_2_1_ERROR_RULES, G9_2_1_REMEDIATION } from "./g9-2-1-rules";
import { G9_2_1_SPECIAL_CASE } from "./g9-2-1-special-case";

export const G9_2_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-9",
  lessonId: "g9-2-1",
  lessonNumber: 2,
  titleFa: "زمان حال استمراری",
  titleEn: "Present Continuous Tense",
  prerequisites: [
    { id: "g7-5-3", labelFa: "آشنایی پایه با زمان حال استمراری از مبحث g7-5-3" },
    { id: "g9-1-2", labelFa: "صرف دقیق am/is/are از مبحث g9-1-2" },
  ],
  diagnosticItems: [
    {
      id: "g9-2-1-diag-1",
      promptFa: "شکل -ing دار افعال write و swim به ترتیب کدام است؟",
      promptEn: "What are the correct -ing forms of write and swim?",
      options: ["writing / swimming", "writeing / swiming"],
      correctIndex: 0,
      explanationFa: "در write حرف e پایانی حذف می‌شود (writing) و در swim (الگوی CVC) حرف m دو برابر می‌شود (swimming).",
    },
    {
      id: "g9-2-1-diag-2",
      promptFa: "جملهٔ «I'm meeting my friends tonight.» به چه زمانی اشاره دارد؟",
      promptEn: "What time does \"I'm meeting my friends tonight.\" refer to?",
      options: ["آیندهٔ برنامه‌ریزی‌شده", "یک عادت همیشگی در گذشته"],
      correctIndex: 0,
      explanationFa: "یکی از ۵ کاربرد حال استمراری در کتاب، بیان برنامهٔ ازپیش‌تعیین‌شده در آینده است.",
    },
  ],
  examples: [
    { en: "I am eating dinner. / He is eating dinner. / They are eating dinner.", fa: "صرف کامل حال استمراری در مثبت (ص ۴۱)", origin: "textbook" },
    { en: "Are you writing? / Is he sleeping? / Is it snowing?", fa: "سؤالی با جابه‌جایی فاعل و be (ص ۴۲)", origin: "textbook" },
    { en: "I am not cooking. / He isn't coming. / They aren't watching TV.", fa: "منفی بدون شکل مخفف amn't (ص ۴۲)", origin: "textbook" },
    { en: "Look at those dogs. They are chasing a rabbit.", fa: "کاربرد ۱: کاری که همین لحظه در حال انجام است (ص ۴۳)", origin: "textbook" },
    { en: "They are still working for that company. / I'm meeting my friends tonight.", fa: "کاربرد ۲ (روند پیوسته با still) و کاربرد ۳ (آیندهٔ برنامه‌ریزی‌شده) (ص ۴۳)", origin: "textbook" },
    { en: "Jack and Julia are always laughing.", fa: "کاربرد ۵: همراه always برای تأکید (ص ۴۳)", origin: "textbook" },
    { en: "Listen! Someone is knocking on the door.", fa: "نشانهٔ Listen! در ابتدای جمله (مثال تکمیلی)", origin: "supplementary" },
    { en: "Are they swimming in the pool right now?", fa: "ترکیب سؤالی با تکرار صامت CVC (مثال تکمیلی)", origin: "supplementary" },
    { en: "She is typing a letter at present.", fa: "حذف e در typing همراه با نشانهٔ at present (مثال تکمیلی)", origin: "supplementary" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. سه مورد را بررسی کنید: (۱) am/is/are متناسب با فاعل، (۲) املای -ing (حذف e یا تکرار صامت CVC، نه w/x/y)، و (۳) جایگاه not یا وارونگی سؤال.",
  errorTaxonomy: G9_2_1_ERROR_RULES,
  specialCase: G9_2_1_SPECIAL_CASE,
  remediation: G9_2_1_REMEDIATION,
  items: G9_2_1_ITEMS,
  transferItems: G9_2_1_TRANSFER_ITEMS,
  reinforcementItems: G9_2_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: املای -ing (حذف e و CVC) و ساخت منفی/سؤالی",
    instructionsFa:
      "بدون نگاه به کتاب: (۱) با استفاده از دو قاعدهٔ املایی -ing (یکی با حذف e مثل writing/typing/driving/coming و یکی با تکرار CVC مثل swimming/sitting/running/hitting) جمله‌ای با am/is/are بنویسید؛ (۲) یک جملهٔ منفی (بدون amn't) و یک جملهٔ سؤالی حال استمراری بسازید.",
    prompts: [
      {
        id: "g9-2-1-ret-spell",
        labelFa: "۱. جمله‌سازی با دو قاعدهٔ املایی -ing (حذف e و CVC):",
        placeholderEn: "She is writing a note, and he is swimming in the pool.",
        requiredCues: [],
        targetTense: "g9-2-1-spelling-pair",
      },
      {
        id: "g9-2-1-ret-qn",
        labelFa: "۲. یک جملهٔ منفی و یک جملهٔ سؤالی حال استمراری:",
        placeholderEn: "He isn't coming today. Is it snowing?",
        requiredCues: [],
        targetTense: "g9-2-1-question-negative",
      },
    ],
  },
  completionRule: { minCorrect: 6, minDistinctFormats: 2, requireSpecialCase: true },
};
