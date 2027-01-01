/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g9-1-3] (درس ۱ پایه نهم، صفحات ۱۹ تا ۲۶ کتاب).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G9_1_3_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g9-1-3-some-in-negative-sentence",
    titleFa: "استفاده از some در جملهٔ منفی به جای any",
    signalFa: "هم‌نشینی doesn't / don't / isn't / aren't با some در جملهٔ منفی.",
    pattern: /\b(?:doesn't|don't|didn't|isn't|aren't|wasn't|weren't|haven't|hasn't|not)\s+(?:[a-z]+\s+){0,2}some\b/i,
    hints: {
      hint1Fa: "این جمله مثبت است یا منفی؟",
      hint2Fa: "در جمله‌های منفی به جای some از any استفاده می‌کنیم.",
      finalAnswerFa: "نمونهٔ درست: He doesn't have any money.",
      ruleSummaryFa: "some برای جملهٔ مثبت (و پیشنهاد با انتظار مثبت) | any برای جملهٔ منفی و سؤال خنثی.",
    },
  },
  {
    code: "g9-1-3-the-before-countries-languages-meals-mount",
    titleFa: "گذاشتن the قبل از کشور ساده، زبان، وعدهٔ غذایی یا Mount",
    signalFa: "آوردن the پیش از مواردی مثل the Iran، the English، for the lunch یا the Mount Damavand.",
    pattern:
      /\bthe\s+(?:iran|japan|canada|france|english|persian|mount\s+[a-z]+)\b|\b(?:for|eat|have)\s+the\s+(?:breakfast|lunch|dinner)\b/i,
    hints: {
      hint1Fa: "به اسم بعد از جای‌خالی نگاه کنید؛ آیا جزو موارد منع the (کشور ساده، زبان، وعدهٔ غذایی یا Mount) است؟",
      hint2Fa: "پیش از نام اکثر کشورها، زبان‌ها، وعده‌های غذایی و Mount + نام کوه از the استفاده نمی‌کنیم.",
      finalAnswerFa: "نمونهٔ درست: Iran, English, for lunch, Mount Damavand (بدون the).",
      ruleSummaryFa: "بدون the: Iran | English | lunch | Rice (کلی) | Mount Damavand.",
    },
  },
  {
    code: "g9-1-3-missing-the-for-second-mention-or-unique",
    titleFa: "حذف the یا گذاشتن a در اشارهٔ دوم، اسم منحصربه‌فرد، رود یا کشور با States",
    signalFa: "نبود the پیش از sun، Nile، United States، Netherlands، صفت عالی یا اشارهٔ دوم.",
    pattern:
      /(?<!\bthe\s)\b(?:united\s+states|united\s+kingdom|netherlands|nile|louvre|mona\s+lisa)\b|\ba\s+(?:sun|nile|happiest|longest|only\s+person)\b/i,
    hints: {
      hint1Fa: "آیا این اسم قبلاً معرفی شده، منحصربه‌فرد است، نام رود است، صفت عالی دارد یا کشوری با States است؟",
      hint2Fa: "در همهٔ این موارد اسم معین است و حتماً باید با حرف تعریف the بیاید.",
      finalAnswerFa: "نمونهٔ درست: The car was very modern. / The Nile / the United States.",
      ruleSummaryFa: "با the: اشارهٔ دوم | The sun | the happiest | The Nile | the United States | the Netherlands.",
    },
  },
  {
    code: "g9-1-3-omitting-a-before-job",
    titleFa: "حذف a/an پیش از اسم شغل مفرد به تقلید از فارسی",
    signalFa: "آوردن شغل مفرد (doctor, teacher, student) پس از is/am/are بدون a یا an.",
    pattern:
      /\b(?:is|am|are|was|were)\s+(?:doctor|teacher|nurse|student|driver|pilot|engineer|dentist|farmer|lawyer)\b/i,
    hints: {
      hint1Fa: "در انگلیسی وقتی شغل کسی را با اسم مفرد می‌گوییم (doctor, teacher)، آیا می‌توان a/an را حذف کرد؟",
      hint2Fa: "طبق نکتهٔ کتاب، پیش از شغل مفرد برای طبقه‌بندی حتماً از a یا an استفاده کنید.",
      finalAnswerFa: "نمونهٔ درست: My mother is a doctor.",
      ruleSummaryFa: "برای معرفی شغل/طبقهٔ مفرد: Subject + am/is/are + a/an + Job.",
    },
  },
];

export const G9_1_3_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: تقابل طلایی a/an، some/any و موارد الزام و منع the",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. اسم مفرد قابل‌شمارش نامعین و اسم شغل مفرد",
      choiceEn: "a + consonant | an + vowel (a, e, i, o, u)",
      cuesFa: "برای شغل مفرد (a doctor) و اشارهٔ اول به یک اسم مفرد قابل‌شمارش",
      exampleEn: "We have a big classroom. / an umbrella / My mother is a doctor.",
    },
    {
      conditionFa: "۲. مقدار نامعین (some / any) در مثبت، منفی و پیشنهاد",
      choiceEn: "Positive & Offer: some | Negative & Neutral Q: any",
      cuesFa: "اگر جمله منفی است همیشه any؛ اما در سؤال تعارف/انتظار مثبت از some استفاده کنید",
      exampleEn: "He doesn't have any money. / Do you want some food?",
    },
    {
      conditionFa: "۳. موارد الزام the در برابر موارد منع the",
      choiceEn: "WITH the: 2nd mention, unique, river, superlative, States/plural country | NO the: Iran, language, meal, Mount",
      cuesFa: "تک‌کوه با Mount بدون the می‌آید اما رودها و کشورهای جمع/دارای States با the می‌آیند",
      exampleEn: "The Nile / the United States / the Netherlands <-> Iran / English / lunch / Mount Damavand",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "منفی با any در برابر پیشنهاد با some",
      leftFormulaEn: "He doesn't have any money. / Do you want some food?",
      rightTitleFa: "اشتباه رایج some در جملهٔ منفی",
      rightFormulaEn: "NOT He doesn't have some money.",
      noteFa: "در جملهٔ منفی همیشه any؛ در سؤال پیشنهاد با انتظار پاسخ مثبت، some می‌آید.",
    },
    {
      leftTitleFa: "کشور جمع / دارای States و رود (با the)",
      leftFormulaEn: "the United States / the Netherlands / The Nile",
      rightTitleFa: "کشور ساده، زبان، وعدهٔ غذایی و Mount (بدون the)",
      rightFormulaEn: "Iran / English / lunch / Mount Damavand",
      noteFa: "قبل از Iran و Mount Damavand حرف the نمی‌آید، اما قبل از United States و Nile الزامی است.",
    },
    {
      leftTitleFa: "اشارهٔ دوم و معرفی شغل مفرد",
      leftFormulaEn: "a car ... The car / My mother is a doctor.",
      rightTitleFa: "حذف a قبل از شغل یا تکرار a در اشارهٔ دوم",
      rightFormulaEn: "NOT My mother is doctor. / NOT a car ... A car was modern.",
      noteFa: "در اشارهٔ اول a/an و در اشارهٔ دوم the؛ قبل از شغل مفرد همواره a/an می‌آید.",
    },
  ],
  reinforcementItemIds: ["g9-1-3-ref-1", "g9-1-3-ref-2"],
};
