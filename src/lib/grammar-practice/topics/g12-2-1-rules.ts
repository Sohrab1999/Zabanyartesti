/**
 * ۶ کد خطای اصلی سند بالادستی برای مبحث [g12-2-1] (`grade-12:g12-2-1` — ضمایر موصولی)
 * و بستهٔ بازآموزی «۳ نشانهٔ طلایی ضمایر موصولی + جدول تقابلی ۴سطری خالص LTR».
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G12_2_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g12-2-1-resumptive-pronoun",
    titleFa: "تداخل فارسی: آوردن ضمیر تکراری (Resumptive Pronoun) پس از ضمیر موصولی",
    signalFa: "ساختارهایی مانند «who he plays»، «which I bought it» یا «whom we saw him»",
    pattern: /\bwho\s+(?:he|she|they)\s+[a-z']+|\b(?:who|whom|which|that)\s+[a-z']+\s+(?:bought|met|saw|found|visited|invited|talked\s+to)\s+(?:it|him|her|them)\b/i,
    hints: {
      hint1Fa: "در فارسی می‌گوییم «لباسی که آن را خریدم»، اما آیا در انگلیسی پس از which/whom/who ضمیر تکراری می‌آوریم؟",
      hint2Fa: "خود ضمیر موصولی (who/whom/which/that) جایگزین فاعل یا مفعول شده است؛ بنابراین ضمیر تکراری (he/it/him/her/them) باید کاملاً حذف شود.",
      finalAnswerFa: "نمونهٔ صحیح: This is the dress which I bought in Paris. | Raman is the boy who plays the guitar well.",
      ruleSummaryFa: "پس از who/whom/which/that هرگز ضمیر فاعلی یا مفعولی تکراری (he/it/him/them) نیاور.",
    },
  },
  {
    code: "g12-2-1-prep-with-who-or-that",
    titleFa: "آوردن «who» یا «that» بلافاصله پس از حرف اضافه (Prep + whom / which)",
    signalFa: "ساختارهای ممنوع مانند «with who»، «to that»، «for who» یا «two of who / one of that»",
    pattern: /\b(?:to|in|on|at|with|for|about|from|of|by)\s+(?:who|that|where|when)\b/i,
    hints: {
      hint1Fa: "دقیقاً پیش از جای خالی چه واژه‌ای قرار گرفته است؟ آیا حرف اضافه (with / to / for / in / of) می‌بینی؟",
      hint2Fa: "بلافاصله پس از حرف اضافه، «who» و «that» کاملاً ممنوع‌اند: برای انسان فقط «whom» و برای غیرانسان فقط «which» به کار می‌رود.",
      finalAnswerFa: "نمونهٔ صحیح: An actor with whom he worked... | The music to which I listened... | Two of whom / One of which.",
      ruleSummaryFa: "بعد از حرف اضافه (to/with/for/in/of): فقط whom (انسان) یا which (غیرانسان).",
    },
  },
  {
    code: "g12-2-1-that-after-comma",
    titleFa: "آوردن «that» پس از کاما (،) در جمله‌وارهٔ غیرمحدودکننده",
    signalFa: "ساختارهای ممنوع مانند «My uncle, that lives...» یا «He was late, that annoyed...»",
    pattern: /,\s*that\b/i,
    hints: {
      hint1Fa: "دقیقاً پیش از جای خالی علامت کاما (،) آمده است؛ کدام ضمیر موصولی هرگز پس از کاما به کار نمی‌رود؟",
      hint2Fa: "در جمله‌واره‌های غیرمحدودکننده (میان دو کاما یا پس از کاما)، «that» کاملاً ممنوع است؛ به‌جای آن از who/whom (انسان) یا which (غیرانسان و ارجاع به کل جمله) استفاده کن.",
      finalAnswerFa: "نمونهٔ صحیح: My uncle, who lives in Shiraz, is a doctor. | He was late, which annoyed everyone.",
      ruleSummaryFa: "پس از کاما (،) هرگز «that» نیاور؛ فقط who / whom / which / whose مجازند.",
    },
  },
  {
    code: "g12-2-1-who-vs-whose-possession",
    titleFa: "به کار بردن «who / which / whom» به‌جای «whose» در رابطهٔ مالکیت",
    signalFa: "نادیده گرفتن اسم مالکیت‌شده پس از جای خالی (مانند «The man who house...» یا «The student who parents...»)",
    pattern: /\b(?:man|woman|student|teacher|actor|car|house)\s+(?:who|which|whom)\s+(?:house|parents|brother|sister|car|name|roof)\b/i,
    hints: {
      hint1Fa: "به کلمهٔ بلافاصله بعد از جای خالی نگاه کن: آیا «اسمِ متعلق به مرجع» (مانند house، parents، brother) آمده است؟",
      hint2Fa: "هرگاه دو اسم پشت سر هم رابطهٔ مالکیت داشته باشند («مردی که خانه‌اش...»)، چه برای انسان و چه برای غیرانسان فقط «whose» درست است.",
      finalAnswerFa: "نمونهٔ صحیح: The man whose house is very big is my uncle. | The student whose parents are teachers...",
      ruleSummaryFa: "اسم مالک + whose + اسمِ متعلق (برای انسان و غیرانسان).",
    },
  },
  {
    code: "g12-2-1-where-with-verb-or-prep",
    titleFa: "خلط «where» با «which» هنگام وجود فعلِ پس از جای خالی یا حرف اضافهٔ انتهایی",
    signalFa: "آوردن where پیش از فعل (the school where has...) یا با حرف اضافهٔ باقی‌مانده (the city where he was born in)",
    pattern: /\bwhere\s+(?:is|are|was|were|has|have|had)\b|\bwhere\b[^.?!]{1,40}\b(?:in|at|on)\b/i,
    hints: {
      hint1Fa: "یادت باشد «where» خودش برابر با «in/at/on + which» است؛ آیا بعد از جای خالی فعل آمده یا در انتهای بند حرف اضافه (in/at/on) باقی مانده؟",
      hint2Fa: "اگر پس از جای خالی فعل بیاید (has a library) یا حرف اضافهٔ مکان در جمله باقی مانده باشد (born in)، «where» غلط است و باید «which» به کار رود.",
      finalAnswerFa: "نمونهٔ صحیح: This is the city which he was born in. | This is the school which has a big library.",
      ruleSummaryFa: "where = in/at/on + which؛ با حرف اضافهٔ انتهایی یا فعل بلافاصله بعد از جای خالی فقط which می‌آید.",
    },
  },
  {
    code: "g12-2-1-reduced-active-passive-swap",
    titleFa: "جابه‌جایی معلوم (V-ing) و مجهول (P.P.) در کاهش جمله‌وارهٔ موصولی",
    signalFa: "استفاده از inviting به‌جای invited برای مرجع مجهول یا talked به‌جای talking برای مرجع معلوم",
    pattern: /\b(?:students?|people|letters?|books?)\s+(?:inviting|writing|sending)\b|\bperson\s+talked\s+to\b/i,
    hints: {
      hint1Fa: "در کاهش جمله‌واره، از خودت بپرس: آیا اسمِ مرجع «انجام‌دهندهٔ کار (معلوم)» است یا «کار روی آن انجام شده (مجهول)»؟",
      hint2Fa: "برای مرجع معلوم پس از حذف ضمیر و فعل کمکی «V-ing» (The person talking to Richard) و برای مرجع مجهول «P.P.» (students invited to the party) می‌ماند.",
      finalAnswerFa: "نمونهٔ صحیح: The person talking to Richard... (معلوم) | Most of the students invited to the party... (مجهول).",
      ruleSummaryFa: "کاهش جمله‌واره: مرجع معلوم ← V-ing | مرجع مجهول ← P.P. (قسمت سوم فعل).",
    },
  },
];

export const G12_2_1_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: ۳ نشانهٔ طلایی ضمایر موصولی (درس ۲ پایه دوازدهم)",
  decisionBranches: [
    {
      conditionFa: "۱. انتخاب پایه بر اساس مرجع و نقش (و حذف قطعی ضمیر تکراری)",
      choiceEn: "Human: who (+Verb) / whom (+S+V) | Thing: which | Ownership: whose + Noun (no repeated it/him/he)",
      cuesFa: "مرجع را ببین (انسان/غیرانسان) و بعد از جای خالی را چک کن (فعل ← فاعلی؛ فاعل+فعل ← مفعولی؛ اسمِ متعلق ← whose)",
      exampleEn: "The woman whom my sister met is a nurse; the man whose house is big is my uncle.",
    },
    {
      conditionFa: "۲. دو دیوار ممنوعهٔ «that» (حرف اضافه و کاما) و کاربرد «what» بدون مرجع",
      choiceEn: "Prep + whom / which (NOT who/that) | Comma + who/whom/which (NOT that) | No noun -> what",
      cuesFa: "بعد از حرف اضافه فقط whom/which، بعد از کاما هرگز that نیاور، و بدون مرجع از what استفاده کن",
      exampleEn: "An actor with whom he worked called; my uncle, who lives in Shiraz, is a doctor.",
    },
    {
      conditionFa: "۳. مرز «where / which» و کاهش جمله‌واره (V-ing معلوم / P.P. مجهول)",
      choiceEn: "where (= in/at which) vs which (+Verb or ...in) | Reduced: Active -> V-ing | Passive -> P.P.",
      cuesFa: "اگر in/at/on یا فعلِ مستقیم داشتیم which می‌آید؛ در کاهش، فاعلِ انجام‌دهنده V-ing و پذیرندهٔ کار P.P. می‌گیرد",
      exampleEn: "The city which he was born in is small; the students invited to the party arrived late.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "حذف ضمیر تکراری (ساختار استاندارد انگلیسی)",
      leftFormulaEn: "This is the dress which I bought in Paris.",
      rightTitleFa: "تداخل فارسی با ضمیر تکراری",
      rightFormulaEn: "NOT: This is the dress which I bought it in Paris.",
      noteFa: "خودِ which/whom/who نقش مفعول یا فاعل را به دوش می‌کشد؛ هرگز it/him/he اضافه نکن.",
    },
    {
      leftTitleFa: "حرف اضافه + whom/which و کاما + who/which",
      leftFormulaEn: "to whom | to which | two of whom | , who ... | , which ...",
      rightTitleFa: "آوردن that/who پس از حرف اضافه یا that پس از کاما",
      rightFormulaEn: "NOT: with who | NOT: to that | NOT: My uncle, that lives...",
      noteFa: "این دو خط قرمز پرتکرارترین تله‌های تست‌های نهایی و کنکور درس ۲ پایه دوازدهم هستند.",
    },
    {
      leftTitleFa: "مالکیت «whose + اسم» و «what» بدون مرجع",
      leftFormulaEn: "The man whose house is big | I can't tell you what he wanted.",
      rightTitleFa: "who به‌جای whose یا which بدون مرجع",
      rightFormulaEn: "NOT: The man who house is big | NOT: tell you which he wanted",
      noteFa: "پیش از اسمِ متعلق همیشه whose و در نبود اسم مرجع برای معنای «آنچه» همیشه what می‌آید.",
    },
    {
      leftTitleFa: "مرز where/which و کاهش معلوم/مجهول",
      leftFormulaEn: "city which he was born in | person talking | students invited",
      rightTitleFa: "where با حرف اضافه یا خلط V-ing و P.P.",
      rightFormulaEn: "NOT: city where he was born in | NOT: students inviting to the party",
      noteFa: "در کاهش جمله‌واره، فعال/معلوم ← V-ing و غیرفعال/مجهول ← P.P. است.",
    },
  ],
  reinforcementItemIds: ["g12-2-1-ref-1", "g12-2-1-ref-2"],
};
