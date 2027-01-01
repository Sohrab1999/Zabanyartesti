/**
 * ماژول کامل تمرین تطبیقی مبحث [g8-2-2] — سوالی و منفی کردن حال ساده با do و does.
 * پایه هشتم · grade-8 (Prospect 2) · درس ۲ (صفحهٔ ۲۴).
 */

import type { GrammarPracticeTopic } from "../types";
import { G8_2_2_REINFORCEMENT_ITEMS, G8_2_2_TRANSFER_ITEMS } from "./g8-2-2-extra-items";
import { G8_2_2_ITEMS } from "./g8-2-2-items";
import { G8_2_2_ERROR_RULES, G8_2_2_REMEDIATION } from "./g8-2-2-rules";
import { G8_2_2_SPECIAL_CASE } from "./g8-2-2-special-case";

export const G8_2_2_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-8",
  lessonId: "g8-2-2",
  lessonNumber: 2,
  titleFa: "سوالی و منفی کردن حال ساده با do و does",
  titleEn: "Questions & Negatives with Do / Does",
  prerequisites: [
    { id: "g7-5-2", labelFa: "ساختار پایهٔ زمان حال ساده و پسوند سوم شخص مفرد از مبحث g7-5-2" },
    { id: "g8-2-1", labelFa: "تشخیص فاعل مفرد و جمع و فعل حال ساده از مبحث g8-2-1" },
  ],
  diagnosticItems: [
    {
      id: "g8-2-2-diag-1",
      promptFa: "برای فاعل «Your dog» در جملهٔ منفی از don't استفاده می‌کنیم یا doesn't؟",
      promptEn: "Your dog ___ bark loudly.",
      options: ["doesn't (چون Your dog معادل it و مفرد است)", "don't (چون با Your شروع می‌شود)"],
      correctIndex: 0,
      explanationFa: "هستهٔ فاعل Your dog یک اسم مفرد (معادل it) است، بنابراین برای منفی کردن آن از doesn't استفاده می‌کنیم.",
    },
    {
      id: "g8-2-2-diag-2",
      promptFa: "در سؤال «Does she ___ tea very often?» کدام شکل فعل درست است؟",
      promptEn: "Does she ___ tea very often?",
      options: ["drink (فعل ساده پس از Does)", "drinks (با پسوند -s)"],
      correctIndex: 0,
      explanationFa: "وقتی Does در جمله می‌آید، نشانهٔ سوم شخص مفرد را با خود می‌برد و فعل اصلی همیشه ساده (drink) می‌ماند.",
    },
  ],
  examples: [
    {
      en: "Does she drink tea very often?",
      fa: "آیا او اغلب اوقات چای می‌نوشد؟ (سؤال با Does و فعل ساده — ص ۲۴)",
      origin: "textbook",
    },
    {
      en: "Do I come from Iran?",
      fa: "آیا من اهل ایرانم؟ (سؤال با Do برای ضمیر I — ص ۲۴)",
      origin: "textbook",
    },
    {
      en: "Do workers clean here every Monday?",
      fa: "آیا کارگران هر دوشنبه اینجا را نظافت می‌کنند؟ (سؤال با Do برای فاعل جمع workers — ص ۲۴)",
      origin: "textbook",
    },
    {
      en: "He doesn't work for I.R.I.B.",
      fa: "او برای صدا و سیما کار نمی‌کند. (منفی با doesn't و فعل ساده — ص ۲۴)",
      origin: "textbook",
    },
    {
      en: "Your dog doesn't bark loudly.",
      fa: "سگ شما با صدای بلند پارس نمی‌کند. (منفی با فاعل مفرد Your dog — ص ۲۴)",
      origin: "textbook",
    },
    {
      en: "They don't play football on Mondays.",
      fa: "آن‌ها دوشنبه‌ها فوتبال بازی نمی‌کنند. (مثال تکمیلی: منفی غیر سوم شخص مفرد با don't)",
      origin: "supplementary",
    },
    {
      en: "Does Ali take a shower every day?",
      fa: "آیا علی هر روز دوش می‌گیرد؟ (مثال تکمیلی: سؤال با اسم مفرد و حذف -s)",
      origin: "supplementary",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. دو نکته را بررسی کنید: (۱) هستهٔ فاعل مفرد است یا جمع (انتخاب Does/doesn't یا Do/don't)؛ (۲) آیا بعد از do/does فعل اصلی را به شکل ساده (بدون -s) نوشته‌اید؟",
  errorTaxonomy: G8_2_2_ERROR_RULES,
  specialCase: G8_2_2_SPECIAL_CASE,
  remediation: G8_2_2_REMEDIATION,
  items: G8_2_2_ITEMS,
  transferItems: G8_2_2_TRANSFER_ITEMS,
  reinforcementItems: G8_2_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: منفی یا سؤالی کردن دو جملهٔ تازه (My sister در برابر The students)",
    instructionsFa:
      "بدون نگاه به صفحهٔ ۲۴ کتاب، دو جملهٔ منفی یا سؤالی تازه در زمان حال ساده بنویسید: (۱) یک جمله با فاعل مفرد My sister (با Does یا doesn't و فعل ساده)؛ (۲) یک جمله با فاعل جمع The students (با Do یا don't و فعل ساده).",
    prompts: [
      {
        id: "g8-2-2-ret-sister",
        labelFa: "۱. جملهٔ منفی یا سؤالی با فاعل مفرد My sister:",
        placeholderEn: "My sister doesn't drink tea. / Does my sister study English?",
        requiredCues: [],
        targetTense: "g8-2-2-singular-sister",
      },
      {
        id: "g8-2-2-ret-students",
        labelFa: "۲. جملهٔ منفی یا سؤالی با فاعل جمع The students:",
        placeholderEn: "The students don't play football. / Do the students clean the class?",
        requiredCues: [],
        targetTense: "g8-2-2-plural-students",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
