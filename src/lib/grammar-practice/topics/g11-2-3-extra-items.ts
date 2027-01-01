/**
 * تمرین‌های تقویتی (پس از بازآموزی) و انتقالی (پس از خطا) برای مبحث [g11-2-3] (`grade-11:g11-2-3`):
 * پوشش عینی ۴ تست واقعی باقی‌مانده از منبع (`QUESTIONS_LESSON_2` خطوط ۵۰، ۵۱، ۵۲ و `QUESTIONS_COMPREHENSIVE` خط ۵۵).
 */

import type { PracticeItem } from "../types";

export const G11_2_3_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g11-2-3-ref-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "I missed ________ the news on TV when I was traveling abroad.",
    promptFa: "تمرین تقویتی ۱ (عیناً از تست رسمی درس ۲ خط ۵۰ منبع — فعل تک‌حالتهٔ miss از جدول صفحهٔ ۶۸):",
    cueHighlight: "miss (از دست دادن) + V-ing",
    options: ["watched", "to watch", "watch", "watching"],
    acceptedAnswers: ["watching"],
    optionErrorMap: {
      0: "g11-2-3-to-inf-after-gerund-verb",
      1: "g11-2-3-to-inf-after-gerund-verb",
      2: "g11-2-3-to-inf-after-gerund-verb",
    },
    correctReasonFa: "فعل miss در جدول ۲۷ فعل صفحهٔ ۶۸ قرار دارد و پس از آن فقط اسم مصدر می‌آید ← missed watching.",
    fullSentenceEn: "I missed watching the news on TV when I was traveling abroad.",
  },
  {
    id: "g11-2-3-ref-2",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "I always enjoy ________ to the theater but I don't have enough time these days.",
    promptFa: "تمرین تقویتی ۲ (عیناً از تست رسمی درس ۲ خط ۵۲ منبع — فعل تک‌حالتهٔ enjoy):",
    cueHighlight: "enjoy (لذت بردن) + V-ing",
    options: ["go", "from going", "going", "is going"],
    acceptedAnswers: ["going"],
    optionErrorMap: {
      0: "g11-2-3-to-inf-after-gerund-verb",
      1: "g11-2-3-to-inf-after-prep",
      3: "g11-2-3-to-inf-after-gerund-verb",
    },
    correctReasonFa: "فعل enjoy مستقیماً (بدون حرف اضافه و بدون to) اسم مصدر می‌پذیرد ← enjoy going.",
    fullSentenceEn: "I always enjoy going to the theater but I don't have enough time these days.",
  },
];

export const G11_2_3_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g11-2-3-tr-1",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "Could you please stop ________ so much noise? I am trying to study for my exam tomorrow.",
    promptFa: "تمرین انتقالی ۱ (عیناً از تست رسمی درس ۲ خط ۵۱ منبع — stop + V-ing به معنای دست کشیدن از کار):",
    cueHighlight: "stop + V-ing (متوقف کردن/دست کشیدن از سر و صدا)",
    options: ["having made", "making", "to make", "to be making"],
    acceptedAnswers: ["making"],
    optionErrorMap: {
      0: "g11-2-3-to-inf-after-gerund-verb",
      2: "g11-2-3-to-inf-after-gerund-verb",
      3: "g11-2-3-to-inf-after-gerund-verb",
    },
    correctReasonFa: "در معنای «دست از کاری کشیدن» پس از stop اسم مصدر می‌آید ← stop making so much noise (در حالی که stop to make در g11-3-3 یعنی توقف کردن برای انجام کاری دیگر).",
    fullSentenceEn: "Could you please stop making so much noise? I am trying to study for my exam tomorrow.",
  },
  {
    id: "g11-2-3-tr-2",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "We enjoy ________ scientific movies.  (watch)",
    promptFa: "تمرین انتقالی ۲ (عیناً از آزمون جامع پایانی ترم دوم — `QUESTIONS_COMPREHENSIVE` خط ۵۵ منبع):",
    cueHighlight: "enjoy + V-ing (watch → watching)",
    options: ["watching", "to watch", "watch", "watched"],
    acceptedAnswers: ["watching"],
    optionErrorMap: {
      1: "g11-2-3-to-inf-after-gerund-verb",
      2: "g11-2-3-to-inf-after-gerund-verb",
      3: "g11-2-3-to-inf-after-gerund-verb",
    },
    correctReasonFa: "طبق کلید چاپی آزمون جامع صفحهٔ ۱۱۵، پس از فعل enjoy همیشه اسم مصدر می‌آید ← We enjoy watching scientific movies.",
    fullSentenceEn: "We enjoy watching scientific movies.",
  },
];
