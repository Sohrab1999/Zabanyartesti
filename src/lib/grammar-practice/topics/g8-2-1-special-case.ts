/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g8-2-1] (صفحهٔ ۲۴ کتاب):
 * تقابل فاعل مفرد بی‌-s (Ali + takes / A bird + flies) در برابر فاعل جمع -s دار (Birds + fly / Babies + cry) + جایگاه قید usually پیش از فعل اصلی.
 */

import type { SpecialCaseModule } from "../types";

export const G8_2_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g8-2-1-sc-singular-verb-s-vs-plural-subject-s",
  titleFa: "مورد ویژه: تقابل فاعل مفرد و جمع در گرفتن -s (Ali takes در برابر Birds fly) و جایگاه usually",
  sourceRefFa: "کتاب پایه هشتم (Prospect 2 — درس ۲، صفحهٔ ۲۴: مثال‌های حال ساده و قید تکرار)",
  generalRuleFa:
    "در زمان حال ساده، اگر فاعل مفرد و سوم شخص باشد (Ali / A bird) فعل پسوند سوم شخص می‌گیرد (takes / flies)؛ اما با I/you/we/they و اسم‌های جمع (Birds / Babies) فعل بدون -s و به صورت ساده می‌آید.",
  specialConditionFa:
    "شرط ویژهٔ منبع: (۱) در اسم‌های باقاعده، یا اسم فاعل نشانهٔ جمع -s دارد (Birds fly / Babies cry) یا فعل نشانهٔ سوم شخص مفرد (Ali takes / A bird flies) — هر دو با هم -s نمی‌گیرند؛ (۲) قید usually دقیقاً پیش از فعل اصلی قرار می‌گیرد (I usually read)، نه پس از آن.",
  generalLabelFa: "فاعل مفرد سوم شخص (فعل + -s/-es/-ies):",
  specialLabelFa: "فاعل جمع / اول‌شخص (فعل ساده) و جایگاه قید usually:",
  comparisons: [
    {
      generalEn: "Ali takes a shower every day.",
      specialEn: "Birds fly. / Babies cry.",
      noteFa: "در صفحهٔ ۲۴ کتاب: Ali مفرد است پس فعل takes می‌گیرد؛ اما Birds و Babies جمع هستند (معادل they) پس فعل fly و cry بدون -s می‌آیند.",
      origin: "textbook",
    },
    {
      generalEn: "A bird flies in the sky.",
      specialEn: "I usually read the newspaper in the morning.",
      noteFa: "با A bird (مفرد) حرف y پس از صامت به ies تبدیل می‌شود (flies)؛ و قید usually پیش از فعل اصلی (read) می‌آید.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g8-2-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the correct pair: A bird ___ in the sky. / Birds ___ in the sky.",
    promptFa: "کدام جفت فعل بر اساس مفرد و جمع بودن فاعل و قاعدهٔ تبدیل y به ies درست است؟",
    cueHighlight: "A bird = مفرد (he/she/it) ← flies | Birds = جمع (they) ← fly",
    options: [
      "flies / fly",
      "fly / flies",
      "flys / fly",
      "flies / flies",
    ],
    acceptedAnswers: ["flies / fly"],
    optionErrorMap: {
      1: "g8-2-1-missing-s-for-singular-name",
      2: "g8-2-1-usually-after-verb",
      3: "g8-2-1-adding-s-to-plural-subject-verb",
    },
    correctReasonFa: "فاعل A bird مفرد است (flies با تبدیل y به ies)، اما فاعل Birds جمع است (فعل سادهٔ fly).",
    fullSentenceEn: "A bird flies in the sky. Birds fly in the sky.",
  },
  focusedHintFa:
    "یادآوری: در اولی A bird مفرد است و فعل با تبدیل y به ies می‌شود flies؛ در دومی Birds جمع است (معادل they)، پس فعل سادهٔ fly بدون -s می‌آید.",
  consolidationItems: [
    {
      id: "g8-2-1-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "textbook",
      promptEn: "Birds ___ (fly) across the sky every morning.",
      promptFa: "صورت درست فعل fly را برای فاعل جمع Birds در جای‌خالی بنویسید:",
      cueHighlight: "نکتهٔ ترازو: فاعل Birds جمع است (خودش -s دارد)، پس فعل ساده می‌ماند",
      acceptedAnswers: ["fly"],
      itemErrorRules: [
        { errorCode: "g8-2-1-adding-s-to-plural-subject-verb", exactWrong: ["flies"], pattern: /^flies$/i },
        { errorCode: "g8-2-1-usually-after-verb", exactWrong: ["flys"], pattern: /^flys$/i },
        { errorCode: "g8-2-1-present-continuous-for-habit", pattern: /\bflying\b/i },
      ],
      correctReasonFa: "چون فاعل Birds اسم جمع است، فعل به صورت ساده می‌آید: Birds fly.",
      fullSentenceEn: "Birds fly across the sky every morning.",
    },
    {
      id: "g8-2-1-sc1-c2",
      difficulty: "hard",
      format: "word-order",
      origin: "supplementary",
      caseSensitive: true,
      promptEn: "Order the blocks to place 'usually' before the main verb:",
      promptFa: "واژه‌های زیر را مرتب کنید تا جملهٔ درست با جایگاه استاندارد usually ساخته شود:",
      cueHighlight: "ترتیب درست: فاعل + usually + فعل + مفعول + قید زمان + .",
      wordBank: ["in the morning", "usually", "I", "drink", "tea", "."],
      acceptedAnswers: [
        "I usually drink tea in the morning.",
        "I usually drink tea in the morning .",
        "I usually drink tea in the morning",
      ],
      itemErrorRules: [
        { errorCode: "g8-2-1-usually-after-verb", pattern: /^I\s+drink\s+usually\b/i },
      ],
      correctReasonFa: "قید تکرار usually دقیقاً پیش از فعل اصلی (drink) قرار می‌گیرد: I usually drink tea in the morning.",
      fullSentenceEn: "I usually drink tea in the morning.",
    },
  ],
};
