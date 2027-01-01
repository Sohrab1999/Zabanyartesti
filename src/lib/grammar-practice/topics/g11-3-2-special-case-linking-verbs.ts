/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۲ برای مبحث [g11-3-2] (`grade-11:g11-3-2`):
 * ۱۵ فعل ربطی منبع (صفحهٔ ۹۶، خطوط ۱۱۳۴–۱۱۶۸) و قانون طلایی «صفت پس از فعل ربطی، هرگز قید -ly»
 * همراه با یادداشت مرزی تکمیلی دربارهٔ کاربرد عملی/ارادی افعال حسی و پوشش تست کنکوری خط ۵۸ منبع.
 */

import type { SpecialCaseModule } from "../module-types";

export const G11_3_2_SPECIAL_CASE_LINKING_VERBS: SpecialCaseModule = {
  id: "g11-3-2-sc-linking-verbs-no-ly",
  titleFa: "مورد ویژه ۲: ۱۵ فعل ربطی منبع و قانون طلایی صفت در برابر قید حالت (-ly)",
  sourceRefFa: "کتاب جامع زبان یازدهم — درس ۳، صفحهٔ ۹۶ (`grammar.ts` خطوط ۱۱۳۴–۱۱۶۸ + تست کنکوری L58)",
  generalRuleFa:
    "در زبان انگلیسی پس از افعالِ انجام عمل، برای بیان چگونگی انجام کار از قید حالت (-ly) استفاده می‌شود (مانند: My friend can speak French fluently.).",
  specialConditionFa:
    "قانون طلایی ۱۵ فعل ربطی (صفحهٔ ۹۶): افعال تغییر حالت (get, become, turn, go, grow)، افعال حسی/ظاهر (look, sound, taste, appear, seem, smell, feel) و افعال بودن/تداوم (to be, remain, stay) نشان‌دهندهٔ عمل نیستند بلکه مانند علامت «=» فاعل را به حالتش ربط می‌دهند؛ بنابراین پس از آن‌ها همیشه «صفت» می‌آید و هرگز قید «-ly» نمی‌آید. (نکتهٔ تکمیلی مرزی: اگر افعالی مثل look یا taste در معنای عملی/ارادی بیایند مثل He looked carefully at the map، دیگر ربطی نیستند و قید -ly می‌گیرند).",
  generalLabelFa: "فعل ربطی + صفت بدون -ly (درست ✓)",
  specialLabelFa: "فعل ربطی + قید -ly (غلط ✗)",
  comparisons: [
    {
      generalEn: "My mother seemed tired after cleaning the rooms.",
      specialEn: "My mother seemed tiredly after cleaning the rooms. ✗",
      noteFa: "مثال رسمی خط ۱۱۴۰ منبع: seem فعل ربطی است و حالت فاعل (مادر) را توصیف می‌کند ← صفت tired (نه قید tiredly).",
      origin: "textbook",
    },
    {
      generalEn: "We got amused by the film because it was really amusing.",
      specialEn: "We got amusedly by the film because it was really amusingly. ✗",
      noteFa: "مثال رسمی خطوط ۱۱۵۸–۱۱۵۹ منبع: پس از get و was هرگز قید -ly نمی‌آید؛ amused و amusing درست‌اند.",
      origin: "textbook",
    },
    {
      generalEn: "The weather became very cold last week.",
      specialEn: "The weather became very coldly last week. ✗",
      noteFa: "مثال رسمی خطوط ۱۱۶۰–۱۱۶۱ منبع: become فعل ربطی تغییر حالت است و بعد از آن صفت cold می‌آید، نه قید coldly.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g11-3-2-sc2-diag",
    format: "mcq",
    difficulty: "medium",
    origin: "supplementary",
    promptFa: "با توجه به قانون طلایی ۱۵ فعل ربطی صفحهٔ ۹۶، کدام گزینه جای خالی را درست تکمیل می‌کند؟",
    promptEn: "The children seemed ________ after the long trip.",
    cueHighlight: "فعل ربطی seemed ← فقط صفت اثرپذیر بدون -ly (حذف فوری گزینه‌های -ly)",
    options: ["tired", "tiredly", "tiringly", "tire"],
    acceptedAnswers: ["tired"],
    optionErrorMap: {
      1: "g11-3-2-adverb-after-linking",
      2: "g11-3-2-adverb-after-linking",
      3: "g11-3-2-confused-with-verb-tense",
    },
    correctReasonFa:
      "فعل seem از ۱۵ فعل ربطی صفحهٔ ۹۶ است و حالت بچه‌ها (احساس خستگی) را توصیف می‌کند؛ پس صفت tired بدون قید -ly صحیح است.",
    fullSentenceEn: "The children seemed tired after the long trip.",
  },
  focusedHintFa:
    "فعل seem جزو ۱۵ فعل ربطی منبع است (get, become, turn, go, grow | look, sound, taste, appear, seem, smell, feel | to be, remain, stay). بلافاصله پس از فعل ربطی، هر گزینهٔ قیدی (-ly) را خط بزن و صفت منطبق با فاعل را انتخاب کن.",
  consolidationItems: [
    {
      id: "g11-3-2-sc2-c1",
      format: "mcq",
      difficulty: "hard",
      origin: "textbook",
      promptFa: "تثبیت ۱ (تست کنکوری رسمی درس ۳ — خط ۵۸ منبع، فعل ربطی got + احساس شخص در اتاق تاریک):",
      promptEn: "It was dark in the room and she got ________ when he shouted at her suddenly.",
      cueHighlight: "فعل ربطی got + واکنش ترس انسان (صفت مفعولی -ed)",
      options: ["surprised", "frightening", "surprising", "frightened"],
      acceptedAnswers: ["frightened"],
      optionErrorMap: {
        0: "g11-3-2-human-always-ed",
        1: "g11-3-2-human-always-ed",
        2: "g11-3-2-human-always-ed",
      },
      correctReasonFa:
        "فعل got فعل ربطی تغییر حالت است و چون در اتاق تاریک ناگهان سرش فریاد زدند، احساس «ترسیدن» (frightened) پاسخ دقیق تست کنکوری منبع است.",
      fullSentenceEn: "It was dark in the room and she got frightened when he shouted at her suddenly.",
    },
    {
      id: "g11-3-2-sc2-c2",
      format: "fill-blank",
      difficulty: "medium",
      origin: "textbook",
      promptFa: "تثبیت ۲ (برگرفته از مثال رسمی خط ۱۱۶۰ منبع — فعل ربطی become بدون قید -ly):",
      promptEn: "The weather became very ___ (cold / coldly) last week.",
      cueHighlight: "فعل ربطی became + صفت بدون -ly ← cold",
      acceptedAnswers: ["cold"],
      itemErrorRules: [
        { errorCode: "g11-3-2-adverb-after-linking", exactWrong: ["coldly"], pattern: /^coldly$/i },
      ],
      correctReasonFa:
        "طبق خط ۱۱۶۰ منبع، پس از فعل ربطی become صفت cold می‌آید و قید coldly نادرست است.",
      fullSentenceEn: "The weather became very cold last week.",
    },
  ],
};
