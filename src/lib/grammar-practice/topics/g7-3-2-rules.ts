/**
 * قوانین ۳گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی جدول سه‌گانهٔ اعشار، کسر و درصد مبحث `[g7-3-2]`.
 * خلوص کامل LTR در تمام فرمول‌های انگلیسی و پرهیز کامل از بک‌تیک خام.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_3_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-3-2-decimal-as-whole-number",
    titleFa: "خواندن رقم‌های بعد از ممیز به‌صورت عدد چندرقمی یا کاربرد comma/dot",
    signalFa: "خواندن 2.14 به‌صورت two point fourteen یا 36.25 به‌صورت point twenty-five یا استفاده از comma/dot به‌جای point.",
    pattern: /\b(?:point\s+(?:ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:-\w+)?|(?:zero|naught|one|two|three|thirty-six)\s+(?:comma|dot)\s+\w+)\b/i,
    hints: {
      hint1Fa:
        "در خوانش اعداد اعشاری انگلیسی، برای ممیز چه واژه‌ای می‌آوریم و رقم‌های سمت راست ممیز را یکجا می‌خوانیم یا تک‌به‌تک؟",
      hint2Fa:
        "برای ممیز همیشه point بگذار و رقم‌های بعد از point را جداجدا و تک‌رقمی بخوان (مثلاً 14 بعد از ممیز می‌شود one four نه fourteen).",
      finalAnswerFa:
        "نمونهٔ درست: 0.05 = naught point zero five | 2.14 = two point one four | 36.25% = thirty-six point two five percent.",
      ruleSummaryFa:
        "الگوی اعشار: بخش صحیح (یا naught/zero) + point + تک‌تک رقم‌های اعشاری (بدون عدد چندرقمی و بدون comma).",
    },
  },
  {
    code: "g7-3-2-fraction-both-cardinal",
    titleFa: "خواندن مخرج کسر با عدد اصلی یا نوشتن one second به‌جای one half",
    signalFa: "نوشتن one three، three four، five six یا به کار بردن one second برای کسر 1/2.",
    pattern: /\b(?:one\s+three|three\s+four|five\s+six|one\s+two|one\s+second|third\s+four|fifth\s+six)\b/i,
    hints: {
      hint1Fa:
        "در کسر انگلیسی صورت و مخرج هر دو عدد اصلی هستند یا صورت اصلی و مخرج ترتیبی است؟ و برای 1/2 چه استثنایی داریم؟",
      hint2Fa:
        "صورت کسر را عدد اصلی (one, three, five) و مخرج را عدد ترتیبی (third, fourth/fourths, sixth/sixths) بخوان؛ اما برای 1/2 همیشه بگو one half.",
      finalAnswerFa:
        "نمونهٔ درست: 1/3 = one third | 3/4 = three fourth / three fourths | 5/6 = five sixth / five sixths | 1/2 = one half.",
      ruleSummaryFa:
        "الگوی کسر: صورت (عدد اصلی) + مخرج (عدد ترتیبی) | استثنای مهم: 1/2 = one half (هرگز one second نیست).",
    },
  },
  {
    code: "g7-3-2-percent-before-number",
    titleFa: "آوردن percent پیش از عدد یا جمع بستن آن (percents)",
    signalFa: "گذاشتن percent پیش از عدد مانند ترجمهٔ فارسی (percent twenty-five) یا افزودن s جمع به percent.",
    pattern: /\b(?:percents?\s+(?:five|twenty-five|thirty-six|seventy-five|one\s+hundred|four\s+hundred|\d+)|percents)\b/i,
    hints: {
      hint1Fa:
        "در انگلیسی واژهٔ percent (درصد) قبل از عدد می‌آید یا بعد از عدد؟ آیا پسوند جمع s می‌گیرد؟",
      hint2Fa:
        "ابتدا عدد را کامل به حروف انگلیسی بنویس و سپس در پایان، واژهٔ مفرد percent را (بدون s) اضافه کن.",
      finalAnswerFa:
        "نمونهٔ درست: 5% = five percent | 25% = twenty-five percent | 100% = one hundred percent | 400% = four hundred percent.",
      ruleSummaryFa:
        "الگوی درصد: عدد صحیح یا اعشاری به حروف + percent (همیشه در پایان و بدون s جمع).",
    },
  },
];

export const G7_3_2_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: جدول مقایسهٔ سه‌گانهٔ اعشار، کسر و درصد (صفحات ۶۱ و ۶۲)",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. اعشار (Decimals): ممیز با point و رقم‌های بعد از آن تک‌رقمی",
      choiceEn: "integer + point + single digits",
      cuesFa: "صفر قبل از ممیز naught/zero و صفر بعد از ممیز zero یا oh خوانده می‌شود",
      exampleEn: "0.05 = naught point zero five",
    },
    {
      conditionFa: "۲. کسر (Fractions): صورت اصلی + مخرج ترتیبی (و استثنای 1/2)",
      choiceEn: "cardinal + ordinal | 1/2 = one half",
      cuesFa: "صورت با عدد اصلی و مخرج با عدد ترتیبی می‌آید؛ در 1/2 از half استفاده می‌کنیم",
      exampleEn: "1/3 = one third | 3/4 = three fourth(s)",
    },
    {
      conditionFa: "۳. درصد (Percent): عدد صحیح یا اعشاری + واژهٔ مفرد percent در پایان",
      choiceEn: "number + percent",
      cuesFa: "برخلاف فارسی percent همیشه بعد از عدد و بدون s جمع می‌آید",
      exampleEn: "36.25% = thirty-six point two five percent",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "خوانش درست اعشار (تک‌رقمی پس از point)",
      leftFormulaEn: "2.14 = two point one four",
      rightTitleFa: "خطای عدد چندرقمی یا comma",
      rightFormulaEn: "NOT two point fourteen / NOT comma",
      noteFa: "پس از point هر رقم را جداگانه بخوان: در 36.25% می‌گوییم thirty-six point two five percent نه point twenty-five.",
    },
    {
      leftTitleFa: "خوانش درست کسر (صورت اصلی + مخرج ترتیبی)",
      leftFormulaEn: "3/4 = three fourth(s) | 1/2 = one half",
      rightTitleFa: "خطای دو عدد اصلی یا one second",
      rightFormulaEn: "NOT three four / NOT one second",
      noteFa: "در کتاب 3/4 به‌صورت three fourth آمده و صورت استاندارد three fourths / three quarters نیز درست است؛ اما three four همیشه غلط است.",
    },
    {
      leftTitleFa: "خوانش درست درصد (percent در پایان)",
      leftFormulaEn: "25% = twenty-five percent",
      rightTitleFa: "خطای پیش‌گذاشتن یا جمع بستن percent",
      rightFormulaEn: "NOT percent twenty-five / NOT percents",
      noteFa: "در انگلیسی همیشه اول عدد را می‌گوییم و سپس واژهٔ مفرد percent را در پایان می‌آوریم.",
    },
  ],
  reinforcementItemIds: ["g7-3-2-ref-1", "g7-3-2-ref-2"],
};
