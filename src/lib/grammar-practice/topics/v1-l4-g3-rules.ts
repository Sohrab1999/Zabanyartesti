/**
 * ۵ کد خطای اختصاصی مبحث [l4-g3] (`vision-one:l4-g3`)، نردبان راهنمای ۳پله‌ای
 * و بستهٔ بازآموزی ۳شاخه‌ای + جدول سه‌سطری با فرمول‌های خالص LTR.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const V1_L4_G3_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "l4g3-regularized-irregular-adverb",
    titleFa: "باقاعده‌سازی قیدهای بی‌قاعده (fastly / goodly / friendlyly) یا خلط معنایی hard/hardly و late/lately",
    signalFa: "افزودن -ly به قیدهای بی‌قاعده یا جایگزینی نادرست hard با hardly و late با lately",
    pattern: /\b(?:fastly|goodly|friendlyly)\b/i,
    hints: {
      hint1Fa: "این واژه در گروه قیدهای بی‌قاعدهٔ جدول کتاب است یا شکل -lyدار آن معنای کاملاً متفاوتی دارد!",
      hint2Fa: "قیدهای بی‌قاعده: good → well، fast → fast، hard → hard («به‌سختی» در برابر hardly = «به‌ندرت/به‌زحمت») و late → late («دیر» در برابر lately = «اخیراً»).",
      finalAnswerFa: "شکل‌های درست: well / fast / hard / late (و در معنای «به‌ندرت»: hardly؛ در معنای «اخیراً»: lately).",
      ruleSummaryFa: "هرگز fastly / goodly نداریم: good→well، fast→fast، hard→hard (hardly = به‌ندرت) و late→late (lately = اخیراً).",
    },
  },
  {
    code: "l4g3-adj-instead-of-adverb",
    titleFa: "آوردن صفت به‌جای قید حالت پس از فعل کنشی (writes good / answered polite / played happy)",
    signalFa: "استفاده از صفت برای توصیف چگونگی انجام یک فعل کنشی (speak / write / drive / answer / play)",
    hints: {
      hint1Fa: "دقت کنید واژهٔ جای‌خالی اسم را توصیف می‌کند یا چگونگی انجام فعل کنشی جمله را؟",
      hint2Fa: "برای توصیف فعل کنشی (writes / drives / answered / played) همیشه به قید حالت (-ly یا بی‌قاعده مثل well / fast / hard) نیاز داریم.",
      finalAnswerFa: "مثال‌های درست: She writes novels well. · He answered politely. · The children played happily.",
      ruleSummaryFa: "قبل از اسم ← صفت | برای توصیف چگونگی فعل کنشی ← قید حالت (-ly / well / fast / hard).",
    },
  },
  {
    code: "l4g3-adverb-after-linking-verb",
    titleFa: "آوردن قید -ly پس از افعال ربطی (tastes deliciously / looks happily / smells well)",
    signalFa: "قرار دادن قید حالت بعد از افعال ربطی be / seem / look / feel / taste / smell",
    pattern: /\b(?:tastes?|smells?|looks?|seems?|feels?)\s+(?:deliciously|happily|nicely|well)\b/i,
    hints: {
      hint1Fa: "آیا فعل جمله (taste / smell / look / seem / feel / be) یک عمل فیزیکی است یا فعل ربطی که حالت فاعل را بیان می‌کند؟",
      hint2Fa: "طبق نکتهٔ کنکوری خط ۴۲۷ کتاب، بعد از افعال ربطی (be, seem, look, feel, taste, smell) همیشه صفت می‌آید نه قید.",
      finalAnswerFa: "مثال‌های درست: The soup smells good and tastes delicious. · He looks happy.",
      ruleSummaryFa: "پس از افعال ربطی (be / seem / look / feel / taste / smell) صفت می‌آید نه قید -ly.",
    },
  },
  {
    code: "l4g3-adverb-between-verb-and-object",
    titleFa: "قرار دادن قید حالت میان فعل و مفعول (helped generously poor people / speaks well English)",
    signalFa: "شکستن پیوند «فعل متعدی + مفعول» با قرار دادن قید حالت در میان آن دو",
    pattern: /\b(?:helped\s+generously\s+poor|speaks?\s+well\s+english|answered\s+politely\.?\s+all)\b/i,
    hints: {
      hint1Fa: "طبق نکتهٔ خط ۴۲۲ کتاب، آیا قید حالت اجازه دارد بین فعل و مفعول قرار بگیرد؟",
      hint2Fa: "هرگز فعل و مفعول را با قید جدا نکنید؛ قید را یا قبل از فعل اصلی بگذارید (generously helped poor people) یا به بعد از مفعول ببرید (speaks English well).",
      finalAnswerFa: "مثال‌های درست: The people of the town generously helped poor people. · She speaks English well.",
      ruleSummaryFa: "جایگاه قید حالت: قبل از فعل اصلی یا بعد از «فعل + مفعول» — هرگز بین فعل و مفعول نمی‌آید.",
    },
  },
  {
    code: "l4g3-ly-spelling-rule",
    titleFa: "خطای قاعدهٔ املای ساخت قید -ly (happyly / comfortablely / scientificly)",
    signalFa: "رعایت نکردن تبدیل‌های y→ily، able/ible→ably/ibly و ic→ically در فرمول خط ۴۰۵ کتاب",
    pattern: /\b(?:happyly|comfortablely|comfortablly|scientificly|politly|finaly|easyly|angryly)\b/i,
    hints: {
      hint1Fa: "به حروف پایانی صفت دقت کنید (y، able/ible یا ic)؛ پیش از افزودن -ly یک تغییر املایی لازم است.",
      hint2Fa: "طبق فرمول خط ۴۰۵ کتاب: y → ily (happy → happily)، حذف e در able/ible + y (comfortable → comfortably) و افزودن ally به ic (scientific → scientifically).",
      finalAnswerFa: "املای درست: happily · comfortably · scientifically.",
      ruleSummaryFa: "قواعد املای -ly: صفتِ y ← ily | صفتِ able/ible ← ably/ibly | صفتِ ic ← ically.",
    },
  },
];

export const V1_L4_G3_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: نقشهٔ ۳شاخه‌ای قیدهای حالت، قیدهای بی‌قاعده، املای -ly و جایگاه قید",
  decisionBranches: [
    {
      conditionFa: "۱. فعل کنشی (توصیف چگونگی کار)",
      choiceEn: "Action verb -> Adverb (-ly / well / fast / hard)",
      cuesFa: "پس از افعال کنشی مانند write / drive / speak / work / answer / play",
      exampleEn: "She writes novels well.",
    },
    {
      conditionFa: "۲. فعل ربطی (توصیف حالت فاعل)",
      choiceEn: "be / seem / look / taste / smell -> Adjective",
      cuesFa: "بیان وضعیت، ظاهر یا مزهٔ فاعل (بدون عمل فیزیکی) ← صفت، نه قید -ly",
      exampleEn: "The soup tastes delicious.",
    },
    {
      conditionFa: "۳. جایگاه قید (هرگز بین فعل و مفعول!)",
      choiceEn: "S + Adv + V + Obj  |  S + V + Obj + Adv",
      cuesFa: "فقط قبل از فعل اصلی یا پس از «فعل + مفعول»؛ هرگز میان فعل و مفعول نه!",
      exampleEn: "They generously helped poor people.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "قیدهای بی‌قاعدهٔ جدول منبع",
      leftFormulaEn: "good -> well | fast -> fast | hard -> hard | late -> late",
      rightTitleFa: "خطاها و تله‌های معنایی",
      rightFormulaEn: "NOT: goodly / fastly | hardly != hard | lately != late",
      noteFa: "hardly («به‌ندرت» و منفی‌ساز) و lately («اخیراً») قید حالتِ hard و late نیستند؛ friendly نیز صفت است.",
    },
    {
      leftTitleFa: "قواعد املای -ly (فرمول خط ۴۰۵)",
      leftFormulaEn: "happily / comfortably / scientifically",
      rightTitleFa: "املای نادرست رایج",
      rightFormulaEn: "NOT: happyly / comfortablely / scientificly",
      noteFa: "پایان y به ily، پایان able/ible به ably/ibly و پایان ic به ically تبدیل می‌شود.",
    },
    {
      leftTitleFa: "جایگاه درست قید و صفت ربطی",
      leftFormulaEn: "helped poor people generously | tastes delicious",
      rightTitleFa: "ساختارهای ممنوعه (خطوط ۴۲۲ و ۴۲۷)",
      rightFormulaEn: "NOT: helped generously poor people | tastes deliciously",
      noteFa: "قید هرگز میان فعل و مفعول قرار نمی‌گیرد و پس از افعال ربطی همیشه صفت می‌آید.",
    },
  ],
  reinforcementItemIds: ["v1-l4-g3-ref-1", "v1-l4-g3-ref-2"],
};
