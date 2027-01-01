/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g9-3-2] (صفحات ۵۹ و ۶۰ کتاب پایه نهم):
 * تقابل املایی و معنایی Its / It's و Whose / Who's + نقش تعیین‌کننده (عدم هم‌نشینی با a/the).
 */

import type { SpecialCaseModule } from "../types";

export const G9_3_2_SPECIAL_CASE: SpecialCaseModule = {
  id: "g9-3-2-sc-its-and-whose",
  titleFa: "مورد ویژه: تقابل Its / It's و Whose / Who's بدون اشتباه آپاستروف",
  sourceRefFa: "کتاب پایه نهم (Prospect 3 — درس ۳، صفحات ۵۹ و ۶۰: مثال روباه Its tail و پرسش Whose wallet)",
  generalRuleFa:
    "در قاعدهٔ عمومی، صفات ملکی پیش از اسم می‌آیند و با ضمیر فاعلی مطابقت دارند (my, your, his, her, its, our, their)؛ آن‌ها تعیین‌کننده هستند و جایگزین a/an/the می‌شوند.",
  specialConditionFa:
    "شرط ویژه: هر دو واژهٔ its (مالِ آن) و whose (مالِ چه کسی) که معنای مالکیت دارند بدون آپاستروف نوشته می‌شوند؛ در مقابل it's (= it is) و who's (= who is) شکل مخفف فعل هستند و آپاستروف می‌گیرند.",
  generalLabelFa: "کاربرد مالکی (تعیین‌کننده بدون آپاستروف):",
  specialLabelFa: "شکل مخفف فعل is (با آپاستروف):",
  comparisons: [
    {
      generalEn: "Look at that fox. Its tail is short.",
      specialEn: "It's a short tail. / It's very fast.",
      noteFa: "قبل از اسم tail از Its (مالِ آن) استفاده می‌کنیم؛ هرجا it is معنی داد it's می‌آید.",
      origin: "textbook",
    },
    {
      generalEn: "Whose wallet is this?",
      specialEn: "Who's that man?",
      noteFa: "قبل از اسم wallet برای پرسش «مال چه کسی» از Whose بدون آپاستروف استفاده می‌کنیم.",
      origin: "textbook",
    },
    {
      generalEn: "My car is in the yard.",
      specialEn: "NOT The my car / NOT My a car",
      noteFa: "صفات ملکی خودشان تعیین‌کننده (determiner) هستند و کنار a/an/the نمی‌آیند.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g9-3-2-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Look at that fox. ___ tail is short and ___ very fast.",
    promptFa: "برای پر کردن دو جای‌خالی (دمِ آن کوتاه است و آن بسیار سریع است) کدام گزینه درست است؟",
    cueHighlight: "جای‌خالی اول قبل از اسم (tail) و جای‌خالی دوم معادل it is است",
    options: ["Its / it's", "It's / its", "It's / it's", "Its / its"],
    acceptedAnswers: ["Its / it's"],
    optionErrorMap: {
      1: "g9-3-2-its-vs-its-apostrophe",
      2: "g9-3-2-its-vs-its-apostrophe",
    },
    correctReasonFa: "پیش از اسم tail صفت ملکی Its (بدون آپاستروف) و در جای‌خالی دوم it's (= it is) درست است.",
    fullSentenceEn: "Look at that fox. Its tail is short and it's very fast.",
  },
  focusedHintFa:
    "آزمون جایگزینی: اگر توانستید «it is» یا «who is» بگذارید آپاستروف دارد (it's / who's)؛ وگرنه مالکی است و بدون آپاستروف است (its / whose).",
  consolidationItems: [
    {
      id: "g9-3-2-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "___ car is in the yard? (مالِ چه کسی)",
      promptFa: "تثبیت ۱ (پرسش مالکیت): کدام واژه (Whose یا Who's) باید پیش از اسم car بیاید؟",
      cueHighlight: "آیا می‌توان به جای جای‌خالی «Who is» گذاشت؟ خیر، معنی «ماشین مالِ چه کسی» می‌دهد",
      acceptedAnswers: ["Whose", "whose"],
      itemErrorRules: [
        { errorCode: "g9-3-2-whose-vs-whos", exactWrong: ["Who's", "who's"], pattern: /^who's$/i },
      ],
      correctReasonFa: "برای پرسش مالکیت پیش از اسم car از Whose بدون آپاستروف استفاده می‌کنیم.",
      fullSentenceEn: "Whose car is in the yard?",
    },
    {
      id: "g9-3-2-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "___ in the yard? (چه کسی در حیاط است؟)",
      promptFa: "تثبیت ۲ (شکل مخفف فعل is): کدام واژه (Whose یا Who's) این جمله را کامل می‌کند؟",
      cueHighlight: "اینجا می‌توانیم «Who is in the yard?» بگذاریم",
      acceptedAnswers: ["Who's", "who's", "Who is", "who is"],
      correctReasonFa: "چون معنا «چه کسی در حیاط است؟» (Who is) است، شكل با آپاستروف Who's درست است.",
      fullSentenceEn: "Who's in the yard?",
    },
  ],
};
