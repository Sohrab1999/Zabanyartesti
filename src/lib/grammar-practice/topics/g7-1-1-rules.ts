/**
 * قوانین ۳گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مکالمهٔ دوخطی مبحث `[g7-1-1]`.
 * خلوص کامل LTR در تمام فرمول‌های انگلیسی و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_1_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-1-1-first-last-swap",
    titleFa: "جابه‌جایی نام کوچک (first name) و نام خانوادگی (last / family name / surname)",
    signalFa: "پاسخ دادن با نام خانوادگی به پرسش first name یا پاسخ دادن با نام کوچک به پرسش last / family name.",
    pattern: /\b(?:first\s+name|last\s+name|family\s+name|surname)\b/i,
    hints: {
      hint1Fa:
        "به کلیدواژهٔ داخل سؤال دقت کن: آیا طرف مقابل first name (نام کوچک) را پرسیده یا last name / family name / surname (نام خانوادگی) را؟",
      hint2Fa:
        "در الگوی صفحه ۴۹ کتاب (I am Hassan Lotfi): کلمهٔ اول (Hassan) نام کوچک یا first name است و کلمهٔ دوم (Lotfi) نام خانوادگی یا last name / family name / surname است.",
      finalAnswerFa:
        "نمونهٔ درست: پاسخ به What is your first name? ← My first name is Ali. و پاسخ به What is your last name? ← My last name is Lotfi.",
      ruleSummaryFa:
        "همیشه first name به معنی نام کوچک است و سه عبارت last name، family name و surname هر سه به معنی نام خانوادگی هستند.",
    },
  },
  {
    code: "g7-1-1-your-my-no-shift",
    titleFa: "تکرار صفت ملکی Your در پاسخ به‌جای تبدیل به My",
    signalFa: "نوشتن یا انتخاب Your (first/last) name is ... در پاسخ به پرسش مخاطب، یا آوردن ضمیر I پیش از اسم name.",
    pattern: /^(?:your|i)\b|\byour\s+(?:first\s+|last\s+|family\s+)?name\s+is\b/i,
    hints: {
      hint1Fa:
        "وقتی کسی از تو می‌پرسد «نام تو چیست؟» (your name)، در پاسخ دربارهٔ خودت از «نامِ تو» استفاده می‌کنی یا «نامِ من»؟",
      hint2Fa:
        "در مکالمهٔ معرفی خود، صفت ملکی your در سؤال همیشه در پاسخ به My تبدیل می‌شود: What's your last name? ← My last name is ...",
      finalAnswerFa:
        "نمونهٔ درست: My last name is Lotfi. یا My first name is Ali. (همچنین در معرفی کامل: I am Hassan Lotfi.)",
      ruleSummaryFa:
        "در پاسخ به پرسش با your name، همیشه your را به My تغییر می‌دهیم (My first/last name is ...) یا با I am / I'm خودمان را معرفی می‌کنیم.",
    },
  },
  {
    code: "g7-1-1-missing-verb-is",
    titleFa: "حذف فعل is یا نگارش غلط مخفف What's در سؤال",
    signalFa: "نوشتن What your name? بدون فعل is یا جابه‌جایی آپاستروف در مخفف What's (مانند Whats، Whats' یا What'is).",
    pattern: /^(?:what|whats|whats'|what'is|w'hat\s+is|are|am|your|name)$/i,
    hints: {
      hint1Fa:
        "هر جملهٔ انگلیسی به یک فعل نیاز دارد؛ بررسی کن آیا در سؤال بعد از What فعل is (یا شکل مخفف 's با آپاستروف درست) وجود دارد؟",
      hint2Fa:
        "در پرسش نام مفرد (your name / first name / last name)، بعد از What همیشه فعل is می‌آید و شکل مخفف دقیق آن What's است (آپاستروف جای حرف i قرار می‌گیرد).",
      finalAnswerFa:
        "نمونهٔ درست: What is your last name? یا What's your last name? (نه What your last name? و نه Whats' / What'is).",
      ruleSummaryFa:
        "سؤال پرسیدن نام همیشه فعل is می‌خواهد: What is your ...? و مخفف درست آن فقط What's است.",
    },
  },
];

export const G7_1_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: الگوی دوخطی مکالمه (پرسش با What's your ...? ↔ پاسخ با My ... is ...)",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. پرسش نام کامل، نام کوچک یا فامیل (همیشه با is یا 's)",
      choiceEn: "What is / What's your ...?",
      cuesFa: "فعل is را حذف نکن و آپاستروف را دقیقاً قبل از s بگذار",
      exampleEn: "What is your first name? | What's your last name?",
    },
    {
      conditionFa: "۲. تبدیل your به My در پاسخ معرفی خود",
      choiceEn: "My (first/last) name is ... | I am / I'm ...",
      cuesFa: "صفت ملکی your در سؤال هنگام پاسخ دربارهٔ خودت به My تبدیل می‌شود",
      exampleEn: "My last name is Lotfi. | I am Hassan Lotfi.",
    },
    {
      conditionFa: "۳. تفکیک نام کوچک از سه مترادف نام خانوادگی",
      choiceEn: "first name vs last / family name / surname",
      cuesFa: "در «Hassan Lotfi» نام کوچک Hassan و نام خانوادگی Lotfi است",
      exampleEn: "First name: Hassan | Last / Family name: Lotfi",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "پرسش نام کامل (خط اول مکالمه)",
      leftFormulaEn: "What's your name?",
      rightTitleFa: "پاسخ معرفی کامل (خط دوم مکالمه)",
      rightFormulaEn: "I am Hassan Lotfi. / My name is Hassan Lotfi.",
      noteFa: "در صفحه ۴۹ کتاب، What's your name? مخفف دقیق What is your name? است.",
    },
    {
      leftTitleFa: "پرسش نام کوچک (First name)",
      leftFormulaEn: "What is your first name?",
      rightTitleFa: "پاسخ نام کوچک (تبدیل your به My)",
      rightFormulaEn: "My first name is Hassan.",
      noteFa: "فقط نام کوچک را می‌آوریم و your در سؤال به My در پاسخ تبدیل می‌شود.",
    },
    {
      leftTitleFa: "پرسش نام خانوادگی (Last name)",
      leftFormulaEn: "What's your last name?",
      rightTitleFa: "پاسخ نام خانوادگی (تبدیل your به My)",
      rightFormulaEn: "My last name is Lotfi.",
      noteFa: "در پاسخ به last name، نام خانوادگی را همراه با My last name is ... بیان می‌کنیم.",
    },
    {
      leftTitleFa: "گارد حذف فعل is و آپاستروف غلط",
      leftFormulaEn: "What is = What's (NOT What your)",
      rightTitleFa: "سه مترادف رسمی نام خانوادگی",
      rightFormulaEn: "last name = family name = surname",
      noteFa: "هر سه عبارت سمت راست یکسان‌اند و در پرسش هرگز فعل is حذف نمی‌شود.",
    },
  ],
  reinforcementItemIds: ["g7-1-1-ref-1", "g7-1-1-ref-2"],
};
