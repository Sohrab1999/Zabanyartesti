/**
 * ۵ کد خطای کنکوری مبحث [g11-2-1] (`grade-11:g11-2-1`)، نردبان راهنمای ۳پله‌ای
 * و بستهٔ بازآموزی ۳شاخه‌ای + کارت ۴سطری مقایسه با فرمول‌های خالص LTR و لینک جدول افعال بی‌قاعده.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G11_2_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g11-2-1-past-adverb-with-perfect",
    titleFa: "تداخل حال کامل و گذشتهٔ ساده (آوردن حال کامل با قید دقیق گذشته یا گذشتهٔ ساده با yet / recently / so far)",
    signalFa: "هم‌نشینی have/has + P.P. با yesterday / last week / ago یا انتخاب didn't به‌جای hasn't/haven't کنار yet / recently",
    pattern:
      /\b(?:(?:have|has|'ve|'s)\s+[a-z]+\s+[^.!?]{0,35}\b(?:yesterday|last\s+(?:week|year|month|night)|ago)\b|didn't\s+(?:finish|decide|read|see|do)\b|did\s+not\s+(?:finish|decide|read)\b)\b/i,
    hints: {
      hint1Fa: "به قید زمان جمله دقت کنید: آیا زمان دقیق و تمام‌شده در گذشته ذکر شده یا تداوم/نتیجه تا زمان حال مطرح است؟",
      hint2Fa: "قیدهای دقیق گذشته (yesterday، last week، two weeks ago) فقط با گذشتهٔ ساده (V2) می‌آیند؛ در مقابل yet، so far، recently و for تاکنون نیازمند حال کامل هستند.",
      finalAnswerFa: "نمونه‌های درست: I bought this book two weeks ago. I have had it for two weeks. · She hasn't finished yet.",
      ruleSummaryFa: "قید دقیق گذشته (ago/yesterday/last ...) → گذشتهٔ ساده (V2) | yet/so far/recently/for تا حال → have/has + P.P.",
    },
  },
  {
    code: "g11-2-1-v2-or-base-instead-of-pp",
    titleFa: "استفاده از شکل ساده (V1) یا شکل دوم (V2) به‌جای شکل سوم (P.P.) پس از have / has",
    signalFa: "الگوهایی مانند has wrote / have saw / hasn't finish / has broke / has write به‌جای شکل سوم فعل",
    pattern:
      /\b(?:have|has|haven't|hasn't|have\s+not|has\s+not|'ve|'s)\s+(?:went|saw|wrote|did|ate|broke|drove|took|finish|write|live|living|writing|breaking)\b/i,
    hints: {
      hint1Fa: "فعل کمکی have/has درست است، اما شکل فعل اصلی پس از آن را با دقت بررسی کنید.",
      hint2Fa: "در ساختار حال کامل (مثبت، منفی و سؤالی) پس از have/has همیشه شکل سوم فعل (Past Participle) می‌آید، نه شکل ساده یا گذشتهٔ ساده.",
      finalAnswerFa: "نمونه‌های درست: Has your father written...? · She hasn't finished yet. · He has broken / driven / seen.",
      ruleSummaryFa: "ساختار ثابت حال کامل: have / has / haven't / hasn't + Past Participle (V3 / P.P.).",
    },
  },
  {
    code: "g11-2-1-since-for-or-since-tense-confusion",
    titleFa: "جابه‌جایی since و for، آوردن حال کامل پس از since یا حذف غیرمجاز for در جملهٔ منفی",
    signalFa: "کاربرد for پیش از مبدأ زمان، since پیش از مدت‌زمان، آوردن have/has پس از since، یا حذف for در جملهٔ منفی",
    pattern:
      /\b(?:since\s+(?:a\s+long\s+time|\d+\s+(?:years?|months?|weeks?|days?)|(?:two|three|five)\s+(?:years?|months?))|since\s+(?:i|you|he|she|we|they)\s+(?:have|has|'ve|'s)|for\s+the\s+beginning)\b/i,
    hints: {
      hint1Fa: "بخش پس از جای‌خالی نقطهٔ شروع زمان است یا طول مدت؟ اگر جمله است، زمان فعل پس از since را چک کنید.",
      hint2Fa: "since پیش از نقطهٔ شروع (the beginning of the year / 1385) یا بند «گذشتهٔ ساده» (since you got up) می‌آید؛ for پیش از طول مدت است و در منفی هرگز حذف نمی‌شود.",
      finalAnswerFa: "نمونه‌های درست: since the beginning of the year · since you got up · haven't seen him for five years.",
      ruleSummaryFa: "since + مبدأ زمان یا بند Simple Past | for + طول مدت (در جملهٔ منفی الزامی است).",
    },
  },
  {
    code: "g11-2-1-yet-already-position-or-polarity",
    titleFa: "کاربرد نادرست yet / already / ever در جملهٔ مثبت، منفی یا پرسشی",
    signalFa: "آوردن already یا still در پایان جملهٔ منفی به‌جای yet، یا حذف الگوی Have you ever + P.P. در پرسش تجربه",
    pattern:
      /\b(?:haven't\s+[a-z]+\s+[^.!?]{0,25}\balready\b|hasn't\s+[a-z]+\s+[^.!?]{0,25}\balready\b|have\s+yet\s+[a-z]+ed|did\s+you\s+already\s+driven)\b/i,
    hints: {
      hint1Fa: "جمله مثبت است یا منفی/سؤالی؟ کدام قید مخصوص پایان جملات منفی و پرسشی است؟",
      hint2Fa: "قید yet در انتهای جملات منفی و سؤالی می‌آید، already و just در جملات مثبت پیش از P.P.، و ever در پرسش تجربه و پس از صفت عالی به کار می‌رود.",
      finalAnswerFa: "نمونه‌های درست: I haven't been to Sweden yet. · It's the most boring film I've ever seen. · Have you ever driven a car?",
      ruleSummaryFa: "yet (پایان منفی/پرسشی) | already/just (پیش از P.P. در مثبت) | ever (پرسش تجربه و بعد از صفت عالی).",
    },
  },
  {
    code: "g11-2-1-subject-have-has-mismatch",
    titleFa: "ناهماهنگی فعل کمکی have / has با هستهٔ فاعل (فاعل مفرد، مصدری یا جمع)",
    signalFa: "به‌کاربردن have/haven't برای فاعل مفرد (he / she / using...) یا has/hasn't برای فاعل جمع (people / they / we)",
    pattern:
      /\b(?:(?:he|she|it|using)\s+(?:have|haven't|have\s+not)|(?:i|you|we|they|people|children)\s+(?:has|hasn't|has\s+not))\b/i,
    hints: {
      hint1Fa: "هستهٔ اصلی فاعل جمله را پیدا کنید: سوم‌شخص مفرد (یا اسم‌مصدرِ فاعل مانند using) است یا جمع؟",
      hint2Fa: "با فاعل مفرد سوم‌شخص (he, she, it, my car, using...) حتماً has / hasn't و با I, you, we, they و اسامی جمع have / haven't می‌آید.",
      finalAnswerFa: "نمونه‌های درست: using new kinds of technology ... has created · he has had · She hasn't finished.",
      ruleSummaryFa: "سوم‌شخص مفرد / فاعل مصدری (using...) → has / hasn't | I, you, we, they و جمع → have / haven't.",
    },
  },
];

export const G11_2_1_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع کنکوری: نقشهٔ ۳شاخه‌ای حال کامل در برابر گذشتهٔ ساده، since/for و جایگاه قیدها",
  referenceAction: {
    labelFa: "مرور شکل سوم افعال بی‌قاعده (P.P.)",
    viewId: "verbs",
  },
  decisionBranches: [
    {
      conditionFa: "۱. حال کامل در برابر گذشتهٔ ساده",
      choiceEn: "yesterday / last ... / ago -> V2 | so far / yet / recently -> have/has + P.P.",
      cuesFa: "اگر زمان دقیق گذشته بسته شده یا عمل اثری در حال ندارد، فقط گذشتهٔ ساده مجاز است",
      exampleEn: "I bought it two weeks ago; I have had it for two weeks.",
    },
    {
      conditionFa: "۲. تقابل since و for (+ بند پیرو)",
      choiceEn: "since + Start / Simple Past | for + Duration (required in negative)",
      cuesFa: "بعد از since نقطهٔ شروع یا جملهٔ گذشتهٔ ساده و بعد از for طول مدت می‌آید (در منفی for حذف نمی‌شود)",
      exampleEn: "She has worked hard since she got up.",
    },
    {
      conditionFa: "۳. قیدهای ویژه و مطابقت فعل",
      choiceEn: "already/just/never/always -> before P.P. | yet -> end of negative/question",
      cuesFa: "سوم‌شخص مفرد و فاعل مصدری has و جمع have می‌گیرد؛ پس از آن فقط شکل سوم (P.P.) می‌آید",
      exampleEn: "It's the most boring film I've ever seen.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "قید زمان دقیق گذشته در برابر تداوم تا اکنون",
      leftFormulaEn: "I saw him yesterday. | Marlon Brando died years ago.",
      rightTitleFa: "حال کامل (و ممنوعیت قید دقیق گذشته)",
      rightFormulaEn: "I have seen him twice so far. | NOT: I have seen him yesterday.",
      noteFa: "با دیدن ago، yesterday یا last week بلافاصله گزینه‌های have/has + P.P. را کنار بگذارید.",
    },
    {
      leftTitleFa: "شکل سوم فعل (P.P.) پس از have / has",
      leftFormulaEn: "Has he written it? | They have seen / broken / driven",
      rightTitleFa: "خطای رایج آوردن شکل دوم (V2)",
      rightFormulaEn: "NOT: Has he wrote it? | NOT: They have saw / broke",
      noteFa: "در مثبت، منفی و سؤالی حال کامل همیشه شکل سوم فعل (P.P.) لازم است.",
    },
    {
      leftTitleFa: "الگوی since + Simple Past و الزام for در منفی",
      leftFormulaEn: "has worked since she got up | haven't seen him for 5 years",
      rightTitleFa: "خطای حال کامل پس از since یا حذف for",
      rightFormulaEn: "NOT: since she has got up | NOT: haven't seen him 5 years",
      noteFa: "پس از since فعل جمله حتماً گذشتهٔ ساده است و در جملهٔ منفی حرف اضافهٔ for هرگز حذف نمی‌شود.",
    },
    {
      leftTitleFa: "جایگاه yet / already / ever / always",
      leftFormulaEn: "has already finished | hasn't finished yet | Have you ever...?",
      rightTitleFa: "خطای جابه‌جایی قطبیت و جایگاه قید",
      rightFormulaEn: "NOT: has yet finished | NOT: hasn't finished already",
      noteFa: "yet در پایان منفی و پرسشی می‌آید؛ already/just/always/never پیش از شکل سوم قرار می‌گیرند.",
    },
  ],
  reinforcementItemIds: ["g11-2-1-ref-1", "g11-2-1-ref-2"],
};
