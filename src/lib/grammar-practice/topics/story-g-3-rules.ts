/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [story-g-3]
 * (جمله‌واره‌های موصولی who, which, that, where و ربط‌دهنده‌های داستان).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const STORY_G_3_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "story-g-3-who-which-swap",
    titleFa: "به‌کاربردن which برای انسان یا who برای شیء",
    signalFa: "نوشتن The shopkeeper which sold... یا The key who he found...",
    pattern: /\b(?:shopkeeper|stranger|man|woman|boy|girl|friend|traveler)\s+which\b|\b(?:coat|key|ticket|bag|hat|box|book|door|house)\s+who\b/i,
    hints: {
      hint1Fa: "اسمِ درست قبل از جای‌خالی یک شخص است یا یک شیء؟",
      hint2Fa: "برای شخص (shopkeeper, stranger) از who (یا that) و برای شیء (coat, key) از which (یا that) استفاده کنید.",
      finalAnswerFa: "صورت صحیح: The shopkeeper who sold... و The key which he found...",
      ruleSummaryFa: "انسان → who / that؛ شیء → which / that.",
    },
  },
  {
    code: "story-g-3-resumptive-pronoun",
    titleFa: "باقی گذاشتن ضمیر تکراری هنگام پیوند دو جمله",
    signalFa: "نوشتن The shopkeeper who he sold... یا The coat which he bought it...",
    pattern: /\b(?:who|that)\s+(?:he|she|they)\s+(?:sold|bought|found|opened|saw|met)\b|\b(?:which|that)\s+(?:i|you|he|she|we|they)\s+(?:bought|found|sold|lost|opened|saw)\s+(?:it|them)\b/i,
    hints: {
      hint1Fa: "آیا در جملهٔ پیوندخورده ضمیر اضافه‌ای از جملهٔ دوم جا مانده است؟",
      hint2Fa: "خودِ who / which / that جای ضمیر (he / it / them) را می‌گیرد؛ پس ضمیر تکراری باید حذف شود.",
      finalAnswerFa: "شکل درست: The shopkeeper who sold... و The coat which he bought was warm.",
      ruleSummaryFa: "ضمیر موصولی جای ضمیر تکراری را می‌گیرد → he / she / it تکراری حذف شود.",
    },
  },
  {
    code: "story-g-3-wrong-story-connector",
    titleFa: "انتخاب ربط‌دهندهٔ ناسازگار با روند داستان",
    signalFa: "آوردن Finally, در شروع ماجرا یا First, برای اتفاق غافلگیرکننده در میانهٔ داستان.",
    hints: {
      hint1Fa: "این جمله در شروع داستان است، یک اتفاق غافلگیرکننده در میانه است، یا پایان ماجرا؟",
      hint2Fa: "برای شروع First، برای اتفاق ناگهانی Suddenly، برای گام بعدی Then / After that و برای پایان Finally به کار می‌رود.",
      finalAnswerFa: "پاسخ مناسب برای اتفاق ناگهانی میانهٔ داستان: Suddenly,",
      ruleSummaryFa: "شروع: First, | توالی: Then, / After that, | ناگهانی: Suddenly, | پایان: Finally,",
    },
  },
  {
    code: "story-g-3-where-instead-of-which-for-place-subject",
    titleFa: "به‌کاربردن where وقتی اسم مکان نقش فاعل یا مفعول مستقیم دارد",
    signalFa: "نوشتن The old house where stood on the hill... به‌جای which / that.",
    pattern: /\b(?:house|shop|park|cafe|café|station|village|city|room|building)\s+where\s+(?:stood|opened|closed|had|was|were|is|are)\b/i,
    hints: {
      hint1Fa: "آیا بلافاصله بعد از جای‌خالی فعل آمده (خانه خودش فاعل است) یا جملهٔ کامل با فاعل دیگر (در آن مکان)؟",
      hint2Fa: "چون اسم مکان خودش فاعل فعل بعدی است (نه «در آن مکان»)، باید از which یا that استفاده کنید.",
      finalAnswerFa: "شکل درست: The old house which (that) stood on the hill was empty.",
      ruleSummaryFa: "مکان + جملهٔ کامل (در آن) → where | مکان + فعل (فاعل) → which / that.",
    },
  },
];

export const STORY_G_3_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: ضمایر موصولی پایه و ربط‌دهنده‌های جریان داستان",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. شخصیت داستان (انسان)",
      choiceEn: "Person + who / that + Verb",
      cuesFa: "مرجع انسانی مثل shopkeeper، stranger، old man (بدون he/she تکراری)",
      exampleEn: "The shopkeeper who sold him the coat smiled politely.",
    },
    {
      conditionFa: "۲. شیء یا مکانِ فاعل/مفعول مستقیم",
      choiceEn: "Thing / Place (subject) + which / that",
      cuesFa: "مرجع غیرانسانی مثل coat، key، ticket یا مکانی که بلافاصله بعدش فعل می‌آید",
      exampleEn: "He showed me the small key which he had found in the park.",
    },
    {
      conditionFa: "۳. مکانِ وقوع عمل و ربط‌دهنده‌های داستانی",
      choiceEn: "Place + where + Clause | Suddenly, / Finally,",
      cuesFa: "وقتی عمل در آن مکان رخ می‌دهد → where؛ پس از قید ابتدای جمله → کاما",
      exampleEn: "Suddenly, the door opened and a stranger stepped inside.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "تطابق درست who و which",
      leftFormulaEn: "The shopkeeper who sold... / The key which he found...",
      rightTitleFa: "خطای جابه‌جایی مرجع",
      rightFormulaEn: "NOT The shopkeeper which... / NOT The key who...",
      noteFa: "انسان با who/that و شیء با which/that معرفی می‌شود.",
    },
    {
      leftTitleFa: "حذف ضمیر تکراری",
      leftFormulaEn: "The coat which he bought was warm.",
      rightTitleFa: "خطای باقی ماندن it / he",
      rightFormulaEn: "NOT The coat which he bought it was warm.",
      noteFa: "ضمیر موصولی خودش جانشین ضمیر دوم است.",
    },
    {
      leftTitleFa: "مکان در نقش فاعل و مکانِ وقوع عمل",
      leftFormulaEn: "the shop where he bought it / the shop which opened",
      rightTitleFa: "خطای آوردن where پیش از فعل",
      rightFormulaEn: "NOT the old house where stood on the hill",
      noteFa: "اگر بلافاصله فعل بیاید، which/that لازم است نه where.",
    },
  ],
  reinforcementItemIds: ["story-g-3-ref-1", "story-g-3-ref-2"],
};
