/**
 * فهرست ۶ کد خطای اختصاصی مبحث [l2-g1] (`vision-one:l2-g1`)، نردبان راهنمای ۳پله‌ای
 * و بستهٔ بازآموزی با نمودار تصمیم‌گیری ۳شاخه‌ای (برابری / برتری / برترین) و جدول نکات کنکوری.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const V1_L2_G1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "l2g1-double-comparative",
    titleFa: "ترکیب هم‌زمان more با -er یا most با -est (درجهٔ مضاعف)",
    signalFa: "ساختارهای مضاعف مانند more cheaper، more happier، more better یا the most tallest / most hot",
    pattern: /\b(?:more\s+(?:[a-z]{2,}er|better|worse|farther|further|less|hot|big)|most\s+(?:[a-z]{2,}est|best|worst|farthest|furthest|least|hot|big))\b/i,
    hints: {
      hint1Fa: "نشانه‌های درجهٔ صفت را دو بار کنار هم آورده‌اید؛ یا از پسوند استفاده کنید یا از more / most.",
      hint2Fa: "صفات یک‌بخشی فقط -er / -est می‌گیرند و صفات بی‌قاعده خودشان برتری/برترین‌اند؛ more یا most اضافی را حذف کنید.",
      finalAnswerFa: "هرگز more را با -er یا better/worse/less، و هرگز most را با -est یا best/worst ترکیب نکنید (مثلاً cheaper، the hottest، less).",
      ruleSummaryFa: "یک نشانه کافی است: تک‌بخشی ← -er/-est | چندبخشی ← more/the most (ترکیب هر دو ممنوع).",
    },
  },
  {
    code: "l2g1-very-before-comparative",
    titleFa: "استفاده از very پیش از صفت برتری",
    signalFa: "آوردن very پیش از صفت برتری (مانند very cheaper، very more interesting یا very easier)",
    pattern: /\bvery\s+(?:more\b|better|worse|farther|further|less|[a-z]{2,}er\b)/i,
    hints: {
      hint1Fa: "آیا واژهٔ very پیش از صفت «برتری» مجاز است؟ به نکتهٔ کنکوری کتاب دقت کنید.",
      hint2Fa: "پیش از صفت برتری (مثل cheaper / easier / more interesting) برای «خیلی» از much یا a lot و برای «کمی» از a little یا a bit استفاده کنید.",
      finalAnswerFa: "very فقط پیش از صفت ساده می‌آید؛ پیش از صفت برتری باید از much / a lot (خیلی) یا a little / a bit (کمی) استفاده کنید.",
      ruleSummaryFa: "پیش از صفت ساده ← very | پیش از صفت برتری ← much / a lot / a little / a bit (هرگز very).",
    },
  },
  {
    code: "l2g1-wrong-degree-for-cue",
    titleFa: "ناسازگاری درجهٔ صفت با نشانهٔ جمله یا ترتیب جمرساک",
    signalFa: "صفت برتری/برترین میان as...as، صفت برترین کنار than، صفت ساده کنار of all / in the hotel یا جابه‌جایی جمرساک",
    hints: {
      hint1Fa: "نشانهٔ مقایسه در جمله چیست؟ (as ... as ← ساده، than ← برتری، in ... / of all ← برترین).",
      hint2Fa: "میان as ... as فقط صفت ساده می‌آید؛ کنار than صفت برتری و همراه با in ... / of all صفت برترین با the لازم است.",
      finalAnswerFa: "درجهٔ صفت را دقیقاً با نشانهٔ جمله هماهنگ کنید: as + صفت ساده + as | برتری + than | the + برترین + in/of.",
      ruleSummaryFa: "as...as ← ساده | than ← برتری (-er/more) | in.../of all ← برترین (the -est/the most).",
    },
  },
  {
    code: "l2g1-missing-the-in-superlative",
    titleFa: "حذف حرف تعریف the پیش از صفت برترین",
    signalFa: "نوشتن hottest، worst، best، cheapest یا most بدون حرف تعریف the",
    hints: {
      hint1Fa: "شکل برترین صفت را درست شناخته‌اید، اما یک واژهٔ کوتاه و الزامی پیش از آن جا افتاده است.",
      hint2Fa: "پیش از صفات برترین (مانند hottest، best، worst، most dangerous) همیشه حرف تعریف the قرار دهید.",
      finalAnswerFa: "ساختار کامل صفت برترین همیشه همراه با the است: the hottest، the best، the worst، the most dangerous.",
      ruleSummaryFa: "پیش از صفت برترین (the -est / the most / the best / the worst) آوردن the الزامی است.",
    },
  },
  {
    code: "l2g1-regularized-irregular-adj",
    titleFa: "صرف باقاعدهٔ صفات بی‌قاعدهٔ جدول منبع",
    signalFa: "ساخت‌های غلط مانند gooder، badder، baddest، littler، more little، more bad یا farer",
    pattern: /\b(?:gooder|goodest|badder|baddest|littler|littlest|farer|farest|more\s+(?:good|bad|little)|most\s+(?:good|bad|little))\b/i,
    hints: {
      hint1Fa: "این صفت جزو ۵ صفت بی‌قاعدهٔ جدول کتاب است و با -er / -est یا more صرف نمی‌شود.",
      hint2Fa: "جدول بی‌قاعده‌ها را بررسی کنید: good→better/the best، bad→worse/the worst، far→farther/the farthest، little→less/the least.",
      finalAnswerFa: "صفات بی‌قاعده شکل ویژه دارند: little → less / the least و bad → worse / the worst و good → better / the best.",
      ruleSummaryFa: "۵ بی‌قاعدهٔ منبع: good/better/best · bad/worse/worst · far/farther/farthest · little/less/least · many,much/more/most.",
    },
  },
  {
    code: "l2g1-ed-ing-with-er-or-elder-with-than",
    titleFa: "افزودن -er/-est به صفات -ed/-ing یا آوردن elder همراه با than",
    signalFa: "صورت‌های غلط مانند tireder، boringer، boredest یا ترکیب elder than",
    pattern: /\b(?:tireder|tiredest|boringer|boringest|boreder|boredest|elder\s+than)\b/i,
    hints: {
      hint1Fa: "به دو نکتهٔ کنکوری منبع دقت کنید: صفات مختوم به -ed/-ing و کاربرد واژهٔ elder.",
      hint2Fa: "صفات -ed/-ing همیشه more/the most می‌گیرند (more tired / more boring) و elder هرگز با than نمی‌آید (older than).",
      finalAnswerFa: "برای صفات -ed/-ing از more/the most استفاده کنید (more tired، more boring) و پیش از than حتماً older به کار ببرید.",
      ruleSummaryFa: "صفات -ed/-ing ← همیشه more/most | واژهٔ elder ← فقط پیش از عضو خانواده و بدون than.",
    },
  },
];

export const V1_L2_G1_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: نمودار تصمیم‌گیری ۳شاخه‌ای درجهٔ صفت و نکات کنکوری",
  decisionBranches: [
    {
      conditionFa: "۱. برابری (دو چیز هم‌اندازه یا نفی هم‌اندازگی)",
      choiceEn: "as + adj + as  |  not so/as + adj + as",
      cuesFa: "as ... as · not so/as ... as · twice as ... as (صفت ساده)",
      exampleEn: "My mother is as kind as your mother.",
    },
    {
      conditionFa: "۲. برتری (مقایسهٔ دو چیز با یکدیگر)",
      choiceEn: "-er / more + adj + than",
      cuesFa: "than · تشدید مجاز: much / a lot / a little / a bit",
      exampleEn: "This bicycle is a lot cheaper than that car.",
    },
    {
      conditionFa: "۳. برترین (یکی در برابر کل یک گروه یا مکان)",
      choiceEn: "the + -est / the most + adj",
      cuesFa: "in the hotel · in Iran · of the year · of all",
      exampleEn: "It is the best room in this hotel.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "بی‌قاعده‌های پرتکرار (good / bad)",
      leftFormulaEn: "good → better / the best · bad → worse / the worst",
      rightTitleFa: "بی‌قاعده‌های جدول منبع (far / little / many, much)",
      rightFormulaEn: "far → farther / the farthest · little → less / the least · many/much → more / the most",
      noteFa: "این ۵ صفت هرگز -er/-est باقاعده (مثل gooder یا littler) نمی‌گیرند.",
    },
    {
      leftTitleFa: "پیش از صفت ساده (very)",
      leftFormulaEn: "very cheap / very expensive",
      rightTitleFa: "پیش از صفت برتری (بدون very و بدون more + -er)",
      rightFormulaEn: "much / a lot cheaper than  (✗ very cheaper, ✗ more cheaper)",
      noteFa: "پیش از صفت برتری برای «خیلی» از much/a lot و برای «کمی» از a little/a bit استفاده کنید؛ very و more + -er هرگز مجاز نیستند.",
    },
    {
      leftTitleFa: "صفات مختوم به -ed / -ing",
      leftFormulaEn: "tired / boring → more tired / the most boring",
      rightTitleFa: "تفاوت elder (بدون than) و older (با than)",
      rightFormulaEn: "my elder brother  ↔  older than me",
      noteFa: "صفات -ed/-ing همیشه more/most می‌گیرند و elder فقط پیش از عضو خانواده و بدون than می‌آید.",
    },
  ],
  reinforcementItemIds: ["v1-l2-g1-ref-1", "v1-l2-g1-ref-2"],
};
