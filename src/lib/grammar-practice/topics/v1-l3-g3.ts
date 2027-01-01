/**
 * بستهٔ کامل مبحث [l3-g3] پایه دهم Vision 1:
 * «افعال حالتی و کنشی (State Verbs vs Action Verbs)»
 * برگرفته از src/data/vision-one/grammar.ts (خطوط ۲۸۳–۳۱۴) و ۲ تست درس ۳ (خطوط ۶۹–۷۰، بدون تغییر فایل‌های منبع).
 */

import type { GrammarPracticeTopic } from "../types";
import { V1_L3_G3_REINFORCEMENT_ITEMS, V1_L3_G3_TRANSFER_ITEMS } from "./v1-l3-g3-extra-items";
import { V1_L3_G3_ITEMS } from "./v1-l3-g3-items";
import { V1_L3_G3_ERROR_RULES, V1_L3_G3_REMEDIATION } from "./v1-l3-g3-rules";
import { V1_L3_G3_SPECIAL_CASES } from "./v1-l3-g3-special-cases";

export const V1_L3_G3_TOPIC: GrammarPracticeTopic = {
  bookId: "vision-one",
  lessonId: "l3-g3",
  lessonNumber: 3,
  titleFa: "افعال حالتی و کنشی",
  titleEn: "State Verbs vs Action Verbs",
  prerequisites: [
    { id: "r1", labelFa: "زمان حال ساده و حال استمراری (مرور پایه ۷ تا ۹)" },
    { id: "l3-g1", labelFa: "زمان گذشته استمراری و گذشته ساده (درس ۳)" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای خطای مشخص منطبق نبود. لطفاً این ۲ پرسش کلیدی را بررسی کنید: (۱) آیا فعل در این جمله بیانگر حالت، مالکیت، عقیده یا ویژگی است (فقط زمان ساده) یا انجام یک عمل فیزیکی و حرکتی (قابل استمراری‌شدن)؟ (۲) زمان کل جمله حال است یا گذشته؟",
  diagnosticItems: [
    {
      id: "v1-l3-g3-diag-1",
      promptFa: "کدام جمله از نظر دستوری درست است؟",
      promptEn: "They are owning a big house.   VS   They own a big house.",
      options: [
        "They own a big house. (چون own فعل حالتیِ مالکیت است و -ing نمی‌گیرد)",
        "They are owning a big house. (چون مالکیت همیشه با زمان استمراری می‌آید)",
        "هر دو جمله به یک اندازه در انگلیسی استاندارد درست‌اند",
      ],
      correctIndex: 0,
      explanationFa:
        "فعل own در دستهٔ «مالکیت و داشتن» جدول منبع قرار دارد؛ افعال حالتیِ خالص هرگز در زمان استمراری (-ing) به کار نمی‌روند.",
    },
    {
      id: "v1-l3-g3-diag-2",
      promptFa: "چرا جملهٔ «I am having dinner now.» درست است اما «I am having a car now.» نادرست است؟",
      promptEn: "I am having dinner now. (✓)   /   I am having a car now. (✗)",
      options: [
        "چون have dinner به معنای «شام خوردن» (کنشی) است، اما have a car به معنای «مالکیت» (حالتی) است",
        "چون بعد از کلمهٔ dinner همیشه زمان استمراری می‌آید اما بعد از car هرگز نمی‌آید",
        "چون فعل have فقط با قید now استمراری می‌شود و معنای جمله اهمیتی ندارد",
      ],
      correctIndex: 0,
      explanationFa:
        "have یک فعل دومعنایی است: در معنای «داشتن/مالکیت» حالتی است (ساده)، اما در معنای «خوردن» کنشی است و می‌تواند استمراری شود.",
    },
  ],
  examples: [
    {
      en: "They own a big house. (NOT: They are owning…)",
      fa: "آن‌ها خانه بزرگی دارند.",
      origin: "textbook",
      noteFa: "مثال رسمی کتاب (خط ۳۰۹): فعل حالتیِ خالص own در دستهٔ مالکیت هرگز استمراری نمی‌شود.",
    },
    {
      en: "I am having dinner now. (خوردن ← کنشی)",
      fa: "من الان دارم شام می‌خورم.",
      origin: "textbook",
      noteFa: "مثال رسمی کتاب (خط ۳۱۰): کاربرد کنشیِ فعل دومعنایی have به معنای «خوردن» در زمان حال استمراری.",
    },
    {
      en: "I think this book is useful.",
      fa: "به نظر من این کتاب مفید است.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: فعل دومعنایی think در معنای «عقیده داشتن» حالتی است و ساده می‌آید.",
    },
    {
      en: "Be quiet! I am thinking about the answer.",
      fa: "ساکت باش! دارم به جواب فکر می‌کنم.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: فعل دومعنایی think about در معنای «در حال فکر کردن» کنشی و استمراری‌پذیر است.",
    },
    {
      en: "This soup tastes delicious.",
      fa: "این سوپ مزهٔ خوشمزه‌ای دارد.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: taste در معنای «مزه دادن» ویژگیِ حالتی است (زمان ساده).",
    },
    {
      en: "The chef is tasting the soup right now.",
      fa: "آشپز همین الان دارد سوپ را می‌چشد.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: taste در معنای «چشیدن» یک عمل حرکتی است (زمان استمراری).",
    },
    {
      en: "She needs some help right now.",
      fa: "او همین الان به کمی کمک نیاز دارد.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: فعل حالتیِ خالص need حتی در حضور قید right now هم شکل استمراری نمی‌گیرد.",
    },
  ],
  errorTaxonomy: V1_L3_G3_ERROR_RULES,
  specialCases: V1_L3_G3_SPECIAL_CASES,
  remediation: V1_L3_G3_REMEDIATION,
  items: V1_L3_G3_ITEMS,
  transferItems: V1_L3_G3_TRANSFER_ITEMS,
  reinforcementItems: V1_L3_G3_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی شخصی: جفت‌جملهٔ افعال دومعنایی (حالتی در برابر کنشی)",
    instructionsFa:
      "یک جفت جملهٔ تازه با یکی از افعال دومعنایی منبع (have، look، taste، think یا smell) بنویسید: (۱) یک‌بار در معنای حالتی (زمان ساده)، و (۲) یک‌بار در معنای کنشی (زمان استمراری).",
    prompts: [
      {
        id: "l3g3-ret-stative",
        labelFa: "جملهٔ ۱ — فعل دومعنایی در معنای حالتی (زمان ساده):",
        placeholderEn: "This soup tastes delicious.",
        requiredCues: [],
        targetTense: "state-action-stative",
      },
      {
        id: "l3g3-ret-dynamic",
        labelFa: "جملهٔ ۲ — فعل دومعنایی در معنای کنشی (زمان استمراری):",
        placeholderEn: "The chef is tasting the soup right now.",
        requiredCues: [],
        targetTense: "state-action-dynamic",
      },
    ],
  },
  completionRule: {
    minCorrect: 5,
    minDistinctFormats: 3,
    requireSpecialCase: true,
  },
};
