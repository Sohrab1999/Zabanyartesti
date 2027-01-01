# نقشهٔ راه اجرایی مبحث `[l4-g2]` — حروف اضافه زمان و مکان (`Prepositions of Time & Place — in / on / at / by / from...to / between / among`)

> **پایه / کتاب / درس:** پایه دهم · `vision-one` (Vision 1) · درس ۴ (`Traveling the World`)  
> **شناسهٔ مبحث:** `l4-g2` (کلید سراسری رجیستری: `vision-one:l4-g2`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۶ (`2026-12-07`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md)  
> - [`../grade-10-vision-one__r1_to_l4-g3.md`](../grade-10-vision-one__r1_to_l4-g3.md) *(خطوط ۷۱۸ تا ۷۹۴)*  
> - [`../grammar-roadmap-grade-10-vision-one.md`](../grammar-roadmap-grade-10-vision-one.md) *(بخش ۱ — مبحث ۱۰، خطوط ۴۰۱ تا ۴۳۲)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** موتور تمرین، نمودار تصمیم‌گیری ۳شاخه‌ای بازآموزی، چرخهٔ ۶مرحله‌ای مورد ویژه (`SpecialCaseCycle`)، استور و UI ساخته‌شده در [`./r1-present-simple-continuous-execution-roadmap.md`](./r1-present-simple-continuous-execution-roadmap.md) (`۶ / ۶`) تا [`./l4-g1-modals-have-to-execution-roadmap.md`](./l4-g1-modals-have-to-execution-roadmap.md) (`۴ / ۴`)  
> **وضعیت اجرا:** تکمیل‌شده (`۴ / ۴` قدم تکمیل و ممیزی‌شده ✅)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
2. **دست‌نخوردگی کامل منابع کتاب:** فایل‌های `src/data/vision-one/grammar.ts` (خطوط ۳۵۷–۳۹۴)، `src/data/vision-one/book-meta.ts` و `src/data/vision-one/questions-grammar-lessons.ts` (درس ۴، خطوط ۸۵–۹۲) به هیچ وجه تغییر داده نمی‌شوند.
3. **مدیریت شفاف ۳ نکتهٔ ثبت‌شده در منبع درس ۴ (`l4-g2`):**
   - **پوشش کامل هر ۸ تست منبع درس ۴ (خطوط ۸۵–۹۲):** تمام ۸ تست شفاف و غیرمبهم `l4-g2` در `questions-grammar-lessons.ts` عیناً با `origin: "textbook"` در تمرین‌های اصلی، تقویتی و انتقالی قرار می‌گیرند: خط ۸۵ (`at` برای `the sunset`)، خط ۸۶ (`at` برای `work`)، خط ۸۷ (`at` برای `home`)، خط ۸۸ (`on` برای `Shahrivar 22, 1400`)، خط ۸۹ (`on / in` برای `the holiday / spring`)، خط ۹۰ (`on / in` برای `your birthday / Khordad`)، خط ۹۱ (`by / in` برای `bus / the afternoon`) و خط ۹۲ (`in / on` برای `Korea / holiday`).
   - **شفافیت کامل در فقدان بلوک `examples` جمله‌ای در `grammar.ts`:** چون `l4-g2` در `grammar.ts` فاقد بلوک `examples` مستقل است و نمونه‌های منبع فقط به‌صورت عبارتی درون ۲ جدول و ۲ نکته آمده‌اند (`in April / in summer / in 1984 / in the morning`، `on Monday / on 18th of June / on Friday evening / on vacation`، `at 8 o'clock / at noon / at night / at the age of 26`، `last night (NOT: at last night)`، `in Tehran / in Iran / in the room`، `on the table / on TV / on the bus`، `at home / at school / at work / at 159 Main Street`، `by car`، `from Tehran to Bukan`، `between / among`)، نمونه‌های منبع با `origin: "textbook"` و ۴ جملهٔ کامل پیشنهادی سند بالادستی با برچسب روشن `origin: "supplementary"` تفکیک می‌شوند.
   - **وفاداری کامل به دامنهٔ مصرح منبع در وسایل نقلیه:** در تمرین‌های پایه دهم فقط از موارد مصرح جدول و نکتهٔ منبع (`by car / by bus` بدون معرف ↔ `on the bus` با معرف) استفاده می‌شود و از ورود به تمایز خارج از منبع (`in a car/taxi`) پرهیز می‌گردد.
4. **بهره‌برداری بدون تغییر از زیرساخت UI موجود (Zero UI Churn) + انضباط خالص LTR:**
   - چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع (خط ۳۷۶: حذف کامل حرف اضافه `Ø` پیش از `today/yesterday/tomorrow/tonight/nowadays/every/last/next` + تقابل `in the evening` با `on Friday evening`) مستقیماً روی `SpecialCaseCycle` اجرا می‌شود.
   - کارت بازآموزی (`RemediationCard`) از پیش هر دو بخش `decisionBranches` (هرم سه‌طبقهٔ `in → on → at`) و `comparisonRows` (جعبهٔ ممنوعیت `last / next / every / yesterday / tomorrow`، تقابل `in the evening ↔ on Friday evening` و تقابل `by bus / between ↔ on the bus / among`) را پشتیبانی می‌کند؛ بنابراین هیچ تغییری در `src/components/book/grammar/*` لازم نیست.
   - **قانون خلوص LTR:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn` و `rightFormulaEn` در `v1-l4-g2-rules.ts` باید فقط شامل عبارات خالص انگلیسی/ASCII (بدون کاراکتر فارسی درون کادر `dir="ltr"`) باشند.
5. **پوشش کامل ۵ کد خطای اختصاصی + تفکیک لغزش املایی و پاسخ‌های معادل:**
   - هر ۵ کد خطای سند بالادستی (`l4g2-prep-before-last-next-every`، `l4g2-time-scale-confusion`، `l4g2-place-prep-confusion`، `l4g2-transport-prep-error` و `l4g2-between-vs-among`) با نردبان ۳پله‌ای پیاده‌سازی می‌شوند.
   - در تمرین‌های جای‌خالی (مانند `between`) لغزش املایی واقعی (`betwen`) به مسیر `spelling-mistake` هدایت می‌شود و در مرتب‌سازی، پاسخ با و بدون نقطهٔ پایانی پذیرفته می‌شود.
6. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام) + حفظ سقف `≤ ۱۷۵` خط در `retrieval-checker.ts`:**
   - چون `retrieval-checker.ts` اکنون `۱۷۴` خط دارد و تست `jamersak-and-nouns-retrieval.test.ts` سقف `≤ ۱۷۵` خط را برای آن اعمال می‌کند، در قدم ۱ جدول دیسپچ بررسی‌کننده‌های بازیابی به فایل سبک `src/lib/grammar-practice/retrieval-dispatch.ts` (`≤ ۴۵` خط) استخراج می‌شود تا `retrieval-checker.ts` به حدود `۱۵۵` خط کاهش یابد و فضای کافی برای `l4-g2`، `l4-g3` و پایه‌های بالاتر فراهم گردد.
   - `module-types.ts` زیر سقف سخت `≤ ۱۱۰` خط و تمامی فایل‌های جدید/ویرایش‌شده زیر سقف `≤ ۱۹۰` خط خام (`content.split("\n").length`) باقی می‌مانند.
7. **استقلال پیشرفت و مبحث ثبت‌نشدهٔ بعدی:** پیشرفت تمرین `vision-one:l4-g2` در `practiceProgressByBook["vision-one"]["l4-g2"]` مستقل از `r1` تا `l4-g1` و `completedByBook` ذخیره می‌شود، و آخرین مبحث ثبت‌نشدهٔ کتاب پایه دهم (`#grammar-l4-g3` — قیدهای حالت) رفتار پیشین خود را بدون تغییر حفظ می‌کند.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
├── lib/grammar-practice/
│   ├── module-types.ts                                  (قدم ۱ — ویرایش کمینه: افزودن ۳ حالت prepositions-* در RetrievalTargetTense)
│   ├── retrieval-prepositions.ts                        (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین ۳جمله‌ای بازیابی سفر با حروف اضافه و حذف حرف اضافه)
│   ├── retrieval-dispatch.ts                            (قدم ۱ — ایجاد: جدول دیسپچ سبک prefix→checker برای حفظ retrieval-checker.ts ≤ 175 خط)
│   ├── retrieval-checker.ts                             (قدم ۱ — ویرایش کمینه: استفاده از dispatchRetrievalByPrefix از retrieval-dispatch.ts)
│   ├── registry.ts                                      (قدم ۲ — ویرایش کمینه: ثبت V1_L4_G2_TOPIC با کلید vision-one:l4-g2)
│   ├── topics/
│   │   ├── v1-l4-g2-special-case.ts                     (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای استثنای منبع خط ۳۷۶ — حذف حرف اضافه Ø + تقابل in/on برای evening)
│   │   ├── v1-l4-g2-rules.ts                            (قدم ۲ — ایجاد: ۵ کد خطای l4-g2، نردبان ۳پله‌ای، هرم ۳شاخه‌ای in/on/at و جدول ۳سطری بازآموزی)
│   │   ├── v1-l4-g2-items.ts                            (قدم ۲ — ایجاد: ۸ تمرین اصلی ساده/متوسط/دشوار در ۳ قالب + استدلال و اطمینان)
│   │   ├── v1-l4-g2-extra-items.ts                      (قدم ۲ — ایجاد: ۲ تمرین تقویتی پس از بازآموزی + ۲ تمرین انتقالی از تست‌های منبع درس ۴)
│   │   └── v1-l4-g2.ts                                  (قدم ۲ — ایجاد: متادیتا، تشخیصی ۲سؤالی، مثال‌های منبع + ۴ جملهٔ تکمیلی، بازیابی ۳جمله‌ای)
│   └── __tests__/
│       ├── prepositions-retrieval.test.ts               (قدم ۱ — ایجاد: تست بررسی‌کنندهٔ ۳جمله‌ای بازیابی l4-g2 و کنترل سقف ≤۱۹۰/≤۱۷۵/≤۱۱۰ خط)
│       ├── v1-l4-g2.test.ts                             (قدم ۲ — ایجاد: تست جامع تمرین‌ها، ۵ کد خطا، چرخهٔ ویژه، ۳ قالب، ایزوله‌بودن l4-g3 و سقف خطوط)
│       ├── v1-r1.test.ts                                (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l4-g2 به l4-g3)
│       ├── v1-r2.test.ts                                (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l4-g2 به l4-g3)
│       ├── v1-l1-g1.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l4-g2 به l4-g3)
│       ├── v1-l1-g2.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l4-g2 به l4-g3)
│       ├── v1-l2-g1.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l4-g2 به l4-g3)
│       ├── v1-l3-g1.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l4-g2 به l4-g3)
│       ├── v1-l3-g2.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l4-g2 به l4-g3)
│       ├── v1-l3-g3.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l4-g2 به l4-g3)
│       └── v1-l4-g1.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l4-g2 به l4-g3)
│
└── lib/grammar-studio-upgrade.test.ts                   (قدم ۳ — ویرایش کمینه: افزودن فایل‌های l4-g2 به کنترل سقف خطوط و تست استقلال استور)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۳جمله‌ای حروف اضافه + استخراج دیسپچ بازیابی | Domain / Pure Logic | `retrieval-prepositions.ts`، `retrieval-dispatch.ts`، ویرایش کمینهٔ `module-types.ts` و `retrieval-checker.ts` + تست واحد | زیرساخت `r1..l4-g1` | انجام شد ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `vision-one:l4-g2` و ثبت در رجیستری | Content / Data | `v1-l4-g2-special-case.ts`, `rules`, `items`, `extra-items`, `v1-l4-g2.ts`, ثبت در `registry.ts` + تست واحد | قدم ۱ | انجام شد ✅ |
| **قدم ۳** | همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (بدون تغییر UI) | Integration / Guard | ویرایش کمینهٔ `grammar-studio-upgrade.test.ts` (و بررسی نبود رگرسیون در UI) | قدم ۱ و ۲ | انجام شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره و موبایل) و بستن دروازه‌های کیفیت | QA / Verification | ممیزی زنده روی `#grammar-l4-g2` و `#grammar-l4-g3`، RTL/LTR، Lint/Build، تست‌ها و ثبت پوشش در سند جامع | قدم ۳ | انجام شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۳جمله‌ای حروف اضافه و استخراج دیسپچ (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `vision-one:l4-g2` و ثبت در رجیستری (`Content & Registry`)
- [x] **قدم ۳:** همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۳جمله‌ای حروف اضافه و استخراج دیسپچ (`Domain Extensions`)

**هدف:** افزودن بررسی‌کنندهٔ کاملاً قاعده‌محور، آفلاین و سازگار با گذشته برای تمرین بازیابی ۳جمله‌ای برنامهٔ سفر در مبحث `vision-one:l4-g2` دقیقاً مطابق سند بالادستی: (۱) جملهٔ زمان سفر با حروف اضافهٔ `in / on / at` و کشف خطاهای `in Friday / at spring / in sunset`، (۲) جملهٔ مسیر و وسیله نقلیه با `from ... to` یا `by + vehicle` و کشف دام‌های `with bus / by the bus / in home`، و (۳) جملهٔ دارای عبارت بدون حرف اضافه (`next week / last year / tomorrow / every summer`) همراه با کشف قطعی دام `in/on/at + last/next/every/yesterday/tomorrow/today/tonight`؛ هم‌زمان استخراج جدول دیسپچ به `retrieval-dispatch.ts` برای حفظ قطعی سقف `≤ ۱۷۵` خط در `retrieval-checker.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/module-types.ts` *(سقف سخت ≤ ۱۱۰ خط؛ نهایی `102` خط)*
  - افزودن یک سطر به اتحاد `RetrievalTargetTense`:
    `"prepositions-time-scale" | "prepositions-place-route" | "prepositions-zero-time"`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-prepositions.ts` *(سقف ≤ ۱۷۵ خط؛ نهایی `156` خط)*
  - تابع خالص `checkPrepositionsRetrievalSentence(sentence, lower, field, disclaimerFa)`:
    1. **`prepositions-time-scale` (جملهٔ ۱ — زمان سفر با `in / on / at`):**
       - چک ۱: وجود حداقل یک عبارت زمان درست با `in` (ماه/فصل/سال/`the morning|afternoon|evening`)، `on` (روز هفته/تاریخ/`Friday evening`/`vacation|holiday`/`birthday`) یا `at` (ساعت/`noon`/`night`/`sunset`/`sunrise`).
       - چک ۲: نبود خلط مقیاس زمان (`in/at + روز هفته`، `in + Friday evening`، `in + night/noon/sunset`، `at + فصل/ماه/سال`) و نبود حرف اضافه قبل از `last/next/every/yesterday/tomorrow`.
       - چک ۳: جملهٔ کامل انگلیسی (حداقل ۴ واژه با ساختار روشن).
    2. **`prepositions-place-route` (جملهٔ ۲ — مسیر، مکان و وسیلهٔ نقلیه با `from...to / by / in / on / at`):**
       - چک ۱: وجود حداقل یکی از ساختارهای مسیر `from <place> to <place>`، وسیله نقلیهٔ بدون معرف `by bus / by car / by train / by plane` (یا `on the bus`)، یا مکان درست (`in <city/country>` / `at home/work/school`).
       - چک ۲: کشف خطاهای `with bus / with car / by the bus / by a car` و خطاهای مکان (`in home / in work / at Iran`).
       - چک ۳: جملهٔ کامل انگلیسی (حداقل ۴ واژه).
    3. **`prepositions-zero-time` (جملهٔ ۳ — عبارت بدون حرف اضافه `next / last / every / yesterday / tomorrow / tonight`):**
       - چک ۱: وجود یکی از عبارات زمانی بدون حرف اضافه (`next <unit>`, `last <unit>`, `every <unit>`, `today`, `yesterday`, `tomorrow`, `tonight`, `nowadays`).
       - چک ۲: **بررسی طلایی خط ۳۷۶ منبع:** نبود هیچ‌یک از `in / on / at` بلافاصله پیش از `last / next / every / today / yesterday / tomorrow / tonight / nowadays` (`at last night` ✗، `on next Friday` ✗، `in yesterday` ✗).
       - چک ۳: جملهٔ کامل انگلیسی (حداقل ۴ واژه).
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-dispatch.ts` *(سقف ≤ ۴۵ خط؛ نهایی `39` خط)*
  - انتقال جدول `PREFIX_CHECKERS` و تابع `dispatchRetrievalByPrefix(sentence, lower, field, disclaimerFa)` به این ماژول خالص، همراه با افزودن `["prepositions-", checkPrepositionsRetrievalSentence]`.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-checker.ts` *(سقف سخت ≤ ۱۷۵ خط؛ کاهش از `174` به `159` خط)*
  - جایگزینی ایمپورت‌های پراکنده و `PREFIX_CHECKERS` با یک ایمپورت تمیز `dispatchRetrievalByPrefix` از `./retrieval-dispatch` بدون هیچ تغییری در رفتار مباحث `r1` تا `l4-g1`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/prepositions-retrieval.test.ts` *(سقف ≤ ۱۵۰ خط؛ نهایی `125` خط)*
  - آزمون هر ۳ حالت بازیابی روی جمله‌های درست (`We are going to Shiraz in spring on Friday evening.` · `We traveled from Tehran to Bukan by bus.` · `My family will visit Mashhad next week.`) و خطاهای هدف (`We meet in Friday evening.` · `I walk in sunset.` · `She goes to school with bus.` · `He travels by the bus.` · `I saw him at last night.` · `We will go on next Friday.`) + کنترل سقف `≤ ۱۹۰` خط (`module-types.ts ≤ 110`، `retrieval-checker.ts ≤ 175`) و نبود ایمپورت React/DOM.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین (`۱۰۶` تست) و تست جدید `prepositions-retrieval.test.ts` ۱۰۰٪ سبز شوند.
- [x] تمام فایل‌های ایجاد/ویرایش‌شده زیر سقف مجاز و بدون ایمپورت React/DOM باشند، و `compile_applet` + `lint_applet` بدون خطا عبور کنند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۱ (`2026-12-07`):**  
> - **تست‌های واحد:** `۱۱۱ / ۱۱۱` آزمون در تمام `۲۰` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`) ۱۰۰٪ سبز (`fail: 0`)؛ شامل `۵` تست جدید در `prepositions-retrieval.test.ts` برای هر ۳ حالت بازیابی سفر (`prepositions-time-scale`، `prepositions-place-route`، `prepositions-zero-time`)، کشف خطاهای `in Friday evening / in sunset / at spring / with bus / by the bus / in home / at last night / on next Friday` و عدم رگرسیون دیسپچ مباحث پیشین.  
> - **کنترل سقف خطوط خام (`split("\n").length`) و جداسازی لایه‌ها (بدون React/DOM):**  
>   - `src/lib/grammar-practice/module-types.ts`: `۱۰۲` خط *(≤ ۱۱۰)*  
>   - `src/lib/grammar-practice/retrieval-prepositions.ts`: `۱۵۶` خط *(≤ ۱۷۵)*  
>   - `src/lib/grammar-practice/retrieval-dispatch.ts`: `۳۹` خط *(≤ ۴۵)*  
>   - `src/lib/grammar-practice/retrieval-checker.ts`: `۱۵۹` خط *(≤ ۱۷۵؛ کاهش از `۱۷۴` خط با استخراج دیسپچ)*  
>   - `src/lib/grammar-practice/__tests__/prepositions-retrieval.test.ts`: `۱۲۵` خط *(≤ ۱۵۰)*  
> - **بیلد و لینت:** `compile_applet` موفق و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار.  
> - **دست‌نخوردگی منابع و UI:** هیچ تغییری در `src/data/vision-one/*` و `src/components/book/grammar/*` داده نشد.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `vision-one:l4-g2` و ثبت در رجیستری (`Content & Registry`)

**هدف:** تدوین کامل محتوای آموزشی مبحث `vision-one:l4-g2` شامل هر ۵ کد خطای اختصاصی با نردبان ۳پله‌ای، هرم تصمیم‌گیری ۳شاخه‌ای `in → on → at` و جدول سه‌سطری بازآموزی (با جعبهٔ ممنوعیت `last / next / every / yesterday / tomorrow` و فرمول‌های خالص LTR)، چرخهٔ ۶مرحله‌ای استثنای منبع خط ۳۷۶ (`Ø` + تقابل `in the evening / on Friday evening`)، ۸ تمرین اصلی درجه‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) و ۲ تقویتی + ۲ انتقالی با پوشش عین‌به‌عین **هر ۸ تست منبع درس ۴ (خطوط ۸۵–۹۲)**، بازیابی ۳جمله‌ای سفر و ثبت در `registry.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l4-g2-special-case.ts` *(سقف ≤ ۱۵۵ خط؛ نهایی `110` خط)*
  - صادرات `V1_L4_G2_SPECIAL_CASE` (`SpecialCaseModule` — منبع: نکتهٔ «استثنای بسیار مهم» خط ۳۷۶ + جدول زمان خطوط ۳۶۸–۳۷۰):
    - گام ۱–۲: قاعدهٔ عمومی (پیش از `night / summer / Monday / the evening` از `at / in / on` می‌آوریم) ↔ شرط استثنا (پیش از `today, yesterday, tomorrow, tonight, nowadays` و عبارت‌های با `every / last / next` هیچ حرف اضافه‌ای `—` نمی‌آید؛ و به محض چسبیدن نام روز به `morning/evening`، حرف اضافه از `in` به `on` تغییر می‌کند: `on Friday evening`).
    - گام ۳ (`generalLabelFa: "با حرف اضافه (قاعدهٔ عمومی):"`، `specialLabelFa: "حذف حرف اضافه (Ø) یا روز+بخش روز:"`):
      - `I saw him at night.` ↔ `I saw him last night.` *(برگرفته از نکتهٔ خط ۳۷۶ منبع — `origin: "textbook"`)*
      - `We study in the evening.` ↔ `We have a class on Friday evening.` *(مقایسهٔ جدول خطوط ۳۶۸–۳۶۹ — `origin: "supplementary"`)*
    - گام ۴ (تشخیص — `mcq` با گزینهٔ صریح `— (بدون حرف اضافه)`): `I saw my friend ___ last night.` ← `— (بدون حرف اضافه)` (`at` / `in` / `on` ← `l4g2-prep-before-last-next-every`).
    - گام ۵ (راهنمای متمرکز): چون واژهٔ `last` پیش از `night` آمده است، طبق استثنای خط ۳۷۶ منبع هرگز `at / in / on` نمی‌آوریم (`last night` ✓).
    - گام ۶ (۳ تمرین تثبیت در بافت تازه — `mcq` دقیقاً هم‌راستا با سند بالادستی):
      1. `v1-l4-g2-sc-c1`: `We usually drink tea ___ the evening, but we eat out ___ Friday evening.` ← `in / on` (`in / in` / `on / in` / `at / on` ← `l4g2-time-scale-confusion`).
      2. `v1-l4-g2-sc-c2`: `They are going to visit Mashhad ___ next Friday ___ 8 o'clock.` ← `— / at` (`on / at` / `in / at` ← `l4g2-prep-before-last-next-every`، `— / in` ← `l4g2-time-scale-confusion`).
      3. `v1-l4-g2-sc-c3`: `She goes to school ___ bus, and her brother is sitting ___ the bus now.` ← `by / on` (`with / on` / `by / in` / `on / by` ← `l4g2-transport-prep-error`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l4-g2-rules.ts` *(سقف ≤ ۱۶۵ خط؛ نهایی `116` خط)*
  - هر ۵ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای:
    1. `l4g2-prep-before-last-next-every`: آوردن `in/on/at` پیش از `last / next / every / today / yesterday / tomorrow / tonight / nowadays`.
    2. `l4g2-time-scale-confusion`: خلط هرم زمان (`in Shahrivar 22`، `in night / in sunset`، `in Friday evening`).
    3. `l4g2-place-prep-confusion`: خلط هرم مکان (`in home / in work` به‌جای `at home / at work` یا `at Iran / at Korea` به‌جای `in`).
    4. `l4g2-transport-prep-error`: نوشتن `with bus / by the bus` یا خلط `by bus` (بدون معرف) با `on the bus` (با معرف `the`).
    5. `l4g2-between-vs-among`: خلط `between` (بین ۲ مورد) با `among` (بین ۳ مورد یا بیشتر).
  - تعریف `V1_L4_G2_REMEDIATION` (`triggerAfterConsecutive: 2`):
    - **`decisionBranches` (هرم ۳شاخه‌ای `in → on → at` — تمام `choiceEn` و `exampleEn` خالص LTR):**
      1. `۱. بازهٔ بزرگ یا فضای بسته`: `in (month / season / year / city / country)` — نشانه: ماه، فصل، سال، `the morning/evening`، شهر و کشور — مثال: `in April / in 1984 / in Tehran`
      2. `۲. روز، تاریخ، سطح یا رسانه`: `on (day / date / day+part / surface / TV)` — نشانه: روز هفته، تاریخ کامل، `Friday evening`، تعطیلات، `on the bus` — مثال: `on Friday evening / on the bus`
      3. `۳. ساعت دقیق یا نقطهٔ مشخص`: `at (clock / night / sunset / home / address)` — نشانه: ساعت، ظهر، شب، غروب، سن، `home / work / school`، پلاک — مثال: `at 8 o'clock / at sunset / at home`
    - **`comparisonRows` (جدول سه‌سطری با فرمول‌های خالص LTR):**
      1. ممنوعیت مطلق حرف اضافه (`Ø` خط ۳۷۶): `last night / next Friday / every summer / yesterday` ↔ خطای رایج: `NOT: at last night / on next Friday`
      2. بخش روز تنها (`in`) ↔ روز + بخش روز (`on`): `in the morning / in the evening` ↔ `on Monday morning / on Friday evening`
      3. وسیله نقلیه و شمارش (`by / on / between / among`): `by car / by bus | between A and B` ↔ `on the bus | among three students`
    - **`reinforcementItemIds`:** `["v1-l4-g2-ref-1", "v1-l4-g2-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l4-g2-items.ts` *(سقف ≤ ۱۸۵ خط؛ نهایی `173` خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش عین‌به‌عین تست‌های منبع درس ۴ (خطوط ۸۵، ۸۶، ۸۸، ۹۰، ۹۱):**
    1. `v1-l4-g2-q1` (`easy` · `mcq` · `textbook` درس ۴ خط ۸۵ عیناً): `I always go to the park ___ the sunset to walk and do exercise.` ← `at` (`in`, `to`, `on` ← `l4g2-time-scale-confusion`).
    2. `v1-l4-g2-q2` (`easy` · `mcq` · `textbook` درس ۴ خط ۸۶ عیناً): `When I was ___ work yesterday, I had an important phone call.` ← `at` (`in`, `on`, `to` ← `l4g2-place-prep-confusion`).
    3. `v1-l4-g2-q3` (`easy` · `mcq` · `textbook` درس ۴ خط ۸۸ عیناً): `We are going to visit Mazandaran ___ Shahrivar 22, 1400.` ← `on` (`in`, `to`, `at` ← `l4g2-time-scale-confusion`).
    4. `v1-l4-g2-q4` (`medium` · `mcq` · `textbook` درس ۴ خط ۹۰ عیناً): `Are you going to invite your friends ___ your birthday ___ Khordad?` ← `on / in` (`in / in`, `in / on`, `at / in` ← `l4g2-time-scale-confusion`).
    5. `v1-l4-g2-q5` (`medium` · `mcq` · `textbook` درس ۴ خط ۹۱ عیناً): `I always go to the gym ___ bus ___ the afternoon.` ← `by / in` (`at / in`, `at / at` ← `l4g2-transport-prep-error`، `by / on` ← `l4g2-time-scale-confusion`).
    6. `v1-l4-g2-q6` (`medium` · `fill-blank` · `supplementary` — تمایز `between` و `among` + تست لغزش املایی): `Our house is ___ the bank and the park.` ← `between` (`among` ← `l4g2-between-vs-among`، `in / on / at` ← `l4g2-place-prep-confusion`؛ لغزش املایی `betwen` ← `spelling-mistake`).
    7. `v1-l4-g2-q7` (`hard` · `mcq` · `supplementary` — حذف حرف اضافه پیش از `last night` با گزینهٔ صریح `— (بدون حرف اضافه)`): `My uncle arrived from Shiraz ___ last night.` ← `— (بدون حرف اضافه)` (`at`, `in`, `on` ← `l4g2-prep-before-last-next-every`) + **پرسش استدلال و اطمینان دقیق سند بالادستی:** «چرا قبل از `Friday evening` از `on` استفاده می‌کنیم اما قبل از `last night` هیچ حرف اضافه‌ای نمی‌گذاریم؟ میزان اطمینانت چقدر است؟».
    8. `v1-l4-g2-q8` (`hard` · `word-order` · `supplementary` — ترکیب مسیر `from...to` و `on Friday evening`): مرتب‌سازی `We traveled from Tehran to Bukan on Friday evening.` با بانک واژه `["on Friday evening.", "from Tehran", "We traveled", "to Bukan"]` (پذیرش با و بدون `.`) + **پرسش استدلال و اطمینان:** «چرا در این جمله برای مسیر از `from ... to` و برای `Friday evening` از `on` استفاده کردیم؟ میزان اطمینانت چقدر است؟».
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l4-g2-extra-items.ts` *(سقف ≤ ۱۰۰ خط؛ نهایی `85` خط)*
  - ۲ تمرین تقویتی پس از بازآموزی:
    - `v1-l4-g2-ref-1` (`medium` · `mcq` · `supplementary`): `She is going to visit Mashhad ___ next Friday.` ← `— (بدون حرف اضافه)` (`on`, `at`, `in` ← `l4g2-prep-before-last-next-every`).
    - `v1-l4-g2-ref-2` (`easy` · `mcq` · `textbook` درس ۴ خط ۸۷ عیناً): `The children were ___ home this morning.` ← `at` (`to`, `in`, `on` ← `l4g2-place-prep-confusion`).
  - ۲ تمرین انتقالی عین‌به‌عین از تست‌های باقی‌ماندهٔ منبع درس ۴ (خطوط ۸۹ و ۹۲):
    - `v1-l4-g2-tr-1` (`medium` · `mcq` · `textbook` خط ۸۹): `They will visit their cousins ___ the holiday ___ spring.` ← `on / in`.
    - `v1-l4-g2-tr-2` (`medium` · `mcq` · `textbook` خط ۹۲): `Next year, we will be ___ Korea ___ holiday.` ← `in / on`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l4-g2.ts` *(سقف ≤ ۱۵۵ خط؛ نهایی `143` خط)*
  - `bookId: "vision-one"`, `lessonId: "l4-g2"`, `lessonNumber: 4`.
  - **پیش‌نیازها:** `g8-2-3` (`on/in` برای روزها و بخش‌های روز — پایه هشتم) و `g8-6-1` (`in` برای فصل‌ها — پایه هشتم).
  - **بررسی تشخیصی ۲سؤالی آغازین دقیق سند بالادستی:**
    1. کدام عبارت درست است: `last night` یا `at last night`؟ و چرا؟
    2. کدام ترکیب از `in / on / at` برای `Friday evening`، `sunset` و `1984` به‌ترتیب درست است؟ (`on / at / in`)
  - **تفکیک شفاف مثال‌های منبع (عبارات جدول‌ها و notes خطوط ۳۶۸–۳۹۱) در برابر مثال‌های جمله‌ای تکمیلی:**
    - ۴ نمونهٔ منبع (`origin: "textbook"`):
      - `in April / in summer / in 1984 / in the morning`
      - `on Monday / on 18th of June / on Friday evening / on vacation`
      - `at 8 o'clock / at noon / at night / at the age of 26 · last night (NOT: at last night)`
      - `in Tehran / on the bus / at 159 Main Street · by car · from Tehran to Bukan · between / among`
    - ۴ مثال جمله‌ای تکمیلی سند بالادستی (`origin: "supplementary"`):
      - `My uncle arrived from Shiraz last night.`
      - `She goes to school by bus in the morning.`
      - `Our house is between the bank and the park.`
      - `He lives at 159 Main Street in Tehran.`
  - **راهنمای ایمن مسیر ابهام (`ambiguousFallbackFa`):** چک ۲مرحله‌ای سریع سند بالادستی: (۱) آیا یکی از کلمات `last / next / every / yesterday / tomorrow / today / tonight` در عبارت هست؟ (در این صورت حرف اضافه حذف می‌شود)؛ (۲) در هرم زمان/مکان، عبارت بزرگ (`in`)، روز/سطح (`on`) یا ساعت/نقطهٔ دقیق (`at`) است؟
  - **پیکربندی تمرین بازیابی بعدی (`retrievalPrompt` — ۳جمله‌ای برنامهٔ سفر دقیقاً مطابق سند بالادستی):**
    1. `l4g2-ret-time` (`prepositions-time-scale`): جملهٔ ۱ — زمان سفر با `in / on / at` (مثلاً `We are going to Shiraz in spring on Friday evening.`).
    2. `l4g2-ret-route` (`prepositions-place-route`): جملهٔ ۲ — مسیر و وسیله نقلیه با `from ... to` و `by` (مثلاً `We travel from Tehran to Bukan by bus.`).
    3. `l4g2-ret-zero` (`prepositions-zero-time`): جملهٔ ۳ — جملهٔ سفر با عبارت بدون حرف اضافه مانند `next week / last year` (مثلاً `My family will visit Mashhad next week.`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true }` (حداقل ۵ پاسخ درست در حداقل ۲ قالب + عبور موفق از چرخهٔ حذف حرف اضافه).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/registry.ts` *(سقف ≤ ۶۵ خط؛ نهایی `48` خط)*
  - ایمپورت و ثبت `V1_L4_G2_TOPIC` با کلید `vision-one:l4-g2` (با فشرده‌سازی جدول `TOPICS` برای حفظ هم‌زمان سقف `≤ ۵۰` خط تست‌های پیشین).
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/v1-l4-g2.test.ts` *(سقف ≤ ۱۸۵ خط؛ نهایی `182` خط)* + ویرایش کمینهٔ `v1-r1.test.ts` تا `v1-l4-g1.test.ts` *(به‌روزرسانی مبحث ثبت‌نشده از `l4-g2` به `l4-g3`)*
  - آزمون رجیستری و ایزوله‌بودن `l4-g3`، پوشش عین‌به‌عین هر ۸ تست منبع درس ۴ (خطوط ۸۵–۹۲)، تفکیک مثال‌های منبع از تکمیلی، هر ۵ کد خطا روی تمرین‌های واقعی، تفکیک لغزش املایی (`betwen` ← `spelling-mistake`)، فعال‌سازی بازآموزی ۳شاخه‌ای و جدول سه‌سطری با فرمول‌های خالص LTR، عبور کامل از چرخهٔ ۶مرحله‌ای حذف حرف اضافه، تکمیل ۳قالبی، بازیابی ۳جمله‌ای و کنترل خودکار سقف `≤ ۱۹۰` خط.

**معیار پذیرش قدم ۲:**
- [x] تمام ۲۲ فایل تست واحد در `src/lib/grammar-practice/__tests__/*.test.ts` (`۲۱` فایل) و `grammar-studio-upgrade.test.ts` ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشته باشد (`retrieval-checker.ts ≤ 175`، `module-types.ts ≤ 110`) و `src/data/vision-one/*` دست‌نخورده بماند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۲ (`2026-12-07`):**  
> - **تست‌های واحد:** `۱۱۶ / ۱۱۶` آزمون در تمام `۲۲` فایل تست (`۲۱` فایل در `src/lib/grammar-practice/__tests__/*.test.ts` + `src/lib/grammar-studio-upgrade.test.ts`) ۱۰۰٪ سبز (`fail: 0`)؛ شامل `۵` آزمون جامع جدید در `v1-l4-g2.test.ts` برای رجیستری و ایزوله‌بودن `l4-g3`، پوشش عین‌به‌عین هر ۸ تست درس ۴ (خطوط ۸۵–۹۲)، تفکیک ۴ مثال منبع از ۴ مثال جمله‌ای تکمیلی، هر ۵ کد خطا + تفکیک لغزش املایی `betwen` + پذیرش مرتب‌سازی با و بدون نقطه، جریان کامل جلسه (بازآموزی هرم ۳شاخه‌ای `in→on→at` و جدول سه‌سطری با فرمول‌های خالص LTR، چرخهٔ ۶مرحله‌ای خط ۳۷۶، ۳ قالب و بازیابی ۳جمله‌ای سفر).  
> - **کنترل سقف خطوط خام (`split("\n").length`) و جداسازی لایه‌ها (بدون React/DOM و خلوص ۱۰۰٪ LTR):**  
>   - `src/lib/grammar-practice/topics/v1-l4-g2-special-case.ts`: `۱۱۰` خط *(≤ ۱۵۵)*  
>   - `src/lib/grammar-practice/topics/v1-l4-g2-rules.ts`: `۱۱۶` خط *(≤ ۱۶۵)*  
>   - `src/lib/grammar-practice/topics/v1-l4-g2-items.ts`: `۱۷۳` خط *(≤ ۱۸۵)*  
>   - `src/lib/grammar-practice/topics/v1-l4-g2-extra-items.ts`: `۸۵` خط *(≤ ۱۰۰)*  
>   - `src/lib/grammar-practice/topics/v1-l4-g2.ts`: `۱۴۳` خط *(≤ ۱۵۵)*  
>   - `src/lib/grammar-practice/registry.ts`: `۴۸` خط *(≤ ۵۰ و ≤ ۶۵)*  
>   - `src/lib/grammar-practice/__tests__/v1-l4-g2.test.ts`: `۱۸۲` خط *(≤ ۱۸۵)*  
> - **بیلد و لینت:** `compile_applet` موفق و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار.  
> - **دست‌نخوردگی منابع و UI:** هیچ تغییری در `src/data/vision-one/*` و `src/components/book/grammar/*` داده نشد.

---

### قدم ۳: همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (`Integration Guard`)

**هدف:** بدون نیاز به هیچ تغییر اضافی در لایهٔ UI (چون `RemediationCard`، `SpecialCaseCycle` و `GrammarPracticePanel` تمام نیازهای `l4-g2` را از پیش پشتیبانی می‌کنند)، تضمین استقلال ذخیره‌سازی پیشرفت `vision-one:l4-g2` در `vision_grammar_studio_v2` و افزودن تمام فایل‌های جدید `l4-g2` به دروازهٔ خودکار کنترل سقف خطوط استودیو گرامر.

**فایل‌های ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-studio-upgrade.test.ts` *(سقف ≤ ۱۹۰ خط؛ نهایی `183` خط)*
  - افزودن `retrieval-dispatch.ts`، `retrieval-prepositions.ts` و همهٔ ۵ فایل `v1-l4-g2*.ts` به کنترل خودکار سقف `≤ ۱۹۰` خط.
  - افزودن آزمون استقلال ثبت پیشرفت `vision-one:l4-g2` از `r1` تا `l4-g1` و `completedByBook` (و حفظ آن هنگام حذف `r1` یا تغییر وضعیت «مطالعه شد»).

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد، بیلد (`compile_applet`) و لینت (`lint_applet`) بدون خطا عبور کنند.
- [x] `grammar-studio-upgrade.test.ts` زیر سقف `≤ ۱۹۰` خط باقی بماند و هیچ کامپوننت UI تغییر نکند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۳ (`2026-12-07`):**  
> - **تست‌های واحد:** `۱۱۶ / ۱۱۶` آزمون در تمام `۲۲` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`) ۱۰۰٪ سبز (`fail: 0`).  
> - **کنترل سقف خطوط خام:** `src/lib/grammar-studio-upgrade.test.ts` دقیقاً `۱۸۳` خط *(≤ ۱۹۰)* و تمام ۷ فایل جدید `l4-g2` (`retrieval-dispatch.ts`، `retrieval-prepositions.ts` و ۵ فایل `v1-l4-g2*.ts`) به دروازهٔ خودکار کنترل خطوط اضافه شدند.  
> - **بیلد، لینت و نبود تغییر UI:** `compile_applet` موفق، `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار، و هیچ تغییری در `src/components/book/grammar/*` و `src/data/vision-one/*` اعمال نشد.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری مبحث `vision-one:l4-g2` در مرورگر واقعی (دسکتاپ تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق هر ۵ کد خطا، بازآموزی هرم ۳شاخه‌ای `in → on → at` و جدول سه‌سطری با جعبهٔ ممنوعیت `last / next / every / yesterday / tomorrow`، چرخهٔ ۶مرحله‌ای استثنای خط ۳۷۶، بازیابی ۳جمله‌ای برنامهٔ سفر و حفظ رفتار مستقل `#grammar-l4-g3`، تأیید بیلد/لینت و به‌روزرسانی سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام فایل‌های تست واحد در `src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`.
  - [x] تأیید سقف `≤ ۱۹۰` خط خام (`retrieval-checker.ts ≤ 175`، `module-types.ts ≤ 110`) برای تمام فایل‌های ایجاد/ویرایش‌شده در قدم‌های ۱ تا ۳ و دست‌نخوردگی کامل `src/data/vision-one/*` و `src/components/book/grammar/*`.
  - [x] اجرای هم‌زمان `compile_applet` و `lint_applet`.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=vision-one&view=grammar` ← باز کردن `#grammar-l4-g2` و تأیید حفظ رفتار طبیعی روی مبحث ثبت‌نشدهٔ `#grammar-l4-g3`.
  - [x] عبور کامل از جریان `l4-g2`:
    - بررسی تشخیصی ۲سؤالی آغازین (`last night` و `on / at / in`) ← ورود به تمرین‌ها.
    - آزمون نردبان خطا روی MCQهای منبع درس ۴ (`q1`: `at`، `q2`: `at`، `q3`: `on`، `q4`: `on / in`، `q5`: `by / in`).
    - آزمون جای‌خالی `q6` (شامل تفکیک لغزش املایی روی `betwen` ← اصلاح به `between`) و ۲ خطای پیاپی `at` روی `q7` (`last night`) برای فعال‌سازی **کارت بازآموزی هرم ۳شاخه‌ای `in → on → at` و جدول سه‌سطری** ← حل `ref-1` (`— (بدون حرف اضافه)`) و `ref-2` (`at`) ← حل `q7` (`— (بدون حرف اضافه)`) + ثبت استدلال/اطمینان.
    - تکمیل `q8` (مرتب‌سازی `We traveled from Tehran to Bukan on Friday evening.` + کادر استدلال/اطمینان) و تمرین‌های انتقالی منبع (`tr-1`: `on / in`، `tr-2`: `in / on`).
    - عبور کامل از **چرخهٔ ۶مرحله‌ای استثنای خط ۳۷۶**: خطای عمدی `at` روی `last night` ← گام ۵ ← اصلاح به `— (بدون حرف اضافه)` ← تثبیت `in / on`، `— / at` و `by / on`.
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` همراه با یادآوری نبود تسلط دائمی.
    - تست تمرین بازیابی ۳جمله‌ای سفر (`We are going to Shiraz in spring on Friday evening.` · `We travel from Tehran to Bukan by bus.` · `My family will visit Mashhad next week.`) و مشاهدهٔ بازخورد ساختاری آفلاین بدون خطا.
    - ریلود کامل صفحه در تم تیره و تأیید ماندگاری `practiceProgressByBook["vision-one"]["l4-g2"].passed === true` در `vision_grammar_studio_v2`، نمایش `تمرین گذرانده شد` در هدر `#grammar-l4-g2` کاملاً مستقل از «مطالعه شد» و مباحث `r1` تا `l4-g1`.
  - [x] بررسی بصری اسکرین‌شات‌های دسکتاپ (روشن و تیره) و موبایل `390×844`: خوانایی فارسی RTL و انگلیسی خالص LTR (بدون تداخل bidi)، سرریز افقی `0px` و `0` خطای JS/React در کنسول مرورگر.
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `l4-g2` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی نهایی و راستی‌آزمایی زندهٔ قدم ۴ (`2026-12-07`):**  
> - **تست‌های خودکار، بیلد و لینت:** `۱۱۶ / ۱۱۶` آزمون واحد در `۲۲` فایل تست ۱۰۰٪ سبز (`fail: 0`)، `compile_applet` موفق و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار.  
> - **ممیزی زندهٔ Chromium (`1280×800` روشن/تیره + `390×844` موبایل):**  
>   - ایزوله‌بودن کامل مبحث ثبت‌نشدهٔ `#grammar-l4-g3` (بدون رندر پنل تمرین) تأیید شد.  
>   - جریان کامل `#grammar-l4-g2` در مرورگر واقعی طی شد: تشخیصی ۲سؤالی ← حل `q1..q5` ← تشخیص لغزش املایی `betwen` و پذیرش `between` در `q6` ← ۲ خطای `at` روی `q7` و نمایش بصری **کارت بازآموزی هرم ۳شاخه‌ای `in → on → at` و جدول ۳سطری با فرمول‌های خالص LTR** ← حل `ref-1`/`ref-2`/`q7`+استدلال ← مرتب‌سازی `q8`+استدلال ← عبور کامل از چرخهٔ ۶مرحله‌ای استثنای خط ۳۷۶ (خطای عمدی `at` ← گام ۵ ← اصلاح به `— (بدون حرف اضافه)` ← تثبیت `in / on`، `— / at` و `by / on`) ← بنر `تمرین این مبحث با موفقیت گذرانده شد` همراه با یادآوری نبود تسلط دائمی (`پاسخ‌های درست: ۹ تمرین · تنوع قالب‌ها: ۳ قالب · چرخهٔ مورد ویژه گذرانده شد`).  
>   - تمرین بازیابی ۳جمله‌ای سفر با هر ۳ جملهٔ هدف (`We are going to Shiraz in spring on Friday evening.` · `We travel from Tehran to Bukan by bus.` · `My family will visit Mashhad next week.`) هر ۳ چک ساختاری سبز را بدون خطا نمایش داد.  
>   - پس از تغییر به تم تیره و ریلود کامل صفحه، نشان `تمرین گذرانده شد` در هدر `#grammar-l4-g2` (به‌صورت مستقل از «مطالعه شد») در دسکتاپ تیره و موبایل `390×844` پایدار ماند؛ خوانایی RTL/LTR، کنتراست، سرریز افقی `0px` و `۰` خطای کنسول/JS تأیید شد.  
> - **به‌روزرسانی سند جامع:** ردیف `l4-g2` در `نقشه راه ها/گرامر/grammar-teaching-system-master-plan.md` تیک خورد و به وضعیت `تمرین و بازخورد اضافه شد` ارتقا یافت.
