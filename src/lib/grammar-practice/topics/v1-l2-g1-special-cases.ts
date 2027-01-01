/**
 * دو چرخهٔ ۶مرحله‌ای استثناها و نکات کنکوری مبحث [l2-g1] (`vision-one:l2-g1`):
 * ۱) کاربرد much / a lot / a little / a bit (نه very) پیش از صفت برتری (خط ۲۰۴ منبع)
 * ۲) صفات بی‌قاعده، صفات مختوم به -ed/-ing با more/most و elder بدون than (خطوط ۱۸۸ و ۲۰۴ منبع)
 */

import type { SpecialCaseModule } from "../types";

export const V1_L2_G1_SPECIAL_CASES: readonly SpecialCaseModule[] = [
  {
    id: "v1-l2-g1-sc-comparative-intensifiers",
    titleFa: "استثنای ۱: تشدیدکننده‌های much / a lot / a little / a bit پیش از صفت برتری (نه very)",
    sourceRefFa: "برگرفته از نکتهٔ کنکوری Vision 1 (درس ۲، خط ۲۰۴) و مثال رسمی کتاب (خط ۲۱۲)",
    generalRuleFa:
      "در حالت عادی برای تشدید صفت ساده از very استفاده می‌کنیم (مانند very cheap یا very expensive).",
    specialConditionFa:
      "اما پیش از صفت «برتری» هرگز very نمی‌آید؛ برای معنای «خیلی» از much یا a lot و برای معنای «کمی» از a little یا a bit استفاده می‌کنیم.",
    generalLabelFa: "پیش از صفت ساده (very):",
    specialLabelFa: "پیش از صفت برتری (much / a lot / a bit):",
    comparisons: [
      {
        generalEn: "This bicycle is very cheap.",
        specialEn: "This bicycle is a lot / much cheaper than that car.",
        noteFa: "پیش از صفت سادهٔ cheap واژهٔ very درست است، اما پیش از صفت برتری cheaper باید a lot یا much آورد.",
        origin: "textbook",
      },
      {
        generalEn: "Gold is very expensive.",
        specialEn: "Gold is much more expensive than silver.",
        noteFa: "حتی پیش از صفت برتری چندبخشی (more expensive) نیز به جای very از much یا a lot استفاده می‌شود.",
        origin: "supplementary",
      },
      {
        generalEn: "The test was very easy.",
        specialEn: "Today's test is a little easier than yesterday's.",
        noteFa: "برای بیان «کمی آسان‌تر» پیش از صفت برتری easier از a little یا a bit استفاده می‌کنیم.",
        origin: "supplementary",
      },
    ],
    diagnosticItem: {
      id: "v1-l2-g1-sc1-diag",
      difficulty: "medium",
      format: "mcq",
      origin: "supplementary",
      promptEn: "This book is ___ (very / much) more interesting than that one.",
      promptFa: "تشدیدکنندهٔ درست پیش از صفت برتری more interesting را انتخاب کنید.",
      cueHighlight: "___ more interesting than",
      options: ["much", "very", "most", "more"],
      acceptedAnswers: ["much"],
      optionErrorMap: {
        1: "l2g1-very-before-comparative",
        2: "l2g1-double-comparative",
        3: "l2g1-double-comparative",
      },
      correctReasonFa: "چون more interesting صفت برتری است، very غیرمجاز است و much (یا a lot) گزینهٔ درست است.",
      fullSentenceEn: "This book is much more interesting than that one.",
    },
    focusedHintFa:
      "چون more interesting صفت «برتری» است، very غیرمجاز است و باید از much یا a lot استفاده کنید.",
    consolidationItems: [
      {
        id: "v1-l2-g1-sc1-c1",
        difficulty: "medium",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "Today's exam was ___ (a lot / very) easier than last week's.",
        promptFa: "تشدیدکنندهٔ مجاز برای «خیلی آسان‌تر» را بنویسید (a lot یا much).",
        cueHighlight: "___ easier than",
        acceptedAnswers: ["a lot", "much"],
        itemErrorRules: [
          { errorCode: "l2g1-very-before-comparative", exactWrong: ["very", "so", "too"] },
          { errorCode: "l2g1-double-comparative", exactWrong: ["more", "most"] },
        ],
        correctReasonFa: "پیش از صفت برتری easier به جای very از a lot یا much استفاده می‌شود.",
        fullSentenceEn: "Today's exam was a lot easier than last week's.",
      },
      {
        id: "v1-l2-g1-sc1-c2",
        difficulty: "medium",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "My bag is ___ (a bit / very) heavier than your bag.",
        promptFa: "تشدیدکنندهٔ مجاز برای «کمی سنگین‌تر» را بنویسید (a bit یا a little).",
        cueHighlight: "___ heavier than",
        acceptedAnswers: ["a bit", "a little"],
        itemErrorRules: [
          { errorCode: "l2g1-very-before-comparative", exactWrong: ["very", "so", "too"] },
          { errorCode: "l2g1-double-comparative", exactWrong: ["more", "most"] },
        ],
        correctReasonFa: "برای معنای «کمی» پیش از صفت برتری heavier از a bit یا a little استفاده می‌کنیم، نه very.",
        fullSentenceEn: "My bag is a bit heavier than your bag.",
      },
    ],
  },
  {
    id: "v1-l2-g1-sc-irregular-ed-elder",
    titleFa: "استثنای ۲: صفات بی‌قاعده، صفات -ed/-ing و elder بدون than",
    sourceRefFa: "برگرفته از جدول بی‌قاعده‌ها و نکات کنکوری Vision 1 (درس ۲، خطوط ۱۸۸ و ۲۰۴)",
    generalRuleFa:
      "صفات کوتاه یک‌بخشی معمولاً با افزودن پسوندهای -er و -est به شکل برتری و برترین درمی‌آیند.",
    specialConditionFa:
      "اما سه استثنای مهم منبع را رعایت کنید: (۱) صفات بی‌قاعده شکل ویژه دارند (good→better، bad→worse، little→less، far→farther)، (۲) صفات مختوم به -ed/-ing حتی اگر کوتاه باشند فقط more/most می‌گیرند، و (۳) elder/eldest فقط پیش از عضو خانواده و بدون than می‌آید.",
    generalLabelFa: "قاعدهٔ عمومی یا همراه با than:",
    specialLabelFa: "استثنای جدول و نکات کنکوری منبع:",
    comparisons: [
      {
        generalEn: "He is older than me.",
        specialEn: "He is my elder brother.",
        noteFa: "واژهٔ elder فقط پیش از اسم عضو خانواده و بدون than می‌آید؛ در حضور than حتماً older به کار می‌رود.",
        origin: "textbook",
      },
      {
        generalEn: "tall → taller than",
        specialEn: "tired → more tired than",
        noteFa: "صفات مختوم به -ed و -ing (مانند tired، bored، boring) هرگز -er/-est نمی‌گیرند و فقط با more/most می‌آیند.",
        origin: "textbook",
      },
      {
        generalEn: "cheap → cheaper / the cheapest",
        specialEn: "little → less / the least · bad → worse / the worst",
        noteFa: "صفات بی‌قاعدهٔ جدول منبع با -er/-est صرف نمی‌شوند و شکل اختصاصی دارند.",
        origin: "textbook",
      },
    ],
    diagnosticItem: {
      id: "v1-l2-g1-sc2-diag",
      difficulty: "medium",
      format: "mcq",
      origin: "supplementary",
      promptEn: "Choose the correct forms: He has ___ (little) time than me, and he looks ___ (tired) than yesterday.",
      promptFa: "شکل برتری دقیق صفت بی‌قاعدهٔ little و صفت -edدار tired را انتخاب کنید.",
      cueHighlight: "little + than · tired (-ed) + than",
      options: ["less / more tired", "littler / tireder", "less / tireder", "more little / more tired"],
      acceptedAnswers: ["less / more tired"],
      optionErrorMap: {
        1: "l2g1-regularized-irregular-adj",
        2: "l2g1-ed-ing-with-er-or-elder-with-than",
        3: "l2g1-regularized-irregular-adj",
      },
      correctReasonFa: "little صفت بی‌قاعده است (less) و tired به -ed ختم شده پس با more می‌آید (more tired).",
      fullSentenceEn: "He has less time than me, and he looks more tired than yesterday.",
    },
    focusedHintFa:
      "little صفت بی‌قاعده است (less) و tired صفت مختوم به -ed است که هیچ‌گاه -er نمی‌گیرد (more tired).",
    consolidationItems: [
      {
        id: "v1-l2-g1-sc2-c1",
        difficulty: "hard",
        format: "fill-blank",
        origin: "supplementary",
        promptEn:
          'Fix the two mistakes in "She is elder than her brother and more happier." → She is ___ than her brother and ___ happier. (دو واژه را با / بنویس)',
        promptFa: "دو خطای elder than و more happier را اصلاح کنید و دو واژهٔ جایگزین را با / بنویسید.",
        cueHighlight: "___ than her brother · ___ happier",
        acceptedAnswers: ["older / much", "older / a lot", "older/much", "older/a lot", "older, much", "older, a lot"],
        itemErrorRules: [
          { errorCode: "l2g1-ed-ing-with-er-or-elder-with-than", pattern: /\belder\b/i },
          { errorCode: "l2g1-double-comparative", exactWrong: ["older / more", "older/more", "older, more"] },
          { errorCode: "l2g1-very-before-comparative", exactWrong: ["older / very", "older/very", "older, very"] },
        ],
        correctReasonFa: "پیش از than به جای elder باید older نوشت و پیش از happier به جای more از much یا a lot استفاده کرد.",
        fullSentenceEn: "She is older than her brother and much happier.",
      },
      {
        id: "v1-l2-g1-sc2-c2",
        difficulty: "hard",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "This film is ___ (boring) than the last one, and it is ___ (bad) movie of the year. (دو پاسخ را با / بنویس)",
        promptFa: "شکل برتری boring و شکل برترین bad را با خط کج (/) از هم جدا کنید.",
        cueHighlight: "boring (-ing) + than · bad + of the year",
        acceptedAnswers: ["more boring / the worst", "more boring/the worst", "more boring, the worst"],
        itemErrorRules: [
          { errorCode: "l2g1-ed-ing-with-er-or-elder-with-than", pattern: /\bboringer\b/i },
          { errorCode: "l2g1-regularized-irregular-adj", pattern: /\b(?:baddest|badder|most\s+bad)\b/i },
          { errorCode: "l2g1-missing-the-in-superlative", exactWrong: ["more boring / worst", "more boring/worst", "more boring, worst"] },
        ],
        correctReasonFa: "boring به -ing ختم شده (more boring) و صفت برترین بی‌قاعدهٔ bad با the می‌شود the worst.",
        fullSentenceEn: "This film is more boring than the last one, and it is the worst movie of the year.",
      },
    ],
  },
];
