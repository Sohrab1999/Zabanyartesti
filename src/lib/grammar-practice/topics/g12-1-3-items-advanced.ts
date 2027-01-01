/**
 * ۵ تمرین اصلی پیشرفته (`q6..q10`) برای مبحث [g12-1-3] (`grade-12:g12-1-3`):
 * حرف اضافهٔ ثابت (با ۲ تلهٔ هم‌کد برای بازآموزی)، تفکیک خطای زمان فعل (`made` در برابر `make`)،
 * پذیرش دوصورتی `running/runny nose`، ویرایش خطای هم‌آیندی (`error-spotting`) و مرتب‌سازی+استدلال.
 */

import type { PracticeItem } from "../types";

export const G12_1_3_ADVANCED_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-1-3-q6",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Our country is rich ________ natural resources, and schools put emphasis ________ teamwork.",
    promptFa: "حرف‌های اضافهٔ ثابت درست برای «غنی بودن از» و «تأکید کردن بر» را انتخاب کنید:",
    cueHighlight: "ردیف‌های ۸۰۵ و ۸۷۹ منبع: be rich in sth | put emphasis on sth",
    options: ["in / on", "of / in", "of / on", "from / at"],
    acceptedAnswers: ["in / on"],
    optionErrorMap: {
      1: "g12-1-3-wrong-preposition",
      2: "g12-1-3-wrong-preposition",
      3: "g12-1-3-wrong-preposition",
    },
    correctReasonFa: "حرف اضافهٔ ثابت در جدول کتاب «be rich in» (نه of) و «put emphasis on» (نه in/at) است.",
    fullSentenceEn: "Our country is rich in natural resources, and schools put emphasis on teamwork.",
  },
  {
    id: "g12-1-3-q7",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Yesterday, Reza ___ a serious mistake during the chemistry experiment.",
    promptFa: "شکل درست و هماهنگ با زمانِ فعلِ هم‌آیند با «mistake» را بنویسید (به قید Yesterday دقت کنید):",
    cueHighlight: "هم‌آیندی make a mistake + نشانهٔ گذشتهٔ Yesterday ← شکل گذشته: made",
    acceptedAnswers: ["made"],
    itemErrorRules: [
      { errorCode: "g12-1-3-verb-tense-form", exactWrong: ["make", "makes", "making"], pattern: /^mak(?:e|es|ing)$/i },
      { errorCode: "g12-1-3-make-do-swap", exactWrong: ["did", "do", "does"], pattern: /^(?:did|do|does)$/i },
      { errorCode: "g12-1-3-literal-persian-verb", exactWrong: ["took", "take", "got", "gave"], pattern: /^(?:took|take|got|gave)$/i },
    ],
    correctReasonFa: "هم‌آیندی درست «make a mistake» است و به‌خاطر قید گذشتهٔ Yesterday شکل گذشتهٔ «made» لازم است (در برابر did که خطای make/do است).",
    fullSentenceEn: "Yesterday, Reza made a serious mistake during the chemistry experiment.",
  },
  {
    id: "g12-1-3-q8",
    difficulty: "hard",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "When you catch a cold, you often have a sore throat and a ___ nose.",
    promptFa: "صفت هم‌آیند با «nose» (آبریزش بینی — ردیف ۸۷۵ جدول کتاب؛ هر دو صورت چاپی و استاندارد پذیرفته است):",
    cueHighlight: "هم صورت چاپی کتاب (running) و هم صورت استاندارد انگلیسی (runny) کاملاً درست هستند",
    acceptedAnswers: ["running", "runny"],
    itemErrorRules: [
      { errorCode: "g12-1-3-intensifier-swap", exactWrong: ["heavy", "strong", "fast", "quick"], pattern: /^(?:heavy|strong|fast|quick)$/i },
      { errorCode: "g12-1-3-literal-persian-verb", exactWrong: ["water", "wet", "flow", "flowing"], pattern: /^(?:water|wet|flow|flowing)$/i },
    ],
    correctReasonFa: "در جدول کتاب (خط ۸۷۵) «running nose» چاپ شده و در انگلیسی معیار «runny nose» رایج‌تر است؛ هر دو صورت پذیرفته می‌شوند.",
    fullSentenceEn: "When you catch a cold, you often have a sore throat and a running / runny nose.",
  },
  {
    id: "g12-1-3-q9",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the sentence in which ALL collocations are natural and accurate:",
    promptFa: "کدام جمله از نظر «کلمات هم‌آیندی» کاملاً درست و طبیعی است؟ (تشخیص خطای هم‌آیندی):",
    cueHighlight: "فقط یک گزینه فاقد ترجمهٔ تحت‌اللفظی، خلط صفت و حرف اضافهٔ غلط است",
    options: [
      "We boarded the plane on time and later had a quick meal.",
      "We rode the plane on time and cooked a cake at home.",
      "We drove slowly in strong rain and bought some quick food.",
      "She learned the poem with heart and has access of the library.",
    ],
    acceptedAnswers: ["We boarded the plane on time and later had a quick meal."],
    optionErrorMap: {
      1: "g12-1-3-literal-persian-verb",
      2: "g12-1-3-intensifier-swap",
      3: "g12-1-3-wrong-preposition",
    },
    correctReasonFa: "تنها گزینهٔ اول هم‌آیندی‌های صحیح «board the plane» و «quick meal» را دارد؛ گزینه‌های دیگر دچار ride a plane / cook a cake، strong rain / quick food و with heart / access of هستند.",
    fullSentenceEn: "We boarded the plane on time and later had a quick meal.",
  },
  {
    id: "g12-1-3-q10",
    difficulty: "hard",
    format: "word-order",
    origin: "supplementary",
    promptEn: "Arrange the blocks to build a sentence with two textbook collocations (by heart + find a solution):",
    promptFa: "تکه‌ها را مرتب کنید تا جملهٔ دارای دو هم‌آیندی «by heart» و «find a solution» ساخته شود:",
    cueHighlight: "He learned + the whole poem + by heart + and found + a solution quickly.",
    wordBank: ["and found", "by heart", "He learned", "a solution quickly.", "the whole poem"],
    acceptedAnswers: [
      "He learned the whole poem by heart and found a solution quickly.",
      "He learned the whole poem by heart and found a solution quickly",
    ],
    itemErrorRules: [
      { errorCode: "g12-1-3-wrong-preposition", pattern: /\b(?:with|from)\s+heart\b/i },
    ],
    reasoningQuestionFa: "چگونه جفتِ درست هم‌آیندی را انتخاب کردی و میزان اطمینانت چقدر است؟",
    reasoningChoicesFa: [
      "حفظ هم‌آیندی جدول کتاب (find a solution) و تشخیص حرف اضافهٔ ثابت (by heart)",
      "حذف ترجمهٔ کلمه‌به‌کلمه از فارسی و انتخاب ترکیب طبیعی انگلیسی",
      "حدسی انتخاب کردم و از میزان اطمینانم مطمئن نیستم",
    ],
    correctReasonFa: "هر دو هم‌آیندی «by heart» (خط ۸۱۲) و «find a solution» (خط ۸۷۱) در جایگاه طبیعی خود قرار گرفته‌اند.",
    fullSentenceEn: "He learned the whole poem by heart and found a solution quickly.",
  },
];
