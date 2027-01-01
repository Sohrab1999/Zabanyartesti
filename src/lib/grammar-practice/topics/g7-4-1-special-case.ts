/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g7-4-1]` (نکتهٔ صفحه ۷۳ جزوه، خط ۴۹۴):
 * انتخاب a/an بر اساس حرف اولِ صفتِ بلافاصله بعد از جای‌خالی، نه اسم آخر عبارت.
 */

import type { SpecialCaseModule } from "../types";

export const G7_4_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-4-1-sc-adj-before-noun-article",
  titleFa: "مورد ویژه: انتخاب a/an بر اساس صفتِ پیش از اسم (an English teacher در برابر a teacher)",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — درس ۴، صفحه ۷۳: An English teacher در برابر a teacher)",
  generalRuleFa:
    "در حالت ساده، حرف تعریف a یا an بر اساس حرف اولِ خود اسم انتخاب می‌شود: اگر اسم با حرف صدادار (a, e, i, o, u) شروع شود an می‌آید (an apple) و در غیر این صورت a می‌آید (a teacher).",
  specialConditionFa:
    "اما وقتی صفتی میان a/an و اسم قرار می‌گیرد، ملاک انتخاب a یا an دیگر اسم آخر نیست؛ بلکه باید فقط به حرف اولِ صفتِ بلافاصله بعد از جای‌خالی نگاه کنیم (an English teacher، a red apple).",
  generalLabelFa: "بدون صفت (ملاک = حرف اول اسم):",
  specialLabelFa: "با صفت (ملاک = حرف اول صفتِ بعد از جای‌خالی):",
  comparisons: [
    {
      generalEn: "a teacher",
      specialEn: "an English teacher",
      noteFa: "خود teacher با t (بی‌صدا) شروع می‌شود و a می‌گیرد، اما با آمدن صفت English (حرف صدادار E) حرف تعریف به an تغییر می‌کند.",
      origin: "textbook",
    },
    {
      generalEn: "an apple",
      specialEn: "a red apple",
      noteFa: "خود apple با a (صدادار) شروع می‌شود و an می‌گیرد، اما با آمدن صفت red (حرف بی‌صدا r) حرف تعریف به a تغییر می‌کند.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g7-4-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the correct article: ___ old book",
    promptFa: "حرف تعریف درست برای عبارت بالا (صفت old + اسم book) را انتخاب کنید:",
    cueHighlight: "کلمهٔ بلافاصله بعد از جای‌خالی old است که با حرف صدادار o شروع می‌شود ← an",
    options: ["an", "a", "two", "an old books"],
    acceptedAnswers: ["an"],
    optionErrorMap: {
      1: "g7-4-1-a-an-checks-noun-not-adj",
      2: "g7-4-1-a-an-before-plural",
      3: "g7-4-1-a-an-before-plural",
    },
    correctReasonFa: "با اینکه book با b شروع می‌شود، کلمهٔ بلافاصله بعد از جای‌خالی صفت old (شروع با o صدادار) است؛ پس an old book درست است.",
    fullSentenceEn: "an old book",
  },
  focusedHintFa:
    "به book در انتهای عبارت نگاه نکن! کلمهٔ بلافاصله بعد از جای‌خالی صفت old است که با حرف صدادار o شروع می‌شود؛ بنابراین باید an انتخاب کنی (an old book).",
  consolidationItems: [
    {
      id: "g7-4-1-sc1-c1",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "It is ___ green umbrella.",
      promptFa: "حرف تعریف درست (a یا an) را با توجه به صفت green بنویسید:",
      cueHighlight: "کلمهٔ بلافاصله بعد از جای‌خالی green است (حرف بی‌صدا g) ← a",
      acceptedAnswers: ["a"],
      itemErrorRules: [
        { errorCode: "g7-4-1-a-an-checks-noun-not-adj", exactWrong: ["an"], pattern: /^an$/i },
        { errorCode: "g7-4-1-a-an-before-plural", exactWrong: ["two", "some"], pattern: /^(?:two|some)$/i },
      ],
      correctReasonFa: "هرچند umbrella با u شروع می‌شود، صفت green (شروع با g بی‌صدا) دقیقاً بعد از جای‌خالی آمده است؛ پس a green umbrella درست است.",
      fullSentenceEn: "It is a green umbrella.",
    },
    {
      id: "g7-4-1-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "It is ___ umbrella.",
      promptFa: "حالا بدون صفت green، حرف تعریف درست (a یا an) را پیش از umbrella بنویسید:",
      cueHighlight: "کلمهٔ بلافاصله بعد از جای‌خالی umbrella است (حرف صدادار u) ← an",
      acceptedAnswers: ["an"],
      itemErrorRules: [
        { errorCode: "g7-4-1-a-an-checks-noun-not-adj", exactWrong: ["a"], pattern: /^a$/i },
        { errorCode: "g7-4-1-a-an-before-plural", exactWrong: ["two", "some"], pattern: /^(?:two|some)$/i },
      ],
      correctReasonFa: "چون صفتی در کار نیست و umbrella مستقیم بعد از جای‌خالی آمده و با u صدادار شروع می‌شود، an umbrella درست است.",
      fullSentenceEn: "It is an umbrella.",
    },
  ],
};
