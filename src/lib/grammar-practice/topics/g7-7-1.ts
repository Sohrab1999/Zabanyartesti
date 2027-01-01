/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-7-1]` — بیان ساعت (`Telling the Time`).
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۷ (صفحه ۹۵).
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_7_1_REINFORCEMENT_ITEMS, G7_7_1_TRANSFER_ITEMS } from "./g7-7-1-extra-items";
import { G7_7_1_ITEMS } from "./g7-7-1-items";
import { G7_7_1_ERROR_RULES, G7_7_1_REMEDIATION } from "./g7-7-1-rules";
import { G7_7_1_SPECIAL_CASE } from "./g7-7-1-special-case";

export const G7_7_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-7-1",
  lessonNumber: 7,
  titleFa: "بیان ساعت",
  titleEn: "Telling the Time",
  prerequisites: [
    { id: "g7-3-1", labelFa: "شناخت اعداد اصلی ۱ تا ۵۹ از مبحث g7-3-1" },
    { id: "g7-1-2", labelFa: "ساختار جمله با It's از مبحث g7-1-2" },
  ],
  diagnosticItems: [
    {
      id: "g7-7-1-diag-1",
      promptFa: "در ساعت 2:15 عدد دقیقه (15) در نیم‌ساعت اول است یا نیم‌ساعت دوم؟",
      promptEn: "In 2:15, is the minute (15) in the first half hour or the second half hour?",
      options: [
        "نیم‌ساعت اول (۱ تا ۳۰ دقیقه ← past)",
        "نیم‌ساعت دوم (۳۱ تا ۵۹ دقیقه ← to)",
      ],
      correctIndex: 0,
      explanationFa: "دقیقه‌های ۱ تا ۳۰ در نیم‌ساعت اول هستند و با کلمهٔ past بیان می‌شوند (It's quarter past two.).",
    },
    {
      id: "g7-7-1-diag-2",
      promptFa: "ساعت 4:40 چند دقیقه به ساعت 5 مانده است؟",
      promptEn: "At 4:40, how many minutes are left until 5 o'clock?",
      options: [
        "۲۰ دقیقه (60 - 40 = 20 ← twenty to five)",
        "۴۰ دقیقه (forty to four)",
      ],
      correctIndex: 0,
      explanationFa: "چون ۴۰ در نیم‌ساعت دوم است، از ۶۰ کم می‌کنیم (60 - 40 = 20) و ساعت بعدی (5) را می‌آوریم: It's twenty to five.",
    },
  ],
  examples: [
    {
      en: "2:15 -> It's quarter past two. / It's two fifteen.",
      fa: "۲:۱۵ — روش اول: ربع گذشته از دو / روش دوم: دو و پانزده (در امتحان a quarter نیز درست است).",
      origin: "textbook",
      noteFa: "مثال جدول صفحه ۹۵ کتاب؛ هر دو صورت quarter و a quarter پذیرفته می‌شوند.",
    },
    {
      en: "2:30 -> It's half past two. / It's two thirty.",
      fa: "۲:۳۰ — روش اول: دو و نیم (half past) / روش دوم: دو و سی.",
      origin: "textbook",
      noteFa: "مثال جدول صفحه ۹۵ کتاب؛ half همیشه با past می‌آید و هرگز half to نمی‌گوییم.",
    },
    {
      en: "4:40 -> It's twenty to five. / It's four forty.",
      fa: "۴:۴۰ — روش اول: بیست دقیقه به پنج / روش دوم: چهار و چهل.",
      origin: "textbook",
      noteFa: "مثال جدول صفحه ۹۵ کتاب؛ چون ۴۰ > ۳۰ است، ۶۰-۴۰=۲۰ و ساعت از ۴ به ۵ می‌رود.",
    },
    {
      en: "6:50 -> It's ten to seven. / It's six fifty.",
      fa: "۶:۵۰ — روش اول: ده دقیقه به هفت / روش دوم: شش و پنجاه.",
      origin: "textbook",
      noteFa: "مثال جدول صفحه ۹۵ کتاب؛ ۱۰ دقیقه به ساعت بعدی (seven) مانده است.",
    },
    {
      en: "10:10 -> It's ten past ten. / It's ten ten.",
      fa: "۱۰:۱۰ — روش اول: ده دقیقه از ده گذشته / روش دوم: ده و ده.",
      origin: "textbook",
      noteFa: "مثال جدول صفحه ۹۵ کتاب؛ مقایسهٔ دقیق با ۱۰:۵۰ برای تشخیص past در برابر to.",
    },
    {
      en: "10:50 -> It's ten to eleven. / It's ten fifty.",
      fa: "۱۰:۵۰ — روش اول: ده دقیقه به یازده / روش دوم: ده و پنجاه.",
      origin: "textbook",
      noteFa: "مثال جدول صفحه ۹۵ کتاب؛ ساعت از ۱۰ به ۱۱ (eleven) افزایش می‌یابد.",
    },
    {
      en: "3:00 -> It's three o'clock.",
      fa: "۳:۰۰ — نکتهٔ تکمیلی برای عبارت O'clock (فقط برای ساعت تمام بدون دقیقه).",
      origin: "supplementary",
      noteFa: "در کتاب o'clock در فهرست عبارات آمده و اینجا با مثال جمله‌ای شفاف نشان داده شده است.",
    },
    {
      en: "5:45 -> It's quarter to six. / It's five forty-five.",
      fa: "۵:۴۵ — مثال تکمیلی یک ربع به شش به هر دو روش.",
      origin: "supplementary",
      noteFa: "هر دو صورت quarter to six و a quarter to six کاملاً پذیرفته هستند.",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. دو نکته را چک کنید: (۱) روش اول (past/to) را انتخاب کرده‌اید یا روش دوم (ساعت + دقیقه بدون o'clock)؟ (۲) اگر روش اول با to است، آیا دقیقه را از ۶۰ کم کرده و ساعت را ۱ واحد اضافه کرده‌اید؟",
  errorTaxonomy: G7_7_1_ERROR_RULES,
  specialCase: G7_7_1_SPECIAL_CASE,
  remediation: G7_7_1_REMEDIATION,
  items: G7_7_1_ITEMS,
  transferItems: G7_7_1_TRANSFER_ITEMS,
  reinforcementItems: G7_7_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۳زمانه: نوشتن ساعت‌های 3:15، 8:30 و 9:40 به هر دو روش",
    instructionsFa:
      "بدون نگاه به صفحه ۹۵ کتاب، هر سه ساعت زیر را هم به روش اول (past / to) و هم به روش دوم (خواندن مستقیم ارقام، بدون o'clock) بنویسید (برای 3:15 هر دو صورت quarter و a quarter پذیرفته است):",
    prompts: [
      {
        id: "g7-7-1-ret-315",
        labelFa: "۱. ساعت 3:15 به هر دو روش (past و مستقیم):",
        placeholderEn: "It's quarter past three. / It's three fifteen.",
        requiredCues: [],
        targetTense: "g7-7-1-time-3-15-both-methods",
      },
      {
        id: "g7-7-1-ret-830",
        labelFa: "۲. ساعت 8:30 به هر دو روش (half past و مستقیم):",
        placeholderEn: "It's half past eight. / It's eight thirty.",
        requiredCues: [],
        targetTense: "g7-7-1-time-8-30-both-methods",
      },
      {
        id: "g7-7-1-ret-940",
        labelFa: "۳. ساعت 9:40 به هر دو روش (to و مستقیم):",
        placeholderEn: "It's twenty to ten. / It's nine forty.",
        requiredCues: [],
        targetTense: "g7-7-1-time-9-40-both-methods",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
