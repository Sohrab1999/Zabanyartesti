/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۲ برای مبحث [g12-1-2] (`grade-12:g12-1-2`):
 * جملات امری مثبت/منفی، تقابل `Let's` و `Let us`، تمایز `have/has/had` کمکی از اصلی/`have to`
 * و جملات مرکب عادی (بند پایه) در برابر `I / we + افعال ذهنی` (بند دوم) — نکات ۱۲ تا ۱۹ منبع.
 */

import type { SpecialCaseModule } from "../module-types";

export const G12_1_2_SPECIAL_CASE_IMP_HAVE_MENTAL: SpecialCaseModule = {
  id: "g12-1-2-sc-imp-have-mental",
  titleFa: "مورد ویژه ۲: امری، Let's در برابر Let us، تمایز have کمکی/اصلی و I/we + افعال ذهنی",
  sourceRefFa: "کتاب جامع Vision Three — درس ۱، صفحات ۴۱ و ۴۲ (`grammar.ts` نکات ۱۲ تا ۱۹ تخصصی)",
  generalRuleFa:
    "در جملات مرکب عادی (نکتهٔ ۱۶) تگ روی «جملهٔ پایه (مستقل)» ساخته می‌شود نه بند پیروِ دارای حرف ربط؛ و هرگاه have/has/had پیش از شکل سوم فعل (P.P.) بیاید فعل کمکی است و در تگ تکرار می‌شود.",
  specialConditionFa:
    "چهار قاعدهٔ تخصصی و کنکوری منبع: (۱) امری مثبت ← won't/will/would/could you? و امری منفی (Don't...) ← will you?؛ (۲) پیشنهاد «Let's ...» ← «shall we?» در برابر درخواست اجازه «Let us ...» ← «will you?»؛ (۳) اگر بعد از have/has/had شکل سوم فعل (P.P.) نباشد (معنای داشتن/خوردن یا have to/has to/had to)، در معیار کنکور فعل اصلی است و تگ با don't/doesn't/didn't ساخته می‌شود؛ (۴) اگر جمله با «I / we + hear, think, believe, suppose, feel, know + that ...» شروع شود، تگ برای «جملهٔ دوم (بند عقیده)» نوشته می‌شود.",
  generalLabelFa: "بند پایه در جملهٔ مرکب عادی | have + P.P. (فعل کمکی)",
  specialLabelFa: "I/we + فعل ذهنی → بند دوم | have اصلی/have to → do/does/did | Let's ≠ Let us",
  comparisons: [
    {
      generalEn: "After studying English for two hours, Raman is going to watch his favorite cartoon, isn't he?",
      specialEn: "We think that it is not possible to learn a foreign language in one month, is it?",
      noteFa: "مثال‌های رسمی خطوط ۷۱۴ و ۷۵۹ منبع: در جملهٔ مرکب عادی تگ روی بند پایه است، اما با We think تگ روی بند دومِ عقیده ساخته می‌شود.",
      origin: "textbook",
    },
    {
      generalEn: "Up to now, he hasn't arrived at home on time, has he?",
      specialEn: "Your brother has an expensive Italian golden watch, doesn't he? / My sister has to wash the dishes, doesn't she?",
      noteFa: "مثال‌های رسمی خطوط ۷۲۹، ۷۴۱ و ۷۴۴ منبع: has + P.P. فعل کمکی است، اما has ملکی و has to در معیار کنکور با doesn't ساخته می‌شوند.",
      origin: "textbook",
    },
    {
      generalEn: "Open your books, won't you? (or: will / would / could you?)",
      specialEn: "Don't turn on the radio, will you? / Let's play football, shall we? / Let us study together, will you?",
      noteFa: "مثال‌های رسمی خطوط ۶۶۲، ۶۷۵، ۶۸۸ و ۷۰۱ منبع: تفاوت دقیق Let's (shall we) با Let us و Don't (will you).",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g12-1-2-sc2-diag",
    format: "mcq",
    difficulty: "hard",
    origin: "supplementary",
    promptFa: "تگ درست هر سه جمله را بر اساس نکات ۱۷، ۱۸ و ۱۹ منبع انتخاب کنید:",
    promptEn: "(a) I think that she is ready, ___? / (b) He has visited Shiraz, ___? / (c) He has a nice car, ___?",
    cueHighlight: "I think → بند دوم (she is ready) | has visited (+ P.P.) → hasn't he | has a car (اصلی) → doesn't he",
    options: [
      "isn't she / hasn't he / doesn't he",
      "don't I / hasn't he / doesn't he",
      "isn't she / doesn't he / hasn't he",
      "isn't she / hasn't he / hasn't he",
    ],
    acceptedAnswers: ["isn't she / hasn't he / doesn't he"],
    optionErrorMap: {
      2: "g12-1-2-have-main-vs-aux",
      3: "g12-1-2-have-main-vs-aux",
    },
    correctReasonFa:
      "پس از I think تگ روی بند دوم ساخته می‌شود (isn't she)؛ در has visited شکل سوم فعل آمده پس کمکی است (hasn't he)؛ اما در has a nice car فعل اصلی است و در معیار کنکور «doesn't he» صحیح است.",
    fullSentenceEn: "I think that she is ready, isn't she? / He has visited Shiraz, hasn't he? / He has a nice car, doesn't he?",
  },
  focusedHintFa:
    "سه چک تخصصی: (۱) I/we + think/believe/hear/suppose/feel/know مقدمه‌چینی است ← تگ روی جملهٔ دوم؛ (۲) بعد از have/has/had اگر P.P. بود ← haven't/hasn't/hadn't و اگر اسم یا to بود ← don't/doesn't/didn't؛ (۳) Let's ← shall we ولی Let us و Don't ← will you.",
  consolidationItems: [
    {
      id: "g12-1-2-sc2-c1",
      format: "fill-blank",
      difficulty: "medium",
      origin: "textbook",
      promptFa: "تثبیت ۱ (نکتهٔ ۱۴ — پیشنهاد جمعی با Let's):",
      promptEn: "Let's watch a new action movie, ___?",
      cueHighlight: "Let's (پیشنهاد با هم) ← همیشه «shall we?»",
      acceptedAnswers: ["shall we", "shall we?"],
      itemErrorRules: [
        { errorCode: "g12-1-2-lets-vs-let-us-swap", exactWrong: ["will you", "won't you", "don't we"], pattern: /^(?:will|won't|would|could)\s+you$/i },
        { errorCode: "g12-1-2-uncontracted-not", pattern: /\bnot\b/i },
      ],
      correctReasonFa:
        "مثال رسمی خط ۶۸۹ منبع: هر جمله‌ای که با Let's شروع شود پیشنهاد جمعی است و تگ ثابت آن «shall we?» می‌باشد.",
      fullSentenceEn: "Let's watch a new action movie, shall we?",
    },
    {
      id: "g12-1-2-sc2-c2",
      format: "fill-blank",
      difficulty: "medium",
      origin: "textbook",
      promptFa: "تثبیت ۲ (نکتهٔ ۱۵ — درخواست اجازه با Let us):",
      promptEn: "Let us study together, ___?",
      cueHighlight: "Let us (اجازه خواستن از مخاطب، بدون مخفف 's) ← همیشه «will you?»",
      acceptedAnswers: ["will you", "will you?"],
      itemErrorRules: [
        { errorCode: "g12-1-2-lets-vs-let-us-swap", exactWrong: ["shall we", "won't we", "don't you"], pattern: /^shall\s+we$/i },
        { errorCode: "g12-1-2-uncontracted-not", pattern: /\bnot\b/i },
      ],
      correctReasonFa:
        "مثال رسمی خط ۷۰۱ منبع: برخلاف Let's، ساختار Let us درخواست اجازه از مخاطب است و عبارت الحاق آن همیشه «will you?» است.",
      fullSentenceEn: "Let us study together, will you?",
    },
    {
      id: "g12-1-2-sc2-c3",
      format: "mcq",
      difficulty: "hard",
      origin: "textbook",
      promptFa: "تثبیت ۳ (تقابل نکتهٔ ۱۶ جملهٔ مرکب با نکتهٔ ۱۹ «We think that ...»):",
      promptEn: "After studying for two hours, Raman is going to watch cartoons, ___? / We think that it is not possible, ___?",
      cueHighlight: "جملهٔ اول مرکب عادی ← بند پایه (Raman is going to → isn't he) | جملهٔ دوم We think ← بند عقیده (it is not → is it)",
      options: [
        "isn't he / is it",
        "isn't he / don't we",
        "did he / is it",
        "is not he / is it",
      ],
      acceptedAnswers: ["isn't he / is it"],
      optionErrorMap: {
        3: "g12-1-2-uncontracted-not",
      },
      correctReasonFa:
        "مثال‌های رسمی خطوط ۷۱۴ و ۷۵۹ منبع: در جملهٔ مرکب اول بند پایه (Raman is going to...) ملاک است (isn't he)؛ اما در جملهٔ دوم چون با We think شروع شده، تگ روی بند دوم (it is not possible) یعنی «is it» ساخته می‌شود.",
      fullSentenceEn: "After studying for two hours, Raman is going to watch cartoons, isn't he? / We think that it is not possible, is it?",
    },
  ],
};
