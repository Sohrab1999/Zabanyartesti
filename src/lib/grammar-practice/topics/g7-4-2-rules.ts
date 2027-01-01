/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی سؤالی کردن `to be`، پاسخ کوتاه و مالکیت `'s` مبحث `[g7-4-2]`.
 * خلوص کامل LTR در تمام فرمول‌های انگلیسی و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_4_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-4-2-no-inversion",
    titleFa: "جابه‌جا نکردن فاعل و فعل to be هنگام ساخت جملهٔ پرسشی",
    signalFa: "باقی ماندن فعل is/am/are پس از فاعل در جملهٔ سؤالی (مانند That is your father? یا This is Ali's brother?).",
    pattern: /^(?:this|that|he|she|ali|reza)\s+(?:is|are|am)\b.+\?$/i,
    hints: {
      hint1Fa:
        "در انگلیسی برای سؤالی کردن جملهٔ دارای am، is یا are چه تغییری در جایگاه فعل می‌دهیم؟",
      hint2Fa:
        "فعل to be (مانند is) را به ابتدای جمله و دقیقاً قبل از فاعل (مانند that یا this) منتقل کن.",
      finalAnswerFa:
        "نمونهٔ درست: That is your father. -> Is that your father? | This is Ali's brother. -> Is this Ali's brother?",
      ruleSummaryFa:
        "قانون سؤالی کردن to be: انتقال am / is / are به ابتدای جمله پیش از فاعل (Is / Are + Subject ... ?).",
    },
  },
  {
    code: "g7-4-2-contracted-positive-short-answer",
    titleFa: "مخفف کردن فعل to be در پاسخ کوتاه مثبت",
    signalFa: "نوشتن شکل مخفف بعد از Yes, در پاسخ کوتاه مثبت (مانند Yes, she's.، Yes, he's. یا Yes, I'm.).",
    pattern: /^(?:yes\s*,?\s*)?(?:i'm|he's|she's|it's|we're|you're|they're|my\s+mother's|her's)\s*[.!]?$/i,
    hints: {
      hint1Fa:
        "در پاسخ کوتاه مثبت (Yes, ...) آیا می‌توانیم فعل to be را مخفف کنیم؟",
      hint2Fa:
        "بعد از Yes, و ضمیر فاعلی، همیشه شکل کامل فعل (is / am / are) را بنویس و مخفف نکن.",
      finalAnswerFa:
        "نمونهٔ درست: Yes, she is. | Yes, he is. | Yes, I am. (در پاسخ کوتاه منفی مخفف مجاز است: No, she isn't.)",
      ruleSummaryFa:
        "قانون طلایی پاسخ کوتاه مثبت: Yes, + ضمیر فاعلی + شکل کامل am / is / are (هرگز مخفف نشود).",
    },
  },
  {
    code: "g7-4-2-noun-instead-of-pronoun-in-short-answer",
    titleFa: "تکرار اسم یا انتخاب ضمیر نادرست در پاسخ کوتاه",
    signalFa: "نوشتن اسم سؤال به‌جای ضمیر فاعلی (مانند Yes, my mother is. یا Yes, Ali is.) یا ناهماهنگی جنسیت ضمیر.",
    pattern: /^yes\s*,?\s+(?:my\s+mother|your\s+mother|my\s+father|your\s+father|ali|reza|sara|student)\s+is\b/i,
    hints: {
      hint1Fa:
        "در پاسخ کوتاه به جای تکرار نام یا اسمِ داخل سؤال، از چه نوع کلمه‌ای استفاده می‌کنیم؟",
      hint2Fa:
        "اسم را حذف کن و ضمیر فاعلی هم‌جنس آن را بگذار: your mother -> she، your father / Ali / Reza -> he، book -> it.",
      finalAnswerFa:
        "نمونهٔ درست: Is that your mother? — Yes, she is. | Is Reza a doctor? — Yes, he is.",
      ruleSummaryFa:
        "قانون ضمیر در پاسخ کوتاه: your mother -> she | your father / Reza -> he | book -> it (هرگز اسم تکرار نشود).",
    },
  },
  {
    code: "g7-4-2-possessive-reversed",
    titleFa: "ترتیب معکوس فارسی یا نبود 's در مالکیت جانداران",
    signalFa: "قرار دادن شیء یا نسبت پیش از مالک (مانند book's Ali یا dog's Sara) یا حذف آپاستروف 's.",
    pattern: /\b(?:book|dog|brother|sister)'s\s+(?:ali|sara|reza)|\b(?:alis|saras)\s+(?:book|dog|brother)\b/i,
    hints: {
      hint1Fa:
        "طبق الگوی صفحه ۷۳ «جاندار + 's + شیء یا نسبت»، کدام کلمه باید اول بیاید؟",
      hint2Fa:
        "ابتدا نام مالک جاندار (مانند Ali یا Sara) را همراه با 's بنویس و سپس شیء یا نسبت (book / dog / brother) را بیاور.",
      finalAnswerFa:
        "نمونهٔ درست: Ali's brother (برادر علی) | Ali's dog (سگ علی) | Ali's book (کتاب علی) | Sara's dog (سگ سارا).",
      ruleSummaryFa:
        "فرمول مالکیت جانداران: مالک جاندار + 's + شیء یا نسبت (Owner + 's + Noun).",
    },
  },
];

export const G7_4_2_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: الگوی دوسطری سؤالی کردن و پاسخ کوتاه مثبت + مالکیت جانداران با 's",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. ساخت سؤال بله/خیر با فعل to be",
      choiceEn: "Is / Are + Subject ... ?",
      cuesFa: "فعل am / is / are به ابتدای جمله و قبل از فاعل منتقل می‌شود",
      exampleEn: "Is that your father?",
    },
    {
      conditionFa: "۲. پاسخ کوتاه مثبت (ضمیر فاعلی + شکل کامل فعل)",
      choiceEn: "Yes, Pronoun + is / am / are.",
      cuesFa: "اسم به ضمیر تبدیل می‌شود و در پاسخ کوتاه مثبت هرگز مخفف نمی‌کنیم",
      exampleEn: "Yes, she is. / Yes, I am.",
    },
    {
      conditionFa: "۳. نسبت دادن شیء، حیوان یا خویشاوند به جاندار",
      choiceEn: "Owner + 's + Noun",
      cuesFa: "ابتدا نام مالک جاندار با 's و سپس نسبت یا شیء می‌آید",
      exampleEn: "Ali's brother / Ali's dog / Ali's book",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "سؤال درست با انتقال to be",
      leftFormulaEn: "Is that your father?",
      rightTitleFa: "الگوی نادرست بدون جابه‌جایی",
      rightFormulaEn: "NOT That is your father?",
      noteFa: "برای سؤالی کردن کافی است فعل is/am/are را به اول جمله قبل از فاعل بیاوریم.",
    },
    {
      leftTitleFa: "پاسخ کوتاه مثبت درست (ضمیر + کامل)",
      leftFormulaEn: "Yes, she is. / No, she isn't.",
      rightTitleFa: "تلهٔ مخفف یا تکرار اسم",
      rightFormulaEn: "NOT Yes, she's. / NOT Yes, my mother is.",
      noteFa: "در پاسخ کوتاه مثبت مخفف کردن مجاز نیست و اسم سؤال باید به ضمیر (he/she/it) تبدیل شود.",
    },
    {
      leftTitleFa: "مالکیت جانداران (ترتیب انگلیسی)",
      leftFormulaEn: "Ali's book / Sara's dog",
      rightTitleFa: "ترتیب معکوس فارسی",
      rightFormulaEn: "NOT book's Ali / NOT dog's Sara",
      noteFa: "برخلاف فارسی، در انگلیسی ابتدا مالک جاندار با 's و بعد اسم مملوک می‌آید.",
    },
  ],
  reinforcementItemIds: ["g7-4-2-ref-1", "g7-4-2-ref-2"],
};
