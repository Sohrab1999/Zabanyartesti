import type { GrammarLesson } from "../types";

/**
 * درسنامهٔ ماژولار درس سوم پایه دوازدهم (`g12-3-2` — مجهول افعال ناقص، افعال ناقص در گذشته و ضرب‌المثل‌ها).
 * مبتنی بر بلوک ۸ از `g12-1-1` (خطوط ۲۸۶–۳۰۵) + ۶ تست سالم ص ۱۴۹–۱۵۰ در `questions-lesson-3.ts`
 * + ۱ تست رسمی امتحان نهایی خرداد ۱۴۰۱ در `questions-comprehensive.ts` (خط ۳۱)،
 * به‌همراه تفکیک شفاف بخش‌های «تکمیلیِ در انتظار تأیید» (`Past Modals` ص ۱۴۶–۱۴۸) و «فاقد دادهٔ منبع» (`Proverbs` ص ۱۲۴–۱۲۸).
 */
export const G12_3_2_GRAMMAR_LESSON: GrammarLesson = {
  id: "g12-3-2",
  lesson: 3,
  title: "Modal Passive, Past Modals & Proverbs",
  titleFa: "مجهول افعال ناقص، افعال ناقص در گذشته و ضرب‌المثل‌ها",
  summary:
    "ساختار معلوم و مجهول افعال ناقص با فرمول Modal + be + P.P و افعال موازی مجهول و عبارات حرف‌اضافه‌دار (بلوک ۸ و تست‌های ص ۱۴۹–۱۵۰ کتاب + امتحان نهایی خرداد ۱۴۰۱)، همراه با یادداشت شفاف وضعیت افعال ناقص در گذشته و ضرب‌المثل‌های درس ۳.",
  blocks: [
    {
      kind: "text",
      title: "۱) مجهول افعال ناقص — یادآوری رسمی منبع (بلوک ۸ درس ۱ + درس ۳)",
      text: "یادآوری منبع (بلوک ۸): افعال ناقص پس از فاعل و پیش از فعل اصلی می‌آیند و فعل بعد از آن‌ها به صورت «شکل ساده» است. فهرست رسمی بلوک ۸: can, could, may, might, should, must, have to, has to, had to. — در جملهٔ معلوم با فعل ناقص، فاعل کننده‌کار است (You should not watch TV too much.). در جملهٔ مجهول، مفعول به ابتدای جمله می‌آید و پس از فعل ناقص حتماً «be + شکل سوم فعل (P.P.)» می‌آید (The parents should be called.). — برای منفی کردن، not را پس از فعل ناقص می‌آوریم (mustn't be opened / should not be wasted) و برای سؤالی کردن، فعل ناقص را پیش از مفعول می‌گذاریم (Should the parents be called?).",
    },
    {
      kind: "formula",
      title: "فرمول معلوم، مجهول ساده و مجهول دوفعلی افعال ناقص",
      text: "Subject + Modal + V1 | Object + Modal + be + P.P. | Object + Modal + be + P.P. + and + P.P.",
    },
    {
      kind: "table",
      title: "الگوهای کلیدی مجهول افعال ناقص (مستند به بلوک ۸ و تست‌های ص ۱۴۹–۱۵۰)",
      headers: ["الگو و نکتهٔ کنکوری", "ساختار صحیح", "خط قرمز تستی (غلط)", "نمونهٔ رسمی منبع"],
      rows: [
        [
          "مجهول پایه با فعل ناقص",
          "Modal + be + P.P.",
          "حذف be میان فعل ناقص و شکل سوم (مثل must found)",
          "Some useful information ... can be found at the beginning of the book.",
        ],
        [
          "شکل سوم پس از be (تست ص ۱۵۰)",
          "Modal + be + P.P.",
          "شکل ساده پس از Modal + be (مثل could be build)",
          "Something should be done about global warming. (خرداد ۱۴۰۱)",
        ],
        [
          "دو فعل مجهول موازی با and (تست خط ۶۶)",
          "Modal + be + P.P. and P.P.",
          "be built and give / built and give",
          "I believe more apartments must be built and given to the workers.",
        ],
        [
          "عبارت فعلی حرف‌اضافه‌دار (تست خط ۵۸)",
          "Object + Modal + be + P.P. + بقیهٔ عبارت",
          "حذف an end to یا انتخاب معلوم should put",
          "I believe that this discussion must be put an end to before something serious happens.",
        ],
        [
          "مجهول have to / has to / had to (بلوک ۸)",
          "have / has / had to + be + P.P.",
          "حذف be پس از have / has / had to",
          "Renewable energy has to be saved and used wisely. (تکمیلی)",
        ],
      ],
    },
    {
      kind: "examples",
      title: "مثال‌های رسمی منبع (بلوک ۸، ص ۱۴۹–۱۵۰ و امتحان نهایی خرداد ۱۴۰۱) + تکمیلی",
      items: [
        {
          en: "The principal should call the parents. → The parents should be called (by the principal).",
          fa: "مدیر باید به والدین زنگ بزند. ← به والدین باید زنگ زده شود (توسط مدیر). (بلوک ۸ منبع)",
        },
        {
          en: "Some useful information on how to use this dictionary can be found at the beginning of the book.",
          fa: "اطلاعات مفیدی دربارهٔ نحوهٔ استفاده از این فرهنگ لغت در ابتدای کتاب یافت می‌شود. (تست خط ۵۵ ص ۱۴۹)",
        },
        {
          en: "You really should not watch TV too much because it may have harmful effects on your vision.",
          fa: "تو واقعاً نباید بیش از حد تلویزیون تماشا کنی چون ممکن است اثرات زیان‌باری بر بینایی‌ات داشته باشد. (تست خط ۵۷ — معلوم)",
        },
        {
          en: "Something should be done about global warming, or some types of animals will die out.",
          fa: "باید کاری دربارهٔ گرمایش جهانی انجام شود وگرنه برخی گونه‌های جانوری منقرض می‌شوند. (امتحان نهایی خرداد ۱۴۰۱)",
        },
        {
          en: "I believe that this discussion must be put an end to before something serious happens.",
          fa: "معتقدم پیش از آنکه اتفاق جدی بیفتد، باید به این بحث پایان داده شود. (تست خط ۵۸ ص ۱۴۹)",
        },
        {
          en: "I believe more apartments must be built and given to the workers.",
          fa: "معتقدم باید آپارتمان‌های بیشتری ساخته و به کارگران داده شود. (تست خط ۶۶ ص ۱۵۰)",
        },
        {
          en: "Renewable energy should be used more widely, and solar panels can be installed on roofs.",
          fa: "انرژی تجدیدپذیر باید گسترده‌تر استفاده شود و پنل‌های خورشیدی می‌توانند روی پشت‌بام‌ها نصب شوند. (مثال تکمیلی درس ۳)",
        },
      ],
    },
    {
      kind: "table",
      title: "۲) افعال ناقص در گذشته (تکمیلیِ در انتظار تأیید با ص ۱۴۶–۱۴۸ کتاب — خارج از ارزیابی اجباری)",
      headers: ["ساختار پایه", "کاربرد عمومی", "نمونهٔ تکمیلی (غیرارزیابی)"],
      rows: [
        [
          "Modal + have + P.P. (معلوم)",
          "استنتاج، حسرت یا امکان دربارهٔ رویدادی در گذشته",
          "He should have turned off the lights before leaving. (تکمیلی)",
        ],
        [
          "Modal + have been + P.P. (مجهول)",
          "صورت مجهول افعال ناقص در گذشته",
          "The solar panels must have been checked yesterday. (تکمیلی)",
        ],
      ],
    },
    {
      kind: "text",
      title: "۳) ضرب‌المثل‌ها (Proverbs — ص ۱۲۴–۱۲۸) و یادداشت شفافیت و ممیزی منبع",
      text: "شفافیت منبع (بخش ۳.۲ سند مرجع): در فایل‌های فعلی مخزن هیچ متن، مثال یا تستی برای «ضرب‌المثل‌های درس ۳ (ص ۱۲۴–۱۲۸)» و «جزئیات چاپی افعال ناقص در گذشته (ص ۱۴۶–۱۴۸)» درج نشده است؛ بنابراین هیچ ضرب‌المثل ساختگی یا خارج از کتاب به منبع نسبت داده نشده و این دو زیرمحور تا زمان ورود متن رسمی چاپی در وضعیت «در انتظار تکمیل منبع» نگهداری می‌شوند. همچنین دو تست دارای اشکال کلید در منبع — تست خط ۵۶ (کلید ناسازگار should visit با بافت کلاس‌داشتن تا دو ساعت دیگر) و تست خط ۶۵ (کلید مشکوک may be paid به‌جای must be paid برای پرداخت صورتحساب رستوران) — پیش از تطبیق با پاسخنامهٔ چاپی از بانک تمرین کنار گذاشته شده‌اند.",
    },
  ],
};
