/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g7-3-3]` (نکتهٔ صفحه ۶۴ جزوه، خط ۴۶۹):
 * مفرد بودن اسم پس از one در برابر جمع بودن اسم پس از سایر اعداد (2 به بالا).
 */

import type { SpecialCaseModule } from "../types";

export const G7_3_3_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-3-3-sc-one-vs-plural-numbers",
  titleFa: "مورد ویژه: اسم مفرد پس از one در برابر اسم جمع پس از سایر اعداد (۲ به بالا)",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — درس ۳، صفحه ۶۴: نکات ۳ و ۴ — one book در برابر two boys و ten girls)",
  generalRuleFa:
    "در زبان فارسی پس از هر عددی (حتی اعداد بزرگ‌تر از یک) اسم به‌صورت مفرد می‌آید؛ مثلاً می‌گوییم «یک دانش‌آموز»، «سه کتاب» و «ده دختر».",
  specialConditionFa:
    "در زبان انگلیسی فقط بعد از عدد one اسم به‌صورت مفرد به کار می‌رود (one book, one student)، اما بعد از همهٔ اعداد دیگر (۲ به بالا: two, three, ten, twelve...) اسم حتماً باید به‌صورت جمع (با پسوند -s) نوشته شود (two boys, ten girls).",
  generalLabelFa: "پس از عدد one (مفرد):",
  specialLabelFa: "پس از اعداد ۲ به بالا (جمع با -s):",
  comparisons: [
    {
      generalEn: "one student / one book",
      specialEn: "ten students / two boys",
      noteFa: "فقط عدد one اسم را مفرد نگه می‌دارد؛ برای two و ten باید به پایان اسم پسوند جمع -s اضافه کنیم.",
      origin: "textbook",
    },
    {
      generalEn: "three books (NOT three book)",
      specialEn: "twelve girls (NOT twelve girl)",
      noteFa: "ترجمهٔ مستقیم از فارسی (three book یا twelve girl) در انگلیسی نادرست است و اسم باید جمع بسته شود.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g7-3-3-sc1-diag",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "I have three ___. (book)",
    promptFa: "شکل درست اسم book را پس از عدد three در جای‌خالی بنویسید:",
    cueHighlight: "عدد three بیشتر از یک است ← اسم پس از آن باید جمع (-s) باشد",
    acceptedAnswers: ["books"],
    itemErrorRules: [
      {
        errorCode: "g7-3-3-singular-after-plural-number",
        exactWrong: ["book", "a book", "bookes"],
        pattern: /^(?:a\s+)?book(?:es)?$/i,
      },
    ],
    correctReasonFa: "چون عدد three بزرگ‌تر از یک است، اسم پس از آن باید جمع بسته شود: three books.",
    fullSentenceEn: "I have three books.",
  },
  focusedHintFa:
    "به عدد پیش از جای‌خالی (three = سه) نگاه کن: در انگلیسی فقط پس از one اسم مفرد می‌ماند؛ پس از three باید به پایان book حرف s اضافه کنی تا books شود.",
  consolidationItems: [
    {
      id: "g7-3-3-sc1-c1",
      difficulty: "hard",
      format: "mcq",
      origin: "supplementary",
      promptEn: "There is one ___ (teacher) and twelve ___ (girl) in the class.",
      promptFa: "کدام جفت دو جای‌خالی جملهٔ بالا را به ترتیب درست کامل می‌کند؟",
      cueHighlight: "پس از one اسم مفرد (teacher) و پس از twelve اسم جمع (girls)",
      options: ["teacher / girls", "teacher / girl", "teachers / girls", "teachers / girl"],
      acceptedAnswers: ["teacher / girls"],
      optionErrorMap: {
        1: "g7-3-3-singular-after-plural-number",
        2: "g7-3-3-singular-after-plural-number",
        3: "g7-3-3-singular-after-plural-number",
      },
      correctReasonFa: "پس از عدد one اسم به‌صورت مفرد (teacher) و پس از عدد twelve اسم به‌صورت جمع (girls) می‌آید.",
      fullSentenceEn: "There is one teacher and twelve girls in the class.",
    },
    {
      id: "g7-3-3-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "textbook",
      promptEn: "Two ___ are in the classroom. (student)",
      promptFa: "شکل درست اسم student را در تست منبع درس ۳ کامل کنید:",
      cueHighlight: "پس از عدد Two (بیش از یک) اسم جمع با -s می‌آید",
      acceptedAnswers: ["students"],
      itemErrorRules: [
        {
          errorCode: "g7-3-3-singular-after-plural-number",
          exactWrong: ["student", "studentes", "a student"],
          pattern: /^(?:a\s+)?student(?:es)?$/i,
        },
      ],
      correctReasonFa: "چون پیش از اسم عدد Two آمده است، اسم باید به صورت جمع به کار رود: Two students are in the classroom.",
      fullSentenceEn: "Two students are in the classroom.",
    },
  ],
};
