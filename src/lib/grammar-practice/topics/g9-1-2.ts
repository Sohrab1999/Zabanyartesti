/**
 * ماژول کامل تمرین تطبیقی مبحث [g9-1-2] — فعل to be (مصدر بودن) (The Verb To Be).
 * پایه نهم · grade-9 (Prospect 3) · درس ۱ (صفحات ۱۸ و ۱۹ کتاب).
 */

import type { GrammarPracticeTopic } from "../types";
import { G9_1_2_REINFORCEMENT_ITEMS, G9_1_2_TRANSFER_ITEMS } from "./g9-1-2-extra-items";
import { G9_1_2_ITEMS } from "./g9-1-2-items";
import { G9_1_2_ERROR_RULES, G9_1_2_REMEDIATION } from "./g9-1-2-rules";
import { G9_1_2_SPECIAL_CASE } from "./g9-1-2-special-case";

export const G9_1_2_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-9",
  lessonId: "g9-1-2",
  lessonNumber: 1,
  titleFa: "فعل to be (مصدر بودن)",
  titleEn: "The Verb To Be",
  prerequisites: [
    { id: "g7-1-2", labelFa: "آشنایی اولیه با صرف زمان حال am/is/are و مخفف‌ها از مبحث g7-1-2" },
    { id: "g8-1-1", labelFa: "کاربرد جملات حال ساده با am/is/are و منفی/سؤالی آن‌ها از مبحث g8-1-1" },
    { id: "g9-1-1", labelFa: "ترتیب اجزای جمله و جایگاه فعل کمکی پیش از فاعل در پرسش از مبحث g9-1-1" },
  ],
  diagnosticItems: [
    {
      id: "g9-1-2-diag-1",
      promptFa: "در زمان گذشته ساده، شکل گذشتهٔ am و is چیست و شکل گذشتهٔ are کدام است؟",
      promptEn: "What are the simple past forms of am/is and are?",
      options: ["گذشتهٔ am و is برابر was است؛ گذشتهٔ are برابر were", "گذشتهٔ am برابر were و گذشتهٔ is و are برابر was"],
      correctIndex: 0,
      explanationFa: "طبق متن صفحهٔ ۱۸ کتاب: was شکل گذشتهٔ am و is است و were شکل گذشتهٔ are است.",
    },
    {
      id: "g9-1-2-diag-2",
      promptFa: "کدام صورت برای سؤالی کردن «He was absent yesterday.» درست است؟",
      promptEn: "Which is the correct Yes/No question for 'He was absent yesterday.'?",
      options: ["Was he absent yesterday?", "Did he was absent yesterday?"],
      correctIndex: 0,
      explanationFa: "طبق قواعد طلایی صفحهٔ ۱۸ کتاب، خود فعل to be (در اینجا was) بدون نیاز به did به اول جمله می‌آید.",
    },
  ],
  examples: [
    { en: "I am / Am I? / I am not (I'm not)", fa: "جدول حال ساده برای ضمیر I (ص ۱۸)", origin: "textbook" },
    { en: "He/She/It is / Is he/she/it? / He/She/It is not (isn't)", fa: "جدول حال ساده برای سوم شخص مفرد (ص ۱۸)", origin: "textbook" },
    { en: "I / He / She / It was / I was not / Was I?", fa: "جدول گذشته ساده گروه was (ص ۱۸)", origin: "textbook" },
    { en: "You / We / They were / you were not / Were you?", fa: "جدول گذشته ساده گروه were (ص ۱۸)", origin: "textbook" },
    { en: "I'm, You're, He's, She's, It's, We're, They're", fa: "شکل‌های مخفف حال ساده to be (ص ۱۹)", origin: "textbook" },
    { en: "I was at home yesterday.", fa: "من دیروز در خانه بودم. (مثال تکمیلی)", origin: "supplementary" },
    { en: "They were happy last night.", fa: "آن‌ها دیشب خوشحال بودند. (مثال تکمیلی)", origin: "supplementary" },
    { en: "Was she at school yesterday?", fa: "آیا او دیروز در مدرسه بود؟ (مثال تکمیلی)", origin: "supplementary" },
    { en: "We weren't tired.", fa: "ما خسته نبودیم. (مثال تکمیلی با مخفف منفی گذشته)", origin: "supplementary" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. ابتدا زمان جمله (حال با am/is/are یا گذشته با was/were) و سپس مفرد/جمع بودن فاعل را بررسی کنید.",
  errorTaxonomy: G9_1_2_ERROR_RULES,
  specialCase: G9_1_2_SPECIAL_CASE,
  remediation: G9_1_2_REMEDIATION,
  items: G9_1_2_ITEMS,
  transferItems: G9_1_2_TRANSFER_ITEMS,
  reinforcementItems: G9_1_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: توصیف مکان/وضعیت خود و دوستان در «امروز» (am/are) و «دیروز» (was/were)",
    instructionsFa:
      "بدون نگاه به صفحات ۱۸ و ۱۹ کتاب: (۱) وضعیت امروز (I am / I'm) و دیروز (I was) خودتان را بنویسید؛ (۲) وضعیت امروز (are) و دیروز (were) دوستانتان را بنویسید.",
    prompts: [
      {
        id: "g9-1-2-ret-self",
        labelFa: "۱. خودتان در حال (I am / I'm) و گذشته (I was):",
        placeholderEn: "I am at school today, and I was at home yesterday.",
        requiredCues: [],
        targetTense: "g9-1-2-self-am-was",
      },
      {
        id: "g9-1-2-ret-friends",
        labelFa: "۲. دوستانتان در حال (are) و گذشته (were):",
        placeholderEn: "My friends are here now, and they were at the park yesterday.",
        requiredCues: [],
        targetTense: "g9-1-2-friends-are-were",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
