/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-6-1]` — سوال با `Where` و `What` (`Where & What Questions`).
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۶ (صفحه ۸۹).
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_6_1_REINFORCEMENT_ITEMS, G7_6_1_TRANSFER_ITEMS } from "./g7-6-1-extra-items";
import { G7_6_1_ITEMS } from "./g7-6-1-items";
import { G7_6_1_ERROR_RULES, G7_6_1_REMEDIATION } from "./g7-6-1-rules";
import { G7_6_1_SPECIAL_CASE } from "./g7-6-1-special-case";

export const G7_6_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-6-1",
  lessonNumber: 6,
  titleFa: "سوال با Where و What",
  titleEn: "Where & What Questions",
  prerequisites: [
    { id: "g7-4-2", labelFa: "سؤالی کردن فعل to be با جابه‌جایی am/is/are از مبحث g7-4-2" },
    { id: "g7-5-2", labelFa: "سؤالی کردن زمان حال ساده با فعل کمکی do/does از مبحث g7-5-2" },
    { id: "g7-5-3", labelFa: "ساختار زمان حال استمراری (am/is/are + Verb-ing) از مبحث g7-5-3" },
  ],
  diagnosticItems: [
    {
      id: "g7-6-1-diag-1",
      promptFa: "اگر پاسخ جمله in Karaj باشد، کلمهٔ پرسشی مناسب What است یا Where؟",
      promptEn: "If the answer is 'in Karaj', should we ask with 'What' or 'Where'?",
      options: [
        "Where (برای پرسش دربارهٔ مکان)",
        "What (برای پرسش دربارهٔ چیز یا کار)",
      ],
      correctIndex: 0,
      explanationFa: "کلمهٔ پرسشی Where برای پرسش دربارهٔ مکان به کار می‌رود (in Karaj یک مکان است).",
    },
    {
      id: "g7-6-1-diag-2",
      promptFa: "در جملهٔ They live in Tehran. اگر بخواهیم با Where سؤال بسازیم، عبارت in Tehran در سؤال باقی می‌ماند یا حذف می‌شود؟",
      promptEn: "When turning 'They live in Tehran.' into a Where-question, do we keep or remove 'in Tehran'?",
      options: [
        "حذف می‌شود: Where do they live?",
        "باقی می‌ماند: Where do they live in Tehran?",
      ],
      correctIndex: 0,
      explanationFa: "مطابق نکتهٔ صفحه ۸۹ کتاب، هنگام سؤالی کردن با Where، عبارت مکان پاسخ (in Tehran) از جمله حذف می‌شود.",
    },
  ],
  examples: [
    {
      en: "They live in Tehran. -> Where do they live?",
      fa: "آنها در تهران زندگی می‌کنند. ← آنها کجا زندگی می‌کنند؟",
      origin: "textbook",
      noteFa: "مثال صفحه ۸۹ کتاب: حذف مکان in Tehran و افزودن فعل کمکی do کنار فعل اصلی live.",
    },
    {
      en: "Samira is in Karaj. -> Where is Samira?",
      fa: "سمیرا در کرج است. ← سمیرا کجاست؟",
      origin: "textbook",
      noteFa: "مثال صفحه ۸۹ کتاب: حذف مکان in Karaj و جابه‌جایی خود فعل is به پیش از فاعل.",
    },
    {
      en: "Where are you? / Where is he / she / it? / Where are they?",
      fa: "کجا هستید؟ / او یا آن کجاست؟ / آنها کجا هستند؟",
      origin: "textbook",
      noteFa: "پرسش‌های پرکاربرد مکان در درس ششم با فعل to be.",
    },
    {
      en: "What are they doing? / What is he/she doing?",
      fa: "آنها چه کاری در حال انجام دادن هستند؟ / او چه کاری انجام می‌دهد؟",
      origin: "textbook",
      noteFa: "پرسش‌های پرکاربرد فعالیت در درس ششم با کلمهٔ پرسشی What و حال استمراری.",
    },
    {
      en: "He's working.",
      fa: "او در حال انجام کاری است. (نکتهٔ تلفظ /w/ در working)",
      origin: "textbook",
      noteFa: "نکتهٔ تلفظ صفحه ۸۹: حرف w در working با لب‌های گرد /w/ تلفظ می‌شود نه /v/.",
    },
    {
      en: "Ali is in the kitchen. -> Where is Ali?",
      fa: "علی در آشپزخانه است. ← علی کجاست؟",
      origin: "supplementary",
      noteFa: "مثال تکمیلی تبدیل جملهٔ دارای to be به پرسش مکان با حذف in the kitchen.",
    },
    {
      en: "She lives in Shiraz. -> Where does she live?",
      fa: "او در شیراز زندگی می‌کند. ← او کجا زندگی می‌کند؟",
      origin: "supplementary",
      noteFa: "نکتهٔ تکمیلی: برای سوم شخص مفرد با فعل اصلی live از does استفاده می‌کنیم و s فعل حذف می‌شود.",
    },
    {
      en: "What is she doing? — She is reading a book.",
      fa: "او چه کاری انجام می‌دهد؟ — او دارد یک کتاب می‌خواند.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی پرسش و پاسخ فعالیت در زمان حال استمراری.",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. سه پرسش کلیدی را بررسی کنید: (۱) برای مکان Where و برای کار/چیز What انتخاب کرده‌ای؟ (۲) آیا فعل کمکی هماهنگ (am/is/are یا do/does) پیش از فاعل آمده است؟ (۳) آیا عبارت مکان پاسخ را از سؤال حذف کرده‌ای؟",
  errorTaxonomy: G7_6_1_ERROR_RULES,
  specialCase: G7_6_1_SPECIAL_CASE,
  remediation: G7_6_1_REMEDIATION,
  items: G7_6_1_ITEMS,
  transferItems: G7_6_1_TRANSFER_ITEMS,
  reinforcementItems: G7_6_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: یک پرسش مکان با Where و یک پرسش فعالیت با What ... doing?",
    instructionsFa:
      "بدون نگاه به صفحه ۸۹ کتاب، دو جملهٔ پرسشی کوتاه انگلیسی (هر کدام حداقل ۳ واژه) بنویسید: (۱) یک پرسش مکان با Where (با to be یا do/does) بدون ذکر مکان پاسخ داخل سؤال (مانند Where is Ali? یا Where do they live?)؛ (۲) یک پرسش دربارهٔ کاری که کسی همین الان در حال انجام آن است با What ... doing? (مانند What is she doing? یا What are they doing?).",
    prompts: [
      {
        id: "g7-6-1-ret-where",
        labelFa: "۱. یک پرسش مکان با Where بدون ذکر عبارت مکان پاسخ داخل سؤال (مانند Where is Ali? یا Where do they live?):",
        placeholderEn: "Where is Ali?",
        requiredCues: [],
        targetTense: "g7-6-1-where-location-question",
      },
      {
        id: "g7-6-1-ret-what-doing",
        labelFa: "۲. یک پرسش فعالیت با What ... doing? دربارهٔ کاری که کسی در حال انجام آن است (مانند What is she doing?):",
        placeholderEn: "What is she doing?",
        requiredCues: [],
        targetTense: "g7-6-1-what-doing-activity-question",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
