/**
 * قوانین ۳گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g8-2-3] (صفحات ۲۵ و ۲۶).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G8_2_3_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g8-2-3-in-before-days-or-on-before-morning",
    titleFa: "جابه‌جایی حروف اضافهٔ on (ایام هفته) و in (صبح / بعدازظهر / عصر)",
    signalFa: "به کار بردن in قبل از روز هفته (مانند in Mondays / in Fridays) یا on قبل از the morning / afternoon / evening.",
    pattern:
      /\b(?:in\s+(?:saturday|sunday|monday|tuesday|wednesday|thursday|friday)s?|on\s+(?:the\s+)?(?:mornings?|afternoons?|evenings?))\b/i,
    hints: {
      hint1Fa: "کلمهٔ بعد از جای‌خالی «روز هفته» (مثل Mondays / Fridays) است یا «بخشی از شبانه‌روز» (مثل the morning / afternoon / evening)؟",
      hint2Fa: "طبق نکتهٔ ۱ صفحهٔ ۲۶ کتاب، قبل از روزهای هفته on و قبل از صبح، بعدازظهر و عصر in می‌آوریم.",
      finalAnswerFa: "نمونهٔ درست: On Mondays and Fridays. / in the mornings / in the afternoon",
      ruleSummaryFa: "قانون طلایی ص ۲۶: on + روزهای هفته | in + the morning / the afternoon / the evening.",
    },
  },
  {
    code: "g8-2-3-on-before-every",
    titleFa: "آوردن حرف اضافهٔ on پیش از every",
    signalFa: "نوشتن On every ... پیش از روز هفته (مانند On every Sunday afternoon).",
    pattern: /\bon\s+every\b/i,
    hints: {
      hint1Fa: "به مثال صفحهٔ ۲۵ کتاب دقت کنید: آیا در پاسخ When do you go shopping? قبل از Every Sunday afternoon کلمهٔ on آمده است؟",
      hint2Fa: "هرگاه کلمهٔ every پیش از روز یا بخش زمان بیاید، حرف اضافهٔ on حذف می‌شود.",
      finalAnswerFa: "نمونهٔ درست: Every Sunday afternoon. (بدون on)",
      ruleSummaryFa: "قانون حذف حرف اضافه: On Sundays درست است، اما با Every همیشه بدون on می‌گوییم: Every Sunday.",
    },
  },
  {
    code: "g8-2-3-what-vs-when-mismatch",
    titleFa: "تداخل الگوی پرسش کار (What do you do...?) با پرسش زمان/روز (When / What days...?)",
    signalFa: "انتخاب What برای پاسخی که فقط روز/زمان دارد یا انتخاب When / What days برای پاسخی که نوع کار را می‌گوید.",
    pattern:
      /\b(?:when|what\s+days)\s+do\s+you\s+do\b|\bwhat\s+do\s+you\s+do\b.*(?:—|-)\s*(?:on\s+(?:saturday|sunday|monday|tuesday|wednesday|thursday|friday)s?|every\b)/i,
    hints: {
      hint1Fa: "به پاسخ مکالمه نگاه کنید؛ گوینده دربارهٔ «چه کاری» توضیح داده است یا «چه روزی / چه زمانی»؟",
      hint2Fa: "برای پرسش دربارهٔ نوع فعالیت از What do you do...? و برای پرسیدن روز یا زمان فعالیت از When / What days do you...? استفاده کنید.",
      finalAnswerFa: "نمونهٔ درست: What do you do in the mornings? — I go to school. / What days do you play sports? — On Mondays.",
      ruleSummaryFa: "تفکیک دو الگو: What do you do...? (جواب = کار) در برابر When / What days do you...? (جواب = زمان/روز).",
    },
  },
];

export const G8_2_3_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: حروف اضافهٔ on/in، حذف on پیش از every و دو الگوی What / What days",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. روزهای هفته در برابر بخش‌های روز (صفحهٔ ۲۶)",
      choiceEn: "on + Weekdays / in + the morning, afternoon, evening",
      cuesFa: "قبل از ایام هفته مثل Mondays همیشه on بگذار و قبل از the morning / afternoon / evening حرف اضافهٔ in بیاور",
      exampleEn: "On Mondays and Fridays / in the mornings",
    },
    {
      conditionFa: "۲. همراهی با کلمهٔ every (بدون on)",
      choiceEn: "Every + Day (NO on before every)",
      cuesFa: "وقتی every در عبارت زمانی می‌آید، حرف اضافهٔ on کاملاً حذف می‌شود",
      exampleEn: "Every Sunday afternoon.",
    },
    {
      conditionFa: "۳. پرسش نوع فعالیت در برابر پرسش روز یا زمان",
      choiceEn: "What do you do...? (activity) vs When / What days do you...? (time)",
      cuesFa: "اگر جواب کار است (I go to school) با What do you do بپرس و اگر جواب زمان/روز است با When یا What days بپرس",
      exampleEn: "What days do you play sports? — On Mondays and Fridays.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "کاربرد دقیق on و in در زمان",
      leftFormulaEn: "on Mondays / in the mornings",
      rightTitleFa: "جابه‌جایی on و in",
      rightFormulaEn: "NOT in Mondays / NOT on the morning",
      noteFa: "ایام هفته با on و بخش‌های روز (صبح، بعدازظهر، عصر) با in می‌آیند (و برای noon/night از at استفاده می‌کنیم).",
    },
    {
      leftTitleFa: "عبارت زمانی با every بدون حرف اضافه",
      leftFormulaEn: "Every Sunday afternoon.",
      rightTitleFa: "آوردن on قبل از every",
      rightFormulaEn: "NOT On every Sunday afternoon.",
      noteFa: "طبق مکالمهٔ صفحهٔ ۲۵ کتاب، پیش از Every Sunday afternoon هیچ حرف اضافه‌ای نمی‌آید.",
    },
    {
      leftTitleFa: "تطابق سؤال و پاسخ در برنامهٔ هفتگی",
      leftFormulaEn: "What days do you play sports? — On Mondays.",
      rightTitleFa: "پرسش فعالیت برای پاسخِ روز هفته",
      rightFormulaEn: "NOT What do you do? — On Mondays.",
      noteFa: "پاسخ On Mondays روز هفته را می‌گوید، پس سؤال باید با What days یا When شروع شود.",
    },
  ],
  reinforcementItemIds: ["g8-2-3-ref-1", "g8-2-3-ref-2"],
};
