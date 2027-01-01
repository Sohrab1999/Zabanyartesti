/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g7-5-3]` (صفحات ۸۱–۸۳ جزوه، خطوط ۶۶۰ و ۶۶۷):
 * کاربرد دوگانهٔ صفت: پیش از اسم با a/an در برابر به‌تنهایی پس از فعل to be بدون a/an.
 */

import type { SpecialCaseModule } from "../types";

export const G7_5_3_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-5-3-sc-adj-before-noun-vs-after-to-be",
  titleFa: "مورد ویژه: کاربرد دوگانهٔ صفت (با a/an پیش از اسم در برابر بدون a/an پس از to be)",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — درس ۵، صفحات ۸۱ تا ۸۳: صفت و رنگ‌ها)",
  generalRuleFa:
    "صفت‌ها (رنگ‌ها و صفات ظاهری old، young، short و tall) در انگلیسی پیش از اسم می‌آیند و وقتی اسم بعدی مفرد و شمارش‌پذیر باشد، پیش از صفت حرف تعریف a یا an می‌گذاریم (مانند a blue car و a short boy).",
  specialConditionFa:
    "وقتی صفت به‌تنهایی بعد از فعل to be (am / is / are) می‌آید و هیچ اسمی پس از آن نیست، دیگر a یا an نمی‌گیرد و هرگز پسوند جمع s نیز به آن اضافه نمی‌شود (مانند He is tall. و They are short.).",
  generalLabelFa: "صفت پیش از اسم مفرد (با a/an):",
  specialLabelFa: "صفت به‌تنهایی پس از to be (بدون a/an):",
  comparisons: [
    {
      generalEn: "He is a short boy.",
      specialEn: "He is short.",
      noteFa: "وقتی اسم boy پس از صفت آمده است از a استفاده می‌کنیم، اما وقتی short تنهاست a حذف می‌شود.",
      origin: "supplementary",
    },
    {
      generalEn: "She is a young girl.",
      specialEn: "They are short.",
      noteFa: "در مثال کتاب (They are short.) چون اسمی پس از صفت نیست نه a می‌آید و نه به short پسوند s اضافه می‌شود.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g7-5-3-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the completely correct sentence:",
    promptFa: "با توجه به کاربرد صفت پس از فعل to be، کدام جمله کاملاً درست است؟",
    cueHighlight: "بعد از tall اسمی نیامده است ← بدون a و بدون s جمع",
    options: [
      "He is a tall.",
      "He is tall.",
      "He is talls.",
      "He is a boy tall.",
    ],
    acceptedAnswers: ["He is tall."],
    optionErrorMap: {
      0: "g7-5-3-adjective-after-noun",
      2: "g7-5-3-pluralizing-adjective",
      3: "g7-5-3-adjective-after-noun",
    },
    correctReasonFa:
      "چون پس از tall اسمی نیامده است، a حذف می‌شود و صفت هرگز s جمع نمی‌گیرد؛ پس فقط He is tall. درست است.",
    fullSentenceEn: "He is tall.",
  },
  focusedHintFa:
    "از خود بپرسید: «آیا بعد از tall اسمی آمده است؟» وقتی اسم نداریم a نمی‌آید (پس He is a tall. غلط است)، صفت پیش از اسم می‌آید (نه a boy tall) و هرگز s جمع نمی‌گیرد (نه talls).",
  consolidationItems: [
    {
      id: "g7-5-3-sc1-c1",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "She is a ___ girl. (young)",
      promptFa: "صفت «جوان» (young) را پیش از اسم girl در جای‌خالی بنویسید:",
      cueHighlight: "اسم girl پس از جای‌خالی آمده است ← a + صفت سادهٔ young + girl",
      acceptedAnswers: ["young"],
      itemErrorRules: [
        { errorCode: "g7-5-3-pluralizing-adjective", exactWrong: ["youngs"], pattern: /^youngs$/i },
        { errorCode: "g7-5-3-adjective-after-noun", exactWrong: ["girl young", "younggirl"], pattern: /^(?:girl\s+young|younggirl)$/i },
      ],
      correctReasonFa: "صفت young پیش از اسم girl قرار می‌گیرد و بدون s نوشته می‌شود: She is a young girl.",
      fullSentenceEn: "She is a young girl.",
    },
    {
      id: "g7-5-3-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "She is ___. (young)",
      promptFa: "صفت «جوان» (young) را به‌تنهایی پس از is (بدون اسم و بدون a) بنویسید:",
      cueHighlight: "اسمی بعد از صفت نیست ← فقط young (بدون a و بدون s)",
      acceptedAnswers: ["young"],
      itemErrorRules: [
        { errorCode: "g7-5-3-pluralizing-adjective", exactWrong: ["youngs"], pattern: /^youngs$/i },
        { errorCode: "g7-5-3-adjective-after-noun", exactWrong: ["a young", "a youngs", "an young"], pattern: /^an?\s+youngs?$/i },
      ],
      correctReasonFa: "چون اسمی پس از صفت نیامده است، a نمی‌آوریم و فقط می‌نویسیم: She is young.",
      fullSentenceEn: "She is young.",
    },
  ],
};
