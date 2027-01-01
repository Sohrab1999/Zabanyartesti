/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g9-1-2] (صفحات ۱۸ و ۱۹ کتاب پایه نهم):
 * گروه‌بندی ویژهٔ I با he/she/it در گذشته (was) + خودکفایی کامل to be در منفی و سؤالی بدون do/does/did.
 */

import type { SpecialCaseModule } from "../types";

export const G9_1_2_SPECIAL_CASE: SpecialCaseModule = {
  id: "g9-1-2-sc-i-was-and-no-did-with-to-be",
  titleFa: "مورد ویژه: پیوستن I به گروه was در گذشته و خودکفایی to be بدون do/did",
  sourceRefFa: "کتاب پایه نهم (Prospect 3 — درس ۱، صفحات ۱۸ و ۱۹: قواعد طلایی و جدول گذشته ساده be)",
  generalRuleFa:
    "در زمان حال ساده، ضمیر I فعل اختصاصی خودش (am) را دارد و جدا از he/she/it (is) صرف می‌شود؛ همچنین اکثر فعل‌ها با do/does/did سؤالی و منفی می‌شوند.",
  specialConditionFa:
    "شرط ویژهٔ کتاب: (۱) در زمان گذشته ساده، am و is هر دو به was تبدیل می‌شوند؛ پس I هم‌گروه he/she/it می‌شود (I/He/She/It was) و فقط are به were می‌رود (You/We/They were)؛ (۲) فعل to be در حال و گذشته خودکفاست و هرگز با do/does/did منفی یا سؤالی نمی‌شود.",
  generalLabelFa: "زمان حال (I am جدا از He is):",
  specialLabelFa: "زمان گذشته (I / He was در برابر You / We / They were):",
  comparisons: [
    {
      generalEn: "I am here today. / He is here today.",
      specialEn: "I was there yesterday. / He was there yesterday.",
      noteFa: "در حال، I فعل am و he فعل is می‌گیرد؛ اما در گذشته هر دو به was تبدیل می‌شوند.",
      origin: "textbook",
    },
    {
      generalEn: "We are here today. / Are you ready?",
      specialEn: "We were there yesterday. / Were you ready? (NOT Did you were?)",
      noteFa: "در گذشته، are به were می‌رود و سؤالی‌سازی تنها با آوردن خود was/were به ابتدای جمله انجام می‌شود.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g9-1-2-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "I ___ sick yesterday.",
    promptFa: "مطابق جدول گذشته ساده در صفحهٔ ۱۸ کتاب، کدام شکل فعل to be برای فاعل I در گذشته درست است؟",
    cueHighlight: "در زمان گذشته، شکل گذشتهٔ am چیست؟",
    options: ["was", "were", "am", "did"],
    acceptedAnswers: ["was"],
    optionErrorMap: {
      1: "g9-1-2-i-were-in-past",
      2: "g9-1-2-mixing-present-and-past-be",
      3: "g9-1-2-using-did-or-do-with-to-be",
    },
    correctReasonFa: "در زمان گذشته ساده، I همراه he/she/it فعل was می‌گیرد: I was sick yesterday.",
    fullSentenceEn: "I was sick yesterday.",
  },
  focusedHintFa:
    "نکتهٔ کلیدی: برای I/he/she/it -> was و برای my friends / we / you / they -> were؛ و برای سؤالی تنها خود Was/Were را اول جمله بگذارید.",
  consolidationItems: [
    {
      id: "g9-1-2-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "My friends ___ fine yesterday.",
      promptFa: "تثبیت ۱ (تطابق فاعل جمع در گذشته): جای‌خالی جملهٔ زیر را با شکل درست گذشتهٔ to be پر کنید:",
      cueHighlight: "فاعل my friends جمع (معادل they) و زمان جمله دیروز (yesterday) است",
      acceptedAnswers: ["were"],
      itemErrorRules: [
        { errorCode: "g9-1-2-plural-singular-be-mismatch", exactWrong: ["was"], pattern: /^was$/i },
        { errorCode: "g9-1-2-mixing-present-and-past-be", exactWrong: ["are"], pattern: /^are$/i },
      ],
      correctReasonFa: "برای فاعل جمع (my friends) در زمان گذشته ساده از were استفاده می‌کنیم.",
      fullSentenceEn: "My friends were fine yesterday.",
    },
    {
      id: "g9-1-2-sc1-c2",
      difficulty: "hard",
      format: "word-order",
      origin: "supplementary",
      caseSensitive: true,
      promptEn: "Order the blocks to form a past Yes/No question without did:",
      promptFa: "تثبیت ۲ (سؤالی بدون did در بافت تازه): واژه‌ها را مرتب کنید تا پرسش «آیا او هفتهٔ گذشته در شیراز بود؟» ساخته شود:",
      cueHighlight: "برای سؤالی کردن She was in Shiraz last week جای خود فعل Was و فاعل را عوض کنید",
      wordBank: ["in Shiraz", "she", "last week", "Was", "?"],
      acceptedAnswers: [
        "Was she in Shiraz last week?",
        "Was she in Shiraz last week ?",
        "Was she in Shiraz last week",
      ],
      correctReasonFa: "فعل Was بدون نیاز به did به اول جمله می‌آید: Was she in Shiraz last week?",
      fullSentenceEn: "Was she in Shiraz last week?",
    },
  ],
};
