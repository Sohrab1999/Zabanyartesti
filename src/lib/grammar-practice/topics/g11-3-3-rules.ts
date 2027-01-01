/**
 * ۶ کد خطای سند بالادستی مبحث [g11-3-3] (`grade-11:g11-3-3`) با نردبان راهنمای ۳پله‌ای
 * و بستهٔ بازآموزی «آزمون یک‌ثانیه‌ای هدف، منفی not to و قاعدهٔ make/let/help/stop» با ۳ شاخه و ۴ سطر خالص LTR.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G11_3_3_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g11-3-3-to-not-order",
    titleFa: "جابه‌جا نوشتن «not» در منفی کردن مصدر با to (یا آوردن don't/didn't قبل از to)",
    signalFa: "الگوهای نادرست مانند to not tell، to not make، don't tell یا not tell پس از صفت/فعل",
    pattern: /\b(?:to\s+not\s+[a-z]+|(?:don't|doesn't|didn't)\s+(?:to\s+)?[a-z]+|not\s+(?!to\b)[a-z]+)\b/i,
    hints: {
      hint1Fa: "جایگاه قید منفی‌ساز «not» را نسبت به علامت مصدری «to» بررسی کن.",
      hint2Fa: "در انگلیسی استاندارد و آزمون‌ها، برای منفی کردن مصدر با to، کلمهٔ «not» دقیقاً پیش از «to» می‌آید: not to + V1.",
      finalAnswerFa: "نمونه‌های درست: promised not to make · careful not to tell · in order not to be late.",
      ruleSummaryFa: "منفی مصدر با to همیشه «not to + V1» است (هرگز to not + V1 یا don't + V1 ننویسید).",
    },
  },
  {
    code: "g11-3-3-conjugated-after-to",
    titleFa: "صرف کردن فعل پس از «to» مصدری یا انتخاب V-ing/گذشته به‌جای مصدر با to",
    signalFa: "آوردن پسوند -s/-ed/-ing یا شکل گذشته بعد از to مصدری (to learned، to living، to taking، to drinking، seeing)",
    pattern: /\b(?:to\s+(?:living|taking|drinking|studying|cleaning|helping|going|buying|smoking|saw|learned|cleaned|goes|cleans)|(?:saw|cleans|cleaned|living|taking|drinking|seeing|helping|repairing|repaired))\b/i,
    hints: {
      hint1Fa: "آیا پس از علامت مصدری «to» می‌توان زمان جمله را دوباره روی فعل دوم اعمال کرد؟",
      hint2Fa: "تغییرات زمانی فقط روی فعل اول انجام می‌شود؛ پس از صفت‌ها (۲۷ صفت ص ۹۷)، ساختار It is + adj و علامت مصدری «to»، همیشه شکل سادهٔ فعل (to + V1) می‌آید.",
      finalAnswerFa: "نمونه‌های درست: surprised to see · for Peter to clean · safe to drink · fortunate to live · promised to help.",
      ruleSummaryFa: "بعد از to مصدری همیشه شکل سادهٔ فعل (V1) می‌آید؛ هیچ پسوند -s / -ed / -ing نگذارید.",
    },
  },
  {
    code: "g11-3-3-to-after-make-let",
    titleFa: "آوردن «to» اضافه پس از let یا make (در معنای وادار کردن در حالت معلوم)",
    signalFa: "الگوهای نادرست مانند let the students to speak، let me to go، made him to study یا made the players to run",
    pattern: /\b(?:to\s+speak|to\s+go|to\s+run|to\s+read|to\s+apologize|let\s+.+\s+to\s+[a-z]+)\b/i,
    hints: {
      hint1Fa: "فعل اصلی جمله (let یا make) به چه معناست و آیا در حالت معلوم پس از آن «to» می‌آید؟",
      hint2Fa: "پس از let و make (به معنای مجبور/وادار کردن در حالت معلوم)، مصدرِ بدون to یعنی شکل ساده (V1) می‌آید؛ فقط در مجهول (was made) یا معنای «ساختن برای هدف» از to + V1 استفاده می‌شود.",
      finalAnswerFa: "نمونه‌های درست: didn't let the students speak · made the players run · was made to leave.",
      ruleSummaryFa: "let / make (وادار کردن معلوم) + مفعول + V1 (بدون to)؛ اما help هر دو صورت V1 و to V1 را می‌پذیرد.",
    },
  },
  {
    code: "g11-3-3-so-that-vs-in-order-to",
    titleFa: "خلط ساختار هدف عبارتی (in order to / so as to) با ساختار هدف جمله‌ای (so that / in order that)",
    signalFa: "گذاشتن جملهٔ کامل پس از in order to / so as to یا گذاشتن فعل سادهٔ V1 پس از so that / in order that",
    pattern: /^(?:in\s+order\s+(?:not\s+)?to|so\s+as\s+(?:not\s+)?to|so\s+that|in\s+order\s+that|to)$/i,
    hints: {
      hint1Fa: "آزمون یک‌ثانیه‌ای: بلافاصله بعد از جای خالی فقط یک فعل ساده (V1) آمده یا یک جملهٔ کامل (فاعل + فعل ناقص)؟",
      hint2Fa: "پس از in order to / so as to فقط فعل ساده (V1) می‌آید، اما پس از so that / in order that باید فاعل + فعل ناقص (can/could/will/would/may/might) بیاید.",
      finalAnswerFa: "نمونه‌های درست: went to the library in order to study · went to the library so that she could study.",
      ruleSummaryFa: "in order to / so as to + V1 (عبارتی) ≠ so that / in order that + Subject + Modal + V1 (جمله‌ای).",
    },
  },
  {
    code: "g11-3-3-stop-meaning-swap",
    titleFa: "خلط معنای «stop + V-ing» (ترک همیشگی) و «stop + to V1» (ایستادن موقت برای هدف)",
    signalFa: "انتخاب to smoke برای ترک سیگار یا انتخاب buying برای ایستادنِ موقت جهت خرید",
    pattern: /\b(?:to\s+smoke|buying)\b/i,
    hints: {
      hint1Fa: "در این جمله فاعل می‌خواهد عملی را برای همیشه ترک کند یا لحظه‌ای بایستد تا کار جدیدی انجام دهد؟",
      hint2Fa: "«stop + V-ing» یعنی متوقف کردن و ترک همیشگی همان عمل، ولی «stop + to V1» یعنی توقف موقت به قصد انجام کار دوم.",
      finalAnswerFa: "نمونه‌های درست: My father stopped smoking. (ترک کرد) · I stopped to buy a newspaper. (ایستاد تا بخرد).",
      ruleSummaryFa: "stop + V-ing = ترک همیشگی عادت/عمل؛ stop + to V1 = توقف موقت برای هدف.",
    },
  },
  {
    code: "g11-3-3-too-enough-position",
    titleFa: "جابه‌جایی جایگاه «enough» نسبت به اسم/صفت یا «too» نسبت به صفت",
    signalFa: "الگوهای نادرست مانند money enough to buy، enough old to drive یا heavy too to move",
    pattern: /\b(?:money\s+enough|enough\s+old|heavy\s+too|bicycle\s+enough)\b/i,
    hints: {
      hint1Fa: "واژهٔ کنار enough «اسم» است (مثل money) یا «صفت» است (مثل old / calm)؟",
      hint2Fa: "واژهٔ enough همیشه «قبل از اسم» (enough money to buy) و «بعد از صفت» (calm enough to help) قرار می‌گیرد؛ اما too همیشه قبل از صفت است (too heavy to move).",
      finalAnswerFa: "نمونه‌های درست: enough money to buy that bicycle · too heavy for him to move.",
      ruleSummaryFa: "enough + Noun + to V1 | Adj + enough + to V1 | too + Adj + (for obj) + to V1.",
    },
  },
];

export const G11_3_3_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: آزمون یک‌ثانیه‌ای هدف (in order to / so that)، منفی not to و قاعدهٔ make / let / help / stop",
  decisionBranches: [
    {
      conditionFa: "۱. آزمون یک‌ثانیه‌ایِ بیان هدف (عبارتی در برابر جمله‌ای)",
      choiceEn: "in order to, so as to + V1 | so that, in order that + Subj + Modal + V1",
      cuesFa: "بلافاصله بعد از جای خالی را ببین: فقط فعل ساده ← in order to؛ فاعل + can/could/will ← so that",
      exampleEn: "went in order to study | went so that she could study",
    },
    {
      conditionFa: "۲. قاعدهٔ make / let / help و منفی مصدر با not to",
      choiceEn: "let, make (active) + obj + V1 | help + obj + (to) V1 | not to + V1",
      cuesFa: "بعد از let و make (وادار کردن) بدون to؛ بعد از help هر دو مجاز؛ منفی همیشه not قبل از to",
      exampleEn: "didn't let us speak | helped me (to) repair | promised not to make",
    },
    {
      conditionFa: "۳. تقابل stop (+ V-ing / to V1) و جایگاه too / enough",
      choiceEn: "stop + V-ing (quit) vs stop + to V1 (pause) | enough + N | Adj + enough",
      cuesFa: "ترک همیشگی ← -ing؛ توقف برای هدف ← to V1؛ enough قبل از اسم و بعد از صفت",
      exampleEn: "stopped smoking vs stopped to buy | enough money to buy",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "هدف عبارتی (in order to / so as to + V1)",
      leftFormulaEn: "in order to study | so as not to fail",
      rightTitleFa: "هدف جمله‌ای (so that / in order that + Clause)",
      rightFormulaEn: "so that she could study | NOT: in order to she could",
      noteFa: "بعد از in order to هرگز فاعل نیاورید و بعد از so that هرگز بدون فاعل و فعل ناقص فعل ساده نگذارید.",
    },
    {
      leftTitleFa: "منفی مصدر (not to + V1) و فعل ساده پس از to",
      leftFormulaEn: "careful not to tell | surprised to see | safe to drink",
      rightTitleFa: "خطای جابه‌جایی not یا صرف فعل پس از to",
      rightFormulaEn: "NOT: to not tell | NOT: safe to drinking | NOT: to saw",
      noteFa: "علامت منفی not همیشه قبل از to است و فعل پس از to مصدری هرگز -s / -ed / -ing نمی‌گیرد.",
    },
    {
      leftTitleFa: "قاعدهٔ let / make (معلوم vs مجهول) و help دوجوابی",
      leftFormulaEn: "let students speak | made players run | was made to leave",
      rightTitleFa: "خطای آوردن to پس از let یا make سببی معلوم",
      rightFormulaEn: "NOT: let students to speak | NOT: made players to run",
      noteFa: "پس از help هر دو صورت repair و to repair درست است؛ اما پس از let و make معلوم، آوردن to غلط است.",
    },
    {
      leftTitleFa: "تقابل stop و جایگاه دقیق too / enough",
      leftFormulaEn: "stopped smoking (quit) | stopped to buy | enough money to buy",
      rightTitleFa: "خلط معنای stop یا جابه‌جایی enough با اسم/صفت",
      rightFormulaEn: "NOT: money enough to buy | NOT: enough old to drive",
      noteFa: "enough همیشه پیش از اسم (enough money) و پس از صفت (calm enough) می‌آید و too همواره پیش از صفت است.",
    },
  ],
  reinforcementItemIds: ["g11-3-3-ref-1", "g11-3-3-ref-2"],
};
