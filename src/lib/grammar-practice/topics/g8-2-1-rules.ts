/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g8-2-1] (صفحهٔ ۲۴).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G8_2_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g8-2-1-missing-s-for-singular-name",
    titleFa: "حذف پسوند -s/-es/-ies از فعل برای فاعل مفرد سوم شخص",
    signalFa: "به کار بردن فعل ساده بدون -s برای فاعل مفرد (مانند Ali take یا A bird fly به جای takes / flies).",
    pattern: /\b(?:ali|sara|reza|he|she|it|a\s+bird|my\s+friend)\s+(?:takes?\s+not|take|read|cry|fly|study|play|work)\b/i,
    hints: {
      hint1Fa: "به فاعل جمله (مانند Ali یا A bird یا Sara) نگاه کنید؛ می‌توانیم کدام ضمیر (he/she/it یا they) را جایش بگذاریم؟",
      hint2Fa: "چون فاعل سوم شخص مفرد (he/she/it) است، در زمان حال ساده به پایان فعل -s یا -es/-ies اضافه کنید.",
      finalAnswerFa: "نمونهٔ درست: Ali takes a shower every day. / Sara studies in the evening.",
      ruleSummaryFa: "ترازوی حال ساده: فاعل مفرد (Ali / he / she / a bird) = فعل دارای -s / -es / -ies.",
    },
  },
  {
    code: "g8-2-1-adding-s-to-plural-subject-verb",
    titleFa: "افزودن -s/-ies به فعل برای فاعل جمع یا ضمیر I",
    signalFa: "آوردن فعل -s دار پس از اسم جمع یا ضمیر I/you/we/they (مانند Birds flies، Babies cries یا I reads).",
    pattern: /\b(?:birds|babies|cats|students|i|you|we|they)\s+(?:usually\s+)?(?:takes|reads|cries|flies|drinks|studies|plays|works|rises)\b/i,
    hints: {
      hint1Fa: "فاعل‌هایی مانند Birds و Babies و ضمایر I/you/we/they مفرد هستند یا جمع / اول‌شخص؟",
      hint2Fa: "وقتی فاعل اسم جمع (مثل Birds = they) یا ضمیر I/you/we/they است، فعل به صورت ساده می‌آید و -s نمی‌گیرد.",
      finalAnswerFa: "نمونهٔ درست: Birds fly. / Babies cry. / I usually read the newspaper.",
      ruleSummaryFa: "ترازوی حال ساده: فاعل جمع (Birds / Babies / they) یا I/you/we = فعل ساده بدون -s.",
    },
  },
  {
    code: "g8-2-1-present-continuous-for-habit",
    titleFa: "کاربرد نادرست حال استمراری برای عادت روزانه یا حقیقت طبیعی",
    signalFa: "استفاده از am/is/are + V-ing در کنار نشانه‌های عادت روزانه (every day / usually) یا حقایق عمومی.",
    pattern: /\b(?:am|is|are|'m|'s|'re)\s+(?:usually\s+|always\s+)?[a-z]+ing\b|^[a-z]+ing$/i,
    hints: {
      hint1Fa: "نشانه‌های every day / usually یا حقایق عمومی طبیعت دربارهٔ «همین لحظه» هستند یا «عادت و حقیقت همیشگی»؟",
      hint2Fa: "برای بیان عادات روزانه و حقایق طبیعی از زمان حال ساده استفاده می‌کنیم، نه حال استمراری (am/is/are + V-ing).",
      finalAnswerFa: "نمونهٔ درست: Ali takes a shower every day. / Birds fly.",
      ruleSummaryFa: "قانون ص ۲۴: عادات روزانه (every day / usually) و حقایق طبیعی فقط با حال ساده بیان می‌شوند.",
    },
  },
  {
    code: "g8-2-1-usually-after-verb",
    titleFa: "جا‌به‌جایی جایگاه قید usually پس از فعل یا خطای تبدیل y به ies",
    signalFa: "آوردن قید تکرار usually بعد از فعل اصلی (I read usually) یا ننوشتن ies در پایان افعالی مانند study/fly.",
    pattern: /\b(?:take|takes|read|reads|study|studies|drink|drinks)\s+(?:usually|always|often)\b|\b(?:studys|flys|crys)\b/i,
    hints: {
      hint1Fa: "جایگاه قید تکرار (usually) نسبت به فعل اصلی جمله کجاست و حرف y پس از صامت چطور جمع/صرف می‌شود؟",
      hint2Fa: "قید usually پیش از فعل اصلی می‌آید (I usually read) و در سوم شخص مفرد افعالی مثل study/fly حرف y به ies تبدیل می‌شود.",
      finalAnswerFa: "نمونهٔ درست: I usually read the newspaper in the morning. / Sara studies in the evening.",
      ruleSummaryFa: "جایگاه قید: فاعل + usually + فعل اصلی؛ و در سوم شخص مفرد صامت + y به ies تبدیل می‌شود.",
    },
  },
];

export const G8_2_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: ترازوی -s در حال ساده، عادت در برابر استمراری و جایگاه usually",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. فاعل مفرد سوم شخص (Ali / he / she / A bird)",
      choiceEn: "Singular Subject + Verb-s / -es / -ies",
      cuesFa: "وقتی فاعل مفرد و بی‌جمع است، روی فعل نشانهٔ سوم شخص (-s/-es/-ies) بگذار",
      exampleEn: "Ali takes a shower every day.",
    },
    {
      conditionFa: "۲. فاعل جمع یا I / you / we / they (Birds / Babies)",
      choiceEn: "Plural Subject or I/you/we/they + Base Verb",
      cuesFa: "وقتی اسم فاعل جمع است (-s دارد) یا فاعل I/we/they است، فعل ساده و بدون -s می‌ماند",
      exampleEn: "Birds fly. / Babies cry.",
    },
    {
      conditionFa: "۳. جایگاه قید تکرار usually و نشانهٔ عادت every day",
      choiceEn: "Subject + usually + Simple Present Verb",
      cuesFa: "قید usually قبل از فعل اصلی می‌آید و با every day/usually از حال استمراری پرهیز کن",
      exampleEn: "I usually read the newspaper in the morning.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "فاعل مفرد + فعل دارای -s",
      leftFormulaEn: "Ali takes / A bird flies",
      rightTitleFa: "حذف -s برای فاعل مفرد یا افزودن آن به جمع",
      rightFormulaEn: "NOT Ali take / NOT Birds flies",
      noteFa: "در اسم باقاعده، یا فاعل علامت جمع دارد (Birds fly) یا فعل علامت سوم شخص می‌گیرد (A bird flies).",
    },
    {
      leftTitleFa: "عادت روزانه با حال ساده (صفحهٔ ۲۴)",
      leftFormulaEn: "Ali takes a shower every day.",
      rightTitleFa: "استفاده از حال استمراری برای عادت روزانه",
      rightFormulaEn: "NOT Ali is taking a shower every day.",
      noteFa: "با every day و usually کار روتین بیان می‌شود، بنابراین زمان جمله حال ساده است.",
    },
    {
      leftTitleFa: "جایگاه درست قید usually پیش از فعل اصلی",
      leftFormulaEn: "I usually read the newspaper.",
      rightTitleFa: "آوردن usually بعد از فعل اصلی",
      rightFormulaEn: "NOT I read usually the newspaper.",
      noteFa: "طبق مثال ص ۲۴ کتاب، usually دقیقاً پیش از فعل اصلی (read) قرار می‌گیرد.",
    },
  ],
  reinforcementItemIds: ["g8-2-1-ref-1", "g8-2-1-ref-2"],
};
