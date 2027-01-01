/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g8-3-1] (صفحات ۳۳ و ۳۴ کتاب):
 * ثابت ماندن صفت ملکی در برابر اسم جمع (Her pens) + الزام حضور اسم پس از صفت ملکی + تفکیک its از it's.
 */

import type { SpecialCaseModule } from "../types";

export const G8_3_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g8-3-1-sc-plural-object-and-its-vs-contraction",
  titleFa: "مورد ویژه: ثابت ماندن صفت ملکی با اسم جمع (Her pens) و تفکیک its از it's",
  sourceRefFa: "کتاب پایه هشتم (Prospect 2 — درس ۳، صفحات ۳۳ و ۳۴: مثال‌های مطابقت و نکتهٔ ۱)",
  generalRuleFa:
    "هر ضمیر فاعلی یک صفت ملکی متناظر دارد (I→my, you→your, he→his, she→her, it→its, we→our, they→their) که پیش از اسم می‌آید و مالکیت را نشان می‌دهد.",
  specialConditionFa:
    "شرط ویژهٔ منبع: (۱) جمع شدن اسم پس از صفت ملکی هیچ تغییری در صفت ملکی نمی‌دهد (Her pen و Her pens هر دو Her دارند، نه Their)؛ (۲) صفت ملکی به‌تنهایی معنی ندارد و باید پیش از اسم بیاید؛ (۳) صفت ملکی its (مال آن) برخلاف مخفف it's (= it is) هیچ‌گاه آپاستروف ندارد.",
  generalLabelFa: "اسم مفرد پس از صفت ملکی:",
  specialLabelFa: "اسم جمع پس از صفت ملکی (ثابت ماندن مالک) و صفت ملکی its:",
  comparisons: [
    {
      generalEn: "She has a pen. Her pen is red.",
      specialEn: "She has two pens. Her pens are on the table.",
      noteFa: "در صفحهٔ ۳۴ کتاب: چه یک خودکار باشد و چه دو خودکار (pens)، چون مالک She است، صفت ملکی Her ثابت می‌ماند و به Their تبدیل نمی‌شود.",
      origin: "textbook",
    },
    {
      generalEn: "The cat likes its milk.",
      specialEn: "Isfahan is famous for its old mosques.",
      noteFa: "صفت ملکی برای یک شیء، حیوان یا شهر its (بدون آپاستروف) است؛ اما it's مخفف it is است.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g8-3-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Ali has three books. ___ books are new.",
    promptFa: "با توجه به مالک مفرد (Ali) و جمع بودن اسمِ مملوک (three books)، کدام صفت ملکی درست است؟",
    cueHighlight: "مالک یک نفر و مذکر است (Ali = he)؛ جمع بودن books صفت ملکی را تغییر نمی‌دهد",
    options: ["His", "Their", "Her", "He"],
    acceptedAnswers: ["His"],
    optionErrorMap: {
      1: "g8-3-1-choosing-their-for-plural-object",
      2: "g8-3-1-his-her-gender-swap",
      3: "g8-3-1-subject-pronoun-instead-of-possessive",
    },
    correctReasonFa: "مالک کتاب‌ها یک پسر (Ali = he) است؛ بنابراین حتی با وجود جمع بودن books، صفت ملکی His می‌ماند.",
    fullSentenceEn: "Ali has three books. His books are new.",
  },
  focusedHintFa:
    "یادآوری: مالک این کتاب‌ها فقط Ali (معادل he) است؛ جمع بودن کلمهٔ books باعث انتخاب Their نمی‌شود، پس His بنویسید. همچنین صفت ملکی its بدون آپاستروف نوشته می‌شود.",
  consolidationItems: [
    {
      id: "g8-3-1-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Isfahan is famous for ___ (its / it's) old mosques.",
      promptFa: "تثبیت ۱: برای بیان «مسجدهای قدیمیِ آن» (صفت ملکی پیش از اسم)، صورت درست را بنویسید:",
      cueHighlight: "پیش از اسمِ old mosques به صفت ملکی نیاز داریم (بدون آپاستروف)",
      acceptedAnswers: ["its"],
      itemErrorRules: [
        { errorCode: "g8-3-1-standalone-possessive-adj", exactWrong: ["it's", "it’s"], pattern: /^it['’]s$/i },
        { errorCode: "g8-3-1-subject-pronoun-instead-of-possessive", exactWrong: ["it"], pattern: /^it$/i },
      ],
      correctReasonFa: "صفت ملکی برای it عبارت است از its (بدون آپاستروف)؛ چون it's به معنی it is است.",
      fullSentenceEn: "Isfahan is famous for its old mosques.",
    },
    {
      id: "g8-3-1-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Reza has two sisters. ___ sisters are students.",
      promptFa: "تثبیت ۲: صفت ملکی مناسب برای جملهٔ زیر با مالک Reza و اسم جمع sisters را بنویسید:",
      cueHighlight: "مالک Reza (مفرد مذکر = he) است، نه جمع ← تلهٔ Their را رد کنید",
      acceptedAnswers: ["His", "his"],
      itemErrorRules: [
        { errorCode: "g8-3-1-choosing-their-for-plural-object", exactWrong: ["Their", "their"], pattern: /^their$/i },
        { errorCode: "g8-3-1-his-her-gender-swap", exactWrong: ["Her", "her"], pattern: /^her$/i },
        { errorCode: "g8-3-1-subject-pronoun-instead-of-possessive", exactWrong: ["He", "he"], pattern: /^he$/i },
      ],
      correctReasonFa: "مالک یعنی Reza مذکر مفرد (he) است، پس برای دو خواهر هم صفت ملکی His می‌آید.",
      fullSentenceEn: "Reza has two sisters. His sisters are students.",
    },
  ],
};
