/**
 * ۵ کد خطای کنکوری مبحث [g11-1-2] (`grade-11:g11-1-2`)، نردبان راهنمای ۳پله‌ای
 * و بستهٔ بازآموزی ۳شاخه‌ای + جدول ۴سطری با فرمول‌های خالص LTR.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G11_1_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g11-1-2-countable-uncountable-quantifier-swap",
    titleFa: "جابه‌جایی کمیت‌سنج جمع قابل‌شمارش با غیرقابل‌شمارش (many money / much friends / a few coffee)",
    signalFa: "ناسازگاری کمیت‌سنج انتخابی با قابل‌شمارش یا غیرقابل‌شمارش بودن اسم پس از جای‌خالی",
    pattern:
      /\b(?:many\s+(?:money|water|coffee|rice|time|butter|sugar)|much\s+(?:friends|books|apples|passengers|birds|times)|a\s+few\s+(?:coffee|water|rice|time|money)|a\s+little\s+(?:apples|passengers|books|friends))\b/i,
    hints: {
      hint1Fa: "اسمِ بعد از جای‌خالی جمع قابل‌شمارش است یا غیرقابل‌شمارش؟ (به جمع یا مفرد بودن و معنای دوگانهٔ ص ۲۸ دقت کن.)",
      hint2Fa: "برای جمع قابل‌شمارش {many, several, a few, few} و برای غیرقابل‌شمارش {much, a little, little, less} به کار می‌رود.",
      finalAnswerFa: "نمونه‌های درست: many apples / a few passengers / much time / a little coffee / a lot of water.",
      ruleSummaryFa: "قبل از جمع قابل‌شمارش: many / several / a few / few | قبل از غیرقابل‌شمارش: much / a little / little / less.",
    },
  },
  {
    code: "g11-1-2-much-in-positive-or-a-lot-of-years",
    titleFa: "کاربرد much تنها در جملهٔ مثبت (drinks much coffee) یا a lot of قبل از years / months / days",
    signalFa: "انتخاب much در جملهٔ خبری مثبت یا a lot of / lots of قبل از عبارت زمانی جمع",
    pattern: /\b(?:drinks\s+much\s+coffee|for\s+a\s+lot\s+of\s+years|for\s+lots\s+of\s+years)\b/i,
    hints: {
      hint1Fa: "به مثبت/منفی بودن جمله و وجود واژه‌های زمانی مانند years / months / weeks / days دقت کنید.",
      hint2Fa: "طبق نکات صفحهٔ ۲۵ کتاب، در جملهٔ مثبت به‌جای much تنها از a lot of / lots of (یا plenty of) و قبل از years/months/weeks/days فقط از many استفاده می‌کنیم.",
      finalAnswerFa: "شکل درست: drinks a lot of coffee (و معادل‌های lots of / plenty of) · for many years.",
      ruleSummaryFa: "در جملهٔ مثبت: a lot of / lots of (نه much تنها) | قبل از years / months / days: فقط many.",
    },
  },
  {
    code: "g11-1-2-few-vs-a-few-and-only-very-mismatch",
    titleFa: "جابه‌جایی few / a few یا little / a little و ترکیب نادرست با only / very",
    signalFa: "ناسازگاری معنای مثبت (کافی) و منفی (ناکافی) یا ترکیب غلط only few / very a little",
    pattern: /\b(?:only\s+(?:few|little)\b|very\s+a\s+(?:few|little)\b|very\s+few\s+time|only\s+a\s+few\s+water)\b/i,
    hints: {
      hint1Fa: "آیا جمله معنای مثبت («کافی») دارد یا منفی («ناکافی/تقریباً هیچ»)? و آیا کلیدواژهٔ only / just یا very قبلش آمده است؟",
      hint2Fa: "طبق نکات صفحهٔ ۲۶ کتاب، only / just همیشه با a few / a little و very همیشه با few / little (بدون a) به کار می‌رود.",
      finalAnswerFa: "شکل درست: only a few houses · only a little rice · very few friends · very little time.",
      ruleSummaryFa: "only / just + a few / a little (مثبت) ↔ very + few / little (منفی‌ساز، بدون not).",
    },
  },
  {
    code: "g11-1-2-one-of-plural-verb-or-singular-noun",
    titleFa: "خطای تطابق اسم و فعل در ساختارهای کنکوری one of / both / each-every",
    signalFa: "آوردن فعل جمع برای one of یا every، آوردن اسم مفرد پس از one of، یا فعل مفرد برای both",
    pattern: /\b(?:one\s+of\s+my\s+best\s+students\s+have|one\s+of\s+my\s+best\s+student\b|both\s+of\s+my\s+brothers\s+is|every\s+pencil\b[^.!?]{0,20}\bhave)\b/i,
    hints: {
      hint1Fa: "به ساختار فاعل دقت کنید: آیا با one of («یکی از چند تا»)، both («هر دو») یا each/every («هر یک») روبه‌رو هستید؟",
      hint2Fa: "فرمول‌های کنکوری صفحهٔ ۲۶: one of + اسم جمع + فعل مفرد (has/is)؛ both + اسم جمع + فعل جمع (are)؛ each/every + اسم مفرد + فعل مفرد (has/is).",
      finalAnswerFa: "نمونه‌های درست: One of my best students has... · Both of my brothers are... · Every pencil has...",
      ruleSummaryFa: "one of + اسم جمع + فعل مفرد | both + اسم جمع + فعل جمع | each/every + اسم مفرد + فعل مفرد.",
    },
  },
  {
    code: "g11-1-2-a-lot-before-noun-or-a-lot-of-without-noun",
    titleFa: "گذاشتن a lot بدون of قبل از اسم یا گذاشتن a lot of در پایان جمله بدون اسم",
    signalFa: "حذف of پیش از اسم (a lot tourists) یا آوردن of بدون اسم پس از فعل (She studies a lot of.)",
    pattern: /\b(?:a\s+lot\s+(?:tourists|coffee|water|books|birds|money)|studies\s+a\s+lot\s+of\b|works\s+a\s+lot\s+of\b|has\s*\/\s*a\s+lot\s+of\b)\b/i,
    hints: {
      hint1Fa: "بلافاصله بعد از جای‌خالی را نگاه کنید: آیا اسمی وجود دارد یا جمله تمام شده / قید زمان آمده است؟",
      hint2Fa: "پیش از اسم حتماً a lot of (با of) می‌آید، اما در نقش قید بعد از فعل و بدون اسم فقط a lot به کار می‌رود.",
      finalAnswerFa: "شکل درست: A lot of tourists visited... · She studies a lot.",
      ruleSummaryFa: "قبل از اسم: a lot of + Noun | بدون اسم بعد از فعل: Verb + a lot (قید).",
    },
  },
];

export const G11_1_2_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع کنکوری: نقشهٔ ۳شاخه‌ای کمیت‌سنج‌ها، کلیدواژه‌های only/very، تطابق one of/both/every و قید a lot",
  decisionBranches: [
    {
      conditionFa: "۱. نوع اسم (جمع قابل شمارش یا غیرقابل شمارش)",
      choiceEn: "Plural: many / several / a few / few | Uncountable: much / a little / little / less",
      cuesFa: "مشترک‌ها (a lot of / lots of / plenty of / some) هرگز قبل از اسم مفرد قابل‌شمارش نمی‌آیند",
      exampleEn: "many friends | much money",
    },
    {
      conditionFa: "۲. کلیدواژه‌های تشدید و قطبیت جمله",
      choiceEn: "only/just + a few / a little | very + few / little | positive -> a lot of",
      cuesFa: "few/little جمله را منفی می‌کنند (بدون not) و قبل از years / months / days فقط many می‌آید",
      exampleEn: "only a few houses | very little time",
    },
    {
      conditionFa: "۳. تطابق فعل کنکوری و قید a lot",
      choiceEn: "one of + Plural + Singular V | both + Plural V | every + Sing + Sing V | Verb + a lot",
      cuesFa: "اگر بلافاصله بعد از جای‌خالی اسم نیست، of حذف می‌شود و فقط قید a lot می‌آید",
      exampleEn: "One of my students has... | She studies a lot.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "only / just با a few / a little",
      leftFormulaEn: "only a few houses | only a little rice",
      rightTitleFa: "very با few / little (منفی‌ساز)",
      rightFormulaEn: "very few friends | very little time",
      noteFa: "after only/just همیشه حرف a می‌آید (مثبت)؛ after very هرگز a نمی‌آید (منفی، بدون not).",
    },
    {
      leftTitleFa: "many با عبارات زمانی و a lot of در مثبت",
      leftFormulaEn: "for many years | drinks a lot of coffee",
      rightTitleFa: "خطاهای ممنوعهٔ کتاب (ص ۲۵)",
      rightFormulaEn: "NOT: for a lot of years | NOT: drinks much coffee",
      noteFa: "قبل از years/months/weeks/days فقط many و در جملهٔ مثبت به‌جای much تنها از a lot of/lots of استفاده کنید.",
    },
    {
      leftTitleFa: "one of / each-every / any (= هر)",
      leftFormulaEn: "One of my students has | Every pencil has | any member",
      rightTitleFa: "both با اسم و فعل جمع",
      rightFormulaEn: "Both of my brothers are (Plural Verb)",
      noteFa: "بعد از one of اسم جمع اما فعل مفرد است؛ بعد از every/each و any(مثبت) اسم مفرد و فعل مفرد می‌آید.",
    },
    {
      leftTitleFa: "قید a lot در برابر a lot of + اسم",
      leftFormulaEn: "She studies a lot. | A lot of tourists",
      rightTitleFa: "معنای دوگانهٔ ص ۲۸ (times / time)",
      rightFormulaEn: "many times (plural) | not much time (uncountable)",
      noteFa: "بدون اسم از a lot و پیش از اسم از a lot of استفاده کنید؛ در معانی دوگانه به مفرد/جمع بودن اسم دقت کنید.",
    },
  ],
  reinforcementItemIds: ["g11-1-2-ref-1", "g11-1-2-ref-2"],
};
