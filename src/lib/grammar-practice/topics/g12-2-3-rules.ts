/**
 * ۴ کد خطای اصلی سند بالادستی برای مبحث [g12-2-3] (`grade-12:g12-2-3` — پاراگراف‌نویسی، نگارش درس ۲ و ۳)
 * و بستهٔ بازآموزی «چتر Topic Sentence، پیوستگی (Unity)، منع اطلاعات جدید و ۵ ابزار Coherence + جدول ۴سطری خالص LTR».
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G12_2_3_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g12-2-3-new-info-in-conclusion",
    titleFa: "آوردن اطلاعات یا دلیل جدید در جملهٔ نتیجه‌گیری (Concluding Sentence)",
    signalFa: "جملهٔ پایانیِ حاوی موضوعی که قبلاً در جملات پشتیبانِ پاراگراف طرح نشده است",
    pattern: /(?:in\s+conclusion|all\s+in\s+all|indeed)[^.?!]*(?:museums|restaurants|salaries|holidays|diamonds|new\s+reason)/i,
    hints: {
      hint1Fa: "آیا نکته‌ای که در این جملهٔ پایانی آمده، قبلاً در جملات پشتیبانِ پاراگراف توضیح داده شده است؟",
      hint2Fa: "مطابق خط ۱۶۱۶ منبع، آوردن هرگونه اطلاعات جدید در Concluding Sentence ممنوع است؛ جملهٔ پایانی فقط همان ایدهٔ Topic Sentence را جمع‌بندی می‌کند.",
      finalAnswerFa: "نمونهٔ صحیح: All in all, air pollution, heavy traffic and high cost of living are the reasons that I prefer not to live in Tehran.",
      ruleSummaryFa: "Concluding Sentence = جمع‌بندی یا بازگوییِ نکات گفته‌شده (آوردن اطلاعات جدید مطلقاً ممنوع).",
    },
  },
  {
    code: "g12-2-3-too-broad-or-detail-as-topic",
    titleFa: "اشتباه گرفتن یک مثال جزئی (For example) یا عبارت بیش‌ازحد کلی با Topic Sentence",
    signalFa: "انتخاب جملهٔ حاوی مثال خاص (Macedonian coin) یا جملهٔ مبهم بدون جهت به‌عنوان جملهٔ موضوعی",
    pattern: /^(?:for\s+example|for\s+instance|first\s+of\s+all|tehran\s+is\s+a\s+city|gold\s+is\s+a\s+metal)/i,
    hints: {
      hint1Fa: "این جمله کلِ پاراگراف را زیر چتر خود می‌گیرد یا فقط یک مثال جزئی / جملهٔ بیش‌ازحد کلی است؟",
      hint2Fa: "Topic Sentence باید هم «موضوع (Topic)» و هم «ایدهٔ کنترل‌کننده (Controlling Idea)» را بیان کند تا خواننده محتوای کل پاراگراف را بفهمد.",
      finalAnswerFa: "نمونهٔ صحیح: Gold, a precious metal, is prized for two important features. | There are three important qualities necessary in a good boss.",
      ruleSummaryFa: "Topic Sentence = موضوع + ایدهٔ کنترل‌کننده (نه یک مثال جزئی For example و نه کلی‌گویی مبهم).",
    },
  },
  {
    code: "g12-2-3-unity-violation-missed",
    titleFa: "تشخیص ندادن جملهٔ نامربوط ناقض پیوستگی (Unity)",
    signalFa: "نگه داشتن جمله‌ای که با ایدهٔ کنترل‌کنندهٔ Topic Sentence همسو نیست (مثلاً نقره در پاراگراف طلا یا موزه‌ها در دلایل منفی تهران)",
    pattern: /\b(?:silver|spoons|museums|restaurants|football)\b/i,
    hints: {
      hint1Fa: "حتی اگر این جمله کلمهٔ مشابهی با موضوع کلی داشته باشد، آیا دقیقاً از ادعای خاصِ Topic Sentence پشتیبانی می‌کند؟",
      hint2Fa: "شرط «پیوستگی (Unity)» در خط ۱۶۵۲ منبع آن است که تک‌تک جملات پشتیبان در خدمت ایدهٔ کنترل‌کنندهٔ Topic Sentence باشند؛ هر جملهٔ خارج از چتر باید حذف شود.",
      finalAnswerFa: "جملهٔ ناقض پیوستگی در پاراگراف طلا: «Silver is also used to make spoons and forks...» و در پاراگراف تهران: «Tehran has many old museums...».",
      ruleSummaryFa: "Unity (پیوستگی) = همسویی ۱۰۰٪ تمام جملات پشتیبان با ایدهٔ کنترل‌کننده (حذف جملهٔ نامربوط).",
    },
  },
  {
    code: "g12-2-3-coherence-order-error",
    titleFa: "به‌هم‌ریختگی ترتیب منطقی، ربط‌دهنده‌ها یا موازنه (Coherence)",
    signalFa: "قرار گرفتن All in all / In conclusion پیش از جملات پشتیبان، جابه‌جایی First/Second/Third یا شکست موازنه (parallelism)",
    pattern: /\b(?:not\s+only\s+for\s+its\s+beauty\s+but\s+also\s+because|in\s+conclusion.*first\s+of\s+all)\b/i,
    hints: {
      hint1Fa: "به نشانه‌گذارهای ترتیب (First of all, In addition, The second, All in all) و ضمایر اشاره (This, These characteristics) دقت کن.",
      hint2Fa: "ترتیب منطقی پاراگراف: Topic Sentence ← پشتیبان ۱ (First / The most important) ← پشتیبان ۲ (In addition / The second) ← Concluding Sentence (All in all / Indeed) همراه با موازنه (parallelism).",
      finalAnswerFa: "نمونهٔ صحیح: In conclusion, gold is treasured not only for its beauty but also for its utility.",
      ruleSummaryFa: "Coherence = ۵ ابزار (کلیدواژه، ضمایر/مترادف/the، موازنه parallelism، ترتیب منطقی، کلمات ربط).",
    },
  },
];

export const G12_2_3_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: چتر Topic Sentence، پیوستگی (Unity)، منع اطلاعات جدید و انسجام (Coherence)",
  decisionBranches: [
    {
      conditionFa: "۱. نقشهٔ چتر پیوستگی (Unity): موضوع کلان در برابر ایدهٔ کنترل‌کننده",
      choiceEn: "Topic Sentence = Topic + Controlling Idea -> Every Supporting Sentence must serve the Controlling Idea",
      cuesFa: "صرفِ تکرار واژهٔ Tehran یا metal کافی نیست؛ هر جمله‌ای که خارج از جهت اصلی Topic Sentence باشد ناقض Unity است و باید حذف شود",
      exampleEn: "Topic: dislikes Tehran (pollution, traffic, cost) -> DROP: Tehran has many old museums.",
    },
    {
      conditionFa: "۲. مرز قطعی Topic Sentence، Supporting و Concluding Sentence",
      choiceEn: "Topic (umbrella) -> Supporting (First of all / For example / In addition) -> Concluding (All in all / no new info)",
      cuesFa: "مثال جزئی (For example) هیچ‌گاه Topic Sentence نیست و در جملهٔ پایانی (Concluding) آوردن هرگونه دلیل جدید ممنوع است",
      exampleEn: "Gold, a precious metal, is prized for two important features. -> In conclusion, gold is treasured for its beauty and utility.",
    },
    {
      conditionFa: "۳. ترتیب منطقی و ۵ ابزار ارتباط معنایی (Coherence)",
      choiceEn: "Logical Order + Transitions (First of all -> In addition -> All in all) + Pronouns ('This') + Parallelism",
      cuesFa: "برای مرتب‌سازی پاراگراف، اول Topic را بیاب، سپس ترتیب عددی و ضمایر ارجاعی (This / These) را دنبال کن و در پایان All in all / Indeed بگذار",
      exampleEn: "There are three qualities -> The most important is fairness -> The second is leadership -> Indeed, I would hire...",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "جملهٔ پشتیبانِ همسو با Unity (طلا)",
      leftFormulaEn: "First of all, gold has a lustrous beauty resistant to corrosion.",
      rightTitleFa: "جملهٔ نامربوطِ ناقض Unity (موضوع نقره)",
      rightFormulaEn: "DROP: Silver is also used to make spoons and forks in factories.",
      noteFa: "هر جمله‌ای که خارج از «دو ویژگی طلا» باشد پیوستگی (Unity) پاراگراف را می‌شکند.",
    },
    {
      leftTitleFa: "Topic Sentence (چتر کل پاراگراف)",
      leftFormulaEn: "Gold, a precious metal, is prized for two important features.",
      rightTitleFa: "مثال جزئی به‌جای Topic Sentence",
      rightFormulaEn: "NOT TOPIC: For example, a Macedonian coin remains untarnished today.",
      noteFa: "جملهٔ حاوی «For example» فقط پشتیبان یکی از جزئیات است، نه عنوان کل پاراگراف.",
    },
    {
      leftTitleFa: "Concluding Sentence (جمع‌بندی بدون اطلاعات جدید)",
      leftFormulaEn: "All in all, air pollution, heavy traffic and high cost of living...",
      rightTitleFa: "نتیجه‌گیری غلط با اطلاعات تازه",
      rightFormulaEn: "NOT: In conclusion, Tehran also has many old museums and restaurants.",
      noteFa: "در جملهٔ نتیجه‌گیری فقط نکاتِ ذکرشده در بدنه بازگویی می‌شوند؛ اطلاعات جدید ممنوع است.",
    },
    {
      leftTitleFa: "موازنه (Parallelism) در ابزار Coherence",
      leftFormulaEn: "not only for its beauty but also for its utility",
      rightTitleFa: "شکست ساختار موازی در جملهٔ پایانی",
      rightFormulaEn: "NOT: not only for its beauty but also because it is useful",
      noteFa: "همسانی دستوری دو سوی «not only ... but also» انسجام معنایی (Coherence) را تضمین می‌کند.",
    },
  ],
  reinforcementItemIds: ["g12-2-3-ref-1", "g12-2-3-ref-2"],
};
