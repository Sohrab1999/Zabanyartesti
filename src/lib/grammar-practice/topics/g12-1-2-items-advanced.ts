/**
 * ۵ تمرین اصلی پیشرفته و کنکوری (`q6` تا `q10`) برای مبحث [g12-1-2] (`grade-12:g12-1-2`):
 * پوشش `have to` (نکتهٔ ۱۸)، پذیرش ۴ معادل امری مثبت (نکتهٔ ۱۲)، ترکیب `Nobody` و `Let's`،
 * تست رسمی امتحان نهایی خرداد ۱۴۰۱ (`questions-comprehensive.ts` خط ۲۸ با توضیح دقیق نکتهٔ ۱۹) و مرتب‌سازی+استدلال.
 */

import type { PracticeItem } from "../types";

export const G12_1_2_ADVANCED_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-1-2-q6",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "My sister has to wash all the dirty dishes tonight, ________?",
    promptFa: "مثال رسمی نکتهٔ ۱۸ (`grammar.ts` خط ۷۴۴ — تمایز have to از فعل کمکی حال کامل):",
    cueHighlight: "بعد از has واژهٔ to آمده نه P.P. ← در معیار کنکور فعل اصلی حال ساده است (doesn't she)",
    options: ["doesn't she", "hasn't she", "does not she", "has she"],
    acceptedAnswers: ["doesn't she"],
    optionErrorMap: {
      1: "g12-1-2-have-main-vs-aux",
      2: "g12-1-2-uncontracted-not",
      3: "g12-1-2-have-main-vs-aux",
    },
    correctReasonFa: "مطابق نکتهٔ ۱۸، ساختار «has to + V1» به معنای مجبور بودن فعل اصلی زمان حال ساده محسوب می‌شود و تگ معیار کنکوری آن «doesn't she» است.",
    fullSentenceEn: "My sister has to wash all the dirty dishes tonight, doesn't she?",
  },
  {
    id: "g12-1-2-q7",
    difficulty: "hard",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "Open your books, ___?",
    promptFa: "مثال رسمی نکتهٔ ۱۲ (`grammar.ts` خطوط ۶۶۲–۶۶۳ — امری مثبت با پذیرش هر ۴ معادل کتاب):",
    cueHighlight: "در امری مثبت هر چهار فرم won't you / will you / would you / could you برابر و صحیح‌اند",
    acceptedAnswers: [
      "won't you", "won't you?",
      "will you", "will you?",
      "would you", "would you?",
      "could you", "could you?",
    ],
    itemErrorRules: [
      { errorCode: "g12-1-2-uncontracted-not", exactWrong: ["will not you", "would not you"], pattern: /\b(?:will|would|could)\s+not\s+you\b/i },
      { errorCode: "g12-1-2-lets-vs-let-us-swap", exactWrong: ["shall we"], pattern: /^shall\s+we$/i },
    ],
    transferItemId: "g12-1-2-tr-1",
    correctReasonFa: "طبق نکتهٔ ۱۲، برای جملهٔ امری مثبت علاوه بر «won't you?» سه معادل «will you?»، «would you?» و «could you?» نیز کاملاً برابر و درست هستند.",
    fullSentenceEn: "Open your books, won't you?",
  },
  {
    id: "g12-1-2-q8",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Nobody called you last night, ___? / Let's play football in the yard, ___?",
    promptFa: "تست ترکیبی سبک کنکور (نکات ۹+۱۰ منفی‌ساز و انسانِ جمع + نکتهٔ ۱۴ پیشنهاد Let's):",
    cueHighlight: "Nobody (منفی + جمع they، گذشته) ← did they | Let's ← shall we",
    options: [
      "did they / shall we",
      "didn't they / shall we",
      "didn't he / shall we",
      "did they / will you",
    ],
    acceptedAnswers: ["did they / shall we"],
    optionErrorMap: {
      1: "g12-1-2-double-negative-with-semi-neg",
      2: "g12-1-2-singular-for-everybody",
      3: "g12-1-2-lets-vs-let-us-swap",
    },
    transferItemId: "g12-1-2-tr-2",
    correctReasonFa: "Nobody هم جمله را منفی می‌کند و هم ضمیر نامشخص انسان است پس تگ آن مثبتِ جمع «did they» می‌شود؛ و برای پیشنهاد جمعی Let's همیشه «shall we» به کار می‌رود.",
    fullSentenceEn: "Nobody called you last night, did they? / Let's play football in the yard, shall we?",
  },
  {
    id: "g12-1-2-q9",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "A: Hamid has not come to school. I've heard he is not well, ________? B: Oh, yes. He has got a flu.",
    promptFa: "تست رسمی امتحان نهایی خرداد ۱۴۰۱ (`questions-comprehensive.ts` خط ۲۸ — نکتهٔ ۱۹ «I've heard + بند دوم»):",
    cueHighlight: "جملهٔ دوم با I've heard (I + فعل ذهنی hear) شروع شده ← تگ روی بند عقیده (he is not well → is he)",
    options: ["has he", "have I", "hasn't Hamid", "is he"],
    acceptedAnswers: ["is he"],
    correctReasonFa: "بر اساس نکتهٔ ۱۹ کتاب، وقتی جمله با I/we + فعل ذهنی (I've heard) شروع شود، تگ برای جملهٔ دومِ حاوی خبر یا عقیده («he is not well») ساخته می‌شود ← «is he».",
    fullSentenceEn: "A: Hamid has not come to school. I've heard he is not well, is he? B: Oh, yes. He has got a flu.",
  },
  {
    id: "g12-1-2-q10",
    difficulty: "hard",
    format: "word-order",
    origin: "textbook",
    promptEn: "واژه‌ها را مرتب کنید تا مثال رسمی نکتهٔ ۹ منبع (`grammar.ts` خط ۶۲۴ — قید منفی‌ساز hardly) ساخته شود:",
    promptFa: "به جایگاه کاما، قید منفی‌ساز «hardly» و قطبیت مثبتِ عبارت الحاق در پایان جمله دقت کنید:",
    cueHighlight: "The old woman + could hardly walk + at the park, + could + she?",
    wordBank: ["could", "at the park,", "The old woman", "she?", "could hardly walk"],
    acceptedAnswers: [
      "The old woman could hardly walk at the park, could she?",
      "The old woman could hardly walk at the park, could she",
    ],
    itemErrorRules: [
      { errorCode: "g12-1-2-double-negative-with-semi-neg", pattern: /couldn't\s+she/i },
    ],
    reasoningQuestionFa: "مهم‌ترین عاملی که تگ این جمله را تعیین کرد چه بود؟",
    reasoningChoicesFa: [
      "وجود قید منفی‌ساز hardly (نکتهٔ ۹) که جمله را منفی کرد و تگ مثبتِ «could she?» ساخت",
      "تکرار خودکار فعل کمکی could بدون توجه به منفی بودن قید hardly",
      "حدسی انتخاب کردم و از میزان اطمینانم مطمئن نیستم",
    ],
    correctReasonFa: "مثال رسمی خط ۶۲۴ منبع: The old woman could hardly walk at the park, could she? (قید hardly جمله را منفی کرده و تگ مثبتِ could she ساخته می‌شود).",
    fullSentenceEn: "The old woman could hardly walk at the park, could she?",
  },
];
