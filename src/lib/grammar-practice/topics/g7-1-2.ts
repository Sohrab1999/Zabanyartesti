/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-1-2]` — فعل `to be` (`The Verb To Be`).
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۱ (صفحات ۴۸ و ۴۹).
 * پنجمین مبحث پایه هفتم (`۵ / ۲۱`) و سی‌وچهارمین مبحث ثبت‌شده در رجیستری سراسری.
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_1_2_REINFORCEMENT_ITEMS, G7_1_2_TRANSFER_ITEMS } from "./g7-1-2-extra-items";
import { G7_1_2_ITEMS } from "./g7-1-2-items";
import { G7_1_2_ERROR_RULES, G7_1_2_REMEDIATION } from "./g7-1-2-rules";
import { G7_1_2_SPECIAL_CASE } from "./g7-1-2-special-case";

export const G7_1_2_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-1-2",
  lessonNumber: 1,
  titleFa: "فعل to be (The Verb To Be)",
  titleEn: "The Verb To Be",
  prerequisites: [
    {
      id: "g7-0-3",
      labelFa: "شناخت ضمایر فاعلی مفرد و جمع (I, You, He, She, It, We, They) از مبحث g7-0-3",
    },
  ],
  diagnosticItems: [
    {
      id: "g7-1-2-diag-1",
      promptFa: "کدام فعل (am / is / are) برای He و کدام برای They درست است؟",
      promptEn: "Which form of «to be» (am / is / are) is accurate for «He» and which for «They»?",
      options: [
        "He -> is و They -> are",
        "He -> are و They -> is",
        "He -> am و They -> is",
      ],
      correctIndex: 0,
      explanationFa: "ضمیر مفرد He با is و ضمیر جمع They با are صرف می‌شوند.",
    },
    {
      id: "g7-1-2-diag-2",
      promptFa: "مخفف I am چگونه نوشته می‌شود؟",
      promptEn: "How is the contraction of «I am» written?",
      options: ["I'm", "Im", "I'am", "I's"],
      correctIndex: 0,
      explanationFa: "در مخفف I am، حرف a حذف می‌شود و آپاستروف جای آن قرار می‌گیرد: I'm.",
    },
  ],
  examples: [
    {
      en: "Tell me your name.",
      fa: "اسمت را به من بگو. (مثال عینی صفحه ۴۸: ضمیر مفعولی me بعد از فعل Tell).",
      origin: "textbook",
      noteFa: "بعد از فعل (Tell) ضمیر مفعولی me می‌آید نه ضمیر فاعلی I.",
    },
    {
      en: "Let's talk to him.",
      fa: "بیایید با او صحبت کنیم. (مثال عینی صفحه ۴۸: ضمیر مفعولی him بعد از حرف اضافهٔ to).",
      origin: "textbook",
      noteFa: "بعد از حرف اضافه (to) ضمیر مفعولی him به کار می‌رود نه he.",
    },
    {
      en: "My name is Hassan.",
      fa: "اسم من حسن است. (مثال عینی صفحه ۴۸: صفت ملکی My پیش از اسم name + فعل is).",
      origin: "textbook",
      noteFa: "صفت ملکی My پیش از اسم می‌آید و برای فاعل مفرد My name فعل is به کار می‌رود.",
    },
    {
      en: "many friends",
      fa: "دوستان زیاد. (مثال عینی صفحه ۴۸: اسم جمع با -s پس از many).",
      origin: "textbook",
      noteFa: "پس از واژهٔ many همیشه اسم جمع می‌آید (friends نه friend).",
    },
    {
      en: "She is a student.",
      fa: "او یک دانش‌آموز است.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای کاربرد شکل کامل is با ضمیر سوم‌شخص مفرد She.",
    },
    {
      en: "They're in the classroom.",
      fa: "آن‌ها در کلاس هستند.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای کاربرد مخفف They're (= They are) با فاعل جمع.",
    },
    {
      en: "We have many books.",
      fa: "ما کتاب‌های زیادی داریم.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای تثبیت اسم جمع (books) بعد از واژهٔ many.",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با خطاهای شناخته‌شدهٔ این مبحث هم‌خوانی نداشت. بدون نگرانی ابتدا فاعل جمله را پیدا کنید و آن را با جدول سه‌گانهٔ صرف فعل to be تطبیق دهید: I با am، فاعل‌های مفرد He / She / It با is، و ضمایر You / We / They با are (همراه با آپاستروف دقیق در مخفف‌هایی مثل It's و They're).",
  errorTaxonomy: G7_1_2_ERROR_RULES,
  specialCase: G7_1_2_SPECIAL_CASE,
  remediation: G7_1_2_REMEDIATION,
  items: G7_1_2_ITEMS,
  transferItems: G7_1_2_TRANSFER_ITEMS,
  reinforcementItems: G7_1_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: معرفی ۳جمله‌ای تازه با I / My sister / We + کاربرد مخفف و قواعد صفحه ۴۸",
    instructionsFa:
      "بدون نگاه به صفحات ۴۸ و ۴۹ کتاب دو بخش زیر را به انگلیسی بنویسید: (۱) یک معرفی ۳جمله‌ای تازه دربارهٔ خودت و خانواده‌ات با فاعل‌های I، My sister و We و صرف دقیق am / is / are؛ (۲) یک جملهٔ کوتاه که هم یک مخفف دقیق to be (مانند It's یا They're با آپاستروف درست) داشته باشد و هم یکی از قواعد صفحه ۴۸ (many + اسم جمع یا ضمیر مفعولی مثل Tell me / talk to him) را به کار ببرد.",
    prompts: [
      {
        id: "g7-1-2-ret-intro",
        labelFa: "۱. معرفی ۳جمله‌ای تازه با فاعل‌های I، My sister و We:",
        placeholderEn: "I am Ali. My sister is Sara. We are students.",
        requiredCues: [],
        targetTense: "g7-1-2-three-sentence-intro",
      },
      {
        id: "g7-1-2-ret-pos",
        labelFa: "۲. جملهٔ کوتاه با یک مخفف دقیق to be (مثل It's / They're) + یکی از قواعد صفحه ۴۸:",
        placeholderEn: "It's my class and we have many friends.",
        requiredCues: [],
        targetTense: "g7-1-2-contraction-and-position",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 3, requireSpecialCase: true },
};
