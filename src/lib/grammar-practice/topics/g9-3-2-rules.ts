/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g9-3-2] (درس ۳ پایه نهم، صفحات ۵۹ و ۶۰ کتاب).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G9_3_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g9-3-2-its-vs-its-apostrophe",
    titleFa: "نوشتن It's (با آپاستروف) به جای Its (صفت ملکی) پیش از اسم",
    signalFa: "قرار دادن It's پیش از اسم مانند Look at that fox. It's tail is short.",
    pattern: /\bit's\s+(?:tail|name|leg|legs|ear|ears|head|body|color|door|roof|cover|home|food|fur|neck|collar)\b/i,
    hints: {
      hint1Fa: "عبارت It's مخفف It is است؛ آیا می‌توان گفت It is tail is short؟",
      hint2Fa: "برای صفت ملکی «مالِ آن» پیش از اسم از Its بدون آپاستروف استفاده کنید.",
      finalAnswerFa: "نمونهٔ درست: Look at that fox. Its tail is short.",
      ruleSummaryFa: "Its + اسم (مالِ آن) | It's = It is (فاعل + فعل).",
    },
  },
  {
    code: "g9-3-2-double-determiner",
    titleFa: "آوردن حرف تعریف a/an/the کنار صفت ملکی پیش از اسم",
    signalFa: "هم‌نشینی a/an/the با صفت ملکی مانند the my car یا a his cat.",
    pattern: /\b(?:(?:a|an|the)\s+(?:my|your|his|her|its|our|their)|(?:my|your|his|her|its|our|their)\s+(?:a|an|the))\s+[a-z]+\b/i,
    hints: {
      hint1Fa: "صفات ملکی خودشان تعیین‌کننده (determiner) هستند؛ آیا کنارشان به a، an یا the نیاز دارند؟",
      hint2Fa: "حرف تعریف اضافه را حذف کنید و فقط صفت ملکی را پیش از اسم بیاورید.",
      finalAnswerFa: "نمونهٔ درست: My car is in the yard. / His cat is very quiet.",
      ruleSummaryFa: "صفت ملکی + اسم (هرگز a/an/the کنار صفت ملکی نمی‌آید).",
    },
  },
  {
    code: "g9-3-2-whose-vs-whos",
    titleFa: "اشتباه گرفتن Whose (مال چه کسی) با Who's (مخفف Who is)",
    signalFa: "نوشتن Who's پیش از اسم مانند Who's wallet is this? یا Who's car is in the yard?",
    pattern: /\bwho's\s+(?:wallet|car|book|cat|dog|room|bag|pen|phone|house|hat|coat|shoes|keys|bike|desk)\b/i,
    hints: {
      hint1Fa: "Who's یعنی «چه کسی هست»؛ اینجا می‌خواهیم بپرسیم این کیف «مالِ چه کسی» است.",
      hint2Fa: "برای پرسش مالکیت پیش از اسم از Whose بدون آپاستروف استفاده کنید.",
      finalAnswerFa: "نمونهٔ درست: Whose wallet is this?",
      ruleSummaryFa: "Whose + اسم (مالِ چه کسی) | Who's = Who is (چه کسی هست).",
    },
  },
  {
    code: "g9-3-2-subject-pronoun-before-noun",
    titleFa: "آوردن ضمیر فاعلی به جای صفت ملکی پیش از اسم",
    signalFa: "نوشتن ضمایری مثل They room is clean یا We school is near the park.",
    pattern: /\b(?:i|you|he|we|they)\s+(?:car|cat|dog|room|house|school|bag|wallet|pen|teacher|brother|sister|father|mother|tail|desk|bike)\b/i,
    hints: {
      hint1Fa: "ضمیر فاعلی (they, we, he, I) به‌تنهایی به جای اسم می‌آید، نه پیش از اسم.",
      hint2Fa: "ضمیر فاعلی را با صفت ملکی متناظر آن (their, our, his, my) جایگزین کنید.",
      finalAnswerFa: "نمونهٔ درست: Their room is clean. / Our school is near the park.",
      ruleSummaryFa: "I->my, you->your, he->his, she->her, it->its, we->our, they->their.",
    },
  },
];

export const G9_3_2_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: آزمون باز کردن مخفف (It is / Who is) و نقش تعیین‌کننده",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. پیش از اسم برای بیان مالکیت («مالِ من/او/آن/آنها»)",
      choiceEn: "my / your / his / her / its / our / their + Noun",
      cuesFa: "صفات ملکی تعیین‌کننده هستند و بدون a/an/the پیش از اسم می‌آیند",
      exampleEn: "My car / His cat / Her dog / Its tail / Our school / Their room",
    },
    {
      conditionFa: "۲. اگر بتوانید به جای واژه it is یا who is بگذارید",
      choiceEn: "it's (= it is) / who's (= who is)",
      cuesFa: "آپاستروف فقط نشان‌دهندهٔ حذف حرف در شکل مخفف فعل is است",
      exampleEn: "It's very fast. / Who's that man?",
    },
    {
      conditionFa: "۳. پرسش مالکیت پیش از اسم",
      choiceEn: "Whose + Noun + is this/that?",
      cuesFa: "در پاسخ از صفت ملکی پیش از اسم استفاده می‌کنیم",
      exampleEn: "Whose wallet is this? - It's my wallet.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "صفت ملکی its (بدون آپاستروف)",
      leftFormulaEn: "Its tail is short.",
      rightTitleFa: "شکل مخفف it's (= it is)",
      rightFormulaEn: "It's a fox. / It's very fast. (NOT It's tail)",
      noteFa: "پیش از اسم برای «مالِ آن» هرگز آپاستروف نمی‌گذاریم.",
    },
    {
      leftTitleFa: "پرسش مالکیت Whose (بدون آپاستروف)",
      leftFormulaEn: "Whose wallet is this?",
      rightTitleFa: "شکل مخفف who's (= who is)",
      rightFormulaEn: "Who's in the yard? (NOT Who's wallet)",
      noteFa: "اگر بعد از کلمه اسم باشد و معنی «مالِ چه کسی» بدهد، Whose درست است.",
    },
    {
      leftTitleFa: "صفت ملکی به‌عنوان تعیین‌کننده",
      leftFormulaEn: "My car is in the yard.",
      rightTitleFa: "خطای تعیین‌کنندهٔ دوتایی یا ضمیر فاعلی",
      rightFormulaEn: "NOT the my car / NOT my a car / NOT I car",
      noteFa: "صفت ملکی جایگزین a/the می‌شود و قبل از اسم نمی‌توان از ضمیر فاعلی استفاده کرد.",
    },
  ],
  reinforcementItemIds: ["g9-3-2-ref-1", "g9-3-2-ref-2"],
};
