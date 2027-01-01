/**
 * رده‌بندی ۴ کد خطای اختصاصی، نردبان راهنمایی ۳پله‌ای، نمودار تصمیم‌گیری ۳شاخه‌ای
 * و جدول مقایسه‌ای سه‌سطری بازآموزی برای مبحث [l4-g1] (`vision-one:l4-g1`).
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const V1_L4_G1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "l4g1-to-or-inflection-after-modal",
    titleFa: "آوردن to، پسوند صرفی یا am/is/are پس از فعل ناقص",
    signalFa: "آوردن to، پسوند -s/-ed/-ing یا صورت صرف‌شدهٔ am/is/are پس از افعال ناقص (must to go / can speaks / may is)",
    pattern: /\b(?:can|could|may|might|should|must|can't|cannot|mustn't)\s+(?:to\s+[a-z]+|am|is|are|was|were)\b/i,
    hints: {
      hint1Fa: "به شکل فعلِ بلافاصله پس از فعل ناقص نگاه کنید: آیا پس از افعال ناقص می‌توان to، پسوند صرفی یا is/are آورد؟",
      hint2Fa: "هرگونه to، -s و -ing را حذف کنید و اگر فعل جمله «بودن» است، به‌جای am/is/are فقط شکل سادهٔ «be» را بگذارید.",
      finalAnswerFa: "الگوی ثابت منبع: modal + V1 / be ← مثلاً must go، can speak، may be sick و can't be hungry.",
      ruleSummaryFa: "پس از تمام افعال ناقص فقط شکل سادهٔ فعل (و برای بودن فقط be) می‌آید.",
    },
  },
  {
    code: "l4g1-have-to-auxiliary-error",
    titleFa: "منفی یا سؤالی کردن نادرست have to / has to / had to",
    signalFa: "منفی/سؤالی کردن have to بدون do/does/did یا برنگرداندن has/had به have to پس از doesn't/didn't/Did",
    pattern: /\b(?:hasn't|haven't|hadn't)\s+to\b|\b(?:doesn't|didn't|does not|did not|don't|do not)\s+(?:has|had)\s+to\b/i,
    hints: {
      hint1Fa: "آیا have to مانند must مستقیماً با not منفی می‌شود، یا مانند افعال حال و گذشتهٔ ساده به do/does/did نیاز دارد؟",
      hint2Fa: "برای منفی/سؤالی در حال ساده از do/does و در گذشته از did استفاده کنید، و پس از آن‌ها همیشه شکل سادهٔ «have to» (نه has to / had to) بنویسید.",
      finalAnswerFa: "ساختار دقیق منبع (خط ۳۳۸): doesn't have to / didn't have to / Did he have to ...? (هرگز hasn't to، doesn't has to یا didn't had to نیست).",
      ruleSummaryFa: "have to با do/does/did منفی و سؤالی می‌شود و پس از آن‌ها همیشه have to ساده می‌آید.",
    },
  },
  {
    code: "l4g1-function-mismatch",
    titleFa: "ناهمخوانی کارکرد معنایی یا زمانی فعل ناقص با بافت جمله",
    signalFa: "خلط توانایی گذشته (could)، احتمال نامطمئن (may/might)، توصیه (should)، قانون (must) و نبود اجبار (doesn't have to)",
    hints: {
      hint1Fa: "به کلیدواژه‌های بافت جمله دقت کنید: آیا جمله دربارهٔ «توانایی گذشته»، «تردید»، «توصیه»، «قانون/ممنوعیت» یا «بی‌نیازی» است؟",
      hint2Fa: "از جدول ۴ خانوادهٔ منبع انتخاب کنید: when I was a child ← could · I don't know / not sure ← may/might · توصیه ← should · قانون ← must/mustn't · نبود اجبار ← doesn't have to.",
      finalAnswerFa: "هر فعل ناقص کارکرد مشخصی دارد: could (گذشتهٔ توانایی)، may (احتمال/اجازه)، should (توصیه)، must/mustn't (قانون/ممنوعیت) و don't/doesn't have to (عدم اجبار).",
      ruleSummaryFa: "ابتدا کلید معنایی و زمانی جمله را پیدا کن و سپس فعل ناقص متناسب را از جدول ۴ خانواده برگزین.",
    },
  },
  {
    code: "l4g1-mustnt-instead-of-cant-deduction",
    titleFa: "به‌کارگیری mustn't به‌جای can't در حدس منطقی منفی",
    signalFa: "انتخاب mustn't در جملات استنتاج و حدس منطقی منفی به جای can't (طبق نکتهٔ کنکوری خط ۳۴۳)",
    hints: {
      hint1Fa: "آیا این جمله یک «ممنوعیت قانونی» را بیان می‌کند یا «غیرممکن بودن از نظر منطقی» با توجه به شواهد را؟",
      hint2Fa: "طبق نکتهٔ کنکوری خط ۳۴۳ منبع، متضاد حدس منطقی مثبت (must be) برابر «can't be» است، نه mustn't be!",
      finalAnswerFa: "برای حدس منطقی منفی همیشه can't (یا cannot) به کار می‌بریم: You can't be hungry; you just ate!",
      ruleSummaryFa: "حدس منطقی مثبت ← must be · حدس منطقی منفی ← can't be (mustn't فقط برای ممنوعیت است).",
    },
  },
];

export const V1_L4_G1_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "مقایسهٔ فشرده: ممنوعیت (mustn't)، بی‌نیازی (doesn't have to) و حدس منفی (can't be)",
  decisionBranches: [
    {
      conditionFa: "۱. قانون یا ممنوعیت شدید",
      choiceEn: "must / mustn't + V1",
      cuesFa: "قانون، تابلو هشدار یا کاری که اکیداً ممنوع است (بدون to و بدون صرف)",
      exampleEn: "You mustn't forget the lights.",
    },
    {
      conditionFa: "۲. بی‌نیازی یا نبود اجبار",
      choiceEn: "don't / doesn't / didn't + have to + V1",
      cuesFa: "مجبور نیست / اختیاری است؛ پس از do/does/did همیشه have to ساده",
      exampleEn: "She doesn't have to go.",
    },
    {
      conditionFa: "۳. حدس منطقی مثبت یا منفی",
      choiceEn: "must be (positive) | can't be (negative)",
      cuesFa: "استنتاج منطقی بر پایهٔ دلیل (برای منفی هرگز mustn't be نمی‌آید)",
      exampleEn: "You can't be hungry.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "ممنوعیت قانونی (mustn't)",
      leftFormulaEn: "You mustn't park here.",
      rightTitleFa: "بی‌نیازی و نبود اجبار (doesn't have to)",
      rightFormulaEn: "She doesn't have to wear a uniform.",
      noteFa: "mustn't یعنی انجام کار ممنوع است؛ اما doesn't have to یعنی هیچ اجباری نیست و انجامش اختیاری است.",
    },
    {
      leftTitleFa: "حدس منطقی مثبت (must be)",
      leftFormulaEn: "They must be very tired.",
      rightTitleFa: "حدس منطقی منفی (can't be — نه mustn't)",
      rightFormulaEn: "You can't be hungry.",
      noteFa: "برگرفته از نکتهٔ کنکوری خط ۳۴۳: حدس منطقی مثبت با must و حدس منطقی منفی همیشه با can't ساخته می‌شود.",
    },
    {
      leftTitleFa: "پرسش/نفی have to با do/does/did",
      leftFormulaEn: "Did he have to wake up early?",
      rightTitleFa: "شکل سادهٔ فعل و be پس از modal",
      rightFormulaEn: "She may be sick today.",
      noteFa: "پس از Did/doesn't همیشه have to ساده می‌آید، و پس از افعال ناقص مثل may فقط خودِ be (نه is/are) می‌آید.",
    },
  ],
  reinforcementItemIds: ["v1-l4-g1-ref-1", "v1-l4-g1-ref-2"],
};
