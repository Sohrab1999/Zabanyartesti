/**
 * قوانین ۳گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی فهرست ۷ واژهٔ مبحث `[g7-5-1]` (صفحه ۸۲).
 * خلوص کامل LTR در تمام فرمول‌های انگلیسی، برچسب شفاف «نکتهٔ تکمیلی» برای a pair of و صفر بک‌تیک خام.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_5_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-5-1-singular-verb-with-pair-item",
    titleFa: "کاربرد فعل مفرد (is) یا صفت اشارهٔ مفرد (this/that) برای پوشاک دوقسمتی",
    signalFa: "به کار بردن is یا this/that کنار shoes, sandals, socks, gloves, glasses, pants یا trousers به تقلید از ترجمهٔ فارسی.",
    pattern: /\b(?:this|that)\s+(?:[a-z]+\s+)?(?:shoes|sandals|socks|gloves|glasses|pants|trousers)|\b(?:shoes|sandals|socks|gloves|glasses|pants|trousers)\s+(?:is|isn't|was|am)\b/i,
    hints: {
      hint1Fa:
        "این پوشاک در انگلیسی از دو قسمت تشکیل شده و همیشه جمع حساب می‌شود؛ برای اسم جمع از is/this استفاده می‌کنیم یا are/these؟",
      hint2Fa:
        "حتی اگر در فارسی بگوییم «عینک من روی میز است» یا «این شلوار آبی است»، در انگلیسی باید فعل جمع are و صفت اشارهٔ جمع these یا those بیاوریم.",
      finalAnswerFa:
        "نمونهٔ درست: My glasses are on the desk. | These trousers are blue. | These black pants are clean.",
      ruleSummaryFa:
        "۷ پوشاک دوقسمتی صفحه ۸۲ همیشه جمع‌اند ← are و these/those (نه is و this/that).",
    },
  },
  {
    code: "g7-5-1-a-before-pair-item",
    titleFa: "آوردن a یا an بلافاصله پیش از پوشاک دوقسمتی همیشه جمع",
    signalFa: "نوشتن a glasses, a trousers, a pants, a shoes, a shoe یا a glove بدون عبارت تکمیلی a pair of.",
    pattern: /\ban?\s+(?:[a-z]+\s+)?(?:shoes|sandals|socks|gloves|glasses|pants|trousers|shoe|sandal|sock|glove|pant|trouser|glasse)\b/i,
    hints: {
      hint1Fa:
        "آیا در انگلیسی می‌توانیم حرف تعریف مفرد a یا an را مستقیم پیش از یک اسم همیشه جمع بیاوریم؟",
      hint2Fa:
        "حرف تعریف a/an هرگز مستقیم پیش از shoes, gloves, glasses, pants یا trousers نمی‌آید؛ برای شمارش یک جفت (نکتهٔ تکمیلی) می‌گوییم a pair of shoes و مراقب باشید a glass به معنی «یک لیوان» است نه عینک!",
      finalAnswerFa:
        "نمونهٔ درست: My shoes are new. | Wear your gloves. | I need a pair of black shoes.",
      ruleSummaryFa:
        "پیش از پوشاک دوقسمتی هرگز a/an نمی‌آید؛ برای «یک جفت» (نکتهٔ تکمیلی) از a pair of + شکل جمع استفاده می‌کنیم.",
    },
  },
  {
    code: "g7-5-1-dropped-s",
    titleFa: "حذف پسوند s پایانی یا ساخت جمع غلط (-ses) برای پوشاک دوقسمتی",
    signalFa: "حذف s از آخر واژه (shoe, glove, trouser, pant, glasse, sock, sandal) یا افزودن غلط es دوباره (shoeses, gloveses).",
    pattern: /\b(?:shoe|sandal|sock|glove|pant|trouser|glasse|shoeses|gloveses|sandalses|sockses|trouserses|pantses)\b/i,
    hints: {
      hint1Fa:
        "به پایان این واژه دقت کن: پوشاک دوقسمتی در انگلیسی شکل مفرد بدون s دارد یا همیشه با پسوند جمع نوشته می‌شود؟",
      hint2Fa:
        "هر ۷ واژهٔ صفحه ۸۲ (shoes, sandals, socks, gloves, glasses, pants, trousers) همیشه با s/es پایانی نوشته می‌شوند و نیازی به افزودن دوبارهٔ es مثل shoeses یا gloveses ندارند.",
      finalAnswerFa:
        "نمونهٔ درست: My shoes are new. | Wear your gloves. | My glasses are on the table. | His trousers are black.",
      ruleSummaryFa:
        "پسوند جمع پوشاک دوقسمتی هرگز حذف نمی‌شود و دوباره جمع بسته نمی‌شود: shoes, gloves, glasses, trousers.",
    },
  },
];

export const G7_5_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: فهرست ۷ پوشاک همیشه جمع + are و these/those",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. فهرست ۷ پوشاک دوقسمتی همیشه جمع (با فعل are و these/those)",
      choiceEn: "always plural + are / these / those",
      cuesFa: "هر ۷ واژه همیشه با s/es پایانی و فعل جمع می‌آیند، حتی وقتی در فارسی مفرد ترجمه شوند",
      exampleEn: "shoes, sandals, socks, gloves, glasses, pants, trousers",
    },
    {
      conditionFa: "۲. خط قرمز a/an: هرگز a پیش از پوشاک دوقسمتی نمی‌آید",
      choiceEn: "NO a/an + pair item",
      cuesFa: "برای بیان «عینک» یا «شلوار» مستقیم از شکل جمع بدون a/an استفاده کن",
      exampleEn: "My glasses are black. (NOT a glasses)",
    },
    {
      conditionFa: "۳. نکتهٔ تکمیلی: بیان «یک جفت» با واحد مفرد a pair of",
      choiceEn: "a pair of + plural noun",
      cuesFa: "خود پوشاک همچنان جمع می‌ماند (shoes / trousers) اما واحد a pair مفرد است",
      exampleEn: "I have a pair of black shoes.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "تطابق فعل و صفت اشاره با اسم همیشه جمع",
      leftFormulaEn: "These trousers are blue.",
      rightTitleFa: "خطای ترجمهٔ تحت‌اللفظی از فارسی",
      rightFormulaEn: "NOT This trousers is blue.",
      noteFa: "در فارسی می‌گوییم «این شلوار آبی است»، اما در انگلیسی trousers همیشه جمع است و these و are می‌گیرد.",
    },
    {
      leftTitleFa: "حفظ s پایانی و نبود a پیش از پوشاک دوقسمتی",
      leftFormulaEn: "My glasses are new.",
      rightTitleFa: "حذف s یا آوردن a قبل از عینک",
      rightFormulaEn: "NOT My glasse is new. / NOT a glasses",
      noteFa: "واژهٔ glasses همیشه با es نوشته می‌شود و پیش از آن a نمی‌آید.",
    },
    {
      leftTitleFa: "نکتهٔ تکمیلی a pair of و تمایز معنایی glass / glasses",
      leftFormulaEn: "a pair of shoes / a glass of water",
      rightTitleFa: "کاربرد غلط a پیش از پوشاک جمع",
      rightFormulaEn: "NOT a shoes / NOT a glasses",
      noteFa: "عبارت a glass of water یعنی «یک لیوان آب» و کاملاً سالم است؛ اما عینک همیشه glasses (جمع) است.",
    },
  ],
  reinforcementItemIds: ["g7-5-1-ref-1", "g7-5-1-ref-2"],
};
