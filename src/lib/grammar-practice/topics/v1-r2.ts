/**
 * بستهٔ کامل مبحث [r2] — مرور گذشته ساده (Simple Past Tense)
 * کتاب پایه دهم (vision-one / Vision 1 · درس ۰، خطوط ۴۷–۷۴).
 */

import type { GrammarPracticeTopic } from "../types";
import { V1_R2_REINFORCEMENT_ITEMS, V1_R2_TRANSFER_ITEMS } from "./v1-r2-extra-items";
import { V1_R2_ITEMS } from "./v1-r2-items";
import { V1_R2_ERROR_RULES, V1_R2_REMEDIATION } from "./v1-r2-rules";
import { V1_R2_SPECIAL_CASE } from "./v1-r2-special-case";

export const V1_R2_TOPIC: GrammarPracticeTopic = {
  bookId: "vision-one",
  lessonId: "r2",
  lessonNumber: 0,
  titleEn: "Simple Past Tense",
  titleFa: "زمان گذشته ساده (مرور پایه ۷ تا ۹)",
  prerequisites: [
    { id: "g9-5-1", labelFa: "گذشته ساده پایه نهم (ساختار مثبت، منفی و سؤالی)" },
    { id: "r1", labelFa: "منطق فعل کمکی و ساده شدن فعل پس از آن (r1)" },
  ],
  ambiguousFallbackFa:
    "لطفاً این ۳ نکته را در پاسختان بررسی کنید: (۱) آیا قید زمان گذشته (yesterday / last / ago) در جمله هست؟ (۲) فعل جمله، فعلِ کار است (V2 یا did/didn't + V1) یا فعل بودن (was/were)؟ (۳) اگر فعل کار است، باقاعده (-ed) است یا بی‌قاعده؟",
  diagnosticItems: [
    {
      id: "r2-diag-1",
      promptFa: "نشانه‌های زمانی زیر به کدام زمان دستوری اشاره دارند؟",
      promptEn: "yesterday · last night · 3 months ago",
      options: [
        "زمان گذشته ساده (کاری که در گذشته تمام شده است)",
        "زمان حال ساده (عادت همیشگی و تکرار)",
        "زمان حال استمراری (در حال انجام همین اکنون)",
      ],
      correctIndex: 0,
      explanationFa:
        "قیدهای yesterday، ترکیب‌های last (مثل last night / last year) و ترکیب‌های ago (مثل 3 months ago) نشانه‌های روشن گذشته ساده هستند.",
    },
    {
      id: "r2-diag-2",
      promptFa: "شکل گذشتهٔ eat و drink چیست و بعد از «Did she ___» کدام شکل drink می‌آید؟",
      promptEn: "eat → ___  |  drink → ___  |  Did she ___ some milk?",
      options: [
        "ate / drank — و بعد از Did شکل سادهٔ drink می‌آید",
        "eated / drinked — و بعد از Did شکل drinked می‌آید",
        "ate / drank — و بعد از Did دوباره drank می‌آید",
      ],
      correctIndex: 0,
      explanationFa:
        "eat و drink بی‌قاعده هستند (ate / drank)؛ اما پس از Did و didn't همیشه شکل سادهٔ فعل (drink) می‌آید.",
    },
  ],
  examples: [
    {
      en: "I played football in the park yesterday.",
      fa: "دیروز در پارک فوتبال بازی کردم.",
      origin: "textbook",
      noteFa: "مثال ۱ کتاب — فعل باقاعده (-ed) همراه قید yesterday.",
    },
    {
      en: "We ate a good dinner at this restaurant last night.",
      fa: "دیشب در این رستوران شام خوبی خوردیم.",
      origin: "textbook",
      noteFa: "مثال ۲ کتاب — فعل بی‌قاعده (eat → ate) همراه قید last night.",
    },
    {
      en: "Did she drink some milk last night?",
      fa: "آیا او دیشب مقداری شیر نوشید؟",
      origin: "textbook",
      noteFa:
        "مثال ۳ کتاب — Did + V1 (drink). نکته: کاربرد some در این سؤال عین متن کتاب است (حالت انتظار مثبت/نقل منبع) و با قاعدهٔ عمومی any در سؤالات پایه نهم (g9-1-3) تناقضی ندارد.",
    },
    {
      en: "He didn't go to school two days ago.",
      fa: "او دو روز پیش به مدرسه نرفت.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی — منفی با didn't + شکل سادهٔ فعل بی‌قاعده (go).",
    },
    {
      en: "Were they at home yesterday?",
      fa: "آیا آن‌ها دیروز در خانه بودند؟",
      origin: "supplementary",
      noteFa: "مثال تکمیلی — سؤالی کردن فعل بودن با Were بدون آوردن Did.",
    },
    {
      en: "The movie wasn't interesting last night.",
      fa: "فیلم دیشب جالب نبود.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی — منفی کردن was در حضور صفت interesting بدون didn't.",
    },
  ],
  errorTaxonomy: V1_R2_ERROR_RULES,
  specialCase: V1_R2_SPECIAL_CASE,
  remediation: V1_R2_REMEDIATION,
  items: V1_R2_ITEMS,
  transferItems: V1_R2_TRANSFER_ITEMS,
  reinforcementItems: V1_R2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی شخصی (۳ جمله با ۳ فعل بی‌قاعده بنویسید)",
    instructionsFa:
      "با استفاده از ۳ فعل بی‌قاعدهٔ جدول کتاب (مانند eat، drink، go، buy، see، write)، یک جملهٔ مثبت، یک جملهٔ منفی و یک جملهٔ سؤالی در گذشته ساده بنویسید.",
    prompts: [
      {
        id: "r2-ret-aff",
        labelFa: "جمله ۱ — مثبت گذشته ساده با یک فعل بی‌قاعده (شکل دوم V2)",
        placeholderEn: "We ate a good dinner at home yesterday.",
        requiredCues: ["yesterday", "last", "ago"],
        targetTense: "past-simple-affirmative",
      },
      {
        id: "r2-ret-neg",
        labelFa: "جمله ۲ — منفی گذشته ساده با didn't + شکل سادهٔ فعل بی‌قاعده (V1)",
        placeholderEn: "He didn't go to school two days ago.",
        requiredCues: ["didn't", "did not"],
        targetTense: "past-simple-negative",
      },
      {
        id: "r2-ret-q",
        labelFa: "جمله ۳ — سؤالی گذشته ساده با Did + فاعل + شکل سادهٔ فعل بی‌قاعده (V1)",
        placeholderEn: "Did you buy a new book last week?",
        requiredCues: ["did"],
        targetTense: "past-simple-question",
      },
    ],
  },
  completionRule: {
    minCorrect: 4,
    minDistinctFormats: 2,
    requireSpecialCase: true,
  },
};
