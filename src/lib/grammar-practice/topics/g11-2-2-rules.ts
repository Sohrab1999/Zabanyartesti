/**
 * ۴ کد خطای کنکوری مبحث [g11-2-2] (`grade-11:g11-2-2`) با نردبان راهنمای ۳پله‌ای
 * و بستهٔ بازآموزی ۳شاخه‌ای + جدول تقابلی ۲×۲ (اسم/ضمیر × جداشدنی/جدانشدنی) با فرمول‌های ۱۰۰٪ خالص LTR.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G11_2_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g11-2-2-pronoun-after-separable",
    titleFa: "آوردن ضمیر مفعولی پس از جزء قیدی در فعل دوکلمه‌ای جداشدنی",
    signalFa: "الگوهای نادرستی مانند turn on it، picked up them، give back it، put on it یا look up them",
    pattern:
      /\b(?:turn(?:ed|s)?\s+(?:on|off|up|down)|pick(?:ed|s)?\s+up|give(?:n|s)?\s+back|gave\s+back|put(?:s)?\s+(?:on|out)|take(?:n|s)?\s+(?:off|apart)|took\s+(?:off|apart)|wake(?:s)?\s+up|woke\s+up|look(?:ed|s)?\s+up|throw(?:n|s)?\s+away|threw\s+away)\s+(?:me|you|him|it|us|them)\b/i,
    hints: {
      hint1Fa: "نوع فعل دوکلمه‌ای و نوع مفعول را بررسی کنید: آیا این فعل در جدول ۲۰تایی جداشدنی‌ها است و مفعول آن ضمیر است؟",
      hint2Fa: "در افعال دوکلمه‌ای جداشدنی (ص ۶۶)، مفعول اسمی در هر دو جایگاه مجاز است، اما ضمیر مفعولی (it / them / him / her) فقط و فقط «میان فعل و جزء قیدی» می‌آید.",
      finalAnswerFa: "نمونه‌های درست: Turn it on. · I picked them up. · I will give it back. · Put it on.",
      ruleSummaryFa: "فعل جداشدنی + ضمیر مفعولی → همیشه در وسط (Verb + ObjPron + Particle)؛ هرگز بعد از جزء قیدی نیاورید.",
    },
  },
  {
    code: "g11-2-2-split-inseparable",
    titleFa: "شکستن فعل دوکلمه‌ای جدانشدنی یا ترکیب «صفت + حرف اضافه» با مفعول",
    signalFa: "قرار دادن ضمیر یا اسم میان فعل/صفت جدانشدنی و حرف اضافه مانند listen it to، afraid them of، look him after یا depend him on",
    pattern:
      /\b(?:listen(?:ed|s)?|afraid|tired|interested|responsible|ashamed|depend(?:ed|s)?|rely|wait(?:ed|s)?|look(?:ed|s)?|get|got)\s+(?:me|you|him|her|it|us|them|the\s+bus)\s+(?:to|of|in|for|on|after)\b/i,
    hints: {
      hint1Fa: "آیا حرف اضافه معنای فعل/صفت را تغییر داده یا این ترکیب از جدول ۵۰تایی جدانشدنی‌ها و «صفت + حرف اضافه» (ص ۶۵) است؟",
      hint2Fa: "در افعال جدانشدنی (listen to، look after، wait for، depend on، get on) و صفات با حرف اضافه (afraid of، tired of، interested in، ashamed of) مفعول — چه اسم و چه ضمیر — همیشه پس از حرف اضافه می‌آید.",
      finalAnswerFa: "نمونه‌های درست: listen to it · afraid of them · look after him · depend on him · waiting for it.",
      ruleSummaryFa: "فعل جدانشدنی / صفت + حرف اضافه → هرگز جدا نمی‌شود (Verb/Adj + Prep + Noun/Pronoun).",
    },
  },
  {
    code: "g11-2-2-pronoun-agreement",
    titleFa: "عدم مطابقت شمار یا جنس ضمیر مفعولی با مرجع (it در برابر them یا him/her)",
    signalFa: "ارجاع اسم جمع (letters / leopards / shoes / papers) به it یا ارجاع اسم مفرد (radio / TV / book / bus / brother) به them یا it",
    pattern: /\b(?:picked\s+it\s+up|turn\s+them\s+down|afraid\s+of\s+it|give\s+them\s+back|waiting\s+for\s+them|throw\s+it\s+away)\b/i,
    hints: {
      hint1Fa: "به اسم مرجع در جملهٔ پیشین نگاه کنید: مفرد است یا جمع؟ شیء است یا شخص (مذکر/مؤنث)؟",
      hint2Fa: "مرجع جمع (letters، leopards، shoes، papers) همیشه ضمیر them می‌گیرد؛ شیء مفرد (radio، TV، book، bus) ضمیر it و شخص مفرد him/her می‌گیرد.",
      finalAnswerFa: "نمونه‌های درست: the radio → listen to it · the leopards → afraid of them · Ali's book → give it back · brother → woke him up.",
      ruleSummaryFa: "تطابق مرجع: جمع → them | شیء مفرد → it | مذکر → him | مؤنث → her.",
    },
  },
  {
    code: "g11-2-2-subject-pronoun-used",
    titleFa: "استفاده از ضمیر فاعلی (I / he / she / we / they) به‌جای ضمیر مفعولی",
    signalFa: "آوردن he، she یا they در جایگاه مفعول مانند listen to he، afraid of they، picked they up یا woke he up",
    pattern:
      /\b(?:listen\s+to|afraid\s+of|depend\s+on|interested\s+in|wait(?:ing)?\s+for)\s+(?:i|he|she|we|they)\b|\b(?:turn|picked|give|woke|look)\s+(?:i|he|she|we|they)\s+(?:up|down|on|off|back)\b/i,
    hints: {
      hint1Fa: "نقش ضمیر در اینجا فاعل است یا مفعول فعل/حرف اضافه؟",
      hint2Fa: "چه میان دو جزء فعل جداشدنی و چه پس از حرف اضافه، فقط صورت «مفعولی» ضمایر (me, you, him, her, it, us, them) مجاز است و ضمایر فاعلی (he, she, they, we) غلط‌اند.",
      finalAnswerFa: "نمونه‌های درست: afraid of them (نه they) · woke him up (نه he) · depend on him (نه he).",
      ruleSummaryFa: "در جایگاه مفعول و پس از حرف اضافه فقط ضمیر مفعولی: me / you / him / her / it / us / them.",
    },
  },
];

export const G11_2_2_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع کنکوری: نقشهٔ ۳شاخه‌ای و جدول ۲×۲ افعال دوکلمه‌ای جداشدنی و جدانشدنی",
  decisionBranches: [
    {
      conditionFa: "۱. فعل دوکلمه‌ای جداشدنی (۲۰ فعل جدول ص ۶۶)",
      choiceEn: "Noun -> Turn on the TV / Turn the TV on | Pronoun -> Turn it on (middle ONLY)",
      cuesFa: "تغییر معنای فعل + یکی از ۸ جزء قیدی up, down, on, off, back, away, apart, out",
      exampleEn: "I picked them up from the table.",
    },
    {
      conditionFa: "۲. فعل جدانشدنی یا صفت + حرف اضافه (۵۰ مورد جدول ص ۶۵)",
      choiceEn: "Verb / Adj + Prep + Noun / Object Pronoun (NEVER split)",
      cuesFa: "حرف اضافه معنی خود را حفظ می‌کند؛ هیچ اسم یا ضمیری میان دو جزء قرار نمی‌گیرد",
      exampleEn: "He is afraid of them. | Listen to it.",
    },
    {
      conditionFa: "۳. مطابقت شمار و صورت مفعولی ضمیر",
      choiceEn: "plural -> them | singular thing -> it | person -> him / her | object form ONLY",
      cuesFa: "هم‌شمار با مرجع و هرگز از ضمیر فاعلی (he / she / they) در جایگاه مفعول استفاده نکنید",
      exampleEn: "Take them off. | Wait for her.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "جداشدنی + مفعول اسمی (هر دو جایگاه درست)",
      leftFormulaEn: "Turn on the TV. = Turn the TV on.",
      rightTitleFa: "الگوی دوم مفعول اسمی در جداشدنی",
      rightFormulaEn: "Put on your coat. = Put your coat on.",
      noteFa: "وقتی مفعول «اسم» باشد، در افعال جداشدنی هم پس از جزء قیدی و هم میان فعل و جزء قیدی کاملاً درست است.",
    },
    {
      leftTitleFa: "جداشدنی + ضمیر مفعولی (فقط در وسط)",
      leftFormulaEn: "Turn it on. | I picked them up.",
      rightTitleFa: "خطای ممنوع: ضمیر پس از جزء قیدی",
      rightFormulaEn: "NOT: Turn on it. | NOT: I picked up them.",
      noteFa: "قاعدهٔ طلایی صفحهٔ ۶۶: در فعل جداشدنی، ضمیر مفعولی هرگز پس از جزء قیدی نمی‌آید.",
    },
    {
      leftTitleFa: "جدانشدنی / صفت + حرف اضافه (فقط در انتها)",
      leftFormulaEn: "Listen to it. | He is afraid of them.",
      rightTitleFa: "خطای ممنوع: شکستن ترکیب جدانشدنی",
      rightFormulaEn: "NOT: Listen it to. | NOT: He is afraid them of.",
      noteFa: "افعال جدانشدنی و «صفت + حرف اضافه» (ص ۶۵) هرگز با اسم یا ضمیر شکسته نمی‌شوند.",
    },
    {
      leftTitleFa: "مطابقت شمار و صورت مفعولی ضمیر",
      leftFormulaEn: "picked them up | wait for her",
      rightTitleFa: "خطای شمار یا ضمیر فاعلی در مفعول",
      rightFormulaEn: "NOT: picked it up (letters) | NOT: picked they up",
      noteFa: "ضمیر مفعولی باید هم‌شمار مرجع (letters → them) و حتماً در حالت مفعولی باشد نه فاعلی.",
    },
  ],
  reinforcementItemIds: ["g11-2-2-ref-1", "g11-2-2-ref-2"],
};
