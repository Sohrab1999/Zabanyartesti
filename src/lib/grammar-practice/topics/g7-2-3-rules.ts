/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی `Student's name ↔ Students' names` مبحث `[g7-2-3]`.
 * خلوص کامل LTR در تمام فرمول‌های انگلیسی و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_2_3_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-2-3-possessive-order-persian",
    titleFa: "ترتیب معکوس فارسی در مالکیت جانداران",
    signalFa: "قرار دادن اسم مملوک پیش از مالک (مانند name's Ali، book's Ali، name's teacher یا class's teachers).",
    pattern: /\b(?:name|book|bag|pen|class|room|school)(?:'s|s')\s+(?:ali|sara|reza|teacher|teachers|student|students|boy|boys)\b/i,
    hints: {
      hint1Fa:
        "در مالکیت انگلیسی (برعکس فارسی)، کدام اسم اول می‌آید: مالک جاندار یا اسم مملوک؟",
      hint2Fa:
        "ابتدا نام مالک را با 's بنویس و سپس اسم مملوک (مانند book، name یا pen) را پس از آن قرار بده.",
      finalAnswerFa:
        "نمونهٔ درست: Ali's book (کتاب علی) | teacher's name (اسم معلم) | Reza's pen (خودکار رضا).",
      ruleSummaryFa:
        "فرمول مالکیت انگلیسی: مالک جاندار + 's + اسم مملوک (Owner + 's + Noun — برعکس فارسی).",
    },
  },
  {
    code: "g7-2-3-plural-apostrophe-position",
    titleFa: "جایگاه نادرست آپاستروف یا s اضافه در مالکیت مفرد و جمع",
    signalFa: "نوشتن students's یا teachers's، به کار بردن شکل مفرد student's برای جمع، یا حذف آپاستروف مالکیت.",
    pattern: /\b(?:students|teachers|boys|girls|alis|rezas)'s\b|\bstudent\s+names'\b/i,
    hints: {
      hint1Fa:
        "بررسی کن مالک یک نفر است یا چند نفر؛ اگر اسم جمع خودش s دارد، آیا دوباره s اضافه می‌کنیم؟",
      hint2Fa:
        "برای مالک مفرد از 's (مانند student's و Ali's) و برای مالک جمعِ s-دار فقط از آپاستروف پس از s (مانند students' و teachers') استفاده کن.",
      finalAnswerFa:
        "نمونهٔ درست: Student's name (اسم یک دانش‌آموز) در برابر Students' names (اسامی دانش‌آموزان) و teachers' class.",
      ruleSummaryFa:
        "مالک مفرد: Owner's + Noun | مالک جمعِ s-دار: Owners' + Noun (هرگز s's ننویسید).",
    },
  },
  {
    code: "g7-2-3-too-misplaced",
    titleFa: "جایگاه نادرست یا املای غلط کلمهٔ too در پایان جمله",
    signalFa: "آوردن too در ابتدای یا میانهٔ عبارت آشنایی (Too nice to meet you.) یا نوشتن two / to به‌جای too.",
    pattern: /^too\s+(?:nice|glad|pleased)\b|\bnice\s+too\s+meet\b|\b(?:two|to|do)\s*\.?$/i,
    hints: {
      hint1Fa:
        "کلمهٔ too به معنای «هم / همچنین» در پاسخ آشنایی دقیقاً در کدام قسمت جمله قرار می‌گیرد؟",
      hint2Fa:
        "ابتدا کل عبارت Nice to meet you را کامل بنویس و در انتهای جمله ویرگول و too (با دو حرف o) اضافه کن.",
      finalAnswerFa:
        "نمونهٔ درست: Nice to meet you, too. | I am a student, and my sister is a student, too.",
      ruleSummaryFa:
        "کلمهٔ too به معنای «همچنین» همیشه با دو حرف o و در انتهای جمله می‌آید (پس از ویرگول).",
    },
  },
  {
    code: "g7-2-3-he-she-title-clash",
    titleFa: "ناهماهنگی جنسیت ضمیر He/She با لقب یا نام شخص",
    signalFa: "به‌کار بردن He برای خانم‌ها و القاب Mrs./Ms./Miss یا She برای آقایان و لقب Mr. (مانند He is Mrs. Kamali.).",
    pattern: /\bhe\s+is\b[^.?!]*\b(?:mrs\.?|ms\.?|miss\.?|sara|sister)\b|\bshe\s+is\b[^.?!]*\b(?:mr\.?|ali|brother)\b/i,
    hints: {
      hint1Fa:
        "به نام شخص یا لقب او (Mr. در برابر Mrs. / Ms.) دقت کن؛ این شخص آقا است یا خانم؟",
      hint2Fa:
        "برای آقایان و لقب Mr. همیشه ضمیر He و برای خانم‌ها و القاب Mrs. / Ms. همیشه ضمیر She را انتخاب کن.",
      finalAnswerFa:
        "نمونهٔ درست: He is my teacher Mr. Kamali. | She is my teacher Mrs. / Ms Kamali.",
      ruleSummaryFa:
        "هم‌جنسی ضمیر و لقب: Mr. / brother / Ali -> He | Mrs. / Ms. / sister / Sara -> She.",
    },
  },
];

export const G7_2_3_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: مقایسهٔ Student's name در برابر Students' names و ترتیب مالکیت انگلیسی",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. مالک مفرد (یک شخص — اول مالک، سپس مملوک)",
      choiceEn: "Owner + 's + Noun",
      cuesFa: "برای یک شخص جاندار آپاستروف پیش از s می‌آید",
      exampleEn: "Student's name",
    },
    {
      conditionFa: "۲. مالک جمعِ s-دار (چند نفر — بدون s دوم)",
      choiceEn: "Owners' + Noun",
      cuesFa: "وقتی اسم جمع خودش s دارد، فقط آپاستروف پس از s قرار می‌گیرد",
      exampleEn: "Students' names",
    },
    {
      conditionFa: "۳. پاسخ محترمانه با too در انتهای جمله",
      choiceEn: "... to meet you, too.",
      cuesFa: "کلمهٔ too با دو حرف o همیشه در پایان عبارت آشنایی می‌آید",
      exampleEn: "Nice to meet you, too.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "مالک مفرد ('s)",
      leftFormulaEn: "Student's name",
      rightTitleFa: "مالک جمعِ s-دار (s')",
      rightFormulaEn: "Students' names (NOT Students's)",
      noteFa: "در جمعِ s-دار هرگز s دوم اضافه نمی‌شود و آپاستروف دقیقاً بعد از s جمع می‌آید.",
    },
    {
      leftTitleFa: "ترتیب درست مالکیت انگلیسی",
      leftFormulaEn: "Ali's book",
      rightTitleFa: "ترتیب نادرست فارسی",
      rightFormulaEn: "NOT book's Ali",
      noteFa: "در انگلیسی همیشه ابتدا نام مالک و سپس اسم مملوک نوشته می‌شود.",
    },
    {
      leftTitleFa: "مالکیت 's (متعلق به)",
      leftFormulaEn: "Ali's book (possessive)",
      rightTitleFa: "مخفف فعل is ('s)",
      rightFormulaEn: "He's a teacher (He is)",
      noteFa: "پیش از اسم شیء/نسبت نشانهٔ مالکیت است، اما در He's / She's مخفف فعل is است.",
    },
  ],
  reinforcementItemIds: ["g7-2-3-ref-1", "g7-2-3-ref-2"],
};
