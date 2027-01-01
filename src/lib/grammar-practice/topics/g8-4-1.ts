/**
 * ماژول کامل تمرین تطبیقی مبحث [g8-4-1] — احوالپرسی سلامتی و توصیه (Health & Giving Advice).
 * پایه هشتم · grade-8 (Prospect 2) · درس ۴ (صفحهٔ ۴۰).
 */

import type { GrammarPracticeTopic } from "../types";
import { G8_4_1_REINFORCEMENT_ITEMS, G8_4_1_TRANSFER_ITEMS } from "./g8-4-1-extra-items";
import { G8_4_1_ITEMS } from "./g8-4-1-items";
import { G8_4_1_ERROR_RULES, G8_4_1_REMEDIATION } from "./g8-4-1-rules";
import { G8_4_1_SPECIAL_CASE } from "./g8-4-1-special-case";

export const G8_4_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-8",
  lessonId: "g8-4-1",
  lessonNumber: 4,
  titleFa: "احوالپرسی سلامتی و توصیه",
  titleEn: "Health & Giving Advice",
  prerequisites: [
    { id: "g7-1-2", labelFa: "شناخت افعال to be (am / is / are) برای احوالپرسی با OK/all right از مبحث g7-1-2" },
    { id: "g7-4-2", labelFa: "ساخت سؤال بله/خیر با Are/Is از مبحث g7-4-2" },
    { id: "g8-2-2", labelFa: "کاربرد don't برای ساخت الگوی پیشنهادی Why don't you...? از مبحث g8-2-2" },
  ],
  diagnosticItems: [
    {
      id: "g8-4-1-diag-1",
      promptFa: "به کدام سؤال باید با «Yes / No» جواب داد: «What's wrong?» یا «Are you OK?»؟",
      promptEn: "Which question takes a Yes / No answer?",
      options: ["Are you OK? (سؤال بله/خیر با Are)", "What's wrong? (سؤال اطلاعی با What)"],
      correctIndex: 0,
      explanationFa: "پرسش Are/Is ... OK/all right? با Yes یا No پاسخ داده می‌شود، اما What's wrong? مستقیم مشکل را می‌پرسد.",
    },
    {
      id: "g8-4-1-diag-2",
      promptFa: "در کلمه‌های «stomachache» و «backache» ترکیب «ch» چه صدایی می‌دهد؟",
      promptEn: "What sound does 'ch' make in stomachache and backache?",
      options: ["صدای «ک» (/k/) مثل school و mechanic", "صدای «چ» مثل chair و teacher"],
      correctIndex: 0,
      explanationFa: "طبق نکتهٔ تلفظی صفحهٔ ۴۰ کتاب، در school, backache, mechanic, zucchini, stomachache حروف ch صدای «ک» (/k/) می‌دهند.",
    },
  ],
  examples: [
    { en: "What's wrong?", fa: "چه اتفاقی افتاده؟ (پرسش اطلاعی — ص ۴۰)", origin: "textbook" },
    { en: "What's the matter?", fa: "چه شده؟ (معادل دوم — ص ۴۰)", origin: "textbook" },
    { en: "What's the problem?", fa: "مشکل چیست؟ (معادل سوم — ص ۴۰)", origin: "textbook" },
    { en: "A: What's wrong? — B: I have a headache.", fa: "چه شده؟ — سردرد دارم. (با حرف تعریف a — ص ۴۰)", origin: "textbook" },
    { en: "A: What's the problem? — B: I have the flu.", fa: "مشکل چیست؟ — آنفلوانزا دارم. (با حرف تعریف the — ص ۴۰)", origin: "textbook" },
    { en: "Are you OK?", fa: "حالت خوب است؟ (پرسش بله/خیر — ص ۴۰)", origin: "textbook" },
    { en: "Is he all right?", fa: "حالش خوب است؟ (با ضمیر سوم‌شخص — ص ۴۰)", origin: "textbook" },
    { en: "A: Is Ali OK? — B: No, he has a backache.", fa: "حال علی خوب است؟ — نه، کمردرد دارد. (ص ۴۰)", origin: "textbook" },
    { en: "A: I have a toothache. — B: Go to the dentist.", fa: "دندان‌درد دارم. — به دندانپزشک برو. (الگوی امری — ص ۴۰)", origin: "textbook" },
    { en: "A: I have a running nose. — B: Why don't you get some rest?", fa: "آبریزش بینی دارم. — چرا کمی استراحت نمی‌کنی؟ (ص ۴۰)", origin: "textbook" },
    { en: "A: I have a stomachache. — B: You should see a doctor.", fa: "معده‌درد دارم. — باید به پزشک مراجعه کنی. (مثال تکمیلی برای You should)", origin: "supplementary" },
    { en: "Are they all right? — Yes, they are.", fa: "آیا حالشان خوب است؟ — بله، خوب هستند. (مثال تکمیلی جمع)", origin: "supplementary" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. بررسی کنید آیا سؤال از نوع What's ...? (بدون Yes/No) است یا Are/Is ... OK?، و اینکه در توصیه‌ها فعل ساده به کار برده‌اید.",
  errorTaxonomy: G8_4_1_ERROR_RULES,
  specialCase: G8_4_1_SPECIAL_CASE,
  remediation: G8_4_1_REMEDIATION,
  items: G8_4_1_ITEMS,
  transferItems: G8_4_1_TRANSFER_ITEMS,
  reinforcementItems: G8_4_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: ساخت مکالمهٔ سه‌نوبتی سلامتی برای معده‌درد (stomachache) با توصیهٔ You should",
    instructionsFa:
      "بدون نگاه به صفحهٔ ۴۰ کتاب، یک مکالمهٔ سه‌نوبتی تازه برای مشکل a stomachache بنویسید: (۱) پرسش سلامتی + بیان معده‌درد (have a stomachache)؛ (۲) جملهٔ توصیهٔ مناسب با الگوی You should + فعل ساده.",
    prompts: [
      {
        id: "g8-4-1-ret-qa",
        labelFa: "۱. نوبت اول و دوم: پرسش سلامتی + بیان معده‌درد (I have a stomachache.):",
        placeholderEn: "What's wrong? — I have a stomachache.",
        requiredCues: [],
        targetTense: "g8-4-1-stomachache-qa",
      },
      {
        id: "g8-4-1-ret-should",
        labelFa: "۲. نوبت سوم: ارائهٔ توصیه با الگوی You should + فعل ساده:",
        placeholderEn: "You should see a doctor.",
        requiredCues: [],
        targetTense: "g8-4-1-should-advice",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};
