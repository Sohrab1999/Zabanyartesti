/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g8-1-1] (صفحات ۱۵ تا ۱۷).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G8_1_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g8-1-1-from-with-nationality",
    titleFa: "کاربرد نادرست from پیش از صفت ملیت",
    signalFa: "به کار بردن from قبل از صفت ملیت مانند I am from Iranian یا They are from Chinese.",
    pattern: /\bfrom\s+(?:Iranian|French|Chinese|Spanish|English|British|Brazilian|Italian|Australian)\b/i,
    hints: {
      hint1Fa: "آیا پیش از صفت ملیت (مانند Iranian یا Spanish) نیاز به حرف اضافهٔ from داریم؟",
      hint2Fa: "طبق نکتهٔ صفحهٔ ۱۶–۱۷ کتاب، حرف اضافهٔ from فقط پیش از نام کشور می‌آید و برای ملیت حذف می‌شود.",
      finalAnswerFa: "نمونهٔ درست: I am Iranian. / They are Chinese. (بدون from)",
      ruleSummaryFa: "قانون طلایی درس ۱: کشور با from می‌آید (from Iran)، اما ملیت بدون from بیان می‌شود (Iranian).",
    },
  },
  {
    code: "g8-1-1-missing-from-before-country",
    titleFa: "حذف حرف اضافهٔ from پیش از نام کشور",
    signalFa: "آوردن نام کشور بلافاصله پس از فعل to be بدون from (مانند She is Spain یا They are Brazil).",
    pattern: /\b(?:I|you|we|they|he|she)\s+(?:am|is|are|'m|'s|'re)\s+(?:Iran|France|China|Spain|England|Brazil|Italy|Australia)\b/i,
    hints: {
      hint1Fa: "وقتی پس از فعل to be نام یک کشور را می‌گویید، چه حرف اضافه‌ای فراموش شده است؟",
      hint2Fa: "پیش از نام کشور حتماً باید حرف اضافهٔ from قرار بگیرد: Subject + am/is/are + from + Country.",
      finalAnswerFa: "نمونهٔ درست: She is from Spain. / They are from Brazil.",
      ruleSummaryFa: "پیش از نام کشور همیشه from لازم است: I am from Iran (نه I am Iran).",
    },
  },
  {
    code: "g8-1-1-country-nationality-form-swap",
    titleFa: "جابه‌جایی صورت کشور و صفت ملیت یا ساخت نادرست ملیت",
    signalFa: "استفاده از پسوند اشتباه برای ملیت (مانند Spainish یا Franch) یا جابه‌جا کردن نام کشور و ملیت.",
    pattern: /\b(?:spainish|franch|francese|franceish|chinan|chinian|brazilese|englandian|englandish|iranish)\b/i,
    hints: {
      hint1Fa: "صورت دقیق صفت ملیت هر کشور در جدول درس ۱ چگونه ساخته می‌شود؟",
      hint2Fa: "بعضی کشورها پسوند متفاوتی دارند: France به French، England به English، Spain به Spanish و China به Chinese تبدیل می‌شوند.",
      finalAnswerFa: "نمونهٔ درست: France ← French | China ← Chinese | Spain ← Spanish | Brazil ← Brazilian",
      ruleSummaryFa: "تبدیل دقیق کشور به ملیت: Iran→Iranian، Brazil→Brazilian، China→Chinese، Spain→Spanish، France→French.",
    },
  },
  {
    code: "g8-1-1-to-be-or-capital-error",
    titleFa: "ناهمخوانی فعل to be یا نوشتن کشور و ملیت با حرف کوچک",
    signalFa: "خطا در مطابقت am/is/are با فاعل (مانند Where is they from?) یا شروع کشور/ملیت با حرف کوچک (iran, spanish).",
    pattern: /\b(?:I\s+(?:is|are)|(?:you|we|they)\s+is|(?:he|she)\s+(?:am|are)|am\s*n't|iran|france|china|spain|england|brazil|italy|iranian|french|chinese|spanish|british|brazilian|italian)\b/,
    hints: {
      hint1Fa: "همخوانی فعل to be با فاعل و بزرگ‌نویسی حرف اول نام کشور و صفت ملیت را بررسی کنید.",
      hint2Fa: "ضمیر I با am، ضمایر he/she با is، و ضمایر you/we/they با are می‌آیند؛ همهٔ کشورها و ملیت‌ها با حرف بزرگ نوشته می‌شوند.",
      finalAnswerFa: "نمونهٔ درست: Where are they from? / She is Spanish. / I'm not from China.",
      ruleSummaryFa: "توافق to be (am / is / are) + بزرگ‌نویسی اجباری اول کشورها و صفت‌های ملیت.",
    },
  },
];

export const G8_1_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: کشور با from، ملیت بدون from و تطابق فعل to be",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. بیان کشور مبدأ (صفحهٔ ۱۶)",
      choiceEn: "Subject + am/is/are + from + Country",
      cuesFa: "هرگاه نام کشور (Iran, France, Brazil, Spain) می‌آید، پیش از آن حتماً from بگذار",
      exampleEn: "She is from France.",
    },
    {
      conditionFa: "۲. بیان صفت ملیت بدون from (صفحهٔ ۱۷)",
      choiceEn: "Subject + am/is/are + Nationality (no from)",
      cuesFa: "با صفت ملیت (Iranian, French, Brazilian, Spanish) هرگز from به کار نبر",
      exampleEn: "She is French.",
    },
    {
      conditionFa: "۳. پرسش دوگانهٔ مبدأ و ملیت با فعل to be مناسب",
      choiceEn: "Where is/are ... from? | What's ... nationality?",
      cuesFa: "در سوال با from فعل to be را با فاعل هماهنگ کن و نام کشور و ملیت را با حرف بزرگ بنویس",
      exampleEn: "What's her nationality? — She is Spanish.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "الگوی کشور مبدأ (با حرف اضافهٔ from)",
      leftFormulaEn: "You are from Brazil.",
      rightTitleFa: "حذف from پیش از کشور",
      rightFormulaEn: "NOT You are Brazil.",
      noteFa: "برای بیان کشور همیشه پیش از نام کشور کلمهٔ from ضروری است.",
    },
    {
      leftTitleFa: "الگوی صفت ملیت (بدون from)",
      leftFormulaEn: "She is Spanish.",
      rightTitleFa: "آوردن from پیش از صفت ملیت",
      rightFormulaEn: "NOT She is from Spanish.",
      noteFa: "طبق نکتهٔ صفحهٔ ۱۷، برای بیان ملیت دیگر نباید از from استفاده کنیم.",
    },
    {
      leftTitleFa: "ساخت منفی با فعل to be (صفحهٔ ۱۶)",
      leftFormulaEn: "I'm not / isn't / aren't",
      rightTitleFa: "ساخت نادرست مخفف برای am not",
      rightFormulaEn: "NOT I amn't",
      noteFa: "فعل am not مخفف تک‌کلمه‌ای ندارد و به صورت I'm not نوشته می‌شود.",
    },
  ],
  reinforcementItemIds: ["g8-1-1-ref-1", "g8-1-1-ref-2"],
};
