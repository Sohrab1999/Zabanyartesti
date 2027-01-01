/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g9-2-2] (درس ۲ پایه نهم، صفحات ۴۵ و ۴۶ کتاب).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G9_2_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g9-2-2-using-s-for-inanimate-objects",
    titleFa: "استفاده از 's برای اشیاء بی‌جان به جای of",
    signalFa: "چسباندن 's به اشیاء بی‌جان مثل table's legs، class's door یا house's roof.",
    pattern: /\b(?:table|class|classroom|house|room|street|door|roof|windo[w]|chair|desk)'s\b/i,
    hints: {
      hint1Fa: "آیا table، class و house انسان یا حیوان هستند یا شیء بی‌جان؟",
      hint2Fa: "برای تعلق شیء به شیء از of با ترتیب «the + جزء + of + the + کل» استفاده کنید.",
      finalAnswerFa: "نمونهٔ درست: The legs of the table / The door of the class.",
      ruleSummaryFa: "شیء به شیء -> the + جزء + of + the + کل (هم‌جهت با فارسی).",
    },
  },
  {
    code: "g9-2-2-using-of-for-people",
    titleFa: "استفاده از of برای مالکیت انسان یا حیوان به تقلید از فارسی",
    signalFa: "قرار دادن نام انسان/حیوان پس از of مثل the book of Ali یا the backpack of my sister.",
    pattern: /\bof\s+(?:my\s+|the\s+|his\s+|her\s+)?(?:ali|mina|reza|sara|charles|sister|brother|mother|father|teacher|student|dog|cat)\b/i,
    hints: {
      hint1Fa: "مالک (sister, Ali, dog) انسان یا حیوان است؛ طبق قاعدهٔ کتاب آیا از of برای مالکیت انسان استفاده می‌کنیم؟",
      hint2Fa: "مالک را به ابتدا بیاورید و 's اضافه کنید (برعکس ترتیب فارسی).",
      finalAnswerFa: "نمونهٔ درست: My sister's backpack / Ali's book.",
      ruleSummaryFa: "انسان، حیوان، کشور، سازمان -> مالک + 's + مملوک.",
    },
  },
  {
    code: "g9-2-2-double-s-on-plural-nouns",
    titleFa: "نوشتن 's پس از اسم جمعِ -s-دار",
    signalFa: "وجود s's روی اسم جمع باقاعده مانند Dogs's collars، Sisters's backpacks یا students's books.",
    pattern: /\b(?:dogs|cats|sisters|brothers|teachers|students|boys|girls|friends|parents)'s\b/i,
    hints: {
      hint1Fa: "Dogs، Sisters و students جمع هستند و خودشان در پایان s دارند؛ آیا دوباره s اضافه می‌کنیم؟",
      hint2Fa: "برای اسم جمعِ مختوم به s فقط یک آپاستروف (') پس از s بگذارید.",
      finalAnswerFa: "نمونهٔ درست: Dogs' collars / Sisters' backpacks / the students' books.",
      ruleSummaryFa: "اسم جمعِ مختوم به s -> فقط آپاستروف (') بدون s اضافی.",
    },
  },
  {
    code: "g9-2-2-reversed-order-in-of-or-s",
    titleFa: "برعکس نوشتن ترتیب مالک و مملوک در 's یا of",
    signalFa: "جابه‌جایی مالک و مملوک مانند collar's dog یا the table of the legs.",
    pattern: /\b(?:collar's\s+dog|backpack's\s+sister|book's\s+ali|the\s+table\s+of\s+the\s+legs|the\s+house\s+of\s+the\s+roof|the\s+class\s+of\s+the\s+door)\b/i,
    hints: {
      hint1Fa: "در الگوی 's اول «مالک» می‌آید و در الگوی of اول «جزء/مملوک» می‌آید.",
      hint2Fa: "جای دو اسم را جابه‌جا کنید تا ترتیب با الگو هماهنگ شود.",
      finalAnswerFa: "نمونهٔ درست: Dog's collar / the legs of the table.",
      ruleSummaryFa: "'s -> مالک + 's + مملوک | of -> the + جزء + of + the + کل.",
    },
  },
];

export const G9_2_2_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: تقابل 's (انسان/حیوان/مفرد و جمع) در برابر of (اشیاء)",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. مالک انسان، حیوان، کشور یا سازمان (مفرد)",
      choiceEn: "Owner + 's + Noun (reversed from Persian)",
      cuesFa: "برای اسم مفرد مختوم به s (مثل Charles)، هر دو شکل Charles's و Charles' پذیرفتنی است",
      exampleEn: "Dog's collar / Sister's backpack / Ali's book / Iran's history",
    },
    {
      conditionFa: "۲. مالک جمعِ مختوم به -s",
      choiceEn: "Plural Owner (ends in -s) + ' + Noun (NO extra s)",
      cuesFa: "جای آپاستروف نشان می‌دهد یک مالک داریم یا چند مالک",
      exampleEn: "Dogs' collars / Sisters' backpacks / the students' books",
    },
    {
      conditionFa: "۳. تعلق شیء به شیء بی‌جان",
      choiceEn: "the + Part + of + the/that + Whole",
      cuesFa: "هم‌جهت با فارسی؛ هرگز برای مالکیت انسان از of استفاده نمی‌کنیم",
      exampleEn: "the name of that street / the roof of the house / the door of the class / the legs of the table",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "مالک مفرد در برابر مالک جمع",
      leftFormulaEn: "Sister's backpack / Dog's collar",
      rightTitleFa: "اسم جمعِ -s-دار (فقط آپاستروف)",
      rightFormulaEn: "Sisters' backpacks / Dogs' collars (NOT Sisters's)",
      noteFa: "در جمعِ مختوم به s تنها آپاستروف (') قرار می‌گیرد.",
    },
    {
      leftTitleFa: "انسان و حیوان با 's (برعکس فارسی)",
      leftFormulaEn: "Ali's book / my sister's backpack",
      rightTitleFa: "خطای رایج of برای انسان",
      rightFormulaEn: "NOT the book of Ali / NOT the backpack of my sister",
      noteFa: "برای انسان و حیوان همیشه از 's استفاده می‌کنیم و مالک اول می‌آید.",
    },
    {
      leftTitleFa: "شیء به شیء با of (هم‌جهت با فارسی)",
      leftFormulaEn: "the legs of the table / the door of the class",
      rightTitleFa: "خطای 's برای اشیاء بی‌جان یا ترتیب معکوس",
      rightFormulaEn: "NOT the table's legs / NOT the table of the legs",
      noteFa: "در ساختار of ابتدا جزء/مملوک و سپس of و شیء کل می‌آید.",
    },
  ],
  reinforcementItemIds: ["g9-2-2-ref-1", "g9-2-2-ref-2"],
};
