/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه برای مبحث [l4-g2] (`vision-one:l4-g2`):
 * استثنای بسیار مهم منبع (خط ۳۷۶): حذف کامل حرف اضافه (Ø) پیش از today / yesterday /
 * tomorrow / tonight / nowadays / every / last / next و تقابل in the evening با on Friday evening.
 */

import type { SpecialCaseModule } from "../module-types";

export const V1_L4_G2_SPECIAL_CASE: SpecialCaseModule = {
  id: "v1-l4-g2-sc-zero-prep",
  titleFa: "مورد ویژه: حذف کامل حرف اضافه (Ø) پیش از last/next/every و تقابل in/on برای بخش روز",
  sourceRefFa: "برگرفته از نکتهٔ «استثنای بسیار مهم» (خط ۳۷۶) و جدول زمان (خطوط ۳۶۸–۳۷۰) در src/data/vision-one/grammar.ts",
  generalRuleFa:
    "در حالت عادی پیش از بازهٔ زمان یا بخش روز از حروف اضافهٔ in / on / at استفاده می‌کنیم: مثلاً at night، in summer، on Monday و in the evening.",
  specialConditionFa:
    "استثنای طلایی کتاب (خط ۳۷۶): پیش از واژه‌های today، yesterday، tomorrow، tonight، nowadays و عبارت‌های ساخته‌شده با every / last / next هرگز هیچ حرف اضافه‌ای (—) نمی‌آید. همچنین به محض چسبیدن نام روز به بخش روز، حرف اضافه از in به on تغییر می‌کند (in the evening ← on Friday evening).",
  generalLabelFa: "با حرف اضافه (قاعدهٔ عمومی):",
  specialLabelFa: "حذف حرف اضافه (Ø) یا روز+بخش روز:",
  comparisons: [
    {
      generalEn: "I saw him at night.",
      specialEn: "I saw him last night.",
      noteFa: "نکتهٔ رسمی منبع (خط ۳۷۶): پیش از night به‌تنهایی at می‌آید، اما به محض آمدن last هیچ حرف اضافه‌ای نمی‌گذاریم (NOT: at last night).",
      origin: "textbook",
    },
    {
      generalEn: "We study in the evening.",
      specialEn: "We have a class on Friday evening.",
      noteFa: "مقایسهٔ جدول منبع (خطوط ۳۶۸–۳۶۹): بخش روزِ تنها با in می‌آید، اما ترکیب «نام روز + بخش روز» همیشه با on به کار می‌رود.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "v1-l4-g2-sc-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "I saw my friend ___ last night.",
    promptFa: "گزینهٔ درست را بر اساس نکتهٔ «استثنای بسیار مهم» کتاب (خط ۳۷۶) انتخاب کنید:",
    cueHighlight: "last night → بدون حرف اضافه (—)",
    options: ["— (بدون حرف اضافه)", "at", "in", "on"],
    acceptedAnswers: ["— (بدون حرف اضافه)"],
    optionErrorMap: {
      1: "l4g2-prep-before-last-next-every",
      2: "l4g2-prep-before-last-next-every",
      3: "l4g2-prep-before-last-next-every",
    },
    correctReasonFa: "چون پیش از night واژهٔ last آمده است، طبق استثنای خط ۳۷۶ کتاب هیچ حرف اضافه‌ای نمی‌آوریم: last night.",
    fullSentenceEn: "I saw my friend last night.",
  },
  focusedHintFa:
    "دقت کنید: وجود کلمهٔ last پیش از night باعث حذف کامل حرف اضافه می‌شود. هرگز at last night، in last night یا on last night ننویسید — شکل درست فقط last night است.",
  consolidationItems: [
    {
      id: "v1-l4-g2-sc-c1",
      difficulty: "medium",
      format: "mcq",
      origin: "supplementary",
      promptEn: "We usually drink tea ___ the evening, but we eat out ___ Friday evening.",
      promptFa: "تثبیت ۱: تقابل بخش روزِ تنها (the evening) در برابر «نام روز + بخش روز» (Friday evening):",
      cueHighlight: "in the evening ↔ on Friday evening",
      options: ["in / on", "in / in", "on / in", "at / on"],
      acceptedAnswers: ["in / on"],
      optionErrorMap: {
        1: "l4g2-time-scale-confusion",
        2: "l4g2-time-scale-confusion",
        3: "l4g2-time-scale-confusion",
      },
      correctReasonFa: "برای the evening به‌تنهایی از in، اما برای Friday evening (نام روز + بخش روز) از on استفاده می‌کنیم.",
      fullSentenceEn: "We usually drink tea in the evening, but we eat out on Friday evening.",
    },
    {
      id: "v1-l4-g2-sc-c2",
      difficulty: "medium",
      format: "mcq",
      origin: "supplementary",
      promptEn: "They are going to visit Mashhad ___ next Friday ___ 8 o'clock.",
      promptFa: "تثبیت ۲: ترکیب استثنای حذف حرف اضافه پیش از next و ساعت دقیق:",
      cueHighlight: "next Friday (—) + 8 o'clock (at)",
      options: ["— / at", "on / at", "in / at", "— / in"],
      acceptedAnswers: ["— / at"],
      optionErrorMap: {
        1: "l4g2-prep-before-last-next-every",
        2: "l4g2-prep-before-last-next-every",
        3: "l4g2-time-scale-confusion",
      },
      correctReasonFa: "پیش از next Friday به دلیل وجود next هیچ حرف اضافه‌ای (—) نمی‌آید و پیش از ساعت دقیق 8 o'clock از at استفاده می‌کنیم.",
      fullSentenceEn: "They are going to visit Mashhad next Friday at 8 o'clock.",
    },
    {
      id: "v1-l4-g2-sc-c3",
      difficulty: "medium",
      format: "mcq",
      origin: "supplementary",
      promptEn: "She goes to school ___ bus, and her brother is sitting ___ the bus now.",
      promptFa: "تثبیت ۳: تقابل وسیله نقلیه بدون معرف (by bus) در برابر حضور در وسیله نقلیه با معرف (on the bus):",
      cueHighlight: "by bus (بدون the) ↔ on the bus (با the)",
      options: ["by / on", "with / on", "by / in", "on / by"],
      acceptedAnswers: ["by / on"],
      optionErrorMap: {
        1: "l4g2-transport-prep-error",
        2: "l4g2-transport-prep-error",
        3: "l4g2-transport-prep-error",
      },
      correctReasonFa: "طبق نکته و جدول منبع، برای بیان وسیلهٔ سفر بدون معرف از by bus و برای قرار گرفتن روی/درون اتوبوس با معرف از on the bus استفاده می‌کنیم.",
      fullSentenceEn: "She goes to school by bus, and her brother is sitting on the bus now.",
    },
  ],
};
