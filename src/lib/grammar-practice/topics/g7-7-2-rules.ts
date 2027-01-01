/**
 * قوانین ۳گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث `[g7-7-2]` (صفحه ۹۶).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_7_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-7-2-reading-phone-as-multi-digit",
    titleFa: "خواندن شماره تلفن به‌صورت اعداد دو یا سه‌رقمی به‌جای تک‌به‌تک",
    signalFa: "به کار بردن واژه‌های چندرقمی مانند thirty-three، forty-three، sixty-five، seventy-eight، eighty یا hundred در خواندن شماره تلفن.",
    pattern: /\b(?:ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|double\s+zero)\b/i,
    hints: {
      hint1Fa:
        "آیا در شماره تلفن انگلیسی عددها را دوتا‌دوتا (مثل sixty-five یا eighty) می‌خوانیم یا هر رقم را جداگانه؟",
      hint2Fa:
        "در شماره تلفن انگلیسی هرگز از اعداد دو یا سه‌رقمی استفاده نمی‌شود؛ باید تک‌تک ارقام ۰ تا ۹ را جدا بخوانید و برای صفر طبق کتاب درسی O (اُ) بگویید.",
      finalAnswerFa:
        "نمونهٔ درست: 433-7851 -> four - three - three - seven - eight - five - one | 6503 -> six - five - O - three",
      ruleSummaryFa:
        "در شماره تلفن همهٔ ارقام تک‌به‌تک خوانده می‌شوند (۰ تا ۹) و صفر معمولاً به‌شکل O تلفظ می‌شود.",
    },
  },
  {
    code: "g7-7-2-persian-address-order",
    titleFa: "نوشتن آدرس انگلیسی به ترتیب فارسی (از کل به جزء)",
    signalFa: "قرار دادن نام شهر یا محله در ابتدای آدرس و فرستادن شماره پلاک به پایان جمله (مانند Tehran, Azadi Street, 24 یا Shiraz, Hafez Street, 28).",
    pattern: /^(?:tehran|shiraz|isfahan|manzarieh)\b|\b(?:12|15|24|28|8)\.?$/i,
    hints: {
      hint1Fa:
        "ترتیب آدرس در انگلیسی مثل فارسی از شهر به پلاک است یا دقیقاً برعکس از کوچک‌ترین واحد شروع می‌شود؟",
      hint2Fa:
        "آدرس انگلیسی برعکس فارسی از کوچک‌ترین واحد یعنی شماره پلاک آغاز می‌شود، سپس نام خیابان + Street و در پایان نام محله یا شهر می‌آید.",
      finalAnswerFa:
        "نمونهٔ درست: 15 Shahid Hakim Street, Manzarieh. | 24 Azadi Street, Tehran. | 28 Hafez Street, Shiraz.",
      ruleSummaryFa:
        "فرمول آدرس انگلیسی از کوچک به بزرگ: شماره پلاک + نام خیابان + Street + ویرگول + محله یا شهر.",
    },
  },
  {
    code: "g7-7-2-street-before-name",
    titleFa: "آوردن واژهٔ Street پیش از نام خیابان به تقلید از فارسی",
    signalFa: "نوشتن ترکیب Street + نام خیابان (مانند Street Shahid Hakim، 28 Street Hafez یا 24 Street Azadi) به‌جای گذاشتن نام خیابان پیش از Street.",
    pattern: /\bstreet\s+(?:shahid|hakim|azadi|hafez|ferdowsi|bahar)\b/i,
    hints: {
      hint1Fa:
        "در عبارت «خیابان آزادی» در انگلیسی واژهٔ Street قبل از نام خیابان می‌آید یا بعد از آن؟",
      hint2Fa:
        "در انگلیسی نام خیابان همیشه پیش از کلمهٔ Street قرار می‌گیرد (Azadi Street و Hafez Street، نه Street Azadi).",
      finalAnswerFa:
        "نمونهٔ درست: 28 Hafez Street, Shiraz. (نه 28 Street Hafez, Shiraz.) | 15 Shahid Hakim Street, Manzarieh.",
      ruleSummaryFa:
        "نام خیابان همیشه قبل از واژهٔ Street می‌آید: [Street Name] + Street.",
    },
  },
];

export const G7_7_2_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: ترتیب معکوس آدرس انگلیسی و خوانش تک‌رقمی شماره تلفن با O",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. ترتیب آدرس انگلیسی (کوچک به بزرگ — دقیقاً برعکس فارسی)",
      choiceEn: "[Number] -> [Street Name + Street] -> [Area/City]",
      cuesFa: "از کوچک‌ترین بخش یعنی شماره پلاک شروع کن، سپس نام خیابان + Street و در آخر محله یا شهر را بنویس",
      exampleEn: "15 Shahid Hakim Street, Manzarieh.",
    },
    {
      conditionFa: "۲. جایگاه واژهٔ Street (همیشه پس از نام خیابان)",
      choiceEn: "[Street Name] + Street (NOT Street + Name)",
      cuesFa: "برخلاف فارسی که «خیابان» اول می‌آید، در انگلیسی کلمهٔ Street بعد از نام خیابان قرار می‌گیرد",
      exampleEn: "Azadi Street / Hafez Street",
    },
    {
      conditionFa: "۳. خوانش شماره تلفن (تک‌به‌تک و صفر = O)",
      choiceEn: "[digit] - [digit] - O - [digit]",
      cuesFa: "اعداد را یکی‌یکی بخوان (هرگز ده‌گان یا صدگان نگو) و برای صفر از O (اُ) استفاده کن",
      exampleEn: "6503 -> six - five - O - three",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "ترتیب انگلیسی از پلاک تا محله/شهر",
      leftFormulaEn: "15 Shahid Hakim Street, Manzarieh.",
      rightTitleFa: "ترتیب فارسی از محله/شهر تا پلاک",
      rightFormulaEn: "NOT Manzarieh, Shahid Hakim Street, 15",
      noteFa: "در انگلیسی ابتدا شماره پلاک (15)، بعد نام خیابان + Street و در پایان محله یا شهر می‌آید.",
    },
    {
      leftTitleFa: "قرارگیری Street پس از نام خیابان",
      leftFormulaEn: "28 Hafez Street, Shiraz.",
      rightTitleFa: "آوردن Street قبل از نام خیابان",
      rightFormulaEn: "NOT 28 Street Hafez, Shiraz.",
      noteFa: "کلمهٔ Street همیشه بعد از نام خیابان قرار می‌گیرد؛ نه بین پلاک و نام خیابان.",
    },
    {
      leftTitleFa: "خوانش تک‌رقمی شماره تلفن و O برای صفر",
      leftFormulaEn: "433 -> four - three - three / 0 -> O",
      rightTitleFa: "خواندن چندرقمی شماره تلفن",
      rightFormulaEn: "NOT four thirty-three",
      noteFa: "شماره تلفن مثل ساعت یا قیمت خوانده نمی‌شود؛ هر رقم جدا و صفر به‌شکل O خوانده می‌شود.",
    },
  ],
  reinforcementItemIds: ["g7-7-2-ref-1", "g7-7-2-ref-2"],
};
