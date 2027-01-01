/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g9-4-2] (صفحه ۷۲ کتاب پایه نهم):
 * تقابل be به‌عنوان فعل اصلی (He is always ill.) با have always been + حفظ -s سوم شخص پس از never (She never listens).
 */

import type { SpecialCaseModule } from "../types";

export const G9_4_2_SPECIAL_CASE: SpecialCaseModule = {
  id: "g9-4-2-sc-have-been-and-never-s",
  titleFa: "مورد ویژه: جایگاه قید در have always been و حفظ -s پس از never",
  sourceRefFa: "کتاب پایه نهم (Prospect 3 — درس ۴، صفحه ۷۲: مثال‌های He is always ill، have always been و She never listens)",
  generalRuleFa:
    "در قاعدهٔ عمومی، قید تکرار پیش از فعل اصلی (I always watch TV.) و پس از فعل to be (He is always ill.) قرار می‌گیرد.",
  specialConditionFa:
    "شرط ویژهٔ کتاب: (۱) هرگاه have به‌عنوان فعل کمکی کنار been بیاید، قید دقیقاً بین have و been می‌نشیند (have always been) نه بعد از been؛ (۲) کلمهٔ never فعل کمکی نیست، پس در سوم شخص مفرد s فعل اصلی را حذف نمی‌کند (She never listens) و نباید کنار doesn't بیاید.",
  generalLabelFa: "قاعدهٔ عمومی (to be تنها / جملهٔ منفی با doesn't):",
  specialLabelFa: "مورد ویژه (have + قید + been و never + فعل s-دار):",
  comparisons: [
    {
      generalEn: "He is always ill.",
      specialEn: "I have always been tired in my classes.",
      noteFa: "در اولی is فعل اصلی است (بعد از is)؛ در دومی have فعل کمکی است (بین have و been).",
      origin: "textbook",
    },
    {
      generalEn: "She doesn't listen to music.",
      specialEn: "She never listens to music.",
      noteFa: "چون never فعل کمکی نیست، در سوم شخص مفرد s فعل (listens) حفظ می‌شود و doesn't نمی‌آید.",
      origin: "textbook",
    },
    {
      generalEn: "He can't learn English.",
      specialEn: "He can never learn English.",
      noteFa: "قید never میان فعل کمکی can و فعل اصلی learn قرار می‌گیرد بدون not.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g9-4-2-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the correct sentences for \"I have been tired. (always)\" and \"She listens to music. (never)\":",
    promptFa: "کدام گزینه جایگاه دقیق always و never را در هر دو جمله نشان می‌دهد؟",
    cueHighlight: "در اولی بین have و been | در دومی قبل از listens با حفظ s",
    options: [
      "I have always been tired. / She never listens to music.",
      "I always have been tired. / She never listens to music.",
      "I have always been tired. / She doesn't never listen to music.",
      "I have been always tired. / She listens never to music.",
    ],
    acceptedAnswers: ["I have always been tired. / She never listens to music."],
    optionErrorMap: {
      1: "g9-4-2-adverb-before-modal-or-aux",
      2: "g9-4-2-double-negative-with-never",
      3: "g9-4-2-adverb-after-main-verb",
    },
    correctReasonFa: "always بین have و been قرار می‌گیرد و never پیش از listens (با حفظ s و بدون doesn't).",
    fullSentenceEn: "I have always been tired. She never listens to music.",
  },
  focusedHintFa:
    "نکتهٔ کلیدی: have + [always] + been | She + [never] + listens (بدون doesn't و با حفظ s سوم شخص).",
  consolidationItems: [
    {
      id: "g9-4-2-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "textbook",
      promptEn: "Complete with \"have\", \"been\", and \"always\": I ___ tired.",
      promptFa: "تثبیت ۱: سه واژهٔ «have + قید + been» را با درج always در جای دقیق بنویسید:",
      cueHighlight: "قید تکرار میان فعل کمکی (have) و فعل اصلی (been) می‌نشیند",
      acceptedAnswers: ["have always been"],
      itemErrorRules: [
        { errorCode: "g9-4-2-adverb-before-modal-or-aux", exactWrong: ["always have been"], pattern: /always\s+have\s+been/i },
      ],
      correctReasonFa: "در حضور فعل کمکی have، قید always دقیقاً بین have و been قرار می‌گیرد: have always been.",
      fullSentenceEn: "I have always been tired in my classes.",
    },
    {
      id: "g9-4-2-sc1-c2",
      difficulty: "medium",
      format: "word-order",
      origin: "textbook",
      caseSensitive: true,
      promptEn: "Order the words to form the textbook question (Rule 4):",
      promptFa: "تثبیت ۲ (قانون ۴ — جملهٔ سؤالی): واژه‌ها را مرتب کنید تا سؤال کتاب ساخته شود:",
      cueHighlight: "در جملهٔ سؤالی، قید تکرار (always) بعد از فاعل (you) می‌آید",
      wordBank: ["early", "do", "get up", "always", "Why", "you", "so", "?"],
      acceptedAnswers: [
        "Why do you always get up so early?",
        "Why do you always get up so early ?",
        "Why do you always get up so early",
      ],
      correctReasonFa: "ترتیب درست جملهٔ سؤالی کتاب: Why do you always get up so early?",
      fullSentenceEn: "Why do you always get up so early?",
    },
  ],
};
