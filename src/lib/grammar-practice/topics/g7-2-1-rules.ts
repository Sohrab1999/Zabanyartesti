/**
 * قوانین ۳گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی جدول ۲×۲ «نزدیک/دور × مفرد/جمع» مبحث `[g7-2-1]`.
 * خلوص کامل LTR در تمام فرمول‌های انگلیسی و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_2_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-2-1-number-mismatch",
    titleFa: "ناهمخوانی تعداد (مفرد/جمع) میان صفت اشاره و اسم یا فعل جمله",
    signalFa: "به کار بردن This / That همراه با فعل are یا اسم جمع (مانند This are my friends) یا آوردن These / Those با فعل is یا اسم مفرد (مانند These is my sister).",
    pattern:
      /\b(?:(?:this|that)\s+(?:are|am|books|pens|bags|friends)|(?:these|those)\s+(?:is|am|a\s+|an\s+|book|pen|bag|sister))\b/i,
    hints: {
      hint1Fa:
        "ابتدا به تعداد دقت کن: آیا در این جمله به یک نفر/شیء اشاره می‌کنیم یا بیش از یک مورد؟",
      hint2Fa:
        "به فعل جمله (is یا are) و نشانهٔ جمع (-s) در اسم نگاه کن: مفرد با is همیشه This یا That می‌گیرد، و جمع با are همیشه These یا Those.",
      finalAnswerFa:
        "نمونهٔ درست: This is my sister. | That is your father. | These are my books. | Those are my friends.",
      ruleSummaryFa:
        "قانون تطابق تعداد: مفرد (+ is) -> This / That | جمع (+ are و اسم جمع) -> These / Those.",
    },
  },
  {
    code: "g7-2-1-distance-mismatch",
    titleFa: "جابه‌جایی فاصلهٔ نزدیک و دور (This/These در برابر That/Those)",
    signalFa: "به کار بردن That / Those برای اشیاء نزدیک (here / کنار من) یا به کار بردن This / These برای اشیاء دور (over there / in that yard).",
    pattern:
      /\b(?:(?:that|those)[^.?!]*\bhere\b|(?:this|these)[^.?!]*\b(?:over\s+there|in\s+that\s+yard)\b)/i,
    hints: {
      hint1Fa:
        "به فاصلهٔ شخص یا شیء از گوینده توجه کن: نزدیک ماست (here / کنار ما) یا دورتر ایستاده (over there / در حیاط)؟",
      hint2Fa:
        "برای اشیاء و افراد نزدیک همیشه از This (مفرد) یا These (جمع)، و برای موارد دور همیشه از That (مفرد) یا Those (جمع) استفاده کن.",
      finalAnswerFa:
        "نمونهٔ درست: This is my pen here. | These are my pens here. | That is my teacher over there. | Those are my friends in that yard.",
      ruleSummaryFa:
        "قانون فاصله: نزدیک (here) -> This / These | دور (over there / in that yard) -> That / Those.",
    },
  },
  {
    code: "g7-2-1-this-these-spelling",
    titleFa: "خلط شکل مفرد و جمع هم‌فاصله (This با These یا That با Those)",
    signalFa: "نوشتن یا انتخاب This به‌جای These (برای جمع نزدیک) یا That به‌جای Those (برای جمع دور) و برعکس.",
    pattern: /\b(?:this\s+are|these\s+is|that\s+are|those\s+is)\b/i,
    hints: {
      hint1Fa:
        "فاصله را درست تشخیص داده‌ای، اما شکل مفرد و جمع را جابه‌جا کرده‌ای: شکل کوتاه‌تر (This / That) مفرد است و شکل کشیده‌تر (These / Those) جمع.",
      hint2Fa:
        "نگاهی به فعل جمله بینداز: اگر فعل are یا اسم با -s آمده باید شکل جمع (These برای نزدیک و Those برای دور) بنویسی، و اگر is آمده شکل مفرد (This / That).",
      finalAnswerFa:
        "نمونهٔ درست: This (مفرد نزدیک) <-> These (جمع نزدیک) | That (مفرد دور) <-> Those (جمع دور).",
      ruleSummaryFa:
        "مقایسهٔ هم‌فاصله‌ها: نزدیک (This مفرد / These جمع) | دور (That مفرد / Those جمع).",
    },
  },
];

export const G7_2_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: جدول ۲×۲ صفات اشاره (نزدیک/دور × مفرد/جمع) و تطابق با is / are",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. مفرد + نزدیک (این — یک مورد کنار ما)",
      choiceEn: "This + is",
      cuesFa: "فعل is یا اسم مفرد + نشانهٔ نزدیکی (here / در دست من)",
      exampleEn: "This is my pen.",
    },
    {
      conditionFa: "۲. مفرد + دور (آن — یک مورد دورتر)",
      choiceEn: "That + is",
      cuesFa: "فعل is یا اسم مفرد + نشانهٔ دوری (over there / آنجا)",
      exampleEn: "That is my teacher over there.",
    },
    {
      conditionFa: "۳. جمع + نزدیک (این‌ها — چند مورد کنار ما)",
      choiceEn: "These + are",
      cuesFa: "فعل are و اسم جمع (-s) + نشانهٔ نزدیکی (here / کنار ما)",
      exampleEn: "These are my books here.",
    },
    {
      conditionFa: "۴. جمع + دور (آن‌ها — چند مورد دورتر)",
      choiceEn: "Those + are",
      cuesFa: "فعل are و اسم جمع (-s) + نشانهٔ دوری (over there / in that yard)",
      exampleEn: "Those are my friends in that yard.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "مفرد نزدیک (یک مورد کنار ما)",
      leftFormulaEn: "This is my bag.",
      rightTitleFa: "جمع نزدیک (چند مورد کنار ما)",
      rightFormulaEn: "These are my bags.",
      noteFa: "هنگام جمع بستن، هر سه بخش عوض می‌شوند: This -> These، is -> are و bag -> bags.",
    },
    {
      leftTitleFa: "مفرد دور (یک مورد در فاصلهٔ دور)",
      leftFormulaEn: "That is a tree over there.",
      rightTitleFa: "جمع دور (چند مورد در فاصلهٔ دور)",
      rightFormulaEn: "Those are trees over there.",
      noteFa: "برای اشیاء دور، مفرد با That is و جمع با Those are بیان می‌شود.",
    },
    {
      leftTitleFa: "تطابق درست مفرد (This / That)",
      leftFormulaEn: "This / That + is + singular",
      rightTitleFa: "الگوی نادرست تعداد",
      rightFormulaEn: "NOT This are / NOT That are",
      noteFa: "This و That هرگز با are یا am به کار نمی‌روند.",
    },
    {
      leftTitleFa: "تطابق درست جمع (These / Those)",
      leftFormulaEn: "These / Those + are + plural (-s)",
      rightTitleFa: "الگوی نادرست تعداد",
      rightFormulaEn: "NOT These is / NOT Those is",
      noteFa: "These و Those همیشه با فعل جمع are و اسم جمع همراه می‌شوند.",
    },
  ],
  reinforcementItemIds: ["g7-2-1-ref-1", "g7-2-1-ref-2"],
};
