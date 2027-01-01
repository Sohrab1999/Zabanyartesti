/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۱ برای مبحث [g12-1-2] (`grade-12:g12-1-2`):
 * استثناهای قطبیت و فاعل خاص: `I am → aren't I`، `there`، ضمایر اشاره، ۱۲ قید منفی‌ساز
 * و ضمایر نامشخص انسان (`→ they`) و غیرانسان (`→ it`) — نکات ۴، ۶، ۷، ۹، ۱۰ و ۱۱ منبع.
 */

import type { SpecialCaseModule } from "../module-types";

export const G12_1_2_SPECIAL_CASE_POLAR_INDEF: SpecialCaseModule = {
  id: "g12-1-2-sc-polar-indef",
  titleFa: "مورد ویژه ۱: استثنای I am → aren't I، جملات با there، ۱۲ قید منفی‌ساز و ضمایر نامشخص",
  sourceRefFa: "کتاب جامع Vision Three — درس ۱، صفحات ۳۹ تا ۴۱ (`grammar.ts` نکات ۴، ۶، ۷، ۹، ۱۰ و ۱۱)",
  generalRuleFa:
    "در حالت کلی، عبارت الحاق با معکوس کردن قطبیت جملهٔ اصلی، تکرار فعل کمکی (یا do/does/did) در شکل مخفف n't برای حالت منفی و نوشتن ضمیر فاعلیِ متناظر با فاعل ساخته می‌شود.",
  specialConditionFa:
    "چهار استثنای پرتکرار کنکور در قطبیت و فاعل: (۱) برای جملهٔ مثبت I am / I'm به‌جای amn't I از «aren't I?» استفاده می‌شود (ولی برای I am not همان «am I?»)؛ (۲) در جملات با there خودِ «there» در تگ می‌آید و ضمایر اشاره this/that ← it و these/those ← they می‌شوند؛ (۳) ۱۲ قید منفی‌ساز (few, little, rarely, barely, seldom, nor, none, no, neither, scarcely, never, hardly) جمله را منفی می‌کنند پس تگ حتماً «مثبت» است؛ (۴) ضمایر نامشخص انسان (everybody, someone, nobody, ...) در تگ ضمیر و فعل «جمع (they)» می‌گیرند (و با nobody/no one تگ مثبتِ جمع) در حالی که ضمایر غیرانسان (everything, nothing) با «it» می‌آیند.",
  generalLabelFa: "تگ پایه روی جملهٔ خبری عادی (قطبیت معکوس + ضمیر فاعلی مفرد/جمع)",
  specialLabelFa: "I am → aren't I | there | ۱۲ قید منفی‌ساز → تگ مثبت | everybody/nobody → they",
  comparisons: [
    {
      generalEn: "She is a student, isn't she? / I am not a good teacher, am I?",
      specialEn: "I am a good teacher, aren't I? / There isn't any water in the kettle, is there?",
      noteFa: "مثال‌های رسمی خطوط ۵۵۳، ۵۹۲ و ۵۹۴ منبع: I am مثبت ← aren't I (در برابر I am not ← am I) و جملات با there ← there.",
      origin: "textbook",
    },
    {
      generalEn: "Ali swims quickly in this part of the river, doesn't he?",
      specialEn: "Her older brother never eats breakfast, does he? / The old woman could hardly walk, could she?",
      noteFa: "مثال‌های رسمی خطوط ۶۲۳ و ۶۲۴ منبع (نکتهٔ ۹): حضور never و hardly جمله را منفی کرده و تگ حتماً مثبت است.",
      origin: "textbook",
    },
    {
      generalEn: "Everything is really neat, isn't it?",
      specialEn: "Everybody knows the answer, don't they? / Nobody called you last night, did they?",
      noteFa: "ترکیب مثال رسمی خط ۶۳۸ و مثال تکمیلی: ضمایر نامشخص انسان با ضمیر و فعل جمع they و با nobody به صورت مثبتِ جمع می‌آیند.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g12-1-2-sc1-diag",
    format: "mcq",
    difficulty: "hard",
    origin: "supplementary",
    promptFa: "تگ درست هر سه جملهٔ زیر را با دقت به استثناهای I am، Nobody و Everything انتخاب کنید:",
    promptEn: "(a) I'm late today, ___? / (b) Nobody knew the secret, ___? / (c) Everything is neat, ___?",
    cueHighlight: "I'm (مثبت) ← aren't I | Nobody (منفی + انسان) ← did they | Everything (غیرانسان) ← isn't it",
    options: [
      "aren't I / did they / isn't it",
      "amn't I / didn't he / isn't it",
      "aren't I / didn't they / isn't it",
      "aren't I / did he / aren't they",
    ],
    acceptedAnswers: ["aren't I / did they / isn't it"],
    optionErrorMap: {
      1: "g12-1-2-amnt-or-isnt-for-i-am",
      2: "g12-1-2-double-negative-with-semi-neg",
      3: "g12-1-2-singular-for-everybody",
    },
    correctReasonFa:
      "I'm مثبت استثنای «aren't I» دارد؛ Nobody هم منفی‌ساز است هم انسانِ نامشخص پس تگ مثبتِ جمع «did they» می‌گیرد؛ و Everything غیرانسان است پس «isn't it» درست است.",
    fullSentenceEn: "I'm late today, aren't I? / Nobody knew the secret, did they? / Everything is neat, isn't it?",
  },
  focusedHintFa:
    "سه چک طلایی: (۱) I am / I'm مثبت ← همیشه aren't I؛ (۲) never, hardly, seldom, rarely, few, little, nobody, nothing جمله را منفی می‌کنند ← تگ مثبت؛ (۳) everybody/someone/nobody ← ضمیر و فعل جمع «they».",
  consolidationItems: [
    {
      id: "g12-1-2-sc1-c1",
      format: "mcq",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۱ (نکتهٔ ۹ — قید منفی‌ساز few بدون a):",
      promptEn: "Few students passed the hard exam, ________?",
      cueHighlight: "few (بدون a) جزو ۱۲ قید منفی‌ساز نکتهٔ ۹ است ← تگ مثبت (did they)",
      options: ["did they", "didn't they", "did he", "do not they"],
      acceptedAnswers: ["did they"],
      optionErrorMap: {
        1: "g12-1-2-double-negative-with-semi-neg",
        2: "g12-1-2-singular-for-everybody",
        3: "g12-1-2-uncontracted-not",
      },
      correctReasonFa:
        "واژهٔ few (بدون a) معنای منفی («تقریباً هیچ‌کس») دارد و جزو ۱۲ قید منفی‌ساز منبع است؛ بنابراین با گذشته سادهٔ passed تگ مثبتِ «did they» صحیح است.",
      fullSentenceEn: "Few students passed the hard exam, did they?",
    },
    {
      id: "g12-1-2-sc1-c2",
      format: "fill-blank",
      difficulty: "medium",
      origin: "textbook",
      promptFa: "تثبیت ۲ (نکتهٔ ۷ — تقابل جملهٔ منفی I am not با جملهٔ مثبت I am):",
      promptEn: "I am not a good teacher, ___?",
      cueHighlight: "در جملهٔ منفی I am not استثنای aren't وجود ندارد ← طبق قاعدهٔ عادی am I",
      acceptedAnswers: ["am I", "am I?"],
      itemErrorRules: [
        { errorCode: "g12-1-2-amnt-or-isnt-for-i-am", exactWrong: ["aren't I", "amn't I", "isn't I"], pattern: /^(?:aren't|amn't|isn't)\s+i$/i },
        { errorCode: "g12-1-2-uncontracted-not", exactWrong: ["am not I", "are not I"], pattern: /\b(?:am|are)\s+not\s+i\b/i },
      ],
      correctReasonFa:
        "مثال رسمی خط ۵۹۴ منبع: استثنای aren't I فقط برای جملهٔ مثبت I am است؛ برای جملهٔ منفی I am not طبق قاعدهٔ عادی «am I?» به کار می‌رود.",
      fullSentenceEn: "I am not a good teacher, am I?",
    },
    {
      id: "g12-1-2-sc1-c3",
      format: "mcq",
      difficulty: "hard",
      origin: "textbook",
      promptFa: "تثبیت ۳ (ترکیب نکتهٔ ۴ جملات با there + نکتهٔ ۱۰ ضمیر نامشخص انسان somebody):",
      promptEn: "There was a clock in our class, ___? / Somebody stole my book yesterday, ___?",
      cueHighlight: "There was ← wasn't there | Somebody (انسانِ نامشخص، گذشته) ← didn't they",
      options: [
        "wasn't there / didn't they",
        "wasn't it / didn't he",
        "wasn't there / didn't he",
        "was not there / didn't they",
      ],
      acceptedAnswers: ["wasn't there / didn't they"],
      optionErrorMap: {
        1: "g12-1-2-singular-for-everybody",
        2: "g12-1-2-singular-for-everybody",
        3: "g12-1-2-uncontracted-not",
      },
      correctReasonFa:
        "مثال‌های رسمی خطوط ۵۵۴ و ۶۳۷ منبع: در جملات با there خودِ there در تگ تکرار می‌شود (wasn't there) و ضمیر نامشخص انسان somebody با ضمیر جمع they می‌آید (didn't they).",
      fullSentenceEn: "There was a clock in our class, wasn't there? / Somebody stole my book yesterday, didn't they?",
    },
  ],
};
