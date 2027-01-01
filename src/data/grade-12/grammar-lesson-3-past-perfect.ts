import type { GrammarLesson } from "../types";

/**
 * درسنامهٔ ماژولار درس سوم پایه دوازدهم (`g12-3-1` — زمان گذشتهٔ کامل و مرور زمان‌ها).
 * ترکیب شفاف مطالب موجود در منبع (بلوک ۷ از `g12-1-1` خطوط ۲۶۸–۲۸۴ + توضیحات چاپی
 * تست‌های ص ۱۴۲ و ۱۵۰ در `questions-lesson-3.ts` و شهریور ۱۴۰۱ در `questions-comprehensive.ts`)
 * به‌همراه بسط تکمیلیِ خط زمان و جدول مرور زمان‌ها (نیازمند بازبینی با جزوهٔ چاپی ص ۱۳۷–۱۴۰).
 */
export const G12_3_1_GRAMMAR_LESSON: GrammarLesson = {
  id: "g12-3-1",
  lesson: 3,
  title: "Past Perfect & Tense Review",
  titleFa: "زمان گذشتهٔ کامل (ماضی بعید) و مرور زمان‌ها",
  summary:
    "ساختار مثبت، منفی، سؤالی و مجهول زمان گذشتهٔ کامل («had + P.P.» و مجهول «had been + P.P.»)، نقشهٔ ۸ نشانهٔ زمانی (before, by the time, after, because, since, when, as soon as, until) و مرور جامع زمان‌های دبیرستان (صفحات ۱۳۷ تا ۱۴۰ و ۱۴۲ کتاب — شامل بخش‌های تکمیلیِ شفاف‌سازی‌شده).",
  blocks: [
    {
      kind: "text",
      title: "تعریف و ساختار گذشتهٔ کامل (موجود در بلوک ۷ منبع + بسط تکمیلی)",
      text: "یادآوری منبع (بلوک ۷ درس ۱): برای اشاره به عملی که در گذشته «پیش از عملِ گذشتهٔ دیگری» انجام گرفته باشد («گذشته در گذشته»)، از زمان گذشتهٔ کامل استفاده می‌کنیم. — ساختار مثبت: Subject + had + P.P. (برای همهٔ فاعل‌ها یکسان؛ مخفف: 'd + P.P.). — سؤالی و منفی (منبع): برای سؤالی کردن، had را به قبل از فاعل می‌آوریم (Had + Subject + P.P. ...?) و برای منفی کردن پس از had واژهٔ not اضافه می‌کنیم (had not / hadn't + P.P.). — هشت نشانهٔ رسمی منبع: when, before, after, because, since, by the time, as soon as, until.",
    },
    {
      kind: "formula",
      title: "فرمول معلوم، مجهول و سؤالی مجهول زمان گذشتهٔ کامل",
      text: "Subject + had + P.P. | Object + had + been + P.P. | Wh- + had + Object + been + P.P.?",
    },
    {
      kind: "table",
      title: "نقشهٔ خط زمان ۲نقطه‌ای ربط‌دهنده‌ها (تکمیلی — منطبق بر تست‌های ص ۱۴۲ و ۱۵۰)",
      headers: ["گروه ربط‌دهنده", "زمان بلافاصله پس از ربط‌دهنده", "زمان بند دیگر", "نمونهٔ رسمی منبع"],
      rows: [
        [
          "before / by the time",
          "گذشتهٔ ساده (عمل دوم / دیرتر — V2)",
          "گذشتهٔ کامل (عمل اول / زودتر — had + P.P.)",
          "By the time you called me, I had written most parts of my book.",
        ],
        [
          "after / because / as soon as (در گذشته)",
          "گذشتهٔ کامل (عمل اول / علتِ پیشین — had + P.P.)",
          "گذشتهٔ ساده (عمل دوم / معلول — V2)",
          "They were upset because I had not gone to see them before they left.",
        ],
        [
          "until (تا زمانی که — تکمیلی)",
          "گذشتهٔ ساده (نقطهٔ تغییر — V2)",
          "گذشتهٔ کامل منفی (hadn't + P.P.)",
          "She hadn't seen snow until she traveled to Ardabil.",
        ],
      ],
    },
    {
      kind: "examples",
      title: "مثال‌های رسمی منبع (بلوک ۷، ص ۱۴۲، ص ۱۵۰ و امتحان نهایی شهریور ۱۴۰۱)",
      items: [
        {
          en: "They had learnt French carefully before they traveled to France.",
          fa: "آن‌ها به دقت زبان فرانسوی را یاد گرفته بودند قبل از اینکه به فرانسه سفر کنند. (بلوک ۷ منبع)",
        },
        {
          en: "French had been learnt carefully (by them) before they traveled to France.",
          fa: "زبان فرانسوی به دقت (توسط آن‌ها) یاد گرفته شده بود قبل از اینکه به فرانسه سفر کنند. (مجهول بلوک ۷)",
        },
        {
          en: "By the time you called me, I had written most parts of my book.",
          fa: "تا زمانی که به من زنگ زدی، بیشتر بخش‌های کتابم را نوشته بودم. (تست ص ۱۴۲ منبع)",
        },
        {
          en: "They were upset because I had not gone to see them before they left the city.",
          fa: "ناراحت بودند چون پیش از ترک شهر به دیدنشان نرفته بودم. (تست علت و معلولی ص ۱۴۲ منبع)",
        },
        {
          en: "Zahra hadn't played chess before, so I showed her what to do.",
          fa: "زهرا قبلاً شطرنج بازی نکرده بود، پس به او نشان دادم چه کار کند. (امتحان نهایی شهریور ۱۴۰۱)",
        },
        {
          en: "By the time I arrived at the theater, there were no tickets left. They had been sold.",
          fa: "تا به سالن رسیدم بلیتی نمانده بود؛ فروخته شده بودند. (تست کنکوری مجهول ص ۱۵۰ منبع)",
        },
        {
          en: "Why had the doctor been called before I was told?",
          fa: "چرا پیش از آنکه به من گفته شود دکتر صدا زده شده بود؟ (تست سؤالی مجهول ص ۱۵۰ منبع)",
        },
      ],
    },
    {
      kind: "table",
      title: "جمع‌بندی مرور زمان‌های دبیرستان (بر پایهٔ ۱۰ تست ص ۱۴۲ کتاب — تکمیلی)",
      headers: ["بافت و نشانهٔ کلیدی", "زمان صحیح", "مثال مستقیم از تست‌های ص ۱۴۲ منبع"],
      rows: [
        [
          "قید مشخص گذشته (three days ago) در برابر since that day",
          "گذشتهٔ ساده (V2) / حال کامل (have + P.P.)",
          "I wanted to see him three days ago. I have called him twice since that day.",
        ],
        [
          "since زمانی پس از حال کامل (از وقتی که...)",
          "گذشتهٔ ساده (V2) — نه had + P.P.!",
          "They have won all the other games easily since they lost the football game to Germany.",
        ],
        [
          "پاسخ در لحظهٔ حال (Would you like...? No, thanks.)",
          "حال کامل (have/has just + P.P.)",
          "No, thanks. I have just eaten a sandwich.",
        ],
        [
          "دو عمل ممتد و هم‌زمان در گذشته با while (توضیح چاپی ص ۱۴۲)",
          "هر دو بند گذشتهٔ استمراری (was/were + V-ing)",
          "While he was reading a newspaper, his dog was lying beside him.",
        ],
        [
          "تصمیم آنی (Sorry, I forgot) و نظر شخصی (I think) در برابر تصمیم قبلی (I have decided)",
          "will + V1 در برابر am/is/are going to + V1",
          "I think your uncle will lend you the money. | I have decided... I am going to invite...",
        ],
      ],
    },
    {
      kind: "text",
      title: "یادداشت شفافیت و بازبینی منبع (بخش ۳.۲ سند مرجع)",
      text: "توجه: درسنامهٔ کامل صفحات ۱۳۷ تا ۱۴۰ نسخهٔ چاپی کتاب هنوز در فایل استاتیک درج نشده است؛ بنابراین جدول خط زمان ۲نقطه‌ای و جمع‌بندی مرور زمان‌ها به‌صورت تکمیلی و کاملاً منطبق بر بلوک ۷ و ۱۲ تست رسمی ص ۱۴۲ و ۱۵۰ تدوین شده‌اند. همچنین تست خط ۴۵ (after my mother ___ her the medicine) به علت اشکال معنایی چاپی (had taken به‌جای had given) از بانک تمرین این مبحث کنار گذاشته شده است.",
    },
  ],
};
