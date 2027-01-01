/**
 * ۴ کد خطای اختصاصی سند بالادستی برای مبحث `[g7-0-2]` (`grade-7:g7-0-2` — حروف ترکیبی)
 * و بستهٔ بازآموزی «جدول فشردهٔ ۶ ترکیب h-دار منبع و تقابل c / gh».
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_0_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-0-2-ch-sh-swap",
    titleFa: "جابه‌جا کردن صدای ch («چ») و sh («ش»)",
    signalFa: "انتخاب sh برای صدای «چ» یا انتخاب ch برای صدای «ش» در واژه‌های منبع (cheap / shine).",
    pattern: /^(?:ch|sh)$/i,
    hints: {
      hint1Fa: "به حرف اولِ ترکیب (c یا s) دقت کن؛ کدام‌یک صدای «ش» و کدام‌یک صدای «چ» می‌سازد؟",
      hint2Fa: "ترکیب sh با s شروع می‌شود و به «ش» نزدیک است (shine ← شاین)؛ ترکیب ch صدای «چ» می‌دهد (cheap ← چیپ).",
      finalAnswerFa: "نمونهٔ دقیق منبع: sh = ش (shine — درخشیدن) و ch = چ (cheap — ارزان).",
      ruleSummaryFa: "در حروف ترکیبی h-دار: sh صدای «ش» (shine) و ch صدای «چ» (cheap) می‌سازد.",
    },
  },
  {
    code: "g7-0-2-ph-as-p-h",
    titleFa: "خواندن جداگانهٔ p و h یا نوشتن f به‌جای ترکیب ph",
    signalFa: "جدا خواندن p و h در واژهٔ photo یا نوشتن حرف f به‌جای ترکیب دوحرفی ph.",
    pattern: /^(?:f|p|p\s+h|p[+-]h)$/i,
    hints: {
      hint1Fa: "دو حرف p و h کنار هم یک صدای واحد می‌سازند؛ در کلمهٔ photo چه صدایی می‌شنوی؟",
      hint2Fa: "ترکیب دوحرفی ph معادل صدای «ف» در فارسی است و در واژهٔ photo با p و h نوشته می‌شود.",
      finalAnswerFa: "نمونهٔ دقیق منبع: ph = ف (مانند photo ← فوتو — عکس).",
      ruleSummaryFa: "دو حرف ph در کنار هم یک صدای واحد یعنی «ف» می‌سازند (photo).",
    },
  },
  {
    code: "g7-0-2-c-single-sound",
    titleFa: "تصور اینکه حرف c همیشه یک صدا دارد («ک» یا «س»)",
    signalFa: "هم‌صدا دانستن حرف c در cup / cab با ceremony.",
    hints: {
      hint1Fa: "هر دو کلمهٔ cup و ceremony را بلند بخوان؛ آیا حرف اولشان یک صدا دارد؟",
      hint2Fa: "طبق نکتهٔ کتاب، حرف c در cup (کاپ) و cab (کَب) صدای «ک» و در ceremony (سِرِمُنی) صدای «س» می‌دهد.",
      finalAnswerFa: "حرف c دو صدای متمایز دارد: «ک» در cup / cab و «س» در ceremony.",
      ruleSummaryFa: "حرف c دو صدای اصلی «ک» (cup, cab) و «س» (ceremony) دارد.",
    },
  },
  {
    code: "g7-0-2-gh-position-missed",
    titleFa: "نشناختن تفاوت صدای gh در ابتدای واژه و پایان واژه",
    signalFa: "نسبت دادن صدای واحد به ghost و tough بدون توجه به جایگاه gh نسبت به حروف صدادار.",
    hints: {
      hint1Fa: "به جایگاه ترکیب gh نسبت به حروف صدادار در دو کلمهٔ ghost و tough نگاه کن.",
      hint2Fa: "در tough ترکیب gh پس از حروف صدادار آمده و صدای «ف» (تاف) می‌دهد، ولی در ghost در ابتدا آمده (گُوست).",
      finalAnswerFa: "در منبع، tough (تاف) با صدای «ف» و ghost (گُوست) دو رفتار متفاوت از gh را نشان می‌دهند.",
      ruleSummaryFa: "ترکیب gh در ابتدای ghost (گُوست) و پس از صدادار در tough (تاف — ف) یکسان خوانده نمی‌شود.",
    },
  },
];

export const G7_0_2_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: جدول فشردهٔ ۶ ترکیب h-دار منبع و تقابل c / gh",
  decisionBranches: [
    {
      conditionFa: "۱. شش ترکیب پرکاربرد با حرف h",
      choiceEn: "Ch / Sh / Ph / Th / Kh / Zh",
      cuesFa: "دو حرف کنار هم یک صدای واحد می‌سازند؛ حرف اول ترکیب نشانهٔ سریع تفکیک ش از چ است",
      exampleEn: "cheap | shine | photo | think | khazar | zhila",
    },
    {
      conditionFa: "۲. ترکیب‌های چندحرفی و صدادارهای دوتایی",
      choiceEn: "Tion / Sion / Tch / Tu / Ee / Oo",
      cuesFa: "تلفظ «چ» در سه شکل ch / tch / tu و تلفظ «شِن/ژِن» در tion / sion دیده می‌شود",
      exampleEn: "station | Television | Match | natural | feel | moon",
    },
    {
      conditionFa: "۳. دو صدای حرف c و جایگاه ترکیب gh",
      choiceEn: "C: cup vs ceremony | Gh: ghost vs tough",
      cuesFa: "حرف c بسته به واژه «ک» یا «س» است و gh در پایان tough صدای «ف» می‌سازد",
      exampleEn: "cup / cab -> ceremony | ghost -> tough",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "ترکیب Ch — صدای «چ» (مثال منبع)",
      leftFormulaEn: "Ch -> cheap",
      rightTitleFa: "ترکیب Sh — صدای «ش» (مثال منبع)",
      rightFormulaEn: "Sh -> shine",
      noteFa: "s در ابتدای sh کلید یادآوری صدای «ش» (shine) و c در ch نشانهٔ صدای «چ» (cheap) است.",
    },
    {
      leftTitleFa: "ترکیب Ph — صدای «ف» (مثال منبع)",
      leftFormulaEn: "Ph -> photo",
      rightTitleFa: "ترکیب Th — صدای «ث، ذ» (مثال منبع)",
      rightFormulaEn: "Th -> think",
      noteFa: "دو حرف ph جداگانه خوانده نمی‌شوند و صدای واحد «ف» می‌سازند؛ th صدای «ث/ذ» دارد.",
    },
    {
      leftTitleFa: "ترکیب Kh — صدای «خ» (مثال منبع)",
      leftFormulaEn: "Kh -> khazar",
      rightTitleFa: "ترکیب Zh — صدای «ژ» (مثال منبع)",
      rightFormulaEn: "Zh -> zhila",
      noteFa: "این دو ترکیب h-دار برای آواهای «خ» و «ژ» در جدول صفحات ۳۵ تا ۳۷ منبع آمده‌اند.",
    },
    {
      leftTitleFa: "بافت اول C و Gh (ک / گُوست)",
      leftFormulaEn: "cup / cab | ghost",
      rightTitleFa: "بافت دوم C و Gh (س / تاف با صدای ف)",
      rightFormulaEn: "ceremony | tough",
      noteFa: "یک حرف یا ترکیب می‌تواند بیش از یک صدا داشته باشد؛ cup (کاپ) در برابر ceremony (سِرِمُنی) و ghost در برابر tough (تاف).",
    },
  ],
  reinforcementItemIds: ["g7-0-2-ref-1", "g7-0-2-ref-2"],
};
