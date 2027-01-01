/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g8-2-3] (صفحات ۲۵ و ۲۶ کتاب):
 * حذف on پیش از Every + روز (Every Sunday afternoon در برابر On Sundays) + ظرافت at noon / at night و تلفظ /st/ آغازین.
 */

import type { SpecialCaseModule } from "../types";

export const G8_2_3_SPECIAL_CASE: SpecialCaseModule = {
  id: "g8-2-3-sc-every-without-on-and-time-nuances",
  titleFa: "مورد ویژه: حذف on پیش از Every + روز، ظرافت noon/night و تلفظ /st/",
  sourceRefFa: "کتاب پایه هشتم (Prospect 2 — درس ۲، صفحات ۲۵ و ۲۶: مثال‌های مکالمه و نکته‌های ۱ تا ۴)",
  generalRuleFa:
    "طبق نکتهٔ ۱ صفحهٔ ۲۶ کتاب، قبل از ایام هفته حرف اضافهٔ on (مانند On Mondays) و قبل از morning / afternoon / evening حرف اضافهٔ in (مانند in the mornings) به کار می‌رود.",
  specialConditionFa:
    "شرط ویژهٔ منبع: (۱) هرگاه پیش از روز هفته کلمهٔ every بیاید، حرف اضافهٔ on حذف می‌شود (Every Sunday afternoon نه On every Sunday)؛ (۲) با اینکه خلاصهٔ درس به صبح و ظهر و عصر اشاره کرده، در انگلیسی استاندارد برای noon و night و midnight حرف اضافهٔ at می‌آید (at noon / at night)؛ (۳) کلماتی مثل street, study, start, stand up, stay بدون صدای /e/ با /s/ شروع می‌شوند.",
  generalLabelFa: "کاربرد عمومی حروف اضافهٔ روز و شبانه‌روز:",
  specialLabelFa: "موارد ویژه (حذف on با every و ظرافت at noon / at night):",
  comparisons: [
    {
      generalEn: "On Mondays and Fridays.",
      specialEn: "Every Sunday afternoon.",
      noteFa: "وقتی جمع روز هفته را می‌آوریم از On استفاده می‌کنیم (On Mondays)، اما با آمدن Every دیگر حرف اضافهٔ on نمی‌آوریم.",
      origin: "textbook",
    },
    {
      generalEn: "in the morning / in the evening",
      specialEn: "at noon / at night / at midnight",
      noteFa: "برای morning / afternoon / evening از in استفاده می‌کنیم، اما برای noon و night و midnight حرف اضافهٔ استاندارد at است.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g8-2-3-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "A: When do you go shopping? — B: ___",
    promptFa: "بر اساس مثال صفحهٔ ۲۵ کتاب، کدام پاسخ برای این مکالمه کاملاً درست است؟",
    cueHighlight: "دقت کنید: همراه کلمهٔ Every هیچ حرف اضافه‌ای (on/in) نمی‌آید",
    options: [
      "Every Sunday afternoon.",
      "On every Sunday afternoon.",
      "In Sunday afternoon.",
      "On the morning.",
    ],
    acceptedAnswers: ["Every Sunday afternoon."],
    optionErrorMap: {
      1: "g8-2-3-on-before-every",
      2: "g8-2-3-in-before-days-or-on-before-morning",
      3: "g8-2-3-in-before-days-or-on-before-morning",
    },
    correctReasonFa: "با کلمهٔ Every دیگر از on استفاده نمی‌کنیم: Every Sunday afternoon.",
    fullSentenceEn: "When do you go shopping? — Every Sunday afternoon.",
  },
  focusedHintFa:
    "یادآوری: وقتی کلمهٔ Every پیش از نام روز می‌آید حرف اضافهٔ on حذف می‌شود؛ اما پیش از روز بدون every (مثل Mondays) از on و پیش از the mornings از in استفاده کنید.",
  consolidationItems: [
    {
      id: "g8-2-3-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "A: ___ do you study English? — B: On Tuesdays and Thursdays.",
      promptFa: "تثبیت ۱: جای‌خالی پرسش را بر اساس پاسخ مکالمه (روزهای هفته) کامل کنید:",
      cueHighlight: "پاسخ روزهای هفته (On Tuesdays and Thursdays) را می‌گوید ← What days یا When",
      acceptedAnswers: ["What days", "When"],
      itemErrorRules: [
        { errorCode: "g8-2-3-what-vs-when-mismatch", exactWrong: ["What", "What do"], pattern: /^what(?:\s+do)?$/i },
      ],
      correctReasonFa: "چون پاسخ زمان و روزهای هفته را بیان می‌کند، پرسش را با What days یا When می‌سازیم.",
      fullSentenceEn: "What days do you study English? — On Tuesdays and Thursdays.",
    },
    {
      id: "g8-2-3-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "A: What days do you study English? — B: ___ Tuesdays and Thursdays.",
      promptFa: "تثبیت ۲: حرف اضافهٔ درست پیش از نام روزهای هفته (Tuesdays and Thursdays) را بنویسید:",
      cueHighlight: "پیش از ایام هفته (بدون every) از چه حرف اضافه‌ای استفاده می‌کنیم؟",
      acceptedAnswers: ["On", "on"],
      itemErrorRules: [
        { errorCode: "g8-2-3-in-before-days-or-on-before-morning", exactWrong: ["in", "In"], pattern: /^in$/i },
        { errorCode: "g8-2-3-on-before-every", exactWrong: ["on every", "On every"], pattern: /^on\s+every$/i },
      ],
      correctReasonFa: "پیش از روزهای هفته بدون every همیشه از حرف اضافهٔ On استفاده می‌کنیم: On Tuesdays and Thursdays.",
      fullSentenceEn: "On Tuesdays and Thursdays.",
    },
  ],
};
