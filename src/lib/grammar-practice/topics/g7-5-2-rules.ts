/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث `[g7-5-2]` (صفحهٔ ۸۲ جزوه).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_5_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-5-2-missing-third-person-s",
    titleFa: "فراموش کردن پسوند -s یا -es در جملهٔ مثبت سوم شخص مفرد",
    signalFa: "به کار بردن فعل ساده برای فاعل سوم شخص مفرد (he/she/it یا اسم مفرد مانند Mr. Lotfi) در جملهٔ مثبت حال ساده.",
    pattern: /^(?:teach|teachs|watch|watchs|read|play|work|live|like|study)$/i,
    hints: {
      hint1Fa: "به فاعل جمله نگاه کنید؛ آیا یک نفر یا یک چیز (سوم شخص مفرد) است و جمله مثبت است؟",
      hint2Fa: "در جملهٔ مثبت حال ساده، برای سوم شخص مفرد باید به انتهای فعل -s یا -es اضافه کنیم (teach -> teaches).",
      finalAnswerFa: "نمونهٔ درست: Mr. Lotfi teaches us English. / She reads a book every night.",
      ruleSummaryFa: "مثبت سوم شخص مفرد: فاعل مفرد (he/she/it/اسم مفرد) + فعل با -s/-es.",
    },
  },
  {
    code: "g7-5-2-double-s-after-does",
    titleFa: "نگه داشتن -s یا -es بعد از فعل کمکی does / doesn't",
    signalFa: "هم‌نشینی does یا doesn't با فعل دارای -s/-es (مانند Does he teaches...? یا He doesn't plays.).",
    pattern: /^(?:teaches|watches|plays|reads|likes|lives|studies|works)|does(?:n['’]?t)?\s+\w+(?:s|es)\b/i,
    hints: {
      hint1Fa: "در این جمله فعل کمکی does یا doesn't آمده است؛ در حضور فعل کمکی، فعل اصلی چه شکلی می‌گیرد؟",
      hint2Fa: "کلمهٔ does خودش نشان سوم شخص مفرد را به دوش می‌کشد، پس -s یا -es را از انتهای فعل اصلی حذف کنید.",
      finalAnswerFa: "نمونهٔ درست: Does Mr. Lotfi teach English? / He doesn't watch TV.",
      ruleSummaryFa: "قاعدهٔ طلایی صفحهٔ ۸۲: با آمدن does / doesn't، فعل اصلی همیشه به شکل ساده برمی‌گردد.",
    },
  },
  {
    code: "g7-5-2-do-instead-of-does",
    titleFa: "استفاده از do یا don't به جای does یا doesn't برای سوم شخص مفرد",
    signalFa: "هم‌نشینی do یا don't با فاعل سوم شخص مفرد (مانند Do she like...? یا Ali don't study.).",
    pattern: /^(?:do|don['’]?t|do\s+not)$/i,
    hints: {
      hint1Fa: "فاعل جمله کدام شخص است؟ آیا do برای سوم شخص مفرد به کار می‌رود؟",
      hint2Fa: "برای سوم شخص مفرد (he, she, it و اسم یک نفر مانند Sara یا Ali) در منفی و سؤالی از does / doesn't استفاده می‌کنیم.",
      finalAnswerFa: "نمونهٔ درست: Does Sara live in Shiraz? / Ali doesn't study French.",
      ruleSummaryFa: "I/you/we/they با do/don't و he/she/it با does/doesn't منفی و سؤالی می‌شوند.",
    },
  },
  {
    code: "g7-5-2-using-to-be-with-base-verb",
    titleFa: "آوردن am/is/are یا شکل -ing پیش از فعل زمان حال ساده",
    signalFa: "قرار دادن am, is, are یا isn't کنار فعل ساده/صرف‌شده در زمان حال ساده (مانند He is teaches یا I am go).",
    pattern: /\b(?:am|is|are|isn['’]?t|aren['’]?t)(?:\s+not)?\b|\b(?:teaching|watching|playing|reading)\b/i,
    hints: {
      hint1Fa: "آیا در فرمول زمان حال ساده (صفحهٔ ۸۲) پیش از فعل اصلی مثل teach یا play از am/is/are استفاده می‌کنیم؟",
      hint2Fa: "فعل‌های am/is/are را حذف کنید؛ در حال ساده فقط خود فعل اصلی (در مثبت) یا do/does (در منفی و سؤالی) می‌آید.",
      finalAnswerFa: "نمونهٔ درست: Mr. Lotfi teaches us English. / I play football every Friday.",
      ruleSummaryFa: "در حال ساده هرگز am/is/are قبل از فعل اصلی (teach, play, go) قرار نمی‌گیرد.",
    },
  },
];

export const G7_5_2_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: کارت دوقلوی He teaches ↔ Does he teach? / He doesn't teach.",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. جملهٔ مثبت برای I, you, we, they یا اسم جمع",
      choiceEn: "Subject + Base Verb",
      cuesFa: "فعل بدون هیچ پسوندی و به‌صورت ساده می‌آید (همراه با قیدهای تکراری مثل every Friday)",
      exampleEn: "I play football every Friday.",
    },
    {
      conditionFa: "۲. جملهٔ مثبت برای سوم شخص مفرد (he, she, it یا اسم مفرد)",
      choiceEn: "Subject + Verb + -s/-es",
      cuesFa: "به فعل -s یا -es اضافه کن (مانند teach -> teaches و read -> reads)",
      exampleEn: "Mr. Lotfi teaches us English.",
    },
    {
      conditionFa: "۳. جملهٔ منفی و سؤالی سوم شخص مفرد با does / doesn't",
      choiceEn: "Does + Subject + Base Verb? / Subject + doesn't + Base Verb",
      cuesFa: "فعل کمکی does/doesn't می‌آید و -s/-es از فعل اصلی می‌افتد",
      exampleEn: "Does she like apples? / He doesn't watch TV.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "مثبت سوم شخص مفرد با پسوند -es",
      leftFormulaEn: "Mr. Lotfi teaches us English.",
      rightTitleFa: "حذف اشتباه -es یا آوردن is",
      rightFormulaEn: "NOT Mr. Lotfi teach / NOT is teach",
      noteFa: "در جملهٔ مثبت برای سوم شخص مفرد باید به انتهای فعل -s یا -es اضافه کنیم و از is استفاده نکنیم.",
    },
    {
      leftTitleFa: "حذف -s/-es در حضور does / doesn't",
      leftFormulaEn: "Does he teach? / He doesn't teach.",
      rightTitleFa: "تکرار دوبارهٔ -s/-es بعد از does",
      rightFormulaEn: "NOT Does he teaches? / NOT doesn't teaches",
      noteFa: "وقتی does یا doesn't وارد جمله می‌شود، فعل اصلی همیشه به شکل ساده می‌آید.",
    },
    {
      leftTitleFa: "انتخاب does در برابر do برای سوم شخص",
      leftFormulaEn: "Does she like apples?",
      rightTitleFa: "استفادهٔ نادرست از do/don't برای مفرد",
      rightFormulaEn: "NOT Do she like apples?",
      noteFa: "برای he, she, it و اسم مفرد در منفی و سؤالی حتماً از does و doesn't استفاده می‌شود.",
    },
  ],
  reinforcementItemIds: ["g7-5-2-ref-1", "g7-5-2-ref-2"],
};
