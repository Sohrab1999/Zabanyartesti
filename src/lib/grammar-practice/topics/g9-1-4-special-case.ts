/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g9-1-4] (صفحات ۲۷ تا ۳۰ کتاب پایه نهم):
 * رفتار مفرد غیرقابل‌شمارش‌ها (Is there any water? / That money is...)، استثنای radio -> radios و سه تلفظ -s/-es.
 */

import type { SpecialCaseModule } from "../types";

export const G9_1_4_SPECIAL_CASE: SpecialCaseModule = {
  id: "g9-1-4-sc-uncountable-radios-pronunciation",
  titleFa: "مورد ویژه: مفرد بودن غیرقابل‌شمارش‌ها، استثنای radios و سه تلفظ -s/-es",
  sourceRefFa: "کتاب پایه نهم (Prospect 3 — درس ۱، صفحات ۲۷ تا ۳۰: There is/are، صفات اشاره و جدول تلفظ جمع)",
  generalRuleFa:
    "در قاعدهٔ عمومی، کلمهٔ any در پرسش‌های There اغلب با Are there می‌آید و اسامی مختوم به o پسوند -es می‌گیرند.",
  specialConditionFa:
    "شرط استثنای کتاب: (۱) اگر بعد از any اسم غیرقابل‌شمارش بیاید (water, money)، فعل و صفت اشاره مفرد می‌شود (Is there, That ... is)؛ (۲) کلمهٔ radio فقط -s می‌گیرد (radios)؛ (۳) پسوند جمع بر اساس آخرین صدای اسم مفرد سه تلفظ /s/، /z/ و /iz/ دارد.",
  generalLabelFa: "قاعدهٔ عمومی (جمع قابل‌شمارش و -es):",
  specialLabelFa: "استثنای کتاب (غیرقابل‌شمارش، radios، سه تلفظ):",
  comparisons: [
    {
      generalEn: "Are there any books in your library?",
      specialEn: "Is there any water in the jug?",
      noteFa: "با جمع قابل‌شمارش Are there و با غیرقابل‌شمارش (water) همیشه Is there می‌آید.",
      origin: "textbook",
    },
    {
      generalEn: "box -> boxes / watch -> watches",
      specialEn: "radio -> radios (only -s, NOT radioes)",
      noteFa: "اسامی مختوم به ch/sh/x/s/ss/z پسوند -es می‌گیرند اما radio فقط -s می‌گیرد.",
      origin: "textbook",
    },
    {
      generalEn: "books, cats, maps (/s/) | pens, boys (/z/)",
      specialEn: "buses, watches, boxes, dishes (/iz/) | apples (/z/)",
      noteFa: "پس از s, sh, ch, x, z پسوند -es صدای /iz/ می‌دهد؛ پس از p, t, k, f صدای /s/ و در بقیه /z/.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g9-1-4-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the only completely correct line (verb + plural spelling):",
    promptFa: "کدام گزینه از نظر فعل غیرقابل‌شمارش و املای جمع (box, watch, radio) کاملاً درست است؟",
    cueHighlight: "water غیرقابل‌شمارش است | radio فقط -s می‌گیرد | watch و box با -es",
    options: [
      "Is there any water? / watches / boxes / radios",
      "Are there any water? / watchs / boxs / radioes",
      "Is there any water? / watches / boxes / radioes",
      "Are there any water? / watches / boxes / radios",
    ],
    acceptedAnswers: ["Is there any water? / watches / boxes / radios"],
    optionErrorMap: {
      1: "g9-1-4-there-are-with-uncountable",
      2: "g9-1-4-wrong-es-or-radioes",
      3: "g9-1-4-there-are-with-uncountable",
    },
    correctReasonFa: "water غیرقابل‌شمارش است (Is there)، watch و box پسوند -es می‌گیرند و radio استثناست (radios).",
    fullSentenceEn: "Is there any water? / watches / boxes / radios",
  },
  focusedHintFa:
    "نکتهٔ کلیدی: غیرقابل‌شمارش -> Is there / That is | radio -> radios | p,t,k,f -> /s/ | s,sh,ch,x,z -> /iz/ | بقیه -> /z/.",
  consolidationItems: [
    {
      id: "g9-1-4-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "textbook",
      promptEn: "___ there any water in the jug?",
      promptFa: "تثبیت ۱ (جملهٔ کتاب): جای‌خالی را با Is یا Are کامل کنید:",
      cueHighlight: "کلمهٔ water غیرقابل‌شمارش است",
      acceptedAnswers: ["Is", "is"],
      itemErrorRules: [
        { errorCode: "g9-1-4-there-are-with-uncountable", exactWrong: ["Are", "are"], pattern: /^are$/i },
      ],
      correctReasonFa: "با اسم غیرقابل‌شمارش water از فعل مفرد Is استفاده می‌کنیم: Is there any water in the jug?",
      fullSentenceEn: "Is there any water in the jug?",
    },
    {
      id: "g9-1-4-sc1-c2",
      difficulty: "medium",
      format: "mcq",
      origin: "supplementary",
      promptEn: "Choose the correct pronunciation group for: maps / teachers / dishes",
      promptFa: "تثبیت ۲ (تلفظ در بافت تازه): تلفظ پایانی سه کلمهٔ maps، teachers و dishes به ترتیب کدام است؟",
      cueHighlight: "map پایان /p/ | teacher پایان مصوت/صدا‌دار | dish پایان /sh/",
      options: [
        "/s/ , /z/ , /iz/",
        "/z/ , /s/ , /iz/",
        "/s/ , /iz/ , /z/",
        "/iz/ , /z/ , /s/",
      ],
      acceptedAnswers: ["/s/ , /z/ , /iz/"],
      optionErrorMap: {
        1: "g9-1-4-wrong-plural-s-pronunciation",
        2: "g9-1-4-wrong-plural-s-pronunciation",
        3: "g9-1-4-wrong-plural-s-pronunciation",
      },
      correctReasonFa: "maps پس از /p/ صدای /s/، teachers صدای /z/ و dishes پس از /sh/ صدای /iz/ می‌دهد.",
      fullSentenceEn: "maps (/s/), teachers (/z/), dishes (/iz/).",
    },
  ],
};
