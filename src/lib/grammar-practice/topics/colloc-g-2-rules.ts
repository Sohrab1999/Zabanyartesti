/**
 * قوانین ۳گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [colloc-g-2]
 * (ساختارهای صفت + اسم و قید + صفت در بیان طبیعی).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const COLLOC_G_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "colloc-g-2-adj-noun-literal-swap",
    titleFa: "جایگزینی صفت تحت‌اللفظی پیش از اسم (مثل strong rain / big traffic)",
    signalFa: "انتخاب strong، big یا hard پیش از rain / traffic / snow، یا انتخاب heavy پیش از wind.",
    pattern: /\b(?:strong|big|hard|large)\s+(?:rain|traffic|snow)\b|\b(?:heavy|big|hard)\s+wind\b|\b(?:sour|strong)\s+(?:cold|disappointment)\b/i,
    hints: {
      hint1Fa: "به کل ترکیب صفت + اسم به عنوان یک بستهٔ انگلیسی نگاه کن، نه ترجمهٔ کلمه‌به‌کلمهٔ فارسی.",
      hint2Fa: "در انگلیسی باران، برف و ترافیک با heavy، سرما و ناامیدی با bitter و باد با strong هم‌نشین می‌شوند.",
      finalAnswerFa: "صورت استاندارد: heavy rain / heavy traffic / bitter cold / strong wind.",
      ruleSummaryFa: "صفت‌های شدت‌دهندهٔ اسم ثابت هستند: heavy rain/traffic، bitter cold، strong wind.",
    },
  },
  {
    code: "colloc-g-2-wrong-intensifier-adv",
    titleFa: "انتخاب قید تشدیدکنندهٔ نامتناسب یا very تکراری پیش از صفت",
    signalFa: "ترکیب‌هایی مثل strongly unlikely، heavily concerned، deeply forbidden یا very unlikely.",
    pattern: /\b(?:strongly|heavily|bitterly|strictly|very)\s+(?:unlikely|likely|successful|recommended)\b|\b(?:heavily|strictly|highly|very)\s+concerned\b|\b(?:deeply|heavily|bitterly|strongly|very)\s+(?:forbidden|prohibited|confidential)\b/i,
    hints: {
      hint1Fa: "نوع کلمه (قید) درست است، اما کدام قید تشدیدکننده به‌طور طبیعی با این صفت هم‌نشین می‌شود؟",
      hint2Fa: "deeply برای صفات عاطفی (concerned)، highly برای احتمال و کیفیت (unlikely) و strictly برای قوانین (forbidden) به کار می‌رود.",
      finalAnswerFa: "ترکیب‌های طبیعی: deeply concerned، highly unlikely، strictly forbidden.",
      ruleSummaryFa: "به‌جای very یا قید تصادفی: deeply + عاطفه | highly + احتمال | strictly + قانون.",
    },
  },
  {
    code: "colloc-g-2-adj-instead-of-adv",
    titleFa: "به‌کاربردن صفت به‌جای قید (-ly) پیش از یک صفت",
    signalFa: "حذف پسوند -ly پیش از صفات هدف؛ مثل high unlikely، deep concerned یا strict forbidden.",
    pattern: /\b(?:high|deep|strict|heavy|strong|bitter)\s+(?:unlikely|likely|successful|recommended|concerned|disappointed|forbidden|prohibited|confidential)\b/i,
    hints: {
      hint1Fa: "کلمهٔ بعد از جای‌خالی اسم است یا صفت؟",
      hint2Fa: "برای توصیف یک صفت (unlikely / concerned / forbidden) باید از قید دارای پسوند -ly استفاده کرد، نه صفت.",
      finalAnswerFa: "صورت صحیح: highly unlikely / deeply concerned / strictly forbidden.",
      ruleSummaryFa: "پیش از اسم → صفت (heavy traffic) | پیش از صفت → قید -ly (highly unlikely).",
    },
  },
];

export const COLLOC_G_2_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: کارت ۳گانهٔ قیدهای تشدیدکننده و صفت‌های ثابت",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. صفت قوی + اسم (پدیده‌های جوی و ترافیک)",
      choiceEn: "heavy rain / heavy traffic / bitter cold / strong wind",
      cuesFa: "اگر کلمهٔ بعد اسم است، صفت ثابتِ همان اسم را انتخاب کنید.",
      exampleEn: "We were caught in heavy traffic on our way to the airport.",
    },
    {
      conditionFa: "۲. قید تشدیدکننده + صفت عاطفی یا احتمال",
      choiceEn: "deeply concerned / deeply disappointed | highly unlikely",
      cuesFa: "deeply با عواطف و احساسات؛ highly با احتمال و موفقیت.",
      exampleEn: "It is highly unlikely that the flight will be canceled.",
    },
    {
      conditionFa: "۳. قید تشدیدکننده + قوانین و محدودیت‌ها",
      choiceEn: "strictly forbidden / strictly confidential",
      cuesFa: "برای مقررات، ممنوعیت‌ها و موارد محرمانه از strictly استفاده کنید.",
      exampleEn: "Smoking is strictly forbidden inside the building.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "باران و ترافیک (heavy)",
      leftFormulaEn: "heavy rain / heavy traffic / heavy snow",
      rightTitleFa: "خطای ترجمهٔ لفظی",
      rightFormulaEn: "NOT strong rain / NOT big traffic / NOT hard rain",
      noteFa: "در انگلیسی شدت بارش و ترافیک با heavy بیان می‌شود.",
    },
    {
      leftTitleFa: "قید تخصصی با پسوند -ly",
      leftFormulaEn: "deeply concerned / highly unlikely",
      rightTitleFa: "خطای قید نامتناسب یا حذف -ly",
      rightFormulaEn: "NOT heavily concerned / NOT high unlikely / NOT very unlikely",
      noteFa: "پیش از صفت حتماً قید -ly هم‌نشینِ همان صفت را بیاورید.",
    },
    {
      leftTitleFa: "سرمای شدید و قوانین",
      leftFormulaEn: "bitter cold / strictly forbidden",
      rightTitleFa: "خطای جایگزینی نادرست",
      rightFormulaEn: "NOT strong cold / NOT strict forbidden / NOT deeply forbidden",
      noteFa: "هر جفت را به‌صورت یک بستهٔ کامل (Chunk) به خاطر بسپارید.",
    },
  ],
  reinforcementItemIds: ["colloc-g-2-ref-1", "colloc-g-2-ref-2"],
};
