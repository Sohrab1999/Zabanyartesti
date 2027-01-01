/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۲ برای مبحث [g12-1-3] (`grade-12:g12-1-3`):
 * یادگیری خوشه‌ای (خوشهٔ ۵تایی سفر و خوشهٔ سلامت) + پذیرش دوگانهٔ ۴ مورد چاپی جزوه در برابر انگلیسی استاندارد.
 */

import type { SpecialCaseModule } from "../module-types";

export const G12_1_3_SPECIAL_CASE_TRAVEL_HEALTH_VARIANTS: SpecialCaseModule = {
  id: "g12-1-3-sc-travel-health-variants",
  titleFa: "مورد ویژه ۲: خوشهٔ سفر و سلامت + ۴ مورد دوصورتیِ چاپ کتاب در برابر انگلیسی استاندارد",
  sourceRefFa: "کتاب جامع Vision Three — درس ۱، صفحات ۱۶ و ۱۷ (`grammar.ts` خطوط ۸۰۶–۸۸۳)",
  generalRuleFa:
    "بخش بزرگی از ۸۳ هم‌آیندی کتاب در دو بافتِ پرتکرارِ درک مطلب و کلوزتست یعنی «سفر» و «سلامت» جمع می‌شوند و در هر خوشه فعل یا اسم اختصاصی انگلیسی به‌جای ترجمهٔ تحت‌اللفظی فارسی می‌آید.",
  specialConditionFa:
    "دو نکتهٔ طلایی این بخش: (۱) خوشهٔ ۵تایی سفر در جدول منبع شامل «pack for a trip»، «travel agency»، «board a plane» (نه ride)، «baggage reclaim» و «go abroad» است و خوشهٔ سلامت شامل «take temperature»، «sore throat/eyes»، «blood pressure»، «heart attack» و «balanced diet»؛ (۲) چهار هم‌آیندی در چاپ کتاب صورت کمی متفاوت با انگلیسی معیار دارند که در این سامانه **هر دو صورتِ چاپی و استاندارد** کاملاً صحیح پذیرفته می‌شوند: «catch a flu / catch the flu»، «take turn / take turns»، «running nose / runny nose» و «spare no pain / spare no pains».",
  generalLabelFa: "یادگیری پراکندهٔ کلمات یا ترجمهٔ فارسی (ride a plane / get temperature)",
  specialLabelFa: "خوشهٔ ۵تایی سفر و خوشهٔ سلامت + پذیرش هم‌زمان ۴ صورت چاپی و استاندارد",
  comparisons: [
    {
      generalEn: "NOT: ride a plane | NOT: luggage take",
      specialEn: "travel agency -> pack for a trip -> board a plane -> baggage reclaim -> go abroad",
      noteFa: "ردیف‌های ۸۰۶، ۸۳۱، ۸۶۸، ۸۷۰ و ۸۸۳ منبع: زنجیرهٔ کامل ۵ هم‌آیندی سفر هوایی در جدول پایه دوازدهم.",
      origin: "textbook",
    },
    {
      generalEn: "NOT: get temperature | NOT: pain throat",
      specialEn: "take temperature | sore throat / eyes | blood pressure | heart attack | balanced diet",
      noteFa: "ردیف‌های ۸۰۸، ۸۱۵، ۸۳۲، ۸۳۳ و ۸۴۷ منبع: فعل اختصاصی تب گرفتن «take» و صفت گلودرد «sore» است.",
      origin: "textbook",
    },
    {
      generalEn: "Printed textbook: catch a flu | take turn | running nose | spare no pain",
      specialEn: "Standard English: catch the flu | take turns | runny nose | spare no pains",
      noteFa: "ردیف‌های ۸۱۶، ۸۴۶، ۸۵۱ و ۸۷۵ منبع: برای وفاداری به کتاب و انصاف آموزشی، هر دو صورت چاپی و معیار انگلیسی پذیرفته می‌شوند.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g12-1-3-sc2-diag",
    format: "mcq",
    difficulty: "hard",
    origin: "supplementary",
    promptFa: "روایت کوتاه سفر هوایی زیر را با ۴ هم‌آیندی دقیق خوشهٔ سفر از جدول کتاب کامل کنید:",
    promptEn: "First we visited a travel ___ and packed for our ___; then we ___ the plane and picked up our bags at ___.",
    cueHighlight: "travel agency | pack for a trip | board a plane (نه ride) | baggage reclaim",
    options: [
      "agency / trip / boarded / baggage reclaim",
      "agency / trip / rode / baggage reclaim",
      "office / voyage / boarded / gift shop",
      "agency / trip / took / fire station",
    ],
    acceptedAnswers: ["agency / trip / boarded / baggage reclaim"],
    optionErrorMap: {
      1: "g12-1-3-literal-persian-verb",
      2: "g12-1-3-literal-persian-verb",
      3: "g12-1-3-literal-persian-verb",
    },
    correctReasonFa:
      "چهار هم‌آیندی دقیق خوشهٔ سفر در کتاب «travel agency»، «pack for a trip»، «board a plane» (نه ride) و «baggage reclaim» هستند.",
    fullSentenceEn: "First we visited a travel agency and packed for our trip; then we boarded the plane and picked up our bags at baggage reclaim.",
  },
  focusedHintFa:
    "برای هواپیما فعل اختصاصی «board a plane» (نه ride)، برای سفر خارج «go abroad»، برای تحویل چمدان «baggage reclaim» و برای تب گرفتن «take temperature» (نه get) می‌آید.",
  consolidationItems: [
    {
      id: "g12-1-3-sc2-c1",
      format: "fill-blank",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۱ (پنجمین هم‌آیندی خوشهٔ سفر — ردیف ۸۸۳ منبع برای «به خارج از کشور رفتن»):",
      promptEn: "Next year, my cousin plans to ___ abroad to continue her medical studies.",
      cueHighlight: "هم‌آیندی ثابت کتاب: go abroad",
      acceptedAnswers: ["go"],
      itemErrorRules: [
        { errorCode: "g12-1-3-literal-persian-verb", exactWrong: ["ride", "do", "make", "get"], pattern: /^(?:ride|do|make|get)$/i },
      ],
      correctReasonFa:
        "هم‌آیندی رسمی ردیف ۸۸۳ جدول کتاب «go abroad» به معنای «به خارج از کشور رفتن» است.",
      fullSentenceEn: "Next year, my cousin plans to go abroad to continue her medical studies.",
    },
    {
      id: "g12-1-3-sc2-c2",
      format: "fill-blank",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۲ (پذیرش هم‌زمان صورت چاپی کتاب و انگلیسی استاندارد برای ردیف ۸۱۶):",
      promptEn: "Wear a warm jacket in winter, or you might catch ___.",
      cueHighlight: "هم صورت چاپی کتاب (a flu) و هم صورت معیار انگلیسی (the flu) کاملاً درست پذیرفته می‌شوند",
      acceptedAnswers: ["a flu", "the flu"],
      itemErrorRules: [
        { errorCode: "g12-1-3-wrong-preposition", exactWrong: ["of flu", "in flu", "to flu"], pattern: /^(?:of|in|to)\s+flu$/i },
      ],
      correctReasonFa:
        "در چاپ کتاب (خط ۸۱۶) «catch a flu» آمده و در انگلیسی معیار «catch the flu» رایج‌تر است؛ هر دو صورت پذیرفته می‌شوند.",
      fullSentenceEn: "Wear a warm jacket in winter, or you might catch a flu / the flu.",
    },
    {
      id: "g12-1-3-sc2-c3",
      format: "mcq",
      difficulty: "hard",
      origin: "supplementary",
      promptFa: "تثبیت ۳ (ترکیب ۳ هم‌آیندی خوشهٔ سلامت — ردیف‌های ۸۳۲، ۸۳۳ و ۸۶۰ منبع):",
      promptEn: "The nurse ___ my temperature because I had a ___ throat and didn't ___ well.",
      cueHighlight: "take temperature (نه get) | sore throat | feel well",
      options: [
        "took / sore / feel",
        "got / sore / feel",
        "took / heavy / feel",
        "gave / sore / do",
      ],
      acceptedAnswers: ["took / sore / feel"],
      optionErrorMap: {
        1: "g12-1-3-literal-persian-verb",
        2: "g12-1-3-intensifier-swap",
        3: "g12-1-3-literal-persian-verb",
      },
      correctReasonFa:
        "در خوشهٔ سلامت جدول کتاب، تب گرفتن «take temperature» (گذشته: took)، گلودرد «sore throat» و احساس سلامتی کردن «feel well» است.",
      fullSentenceEn: "The nurse took my temperature because I had a sore throat and didn't feel well.",
    },
  ],
};
