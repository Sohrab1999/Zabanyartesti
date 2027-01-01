/**
 * فهرست ۵ خطای پرتکرار مبحث آینده ساده (`vision-one:l1-g1`)، نردبان راهنمای ۳پله‌ای
 * و بستهٔ بازآموزی با نمودار تصمیم‌گیری ۳شاخه‌ای (جدول زمانی / be going to / will).
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const V1_L1_G1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "l1g1-will-vs-going-to-confusion",
    titleFa: "خلط کاربرد will و be going to",
    signalFa: "انتخاب be going to کنار I forgot/Maybe/Really? یا انتخاب will کنار I know/have decided/dark clouds",
    hints: {
      hint1Fa: "به بافت جمله نگاه کنید: آیا گوینده از قبل برنامه‌ریزی کرده یا شاهد عینی می‌بیند، یا همین لحظه تصمیم گرفته و حدس می‌زند؟",
      hint2Fa: "کلیدواژهٔ جمله را بررسی کنید: I forgot / Maybe / I'm not sure / Really? ← will؛ اما I know / have decided / dark clouds ← be going to.",
      finalAnswerFa: "برای تصمیم لحظه‌ای و حدس شخصی از will + V1 و برای قصد قبلی و پیش‌بینی با شاهد عینی از am/is/are + going to + V1 استفاده کنید.",
      ruleSummaryFa: "I forgot / Maybe / Really? ← will | I know / decided / شواهد آشکار ← be going to",
    },
  },
  {
    code: "l1g1-inflected-verb-after-will",
    titleFa: "صرف فعل یا افزودن to بعد از will",
    signalFa: "آوردن -s / -ing / -ed یا کلمهٔ to پس از will / won't / 'll",
    pattern: /(?:\b(?:will|won't|will\s+not)|'ll)\s+(?:to\s+[a-z]+|[a-z]{2,}(?:ing|ed|s))\b/i,
    hints: {
      hint1Fa: "بعد از will / won't، فعل اصلی باید به چه شکلی نوشته شود؟",
      hint2Fa: "کلمهٔ to یا پسوندهای اضافی (-s / -ing / -ed) را از فعل بردارید و شکل سادهٔ فعل (V1) را بنویسید.",
      finalAnswerFa: "پس از will / won't همیشه و برای همهٔ فاعل‌ها شکل سادهٔ فعل (V1) می‌آید؛ مانند will live، will do و won't come.",
      ruleSummaryFa: "قاعدهٔ طلایی: will / won't + شکل سادهٔ فعل (V1) — بدون to و بدون -s/-ing/-ed.",
    },
  },
  {
    code: "l1g1-missing-be-in-going-to",
    titleFa: "صرف نکردن یا حذف am/is/are پیش از going to",
    signalFa: "نوشتن be going to به‌صورت صرف‌نشده یا حذف کامل am/is/are پیش از going to",
    pattern: /(?:\bbe\s+going\s+to\b|^going\s+to\b)/i,
    hints: {
      hint1Fa: "در فرمول be going to، کلمهٔ be باید پیش از going to متناسب با فاعل صرف شود.",
      hint2Fa: "یکی از فعل‌های am / is / are را متناسب با فاعل جمله جایگزین be (یا پیش از going to) قرار دهید.",
      finalAnswerFa: "ساختار صحیح «فاعل + am / is / are + going to + V1» است؛ مانند He is going to buy و It is going to rain.",
      ruleSummaryFa: "هرگز be going to را صرف‌نشده نگذارید: I am / He-She-It is / We-You-They are + going to + V1.",
    },
  },
  {
    code: "l1g1-missing-to-after-going",
    titleFa: "حذف کلمهٔ to بعد از going",
    signalFa: "جا افتادن کلمهٔ to بین going و فعل ساده (مانند are going read یا is going rain)",
    pattern: /(?:(?:\b(?:am|is|are|isn't|aren't)|'(?:m|s|re))\s+(?:not\s+)?)?\bgoing\s+(?!to\b)[a-z]{2,}\b/i,
    hints: {
      hint1Fa: "در ساختار am/is/are + going + ___ + V1 یک کلمهٔ کوتاه اما ضروری جا افتاده است.",
      hint2Fa: "کلمهٔ to را دقیقاً بین going و شکل سادهٔ فعل اصلی قرار دهید.",
      finalAnswerFa: "در این ساختار کلمهٔ to هرگز حذف نمی‌شود: are going to read / is going to rain.",
      ruleSummaryFa: "ساختار کامل: am / is / are + going + to + V1 (حفظ to الزامی است).",
    },
  },
  {
    code: "l1g1-timetable-missed",
    titleFa: "نادیده گرفتن حال ساده برای جدول زمانی رسمی",
    signalFa: "استفاده از will یا be going to برای ساعت رسمی حرکت پرواز، قطار، فیلم یا کلاس",
    hints: {
      hint1Fa: "این جمله دربارهٔ ساعت رسمی حرکت قطار، پرواز یا شروع فیلم (جدول زمانی ثابت) است؛ استثنای کتاب چه زمانی را پیشنهاد می‌کند؟",
      hint2Fa: "برای برنامه‌های رسمی زمان‌بندی‌شده، حتی با وجود tomorrow یا tonight از زمان حال ساده استفاده می‌کنیم.",
      finalAnswerFa: "برای جدول زمانی رسمی از حال ساده استفاده کنید: My flight leaves at 9:30 tomorrow / The train leaves at 7:00.",
      ruleSummaryFa: "استثنای جدول زمانی (پرواز، قطار، سینما، کلاس): حال ساده حتی در حضور tomorrow / tonight.",
    },
  },
];

export const V1_L1_G1_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: نمودار تصمیم‌گیری ۳شاخه‌ای آینده (جدول زمانی / be going to / will)",
  decisionBranches: [
    {
      conditionFa: "۱. ساعت رسمی پرواز، قطار، فیلم یا کلاس؟",
      choiceEn: "Simple Present (V1 / V-s)",
      cuesFa: "flight / train / movie / class + ساعت رسمی",
      exampleEn: "My flight leaves at 9:30 tomorrow.",
    },
    {
      conditionFa: "۲. قصد و برنامهٔ قبلی یا شاهد عینی آشکار؟",
      choiceEn: "am / is / are + going to + V1",
      cuesFa: "I know · have decided · خرید مقدمات · dark clouds",
      exampleEn: "It is going to rain. / They are going to invite...",
    },
    {
      conditionFa: "۳. تصمیم لحظه‌ای، قول یا حدس شخصی؟",
      choiceEn: "will / won't + V1",
      cuesFa: "I forgot · Maybe · I think · I'm not sure · Really?",
      exampleEn: "I completely forgot. I will do it soon.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "ساختار سالم will",
      leftFormulaEn: "S + will / won't + V1",
      rightTitleFa: "ساختار سالم be going to",
      rightFormulaEn: "S + am/is/are + going to + V1",
      noteFa: "بعد از will هرگز to یا -s/-ing/-ed نیاورید؛ در be going to حتماً am/is/are را صرف و کلمهٔ to را حفظ کنید.",
    },
  ],
  reinforcementItemIds: ["v1-l1-g1-ref-1", "v1-l1-g1-ref-2"],
};
