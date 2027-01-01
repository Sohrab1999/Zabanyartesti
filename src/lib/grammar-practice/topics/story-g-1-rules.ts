/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [story-g-1]
 * (زمان‌های روایت داستان: گذشتهٔ ساده، استمراری و ماضی بعید).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const STORY_G_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "story-g-1-simple-past-for-background-while",
    titleFa: "استفاده از گذشتهٔ ساده به‌جای استمراری برای پس‌زمینه پس از while",
    signalFa: "نوشتن While he walked..., he found... برای عمل طولانیِ قطع‌شده.",
    pattern: /\bwhile\s+(?:i|you|he|she|it|we|they|the\s+\w+|mina|ali|sara)\s+(?:walked|ran|slept|worked|studied|played|cooked|drove|read|watched|waited|talked|sat|stood|rained)\b/i,
    hints: {
      hint1Fa: "کدام عمل در حال ادامه یافتن بود که اتفاق کوتاهِ دوم وسط آن افتاد؟",
      hint2Fa: "برای عمل پس‌زمینه بعد از while از گذشتهٔ استمراری (was/were + V-ing) استفاده کنید.",
      finalAnswerFa: "صورت استاندارد: While the old man was walking through the park, he found a small key.",
      ruleSummaryFa: "پس‌زمینهٔ در حال جریان پس از while → was/were + V-ing؛ رویداد قطع‌کننده → V2.",
    },
  },
  {
    code: "story-g-1-continuous-or-simple-for-flashback",
    titleFa: "استفاده نکردن از had + P.P. در فلاش‌بک (با نشانهٔ already / after)",
    signalFa: "نوشتن was already leaving یا already left در بافت جا ماندن از قطار.",
    pattern: /\b(?:was|were)\s+already\s+(?:leaving|going|finishing|starting|closing)|\balready\s+(?:left|gone|finished|started|closed|escaped|lost)\b/i,
    hints: {
      hint1Fa: "وقتی به ایستگاه رسیدند، قطار هنوز آنجا بود یا قبلاً حرکت کرده و تمام شده بود؟",
      hint2Fa: "برای نشان دادن اتفاقی که پیش از نقطهٔ اصلی داستان تمام شده بود (فلاش‌بک)، از had + P.P. استفاده کنید.",
      finalAnswerFa: "شکل صحیح: the train had already left.",
      ruleSummaryFa: "اتفاق تمام‌شده پیش از نقطهٔ اصلی داستان (already / after / before) → had + P.P.",
    },
  },
  {
    code: "story-g-1-v2-after-had",
    titleFa: "آوردن شکل دوم فعل (V2) به‌جای شکل سوم (P.P.) پس از had",
    signalFa: "نوشتن had already went یا had saw به‌جای had gone / had seen.",
    pattern: /\bhad\s+(?:(?:already|just|never|also)\s+)?(?:went|saw|wrote|ate|drank|spoke|took|gave|began|broke|fell|forgot|knew|ran|rang|woke|did)\b/i,
    hints: {
      hint1Fa: "انتخاب گذشتهٔ کامل درست است، اما شکل فعل بعد از had را با جدول افعال بی‌قاعده چک کنید.",
      hint2Fa: "بعد از had همیشه شکل سوم فعل (P.P.) می‌آید: gone, seen, written, left, eaten.",
      finalAnswerFa: "نمونهٔ درست: had already gone / had seen / had written.",
      ruleSummaryFa: "فرمول گذشتهٔ کامل: had + Past Participle (شکل سوم)، نه شکل دوم.",
    },
  },
  {
    code: "story-g-1-stative-in-past-continuous",
    titleFa: "استمراری کردن افعال حالتی در پس‌زمینهٔ داستان",
    signalFa: "نوشتن was realizing یا was knowing به‌جای realized / knew.",
    pattern: /\b(?:was|were)\s+(?:not\s+|n't\s+)?(?:knowing|realizing|believing|wanting|liking|loving|hating|understanding|remembering|owning|needing)\b/i,
    hints: {
      hint1Fa: "آیا فعلهایی مثل realize و know یک حرکت طولانی‌مدت‌اند یا حالت/درک آنی؟",
      hint2Fa: "افعال حالتی شکل استمراری نمی‌گیرند؛ آن‌ها را با گذشتهٔ ساده (V2) بنویسید.",
      finalAnswerFa: "نمونهٔ درست: she realized (نه was realizing) / he knew (نه was knowing).",
      ruleSummaryFa: "افعال حالتی (know, realize, want, believe) → Past Simple، نه was/were + V-ing.",
    },
  },
];

export const STORY_G_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: نقش سه‌گانهٔ زمان‌ها در خط زمان داستان",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. خط اصلی رویدادهای پیاپی",
      choiceEn: "Past Simple: V2",
      cuesFa: "اتفاقات کوتاه و پشت‌سرهم یا رویداد قطع‌کننده پس از when",
      exampleEn: "He opened the door, looked around, and found a key.",
    },
    {
      conditionFa: "۲. صحنه و پس‌زمینهٔ در حال انجام",
      choiceEn: "Past Continuous: was/were + V-ing",
      cuesFa: "معمولاً پس از while یا توصیف فضا هنگام شروع اتفاق اصلی",
      exampleEn: "While the old man was walking through the park, he found a small key.",
    },
    {
      conditionFa: "۳. فلاش‌بک (اتفاق پیش از صحنهٔ اصلی)",
      choiceEn: "Past Perfect: had + P.P.",
      cuesFa: "سرنخ‌های already، before، after یا کشف علتِ قبلی با realized that",
      exampleEn: "When they arrived at the station, the train had already left.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "پس‌زمینهٔ قطع‌شده با while",
      leftFormulaEn: "While he was walking, he found a key.",
      rightTitleFa: "خطای دو گذشتهٔ ساده با while",
      rightFormulaEn: "NOT While he walked, he found a key.",
      noteFa: "عمل طولانیِ در حال جریان باید was/were + V-ing باشد.",
    },
    {
      leftTitleFa: "فلاش‌بک با already",
      leftFormulaEn: "When they arrived, the train had already left.",
      rightTitleFa: "خطای حذف had یا آوردن V2 بعد از had",
      rightFormulaEn: "NOT already left / NOT had already went",
      noteFa: "عمل اول با had + P.P. (شکل سوم فعل) نشان داده می‌شود.",
    },
    {
      leftTitleFa: "فعل حالتی در روایت",
      leftFormulaEn: "She realized she had lost her bag.",
      rightTitleFa: "خطای استمراری کردن فعل حالتی",
      rightFormulaEn: "NOT She was realizing / NOT He was knowing.",
      noteFa: "افعال حالتی در داستان هم با گذشتهٔ ساده می‌آیند.",
    },
  ],
  reinforcementItemIds: ["story-g-1-ref-1", "story-g-1-ref-2"],
};
