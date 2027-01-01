/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث `[g8-0-1]` (صفحات ۹۵ تا ۹۷).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G8_0_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g8-0-1-wrong-preposition-for-days",
    titleFa: "کاربرد حرف اضافهٔ نادرست (in یا at) پیش از روزهای هفته",
    signalFa: "به کار بردن in یا at قبل از نام روزهای هفته یا weekends (مانند in Sunday یا at Friday).",
    pattern: /^(?:in|at)(?:\s+the)?$/i,
    hints: {
      hint1Fa: "قبل از نام روزهای هفته در انگلیسی چه حرف اضافه‌ای به کار می‌رود؟",
      hint2Fa: "طبق نکتهٔ صفحهٔ ۹۶ کتاب، برای همهٔ ایام هفته و ترکیب‌های آن از حرف اضافهٔ on استفاده می‌کنیم.",
      finalAnswerFa: "نمونهٔ درست: on Sunday / on Friday / on Monday",
      ruleSummaryFa: "قانون قطعی صفحهٔ ۹۶: حرف اضافهٔ روزهای هفته همیشه on است (نه in و نه at).",
    },
  },
  {
    code: "g8-0-1-lowercase-day-or-month",
    titleFa: "نوشتن نام روز هفته یا ماه میلادی با حرف کوچک",
    signalFa: "شروع نام روز هفته (monday, wednesday) یا ماه میلادی (january, march) با حرف کوچک.",
    pattern: /^(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december)$/,
    hints: {
      hint1Fa: "نام روزهای هفته و ماه‌های میلادی چه قاعدهٔ نگارشی ثابتی دارند؟",
      hint2Fa: "در انگلیسی همیشه حرف اول نام روزهای هفته و ۱۲ ماه میلادی را با حرف بزرگ (Capital Letter) می‌نویسیم.",
      finalAnswerFa: "نمونهٔ درست: Monday / Wednesday / January / March",
      ruleSummaryFa: "بزرگ‌نویسی اجباری: همهٔ روزهای هفته و ماه‌های میلادی همیشه با حرف بزرگ آغاز می‌شوند.",
    },
  },
  {
    code: "g8-0-1-weekday-weekend-cultural-confusion",
    titleFa: "اشتباه گرفتن weekend بین‌المللی با پنجشنبه و جمعه",
    signalFa: "انتخاب Thursday and Friday به‌عنوان weekend یا دسته‌بندی Saturday/Sunday در میان weekdays.",
    pattern: /\b(?:thursday\s+and\s+friday|friday\s+only|friday)\b/i,
    hints: {
      hint1Fa: "در متن انگلیسی صفحهٔ ۹۶ کتاب، دو روز آخر هفتهٔ بین‌المللی کدام روزها هستند؟",
      hint2Fa: "در تقویم بین‌المللی کتاب، دوشنبه تا جمعه weekdays (روزهای کاری) و Saturday و Sunday آخر هفته (weekends) هستند.",
      finalAnswerFa: "نمونهٔ درست: weekends = Saturday and Sunday | weekdays = Monday to Friday",
      ruleSummaryFa: "تقویم بین‌المللی ص ۹۶: پنج روز کاری Monday–Friday و دو روز تعطیل آخر هفته Saturday–Sunday.",
    },
  },
  {
    code: "g8-0-1-forty-spelling",
    titleFa: "نوشتن اشتباه عدد ۴۰ به‌صورت fourty (نگه داشتن حرف u)",
    signalFa: "افزودن حرف u در املای عدد ۴۰ (fourty به جای forty).",
    pattern: /^fourty$/i,
    hints: {
      hint1Fa: "املای عدد ۴۰ را با عدد ۴ (four) مقایسه کنید؛ آیا حرف u در دهگان ۴۰ باقی می‌ماند؟",
      hint2Fa: "برخلاف four و fourteen، در املای عدد ۴۰ حرف u حذف می‌شود و فقط forty می‌نویسیم.",
      finalAnswerFa: "نمونهٔ درست: forty (۴۰)",
      ruleSummaryFa: "نکتهٔ املایی جدول ص ۹۵: 4 = four / 14 = fourteen / 40 = forty (بدون u).",
    },
  },
];

export const G8_0_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: on + Day (حرف بزرگ) و تفکیک weekdays / weekends",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. نگارش و حرف اضافهٔ روزهای هفته (نکتهٔ صفحهٔ ۹۶)",
      choiceEn: "on + Capitalized Day (on Monday, on Fridays)",
      cuesFa: "پیش از روز هفته فقط on بیاور و حرف اول روز و ماه میلادی را بزرگ بنویس",
      exampleEn: "We have math on Monday.",
    },
    {
      conditionFa: "۲. دسته‌بندی weekdays در برابر weekends (صفحهٔ ۹۶)",
      choiceEn: "weekdays: Mon-Fri | weekends: Sat-Sun",
      cuesFa: "در استاندارد کتاب، ۵ روز کاری دوشنبه تا جمعه weekdays و شنبه و یکشنبه weekends هستند",
      exampleEn: "We stay home on weekends.",
    },
    {
      conditionFa: "۳. املای ویژهٔ عدد ۴۰ و حروف ترکیبی جدول صفحهٔ ۹۵",
      choiceEn: "forty (no u) | mechanic (/k/) vs chair (/ch/)",
      cuesFa: "عدد ۴۰ بدون u نوشته می‌شود (forty) و در mechanic/technology حرف ch صدای «ک» می‌دهد",
      exampleEn: "My uncle is forty years old.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "حرف اضافهٔ on با حرف بزرگ اول روز هفته",
      leftFormulaEn: "on Monday / on Tuesday",
      rightTitleFa: "کاربرد in/at یا حرف کوچک اول روز",
      rightFormulaEn: "NOT in Monday / NOT on monday",
      noteFa: "طبق نکتهٔ صفحهٔ ۹۶ همیشه پیش از روزهای هفته از on و حرف بزرگ استفاده کنید.",
    },
    {
      leftTitleFa: "آخر هفتهٔ بین‌المللی در متن کتاب",
      leftFormulaEn: "weekends = Saturday and Sunday",
      rightTitleFa: "تطبیق نادرست با آخر هفتهٔ ایرانی",
      rightFormulaEn: "NOT Thursday and Friday",
      noteFa: "در تقویم انگلیسی کتاب، پنجشنبه جزء روزهای کاری (weekdays) است نه weekend.",
    },
    {
      leftTitleFa: "املای صحیح عدد ۴۰ در جدول صفحهٔ ۹۵",
      leftFormulaEn: "40 = forty",
      rightTitleFa: "باقی گذاشتن حرف u از عدد ۴",
      rightFormulaEn: "NOT fourty",
      noteFa: "در fourteen حرف u هست، اما در forty حرف u حذف می‌شود.",
    },
  ],
  reinforcementItemIds: ["g8-0-1-ref-1", "g8-0-1-ref-2"],
};
