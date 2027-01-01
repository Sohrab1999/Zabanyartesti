/**
 * فهرست ۳ کد خطای اختصاصی مبحث [l3-g3] (`vision-one:l3-g3`)، نردبان راهنمای ۳پله‌ای
 * و بستهٔ بازآموزی ۳شاخه‌ای با جدول جفت‌های حالتی/کنشی (`have / think / look / taste-smell`) و فرمول‌های خالص LTR.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const V1_L3_G3_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "l3g3-continuous-on-pure-state-verb",
    titleFa: "استمراری کردن فعل حالتیِ خالص (am needing / is owning / was knowing)",
    signalFa: "آوردن am/is/are/was/were + V-ing برای افعال حالتیِ ۴ دستهٔ جدول منبع در معنای حالتی",
    pattern:
      /\b(?:(?:am|is|are|was|were|'m|'s|'re)\s+)?(?:needing|owning|knowing|belonging|wanting|loving|liking|hating|possessing|believing|understanding|seeming|containing)\b/i,
    hints: {
      hint1Fa: "این فعل بیانگر یک حالت (نیاز، مالکیت، دانش یا احساس) است نه یک حرکت فیزیکی.",
      hint2Fa: "افعال حالتیِ خالص حتی در حضور قیدهای now یا right now هرگز -ing نمی‌گیرند؛ زمان ساده (حال یا گذشته ساده) را انتخاب کنید.",
      finalAnswerFa: "مثال‌های درست: They own a big house. / She needs your help right now. / I really need some new clothes.",
      ruleSummaryFa: "افعال حالتیِ خالص (own / need / know / belong / love) هرگز در زمان استمراری نمی‌آیند.",
    },
  },
  {
    code: "l3g3-dual-verb-meaning-missed",
    titleFa: "تشخیص نادرست معنای حالتی در برابر کنشی در افعال دومعنایی (have / think / look / taste / smell)",
    signalFa: "انتخاب زمان ساده برای معنای کنشی در لحظهٔ اکنون (have lunch / taste the soup) یا استمراری برای معنای حالتی (have a car / soup tastes)",
    hints: {
      hint1Fa: "به معنای دقیق این فعل در همین جمله توجه کنید: آیا مالکیت/عقیده/ویژگی را می‌گوید یا انجام عملی مثل «خوردن / چشیدن / نگاه کردن / بوییدن»؟",
      hint2Fa: "اگر معنای کنشی دارد و قید اکنون (now / right now) هست استمراری (is having / is tasting / is looking at) و اگر معنای حالتی دارد زمان ساده (has / tastes / looked) به کار ببرید.",
      finalAnswerFa: "معنای کنشی: He is having lunch now. / The chef is tasting the soup. ↔ معنای حالتی: He has a red car. / This soup tastes delicious.",
      ruleSummaryFa: "در افعال دومعنایی: معنای حالتی ← زمان ساده | معنای کنشی + اکنون ← am/is/are + V-ing.",
    },
  },
  {
    code: "l3g3-tense-time-mismatch",
    titleFa: "ناهماهنگی زمان ساده (حال ساده در برابر گذشته ساده) یا صرف فاعل",
    signalFa: "انتخاب حال ساده به‌جای گذشته ساده در بافت گذشته (مانند who was standing ... looks به‌جای looked) یا برعکس",
    hints: {
      hint1Fa: "بسیار خوب که فعل حالتی را استمراری نکردید؛ حالا زمان بقیهٔ جمله (حال یا گذشته) و فاعل جمله را بررسی کنید.",
      hint2Fa: "اگر جمله‌واره یا قید زمان گذشته است (was standing / yesterday) شکل گذشته ساده (looked / knew) و اگر زمان حال است شکل حال ساده متناسب با فاعل (need / needs / tastes) را انتخاب کنید.",
      finalAnswerFa: "بافت گذشته: ... who was standing ... looked very tired. / I knew yesterday. | بافت حال: I really need... / She needs...",
      ruleSummaryFa: "پس از پرهیز از -ing، زمان جمله (حال V1/V1+s در برابر گذشته V2) را با بقیهٔ جمله هماهنگ کنید.",
    },
  },
];

export const V1_L3_G3_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: نقشهٔ ۳شاخه‌ای افعال حالتی و کنشی + جدول جفت‌های دومعنایی",
  decisionBranches: [
    {
      conditionFa: "۱. فعل حالتیِ خالص (۴ دستهٔ جدول منبع)",
      choiceEn: "own / need / know / belong / love -> SIMPLE ONLY",
      cuesFa: "حتی با قید now / right now یا while هرگز -ing نمی‌گیرد",
      exampleEn: "They own a big house.",
    },
    {
      conditionFa: "۲. فعل دومعنایی (معنا را در جمله بسنج)",
      choiceEn: "have / think / look / taste: state -> simple | action -> be + V-ing",
      cuesFa: "مالکیت/عقیده/ویژگی (ساده) ↔ خوردن/اندیشیدن/نگاه کردن/چشیدن (استمراری)",
      exampleEn: "I am having dinner now.",
    },
    {
      conditionFa: "۳. تطابق زمان جمله (حال ساده در برابر گذشته ساده)",
      choiceEn: "now / next winter -> V1(s) | was standing / yesterday -> V2",
      cuesFa: "پس از کنار گذاشتن استمراری، زمان بقیهٔ جمله و سوم‌شخص مفرد را چک کن",
      exampleEn: "That boy looked very tired.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "have — مالکیت / داشتن (حالتی · ساده)",
      leftFormulaEn: "She has a red car.",
      rightTitleFa: "have — خوردن / سپری کردن (کنشی · -ing)",
      rightFormulaEn: "She is having lunch now.",
      noteFa: "داشتن اشیا و دارایی حالت است (ساده)، اما خوردن غذا یا دوش گرفتن عمل فیزیکی است (استمراری‌پذیر).",
    },
    {
      leftTitleFa: "think — عقیده داشتن (حالتی · ساده)",
      leftFormulaEn: "I think this book is useful.",
      rightTitleFa: "think about — در حال فکر کردن (کنشی · -ing)",
      rightFormulaEn: "I am thinking about the answer now.",
      noteFa: "بیان نظر و باور حالتی است، اما فرایند فکر کردن دربارهٔ یک مسئله (think about) کنشی است.",
    },
    {
      leftTitleFa: "look — به نظر رسیدن (حالتی · ساده)",
      leftFormulaEn: "That boy looked very tired.",
      rightTitleFa: "look at — نگاه کردن (کنشی · -ing)",
      rightFormulaEn: "He is looking at the board now.",
      noteFa: "وقتی پس از look صفت بیاید («به نظر رسیدن») حالتی است؛ اما look at («نگاه کردن») کنشی است.",
    },
    {
      leftTitleFa: "taste / smell — مزه یا بو دادن (حالتی · ساده)",
      leftFormulaEn: "This soup tastes delicious.",
      rightTitleFa: "taste / smell — چشیدن یا بوییدن (کنشی · -ing)",
      rightFormulaEn: "The chef is tasting the soup right now.",
      noteFa: "ویژگی سوپ یا گل حالتی است (ساده)، اما عمل چشیدن آشپز یا بوییدن گل حرکتی و استمراری‌پذیر است.",
    },
  ],
  reinforcementItemIds: ["v1-l3-g3-ref-1", "v1-l3-g3-ref-2"],
};
