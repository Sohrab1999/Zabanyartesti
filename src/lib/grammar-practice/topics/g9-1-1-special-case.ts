/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g9-1-1] (درس ۱ پایه نهم، صفحات ۱۶ و ۱۷ کتاب):
 * کاربرد چهارگانهٔ It (اشیا، حیوان با جنسیت نامشخص، آب‌وهوا/دما، زمان) + ترتیب قیدهای پایان جمله (Manner -> Place -> Time).
 */

import type { SpecialCaseModule } from "../types";

export const G9_1_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g9-1-1-sc-it-uses-and-mpt-order",
  titleFa: "مورد ویژه: کاربرد چهارگانهٔ ضمیر It و ترتیب دقیق قیدهای M → P → T",
  sourceRefFa: "کتاب پایه نهم (Prospect 3 — درس ۱، صفحات ۱۶ و ۱۷: متن ضمایر فاعلی و فرمول ۷جزئی جمله)",
  generalRuleFa:
    "در الگوی عمومی، ضمایر He و She برای انسان و It برای اشیا به کار می‌رود، و قیدها در بخش پایانی جملهٔ خبری قرار می‌گیرند.",
  specialConditionFa:
    "شرط ویژهٔ کتاب: (۱) ضمیر It علاوه بر اشیا، برای حیواناتی که جنسیتشان مشخص نیست (a dog -> It)، آب‌وهوا و دما (It is cold) و زمان (It is 8 o'clock) نیز می‌آید؛ (۲) در صورت تجمع چند قید در پایان جمله، ترتیب دقیق حالت -> مکان -> زمان (Manner -> Place -> Time) الزامی است.",
  generalLabelFa: "انسان‌ها (He / She / They) و جایگاه پایانی قید:",
  specialLabelFa: "حیوان نامشخص / زمان / دما (It) و زنجیرهٔ M → P → T:",
  comparisons: [
    {
      generalEn: "Alex is my classmate. He is very clever. / Sara is sick. She is absent.",
      specialEn: "There's a dog in the yard. It is very big. | It is cold today.",
      noteFa: "برای الکس و سارا (انسان) از He/She و برای سگ با جنسیت نامشخص، آب‌وهوا و زمان از It استفاده می‌شود.",
      origin: "textbook",
    },
    {
      generalEn: "I study English every night.",
      specialEn: "He speaks English well (Manner) in class (Place) every day (Time).",
      noteFa: "هرگاه دو یا سه قید کنار هم بیایند، قید حالت اول، قید مکان دوم و قید زمان در آخرین جایگاه قرار می‌گیرد.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g9-1-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "There's a cat on the wall. ___ is white.",
    promptFa: "مطابق نکتهٔ صفحهٔ ۱۷ کتاب، برای حیوانی که جنسیتش مشخص نیست کدام ضمیر فاعلی درست است؟",
    cueHighlight: "آیا جنسیت گربه در جمله ذکر شده است؟",
    options: ["It", "He", "She", "They"],
    acceptedAnswers: ["It"],
    optionErrorMap: {
      1: "g9-1-1-he-she-for-unknown-animal",
      2: "g9-1-1-he-she-for-unknown-animal",
    },
    correctReasonFa: "برای حیواناتی که جنسیتشان مشخص نیست و یک مورد هستند از ضمیر فاعلی It استفاده می‌کنیم.",
    fullSentenceEn: "There's a cat on the wall. It is white.",
  },
  focusedHintFa:
    "یادآوری ویژه: حیوان با جنسیت نامشخص، آب‌وهوا و ساعت همیشه ضمیر It می‌گیرند؛ و ترتیب سه قید پایانی همواره حالت -> مکان -> زمان است.",
  consolidationItems: [
    {
      id: "g9-1-1-sc1-c1",
      difficulty: "hard",
      format: "word-order",
      origin: "supplementary",
      caseSensitive: true,
      promptEn: "Order the blocks using S + V + O + Manner + Place + Time:",
      promptFa: "تثبیت ۱: واژه‌های زیر را با ترتیب دقیق انگلیسی (فاعل + فعل + مفعول + حالت + مکان + زمان) مرتب کنید:",
      cueHighlight: "ترتیب قیدها در انتها: carefully (حالت) -> at school (مکان) -> every morning (زمان)",
      wordBank: ["at school", "carefully", "She", "writes", "every morning", "her homework", "."],
      acceptedAnswers: [
        "She writes her homework carefully at school every morning.",
        "She writes her homework carefully at school every morning .",
        "She writes her homework carefully at school every morning",
      ],
      correctReasonFa: "ترتیب دقیق اجزای جمله: She + writes + her homework + carefully (M) + at school (P) + every morning (T).",
      fullSentenceEn: "She writes her homework carefully at school every morning.",
    },
    {
      id: "g9-1-1-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Look at the sky! ___ is cold today.",
      promptFa: "تثبیت ۲ (کاربرد دیگر It): جای‌خالی جملهٔ توصیف آب‌وهوا و دما را با ضمیر فاعلی مناسب پر کنید:",
      cueHighlight: "برای بیان آب‌وهوا، دما و زمان در ابتدای جمله از چه ضمیری استفاده می‌شود؟",
      acceptedAnswers: ["It", "it"],
      correctReasonFa: "برای بیان آب‌وهوا و دما (cold today) ضمیر فاعلی It به کار می‌رود: It is cold today.",
      fullSentenceEn: "It is cold today.",
    },
  ],
};
