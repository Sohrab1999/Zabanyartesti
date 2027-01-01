/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g9-5-1] (درس ۵ پایه نهم، صفحات ۸۳ و ۸۴ کتاب).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G9_5_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g9-5-1-v2-after-did",
    titleFa: "نگه داشتن شکل گذشته (V2 یا ed) پس از did / didn't",
    signalFa: "نوشتن Did you played?، I didn't spoke. یا Did she met Sarah?.",
    pattern: /\b(?:didn't|did\s+not)\s+(?:played|washed|lived|listened|spoke|met|got|ate|went)|\bdid\s+(?:i|you|he|she|it|we|they|mina|ali|[a-z]+)\s+(?:played|washed|lived|listened|spoke|met|got|ate|went)\b/i,
    hints: {
      hint1Fa: "در حضور فعل کمکی did / didn't، فعل اصلی باید به چه شکلی نوشته شود؟",
      hint2Fa: "چون did خودش زمان گذشته را نشان می‌دهد، فعل اصلی را به شکل ساده (play / speak / meet / go) برگردانید.",
      finalAnswerFa: "نمونهٔ درست: Did you play? / I didn't speak. / Did she meet Sarah?",
      ruleSummaryFa: "did / didn't + V1 (شکل سادهٔ فعل، بدون ed و بدون V2).",
    },
  },
  {
    code: "g9-5-1-overregularizing-irregular-verbs",
    titleFa: "افزودن پسوند ed به افعال بی‌قاعده",
    signalFa: "نوشتن speaked، meeted، eated، goed یا getted به جای شکل دوم درست.",
    pattern: /\b(?:speaked|meeted|eated|goed|getted|beed|wented|spoked|meted|ated)\b/i,
    hints: {
      hint1Fa: "آیا این فعل باقاعده است یا بی‌قاعده؟",
      hint2Fa: "این فعل بی‌قاعده است و باید شکل دوم آن را به کار ببرید (speak→spoke, meet→met, eat→ate, go→went, get→got).",
      finalAnswerFa: "شکل‌های درست: spoke, met, ate, went, got.",
      ruleSummaryFa: "افعال بی‌قاعده ed نمی‌گیرند؛ شکل دوم از جدول افعال بی‌قاعده.",
    },
  },
  {
    code: "g9-5-1-using-did-with-was-were-or-adj",
    titleFa: "آوردن did کنار was/were یا پیش از صفت و مکان",
    signalFa: "نوشتن Did you were late?، He didn't at home. یا Did he sick?.",
    pattern: /\b(?:did\s+\w+\s+(?:was|were|sick|ill|tired|late|happy|loud|at\s+home|in\s+japan)|(?:didn't|did\s+not)\s+(?:was|were|sick|ill|tired|late|happy|loud|at\s+home|in\s+japan))\b/i,
    hints: {
      hint1Fa: "در این جمله فعل کار (go / play / eat / live) داریم یا صفت و مکان (late / at home / sick)؟",
      hint2Fa: "وقتی فعل جمله «بودن» (was/were) است، هرگز did نمی‌آید و خود was/were منفی و سؤالی می‌شود.",
      finalAnswerFa: "نمونهٔ درست: Were you late? / He wasn't at home. / Was he sick?",
      ruleSummaryFa: "فعل be مستقل است: was / were / wasn't / weren't (بدون did).",
    },
  },
  {
    code: "g9-5-1-using-was-were-with-base-verb",
    titleFa: "آوردن was/were پیش از فعل ساده برای ساخت گذشته",
    signalFa: "نوشتن I was go یا He wasn't play برای بیان کار در گذشته ساده.",
    pattern: /\b(?:was|were|wasn't|weren't|was\s+not|were\s+not)\s+(?:play|go|speak|meet|eat|get|wash|live|listen|watch)\b/i,
    hints: {
      hint1Fa: "برای بیان یک کار انجام‌شده در گذشته ساده، آیا was/were قبل از فعل ساده می‌آید؟",
      hint2Fa: "در جملهٔ مثبت شکل دوم فعل (went) و در منفی/سؤالی از didn't / Did + فعل ساده استفاده کنید.",
      finalAnswerFa: "نمونهٔ درست: I went to school. / He didn't play football.",
      ruleSummaryFa: "عمل در گذشته: مثبت V2 | منفی و سؤالی did(n't) + V1 (نه was + V1).",
    },
  },
];

export const G9_5_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: دوراهی طلایی did + V1 در برابر was / were",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. جملهٔ مثبت با فعل کار (باقاعده یا بی‌قاعده)",
      choiceEn: "Subject + V2 (ed / irregular)",
      cuesFa: "برای همهٔ فاعل‌ها یکسان است و هیچ s سوم شخص ندارد",
      exampleEn: "I played football. / She met Sarah three weeks ago.",
    },
    {
      conditionFa: "۲. منفی و سؤالی با فعل کار",
      choiceEn: "didn't + V1 / Did + Subject + V1?",
      cuesFa: "به محض ورود did یا didn't، فعل اصلی به شکل ساده برمی‌گردد",
      exampleEn: "I did not speak. / Did Mina live in Japan?",
    },
    {
      conditionFa: "۳. صفت، اسم یا مکان بدون فعل کار (فعل be)",
      choiceEn: "was / were / wasn't / weren't",
      cuesFa: "I/he/she/it → was | you/we/they → were (هرگز با did نمی‌آید)",
      exampleEn: "Was Mina in Japan? / He wasn't at home yesterday.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "منفی و سؤالی با فعل اصلی",
      leftFormulaEn: "Did she meet Sarah? / I didn't speak.",
      rightTitleFa: "خطای نگه داشتن V2 بعد از did",
      rightFormulaEn: "NOT Did she met Sarah? / NOT I didn't spoke.",
      noteFa: "did نشانهٔ گذشته است؛ پس فعل اصلی باید ساده باشد.",
    },
    {
      leftTitleFa: "فعل کار در برابر فعل بودن",
      leftFormulaEn: "Did Mina live in Japan? / Was Mina in Japan?",
      rightTitleFa: "خطای قاطی کردن did و was/were",
      rightFormulaEn: "NOT Did you were late? / NOT He didn't at home.",
      noteFa: "وجود فعل کار = did؛ نبود فعل کار (صفت/مکان) = was/were.",
    },
    {
      leftTitleFa: "افعال بی‌قاعدهٔ درس ۵",
      leftFormulaEn: "spoke / met / got / ate / went",
      rightTitleFa: "خطای باقاعده‌سازی یا was + V1",
      rightFormulaEn: "NOT speaked / NOT goed / NOT I was go",
      noteFa: "شکل دوم افعال بی‌قاعده با ed ساخته نمی‌شود.",
    },
  ],
  reinforcementItemIds: ["g9-5-1-ref-1", "g9-5-1-ref-2"],
};
