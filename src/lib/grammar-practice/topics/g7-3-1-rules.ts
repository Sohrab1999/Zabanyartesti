/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی جدول 1st–12th و 21st–23rd مبحث `[g7-3-1]`.
 * خلوص کامل LTR در تمام فرمول‌های انگلیسی و استفاده از تعبیر دقیق «ده‌تایی‌ها» بدون بک‌تیک خام.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_3_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-3-1-cardinal-vs-ordinal",
    titleFa: "جابه‌جایی عدد اصلی (شمارشی) و عدد ترتیبی در تعداد، رتبه یا تاریخ",
    signalFa: "به کار بردن عدد اصلی (one, two, three, thirty-three) به‌جای ترتیبی در رتبه/تاریخ یا بالعکس.",
    pattern: /\bthe\s+(?:one|two|three|five|twelve|twenty-one|thirty-one|thirty-three)\s+(?:day|student|book|of)\b/i,
    hints: {
      hint1Fa:
        "به نقش عدد در جمله دقت کن: آیا می‌خواهیم «تعداد» چیزی را بشماریم یا «رتبه و تاریخ» آن را بیان کنیم؟",
      hint2Fa:
        "برای بیان تعداد از عدد اصلی (one, two, three) و برای بیان رتبه یا تاریخ (معمولاً پس از the) از عدد ترتیبی (first, second, third) استفاده کن.",
      finalAnswerFa:
        "نمونهٔ درست: I have two books. (تعداد = اصلی) | This is my second book. / the third of May (رتبه و تاریخ = ترتیبی).",
      ruleSummaryFa:
        "تعداد ← عدد اصلی (Cardinal: one, two, three) | رتبه و تاریخ ← عدد ترتیبی (Ordinal: first, second, third).",
    },
  },
  {
    code: "g7-3-1-and-in-two-digit",
    titleFa: "افزودن کلمهٔ and میان ده‌تایی و یکان یا حذف خط‌تیره",
    signalFa: "نوشتن twenty and one، forty and one یا نوشتن twenty three / thirty first بدون خط‌تیره (-).",
    pattern: /\b(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:\s+and)?\s+(?:one|two|three|four|five|six|seven|eight|nine|first|second|third)\b/i,
    hints: {
      hint1Fa:
        "در انگلیسی میان ده‌تایی و یکان کلمهٔ «و» (and) می‌آید یا دو بخش با خط‌تیره به هم وصل می‌شوند؟",
      hint2Fa:
        "کلمهٔ and را حذف کن و میان ده‌تایی (twenty, thirty, forty...) و یکان یک خط‌تیره (-) قرار بده.",
      finalAnswerFa:
        "نمونهٔ درست: 21 = twenty-one | 23 = twenty-three | 41 = forty-one | 21st = twenty-first.",
      ruleSummaryFa:
        "اعداد دورقمی انگلیسی بدون and و با خط‌تیره نوشته می‌شوند: tens + - + ones (مانند twenty-three).",
    },
  },
  {
    code: "g7-3-1-regularized-ordinal",
    titleFa: "ساختن صورت قیاسی غلط با -th یا ترتیبی‌کردن ده‌تایی در اعداد مرکب",
    signalFa: "نوشتن oneth, twoth, threeth, fiveth, twelveth, twenty-twoth یا ترتیبی کردن ده‌تایی (twentieth-first, thirtieth-third).",
    pattern: /\b(?:oneth|twoth|threeth|fiveth|fifthth|twelveth|one-th|two-th|three-th|five-th|twelve-th|(?:twenty|thirty)-?(?:oneth|twoth|threeth)|(?:twentieth|thirtieth)-(?:first|second|third|one|two|three))\b/i,
    hints: {
      hint1Fa:
        "آیا این عدد از بی‌قاعده‌های ۱ تا ۳ یا تغییر املای ۵ و ۱۲ است؟ و در اعداد مرکب ۲۱م به بعد کدام رقم ترتیبی می‌شود؟",
      hint2Fa:
        "شکل‌های اول، دوم، سوم، پنجم و دوازدهم را به‌صورت first، second، third، fifth و twelfth بنویس؛ در ۲۱م به بعد فقط یکان ترتیبی می‌شود و ده‌تایی ساده می‌ماند.",
      finalAnswerFa:
        "نمونهٔ درست: 3rd = third | 5th = fifth | 12th = twelfth | 21st = twenty-first | 33rd = thirty-third.",
      ruleSummaryFa:
        "بی‌قاعده‌ها: first, second, third, fifth, twelfth | در اعداد مرکب فقط یکان ترتیبی می‌شود (twenty-first نه twentieth-first).",
    },
  },
  {
    code: "g7-3-1-teen-ty-confusion",
    titleFa: "جابه‌جایی پسوندهای -teen و -ty یا املای نادرست forty",
    signalFa: "اشتباه‌گرفتن اعداد ۱۳ تا ۱۹ (-teen) با ده‌تایی‌های ۲۰ تا ۹۰ (-ty) یا نوشتن fourty به‌جای forty.",
    pattern: /\b(?:fourty|fourty-\w+|twenteen|thirteenty|fifeteen|four-ty)\b/i,
    hints: {
      hint1Fa:
        "بررسی کن عدد مورد نظر بین ۱۳ تا ۱۹ (-teen) است یا از ده‌تایی‌های ۲۰ تا ۹۰ (-ty)؛ و در ۴۰ آیا حرف u نوشته می‌شود؟",
      hint2Fa:
        "اعداد ۱۳ تا ۱۹ با -teen پایان می‌یابند (fourteen = ۱۴) و ده‌تایی‌ها با -ty (twenty = ۲۰، forty = ۴۰ بدون حرف u).",
      finalAnswerFa:
        "نمونهٔ درست: 14 = fourteen | 20 = twenty | 40 = forty | 41 = forty-one.",
      ruleSummaryFa:
        "۱۳ تا ۱۹ ← -teen (fourteen, sixteen, nineteen) | ده‌تایی‌ها ← -ty (twenty, thirty, forty بدون u).",
    },
  },
];

export const G7_3_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: جدول 1st–12th، الگوی 21st–23rd و ده‌تایی‌ها (-ty / -teen)",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. یکم تا دوازدهم (بی‌قاعده‌ها و تغییر املای ۵ و ۱۲)",
      choiceEn: "1st-3rd / 5th / 12th",
      cuesFa: "یکم تا سوم کاملاً بی‌قاعده و ۵م و ۱۲م با تغییر املا ساخته می‌شوند",
      exampleEn: "first, second, third, fifth, twelfth",
    },
    {
      conditionFa: "۲. اعداد دورقمی ترتیبی (فقط یکان ترتیبی می‌شود + خط‌تیره)",
      choiceEn: "tens + - + first/second/third",
      cuesFa: "ده‌تایی ساده می‌ماند و فقط رقم یکان با خط‌تیره ترتیبی می‌شود",
      exampleEn: "21st = twenty-first",
    },
    {
      conditionFa: "۳. تفاوت ۱۳ تا ۱۹ با ده‌تایی‌ها (بدون and و بدون u در 40)",
      choiceEn: "-teen (13-19) / -ty (20-90)",
      cuesFa: "در ۴۰ حرف u حذف می‌شود و بین ده‌تایی و یکان and نمی‌آید",
      exampleEn: "14 = fourteen / 40 = forty",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "بی‌قاعده‌های ترتیبی پایه (1st–12th)",
      leftFormulaEn: "third / fifth / twelfth",
      rightTitleFa: "صورت‌های قیاسی نادرست",
      rightFormulaEn: "NOT threeth / fiveth / twelveth",
      noteFa: "در ۵م (fifth) و ۱۲م (twelfth) املای ریشه تغییر می‌کند و هرگز fiveth یا twelveth نمی‌نویسیم.",
    },
    {
      leftTitleFa: "اعداد ترتیبی ۲۱م به بعد",
      leftFormulaEn: "21st = twenty-first",
      rightTitleFa: "۱۱م تا ۱۳م و خطای ترتیبی‌کردن دهگان",
      rightFormulaEn: "11th = eleventh (NOT twentieth-first)",
      noteFa: "اعداد ۱۱م تا ۱۳م با -th ساخته می‌شوند، اما در ۲۱م، ۲۲م و ۲۳م ده‌تایی ساده با first/second/third می‌آید.",
    },
    {
      leftTitleFa: "اتصال ده‌تایی و یکان و املای ۴۰",
      leftFormulaEn: "23 = twenty-three / 40 = forty",
      rightTitleFa: "خطای افزودن and یا u اضافه",
      rightFormulaEn: "NOT twenty and three / NOT fourty",
      noteFa: "میان ده‌تایی و یکان خط‌تیره می‌گذاریم (بدون and) و ۴۰ را بدون حرف u به‌صورت forty می‌نویسیم.",
    },
  ],
  reinforcementItemIds: ["g7-3-1-ref-1", "g7-3-1-ref-2"],
};
