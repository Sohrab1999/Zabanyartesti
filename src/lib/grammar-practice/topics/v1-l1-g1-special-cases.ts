/**
 * دو چرخهٔ ۶مرحله‌ای استثناها و موارد ویژهٔ مبحث آینده ساده (`vision-one:l1-g1`):
 * ۱) حال ساده برای برنامه‌های زمان‌بندی‌شدهٔ رسمی (Timetable — خط ۱۱۶ و تست‌های ۲۵–۲۶)
 * ۲) تقابل کلیدواژه‌های I know در برابر I forgot / Maybe / Really? (خط ۱۰۱ و تست‌های ۱۷ و ۲۳)
 */

import type { SpecialCaseModule } from "../types";

export const V1_L1_G1_SPECIAL_CASES: readonly SpecialCaseModule[] = [
  {
    id: "v1-l1-g1-sc-timetable",
    titleFa: "استثنای ۱: حال ساده برای جدول زمانی رسمی (Timetable)",
    sourceRefFa: "برگرفته از نکتهٔ ویژهٔ کتاب Vision 1 (درس ۱، خط ۱۱۶) و تست‌های کنکوری ۱۹ و ۲۰ درس ۱",
    generalRuleFa:
      "به‌طور معمول وقتی در جمله قید زمان آینده (مانند tomorrow یا tonight) می‌آید، از will یا be going to استفاده می‌کنیم.",
    specialConditionFa:
      "اما برای رویدادهایی که طبق جدول زمانی رسمی و ثابت حرکت یا شروع می‌شوند (پرواز، قطار، اتوبوس، فیلم سینما و کلاس)، حتی در حضور tomorrow / tonight از زمان حال ساده استفاده می‌شود.",
    generalLabelFa: "تصمیم یا برنامهٔ شخصی آینده:",
    specialLabelFa: "جدول زمانی رسمی (حال ساده):",
    comparisons: [
      {
        generalEn: "I will travel tomorrow.",
        specialEn: "My flight leaves at 9:30 tomorrow.",
        noteFa: "سفر کردن تصمیم شخصی است (will)، اما ساعت پرواز تابع جدول زمانی رسمی فرودگاه است (leaves).",
        origin: "textbook",
      },
      {
        generalEn: "We are going to watch a film tonight.",
        specialEn: "The movie begins at 8:00 tonight.",
        noteFa: "قصد دیدن فیلم برنامهٔ شخصی است (be going to)، ولی ساعت شروع اکران فیلم برنامهٔ رسمی سینماست (begins).",
        origin: "supplementary",
      },
    ],
    diagnosticItem: {
      id: "v1-l1-g1-sc1-diag",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "The train ___ (leave) at 7:00 tomorrow morning.",
      promptFa: "با توجه به ساعت رسمی حرکت قطار، شکل دقیق فعل leave را بنویسید.",
      cueHighlight: "The train · at 7:00 tomorrow morning",
      acceptedAnswers: ["leaves"],
      itemErrorRules: [
        {
          errorCode: "l1g1-timetable-missed",
          pattern: /^(?:will|won't|'ll|is\s+going\s+to|'s\s+going\s+to|is\s+leaving|left|leave)$/i,
        },
      ],
      correctReasonFa:
        "ساعت حرکت قطار (at 7:00 tomorrow morning) یک جدول زمانی رسمی و ثابت است؛ بنابراین حال سادهٔ leaves درست است.",
      fullSentenceEn: "The train leaves at 7:00 tomorrow morning.",
    },
    focusedHintFa:
      "دقت کنید: موضوع جمله ساعت رسمی حرکت قطار (The train ... at 7:00 tomorrow morning) است. برای برنامه‌های زمان‌بندی‌شده حتی با وجود tomorrow از حال ساده (leaves) استفاده می‌کنیم، نه will یا be going to.",
    consolidationItems: [
      {
        id: "v1-l1-g1-sc1-c1",
        difficulty: "medium",
        format: "fill-blank",
        origin: "textbook",
        promptEn: "I don't know what time the movie ___ (begin) tonight.",
        promptFa: "ساعت شروع فیلم سینما را در بافت تازه کامل کنید.",
        cueHighlight: "the movie · tonight",
        acceptedAnswers: ["begins"],
        itemErrorRules: [
          {
            errorCode: "l1g1-timetable-missed",
            pattern: /^(?:will\s+begin|'ll\s+begin|is\s+going\s+to\s+begin|is\s+beginning|began|begin)$/i,
          },
        ],
        correctReasonFa: "شروع فیلم سینما تابع جدول زمانی رسمی است؛ پس حال سادهٔ begins انتخاب دقیق است.",
        fullSentenceEn: "I don't know what time the movie begins tonight.",
      },
      {
        id: "v1-l1-g1-sc1-c2",
        difficulty: "hard",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "What time ___ the movie begin tonight?",
        promptFa: "فعل کمکی مناسب برای پرسش دربارهٔ ساعت رسمی شروع فیلم را بنویسید.",
        cueHighlight: "What time ... the movie begin tonight?",
        acceptedAnswers: ["does"],
        itemErrorRules: [
          { errorCode: "l1g1-timetable-missed", exactWrong: ["will", "is", "do", "did"] },
        ],
        correctReasonFa:
          "چون سؤال دربارهٔ برنامهٔ زمان‌بندی‌شده (حال ساده) است و فاعل مفرد (the movie) می‌باشد، از does استفاده می‌کنیم.",
        fullSentenceEn: "What time does the movie begin tonight?",
      },
    ],
  },
  {
    id: "v1-l1-g1-sc-iknow-iforgot",
    titleFa: "استثنای ۲: کلید کنکوری I know در برابر I forgot / Really?",
    sourceRefFa: "برگرفته از نکتهٔ کنکوری کتاب Vision 1 (درس ۱، خط ۱۰۱) و تست‌های ۱۱ و ۱۷ درس ۱",
    generalRuleFa:
      "هر دو ساختار will و be going to به آینده اشاره دارند و در ترجمهٔ فارسی ممکن است بسیار شبیه به نظر برسند.",
    specialConditionFa:
      "کلید تشخیص بافتی: وجود I know یا have decided یعنی گوینده از قبل خبر و برنامه داشته (be going to)؛ اما I forgot، Maybe، I'm not sure یا Really? I didn't know یعنی تصمیم همین لحظه گرفته شده (will).",
    generalLabelFa: "تصمیم لحظه‌ای / حدس (will):",
    specialLabelFa: "قصد و اطلاع قبلی (be going to):",
    comparisons: [
      {
        generalEn: "A: Your room is messy. B: Oh, I forgot! I will clean it now.",
        specialEn: "A: Your room is messy. B: Yes, I know. I'm going to clean it.",
        noteFa: "در جملهٔ اول I forgot نشان‌دهندهٔ تصمیم لحظه‌ای (will) و در جملهٔ دوم I know نشان‌دهندهٔ قصد قبلی (be going to) است.",
        origin: "supplementary",
      },
    ],
    diagnosticItem: {
      id: "v1-l1-g1-sc2-diag",
      difficulty: "medium",
      format: "mcq",
      origin: "textbook",
      promptEn: "A: Did you send your homework for the teacher? B: Oh, I completely forgot, I ___ it after dinner.",
      promptFa: "با توجه به نشانهٔ I completely forgot، گزینهٔ درست را انتخاب کنید.",
      cueHighlight: "Oh, I completely forgot",
      options: ["will send", "am going to send", "send", "sent"],
      acceptedAnswers: ["will send"],
      optionErrorMap: {
        1: "l1g1-will-vs-going-to-confusion",
        2: "l1g1-will-vs-going-to-confusion",
        3: "l1g1-will-vs-going-to-confusion",
      },
      correctReasonFa: "عبارت I completely forgot نشان می‌دهد گوینده تازه یادش افتاده و همین لحظه تصمیم گرفته؛ پس will send درست است.",
      fullSentenceEn: "A: Did you send your homework for the teacher? B: Oh, I completely forgot, I will send it after dinner.",
    },
    focusedHintFa:
      "به کلیدواژهٔ پیش از جای‌خالی دقت کنید: I completely forgot یعنی گوینده قبلاً برنامه‌ای نداشته و همین الان تصمیم می‌گیرد؛ پس کلید کنکوری will را می‌طلبد.",
    consolidationItems: [
      {
        id: "v1-l1-g1-sc2-c1",
        difficulty: "medium",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "A: There is no bread at home. B: Really? I didn't know. I ___ (buy) some now.",
        promptFa: "مکالمهٔ خرید نان را با ساختار مناسب کامل کنید (شکل مخفف نیز پذیرفته است).",
        cueHighlight: "Really? I didn't know.",
        acceptedAnswers: ["will buy", "'ll buy"],
        itemErrorRules: [
          { errorCode: "l1g1-will-vs-going-to-confusion", exactWrong: ["am going to buy", "'m going to buy"] },
        ],
        correctReasonFa: "عبارت Really? I didn't know نشان‌دهندهٔ بی‌اطلاعی قبلی و تصمیم آنی است؛ پس will buy / 'll buy درست است.",
        fullSentenceEn: "A: There is no bread at home. B: Really? I didn't know. I will buy some now.",
      },
      {
        id: "v1-l1-g1-sc2-c2",
        difficulty: "medium",
        format: "fill-blank",
        origin: "textbook",
        promptEn: "A: The windows of your house are really dirty. B: Yes, I know. I ___ (wash) them with my sister next Friday.",
        promptFa: "با توجه به کلیدواژهٔ Yes, I know، جای‌خالی را کامل کنید (شکل مخفف نیز پذیرفته است).",
        cueHighlight: "Yes, I know · next Friday",
        acceptedAnswers: ["am going to wash", "'m going to wash"],
        itemErrorRules: [
          { errorCode: "l1g1-will-vs-going-to-confusion", exactWrong: ["will wash", "'ll wash"] },
        ],
        correctReasonFa: "وجود Yes, I know نشان می‌دهد گوینده از قبل خبر داشته و برای جمعه برنامه‌ریزی کرده است؛ پس am going to wash درست است.",
        fullSentenceEn: "A: The windows of your house are really dirty. B: Yes, I know. I am going to wash them with my sister next Friday.",
      },
    ],
  },
];
