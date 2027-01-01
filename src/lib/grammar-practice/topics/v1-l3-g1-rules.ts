/**
 * فهرست ۵ کد خطای اختصاصی مبحث [l3-g1] (`vision-one:l3-g1`)، نردبان راهنمای ۳پله‌ای
 * و بستهٔ بازآموزی خط زمانی ۳الگویی با پیوند مستقیم به آزمایشگاه افعال بی‌قاعده.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const V1_L3_G1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "l3g1-swapped-when-while-tenses",
    titleFa: "جابه‌جایی زمان عمل پس‌زمینه و عمل قطع‌کننده در when / while",
    signalFa: "آوردن گذشته ساده برای عمل طولانی پس از while یا آوردن استمراری برای عمل کوتاه قطع‌کننده (یا صرف باقاعدهٔ V2 بی‌قاعده)",
    hints: {
      hint1Fa: "کدام عمل در جریان و طولانی بوده (پس‌زمینه) و کدام عمل کوتاه و ناگهانی آن را قطع کرده است؟",
      hint2Fa: "عمل پس‌زمینه (معمولاً بعد از while) باید was/were + V-ing و عمل کوتاه قطع‌کننده (معمولاً بعد از when) باید گذشته ساده (V2) باشد.",
      finalAnswerFa: "عمل طولانی پس‌زمینه با was/were + V-ing و عمل قطع‌کننده با گذشته ساده می‌آید (مانند While John was sleeping, someone stole his car.).",
      ruleSummaryFa: "عمل طولانی در جریان ← was/were + V-ing | عمل کوتاه قطع‌کننده ← گذشته ساده (V2) | دو عمل هم‌زمان ← هر دو استمراری.",
    },
  },
  {
    code: "l3g1-wrong-was-were-agreement",
    titleFa: "عدم تطابق فاعل با was / were",
    signalFa: "آوردن was برای فاعل‌های جمع (we / they / you) یا were برای فاعل‌های مفرد (I / he / she / it)",
    pattern: /\b(?:(?:we|they|you)\s+(?:was|wasn't)|(?:he|she|it|i)\s+(?:were|weren't))\b/i,
    hints: {
      hint1Fa: "به مفرد یا جمع بودن فاعل جمله دقت کنید؛ انتخاب was و were به فاعل بستگی دارد.",
      hint2Fa: "برای I / he / she / it و اسم مفرد از was، و برای you / we / they و اسم جمع از were استفاده کنید.",
      finalAnswerFa: "تطابق دقیق فاعل با فعل کمکی: I / he / she / it + was + V-ing و you / we / they + were + V-ing.",
      ruleSummaryFa: "I / He / She / It ← was | You / We / They ← were.",
    },
  },
  {
    code: "l3g1-present-continuous-in-past",
    titleFa: "استفاده از زمان حال (am / is / are + V-ing) در بافت گذشته",
    signalFa: "ترکیب am / is / are + V-ing یا فعل زمان حال با نشانه‌های گذشته (yesterday، last year، knocked، rang، called)",
    pattern: /\b(?:am|is|are|isn't|aren't)\s+[a-z]{2,}ing\b/i,
    hints: {
      hint1Fa: "به زمان جمله‌وارهٔ دوم یا قید زمان (yesterday / last year / knocked / rang) نگاه کنید؛ این ماجرا در حال است یا گذشته؟",
      hint2Fa: "چون جمله در گذشته اتفاق افتاده، am/is/are را به شکل گذشتهٔ آن (was/were) تبدیل کنید.",
      finalAnswerFa: "در بافت گذشته به جای am/is/are + V-ing از گذشته استمراری (was/were + V-ing) و برای عمل قطع‌کننده از گذشته ساده استفاده کنید.",
      ruleSummaryFa: "نشانهٔ گذشته (yesterday / last night / V2) ← گذشته استمراری (was/were + V-ing)، نه حال استمراری.",
    },
  },
  {
    code: "l3g1-missing-was-were",
    titleFa: "حذف فعل کمکی was / were پیش از فعل ing-دار",
    signalFa: "آوردن V-ing تنها بدون was / were (مانند studying، visiting، walking یا ترکیب غلط did + V-ing)",
    hints: {
      hint1Fa: "فعل ing-دار به‌تنهایی زمان گذشته استمراری نمی‌سازد؛ یک فعل کمکی پیش از آن جا افتاده است.",
      hint2Fa: "پیش از V-ing متناسب با فاعل، فعل کمکی was یا were اضافه کنید (و هرگز did را با V-ing ترکیب نکنید).",
      finalAnswerFa: "ساختار کامل گذشته استمراری همیشه همراه با was یا were است: was studying، were visiting، was walking.",
      ruleSummaryFa: "گذشته استمراری بدون was / were ناقص است: فاعل + was/were + V-ing.",
    },
  },
  {
    code: "l3g1-state-verb-in-continuous",
    titleFa: "استمراری کردن افعال حالتی و حسی (see, hear, know, want, need)",
    signalFa: "ساخت‌های غلط مانند was seeing، were seeing، was hearing، was knowing، wasn't knowing یا was needing",
    pattern: /\b(?:was|were|wasn't|weren't|am|is|are)\s+(?:not\s+)?(?:seeing|hearing|knowing|wanting|needing)\b/i,
    hints: {
      hint1Fa: "این فعل جزو افعال حالتی یا حسی (see، hear، know، want، need) است؛ آیا این افعال شکل استمراری می‌گیرند؟",
      hint2Fa: "طبق نکتهٔ منبع، افعال حالتی استمراری نمی‌شوند؛ شکل گذشته سادهٔ فعل (saw، heard، knew یا didn't know) را به کار ببرید.",
      finalAnswerFa: "افعال حالتی و ادراکی در گذشته استمراری نمی‌شوند و به شکل گذشته ساده می‌آیند: saw، heard، didn't know.",
      ruleSummaryFa: "افعال حالتی (want, know, need, see, hear) ← بدون -ing، فقط گذشته ساده (saw / heard / knew).",
    },
  },
];

export const V1_L3_G1_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: نمودار خط زمانی ۳الگویی گذشته استمراری (When / While)",
  decisionBranches: [
    {
      conditionFa: "۱. عمل پس‌زمینه + قطع ناگهانی (When)",
      choiceEn: "When + V2, was/were + V-ing  (~~~ X)",
      cuesFa: "when + عمل کوتاه و ناگهانی (rang, knocked, arrived, came)",
      exampleEn: "When the phone rang, she was writing a letter.",
    },
    {
      conditionFa: "۲. عمل طولانی در جریان + قطع ناگهانی (While)",
      choiceEn: "While + was/were + V-ing, V2  (~~~ X)",
      cuesFa: "while + عمل طولانی پس‌زمینه (sleeping, driving, walking)",
      exampleEn: "While John was sleeping, someone stole his car.",
    },
    {
      conditionFa: "۳. دو عمل طولانی و هم‌زمان (موازی)",
      choiceEn: "While / When / As + was/were + V-ing, was/were + V-ing  (~~~ // ~~~)",
      cuesFa: "هیچ عملی دیگری را قطع نمی‌کند؛ هر دو هم‌زمان جریان دارند",
      exampleEn: "While my mother was cooking, I was studying.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "فاعل مفرد + was + V-ing",
      leftFormulaEn: "I / He / She / It + was + V-ing",
      rightTitleFa: "فاعل جمع + were + V-ing",
      rightFormulaEn: "You / We / They + were + V-ing",
      noteFa: "تطابق فاعل با was/were را در جملات مثبت، منفی (wasn't / weren't) و سؤالی (Was / Were ...?) رعایت کنید.",
    },
    {
      leftTitleFa: "عمل قطع‌کننده (یک استمراری + یک ساده)",
      leftFormulaEn: "While John was sleeping, someone stole his car.",
      rightTitleFa: "دو عمل هم‌زمان (هر دو استمراری)",
      rightFormulaEn: "While my mother was cooking, I was studying.",
      noteFa: "ابتدا بپرسید آیا عمل دوم، عمل اول را ناگهان قطع کرد (V2) یا هر دو هم‌زمان ادامه داشتند (هر دو was/were + V-ing).",
    },
    {
      leftTitleFa: "فعل کنشی (مجاز در استمراری)",
      leftFormulaEn: "was walking / was driving / were visiting",
      rightTitleFa: "فعل حالتی و حسی (ممنوع در استمراری)",
      rightFormulaEn: "saw / heard / knew / wanted / needed  (no -ing)",
      noteFa: "افعال حالتی و حسی (see, hear, know, want, need) در این ساختار -ing نمی‌گیرند و به شکل گذشته ساده می‌آیند.",
    },
  ],
  referenceAction: {
    labelFa: "مرور جدول افعال بی‌قاعده در آزمایشگاه",
    viewId: "verbs",
  },
  reinforcementItemIds: ["v1-l3-g1-ref-1", "v1-l3-g1-ref-2"],
};
