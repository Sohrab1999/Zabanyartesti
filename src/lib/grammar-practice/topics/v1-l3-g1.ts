/**
 * بستهٔ کامل مبحث [l3-g1] پایه دهم Vision 1:
 * «زمان گذشته استمراری (Past Continuous Tense)»
 * برگرفته از src/data/vision-one/grammar.ts (خطوط ۲۱۹–۲۵۵) و تست‌های درس ۳ (خطوط ۵۱–۶۲، بدون تغییر فایل‌های منبع).
 */

import type { GrammarPracticeTopic } from "../types";
import { V1_L3_G1_REINFORCEMENT_ITEMS, V1_L3_G1_TRANSFER_ITEMS } from "./v1-l3-g1-extra-items";
import { V1_L3_G1_ITEMS } from "./v1-l3-g1-items";
import { V1_L3_G1_ERROR_RULES, V1_L3_G1_REMEDIATION } from "./v1-l3-g1-rules";
import { V1_L3_G1_SPECIAL_CASES } from "./v1-l3-g1-special-cases";

export const V1_L3_G1_TOPIC: GrammarPracticeTopic = {
  bookId: "vision-one",
  lessonId: "l3-g1",
  lessonNumber: 3,
  titleFa: "زمان گذشته استمراری",
  titleEn: "Past Continuous Tense",
  prerequisites: [
    { id: "r2", labelFa: "گذشته ساده و کاربرد was/were (Vision 1، مرور پایه ۷ تا ۹)" },
    { id: "r1", labelFa: "حال استمراری و قواعد املایی افزودن -ing (Vision 1، مرور پایه ۷ تا ۹)" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای خطای مشخص منطبق نبود. لطفاً این چک‌لیست ۳مرحله‌ای را بررسی کنید: (۱) آیا دو عمل «قطع‌کننده» هستند (was/were + V-ing با V2) یا «هم‌زمان و طولانی» (هر دو استمراری)؟ (۲) آیا فعل جزو افعال حالتی (see, hear, know, want, need) نیست؟ (۳) آیا تطابق was/were با فاعل رعایت شده است؟",
  diagnosticItems: [
    {
      id: "v1-l3-g1-diag-1",
      promptFa:
        "در جملهٔ «She was cleaning her room when somebody knocked at the door.» کدام عمل طولانی‌تر و در جریان بوده و کدام عمل ناگهان آن را قطع کرده است؟",
      promptEn: "She was cleaning her room when somebody knocked at the door.",
      options: [
        "تمیز کردن اتاق (was cleaning) عمل طولانی در جریان بوده و در زدن (knocked) ناگهان آن را قطع کرده است",
        "در زدن (knocked) عمل طولانی بوده و تمیز کردن اتاق ناگهان آن را قطع کرده است",
        "هر دو عمل دقیقاً در یک لحظهٔ کوتاه اتفاق افتاده‌اند و هیچ‌کدام در جریان نبوده است",
      ],
      correctIndex: 0,
      explanationFa:
        "عمل طولانی و پس‌زمینه با گذشته استمراری (was cleaning) و عمل کوتاه قطع‌کننده پس از when با گذشته ساده (knocked) بیان می‌شود.",
    },
    {
      id: "v1-l3-g1-diag-2",
      promptFa: "برای فاعل‌های We و The phone در گذشته استمراری کدام یک was و کدام یک were می‌گیرد؟",
      promptEn: "We ___ visiting Spain.  /  The phone ___ ringing.",
      options: [
        "We با were (جمع) و The phone با was (مفرد) می‌آید",
        "We با was و The phone با were می‌آید",
        "هر دو فاعل در گذشته استمراری فقط با was می‌آیند",
      ],
      correctIndex: 0,
      explanationFa: "برای I / he / she / it و اسم مفرد از was، و برای you / we / they و اسم جمع از were استفاده می‌کنیم.",
    },
  ],
  examples: [
    {
      en: "When the phone rang, she was writing a letter.",
      fa: "وقتی تلفن زنگ زد، او در حال نوشتن یک نامه بود.",
      origin: "textbook",
      noteFa: "الگوی اول جدول منبع: When + گذشته ساده (عمل قطع‌کننده)، گذشته استمراری (عمل در جریان).",
    },
    {
      en: "While John was sleeping, someone stole his car.",
      fa: "در حالی که جان خوابیده بود، کسی ماشینش را دزدید.",
      origin: "textbook",
      noteFa: "الگوی دوم جدول منبع: While + گذشته استمراری (پس‌زمینه)، گذشته ساده (عمل کوتاه قطع‌کننده).",
    },
    {
      en: "While my mother was cooking, I was studying.",
      fa: "در حالی که مادرم داشت آشپزی می‌کرد، من داشتم درس می‌خواندم.",
      origin: "textbook",
      noteFa: "الگوی سوم جدول منبع: دو عمل طولانی و هم‌زمان که هیچ‌کدام دیگری را قطع نمی‌کند (هر دو استمراری).",
    },
    {
      en: "She was cleaning her room when somebody knocked at the door.",
      fa: "او داشت اتاقش را تمیز می‌کرد که یک نفر در زد.",
      origin: "textbook",
      noteFa: "مثال رسمی منبع برای ترکیب عمل پس‌زمینه (was cleaning) با عمل قطع‌کننده پس از when (knocked).",
    },
    {
      en: "This time last year we were visiting Spain.",
      fa: "همین موقع سال گذشته در حال دیدن از اسپانیا بودیم.",
      origin: "textbook",
      noteFa: "مثال رسمی منبع برای بیان عملی در جریان در یک زمان مشخص از گذشته (This time last year).",
    },
    {
      en: "Were you studying at 9 o'clock last night?",
      fa: "آیا ساعت ۹ دیشب مشغول درس خواندن بودی؟",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای پوشش شکل سؤالی گذشته استمراری (جای خالی مثال سؤالی در کتاب منبع).",
    },
    {
      en: "While they were playing football, it started to rain.",
      fa: "در حالی که داشتند فوتبال بازی می‌کردند، باران شروع به باریدن کرد.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای تطابق فاعل جمع they با were + V-ing در کنار عمل قطع‌کنندهٔ started.",
    },
    {
      en: "While I was walking home, I saw an old friend.",
      fa: "در حالی که به سمت خانه قدم می‌زدم، یک دوست قدیمی را دیدم.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای نکتهٔ افعال حالتی/حسی: فعل see استمراری نمی‌شود و به صورت saw می‌آید.",
    },
  ],
  errorTaxonomy: V1_L3_G1_ERROR_RULES,
  specialCases: V1_L3_G1_SPECIAL_CASES,
  remediation: V1_L3_G1_REMEDIATION,
  items: V1_L3_G1_ITEMS,
  transferItems: V1_L3_G1_TRANSFER_ITEMS,
  reinforcementItems: V1_L3_G1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی شخصی: ۲ جمله دربارهٔ دیروز با گذشته استمراری",
    instructionsFa:
      "۲ جملهٔ تازه دربارهٔ دیروز بنویسید: (۱) یک جمله با یک عملِ در جریان و یک عمل قطع‌کننده (when / while)، و (۲) یک جمله با دو عمل هم‌زمان و طولانی با while (هر دو فعل گذشته استمراری).",
    prompts: [
      {
        id: "l3g1-ret-interrupted",
        labelFa: "جملهٔ ۱ — یک عمل در جریان همراه با یک عمل قطع‌کننده (when / while):",
        placeholderEn: "I was studying when my friend called me yesterday.",
        requiredCues: [],
        targetTense: "past-continuous-interrupted",
      },
      {
        id: "l3g1-ret-parallel",
        labelFa: "جملهٔ ۲ — دو عمل هم‌زمان و طولانی با while (هر دو فعل گذشته استمراری):",
        placeholderEn: "While my mother was cooking, I was studying.",
        requiredCues: [],
        targetTense: "past-continuous-parallel",
      },
    ],
  },
  completionRule: {
    minCorrect: 5,
    minDistinctFormats: 3,
    requireSpecialCase: true,
  },
};
