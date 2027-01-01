/**
 * تاکسونومی ۶ خطای اختصاصی، پیام ایمن ابهام و بستهٔ بازآموزی مبحث r1 (Vision 1).
 * ۱۰۰٪ آفلاین و قاعده‌محور، بدون وابستگی به UI.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";
import { V1_R1_SPECIAL_CASE } from "./v1-r1-special-case";

export { V1_R1_SPECIAL_CASE };

export const V1_R1_AMBIGUOUS_FALLBACK_FA =
  "پاسخ شما دقیقاً با الگوهای پیش‌بینی‌شده منطبق نیست. لطفاً این ۳ بخش را دوباره بررسی کنید: (۱) قید زمان جمله (عادت یا لحظهٔ اکنون؟)، (۲) فاعل جمله (مفرد یا جمع؟) و (۳) نیاز به فعل کمکی do/does یا am/is/are.";

export const V1_R1_ERROR_TAXONOMY: readonly GrammarErrorRule[] = [
  {
    code: "r1-tense-confusion",
    titleFa: "اشتباه در انتخاب میان حال ساده و حال استمراری",
    signalFa: "قیدهای عادت (each day, on Fridays, usually) ↔ قیدهای اکنون (right now, at the moment, at present)",
    hints: {
      hint1Fa: "به مفهوم زمان جمله دقت کنید: آیا این کار یک عادت تکراری است یا دقیقاً همین الان در حال انجام است؟",
      hint2Fa: "قید زمان جمله نشانهٔ کلیدی شماست: قیدهای تکرار با حال ساده و قیدهای اکنون با am/is/are + V-ing می‌آیند.",
      finalAnswerFa: "برای عادت و تکرار از حال ساده و برای عملِ در حال انجام در لحظهٔ اکنون از حال استمراری (am/is/are + V-ing) استفاده می‌کنیم.",
      ruleSummaryFa: "عادت/تکرار ← حال ساده | همین لحظه ← حال استمراری (am/is/are + V-ing).",
    },
  },
  {
    code: "r1-missing-third-person-s",
    titleFa: "حذف s/es سوم شخص مفرد یا انتخاب don't به‌جای doesn't",
    signalFa: "فاعل سوم شخص مفرد (he / she / it / نام یک نفر)",
    hints: {
      hint1Fa: "به فاعل جمله نگاه کنید؛ وقتی فاعل سوم شخص مفرد است، فعل در حال ساده چه تغییری می‌کند؟",
      hint2Fa: "با فاعل‌های he / she / it در جملهٔ مثبت حال ساده به فعل s/es اضافه می‌شود و برای منفی از doesn't استفاده می‌کنیم.",
      finalAnswerFa: "با فاعل سوم شخص مفرد (he/she/it) در جملهٔ مثبت حال ساده باید s/es اضافه شود و در منفی doesn't به کار برود.",
      ruleSummaryFa: "He / She / It در حال ساده ← فعل + s/es (و در منفی/سؤالی: doesn't / does).",
    },
  },
  {
    code: "r1-double-inflection-with-does",
    titleFa: "نگه‌داشتن s/es بعد از does یا doesn't",
    signalFa: "وجود does یا doesn't در جمله",
    hints: {
      hint1Fa: "وقتی فعل کمکی does یا doesn't وارد جمله می‌شود، شکل فعل اصلی چگونه باید باشد؟",
      hint2Fa: "فعل کمکی does/doesn't خودش نشانهٔ سوم شخص را گرفته است؛ پس s را از انتهای فعل اصلی بردارید.",
      finalAnswerFa: "بعد از do/does و don't/doesn't همیشه شکل سادهٔ فعل (بدون s/es) می‌آید.",
      ruleSummaryFa: "does / doesn't + شکل سادهٔ فعل (بدون s/es).",
    },
    pattern: /\b(?:does|doesn't|does not)\s+(?:[a-z]+\s+){0,2}(?:plays|eats|drinks|walks|works|studies|watches|goes|comes|sleeps)\b/i,
  },
  {
    code: "r1-missing-be-in-continuous",
    titleFa: "حذف فعل کمکی am/is/are قبل از فعل ing‌دار",
    signalFa: "فعل ing‌دار بدون am/is/are",
    hints: {
      hint1Fa: "در زمان حال استمراری، فعل ing‌دار به‌تنهایی کافی نیست؛ کدام فعل کمکی پیش از آن جا افتاده است؟",
      hint2Fa: "فرمول حال استمراری «فاعل + am/is/are + V-ing» است. فعل کمکی متناسب با فاعل را اضافه کنید.",
      finalAnswerFa: "در حال استمراری همیشه پیش از فعل ing‌دار باید یکی از افعال am / is / are بیاید.",
      ruleSummaryFa: "حال استمراری = am / is / are + V-ing (هرگز V-ing به‌تنهایی).",
    },
  },
  {
    code: "r1-wrong-be-agreement",
    titleFa: "عدم تطابق am/is/are با فاعل جمله",
    signalFa: "I → am | he/she/it → is | we/you/they → are",
    hints: {
      hint1Fa: "ساختار حال استمراری درست انتخاب شده، اما فعل کمکی (am/is/are) با فاعل جمله هماهنگ نیست.",
      hint2Fa: "مفرد یا جمع بودن فاعل را چک کنید: برای مفرد (he/she/it) از is و برای جمع (we/you/they) از are استفاده می‌کنیم.",
      finalAnswerFa: "تطابق فعل کمکی الزامی است: I am، he/she/it is و we/you/they are.",
      ruleSummaryFa: "I am | he/she/it is | we/you/they are.",
    },
  },
  {
    code: "r1-freq-adverb-order",
    titleFa: "جایگاه نادرست قید تکرار یا منفی مضاعف با hardly/never",
    signalFa: "always, usually, often, sometimes, hardly, never",
    hints: {
      hint1Fa: "به جایگاه قید تکرار دقت کنید؛ آیا فعل جمله یک فعل اصلی است یا از خانوادهٔ to be (am/is/are)؟",
      hint2Fa: "قید تکرار «قبل از فعل اصلی» و «بعد از افعال کمکی / to be» می‌آید و hardly/never نیازی به not ندارند.",
      finalAnswerFa: "ترتیب درست: قید تکرار قبل از فعل اصلی (usually eat) و بعد از am/is/are (is always / are never).",
      ruleSummaryFa: "قبل از فعل اصلی (usually eat) | بعد از to be (is always / are never).",
    },
    pattern: /\b(?:always|usually|often|sometimes|hardly|never)\s+(?:am|is|are)\b|\b(?:don't|doesn't|isn't|aren't)\s+(?:hardly|never)\b/i,
  },
];

export const V1_R1_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: مقایسهٔ ساختار حال ساده و حال استمراری",
  comparisonRows: [
    {
      leftTitleFa: "حال ساده (عادت، تکرار، حقیقت)",
      leftFormulaEn: "Subj + V1 (he/she/it → V-s) | do/does + V1",
      rightTitleFa: "حال استمراری (در حال انجامِ اکنون)",
      rightFormulaEn: "Subj + am/is/are + V-ing",
      noteFa: "در حال ساده با does/doesn't فعل ساده می‌ماند؛ در حال استمراری وجود am/is/are قبل از V-ing الزامی است.",
    },
    {
      leftTitleFa: "نشانه‌های حال ساده",
      leftFormulaEn: "each day · every ... · on Fridays · always / usually / never",
      rightTitleFa: "نشانه‌های حال استمراری",
      rightFormulaEn: "now · right now · at the moment · at present / at the present",
      noteFa: "ابتدا قید زمان را پیدا کنید، سپس فاعل و فعل کمکی مناسب آن زمان را بسازید.",
    },
  ],
  reinforcementItemIds: ["v1-r1-ref-1", "v1-r1-ref-2"],
};
