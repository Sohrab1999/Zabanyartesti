/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g9-3-1] (درس ۳ پایه نهم، صفحات ۵۷ تا ۵۹ کتاب).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G9_3_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g9-3-1-changing-y-after-vowel",
    titleFa: "تغییر اشتباه y پس از حرف صدادار یا تبدیل نکردن y پس از بی‌صدا به ies",
    signalFa: "نوشتن plaies به جای plays یا نوشتن worrys و trys به جای worries و tries.",
    pattern: /\b(?:plaies|staies|buies|enjoies|saies|paies|worrys|trys|studys|crys|flys)\b/i,
    hints: {
      hint1Fa: "به حرفِ درست قبل از y نگاه کنید: صدادار (a, e, i, o, u) است یا بی‌صدا؟",
      hint2Fa: "پس از حرف صدادار y ثابت می‌ماند و فقط s می‌گیرد؛ پس از بی‌صدا y به ie تبدیل و سپس s اضافه می‌شود.",
      finalAnswerFa: "نمونهٔ درست: play -> plays | worry -> worries | try -> tries.",
      ruleSummaryFa: "صدا‌دار + y -> ys (plays) | بی‌صدا + y -> ies (worries).",
    },
  },
  {
    code: "g9-3-1-missing-es-after-sh-ch-o-x",
    titleFa: "جا انداختن e و نوشتن s تنها پس از o، sh، ch، ss، x یا z",
    signalFa: "نوشتن washs، watchs، dos، gos، fixs یا passs به جای شکل صحیح با -es.",
    pattern: /\b(?:washs|watchs|dos|gos|go's|fixs|passs|misss|brushs|pushs|teachs|catchs)\b/i,
    hints: {
      hint1Fa: "این فعل به یکی از نشانه‌های o، sh، ch، ss، x یا z ختم می‌شود.",
      hint2Fa: "برای تلفظ و املای درست در سوم شخص مفرد باید es اضافه کنیم، نه s تنها.",
      finalAnswerFa: "نمونهٔ درست: do -> does | wash -> washes | go -> goes | watch -> watches.",
      ruleSummaryFa: "پایان فعل با o, sh, ch, ss, x, z -> افزودن -es در سوم شخص مفرد.",
    },
  },
  {
    code: "g9-3-1-s-retained-with-does",
    titleFa: "نگه داشتن s/es/ies روی فعل اصلی همراه با does یا doesn't",
    signalFa: "نوشتن جملاتی مثل Does he speaks? یا She doesn't plays football.",
    pattern: /\b(?:does|doesn't|does\s+not)\s+(?:(?:he|she|it|ali|mina|reza|sara|colin)\s+)?(?:speaks|worries|washes|plays|goes|does|tries|studies|fixes|watches|likes|leaves)\b/i,
    hints: {
      hint1Fa: "در این جمله فعل کمکی does یا doesn't خودِ نشانهٔ سوم شخص مفرد را به دوش می‌کشد.",
      hint2Fa: "پس از do/does و don't/doesn't فعل اصلی همیشه باید به شکل ساده (بدون s/es/ies) بیاید.",
      finalAnswerFa: "نمونهٔ درست: Does he speak? / He does not speak. / She doesn't play.",
      ruleSummaryFa: "منفی و سوالی با does/doesn't -> فعل اصلی ساده و بدون s/es/ies.",
    },
  },
  {
    code: "g9-3-1-missing-third-person-s",
    titleFa: "فراموش کردن s/es/ies در جملهٔ مثبت سوم شخص مفرد (he / she / it)",
    signalFa: "نوشتن He play football یا She wash the dishes بدون پایانهٔ سوم شخص مفرد.",
    pattern: /\b(?:he|she|it)\s+(?:(?:always|usually|often|sometimes|rarely|never)\s+)?(?:play|wash|worry|try|study|speak|like|leave|go|fix|watch)\b/i,
    hints: {
      hint1Fa: "فاعل جمله سوم شخص مفرد (he / she / it) است و جمله مثبت است.",
      hint2Fa: "در زمان حال ساده مثبت برای he/she/it باید s، es یا ies به فعل اصلی اضافه کنیم.",
      finalAnswerFa: "نمونهٔ درست: He plays football / She washes / He speaks.",
      ruleSummaryFa: "he / she / it (مثبت) -> فعل + s/es/ies.",
    },
  },
];

export const G9_3_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: صرف حال ساده، املای s/es/ies و کاربرد قیدهای تکرار",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. جملهٔ مثبت با فاعل I / you / we / they",
      choiceEn: "Subject + Simple Verb (no -s)",
      cuesFa: "منفی با do not / don't و سوالی با Do در ابتدا",
      exampleEn: "I speak / I do not speak / Do I speak?",
    },
    {
      conditionFa: "۲. جملهٔ مثبت با فاعل he / she / it",
      choiceEn: "Subject + Verb (+s / +es / -ies)",
      cuesFa: "o/sh/ch/ss/x/z -> -es | بی‌صدا+y -> -ies | صدادار+y -> -s",
      exampleEn: "he speaks / he does / she washes / he worries / he plays",
    },
    {
      conditionFa: "۳. منفی و سوالی با سوم شخص مفرد",
      choiceEn: "does not / doesn't / Does + Subject + Base Verb",
      cuesFa: "فعل اصلی همیشه به شکل ساده می‌آید (بدون s/es/ies)",
      exampleEn: "he does not speak / Does he speak?",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "پایان فعل با o, sh, ch, ss, x, z",
      leftFormulaEn: "do -> does / wash -> washes",
      rightTitleFa: "خطای رایج s تنها",
      rightFormulaEn: "NOT he dos / NOT she washs",
      noteFa: "در سوم شخص مفرد به این پایانه‌ها همیشه es اضافه می‌کنیم.",
    },
    {
      leftTitleFa: "بی‌صدا + y در برابر صدادار + y",
      leftFormulaEn: "worry -> worries / try -> tries",
      rightTitleFa: "حرف صدادار قبل از y",
      rightFormulaEn: "play -> plays (NOT plaies / NOT worrys)",
      noteFa: "تنها زمانی y به ie تبدیل می‌شود که حرف قبل از آن بی‌صدا باشد.",
    },
    {
      leftTitleFa: "منفی و سوالی با does",
      leftFormulaEn: "Does he speak? / He does not speak.",
      rightTitleFa: "خطای حفظ s روی فعل اصلی",
      rightFormulaEn: "NOT Does he speaks? / NOT He doesn't speaks.",
      noteFa: "با آمدن does یا doesn't دیگر s سوم شخص روی فعل اصلی نمی‌آید.",
    },
  ],
  reinforcementItemIds: ["g9-3-1-ref-1", "g9-3-1-ref-2"],
};
