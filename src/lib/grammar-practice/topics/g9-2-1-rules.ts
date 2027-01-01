/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g9-2-1] (درس ۲ پایه نهم، صفحات ۴۱ تا ۴۴ کتاب).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G9_2_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g9-2-1-keeping-final-e-before-ing",
    titleFa: "حفظ e پایانی پیش از افزودن ing",
    signalFa: "نوشتن writeing، driveing، typeing یا comeing به جای حذف e پایانی.",
    pattern: /\b(?:writeing|driveing|typeing|comeing|makeing|takeing|haveing|liveing|danceing|giveing|useing|closeing)\b/i,
    hints: {
      hint1Fa: "به آخرین حرف فعل پایه (write / drive / type / come) نگاه کنید؛ هنگام افزودن ing چه اتفاقی برای e می‌افتد؟",
      hint2Fa: "در افعال مختوم به e خاموش، ابتدا e را حذف کنید و سپس ing اضافه کنید.",
      finalAnswerFa: "نمونهٔ درست: writing, driving, typing, coming.",
      ruleSummaryFa: "پایان e خاموش -> حذف e + ing (write -> writing, type -> typing, drive -> driving).",
    },
  },
  {
    code: "g9-2-1-not-doubling-cvc-consonant",
    titleFa: "دو برابر نکردن صامت پایانی در افعال CVC",
    signalFa: "نوشتن hiting، siting، swiming یا runing با یک صامت در پایان.",
    pattern: /\b(?:hiting|siting|swiming|runing|stoping|geting|puting|cuting|planing|shoping)\b/i,
    hints: {
      hint1Fa: "دو حرف پایانی فعل را بررسی کنید: آیا یک حرف صدادار و سپس یک حرف بی‌صدا داریم (i+t, i+m, u+n)؟",
      hint2Fa: "طبق جدول کتاب، در این الگوی CVC حرف بی‌صدای آخر را تکرار کنید و سپس ing اضافه کنید.",
      finalAnswerFa: "نمونهٔ درست: hitting, sitting, swimming, running.",
      ruleSummaryFa: "الگوی CVC (یک صدادار + یک بی‌صدا، جز w/x/y) -> تکرار حرف آخر + ing (sit -> sitting, swim -> swimming).",
    },
  },
  {
    code: "g9-2-1-missing-be-or-wrong-auxiliary",
    titleFa: "حذف am/is/are یا استفاده از do/does/amn't",
    signalFa: "سؤال با Do you writing?، حذف be مثل He sleeping now، یا نوشتن شكل نادرست amn't.",
    pattern: /\bamn't\b|\b(?:do|does|did)\s+(?:i|you|he|she|it|we|they)\s+[a-z]{2,}ing\b/i,
    hints: {
      hint1Fa: "فعل کمکی زمان حال استمراری do/does است یا am/is/are؟",
      hint2Fa: "از am/is/are متناسب با فاعل استفاده کنید و در منفی اول‌شخص I am not / I'm not بنویسید (amn't نداریم).",
      finalAnswerFa: "نمونهٔ درست: Are you writing? / He is sleeping now. / I am not cooking.",
      ruleSummaryFa: "سؤالی حال استمراری: Am/Is/Are + Subject + Verb-ing | منفی اول‌شخص: I am not / I'm not.",
    },
  },
  {
    code: "g9-2-1-rejecting-continuous-with-always-or-tonight",
    titleFa: "تصور اینکه always یا tonight با حال استمراری نمی‌آیند",
    signalFa: "رد کردن جملات درست کاربرد آیندهٔ برنامه‌ریزی‌شده (tonight) یا تأکید (always) در حال استمراری.",
    pattern: /\bwrong-continuous-use\b/i,
    hints: {
      hint1Fa: "آیا حال استمراری فقط برای همین لحظه به کار می‌رود یا کاربردهای دیگری مثل برنامهٔ قطعی آینده و تأکید دارد؟",
      hint2Fa: "طبق ۵ کاربرد کتاب، I'm meeting my friends tonight. (برنامهٔ آینده) و are always laughing (تأکید) کاملاً درست‌اند.",
      finalAnswerFa: "نمونهٔ درست: I'm meeting my friends tonight. / Jack and Julia are always laughing.",
      ruleSummaryFa: "۵ کاربرد: لحظهٔ صحبت | روند پیوسته | آیندهٔ برنامه‌ریزی‌شده (tonight) | موقعیت موقت | تأکید با always.",
    },
  },
];

export const G9_2_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: املای -ing، ساختار s/q/neg و کاربردهای فراتر از لحظهٔ صحبت",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. ساختار مثبت، منفی و سؤالی (بدون do/does و بدون amn't)",
      choiceEn: "S + am/is/are + (not) + V-ing | Am/Is/Are + S + V-ing?",
      cuesFa: "برای I am not شکل مخفف amn't وجود ندارد؛ still و just دقیقاً بعد از be می‌آیند",
      exampleEn: "They are still working. / Are you writing? / I am not cooking.",
    },
    {
      conditionFa: "۲. دو قاعدهٔ املایی افزودن ing (و استثنای w, x, y و eat)",
      choiceEn: "drop e: write -> writing | CVC: sit -> sitting | NO double: eat -> eating, snow -> snowing",
      cuesFa: "اگر پیش از صامت دو صدادار باشد (eat) یا پایان w/x/y باشد (snow/play)، حرف آخر تکرار نمی‌شود",
      exampleEn: "type -> typing, drive -> driving | hit -> hitting, swim -> swimming | snow -> snowing",
    },
    {
      conditionFa: "۳. ۵ کاربرد حال استمراری (فقط «همین لحظه» نیست)",
      choiceEn: "now / Look! / Listen! / at the moment | future plan: tonight | emphasis: always",
      cuesFa: "قرار قطعی آینده و بیان تأکیدی با always/constantly/forever نیز حال استمراری می‌گیرند",
      exampleEn: "I'm meeting my friends tonight. / Jack and Julia are always laughing.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "حذف e پایانی در برابر تکرار CVC",
      leftFormulaEn: "write -> writing / type -> typing / sit -> sitting",
      rightTitleFa: "استثنای دوصداداری و w/x/y",
      rightFormulaEn: "eat -> eating / snow -> snowing / play -> playing",
      noteFa: "در eat دو صدادار (ea) داریم و snow به w ختم می‌شود؛ پس حرف آخر تکرار نمی‌شود.",
    },
    {
      leftTitleFa: "سؤالی و منفی درست حال استمراری",
      leftFormulaEn: "Are you writing? / I am not cooking.",
      rightTitleFa: "خطای رایج do/does و amn't",
      rightFormulaEn: "NOT Do you writing? / NOT I amn't cooking.",
      noteFa: "برای سؤالی جای am/is/are و فاعل عوض می‌شود و شکل amn't در انگلیسی معیار نیست.",
    },
    {
      leftTitleFa: "برنامهٔ قطعی آینده و تأکید با always",
      leftFormulaEn: "I'm meeting my friends tonight. / are always laughing",
      rightTitleFa: "جایگاه still در جمله",
      rightFormulaEn: "They are still working for that company.",
      noteFa: "نشانه‌های just و still دقیقاً پس از فعل be قرار می‌گیرند.",
    },
  ],
  reinforcementItemIds: ["g9-2-1-ref-1", "g9-2-1-ref-2"],
};
