/**
 * قوانین ۳گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی «قبل از فعل ↔ قبل از اسم» مبحث `[g7-0-3]`.
 * خلوص کامل LTR در تمام فرمول‌های انگلیسی و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_0_3_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-0-3-subject-instead-of-possessive",
    titleFa: "جابه‌جایی ضمیر فاعلی و صفت ملکی (قبل از فعل در برابر قبل از اسم)",
    signalFa: "قرار گرفتن ضمیر فاعلی (I / he / she / we / they) بلافاصله پیش از اسم یا آوردن صفت ملکی پیش از فعل.",
    pattern: /^(?:i|he|she|we|they|you|my|his|her|our|their|your)$/i,
    hints: {
      hint1Fa:
        "به کلمهٔ بعد از جای‌خالی دقت کن: اگر اسم آمده است (مثل book یا name) باید مالکیت را با صفت ملکی نشان دهی؛ آیا ضمیر فاعلی برای بیان مالکیت قبل از اسم است؟",
      hint2Fa:
        "قبل از فعل از ضمیر فاعلی (I, He, She, We, They) و دقیقاً قبل از اسم از صفت ملکی متناظر (my, his, her, our, their) استفاده کن: I → My، She → Her، He → His.",
      finalAnswerFa:
        "نمونهٔ درست: My book / Her name (قبل از اسم، صفت ملکی می‌آید) و She is a nurse (قبل از فعل، ضمیر فاعلی).",
      ruleSummaryFa:
        "صفات ملکی (My, Your, His, Her, Its, Our, Their) مالکیت را نشان می‌دهند و همیشه دقیقاً قبل از اسم می‌آیند؛ ضمیر فاعلی پیش از فعل می‌نشیند.",
    },
  },
  {
    code: "g7-0-3-gender-mismatch-he-she",
    titleFa: "ناسازگاری ضمیر یا صفت ملکی با مرجع (مذکر، مؤنث، شیء یا جمع)",
    signalFa: "جابه‌جایی he/his با she/her یا استفاده از he/she برای شیء به‌جای it/its یا جمع به‌جای مخاطب شما (you).",
    pattern: /^(?:he|his|she|her|it|its|we|our|they|their)$/i,
    hints: {
      hint1Fa:
        "به مرجع جمله توجه کن: آیا دربارهٔ یک آقا، یک خانم، یک شیء/حیوان یا چند نفر صحبت می‌کنیم؟",
      hint2Fa:
        "در جدول صفحه ۴۲ کتاب: برای مذکر مفرد He/His، برای مؤنث مفرد She/Her، برای یک شیء یا حیوان It/Its، برای «ما» We/Our و برای «آن‌ها» They/Their به کار می‌رود.",
      finalAnswerFa:
        "نمونهٔ درست: Ali → He/His، Maryam/Sara → She/Her، a book/cat → It/Its، Ali and I → We/Our.",
      ruleSummaryFa:
        "ضمیر فاعلی و صفت ملکی باید دقیقاً با جنسیت و شمار مرجع خود هماهنگ باشند.",
    },
  },
  {
    code: "g7-0-3-what-keeps-answer",
    titleFa: "باقی گذاشتن عنوان شغل داخل سؤال با What",
    signalFa: "حضور هم‌زمان کلمهٔ پرسشی What و عنوان شغل (مانند a nurse یا a teacher) در جملهٔ پرسشی.",
    pattern: /\bwhat\b/i,
    hints: {
      hint1Fa:
        "وقتی با کلمهٔ پرسشی What دربارهٔ شغل یک نفر سؤال می‌پرسی، آیا خود پاسخ (عنوان شغل) هم باید داخل سؤال باقی بماند؟",
      hint2Fa:
        "طبق نکتهٔ صفحه ۴۲ کتاب، هنگام ساخت سؤال با What، کلمهٔ شغل (مانند a nurse یا a teacher) کاملاً از جملهٔ پرسشی حذف می‌شود.",
      finalAnswerFa:
        "نمونهٔ دقیق منبع: What is she? (پاسخ: She is a nurse.) — بخش مورد پرسش در سؤال حذف می‌شود.",
      ruleSummaryFa:
        "برای پرسش دربارهٔ شغل یا شناسایی با What، کلمهٔ شغل از سؤال حذف می‌شود و فقط در جملهٔ پاسخ می‌آید.",
    },
  },
];

export const G7_0_3_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: جدول دوتایی ضمیر فاعلی (قبل از فعل) ↔ صفت ملکی (قبل از اسم)",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. قبل از فعل (am / is / are) ← ضمیر فاعلی",
      choiceEn: "I / You / He / She / It / We / They",
      cuesFa: "به‌جای اسم فاعل می‌نشیند و پیش از فعل جمله می‌آید",
      exampleEn: "She is a nurse. | They are brothers.",
    },
    {
      conditionFa: "۲. دقیقاً قبل از اسم (book / bag / name) ← صفت ملکی",
      choiceEn: "My / Your / His / Her / Its / Our / Their",
      cuesFa: "مالکیت را نشان می‌دهد و همیشه بلافاصله پیش از اسم می‌آید",
      exampleEn: "My book | Her name | His bag | Their house",
    },
    {
      conditionFa: "۳. پرسش شغل با What (حذف عنوان شغل)",
      choiceEn: "What is + Subject?",
      cuesFa: "شغل در سؤال حذف می‌شود و فقط در جملهٔ پاسخ می‌آید",
      exampleEn: "What is she? -> She is a nurse.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "ضمیر فاعلی قبل از فعل (من)",
      leftFormulaEn: "I am a student.",
      rightTitleFa: "صفت ملکی قبل از اسم (مال من)",
      rightFormulaEn: "My book is blue.",
      noteFa: "نشانگر ساده: بعد از I فعل (am) آمده، اما بعد از My اسم (book) آمده است.",
    },
    {
      leftTitleFa: "ضمیر فاعلی قبل از فعل (او — مذکر)",
      leftFormulaEn: "He is a teacher.",
      rightTitleFa: "صفت ملکی قبل از اسم (مال او — مذکر)",
      rightFormulaEn: "His bag is blue.",
      noteFa: "برای مذکر مفرد، پیش از فعل از He و پیش از اسم از His استفاده می‌کنیم.",
    },
    {
      leftTitleFa: "ضمیر فاعلی قبل از فعل (او — مؤنث)",
      leftFormulaEn: "She is a nurse.",
      rightTitleFa: "صفت ملکی قبل از اسم (مال او — مؤنث)",
      rightFormulaEn: "Her name is Mina.",
      noteFa: "برای مؤنث مفرد، پیش از فعل از She و پیش از اسم از Her استفاده می‌کنیم.",
    },
    {
      leftTitleFa: "ضمیرهای جمع قبل از فعل (ما / آن‌ها)",
      leftFormulaEn: "We / They are students.",
      rightTitleFa: "صفات ملکی جمع قبل از اسم (مال ما / مال آن‌ها)",
      rightFormulaEn: "Our class | Their house",
      noteFa: "برای جمع نیز همین قانون برقرار است: قبل از فعل We/They و قبل از اسم Our/Their.",
    },
  ],
  reinforcementItemIds: ["g7-0-3-ref-1", "g7-0-3-ref-2"],
};
