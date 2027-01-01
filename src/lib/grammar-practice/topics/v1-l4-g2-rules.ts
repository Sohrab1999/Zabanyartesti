/**
 * ۵ کد خطای اختصاصی مبحث [l4-g2] (`vision-one:l4-g2`)، نردبان راهنمای ۳پله‌ای
 * و بستهٔ بازآموزی هرم ۳شاخه‌ای `in → on → at` + جدول سه‌سطری با فرمول‌های خالص LTR.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const V1_L4_G2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "l4g2-prep-before-last-next-every",
    titleFa: "آوردن حرف اضافه پیش از last / next / every / today / yesterday / tomorrow / tonight / nowadays",
    signalFa: "نوشتن at last night، on next Friday یا in every summer برخلاف استثنای خط ۳۷۶ منبع",
    pattern: /\b(?:in|on|at)\s+(?:last|next|every|today|yesterday|tomorrow|tonight|nowadays)\b/i,
    hints: {
      hint1Fa: "به واژهٔ بلافاصله پس از جای‌خالی دقت کنید؛ یکی از کلمات استثنای زمانی کتاب در آن دیده می‌شود.",
      hint2Fa: "پیش از today، yesterday، tomorrow، tonight، nowadays و عبارت‌های دارای every / last / next هرگز حرف اضافه (in / on / at) نمی‌آید.",
      finalAnswerFa: "پاسخ درست: — (بدون حرف اضافه). مثال کتاب: last night ✓ (نه at last night ✗) و next Friday ✓.",
      ruleSummaryFa: "قبل از last / next / every / today / yesterday / tomorrow / tonight / nowadays هیچ حرف اضافه‌ای نمی‌آید (Ø).",
    },
  },
  {
    code: "l4g2-time-scale-confusion",
    titleFa: "خلط هرم زمان (in / on / at) برای بازهٔ بزرگ، روز/تاریخ/تعطیلات و ساعت/غروب",
    signalFa: "انتخاب نادرست مانند in Shahrivar 22، in sunset، on Khordad، in Friday evening یا by / on the afternoon",
    hints: {
      hint1Fa: "مقیاس زمانی عبارت را در هرم زمان بسنجید: آیا ماه/فصل/سال/بخش روز است (in)، روز/تاریخ/تعطیلات/روز+بخش روز (on) یا ساعت/شب/غروب (at)؟",
      hint2Fa: "قانون هرم زمان: ماه و فصل و the afternoon ← in | روز، تاریخ، birthday، holiday و Friday evening ← on | ساعت، noon، night و sunset ← at.",
      finalAnswerFa: "مثال‌های درست: at the sunset · on Shahrivar 22, 1400 · on your birthday in Khordad · on Friday evening.",
      ruleSummaryFa: "هرم زمان: بازهٔ بزرگ (in) ← روز، تاریخ و تعطیلات (on) ← ساعت، شب و غروب (at).",
    },
  },
  {
    code: "l4g2-place-prep-confusion",
    titleFa: "خلط هرم مکان (in / on / at) برای شهر/کشور، سطح و نقاط ثابت (home / work / school)",
    signalFa: "انتخاب in home / in work به‌جای at home / at work، یا at Korea / at Iran به‌جای in Korea / in Iran",
    hints: {
      hint1Fa: "به نوع مکان توجه کنید: آیا فضای بزرگ/بسته (شهر، کشور، اتاق) است یا یک نقطهٔ مشخص و ثابت مثل home / work / school؟",
      hint2Fa: "طبق جدول مکان منبع: برای شهر و کشور و اتاق از in (in Tehran / in Korea)، برای سطح و رسانه از on (on the table / on TV) و برای home / work / school و پلاک از at استفاده می‌شود.",
      finalAnswerFa: "مثال‌های درست: at work · at home · in Korea · at 159 Main Street.",
      ruleSummaryFa: "هرم مکان: شهر/کشور/فضای بسته (in) ← سطح/رسانه (on) ← home/work/school و آدرس دقیق (at).",
    },
  },
  {
    code: "l4g2-transport-prep-error",
    titleFa: "خطا در حرف اضافهٔ وسیلهٔ نقلیه (by bus در برابر on the bus)",
    signalFa: "آوردن with bus، at bus یا by the bus به‌جای by bus (بدون معرف) یا on the bus (با معرف the)",
    pattern: /\b(?:with|at)\s+(?:bus|car|train|plane|taxi)\b|\bby\s+(?:the|a|an)\s+(?:bus|car|train|plane)\b/i,
    hints: {
      hint1Fa: "دقت کنید آیا نام وسیلهٔ نقلیه بدون معرف آمده (bus / car) یا همراه با معرف (the bus)؟",
      hint2Fa: "طبق نکته و جدول کتاب: برای روش رفت‌وآمد بدون معرف از by (by bus / by car) و برای حضور در اتوبوس با معرف از on (on the bus) استفاده می‌کنیم.",
      finalAnswerFa: "پاسخ درست: by bus (بدون معرف) و on the bus (با معرف the)؛ هرگز with bus یا by the bus ننویسید.",
      ruleSummaryFa: "وسیلهٔ نقلیه بدون معرف ← by (by car / by bus) | وسیله با معرف ← on the bus.",
    },
  },
  {
    code: "l4g2-between-vs-among",
    titleFa: "خلط between (بین دو مورد) با among (بین سه مورد یا بیشتر)",
    signalFa: "استفاده از among برای فاصلهٔ میان دو مکان/شخص مشخص یا استفاده از between برای گروهی بیش از دو مورد",
    hints: {
      hint1Fa: "تعداد طرف‌ها را بشمارید: آیا صحبت از فاصلهٔ میان دقیقاً ۲ مکان است یا میان ۳ مورد و بیشتر؟",
      hint2Fa: "طبق نکتهٔ خط ۳۹۱ منبع: برای بین دو چیز/مکان مشخص (the bank and the park) از between و برای بین چند چیز (۳ مورد یا بیشتر) از among استفاده می‌کنیم.",
      finalAnswerFa: "پاسخ درست: between (Our house is between the bank and the park.).",
      ruleSummaryFa: "بین ۲ مورد ← between | بین ۳ مورد یا بیشتر ← among.",
    },
  },
];

export const V1_L4_G2_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: هرم ۳شاخه‌ای زمان و مکان (in → on → at) + استثنای حذف حرف اضافه",
  decisionBranches: [
    {
      conditionFa: "۱. بازهٔ بزرگ یا فضای بسته",
      choiceEn: "in (month / season / year / city / country)",
      cuesFa: "ماه، فصل، سال، the morning / afternoon / evening، شهر و کشور",
      exampleEn: "in April / in 1984 / in Tehran",
    },
    {
      conditionFa: "۲. روز، تاریخ، سطح یا رسانه",
      choiceEn: "on (day / date / day+part / surface / TV)",
      cuesFa: "روز هفته، تاریخ کامل، Friday evening، تعطیلات (holiday/vacation)، on the bus",
      exampleEn: "on Friday evening / on the bus",
    },
    {
      conditionFa: "۳. ساعت دقیق یا نقطهٔ مشخص",
      choiceEn: "at (clock / night / sunset / home / address)",
      cuesFa: "ساعت، noon، night، sunset، سن (at the age of 26)، home / work / school و پلاک",
      exampleEn: "at 8 o'clock / at sunset / at home",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "ممنوعیت مطلق حرف اضافه (Ø — خط ۳۷۶)",
      leftFormulaEn: "last night / next Friday / every summer / yesterday",
      rightTitleFa: "خطای رایج (هرگز ننویسید)",
      rightFormulaEn: "NOT: at last night / on next Friday",
      noteFa: "پیش از today، yesterday، tomorrow، tonight، nowadays و عبارت‌های دارای every / last / next هیچ حرف اضافه‌ای نمی‌آید.",
    },
    {
      leftTitleFa: "بخش روز به‌تنهایی (in)",
      leftFormulaEn: "in the morning / in the evening",
      rightTitleFa: "نام روز + بخش روز (on)",
      rightFormulaEn: "on Monday morning / on Friday evening",
      noteFa: "به محض چسبیدن نام روز هفته به morning / afternoon / evening، حرف اضافه از in به on تغییر می‌کند.",
    },
    {
      leftTitleFa: "وسیله نقلیه بدون معرف و بین ۲ مورد",
      leftFormulaEn: "by car / by bus | between A and B",
      rightTitleFa: "وسیله با معرف و بین چند مورد",
      rightFormulaEn: "on the bus | among three students",
      noteFa: "برای وسیلهٔ نقلیه بدون معرف از by (نه with) و برای مسیر از from ... to استفاده می‌کنیم.",
    },
  ],
  reinforcementItemIds: ["v1-l4-g2-ref-1", "v1-l4-g2-ref-2"],
};
