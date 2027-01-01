/**
 * قوانین ۳گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث `[g7-8-1]` (صفحات ۱۰۰ تا ۱۰۲).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_8_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-8-1-to-after-lets",
    titleFa: "آوردن to، -ing یا فعل تصریف‌شده پس از Let's",
    signalFa: "قرار دادن to، پسوند -ing یا شکل گذشته/سوم‌شخص فعل بلافاصله پس از Let's (مانند Let's to drink، Let's drinking، Let's has یا Let's taking).",
    pattern: /\b(?:let's|lets|let\s+us)\s+(?:to\s+[a-z]+|[a-z]+ing|has|had|takes)|^to\s+take$|^(?:taking|takes|has|having|had|took)$/i,
    hints: {
      hint1Fa:
        "بعد از عبارت Let's فعل جمله باید همراه با to و -ing بیاید یا به‌شکل سادهٔ خالص؟",
      hint2Fa:
        "عبارت Let's همیشه مستقیماً با شکل سادهٔ فعل (Base Verb) می‌آید؛ هرگز پس از آن to، پسوند -ing یا s/es و شکل گذشته نگذارید.",
      finalAnswerFa:
        "نمونهٔ درست: Let's have something to drink. | Let's take something to eat.",
      ruleSummaryFa:
        "فرمول قطعی پیشنهاد با فعل: Let's + فعل ساده (بدون to و بدون -ing).",
    },
  },
  {
    code: "g7-8-1-id-like-expansion-error",
    titleFa: "اشتباه در بازکردن مخفف I'd like یا تصریف نادرست آن",
    signalFa: "تبدیل I'd به I had یا I did، افزودن s/ed/ing به like (I'd likes) یا حذف کلمهٔ like (I'd some tea).",
    pattern: /\bi\s+(?:had|did)\s+like\b|\bi['’]?d\s+(?:likes|liked|liking|some|a|an|tea|milk)\b|^i['’]?d$|\b(?:likes|liked|liking)\b/i,
    hints: {
      hint1Fa:
        "کلمهٔ I'd پیش از like مخفف چه فعلی است و آیا like بعد از آن s یا تغییر زمان می‌گیرد؟",
      hint2Fa:
        "ترکیب I'd پیش از like همیشه مخفف I would است (نه I had یا I did) و کلمهٔ like پس از آن ثابت و بدون s/ed/ing باقی می‌ماند.",
      finalAnswerFa:
        "نمونهٔ درست: Sounds good, but I'd like some tea with my cake. (= I would like some tea)",
      ruleSummaryFa:
        "هم‌ارز ثابت: I'd like = I would like + some + اسم خوراکی/نوشیدنی.",
    },
  },
  {
    code: "g7-8-1-how-about-vs-lets-structure",
    titleFa: "جابه‌جا کردن ساختار How about some + اسم؟ با Let's + فعل ساده",
    signalFa: "آوردن فعل ساده پس از How about (مانند How about eat some cake?) یا نوشتن some + اسم بدون فعل پس از Let's (مانند Let's some milk.).",
    pattern: /\bhow\s+about\s+(?:eat|drink|have|take)\b|\b(?:let's|lets)\s+(?:some|milk|cake)\b|^how\s+(?:much|many|old)$|^let'?s(?:\s+have)?$/i,
    hints: {
      hint1Fa:
        "آیا ادامهٔ جمله «some + اسم» با علامت سؤال است یا با «فعل ساده» و نقطه ادامه پیدا کرده است؟",
      hint2Fa:
        "در درس ۸ پایه هفتم، قبل از some + اسم با علامت سؤال از How about استفاده می‌کنیم (How about some cake?)، اما پیش از فعل ساده فقط Let's می‌آید (Let's eat/have ...).",
      finalAnswerFa:
        "نمونهٔ درست: How about some cake and milk? | Let's have something to drink.",
      ruleSummaryFa:
        "تفکیک دو الگو: How about + some + اسم؟ در برابر Let's + فعل ساده.",
    },
  },
];

export const G7_8_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: کارت دوقلوی How about some + اسم؟ در برابر Let's + فعل ساده و I'd like",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. پیشنهاد پرسشی با اسم خوراکی/نوشیدنی (علامت سؤال)",
      choiceEn: "How about + some + Noun?",
      cuesFa: "وقتی بلافاصله بعد از پیشنهاد، some + نام خوراکی یا نوشیدنی و علامت سؤال (?) داریم از How about استفاده کن",
      exampleEn: "How about some cake and milk?",
    },
    {
      conditionFa: "۲. پیشنهاد خبری با فعل ساده (بدون to و بدون -ing)",
      choiceEn: "Let's + Base Verb.",
      cuesFa: "وقتی می‌خواهیم کار یا فعلی را پیشنهاد بدهیم (have / take / eat / drink) فقط Let's + فعل ساده بیاور",
      exampleEn: "Let's have something to drink.",
    },
    {
      conditionFa: "۳. بیان میل و ترجیح مودبانه (I'd like = I would like)",
      choiceEn: "I'd like (= I would like) + some + Noun.",
      cuesFa: "مخفف I'd پیش از like برابر I would است؛ سپس some + اسم خوراکی یا نوشیدنی می‌آید",
      exampleEn: "Sounds good, but I'd like some tea.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "تفکیک کامل How about some و Let's + فعل ساده",
      leftFormulaEn: "How about some cake? / Let's eat cake.",
      rightTitleFa: "جابه‌جا کردن دو ساختار یا حذف فعل پس از Let's",
      rightFormulaEn: "NOT How about eat cake? / NOT Let's some cake.",
      noteFa: "در پایه هفتم بعد از How about فقط some + اسم می‌آید و بعد از Let's همیشه فعل ساده داریم.",
    },
    {
      leftTitleFa: "فعل سادهٔ خالص پس از Let's",
      leftFormulaEn: "Let's have something to drink.",
      rightTitleFa: "افزودن to یا -ing پس از Let's",
      rightFormulaEn: "NOT Let's to have / NOT Let's having",
      noteFa: "بعد از Let's هیچ‌گاه to، پسوند -ing یا s/es قرار نمی‌گیرد.",
    },
    {
      leftTitleFa: "شکل درست I'd like معادل I would like",
      leftFormulaEn: "I'd like some tea.",
      rightTitleFa: "اشتباه گرفتن با had یا حذف like",
      rightFormulaEn: "NOT I had like / NOT I'd some tea",
      noteFa: "کلمهٔ 'd در I'd like همیشه مخفف would است و like هرگز حذف یا جمع بسته نمی‌شود.",
    },
  ],
  reinforcementItemIds: ["g7-8-1-ref-1", "g7-8-1-ref-2"],
};
