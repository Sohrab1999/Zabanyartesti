/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g8-3-1] (صفحات ۳۳ و ۳۴).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G8_3_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g8-3-1-subject-pronoun-instead-of-possessive",
    titleFa: "استفاده از ضمیر فاعلی پیش از اسم به جای صفت ملکی",
    signalFa: "گذاشتن I / you / he / she / it / we / they پیش از اسم (مانند She pens یا We house).",
    pattern:
      /\b(?:i|you|he|she|it|we|they)\s+(?:bag|bags|pen|pens|house|houses|book|books|car|cars|dog|cat|sister|sisters|brother|brothers|mosques|milk)\b/i,
    hints: {
      hint1Fa: "پیش از اسم برای نشان دادن «مالِ چه کسی» از ضمیر فاعلی استفاده می‌کنیم یا صفت ملکی؟",
      hint2Fa: "از جدول صفحهٔ ۳۳ کتاب، صفت ملکی متناظر با فاعل را جایگزین کنید (I→my, she→her, we→our, they→their).",
      finalAnswerFa: "نمونهٔ درست: Her pens are on the table. / Our house is in this street.",
      ruleSummaryFa: "قانون طلایی: پیش از اسم فقط صفت ملکی (my / your / his / her / its / our / their) می‌آید، نه ضمیر فاعلی.",
    },
  },
  {
    code: "g8-3-1-choosing-their-for-plural-object",
    titleFa: "انتخاب نادرست their به‌خاطر جمع بودن اسمِ مملوک",
    signalFa: "انتخاب their برای مالک مفرد (he / she / Ali / Reza) هنگام جمع بودن اسم بعد از آن (مانند She has two pens. Their pens...).",
    pattern:
      /\b(?:she|he|it|ali|sara|reza|maryam|my\s+(?:friend|brother|sister))\s+has\b.*\btheir\b/i,
    hints: {
      hint1Fa: "مالکِ آن اشیا چند نفر است؟ آیا فاعل جملهٔ اول یک نفر (she / he / Ali) نیست؟",
      hint2Fa: "صفت ملکی فقط از «مالک» پیروی می‌کند نه از مفرد یا جمع بودن شیء؛ پس برای she باید Her و برای he/Ali باید His بنویسید.",
      finalAnswerFa: "نمونهٔ درست: She has two pens. Her pens are on the table. / Ali has three books. His books are new.",
      ruleSummaryFa: "اصل مالکیت: جمع بودن مملوک (two pens / three books) صفت ملکی را به their تبدیل نمی‌کند.",
    },
  },
  {
    code: "g8-3-1-standalone-possessive-adj",
    titleFa: "آوردن صفت ملکی بدون اسم یا اشتباه it's به‌جای its",
    signalFa: "قرار گرفتن صفت ملکی به‌تنهایی در آخر جمله (This bag is my.) یا نوشتن it's با آپاستروف پیش از اسم.",
    pattern:
      /\b(?:is|are|am)\s+(?:my|your|her|our|their|its)\s*[.!?]?$|\bit's\s+(?:old|new|big|small|milk|color|name|mosques)\b/i,
    hints: {
      hint1Fa: "طبق نکتهٔ ۱ صفحهٔ ۳۴ کتاب، آیا صفت ملکی می‌تواند بدون اسم بیاید؟ و آیا its ملکی آپاستروف دارد؟",
      hint2Fa: "صفت ملکی را دقیقاً پیش از یک اسم بیاورید (This is my bag.) و برای «مال آن» از its بدون آپاستروف استفاده کنید.",
      finalAnswerFa: "نمونهٔ درست: This is my bag. / Isfahan is famous for its old mosques.",
      ruleSummaryFa: "نکتهٔ ۱ کتاب: صفت ملکی به‌تنهایی معنی ندارد و همیشه پیش از اسم می‌آید؛ its ملکی بدون آپاستروف است.",
    },
  },
  {
    code: "g8-3-1-his-her-gender-swap",
    titleFa: "جابه‌جایی his و her برای مالک مذکر و مؤنث",
    signalFa: "به کار بردن his برای مالک مؤنث (she / Sara) یا her برای مالک مذکر (he / Ali / Reza).",
    pattern:
      /\b(?:she|sara|maryam|mina)\s+has\b.*\bhis\b|\b(?:he|ali|reza|amir)\s+has\b.*\bher\b/i,
    hints: {
      hint1Fa: "در فارسی هر دو را «او» می‌گوییم؛ اما در جملهٔ اول مالک مذکر است (he / Ali / Reza) یا مؤنث (she / Sara)؟",
      hint2Fa: "برای مالک مذکر از his و برای مالک مؤنث از her استفاده کنید.",
      finalAnswerFa: "نمونهٔ درست: She → Her pens / Ali (He) → His books",
      ruleSummaryFa: "تفکیک جنسیت در صفت ملکی: he / Ali → his | she / Sara → her.",
    },
  },
];

export const G8_3_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: جدول ۷ صفت ملکی، تلهٔ مملوک جمع و حضور اسم پس از صفت ملکی",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. نگاشت مستقیم مالک به صفت ملکی (صفحهٔ ۳۳)",
      choiceEn: "I->my, you->your, he->his, she->her, it->its, we->our, they->their",
      cuesFa: "ابتدا فاعل مالک را در جملهٔ اول پیدا کن و معادل دقیق ملکی آن را قبل از اسم بنویس",
      exampleEn: "She has two pens. Her pens are on the table.",
    },
    {
      conditionFa: "۲. وابستگی به مالک نه مفرد یا جمع بودن مملوک",
      choiceEn: "Singular Owner + Her / His + Plural Noun",
      cuesFa: "جمع شدن اسم (pens / books / sisters) صفت ملکی را به their تغییر نمی‌دهد؛ مالک را ببین",
      exampleEn: "Ali has three books. His books are new.",
    },
    {
      conditionFa: "۳. حضور اجباری اسم بعد از صفت ملکی و تفاوت its / it's",
      choiceEn: "Possessive Adjective + Noun / its + Noun (no apostrophe)",
      cuesFa: "صفت ملکی تنها در آخر جمله نمی‌آید و صفت ملکی it یعنی its هرگز آپاستروف ندارد",
      exampleEn: "Isfahan is famous for its old mosques.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "تبعیت از مالک حتی با اسم جمع",
      leftFormulaEn: "She has two pens. Her pens are...",
      rightTitleFa: "انتخاب their به‌خاطر جمع بودن شیء",
      rightFormulaEn: "NOT She has two pens. Their pens...",
      noteFa: "چون مالک She یک نفر است، برای دو یا چند خودکار هم صفت ملکی Her می‌آید.",
    },
    {
      leftTitleFa: "صفت ملکی پیش از اسم (نه ضمیر فاعلی)",
      leftFormulaEn: "Our house is in this street.",
      rightTitleFa: "آوردن ضمیر فاعلی یا صفت ملکی تنها",
      rightFormulaEn: "NOT We house is... / NOT This bag is my.",
      noteFa: "طبق نکتهٔ ۱ کتاب، صفت ملکی تنها معنی ندارد و همیشه باید قبل از یک اسم بیاید.",
    },
    {
      leftTitleFa: "تفکیک his / her و its / it's",
      leftFormulaEn: "His books / Her bag / its old mosques",
      rightTitleFa: "جابه‌جایی جنسیت یا افزودن آپاستروف به its",
      rightFormulaEn: "NOT Ali -> Her books / NOT it's mosques",
      noteFa: "برای مذکر his، برای مؤنث her و برای شیء یا شهر صفت ملکی its بدون آپاستروف می‌آید.",
    },
  ],
  reinforcementItemIds: ["g8-3-1-ref-1", "g8-3-1-ref-2"],
};
