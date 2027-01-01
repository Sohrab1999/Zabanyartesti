/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۱ برای مبحث [g11-3-2] (`grade-11:g11-3-2`):
 * استثنای کلیدی منبع (صفحهٔ ۹۵، خطوط ۱۱۲۱–۱۱۲۹): توصیف انسانِ ایجادکنندهٔ حس با صفت فاعیلی (-ing)
 * در برابر انسانِ اثرپذیر (-ed + نشانهٔ حروف اضافه).
 */

import type { SpecialCaseModule } from "../module-types";

export const G11_3_2_SPECIAL_CASE_HUMAN_ING: SpecialCaseModule = {
  id: "g11-3-2-sc-human-ing-exception",
  titleFa: "مورد ویژه ۱: استثنای انسان با صفت فاعیلی (-ing) و شکستن کلیشهٔ «انسان = همیشه -ed»",
  sourceRefFa: "کتاب جامع زبان یازدهم — درس ۳، صفحهٔ ۹۵ (`grammar.ts` خطوط ۱۱۲۰–۱۱۳۰، نکتهٔ زبان تخصصی)",
  generalRuleFa:
    "در الگوی پایه، صفت مفعولی (-ed) احساس و اثرپذیری انسان را نشان می‌دهد (excited / amused / interested) و صفت فاعیلی (-ing) ویژگیِ اثرگذارِ اشیا و رویدادها را بیان می‌کند (exciting cartoon / amusing lesson).",
  specialConditionFa:
    "شرط ویژهٔ زبان تخصصی منبع: صفت -ed معمولاً برای موجودات زنده است، اما صفت -ing هم برای اشیا و هم برای انسان‌ها کاربرد دارد! هرگاه خودِ انسان باعث ایجاد احساس در دیگران شود (آدم جالب، سخنران کسل‌کننده، همسایهٔ آزاردهنده)، باید صفت -ing بگذارید. ضمناً صفات -ed اغلب بلافاصله با حروف اضافهٔ مشخص (interested in، excited about، bored with، frightened of، worried about، satisfied with) می‌آیند.",
  generalLabelFa: "انسانِ ایجادکنندهٔ حس (صفت فاعیلی -ing)",
  specialLabelFa: "انسانِ دریافت‌کنندهٔ حس (صفت مفعولی -ed + حرف اضافه)",
  comparisons: [
    {
      generalEn: "My brother is an interesting person. All his jokes are really funny.",
      specialEn: "They are very interested in physics because they think physics is interesting.",
      noteFa: "مثال‌های رسمی خطوط ۱۱۲۸–۱۱۲۹ منبع: برادر با شوخی‌هایش در دیگران حس جذابیت می‌سازد (interesting)، اما «آن‌ها» خودشان به فیزیک علاقه‌مندند (interested in).",
      origin: "textbook",
    },
    {
      generalEn: "He is a boring speaker; nobody likes listening to him.",
      specialEn: "All the students got bored during the long lecture.",
      noteFa: "مثال تقابلی تکمیلی: سخنران عاملِ کسالت است (boring)، در حالی که دانش‌آموزان دچار حس کسالت شده‌اند (bored).",
      origin: "supplementary",
    },
    {
      generalEn: "Dr. Karimi is an encouraging teacher.",
      specialEn: "The students felt encouraged by her kind words.",
      noteFa: "مثال تقابلی تکمیلی از جدول ۱۸ فعل منبع: معلم حس ترغیب ایجاد می‌کند (encouraging) و دانش‌آموزان ترغیب‌شده‌اند (encouraged).",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g11-3-2-sc1-diag",
    format: "mcq",
    difficulty: "medium",
    origin: "textbook",
    promptFa: "برگرفته از مثال رسمی خط ۱۱۲۹ منبع: برای بیان اینکه «برادرم آدم بسیار جذابی است»، کدام گزینه درست است؟",
    promptEn: "My brother is a very ________ person. All his jokes are really funny.",
    cueHighlight: "برادر با شوخی‌هایش حس جذابیت در دیگران ایجاد می‌کند ← انسانِ اثرگذار (-ing)",
    options: ["interesting", "interested", "interestingly", "interest"],
    acceptedAnswers: ["interesting"],
    optionErrorMap: {
      1: "g11-3-2-human-always-ed",
      2: "g11-3-2-adverb-after-linking",
      3: "g11-3-2-confused-with-verb-tense",
    },
    correctReasonFa:
      "طبق نکتهٔ زبان تخصصی صفحهٔ ۹۵، صفت فاعیلی (-ing) برای انسانِ ایجادکنندهٔ حس هم به کار می‌رود ← an interesting person.",
    fullSentenceEn: "My brother is a very interesting person. All his jokes are really funny.",
  },
  focusedHintFa:
    "به‌جای کلیشهٔ غلط «انسان = همیشه -ed»، از آزمون دوپرسشی استفاده کن: آیا این شخص خودش دچار حس شده (-ed) یا باعث ایجاد آن حس در دیگران می‌شود (-ing)؟ چون برادر با شوخی‌هایش دیگران را جذب می‌کند، interesting درست است.",
  consolidationItems: [
    {
      id: "g11-3-2-sc1-c1",
      format: "fill-blank",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۱ (انسانِ اثرگذار با سرنخ بافتی روشن): شکل درست صفت را از فعل داخل پرانتز بنویسید:",
      promptEn: "Dr. Karimi is a very ___ (interest) speaker; everyone loves her lectures.",
      cueHighlight: "سخنران حس علاقه را در شنوندگان ایجاد می‌کند ← صفت فاعیلی (-ing)",
      acceptedAnswers: ["interesting"],
      itemErrorRules: [
        { errorCode: "g11-3-2-human-always-ed", exactWrong: ["interested"], pattern: /^interested$/i },
        { errorCode: "g11-3-2-adverb-after-linking", exactWrong: ["interestingly"], pattern: /^interestingly$/i },
        { errorCode: "g11-3-2-confused-with-verb-tense", exactWrong: ["interest", "to interest"], pattern: /^(?:to\s+)?interest$/i },
      ],
      correctReasonFa:
        "چون دکتر کریمی به‌عنوان سخنران در دیگران جذابیت ایجاد می‌کند، صفت فاعیلی interesting درست است.",
      fullSentenceEn: "Dr. Karimi is a very interesting speaker; everyone loves her lectures.",
    },
    {
      id: "g11-3-2-sc1-c2",
      format: "mcq",
      difficulty: "hard",
      origin: "supplementary",
      promptFa: "تثبیت ۲ (تقابل هم‌زمان انسانِ اثرگذار و انسانِ اثرپذیر + نشانهٔ حرف اضافه with):",
      promptEn: "Our neighbor plays loud music every night. He is really ________, so we are all ________ with him.",
      cueHighlight: "همسایه عامل آزار است (-ing) ← ما دچار ناراحتی شده‌ایم (-ed + with)",
      options: [
        "annoying / annoyed",
        "annoyed / annoying",
        "annoyingly / annoyed",
        "annoy / annoying",
      ],
      acceptedAnswers: ["annoying / annoyed"],
      optionErrorMap: {
        1: "g11-3-2-human-always-ed",
        2: "g11-3-2-adverb-after-linking",
        3: "g11-3-2-confused-with-verb-tense",
      },
      correctReasonFa:
        "همسایه با صدای بلند عامل ناراحتی است (annoying) و ما دریافت‌کنندهٔ آن ناراحتی هستیم (annoyed with him).",
      fullSentenceEn: "Our neighbor plays loud music every night. He is really annoying, so we are all annoyed with him.",
    },
  ],
};
