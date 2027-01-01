/**
 * ۴ کد خطای اختصاصی مبحث [g11-1-1] (`grade-11:g11-1-1`)، نردبان راهنمای ۳پله‌ای
 * و بستهٔ بازآموزی ۳شاخه‌ای + جدول سه‌سطری با فرمول‌های خالص LTR.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G11_1_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g11-1-1-pluralizing-uncountable",
    titleFa: "جمع بستن یا آوردن a/an پیش از اسم غیرقابل‌شمارش (informations / advices / furnitures / a bread / a news)",
    signalFa: "افزودن -s جمع یا حرف تعریف a/an/many به اسامی غیرقابل‌شمارش ۹ دستهٔ منبع (تلهٔ فارسی)",
    pattern:
      /\b(?:informations|advices|homeworks|furnitures|traffics|breads|snows|a\s+(?:news|bread|advice|information|furniture|homework)|an\s+advice)\b/i,
    hints: {
      hint1Fa: "به تلهٔ شمارش‌پذیری فارسی/انگلیسی (صفحهٔ ۲۳) دقت کنید: آیا این اسم در انگلیسی اصلاً جمع بسته می‌شود یا a/an می‌گیرد؟",
      hint2Fa: "اسامی مانند news, information, advice, furniture, homework, traffic, bread, snow, fruit (در معنای کلی) غیرقابل‌شمارش‌اند؛ نه -s جمع می‌گیرند و نه a/an.",
      finalAnswerFa: "شکل درست: information / advice / homework / furniture / traffic / bread / news (و برای شمارش: a piece of advice / a loaf of bread).",
      ruleSummaryFa: "اسامی غیرقابل‌شمارش همیشه مفردند و هرگز a/an یا -s جمع نمی‌گیرند (به تلهٔ فارسی دقت کنید!).",
    },
  },
  {
    code: "g11-1-1-plural-verb-with-uncountable-or-news",
    titleFa: "آوردن فعل جمع (are / were / have) برای اسم غیرقابل‌شمارش یا ۶ اسم -sدارِ مفرد (news / physics)",
    signalFa: "فریب خوردن از -s پایانی یا معنای جمع در فارسی و انتخاب are / were / have به‌جای is / was / has",
    pattern:
      /\b(?:(?:there\s+)?(?:are|aren't|were|weren't)\s+(?:a\s+lot\s+of\s+snow|much\s+traffic|good\s+news|any\s+good\s+news)|(?:news|mathematics|physics|economics|gymnastics|mumps)\s+(?:are|were|have))\b/i,
    hints: {
      hint1Fa: "فعل جمله را با فاعل بررسی کنید: آیا اسم فاعل غیرقابل‌شمارش یا یکی از ۶ اسم به‌ظاهر جمع صفحهٔ ۲۴ است؟",
      hint2Fa: "طبق نکات صفحهٔ ۲۴، اسامی غیرقابل‌شمارش (snow / traffic) و ۶ اسم -sدارِ مفرد (news, mathematics, physics, economics, gymnastics, mumps) همیشه فعل مفرد (is / isn't / was / has) می‌گیرند.",
      finalAnswerFa: "مثال‌های درست: There is a lot of snow. · There was much traffic. · There isn't any good news. · Physics is difficult.",
      ruleSummaryFa: "اسم غیرقابل‌شمارش و ۶ اسم -sدار ص ۲۴ (news / mathematics / physics / economics / gymnastics / mumps) ← همیشه فعل مفرد!",
    },
  },
  {
    code: "g11-1-1-bare-singular-countable",
    titleFa: "آوردن اسم مفرد قابل‌شمارش بدون معرف (I have pen. / I have red pen.)",
    signalFa: "حذف معرف (a / an / the / this / my / one) پیش از اسم مفرد قابل‌شمارش یا بسنده‌کردن به صفت تنها",
    pattern: /\b(?:have\s+pen|have\s+red\s+pen|bought\s+red\s+car)\b/i,
    hints: {
      hint1Fa: "طبق نکتهٔ صفحهٔ ۲۲ کتاب، آیا اسم مفرد قابل‌شمارش می‌تواند بدون معرف در جمله بیاید؟",
      hint2Fa: "پیش از اسم مفرد قابل‌شمارش حتماً معرف لازم است (a / an / the / this / my / one). دقت کنید: صفتِ تنها (مثل red pen) جایگزین معرف نیست و باید a red pen باشد!",
      finalAnswerFa: "شکل درست: I have a pen. · I have a red pen. (همیشه معرف + صفت + اسم مفرد قابل‌شمارش).",
      ruleSummaryFa: "اسم مفرد قابل‌شمارش هرگز تنها نمی‌آید (حتی با صفت): I have a red pen. ✓ | I have red pen. ✗",
    },
  },
  {
    code: "g11-1-1-pluralizing-noun-instead-of-measure-unit",
    titleFa: "جمع بستن اسم غیرقابل‌شمارش به‌جای واحد شمارش یا مفرد نگه داشتن واحد پس از عدد جمع",
    signalFa: "گذاشتن -s روی اسم غیرقابل‌شمارش (three glass of milks) یا جمع نبستن واحد شمارش پس از عدد بزرگ‌تر از ۱",
    pattern:
      /\b(?:(?:glass|kilo|loaf|piece|bar|jar|bottle|cup|bag|slice)\s+of\s+(?:milks|meats|breads|advices|informations|waters|rices|sugars)|(?:two|three|four|five)\s+(?:glass|kilo|loaf|piece)\s+of)\b/i,
    hints: {
      hint1Fa: "وقتی از واحد شمارش (glass / kilo / loaf / piece / bar / bag) بعد از عدد بزرگ‌تر از ۱ استفاده می‌کنیم، کدام بخش باید جمع بسته شود؟",
      hint2Fa: "طبق جدول ۱۸ واحد شمارش صفحهٔ ۲۲، نشانِ جمع (-s / -es / -ves) فقط روی خود واحد شمارش می‌رود و اسم غیرقابل‌شمارش بعد از of همیشه مفرد می‌ماند.",
      finalAnswerFa: "مثال‌های درست: three glasses of milk · two kilos of meat · three loaves of bread · three pieces of information.",
      ruleSummaryFa: "در شمارش با واحدها: عدد (>1) + واحد شمارش جمع (glasses / kilos / loaves / pieces) + of + اسم غیرقابل‌شمارش مفرد.",
    },
  },
];

export const G11_1_1_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: نقشهٔ ۳شاخه‌ای اسم‌های قابل‌شمارش، غیرقابل‌شمارش، ۶ اسم -sدار و ۱۸ واحد شمارش",
  decisionBranches: [
    {
      conditionFa: "۱. مفرد قابل شمارش (معرف الزامی)",
      choiceEn: "a / an / the / this / my / one + (adj) + Noun",
      cuesFa: "اسم مفرد قابل شمارش هرگز بدون معرف نمی‌آید (صفتِ تنها مثل red pen معرف نیست!)",
      exampleEn: "I have a red pen.",
    },
    {
      conditionFa: "۲. غیرقابل شمارش و ۶ اسم -sدار",
      choiceEn: "Uncountable / news / physics -> Singular Verb (is / was)",
      cuesFa: "بدون a/an، بدون -s جمع و همیشه همراه با فعل مفرد (حتی با وجود -s در news و physics)",
      exampleEn: "There is a lot of snow.",
    },
    {
      conditionFa: "۳. شمارش با ۱۸ واحد اندازه‌گیری",
      choiceEn: "Number (>1) + Units (-s) + of + Uncountable",
      cuesFa: "نشانِ جمع فقط روی واحد شمارش می‌رود (glasses / kilos / loaves / pieces)، نه روی اسم غیرقابل‌شمارش",
      exampleEn: "three glasses of milk",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "۸ کلمهٔ پرتلهٔ فارسی (غیرقابل‌شمارش)",
      leftFormulaEn: "news / information / advice / furniture / homework / traffic / bread / money",
      rightTitleFa: "خطاهای رایج ممنوعه",
      rightFormulaEn: "NOT: a news / informations / advices / furnitures / homeworks",
      noteFa: "این اسامی با اینکه در فارسی جمع بسته می‌شوند، در انگلیسی غیرقابل‌شمارش‌اند و بدون a/an و -s جمع می‌آیند.",
    },
    {
      leftTitleFa: "۶ اسم به‌ظاهر جمع با فعل مفرد (ص ۲۴)",
      leftFormulaEn: "news / mathematics / physics / economics / gymnastics / mumps + is / was",
      rightTitleFa: "خطای فعل جمع با -s",
      rightFormulaEn: "NOT: The news are... | Physics are... | Mathematics have...",
      noteFa: "هر ۶ اسم جدول صفحهٔ ۲۴ با وجود پایان -s مفرد محسوب می‌شوند و همیشه فعل مفرد می‌گیرند.",
    },
    {
      leftTitleFa: "جمع بستن واحد شمارش در برابر اسم (ص ۲۲)",
      leftFormulaEn: "three glasses of milk | two kilos of meat | three loaves of bread",
      rightTitleFa: "جمع بستن نادرست اسم یا مفرد ماندن واحد",
      rightFormulaEn: "NOT: three glass of milks | two kilo of meats | three loaf of breads",
      noteFa: "در ساختار واحد شمارش، فقط واحد شمارش جمع بسته می‌شود (loaf → loaves، glass → glasses) و اسم بعد از of مفرد می‌ماند.",
    },
  ],
  reinforcementItemIds: ["g11-1-1-ref-1", "g11-1-1-ref-2"],
};
