/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g9-6-1] (درس ۶ پایه نهم، صفحه ۹۴ کتاب).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G9_6_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g9-6-1-subject-pronoun-after-verb-or-prep",
    titleFa: "آوردن ضمیر فاعلی بعد از فعل یا حرف اضافه",
    signalFa: "نوشتن angry with we، tell he یا Give I به جای ضمیر مفعولی.",
    pattern: /\b(?:(?:with|to|for|at|from|about|between)\s+(?:i|he|she|we|they)|(?:give|tell|help|call|like|know|saw|see)\s+(?:i|he|she|we|they))\b(?!\s+(?:am|is|are|was|were|phoned|called|went|came|likes|knows))/i,
    hints: {
      hint1Fa: "جای‌خالی بعد از حرف اضافه (with/to/for) یا بعد از فعل (give/tell) است؛ اینجا جای فاعل است یا مفعول؟",
      hint2Fa: "ضمیر مفعولی متناظر (we → us, he → him, I → me, she → her, they → them) را انتخاب کنید.",
      finalAnswerFa: "نمونهٔ درست: angry with us / tell him / Give me.",
      ruleSummaryFa: "بعد از فعل یا حرف اضافه → ضمیر مفعولی (me, you, him, her, it, us, them).",
    },
  },
  {
    code: "g9-6-1-object-pronoun-in-subject-slot",
    titleFa: "آوردن ضمیر مفعولی در جایگاه فاعل (پیش از فعل)",
    signalFa: "نوشتن Me am hungry. یا Him phoned me. در ابتدای جمله.",
    pattern: /(?:^|[.!?]\s+)(?:me|him|us|them)\s+(?:am|is|are|was|were|phoned|called|like|likes|know|knows|went|go|goes|play|plays|saw|see)\b/i,
    hints: {
      hint1Fa: "اینجا جایگاه انجام‌دهندهٔ کار (فاعل) قبل از فعل است؛ چه نوع ضمیری نیاز داریم؟",
      hint2Fa: "ضمیر فاعلی (I / He / She / We / They) را به کار ببرید.",
      finalAnswerFa: "نمونهٔ درست: I'm hungry. / He phoned me.",
      ruleSummaryFa: "پیش از فعل (جایگاه فاعل) → ضمیر فاعلی (I, you, he, she, it, we, they).",
    },
  },
  {
    code: "g9-6-1-wrong-politeness-order-with-and",
    titleFa: "رعایت نکردن ترتیب و ادب ضمایر همراه and",
    signalFa: "نوشتن I and my father، I and you یا your wife and you.",
    pattern: /\b(?:i\s+and\s+(?:you|my\s+\w+|his\s+\w+|her\s+\w+|ali|sara|mina|him|her|them)|we\s+and\s+\w+|us\s+and\s+them|(?:your\s+wife|her|him|them|my\s+\w+|ali|sara)\s+and\s+you)\b/i,
    hints: {
      hint1Fa: "طبق قواعد ادب در انگلیسی، در ترکیب با and ضمیر I/we اول می‌آید یا آخر؟ و you کجا می‌آید؟",
      hint2Fa: "I و we را آخر (my father and I, them and us) و you را اول (you and your wife, you and I) قرار دهید.",
      finalAnswerFa: "نمونهٔ درست: my father and I / you and your wife / you and I.",
      ruleSummaryFa: "ترتیب ادب با and: اول you → سپس دیگران → آخر I / we.",
    },
  },
  {
    code: "g9-6-1-me-too-vs-i-too",
    titleFa: "نوشتن I too. به جای Me too. در پاسخ کوتاه",
    signalFa: "انتخاب I too. در پاسخ کوتاه هم‌عقیدگی یا هم‌دردی.",
    pattern: /(?:^|[.!?'"\s])i\s+too[.!?'"\s]*$/i,
    hints: {
      hint1Fa: "به مثال پنجم کتاب دقت کنید: وقتی کسی می‌گوید من گرسنه‌ام، پاسخ کوتاه چیست؟",
      hint2Fa: "در این عبارت رایج از ضمیر مفعولی (me) استفاده می‌کنیم.",
      finalAnswerFa: "پاسخ درست: Me too.",
      ruleSummaryFa: "در پاسخ کوتاه هم‌عقیدگی → Me too. (نه I too).",
    },
  },
];

export const G9_6_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: فاعلی پیش از فعل، مفعولی پس از فعل و حرف اضافه",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. قبل از فعل (جایگاه فاعل)",
      choiceEn: "I / you / he / she / it / we / they",
      cuesFa: "انجام‌دهندهٔ کار در ابتدای جمله یا پیش از فعل اصلی",
      exampleEn: "She knows us, and we like her.",
    },
    {
      conditionFa: "۲. بعد از فعل اصلی یا حرف اضافه",
      choiceEn: "me / you / him / her / it / us / them",
      cuesFa: "پس از give/tell/see یا with/to/for/from/about/than و در Me too.",
      exampleEn: "Give me a ring. / Our teacher was angry with us.",
    },
    {
      conditionFa: "۳. ترکیب چند اسم و ضمیر با and",
      choiceEn: "you -> others -> I / we",
      cuesFa: "ضمیر you همیشه اول؛ ضمایر I و we همیشه آخر",
      exampleEn: "my father and I / you and I / I saw you and her.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "بعد از حرف اضافه و فعل",
      leftFormulaEn: "angry with us / tell him / Give me",
      rightTitleFa: "خطای ضمیر فاعلی در جای مفعول",
      rightFormulaEn: "NOT angry with we / NOT tell he / NOT Give I",
      noteFa: "پس از فعل یا حرف اضافه فقط ضمیر مفعولی مجاز است.",
    },
    {
      leftTitleFa: "پیش از فعل (جایگاه فاعل)",
      leftFormulaEn: "He phoned me. / I'm hungry.",
      rightTitleFa: "خطای ضمیر مفعولی در جای فاعل",
      rightFormulaEn: "NOT Him phoned me. / NOT Me am hungry.",
      noteFa: "انجام‌دهندهٔ کار باید با ضمیر فاعلی بیاید.",
    },
    {
      leftTitleFa: "ترتیب ادب با and و پاسخ کوتاه",
      leftFormulaEn: "my father and I / you and your wife / Me too.",
      rightTitleFa: "خطای ترتیب یا I too",
      rightFormulaEn: "NOT I and my father / NOT your wife and you / NOT I too.",
      noteFa: "همیشه you اول، I/we آخر و در پاسخ کوتاه Me too.",
    },
  ],
  reinforcementItemIds: ["g9-6-1-ref-1", "g9-6-1-ref-2"],
};
