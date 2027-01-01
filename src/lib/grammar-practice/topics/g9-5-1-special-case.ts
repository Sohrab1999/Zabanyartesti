/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g9-5-1] (صفحات ۸۳ و ۸۴ کتاب پایه نهم):
 * دوگانهٔ did/didn't + V1 در برابر خودکفایی was/were + کاربرد always و for seven years در گذشته ساده.
 */

import type { SpecialCaseModule } from "../types";

export const G9_5_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g9-5-1-sc-did-vs-was-and-past-habits",
  titleFa: "مورد ویژه: تقابل Did + V1 با Was/Were و عادت یا مدت پایان‌یافته در گذشته",
  sourceRefFa: "کتاب پایه نهم (Prospect 3 — درس ۵، صفحات ۸۳ و ۸۴: کاربردها و نکتهٔ پایانی فعل be)",
  generalRuleFa:
    "در قاعدهٔ عمومی، منفی و سؤالی گذشته ساده با did / didn't + V1 ساخته می‌شود و قید always معمولاً یادآور زمان حال ساده است.",
  specialConditionFa:
    "شرط ویژهٔ کتاب: (۱) برای فعل be هرگز did نمی‌آوریم و خود was / were منفی و سؤالی می‌شود؛ (۲) قید always و عبارت for + مدت در بافت گذشته ساده (My father always listened... / Mina lived in Japan for seven years.) عادت یا دورهٔ پایان‌یافته در گذشته را بیان می‌کنند.",
  generalLabelFa: "ساختار با فعل اصلی کار (did / didn't + V1):",
  specialLabelFa: "فعل be بدون did + عادت/مدت تمام‌شده در گذشته:",
  comparisons: [
    {
      generalEn: "Did she meet Sarah three weeks ago?",
      specialEn: "Was she at home three weeks ago?",
      noteFa: "در اولی فعل کار (meet) داریم → Did؛ در دومی فقط مکان (at home) هست → Was.",
      origin: "textbook",
    },
    {
      generalEn: "He did not speak loudly.",
      specialEn: "He was not loud.",
      noteFa: "با فعل کار از did not + V1 استفاده می‌شود؛ با صفت (loud) از was not.",
      origin: "supplementary",
    },
    {
      generalEn: "My father always listens to music.",
      specialEn: "My father always listened to classical music.",
      noteFa: "با فعل گذشته (listened)، قید always بیانگر عادت تمام‌شده در گذشته است.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g9-5-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the correct pair: \"___ Mina live in Japan?\" / \"___ Mina in Japan?\"",
    promptFa: "برای تکمیل هم‌زمان این دو سؤال، کدام جفت واژه درست است؟",
    cueHighlight: "در اولی فعل اصلی live داریم؛ در دومی فقط مکان in Japan داریم",
    options: [
      "Did / Was",
      "Was / Did",
      "Did / Did",
      "Were / Was",
    ],
    acceptedAnswers: ["Did / Was"],
    optionErrorMap: {
      1: "g9-5-1-using-was-were-with-base-verb",
      2: "g9-5-1-using-did-with-was-were-or-adj",
      3: "g9-5-1-using-was-were-with-base-verb",
    },
    correctReasonFa: "در اولی چون فعل کار live آمده Did می‌آوریم؛ در دومی چون فقط مکان in Japan داریم Was می‌آوریم.",
    fullSentenceEn: "Did Mina live in Japan? Was Mina in Japan?",
  },
  focusedHintFa:
    "نکتهٔ کلیدی: فعل کار (live, meet, speak) → Did + V1 | صفت یا مکان (in Japan, loud, at home) → Was / Were.",
  consolidationItems: [
    {
      id: "g9-5-1-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Make it negative: \"He spoke loudly.\" -> He ___ loudly.",
      promptFa: "تثبیت ۱: جملهٔ دارای فعل کار را منفی کنید (دو واژه بنویسید):",
      cueHighlight: "پس از didn't فعل اصلی به شکل ساده (speak) برمی‌گردد",
      acceptedAnswers: ["didn't speak", "did not speak"],
      itemErrorRules: [
        { errorCode: "g9-5-1-v2-after-did", exactWrong: ["didn't spoke", "did not spoke"], pattern: /did(?:n't|\s+not)\s+spoke/i },
        { errorCode: "g9-5-1-using-was-were-with-base-verb", exactWrong: ["wasn't speak", "was not speak"], pattern: /was(?:n't|\s+not)\s+speak/i },
      ],
      correctReasonFa: "با ورود didn't، فعل spoke به شکل سادهٔ speak برمی‌گردد: He didn't speak loudly.",
      fullSentenceEn: "He didn't speak loudly.",
    },
    {
      id: "g9-5-1-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Make it negative: \"He was loud.\" -> He ___ loud.",
      promptFa: "تثبیت ۲: جملهٔ دارای صفت (بدون فعل کار) را منفی کنید:",
      cueHighlight: "فعل be مستقل است و بدون did منفی می‌شود",
      acceptedAnswers: ["wasn't", "was not"],
      itemErrorRules: [
        { errorCode: "g9-5-1-using-did-with-was-were-or-adj", exactWrong: ["didn't", "didn't was", "did not was"], pattern: /did(?:n't|\s+not)(?:\s+was)?/i },
      ],
      correctReasonFa: "در کنار صفت loud از شکل منفی مستقل be استفاده می‌کنیم: He wasn't loud.",
      fullSentenceEn: "He wasn't loud.",
    },
  ],
};
