/**
 * ۴ کد خطای اصلی سند بالادستی برای مبحث [g12-3-2] (`grade-12:g12-3-2` — مجهول افعال ناقص)
 * و بستهٔ بازآموزی «قالب قفل‌شدهٔ [Modal] + [be] + [P.P.] و دو خط قرمز تستی منبع».
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G12_3_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g12-3-2-missing-be",
    titleFa: "حذف «be» میان فعل ناقص و شکل سوم (مثل must found یا built and give)",
    signalFa: "آوردن «Modal + P.P.» بدون «be» (تلهٔ مستقیم تست خط ۵۵ و خط ۶۶ منبع).",
    pattern: /\b(?:can|could|may|might|should|must|have\s+to|has\s+to|had\s+to)\s+(?:not\s+)?(?:found|built|given|done|called|used|saved|cleaned|painted|repaired)\b/i,
    hints: {
      hint1Fa: "جمله مجهول است و فعل ناقص دارد؛ چه واژه‌ای همیشه میان فعل ناقص و شکل سوم فعل (P.P.) الزامی است؟",
      hint2Fa: "پس از افعال ناقص (can, must, should, may, have to) شکل ساده می‌آید؛ پس برای ساختن مجهول، وجود «be» پیش از P.P. الزامی است (Modal + be + P.P.).",
      finalAnswerFa: "نمونهٔ صحیح: Some useful information can be found. | The parents should be called. | More apartments must be built and given.",
      ruleSummaryFa: "قالب قفل‌شده: Object + Modal + be + P.P. (هرگز Modal + P.P. بدون be نگذار).",
    },
  },
  {
    code: "g12-3-2-v1-instead-of-pp",
    titleFa: "گذاشتن شکل ساده (V1) پس از Modal + be یا پس از and (مثل could be build)",
    signalFa: "آوردن V1 به‌جای P.P. بعد از «be» یا در فعل دوم ساختار موازی (تلهٔ مستقیم تست‌های ۶۳ و ۶۶).",
    pattern: /\b(?:could\s+be\s+build|be\s+built\s+and\s+give|be\s+cleaned\s+and\s+paint|be\s+repaired\s+and\s+reopen|be\s+repair)\b/i,
    hints: {
      hint1Fa: "«be» را درست آورده‌ای، اما شکل فعل اصلی (یا فعل دوم پس از «and») را دوباره بررسی کن.",
      hint2Fa: "در ساختار مجهول افعال ناقص، بعد از «be» همیشه شکل سوم فعل (P.P.) می‌آید و اگر دو فعل با «and» وصل شوند، هر دو باید P.P. باشند.",
      finalAnswerFa: "نمونهٔ صحیح: A new house is going to be built. | More apartments must be built and given to the workers.",
      ruleSummaryFa: "بعد از Modal + be همیشه P.P. می‌آید؛ در ساختار موازی: be + P.P. and P.P.",
    },
  },
  {
    code: "g12-3-2-active-for-passive",
    titleFa: "انتخاب شکل معلوم فعل ناقص برای فاعل پذیرندهٔ عمل (مثل information can find)",
    signalFa: "استفاده از Modal + V1 برای فاعل غیرکننده‌کار یا انتخاب مجهول برای فاعل کننده‌کار (must be watched).",
    pattern: /\b(?:can\s+find|must\s+find|must\s+do|should\s+put|must\s+build|has\s+done|can\s+do|may\s+do|must\s+be\s+watched)\b/i,
    hints: {
      hint1Fa: "آزمون ۳ثانیه‌ای: آیا فاعل جمله (information / something / discussion / You) خودش کار را انجام می‌دهد یا کار روی آن انجام می‌شود؟",
      hint2Fa: "اطلاعات خودش پیدا نمی‌کند بلکه «پیدا می‌شود» (can be found) و «You» خودش تلویزیون تماشا می‌کند (should not watch).",
      finalAnswerFa: "نمونهٔ صحیح: Some useful information can be found. | Something should be done. | You really should not watch TV too much.",
      ruleSummaryFa: "فاعل کننده‌کار ← Modal + V1 | فاعل پذیرندهٔ عمل ← Modal + be + P.P.",
    },
  },
  {
    code: "g12-3-2-wrong-modal-meaning",
    titleFa: "انتخاب فعل ناقص نامناسب با بافت معنایی (توصیه should در برابر الزام must و امکان can/may)",
    signalFa: "ناهماهنگی معنای فعل ناقص با بافت هشداردهنده یا توصیه‌ای جمله (تست‌های L57 و L58).",
    pattern: /\b(?:can\s+not\s+watch|may\s+not\s+watch|can\s+be\s+put|may\s+be\s+put)\b/i,
    hints: {
      hint1Fa: "ساختار گرامری قابل‌بررسی است، اما آیا جمله بیانگر «توانایی/امکان»، «توصیه» یا «الزام فوری» است؟",
      hint2Fa: "can/may برای امکان، should / should not برای توصیه (harmful effects on your vision) و must برای الزام قوی (before something serious happens) به کار می‌رود.",
      finalAnswerFa: "نمونهٔ صحیح: You really should not watch TV too much. | This discussion must be put an end to.",
      ruleSummaryFa: "توصیه: should (not) | الزام قوی: must | امکان/توانایی: can / may.",
    },
  },
];

export const G12_3_2_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: قالب قفل‌شدهٔ [Modal] + [be] + [P.P.] و دو خط قرمز تستی منبع",
  decisionBranches: [
    {
      conditionFa: "۱. قالب قفل‌شدهٔ مجهول ناقص و دو خط قرمز منبع",
      choiceEn: "[Modal] + [be] + [P.P.] | NOT: must found | NOT: could be build",
      cuesFa: "نه «be» را حذف کن (must found) و نه پس از «be» شکل ساده بیاور (could be build)",
      exampleEn: "Some useful information can be found. | Something should be done about global warming.",
    },
    {
      conditionFa: "۲. آزمون ۳ثانیه‌ای معلوم در برابر مجهول",
      choiceEn: "Doer -> Modal + V1 | Receiver -> Modal + be + P.P.",
      cuesFa: "اگر فاعل کننده‌کار است (You) معلوم (should not watch)؛ اگر پذیرنده است (discussion / parents) مجهول",
      exampleEn: "You should not watch TV too much. | The parents should be called by the principal.",
    },
    {
      conditionFa: "۳. موازنهٔ دوفعلی با «and» و عبارت حرف‌اضافه‌دار",
      choiceEn: "Modal + be + P.P. and P.P. | Modal + be + put an end to",
      cuesFa: "در دو فعل هم‌پایه «be» تکرار نمی‌شود اما هر دو فعل حتماً P.P. هستند؛ حرف اضافه نیز حفظ می‌شود",
      exampleEn: "More apartments must be built and given. | This discussion must be put an end to.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "قالب کامل مجهول افعال ناقص (درست)",
      leftFormulaEn: "Some useful information can be found in this book.",
      rightTitleFa: "خط قرمز ۱: حذف «be» پیش از P.P.",
      rightFormulaEn: "NOT: Some useful information must found in this book.",
      noteFa: "تلهٔ مستقیم گزینهٔ ۲ در تست خط ۵۵ منبع: پس از فعل ناقص وجود «be» الزامی است.",
    },
    {
      leftTitleFa: "شکل سوم (P.P.) پس از Modal + be (درست)",
      leftFormulaEn: "A new house is going to be built next year.",
      rightTitleFa: "خط قرمز ۲: شکل ساده (V1) پس از Modal + be",
      rightFormulaEn: "NOT: A new house could be build next year.",
      noteFa: "تلهٔ مستقیم گزینهٔ ۲ در تست خط ۶۳ منبع: بعد از «be» هرگز شکل ساده (build) نمی‌آید.",
    },
    {
      leftTitleFa: "دو فعل مجهول موازی با «and» (درست)",
      leftFormulaEn: "More apartments must be built and given to workers.",
      rightTitleFa: "تلهٔ فعل دوم به شکل ساده پس از «and»",
      rightFormulaEn: "NOT: More apartments must be built and give to workers.",
      noteFa: "تست کنکوری خط ۶۶ منبع: هر دو فعل زیر چتر «must be» باید شکل سوم باشند.",
    },
    {
      leftTitleFa: "عبارت حرف‌اضافه‌دار مجهول و معلومِ فاعل زنده",
      leftFormulaEn: "This discussion must be put an end to. | You should not watch TV.",
      rightTitleFa: "جابه‌جایی معلوم و مجهول",
      rightFormulaEn: "NOT: This discussion should put an end to. | NOT: You must be watched TV.",
      noteFa: "تست‌های خطوط ۵۷ و ۵۸ منبع: ابتدا فاعل را چک کن، سپس ساختار مجهول یا معلوم را برگزین.",
    },
  ],
  reinforcementItemIds: ["g12-3-2-ref-1", "g12-3-2-ref-2"],
};
