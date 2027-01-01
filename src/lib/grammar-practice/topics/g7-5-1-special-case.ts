/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g7-5-1]` (صفحه ۸۲ جزوه + نکتهٔ تکمیلی a pair of):
 * رفتار همیشه جمع پوشاک دوقسمتی در برابر واحد مفرد شمارش a pair of.
 */

import type { SpecialCaseModule } from "../types";

export const G7_5_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-5-1-sc-pair-items-vs-a-pair-of",
  titleFa: "مورد ویژه (نکتهٔ تکمیلی): رفتار جمع پوشاک دوقسمتی در برابر واحد مفرد a pair of",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — درس ۵، صفحه ۸۲: ۷ پوشاک همیشه جمع) + نکتهٔ تکمیلی a pair of",
  generalRuleFa:
    "هر هفت واژهٔ پوشاک دوقسمتی صفحه ۸۲ (shoes, sandals, socks, gloves, glasses, pants, trousers) همیشه به شکل جمع با پسوند s نوشته می‌شوند و بدون a/an همراه با فعل جمع are و صفت اشارهٔ جمع these/those به کار می‌روند.",
  specialConditionFa:
    "نکتهٔ تکمیلی: اگر بخواهیم «یک جفت» از این پوشاک را بشماریم، عبارت a pair of را پیش از شکل جمع واژه می‌آوریم. در این حالت خود پوشاک همچنان جمع می‌ماند (shoes / trousers)، اما هستهٔ کل عبارت a pair مفرد است و با فعل is نیز همراه می‌شود.",
  generalLabelFa: "کاربرد عادی پوشاک دوقسمتی (همیشه جمع + are):",
  specialLabelFa: "نکتهٔ تکمیلی با واحد شمارش a pair of (مفرد):",
  comparisons: [
    {
      generalEn: "These shoes are nice.",
      specialEn: "I have a pair of black shoes.",
      noteFa: "نکتهٔ تکمیلی: به‌جای گفتن a shoes (غلط)، برای بیان «یک جفت کفش» از a pair of shoes استفاده می‌کنیم.",
      origin: "supplementary",
    },
    {
      generalEn: "My trousers are new.",
      specialEn: "A pair of trousers is on the bed.",
      noteFa: "نکتهٔ تکمیلی: در حالت عادی trousers با are می‌آید، اما وقتی فاعل A pair of trousers باشد هستهٔ جمله a pair مفرد است و فعل is می‌گیرد.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g7-5-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the completely correct sentence:",
    promptFa: "با توجه به نکتهٔ تکمیلی a pair of و همیشه جمع بودن trousers، کدام جمله کاملاً درست است؟",
    cueHighlight: "trousers همیشه جمع است و بدون pair of هرگز a نمی‌گیرد",
    options: [
      "He has a trousers.",
      "He has a pair of trousers.",
      "His trousers is new.",
      "He has blue trouser.",
    ],
    acceptedAnswers: ["He has a pair of trousers."],
    optionErrorMap: {
      0: "g7-5-1-a-before-pair-item",
      2: "g7-5-1-singular-verb-with-pair-item",
      3: "g7-5-1-dropped-s",
    },
    correctReasonFa: "چون trousers همیشه جمع است، نمی‌توانیم بگوییم a trousers یا trouser یا trousers is؛ برای بیان یک عدد شلوار از نکتهٔ تکمیلی a pair of trousers استفاده می‌کنیم.",
    fullSentenceEn: "He has a pair of trousers.",
  },
  focusedHintFa:
    "واژهٔ trousers دوقسمتی و همیشه جمع است: پس a trousers (آوردن a مستقیم قبل از آن)، trousers is (فعل مفرد) و trouser (حذف s) هر سه غلط‌اند. فقط عبارت تکمیلی He has a pair of trousers. درست است.",
  consolidationItems: [
    {
      id: "g7-5-1-sc1-c1",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "My ___ are on the table. (glasses)",
      promptFa: "شکل درست واژهٔ «عینک» (glasses) را در جای‌خالی بنویسید:",
      cueHighlight: "عینک دوقسمتی است و همیشه با es جمع نوشته می‌شود ← glasses",
      acceptedAnswers: ["glasses"],
      itemErrorRules: [
        { errorCode: "g7-5-1-dropped-s", exactWrong: ["glasse", "glass", "glassess"], pattern: /^(?:glasse|glass|glassess|glasses?es)$/i },
        { errorCode: "g7-5-1-a-before-pair-item", exactWrong: ["a glasses", "a glass"], pattern: /^an?\s+glass(?:es|e)?$/i },
      ],
      correctReasonFa: "واژهٔ glasses (عینک) از دو شیشه تشکیل شده و همیشه به شکل جمع نوشته می‌شود: My glasses are on the table.",
      fullSentenceEn: "My glasses are on the table.",
    },
    {
      id: "g7-5-1-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "My glasses ___ on the table. (is / are)",
      promptFa: "فعل مناسب (is یا are) را برای جملهٔ بالا بنویسید:",
      cueHighlight: "glasses همیشه جمع است ← فعل جمع are (با وجود ترجمهٔ مفرد در فارسی)",
      acceptedAnswers: ["are"],
      itemErrorRules: [
        { errorCode: "g7-5-1-singular-verb-with-pair-item", exactWrong: ["is", "am", "was"], pattern: /^(?:is|isn't|am|was)$/i },
      ],
      correctReasonFa: "با اینکه در فارسی می‌گوییم «عینک من روی میز است»، واژهٔ glasses در انگلیسی همیشه جمع است و فعل are می‌گیرد.",
      fullSentenceEn: "My glasses are on the table.",
    },
  ],
};
