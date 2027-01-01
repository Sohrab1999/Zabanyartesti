/**
 * ۴ کد خطای کنکوری مبحث [g11-1-3] (`grade-11:g11-1-3`)، نردبان راهنمای ۳پله‌ای
 * و بستهٔ بازآموزی ۳شاخه‌ای + کارت ۴سطری مقایسه با فرمول‌های خالص LTR.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G11_1_3_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g11-1-3-pluralizing-exact-hundred-thousand",
    titleFa: "جمع بستن hundred / thousand / million / billion بعد از عدد دقیق یا حذف of در مفهوم کلی",
    signalFa: "آوردن -s روی hundred/thousand/million پس از عدد دقیق (three hundreds) یا به‌کاربردن thousand بدون -s پیش از of",
    pattern:
      /\b(?:(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|\d+)\s+(?:hundreds|thousands|millions|billions)|(?:hundreds|thousands|millions|billions)\s+(?!of\b)[a-z]{3,}|(?:thousand|million|hundred)\s+of\b)\b/i,
    hints: {
      hint1Fa: "آیا پیش از hundred / thousand / million عدد دقیقی آمده یا عبارت مفهوم کلیِ همراه با of دارد؟",
      hint2Fa: "بعد از عدد دقیق (two, three, thirteen) هرگز -s و of نمی‌آید (two thousand)؛ اما در مفهوم کلی بدون عدد دقیق حتماً جمع + of می‌آید (millions of atoms).",
      finalAnswerFa: "نمونه‌های درست: three hundred horses · two thousand languages · millions of atoms · Thousands of birds.",
      ruleSummaryFa: "عدد دقیق + hundred/thousand/million (مفرد، بدون of) ↔ مفهوم کلی: hundreds/thousands/millions + of.",
    },
  },
  {
    code: "g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun",
    titleFa: "خطای خط‌تیرهٔ اعداد ۲۱–۹۹، آوردن معرف/حرف اضافه بین عدد و اسم یا برهم‌زدن ترتیب اجزای جمله",
    signalFa: "حذف خط‌تیره بین دهگان و یکان (forty seven)، گذاشتن خط‌تیره پیش از اسم (seventy-six-students)، آوردن the/these/from بین عدد و اسم، یا ترتیب غلط جمله",
    pattern:
      /\b(?:(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\s+(?:one|two|three|four|five|six|seven|eight|nine)\b|(?:one|two|three|four|five|six|seven|eight|nine)-(?:hundred|thousand|million)\b|(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)-(?:one|two|three|four|five|six|seven|eight|nine)-[a-z]+|(?:two|three|four|five|six|seven|eight|nine|ten|twelve|thirty-nine|forty-seven|hundred)\s+(?:the|a|an|this|that|these|those|my|your|his|her|our|their|from|in|at|on)\s+[a-z]+)\b/i,
    hints: {
      hint1Fa: "به جایگاه خط‌تیره (فقط بین دهگان و یکان ۲۱–۹۹)، نبود معرف/حرف اضافه بین عدد و اسم و ترتیب «فاعل + فعل + مفعول + حالت + مکان + زمان» دقت کنید.",
      hint2Fa: "خط‌تیره فقط بین دهگان و یکان (forty-seven) می‌آید، هرگز پیش از اسم یا روی hundred نیست، بین عدد و اسم فقط صفت می‌آید (four interesting books) و قید حالت پیش از قید مکان قرار می‌گیرد.",
      finalAnswerFa: "نمونه‌های درست: forty-seven books · Twelve thousand eight hundred forty-two · four interesting books · The children are playing football happily at the park right now.",
      ruleSummaryFa: "خط‌تیره فقط بین دهگان و یکان (21–99) | بین عدد و اسم فقط صفت (نه the/these/from) | ترتیب جمله: S+Aux+V+O+Manner+Place+Time.",
    },
  },
  {
    code: "g11-1-3-double-negative-with-seldom-rarely-hardly",
    titleFa: "آوردن قید منفی‌ساز not / n't / no در کنار قیدهای تکرار منفی‌ساز (rarely / seldom / hardly / never)",
    signalFa: "نفی مضاعف با ترکیب don't / doesn't / didn't / not همراه با rarely، seldom، hardly، barely، scarcely یا never",
    pattern:
      /\b(?:(?:don't|doesn't|didn't|do\s+not|does\s+not|did\s+not|not|no)\s+(?:rarely|seldom|hardly|barely|scarcely|never)|(?:rarely|seldom|hardly|barely|scarcely|never)\s+(?:don't|doesn't|didn't|not|no))\b/i,
    hints: {
      hint1Fa: "کدام قید تکرار در جمله به کار رفته است؟ آیا خودش بار منفی دارد؟",
      hint2Fa: "قیدهای rarely، barely، scarcely، hardly، seldom، hardly ever و never خودشان جمله را منفی می‌کنند؛ پس آوردن don't / not کنار آن‌ها نفی مضاعف و غلط است.",
      finalAnswerFa: "نمونه‌های درست: I rarely go swimming. · He seldom watches TV at night.",
      ruleSummaryFa: "قیدهای منفی‌ساز (rarely / seldom / hardly / barely / scarcely / never) با فعل مثبت می‌آیند (بدون not / don't).",
    },
  },
  {
    code: "g11-1-3-how-much-before-measure-unit",
    titleFa: "کاربرد How much پیش از واحد شمارش جمع (How much cups of...) یا جابه‌جایی How many / How much / How often",
    signalFa: "انتخاب How much قبل از واحد شمارش جمع (cups / bottles) یا به‌کاربردن How many قبل از اسم غیرقابل‌شمارش مستقیم (butter)",
    pattern:
      /\b(?:how\s+much\s+(?:cups|glasses|bottles|loaves|pieces|kilos|slices|bars|bags|bowls|boxes|students|books|apples)\b|how\s+many\s+(?:butter|milk|coffee|water|sugar|money|bread|rice)\b)\b/i,
    hints: {
      hint1Fa: "بلافاصله بعد از جای‌خالی را نگاه کنید: اسم غیرقابل‌شمارش آمده یا واحد شمارشِ جمع (مثل cups / bottles) یا پرسش تعداد دفعات تکرار؟",
      hint2Fa: "بلافاصله قبل از واحد شمارش جمع (cups of coffee / bottles of milk) از How many، قبل از اسم غیرقابل‌شمارش مستقیم (butter / sugar) از How much و برای تکرار فعل از How often استفاده می‌کنیم.",
      finalAnswerFa: "نمونه‌های درست: How much butter do you need? · How many cups of coffee do you drink? · How often do you have Math?",
      ruleSummaryFa: "How many + اسم/واحد جمع | How much + غیرقابل‌شمارش مستقیم | How often + بسامد تکرار.",
    },
  },
];

export const G11_1_3_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع کنکوری: نقشهٔ ۳شاخه‌ای نگارش اعداد، ترتیب اجزای جمله/قیدهای منفی‌ساز و پرسش با How many/much/often",
  decisionBranches: [
    {
      conditionFa: "۱. نگارش اعداد و خط‌تیره",
      choiceEn: "21-99 -> hyphen | 300 -> singular | hundreds + of | Num + Adj + Plural N",
      cuesFa: "بین عدد و اسم هرگز the / these / my / from یا خط‌تیره نمی‌آید؛ فقط صفت بین عدد و اسم می‌آید",
      exampleEn: "two hundred thirty-five cities",
    },
    {
      conditionFa: "۲. ترتیب جمله و قیدهای منفی‌ساز",
      choiceEn: "S + Aux + V + O + Manner + Place (small->big) + Time",
      cuesFa: "قیدهای rarely / seldom / hardly / barely / scarcely / never خودشان منفی‌اند (بدون not)؛ sometimes و قید زمان در ابتدا یا انتها می‌آیند",
      exampleEn: "I rarely go swimming.",
    },
    {
      conditionFa: "۳. پرسش با How many / How much / How often",
      choiceEn: "How many + Plural/Unit | How much + Uncountable | How often + Frequency",
      cuesFa: "به کلمهٔ بلافاصله بعد از جای‌خالی نگاه کنید (cups جمع است ← How many؛ butter غیرقابل‌شمارش است ← How much)",
      exampleEn: "How many cups of coffee...?",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "خط‌تیره فقط بین دهگان و یکان (۲۱–۹۹)",
      leftFormulaEn: "twenty-five languages | forty-seven books",
      rightTitleFa: "خطاهای خط‌تیرهٔ ممنوعه",
      rightFormulaEn: "NOT: seventy-six-students | NOT: forty seven books",
      noteFa: "خط‌تیره فقط بین دهگان و یکان می‌آید؛ هرگز بین یکان و اسم یا میان اعداد صد و هزار خط‌تیره نگذارید.",
    },
    {
      leftTitleFa: "عدد دقیق (300 بدون -s) در برابر مفهوم کلی",
      leftFormulaEn: "three hundred horses | eight thousand dollars",
      rightTitleFa: "مفاهیم کلی با جمع + of",
      rightFormulaEn: "hundreds of students | millions of atoms",
      noteFa: "بعد از عدد دقیق، hundred/thousand/million همیشه مفرد و بدون of است؛ بدون عدد دقیق با -s و of می‌آید.",
    },
    {
      leftTitleFa: "الگوی «عدد + صفت + اسم»",
      leftFormulaEn: "four interesting books | one interesting novel",
      rightTitleFa: "ممنوعیت معرف و حرف اضافه بین عدد و اسم",
      rightFormulaEn: "NOT: four these students | NOT: thirty-nine from lions",
      noteFa: "بین عدد و اسم هیچ حرف تعریف، صفت ملکی، صفت اشاره یا حرف اضافه‌ای نمی‌آید؛ تنها صفت توصیفی مجاز است.",
    },
    {
      leftTitleFa: "قید منفی‌ساز بدون not و How many + واحد شمارش",
      leftFormulaEn: "I rarely go swimming. | How many cups of coffee?",
      rightTitleFa: "نفی مضاعف و How much پیش از واحد جمع",
      rightFormulaEn: "NOT: I don't rarely go. | NOT: How much cups of coffee?",
      noteFa: "قیدهای منفی‌ساز (rarely/seldom/hardly/never) نیاز به not ندارند و پیش از واحد شمارش جمع همیشه How many می‌آید.",
    },
  ],
  reinforcementItemIds: ["g11-1-3-ref-1", "g11-1-3-ref-2"],
};
