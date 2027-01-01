/**
 * اقلام تقویتی پس از بازآموزی (`ref-1..2`) و اقلام انتقال (`tr-1..2`) برای مبحث [g12-2-1] (`grade-12:g12-2-1`):
 * شامل تست رسمی خط ۴۷ درس ۲ (کاما + whom) و تست رسمی امتحان نهایی شهریور ۱۴۰۱ (`QUESTIONS_COMPREHENSIVE` خط ۴۰).
 */

import type { PracticeItem } from "../types";

export const G12_2_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-2-1-ref-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the sentence from the textbook (line 1222) with NO repeated subject pronoun:",
    promptFa: "تقویتی ۱ (حذف ضمیر فاعلی تکراری): کدام جمله بدون تکرار ضمیر «he» درست نوشته شده است؟",
    cueHighlight: "در «who plays»، خودِ who جایگزین he شده است و نباید he تکرار شود",
    options: [
      "Raman is the boy who plays the guitar well.",
      "Raman is the boy who he plays the guitar well.",
      "Raman is the boy whom he plays the guitar well.",
      "Raman is the boy which plays the guitar well.",
    ],
    acceptedAnswers: ["Raman is the boy who plays the guitar well."],
    optionErrorMap: {
      1: "g12-2-1-resumptive-pronoun",
      2: "g12-2-1-resumptive-pronoun",
      3: "g12-2-1-who-vs-whose-possession",
    },
    correctReasonFa: "در گزینهٔ اول ضمیر موصولی فاعلی «who» جایگزین «he» شده و هیچ ضمیر تکراری در جمله وجود ندارد.",
    fullSentenceEn: "Raman is the boy who plays the guitar well.",
  },
  {
    id: "g12-2-1-ref-2",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "My sister, ________ I love very much, sent me flowers at work yesterday.",
    promptFa: "تقویتی ۲ (تست رسمی خط ۴۷ درس ۲): جمله‌وارهٔ غیرمحدودکننده میان دو کاما برای مفعول انسان (My sister + I love):",
    cueHighlight: "انسان (My sister) + کاما + فاعل و فعل (I love) ← whom (that و which ممنوع)",
    options: ["who", "whom", "which", "whose"],
    acceptedAnswers: ["whom"],
    optionErrorMap: {
      0: "g12-2-1-resumptive-pronoun",
      2: "g12-2-1-that-after-comma",
      3: "g12-2-1-who-vs-whose-possession",
    },
    correctReasonFa: "تست رسمی خط ۴۷ درس ۲: در جمله‌وارهٔ غیرمحدودکنندهٔ رسمی میان دو کاما برای مفعول انسان (I love her → whom)، پاسخ استاندارد کتاب «whom» است.",
    fullSentenceEn: "My sister, whom I love very much, sent me flowers at work yesterday.",
  },
];

export const G12_2_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-2-1-tr-1",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "The boy ________ you invited arrived very late.",
    promptFa: "انتقال ۱ (تست رسمی امتحان نهایی شهریور ۱۴۰۱ — خط ۴۰ جامع): مرجع انسان + فاعل و فعل (you invited):",
    cueHighlight: "انسان (The boy) + فاعل و فعل (you invited) ← مفعول رسمی امتحان نهایی: whom",
    options: ["which", "whom", "who", "whose"],
    acceptedAnswers: ["whom"],
    optionErrorMap: {
      0: "g12-2-1-who-vs-whose-possession",
      2: "g12-2-1-resumptive-pronoun",
      3: "g12-2-1-who-vs-whose-possession",
    },
    correctReasonFa: "تست رسمی امتحان نهایی شهریور ۱۴۰۱: چون «The boy» مفعولِ فعل «invited» است و پس از جای خالی فاعلِ «you» آمده، کلید رسمی نهایی «whom» است.",
    fullSentenceEn: "The boy whom you invited arrived very late.",
  },
  {
    id: "g12-2-1-tr-2",
    difficulty: "hard",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "Stratford is the town ___ Shakespeare was born.",
    promptFa: "انتقال ۲ (خط ۱۱۶۴ منبع): جای خالی مکان (بدون حرف اضافهٔ باقی‌مانده در انتهای جمله) را با قید موصولی دقیق پر کنید:",
    cueHighlight: "اسم مکان (the town) + جملهٔ کامل بدون in/at ← where (یا in which)",
    acceptedAnswers: ["where", "in which"],
    itemErrorRules: [
      { errorCode: "g12-2-1-where-with-verb-or-prep", exactWrong: ["which", "who", "whose", "when", "where in"], pattern: /^(?:which|who|whose|when|where\s+in)$/i },
    ],
    correctReasonFa: "در این جمله هیچ حرف اضافهٔ مکانی باقی نمانده است؛ بنابراین «where» (یا معادل رسمی آن «in which») هر دو کاملاً درست هستند.",
    fullSentenceEn: "Stratford is the town where Shakespeare was born.",
  },
];
