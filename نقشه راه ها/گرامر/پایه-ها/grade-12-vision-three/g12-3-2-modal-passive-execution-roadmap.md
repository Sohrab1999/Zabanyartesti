# نقشهٔ راه اجرایی مبحث `[g12-3-2]` — مجهول افعال ناقص، کاربرد افعال ناقص در گذشته و ضرب‌المثل‌ها (`Modal Passive, Past Modals & Proverbs`)

> **پایه / کتاب / درس:** پایه دوازدهم · `grade-12` (Vision Three — جزوهٔ جامع جمال احمدی و همکاران) · درس ۳ (`Renewable Energy`) — **دومین و آخرین مبحث درس ۳ (`۲ / ۲` درس ۳) و نهمین و آخرین مبحث پایه دوازدهم (`۹ / ۹` در سند جامع — تکمیل ۱۰۰٪ کل سه‌گانهٔ دهم تا دوازدهم)**  
> **شناسهٔ مبحث:** `g12-3-2` (کلید سراسری رجیستری: `grade-12:g12-3-2` — **بیست‌ونهمین مبحث ثبت‌شده در کل سیستم**)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۱ (`2026-12-11`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۶، ردیف `g12-3-2`، خط ۱۸۲ و بخش ۳.۲ شفاف‌سازی محتوای تکمیلی)*  
> - [`../grade-12__g12-1-1_to_g12-3-2.md`](../grade-12__g12-1-1_to_g12-3-2.md) *(خطوط ۱۰۵۷ تا ۱۱۷۶)*  
> **منابع اصلی موجود و شکاف‌های ممیزی‌شدهٔ درس ۳:**  
> - `src/data/grade-12/book-meta.ts` *(خطوط ۶۸–۶۹: ثبت رسمی «مجهول جملاتی که افعال ناقص دارند (`Modals + be + p.p.`)» و «ضرب‌المثل‌ها (`Proverbs`) و کاربرد آن‌ها» در درس ۳)*  
> - `src/data/grade-12/grammar.ts` *(بلوک ۸ از `g12-1-1`، خطوط ۲۸۶–۳۰۵: یادآوری ۹ فعل ناقص `can, could, may, might, should, must, have to, has to, had to`، فرمول `مفعول + فعل ناقص + be + شکل سوم فعل` و ۴ مثال شامل `The parents should be called (by the principal).` — **درسنامهٔ مستقل `g12-3-2` در `GRAMMAR_LESSON_LIST` هنوز درج نشده است!**)*  
> - `src/data/grade-12/questions-lesson-3.ts` *(خطوط ۵۵–۶۶: ۶ تست سالم و قابل استفاده در `L55, L57, L58, L59, L63, L66` + **۲ تست دارای اشکال کلید در `L56` و `L65`** — **۰ تست برای `Past Modals` و ۰ تست برای `Proverbs`**)*  
> - `src/data/grade-12/questions-comprehensive.ts` *(خط ۳۱: **۱ تست رسمی امتحان نهایی خرداد ۱۴۰۱** دقیقاً روی مجهول افعال ناقص: `Something should be done about global warming...`)*  
> **وضعیت اجرا:** تکمیل شد ✅ *(۲۹ از ۴۰ مبحث رجیستری · ۹ از ۹ مبحث پایه دوازدهم — تکمیل ۱۰۰٪ دهم تا دوازدهم)*

---

## ۰. قیدهای معماری، شفافیت مطلق دربارهٔ زیرمحورهای غایب و حفاظت از ۲ اشکال کلید منبع

1. **رفع شکاف درسنامهٔ درس ۳ به‌شکل ماژولار و شفاف (بدون تورم `grammar.ts` و بدون تغییر UI):**
   - یک فایل ماژولار مستقل `src/data/grade-12/grammar-lesson-3-modal-passive.ts` (`≤ ۱۴۵` خط) ایجاد و با یک ویرایش ۲خطی در `src/data/grade-12/grammar.ts` به `GRAMMAR_LESSON_LIST` متصل می‌شود تا `grade-12` به تمام **۹ مبحث رسمی** برسد و در تب گرامر فصل ۳ (`/?book=grade-12&view=chapter&lesson=3`) هر دو تب `g12-3-1` و `g12-3-2` به‌طور واقعی نمایش داده شوند.
   - **تفکیک سه‌گانهٔ شفاف در درسنامه و تمرین (مطابق بخش ۳.۲ سند جامع):**
     - **زیرمحور ۱ — مجهول افعال ناقص (`Modal + be + P.P.`):** محور اصلیِ کامل و منبع‌دار (مبتنی بر بلوک ۸ `g12-1-1` + ۷ تست رسمی سالم در `L55, L57, L58, L59, L63, L66` و امتحان نهایی خرداد ۱۴۰۱ `COMP L31`).
     - **زیرمحور ۲ — افعال ناقص در گذشته (`Past Modals` — ص ۱۴۶–۱۴۸):** فقط معرفی چارچوب کلی `Modal + have (+ been) + P.P.` در درسنامه با برچسب صریح **«تکمیلیِ در انتظار تأیید با ص ۱۴۶–۱۴۸ جزوه»** — وارد ارزیابی اجباری نمی‌شود تا هیچ قاعدهٔ خارج از کتاب به منبع نسبت داده نشود.
     - **زیرمحور ۳ — ضرب‌المثل‌ها (`Proverbs` — ص ۱۲۴–۱۲۸):** به‌سبب **۰ داده و ۰ تست در کل مخزن**، هیچ ضرب‌المثل ساختگی یا حدسی جعل و به منبع نسبت داده نمی‌شود؛ تنها یادداشت وضعیت شفاف و قالب آمادهٔ اتصال آینده ثبت می‌گردد و تست واحد نبود ضرب‌المثل جعلی را قفل می‌کند.
   - هیچ تغییری در کامپوننت‌های UI (`src/components/book/grammar/*`) اعمال نمی‌شود و تمام فرمول‌ها به قالب خالص LTR بدون پرانتز شکسته (`Subject + Modal + V1 | Object + Modal + be + P.P.`) نوشته می‌شوند.
2. **۱۰۰٪ آفلاین و قاعده‌محور + ماژول تحلیلگر خالص مجهول افعال ناقص (`modal-passive.ts`):**
   - ماژول خالص `src/lib/grammar-practice/modal-passive.ts` (`≤ ۱۵۵` خط) شامل فهرست رسمی ۹ فعل ناقص بلوک ۸ (`MODAL_VERBS_9`)، ۴ تشخیص‌گر خطای سند بالادستی و اعتبارسنجی ۳ محور بازیابی آفلاین:
     - `detectMissingBeInModalPassive(text)` (`g12-3-2-missing-be`) — الگوی `Modal + P.P.` بدون `be` (تلهٔ مستقیم `must found` در `L55` و `built and give` در `L66`).
     - `detectV1InsteadOfPpAfterModalBe(text)` (`g12-3-2-v1-instead-of-pp`) — الگوی `Modal + be + V1` (تلهٔ مستقیم `could be build` در `L63`) یا فعل دوم `V1` پس از `and` (`be built and give` در `L66`).
     - `detectActiveForPassiveModal(text)` (`g12-3-2-active-for-passive`) — انتخاب صورت معلوم (`can find`, `must do`, `should put`) برای فاعل پذیرندهٔ عمل (`information`, `discussion`, `something`, `apartments`, `parents`).
     - `detectWrongModalMeaning(text)` (`g12-3-2-wrong-modal-meaning`) — ساختار دستوری درست ولی ناهماهنگی معنایی بین توصیه (`should`), الزام (`must`), و امکان (`can/may`).
     - `detectValidModalPassiveSentence(text, axis)` برای ۳ محور بازیابی (`g12-3-2-core-modal-passive`, `g12-3-2-parallel-and-phrasal`, `g12-3-2-have-to-and-neg-question`).
3. **حفاظت صریح و قفل‌شده در برابر ۲ تست دارای اشکال کلید در منبع (بدون دست‌کاری `questions-lesson-3.ts`):**
   - **تست خط ۵۶ (`He will be having lessons for another two hours, so we ___ him now.` با کلید ناسازگار `should visit`):** هرگز وارد بانک تمرین `g12-3-2` نمی‌شود و تست واحد نبود رشتهٔ `"having lessons for another two hours"` را قفل می‌کند.
   - **تست خط ۶۵ (`The bill ___ before leaving the restaurant.` با کلید مشکوک `may be paid` به‌جای `must be paid`):** هرگز وارد بانک تمرین `g12-3-2` نمی‌شود و تست واحد نبود رشتهٔ `"before leaving the restaurant"` را قفل می‌کند.
4. **پوشش عینی هر ۷ تست سالم رسمی (۶ تست L3 + ۱ تست امتحان نهایی خرداد ۱۴۰۱):**
   - `QUESTIONS_LESSON_3`: `L55` (`can be found`)، `L57` (`should not watch`)، `L58` (`must be put [an end to]`)، `L59` (`Recently ... has been done`)، `L63` (`is going to be built` با رد تلهٔ `could be build`)، `L66` (`be built and given`).
   - `QUESTIONS_COMPREHENSIVE`: `L31` (خرداد ۱۴۰۱: `Something should be done about global warming, or some types of animals will die out.`).
   - همراه با مثال‌های رسمی بلوک ۸ (`The parents should be called (by the principal).`) و تمرین‌های سطح ساده/تثبیتِ تکمیلی (`origin: "supplementary"`) همسو با موضوع درس ۳ (`Renewable Energy`, `Solar panels`, `plastic bottles`) و `have to / has to / had to + be + P.P.`.
5. **سقف سخت خطوط (`≤ ۱۹۰` خط خام) و انتقال کلید ایزولاسیون به گروه ۷ (`collocations:colloc-g-1`):**
   - با ثبت `grade-12:g12-3-2`، کل ۹ مبحث پایه دوازدهم کامل می‌شود؛ بنابراین کلید مبحث ثبت‌نشده در ۲۸ تست مبحث پیشین + `grade-11-studio-guard.test.ts` + `grade-12-studio-guard.test.ts` به نخستین مبحث ثبت‌نشدهٔ گروه ۷ (`collocations:colloc-g-1`) منتقل می‌شود (به‌همراه تداوم ایزولاسیون `grade-7` در کرومیوم).
   - فایل‌های مشترک `module-types.ts` (`93`)، `retrieval-dispatch.ts` (`42`)، `retrieval-checker.ts` (`159`)، `registry.ts` (`42`) و `grammar-studio-upgrade.test.ts` (`185`) دست‌نخورده می‌مانند.

---

## ۱. فهرست کامل فایل‌های ایجاد و ویرایش (قانون ۱)

```text
src/data/grade-12/
├── grammar-lesson-3-modal-passive.ts                                (قدم ۰ — ایجاد: درسنامهٔ ماژولار درس ۳ g12-3-2 با تفکیک سه‌گانهٔ منبع/تکمیلی/در انتظار؛ ≤ 145 خط)
└── grammar.ts                                                       (قدم ۰ — ویرایش ۲خطی: ایمپورت و افزودن G12_3_2_GRAMMAR_LESSON به GRAMMAR_LESSON_LIST)

src/lib/grammar-practice/
├── retrieval-target-types.ts                                        (قدم ۱ — ویرایش ۱خطی: افزودن ۳ حالت g12-3-2-*؛ ≤ 38 خط)
├── modal-passive.ts                                                 (قدم ۱ — ایجاد: تحلیلگر خالص ۹ فعل ناقص، ۴ تشخیص خطای مجهول ناقص و ۳ محور بازیابی؛ ≤ 155 خط)
├── retrieval-modal-passive.ts                                       (قدم ۱ — ایجاد: بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی g12-3-2 با ۹ چک ساختاری؛ ≤ 160 خط)
├── retrieval-grade-12.ts                                            (قدم ۱ — ویرایش ۲خطی: اتصال ["g12-3-2-", checkModalPassiveRetrievalSentence]؛ ≤ 38 خط)
├── topics/
│   ├── grade-12-topics.ts                                           (قدم ۲ — ویرایش ۱خطی: ثبت G12_3_2_TOPIC [۹ از ۹ پایه دوازدهم]؛ ≤ 16 خط)
│   ├── g12-3-2-special-case-parallel-phrasal.ts                     (قدم ۲ — ایجاد: مورد ویژه ۱ — افعال موازی مجهول must be built and given [L66] و عبارت فعلی حرف‌اضافه‌دار put an end to [L58]؛ ≤ 145 خط)
│   ├── g12-3-2-special-case-have-to-active-contrast.ts              (قدم ۲ — ایجاد: مورد ویژه ۲ — مجهول have to / has to / had to [بلوک ۸] و مرز معلوم/مجهول و آیندهٔ is going to be built [L57, L59, L63]؛ ≤ 145 خط)
│   ├── g12-3-2-rules.ts                                             (قدم ۲ — ایجاد: ۴ کد خطای g12-3-2 + بازآموزی ۳شاخه‌ای [Modal]+[be]+[P.P.] با تله‌های خط‌خوردهٔ منبع + جدول ۴سطری خالص LTR؛ ≤ 175 خط)
│   ├── g12-3-2-items-core.ts                                        (قدم ۲ — ایجاد: ۵ تمرین اصلی q1..q5 شامل L55، خرداد ۱۴۰۱ COMP L31، L57، تبدیل بلوک ۸ و جملهٔ تکمیلی Renewable Energy؛ ≤ 145 خط)
│   ├── g12-3-2-items-advanced.ts                                    (قدم ۲ — ایجاد: ۵ تمرین اصلی q6..q10 شامل تلهٔ حذف be با ۳ تلهٔ هم‌کد برای بازآموزی، L58، L66، L63 و مرتب‌سازی+استدلال؛ ≤ 145 خط)
│   ├── g12-3-2-extra-items.ts                                       (قدم ۲ — ایجاد: ۲ تمرین تقویتی فوری قفل قالب [Modal]+[be]+[P.P.] + ۲ تمرین انتقالی [L59 has been done و have to / parallel]؛ ≤ 130 خط)
│   └── g12-3-2.ts                                                   (قدم ۲ — ایجاد: تجمیع کامل مبحث، تشخیصی ۳سؤالی منبع‌محور، مثال‌های منبع+تکمیلی، بازیابی ۳بخشی و تذکر شفافیت Past Modals/Proverbs؛ ≤ 175 خط)
└── __tests__/
    ├── modal-passive-retrieval.test.ts                              (قدم ۱ — ایجاد: تست تحلیلگر، ۴ خطا، ۹ چک بازیابی و سقف خطوط؛ ≤ 165 خط)
    ├── g12-3-2.test.ts                                              (قدم ۲ — ایجاد: تست ۲۹ مبحث [۹/۹ پایه دوازدهم]، ایزولاسیون collocations:colloc-g-1، حفاظت L56 و L65، نبود ضرب‌المثل جعلی، تطبیق ۷ تست رسمی و نشست کامل؛ ≤ 185 خط)
    ├── v1-r1.test.ts .. g12-3-1.test.ts (۲۸ فایل)                   (قدم ۲ — ویرایش کمینه: انتقال سنتینل ثبت‌نشده از grade-12:g12-3-2 به collocations:colloc-g-1)
    ├── grade-11-studio-guard.test.ts                                (قدم ۳ — ویرایش خط ۱۶: انتقال به collocations:colloc-g-1؛ ≤ 165 خط)
    └── grade-12-studio-guard.test.ts                                (قدم ۳ — ویرایش: ایزولاسیون هم‌زمان هر ۹ مبحث g12-1-1..g12-3-2، ایزولاسیون collocations:colloc-g-1 و گارد سقف خطوط کل ۱۲ فایل جدید؛ ≤ 170 خط)
```

---

## ۲. پیگیری قدم‌به‌قدم و برنامهٔ ممیزی

### قدم ۰: افزودن درسنامهٔ ماژولار درس ۳ (`grammar-lesson-3-modal-passive.ts`) و اتصال ۲خطی در `grammar.ts`
- **وضعیت:** تکمیل شد ✅
- **هدف و معیار پذیرش:** درج درسنامهٔ `g12-3-2` (`lesson: 3`) با فرمول خالص LTR، پوشش کامل بلوک ۸ منبع + ۷ مثال/تست سالم رسمی، جدول تمایز معلوم/مجهول و ساختار موازی (`must be built and given`)، معرفی محتاطانهٔ `Past Modals` با برچسب «تکمیلیِ در انتظار تأیید»، و یادداشت شفاف ۰ضرب‌المثل (در انتظار ص ۱۲۴–۱۲۸) در سقف `≤ ۱۴۵` خط بدون شکست هیچ تست پیشینی.
- **نتیجهٔ ممیزی قدم ۰:**
  - `src/data/grade-12/grammar-lesson-3-modal-passive.ts` (`۱۲۱` خط خام `≤ ۱۴۵` ✅) با فرمول خالص LTR (`Subject + Modal + V1 | Object + Modal + be + P.P. | Object + Modal + be + P.P. + and + P.P.`)، پوشش بلوک ۸ + ۷ تست/مثال سالم رسمی (`L55, L57, L58, L63, L66` + خرداد ۱۴۰۱ `COMP L31`)، جدول تکمیلیِ غیرارزیابی `Past Modals` و یادداشت شفاف ۰ضرب‌المثل و حذف ۲ اشکال کلید (`L56`, `L65`) ساخته شد.
  - اتصال ۲خطی در `src/data/grade-12/grammar.ts` بدون تورم و بدون تغییر در کامپوننت‌های UI انجام شد؛ پایه دوازدهم به ۹ مبحث کامل (`۲` مبحث در درس ۳) رسید.

---

### قدم ۱: تحلیلگر خالص `modal-passive.ts`، بازیابی ۳بخشی `retrieval-modal-passive.ts` و اتصال در `retrieval-grade-12.ts`
- **وضعیت:** تکمیل شد ✅
- **هدف و معیار پذیرش:** پیاده‌سازی ۴ تشخیص‌گر خطای سند بالادستی (`missing-be`, `v1-instead-of-pp`, `active-for-passive`, `wrong-modal-meaning`) + اعتبارسنجی ۳ محور بازیابی (`core-modal-passive`, `parallel-and-phrasal`, `have-to-and-neg-question`) با ۹ چک ساختاری و قبولی ۴/۴ تست واحد و ۰ خطای ESLint.
- **نتیجهٔ ممیزی قدم ۱:**
  - `src/lib/grammar-practice/retrieval-target-types.ts` (`۳۱` خط `≤ ۳۸` ✅ — با فشرده‌سازی JSDoc برای حفظ سازگاری با تست‌های پیشین `≤ ۳۵`).
  - `src/lib/grammar-practice/modal-passive.ts` (`۱۰۵` خط `≤ ۱۵۵` ✅ — `MODAL_VERBS_9`، ۴ تشخیص‌گر خطا و اعتبارسنجی ۳ محور بازیابی، ۱۰۰٪ خالص بدون وابستگی UI).
  - `src/lib/grammar-practice/retrieval-modal-passive.ts` (`۱۴۱` خط `≤ ۱۶۰` ✅ — ۳ محور × ۳ چک = ۹ چک ساختاری آفلاین).
  - `src/lib/grammar-practice/retrieval-grade-12.ts` (`۳۴` خط `≤ ۳۸` ✅ — ثبت پیشوند `g12-3-2-`).
  - `src/lib/grammar-practice/__tests__/modal-passive-retrieval.test.ts` (`۹۶` خط `≤ ۱۶۵` ✅) — قبولی ۱۰۰٪ تست‌ها و ۰ خطای ESLint/TypeScript.

---

### قدم ۲: ماژول‌های ۷گانهٔ محتوای `grade-12:g12-3-2`، ثبت در `grade-12-topics.ts` و انتقال ۲۸ تست پیشین به `collocations:colloc-g-1`
- **وضعیت:** تکمیل شد ✅
- **هدف و معیار پذیرش:** پوشش عینی هر ۷ تست سالم منبع (`L55, L57, L58, L59, L63, L66` + خرداد ۱۴۰۱ `COMP L31`)، قفل‌کردن حذف ۲ تست خطادار (`L56`, `L65`) و نبود ضرب‌المثل جعلی، ۲ چرخهٔ ۶مرحله‌ای (`parallel-phrasal` و `have-to-active-contrast`)، بازآموزی ۳شاخه‌ای `[Modal] + [be] + [P.P.]` + جدول ۴سطری خالص LTR، پذیرش مخفف‌های منفی (`can't/cannot`, `shouldn't`, `mustn't`) و قبولی کامل نشست آموزشی در `g12-3-2.test.ts`.
- **نتیجهٔ ممیزی قدم ۲:**
  - حجم خطوط تمام ماژول‌ها زیر سقف‌های تعهدشده: `g12-3-2-special-case-parallel-phrasal.ts` (`۱۱۲ ≤ ۱۴۵`), `g12-3-2-special-case-have-to-active-contrast.ts` (`۱۰۹ ≤ ۱۴۵`), `g12-3-2-rules.ts` (`۱۱۳ ≤ ۱۷۵`), `g12-3-2-items-core.ts` (`۱۰۰ ≤ ۱۴۵`), `g12-3-2-items-advanced.ts` (`۱۱۶ ≤ ۱۴۵`), `g12-3-2-extra-items.ts` (`۷۸ ≤ ۱۳۰`), `g12-3-2.ts` (`۱۰۸ ≤ ۱۷۵`), `grade-12-topics.ts` (`۱۴ ≤ ۱۶`), `g12-3-2.test.ts` (`۱۷۸ ≤ ۱۸۵`).
  - پوشش عینی هر ۷ تست سالم رسمی و قفل‌شدن نبود `L56` (`having lessons for another two hours`), نبود `L65` (`before leaving the restaurant`) و نبود ضرب‌المثل ساختگی در تست واحد تأیید شد.
  - سنتینل مبحث ثبت‌نشده در ۲۸ تست مبحث پیشین به `collocations:colloc-g-1` منتقل شد.

---

### قدم ۳: توسعهٔ گارد استور پایه دوازدهم (`grade-12-studio-guard.test.ts` — ۹ از ۹ مبحث) و انتقال گارد پایه یازدهم
- **وضعیت:** تکمیل شد ✅
- **هدف و معیار پذیرش:** ایزولاسیون هم‌زمان هر **۹ مبحث پایه دوازدهم** (`g12-1-1` تا `g12-3-2`)، عدم ثبت `collocations:colloc-g-1`، گارد سقف خطوط و خلوص TypeScript برای کل ۱۲ فایل جدید (شامل `grammar-lesson-3-modal-passive.ts`)، و قبولی ۱۰۰٪ کل تست‌های واحد + `tsc --noEmit` + `eslint`.
- **نتیجهٔ ممیزی قدم ۳:**
  - `grade-11-studio-guard.test.ts` (`۱۳۶ ≤ ۱۶۵` ✅) و `grade-12-studio-guard.test.ts` (`۱۲۸ ≤ ۱۷۰` ✅) به‌روزرسانی و قفل شدند (ایزولاسیون ۹/۹ پایه دوازدهم + `collocations:colloc-g-1` + گارد خطوط و خلوص ۱۲ فایل جدید).
  - تمام ۵ فایل مشترکِ قفل‌شده (`module-types.ts`, `retrieval-dispatch.ts`, `retrieval-checker.ts`, `registry.ts`, `grammar-studio-upgrade.test.ts`) و تمام کامپوننت‌های UI دست‌نخورده باقی ماندند.
  - اجرای کامل تست‌ها (`۳۰۴ / ۳۰۴` PASS، ۰ خطا)، `tsc --noEmit` (کد خروج ۰) و `eslint` روی تمام فایل‌های جدید و ویرایش‌شده (۰ خطا و ۰ هشدار) با موفقیت تأیید شد.

---

### قدم ۴: ممیزی زندهٔ مرورگر کرومیوم (روشن/تیره/تب دوتایی فصل ۳/موبایل/ایزولاسیون `grade-7`)، تیک سند جامع و تأیید نهایی پایه دوازدهم
- **وضعیت:** تکمیل شد ✅
- **هدف و معیار پذیرش:** تأیید زندهٔ نمایش هر **۹ مبحث پایه دوازدهم** در استودیو گرامر (`/?book=grade-12&view=grammar`) و نمایش تب دوتایی درس ۳ (`g12-3-1` و `g12-3-2`) در تب گرامر فصل ۳ (`/?book=grade-12&view=chapter&lesson=3`)، فعال‌سازی بازآموزی `[Modal] + [be] + [P.P.]`، تکمیل هر دو مورد ویژه (همراه با گام ۵ راهنما)، عبور از ۳ محور بازیابی، ماندگاری پس از بارگذاری مجدد (`تمرین: ۱ / ۹`)، `0px` سرریز افقی و LTR در دسکتاپ روشن/تیره و موبایل، و تیک نهایی ردیف `g12-3-2` در `grammar-teaching-system-master-plan.md`.
- **نتیجهٔ ممیزی قدم ۴:**
  - اجرای زندهٔ ۵ سناریوی Playwright کرومیوم با ۰ خطای کنسول/صفحه و `overflowX: 0`, `maxLtrOverflow: 0` در هر ۴ حالت (دسکتاپ روشن، دسکتاپ تیره، فصل ۳، موبایل `۳۹۰×۸۴۴`):
    1. ایزولاسیون `grade-7` (`g7StageBar: 0`).
    2. دسکتاپ روشن (`/?book=grade-12&view=grammar`): نمایش ۹ مبحث (`تمرین: ۰/۹`)، عبور از تشخیصی و `q1..q5`، فعال‌سازی بازآموزی ۳شاخه‌ای `[Modal] + [be] + [P.P.]` روی `q6` + ۲ تمرین تقویتی، تکمیل `q7..q10` (شامل مرتب‌سازی+استدلال و انتقال)، تکمیل هر دو مورد ویژه (همراه با گام ۵ راهنمای متمرکز روی `SC1`)، قبولی ۳/۳ محور بازیابی (`retrievalPassed: true`) و ماندگاری پس از بارگذاری مجدد (`تمرین: ۱/۹` + برچسب `تسلط در تمرین`).
    3. دسکتاپ تیره: کنتراست خوانا، چیپ‌های فرمول خالص LTR و اصلاح دو جزئیات نگارشی/دوجهته (`P.P` در خلاصه و حذف بک‌تیک خام در عنوان خطاها) پس از بازبینی اسکرین‌شات‌ها.
    4. تب گرامر فصل ۳ (`/?book=grade-12&view=chapter&lesson=3`): نمایش واقعی هر دو تب درس ۳ (`۱. زمان گذشتهٔ کامل` و `۲. مجهول افعال ناقص`) در `main`.
    5. موبایل روشن (`۳۹۰×۸۴۴`): انتخاب روان از کشوی مباحث با `0px` سرریز.
  - ردیف `g12-3-2` در `grammar-teaching-system-master-plan.md` تیک خورد (`- [x]`) و پروندهٔ کامل پایه دوازدهم (`۹ / ۹` مبحث — تکمیل ۱۰۰٪ دهم تا دوازدهم) بسته شد.
