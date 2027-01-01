/**
 * قوانین ۳گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی جدول سه‌حالتهٔ خانم‌ها (`Mrs. / Miss / Ms.`) مبحث `[g7-1-3]`.
 * خلوص کامل LTR در تمام فرمول‌های انگلیسی و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_1_3_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-1-3-mr-mrs-confusion",
    titleFa: "اشتباه گرفتن لقب آقایان (Mr.) با القاب خانم‌ها (Mrs. / Miss / Ms.)",
    signalFa: "به کار بردن Mr. برای خانم‌ها (مانند She is Mr. Karimi) یا آوردن Mrs. / Miss / Ms. برای آقایان (مانند He is Mrs. Kamali).",
    pattern:
      /\b(?:he(?:'s|\s+is)\s+(?:my\s+\w+\s+)?(?:mrs|miss|ms)\.?|she(?:'s|\s+is)\s+(?:my\s+\w+\s+)?mr\.?)\b/i,
    hints: {
      hint1Fa:
        "اول جنسیت شخص جمله را بررسی کن: آیا دربارهٔ یک آقا (He / father / uncle) صحبت می‌کنیم یا یک خانم (She / mother / aunt)؟",
      hint2Fa:
        "در جدول صفحه ۵۰ کتاب، برای همهٔ آقایان (چه مجرد و چه متأهل) فقط یک لقب وجود دارد: Mr.؛ اما Mrs.، Miss و Ms. مخصوص خانم‌ها هستند.",
      finalAnswerFa:
        "نمونهٔ درست: He is my teacher Mr. Kamali. | She is my teacher Mrs. Kamali. | This is Mr. Ahmadi.",
      ruleSummaryFa:
        "قانون جنسیت القاب احترام: همهٔ آقایان -> Mr. | خانم‌ها -> یکی از سه لقب Mrs. (متأهل)، Miss (مجرد) یا Ms. (نامشخص).",
    },
  },
  {
    code: "g7-1-3-miss-mrs-ms-confusion",
    titleFa: "خلط میان سه لقب خانم‌ها (Mrs. متأهل / Miss مجرد / Ms. نامشخص)",
    signalFa: "به کار بردن Mrs. برای خانم مجرد یا وضعیت تأهل نامشخص، یا آوردن Miss / Ms. وقتی متأهل بودن خانم در متن مشخص است.",
    pattern:
      /\b(?:mrs\.?\s+[a-z]+\s+is\s+(?:a\s+)?single|miss\.?\s+[a-z]+\s+is\s+married)\b/i,
    hints: {
      hint1Fa:
        "در متن دنبال نشانهٔ وضعیت تأهل بگرد: آیا گفته شده ازدواج کرده (married)، مجرد است (single)، یا اطلاعی نداریم (new / do not know)؟",
      hint2Fa:
        "جدول سه‌حالتهٔ خانم‌ها در صفحه ۵۰ را تطبیق بده: خانم متأهل -> Mrs. | خانم مجرد -> Miss (یا Miss.) | وضعیت تأهل نامشخص -> Ms.",
      finalAnswerFa:
        "نمونهٔ درست: Mrs. Karimi is married. | Miss Rezaei is single. | Ms. Mohammadi is our new principal.",
      ruleSummaryFa:
        "جدول سه‌حالتهٔ خانم‌ها: متأهل -> Mrs. | مجرد -> Miss (در کتاب Miss.) | وضعیت تأهل نامشخص -> Ms.",
    },
  },
  {
    code: "g7-1-3-title-after-name",
    titleFa: "قرار دادن لقب احترام بعد از نام خانوادگی به‌جای پیش از آن",
    signalFa: "نوشتن لقب پس از نام خانوادگی مانند Karimi Mr. یا Kamali Mrs. به‌جای ترتیب درست انگلیسی Mr. Karimi و Mrs. Kamali.",
    pattern:
      /\b(?:ahmadi|karimi|kamali|alavi|rezaei|naderi|mohammadi|tabatabaei)\s+(?:mr|mrs|miss|ms)\.?(?:\s|$|[.,!?])/i,
    hints: {
      hint1Fa:
        "به جایگاه لقب در جمله دقت کن: در انگلیسی لقب احترام پیش از نام خانوادگی می‌آید یا بعد از آن؟",
      hint2Fa:
        "برخلاف برخی عبارت‌های فارسی، در انگلیسی لقب احترام همیشه دقیقاً قبل از نام خانوادگی (یا نام کامل) قرار می‌گیرد و با حرف بزرگ شروع می‌شود.",
      finalAnswerFa:
        "نمونهٔ درست: Mr. Karimi | She is my teacher Mrs. Kamali. (نه Karimi Mr. و نه Kamali Mrs.).",
      ruleSummaryFa:
        "ترتیب ثابت القاب احترام در انگلیسی همیشه «لقب + نام خانوادگی» است: Mr. / Mrs. / Miss / Ms. + Last Name.",
    },
  },
];

export const G7_1_3_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: جدول سه‌حالتهٔ خانم‌ها (Mrs. / Miss / Ms.) در برابر Mr. و جایگاه دقیق لقب",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. خانم متأهل (می‌دانیم ازدواج کرده است — married)",
      choiceEn: "Mrs. + Last Name",
      cuesFa: "وقتی در جمله نشانهٔ ازدواج (married / aunt / mother با تصریح تأهل) وجود دارد، از Mrs. استفاده کن",
      exampleEn: "Mrs. Karimi is married.",
    },
    {
      conditionFa: "۲. خانم مجرد (ازدواج نکرده است — single)",
      choiceEn: "Miss / Miss. + Last Name",
      cuesFa: "برای خانم مجرد از Miss استفاده می‌شود و در آزمون هر دو نگارش Miss و Miss. (چاپ کتاب) پذیرفته می‌شوند",
      exampleEn: "Miss Rezaei is a single teacher.",
    },
    {
      conditionFa: "۳. خانم با وضعیت تأهل نامشخص (اطلاعی نداریم — new / unknown)",
      choiceEn: "Ms. + Last Name",
      cuesFa: "هرگاه ندانیم خانمی مجرد است یا متأهل (مانند معلم یا مدیر جدید)، همیشه Ms. را انتخاب کن",
      exampleEn: "Ms. Mohammadi is our new principal.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "آقایان (مجرد یا متأهل — تنها یک لقب)",
      leftFormulaEn: "Mr. Ahmadi",
      rightTitleFa: "خانم‌های متأهل (married)",
      rightFormulaEn: "Mrs. Karimi",
      noteFa: "برای آقایان وضعیت تأهل تفاوتی ایجاد نمی‌کند و همیشه Mr. به کار می‌رود.",
    },
    {
      leftTitleFa: "خانم مجرد (single)",
      leftFormulaEn: "Miss Rezaei",
      rightTitleFa: "خانم با تأهل نامشخص (unknown)",
      rightFormulaEn: "Ms. Mohammadi",
      noteFa: "در نبود اطلاعات دربارهٔ تأهل، حدس نزنید و مستقیم از Ms. استفاده کنید.",
    },
    {
      leftTitleFa: "جایگاه صحیح لقب (پیش از نام خانوادگی)",
      leftFormulaEn: "Mr. Karimi / Mrs. Kamali",
      rightTitleFa: "جایگاه نادرست (پس از نام خانوادگی)",
      rightFormulaEn: "NOT Karimi Mr. / NOT Kamali Mrs.",
      noteFa: "لقب احترام همیشه پیش از نام خانوادگی قرار می‌گیرد و با حرف بزرگ M آغاز می‌شود.",
    },
    {
      leftTitleFa: "پذیرش نگارش معیار و چاپی کتاب",
      leftFormulaEn: "Miss = Miss.",
      rightTitleFa: "پذیرش با نقطه و بدون نقطه در تمرین",
      rightFormulaEn: "Mr. = Mr | Ms. = Ms",
      noteFa: "در جدول صفحه ۵۰ کتاب Miss. با نقطه چاپ شده، اما در تمرین‌ها هر دو شکل با نقطه و بدون نقطه درست‌اند.",
    },
  ],
  reinforcementItemIds: ["g7-1-3-ref-1", "g7-1-3-ref-2"],
};
