# نقشهٔ راه جامع آموزش، تمرین و خطایابی قاعده‌محور گرامر پایه دهم (`vision-one` — Vision 1)

> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۵ (`2026-12-05`)  
> **سند بالادستی:** [`نقشه راه ها/گرامر/grammar-teaching-system-master-plan.md`](../grammar-teaching-system-master-plan.md)  
> **کتاب و منبع اصلی:** جزوه جامع زبان انگلیسی پایه دهم (`Vision One` — تألیف و گردآوری جمال احمدی و همکاران، ویرایش سوم)  
> **فایل‌های منبع بررسی‌شده (بدون تغییر):**
> - `src/data/vision-one/grammar.ts` (۱۱ مبحث گرامری، ۴۴۱ خط)
> - `src/data/vision-one/questions-grammar-lessons.ts` (۸۰ تست پایان درس ۱ تا ۴ — بدون توضیح فارسی)
> - `src/data/vision-one/questions-grammar-comprehensive.ts` (۱۰۰ تست جامع کنکوری با `lesson: 0` — بدون توضیح فارسی)
> - `src/data/vision-one/book-meta.ts` و `src/data/vision-one/irregular-verbs.ts` (۸۹ فعل بی‌قاعده)
> **قیدهای فنی و آموزشی:** ۱۰۰٪ آفلاین و قاعده‌محور · بدون API هوش مصنوعی یا مدل زبانی · دست‌نخورده ماندن جزوهٔ اصلی · تفکیک شفاف «مثال منبع» از «مثال تکمیلی» · سقف `≤ ۱۹۰` خط خام برای هر فایل کد/داده در فاز پیاده‌سازی.

---

## بخش ۰: یافته‌های کلیدی ممیزی منابع پایه دهم و قواعد مشترک

### ۰.۱ ناهماهنگی‌ها و شکاف‌های کشف‌شده در منابع پایه دهم (نیازمند رعایت در پیاده‌سازی)
1. **جابه‌جایی موضوع «ترتیب صفات (جمرساک)» بین درس ۱ و درس ۲:**
   - در `vision-one/grammar.ts` بلوک فرمول و مثال «جمرساک» زیر مبحث `l1-g2` (درس ۱) آمده، اما در `book-meta.ts` (فصل ۲) و `questions-grammar-lessons.ts` (تست‌های خطوط ۴۰ تا ۴۶) ۶ تست جمرساک در **درس ۲** قرار دارند.
   - *راه‌حل در این نقشهٔ راه:* آموزش و تمرین جمرساک در `l1-g2` کامل پوشش داده می‌شود و در `l2-g1` نیز به‌عنوان پیش‌نیاز و یک تمرین ترکیبی (مثل تست خط ۴۶ منبع: `nice German / more`) پیوند داده می‌شود تا هر دو درس بدون نشت و ابهام پوشش کامل داشته باشند.
2. **نشت تست‌های `lesson: 0` جامع به مباحث مرور (`r1` و `r2`):**
   - هر ۱۰۰ تست فایل `questions-grammar-comprehensive.ts` با `lesson: 0` ثبت شده‌اند اما مباحث درس ۱ تا ۴ پایه دهم (افعال ناقص، آینده ساده، گذشته استمراری و…) را می‌سنجند و هیچ‌کدام `explanation` ندارند.
   - *راه‌حل:* در سیستم جدید، `r1` و `r2` تمرین‌های اختصاصی و داده‌محور خود را خواهند داشت و دیگر تست‌های درس ۱ تا ۴ به اشتباه در پایان مرور پایه ۷ تا ۹ نمایش داده نمی‌شوند.
3. **کمبود بلوک مثال مستقیم در ۲ مبحث منبع و تایپوی یک تست منبع:**
   - `l3-g2` (ضمایر انعکاسی) و `l4-g2` (حروف اضافه) فاقد بلوک `examples` مستقل در `grammar.ts` هستند (مثال‌ها فقط داخل جدول یا `note` آمده‌اند) و `l1-g2` و `l4-g3` هر کدام فقط ۱ مثال در بلوک `examples` دارند. تمامی مثال‌های اضافه‌شده در تمرین‌ها با برچسب روشن **`تکمیلی`** از مثال‌های **`منبع جزوه`** جدا می‌شوند.
   - در خط ۳۰ فایل `questions-grammar-lessons.ts` تایپوی `"I expected is to be"` (به‌جای `it to be`) وجود دارد؛ ضمن حفظ دست‌نخوردگی فایل منبع، در تمرین‌های ساختاریافتهٔ ما شکل صحیح به‌کار می‌رود و این مورد برای بازبینی بعدی ثبت می‌شود.
4. **پشتیبانی از `irregular-verbs.ts` (۸۹ فعل):** موتور بررسی پاسخ در `r2` و `l3-g1` از جدول افعال بی‌قاعده برای تشخیص خطای «کاربرد شکل اشتباه گذشته (`eated/goed`)» استفاده می‌کند.

### ۰.۲ قرارداد مشترک بررسی پاسخ، مدیریت ابهام، لحن و پیشرفت (حاکم بر هر ۱۱ مبحث)
- **نرمال‌سازی ورودی:** حذف فاصله‌های ابتدا/انتها و فاصله‌های تکراری، یکسان‌سازی حروف کوچک/بزرگ، یکسان‌سازی آپاستروف (`’` ← `'`)، چشم‌پوشی از نقطه/علامت سؤال انتهایی در جای‌خالی.
- **پذیرش پاسخ‌های معادل (`acceptedAnswers`):** پذیرش شکل‌های کامل و مخفف (`isn't / is not`, `won't / will not`, `he'll / he will`, `can't / cannot / can not`) و ساختارهای معادل معتبر همان مبحث.
- **تفکیک خطای املایی (`spelling-mistake`):** در تمرین‌های متنی/جای‌خالی، ابتدا خطاهای دستوریِ تعریف‌شده بررسی می‌شوند؛ اگر ورودی در هیچ خطای دستوری نبود اما فاصلهٔ ویرایشی (`Levenshtein ≤ 1` برای واژه‌های تا ۵ حرف و `≤ 2` برای بلندتر) با یکی از `acceptedAnswers` داشت، بازخورد صرفاً املایی داده می‌شود و برچسب خطای گرامری نمی‌خورد.
- **مسیر ایمن پاسخ مبهم (`ambiguous-fallback`):** هر پاسخی که نه درست باشد، نه املایی و نه مطابق قواعد خطای تعریف‌شدهٔ همان مبحث، هرگز برچسب خطای جعلی نمی‌گیرد؛ پیام روشن و تشویق‌کننده از دانش‌آموز می‌خواهد بخش مشخص‌شدهٔ جمله (فاعل/فعل/قید) را بازبینی کند و دوباره تلاش کند.
- **بازخورد و دسترس‌پذیری:** پیام‌ها فارسی با لحن محترمانه و تشویق‌کننده، جمله‌های انگلیسی با `dir="ltr"`، نمایش وضعیت‌ها با ترکیب آیکون + متن + رنگ (نه فقط رنگ).
- **قاعدهٔ بازگشت تقویتی:** ۲ خطای پیاپی یا تکراری در یک `errorCode` ← نمایش کارت مرور سریع قاعده + مثال مقایسه‌ای قبل از تمرین بعدی.
- **معیار پایان تمرین هر مبحث (قابل‌تنظیم):** پاسخ درست به حداقل ۴ تمرین در حداقل ۲ قالب متفاوت (مثلاً چندگزینه‌ای + جای‌خالی یا مرتب‌سازی) + عبور موفق از چرخهٔ ۶مرحله‌ای استثناها (در صورت وجود) ← ثبت وضعیت **`تمرین این مبحث با موفقیت گذرانده شد`** در `vision_grammar_studio_v2` (مجزا از «مطالعه شد» و بدون ادعای تسلط دائمی).

---

## بخش ۱: نقشهٔ راه اختصاصی هر ۱۱ مبحث پایه دهم

---

### ۱) مبحث `r1`: زمان حال ساده و حال استمراری — مرور پایه ۷ تا ۹ (`Present Simple & Present Continuous`)

- **پایه / درس / منبع:** پایه دهم (`vision-one`) · بخش اول (مرور، `lesson: 0`) · `src/data/vision-one/grammar.ts` خطوط `7–45` · وضعیت منبع: **محتوا دارد** (۳ مثال در جزوه؛ فاقد تست اختصاصی جداشده از ۱۰۰ تست جامع)
- **هدف یادگیری:** تشخیص دقیق تفاوت کاربرد «عادت/تکرار/حقیقت» (حال ساده) با «عمل در حال انجام هم‌اکنون» (حال استمراری)، صرف صحیح سوم شخص مفرد، و ساخت جملات منفی و سؤالی بدون خطای مضاعف.
- **پیش‌نیازها و بررسی کوتاه آغازین:**
  - پیش‌نیاز: فعل `to be` (`am/is/are`)، ضمایر فاعلی، آشنایی پایه با حال ساده و استمراری (پایه ۷ تا ۹).
  - *بررسی آغازین (۲ پرسش سریع):* (۱) انتخاب فعل `to be` مناسب برای `They ___` و `She ___`؛ (۲) تشخیص اینکه `every day` نشانهٔ عادت است یا لحظهٔ اکنون.
- **توضیح سادهٔ قاعده (مبتنی بر جزوه):**
  - حال ساده: `فاعل + V1 (برای he/she/it: +s/es)`؛ نشانه‌ها: `every/each`, `on Fridays`, `always/usually/often/sometimes/hardly/never`؛ منفی/سؤالی با `do/does` + **شکل سادهٔ فعل**.
  - حال استمراری: `فاعل + am/is/are + V-ing`؛ نشانه‌ها: `now`, `right now`, `at the moment`, `at the present`؛ منفی/سؤالی با خود `am/is/are`.
- **مثال‌های منبع در برابر تکمیلی:**
  - *منبع جزوه:* `He plays football in the park each day.` / `They are eating dinner right now.` / `Does she usually eat pizza for lunch?`
  - *تکمیلی (برای مقایسه و تمرین):* `She doesn't drink coffee in the morning.` / `Look! The bus is coming now.` / `He is always late for class.`
- **چرخهٔ ۶مرحله‌ای موارد ویژهٔ منبع‌دار:**
  - *مورد ویژه الف — جایگاه قید تکرار با `to be` در برابر فعل اصلی (منبع: note خط ۲۳):*
    1. قاعدهٔ عمومی: قید تکرار (`always/usually/often/...`) **قبل از فعل اصلی** می‌آید (`She usually eats...`).
    2. شرط ویژه: وقتی فعل جمله کمکی یا `to be` (`am/is/are`) باشد، قید تکرار **بعد از فعل کمکی** قرار می‌گیرد.
    3. مقایسه: `He usually walks to school.` (فعل اصلی) ↔ `He is usually tired after school.` (`to be`).
    4. تمرین تشخیص (مرتب‌سازی): چیدن `is / always / on time / Sara`.
    5. راهنمایی خطا: اگر دانش‌آموز `always is` نوشت ← اشاره به فعل `is` و شرط «بعد از افعال کمکی».
    6. تمرین تثبیت با بافت تازه: مرتب‌سازی `They / never / are / absent`.
- **دسته‌های خطای اختصاصی (`Error Taxonomy`) و راهنمای ۳مرحله‌ای:**
  1. `r1-tense-confusion` (انتخاب استمراری به‌جای حال ساده یا برعکس):
     - راهنمای ۱: به قید زمان یا تکرار جمله توجه کن؛ آیا کار همیشگی است یا دقیقاً همین الان؟
     - راهنمای ۲: عبارت نشانهٔ جمله (مثل `each day` یا `right now`) را بررسی کن و زمان متناسب با آن را انتخاب کن.
     - راهنمای نهایی: نمایش پاسخ درست + دلیل (مثلاً `right now` ← حال استمراری `am/is/are + V-ing`).
  2. `r1-missing-third-person-s` (حذف `s/es` برای `he/she/it` در حال سادهٔ مثبت):
     - راهنمای ۱: فاعل جمله سوم شخص مفرد است؛ فعل حال ساده چه تغییری می‌کند؟
     - راهنمای ۲: به فاعل (`he/she/it` یا اسم مفرد) و پایان فعل دقت کن؛ آیا `-s` یا `-es` لازم دارد؟
     - راهنمای نهایی: نمایش فعل با `-s/-es` و توضیح قاعدهٔ سوم شخص مفرد.
  3. `r1-double-inflection-with-does` (نگه‌داشتن `-s` فعل بعد از `does / doesn't`, مثل `Does she eats?`):
     - راهنمای ۱: وقتی `does` یا `doesn't` در جمله می‌آید، فعل اصلی باید به چه شکلی باشد؟
     - راهنمای ۲: علامت سوم شخص را خودِ `does` گرفته است؛ `-s` اضافی را از انتهای فعل اصلی بردار.
     - راهنمای نهایی: نمایش شکل سادهٔ فعل بعد از `does/doesn't`.
  4. `r1-missing-be-in-continuous` (حذف `am/is/are` در حال استمراری، مثل `They eating now`):
     - راهنمای ۱: برای ساخت حال استمراری، صرفاً `V-ing` کافی نیست؛ چه فعل کمکی‌ای پیش از آن لازم است؟
     - راهنمای ۲: مطابق فاعل جمله، یکی از `am / is / are` را قبل از فعل `ing`-دار قرار بده.
     - راهنمای نهایی: نمایش ساختار کامل `am/is/are + V-ing`.
  5. `r1-wrong-be-agreement` (عدم تطابق `am/is/are` با فاعل) و `r1-freq-adverb-order` (جایگاه غلط قید تکرار).
- **تمرین‌های درجه‌بندی‌شده (قابل‌سنجش با اطمینان بالا):**
  - *ساده (چندگزینه‌ای):* انتخاب بین حال ساده و استمراری با قید آشکار (`every day` / `right now`).
  - *متوسط (جای‌خالی متنی با `acceptedAnswers`):* تکمیل فعل منفی/سؤالی (`doesn't play / does not play`, `are watching`).
  - *دشوار (مرتب‌سازی واژه‌ها + مقایسه):* چیدن جملهٔ سؤالی با `Does ... usually ...?` و جایگاه قید تکرار با `to be`.
- **معیار پایان و فایل داده:** حداقل ۴ پاسخ درست از ۲ قالب + عبور از چرخهٔ جایگاه قید تکرار · فایل پیاده‌سازی: `src/lib/grammar-practice/topics/v1-r1.ts`.

---

### ۲) مبحث `r2`: زمان گذشته ساده — مرور پایه ۷ تا ۹ (`Simple Past Tense`)

- **پایه / درس / منبع:** پایه دهم (`vision-one`) · بخش اول (مرور، `lesson: 0`) · `src/data/vision-one/grammar.ts` خطوط `46–74` + `irregular-verbs.ts` · وضعیت منبع: **محتوا دارد** (۳ مثال در جزوه)
- **هدف یادگیری:** ساخت جملات مثبت، منفی و سؤالی در زمان گذشته ساده با افعال باقاعده و بی‌قاعده، و تمایز کامل ساختار `did/didn't + V1` از استقلال `was/were`.
- **پیش‌نیازها و بررسی کوتاه آغازین:**
  - پیش‌نیاز: حال ساده (`r1`) و آشنایی با شکل دوم چند فعل پرکاربرد (`went`, `ate`, `drank`).
  - *بررسی آغازین (۲ پرسش سریع):* (۱) تشخیص قید زمان گذشته (`yesterday`, `last night`, `ago`)؛ (۲) انتخاب شکل گذشتهٔ `eat` (`ate`).
- **توضیح سادهٔ قاعده (مبتنی بر جزوه):**
  - مثبت: `فاعل + V2` (باقاعده `+ed`، بی‌قاعده شکل دوم)؛ نشانه‌ها: `yesterday`, `last ...`, `... ago`.
  - منفی و سؤالی با فعل اصلی: `didn't / Did + فاعل + V1 (شکل ساده)`.
  - منفی و سؤالی با `was/were`: از خود `was/were` استفاده می‌شود (بدون `did`).
- **مثال‌های منبع در برابر تکمیلی:**
  - *منبع جزوه:* `I played football in the park yesterday.` / `We ate a good dinner at this restaurant last night.` / `Did she drink some milk last night?`
  - *تکمیلی:* `He didn't go to school two days ago.` / `Were they at home yesterday?` / `She wasn't tired last night.`
- **چرخهٔ ۶مرحله‌ای استثنای منبع‌دار:**
  - *استثنای `was/were` در برابر `did` (منبع: note خط ۶۲):*
    1. قاعدهٔ عمومی: برای منفی و سؤالی کردن گذشتهٔ ساده از `did/didn't` استفاده می‌کنیم.
    2. شرط ویژه: اگر فعل جمله `was` یا `were` باشد (و فعل اصلی دیگری نباشد)، هرگز `did` نمی‌آوریم و از خود `was/were` استفاده می‌کنیم.
    3. مقایسه: `Did she drink milk?` ↔ `Was she at home?` / `They didn't play.` ↔ `They weren't ready.`
    4. تمرین تشخیص (جای‌خالی): `________ you tired last night?` (پاسخ: `Were`).
    5. راهنمایی خطا: اگر دانش‌آموز `Did` یا `Was` نوشت ← راهنمای ۱: فعل جمله صفت `tired` دارد نه فعل کنشی؛ راهنمای ۲: برای `you` و صفت، شکل گذشتهٔ `to be` را بررسی کن.
    6. تمرین تثبیت با بافت تازه: منفی کردن `The movie ________ interesting yesterday.` (`wasn't / was not`).
- **دسته‌های خطای اختصاصی و راهنمای ۳مرحله‌ای:**
  1. `r2-past-after-did` (آوردن شکل دوم فعل بعد از `did/didn't`, مثل `Did she drank?` / `didn't went`):
     - راهنمای ۱: وقتی `did` یا `didn't` در جمله حضور دارد، فعل اصلی باید چه شکلی بگیرد؟
     - راهنمای ۲: نشانهٔ زمان گذشته را خودِ `did` منتقل کرده؛ فعل اصلی را به شکل ساده (`V1`) برگردان.
     - راهنمای نهایی: نمایش `Did + S + V1` / `didn't + V1`.
  2. `r2-regularized-irregular` (باقاعده کردن فعل بی‌قاعده مثل `eated`, `goed`, `drinked`, `buyed`):
     - راهنمای ۱: این فعل جزو افعال بی‌قاعده است و با افزودن `-ed` ساخته نمی‌شود.
     - راهنمای ۲: شکل دوم (`Past`) این فعل را در جدول افعال بی‌قاعده مرور کن و دوباره بنویس.
     - راهنمای نهایی: نمایش شکل دوم صحیح + پیوند کوتاه به آزمایشگاه افعال بی‌قاعده.
  3. `r2-did-with-be` (استفاده از `did/didn't` همراه با `was/were` یا قبل از صفت/قید مکان).
  4. `r2-was-were-agreement` (اشتباه تطابق `was` با `you/we/they` یا `were` با `he/she/it`).
  5. `r2-present-instead-of-past` (استفاده از حال ساده با وجود `yesterday/last/ago`).
- **تمرین‌های درجه‌بندی‌شده:**
  - *ساده (چندگزینه‌ای):* انتخاب فعل گذشته با قید `last night / two days ago`.
  - *متوسط (جای‌خالی متنی با `acceptedAnswers`):* تبدیل جمله به منفی/سؤالی (`didn't go / did not go`, `Did ... drink`).
  - *دشوار (مرتب‌سازی + چرخهٔ `was/were`):* ساخت سؤال با `Did` در برابر `Were` و یک فعل بی‌قاعدهٔ پرخطا.
- **معیار پایان و فایل داده:** حداقل ۴ پاسخ درست از ۲ قالب + عبور از چرخهٔ `was/were` · فایل: `src/lib/grammar-practice/topics/v1-r2.ts`.

---

### ۳) مبحث `l1-g1`: زمان آینده ساده (`Simple Future Tense — will / be going to`)

- **پایه / درس / منبع:** پایه دهم (`vision-one`) · درس ۱ (`Saving Nature`) · `src/data/vision-one/grammar.ts` خطوط `77–120` + **۱۶ تست واقعی در `questions-grammar-lessons.ts`** (خطوط `7–26` بجز ۴ تست `l1-g2`) · وضعیت منبع: **محتوا دارد** (بسیار غنی)
- **هدف یادگیری:** ساخت دقیق `will + V1` و `am/is/are + going to + V1`، تفکیک تصمیم لحظه‌ای/قول/حدس شخصی از قصد قبلی/شواهد عینی، و شناخت کاربرد حال ساده برای جدول زمانی قطعی.
- **پیش‌نیازها و بررسی کوتاه آغازین:**
  - پیش‌نیاز: فعل `to be` (`r1`) و مفهوم زمان حال ساده.
  - *بررسی آغازین (۲ پرسش):* (۱) تشخیص قید آینده (`tomorrow`, `next month`)؛ (۲) انتخاب `am/is/are` مناسب برای `My parents ___`.
- **توضیح سادهٔ قاعده (مبتنی بر جزوه):**
  - `will + V1`: تصمیم لحظه‌ای (`I forgot`, `Really?`), قول/تهدید، پیشنهاد/درخواست، پیش‌بینی با حدس شخصی (`I think`, `Maybe`, `I guess`, `I'm not sure`), شرط نوع ۱.
  - `am/is/are + going to + V1`: قصد و برنامهٔ از پیش تعیین‌شده (`have decided`, `I know`, آماده‌سازی قبلی مثل خرید رنگ یا مواد غذایی) و پیش‌بینی بر پایهٔ شواهد آشکار (`dark clouds`).
- **مثال‌های منبع در برابر تکمیلی:**
  - *منبع جزوه:* `He'll visit his grandparents tomorrow.` / `My parents are going to buy a big house in Yazd next month.` / `There are a lot of dark clouds in the sky! It is going to rain.` / `A: Did you mail that letter? B: Sorry, I completely forgot. I will do it soon.` / `My flight leaves at 9:30 tomorrow.`
  - *تکمیلی:* `I think our team will win the match.` / `Look at the icy road! That car is going to slip.`
- **چرخهٔ ۶مرحله‌ای استثناهای منبع‌دار (۲ استثنای صریح در جزوه):**
  - *استثنای ۱ — حال ساده برای برنامه‌های زمان‌بندی‌شده (Timetable — منبع: note خط ۱۱۶ و تست‌های کنکوری خطوط ۲۵–۲۶):*
    1. قاعدهٔ عمومی: برای بیان زمان آینده با `tomorrow / tonight` از `will` یا `be going to` استفاده می‌کنیم.
    2. شرط استثنا: برای رویدادهای تابع جدول زمانی رسمی و قطعی (ساعت پرواز، حرکت قطار، شروع فیلم سینما یا کلاس)، حتی با قید زمان آینده، از **حال ساده** استفاده می‌شود.
    3. مقایسه: `I will travel tomorrow.` (تصمیم/خبر عادی) ↔ `My flight leaves at 9:30 tomorrow.` (جدول زمانی پرواز).
    4. تمرین تشخیص (جای‌خالی/چندگزینه‌ای): `The train ________ at 7:00 tomorrow morning.` (`leaves`).
    5. راهنمایی خطا: اگر دانش‌آموز `will leave` یا `is going to leave` زد ← اشاره به «برنامهٔ زمان‌بندی‌شدهٔ قطار (ساعت دقیق)».
    6. تمرین تثبیت با بافت تازه: `What time ________ the movie ________ tonight?` (`does / begin` یا `begins` در جملهٔ خبری).
  - *استثنای ۲ — کلیدواژه‌های `I know` در برابر `I forgot / Maybe` (منبع: note خط ۱۰۱ و تست‌های خطوط ۱۷ و ۲۳):*
    - یادآوری تفاوت قصد قبلی (`Yes, I know → be going to`) با تصمیم لحظه‌ای (`I completely forgot / Really? → will`) + مقایسه + تمرین تشخیص + تثبیت.
- **دسته‌های خطای اختصاصی و راهنمای ۳مرحله‌ای:**
  1. `l1g1-will-vs-going-to-confusion` (خلط تصمیم لحظه‌ای/حدس با برنامه/شواهد):
     - راهنمای ۱: به بافت جمله نگاه کن؛ آیا گوینده از قبل برنامه‌ریزی کرده/شاهد عینی دارد یا همین لحظه تصمیم گرفته؟
     - راهنمای ۲: به نشانهٔ کلیدی جمله (مثل `I forgot / Maybe` برای `will` یا `have decided / dark clouds / bought paint` برای `be going to`) دقت کن.
     - راهنمای نهایی: نمایش ساختار درست + دلیل بافتی.
  2. `l1g1-inflected-verb-after-will` (صرف فعل بعد از `will`: مثل `will protects`, `will buying`, `will to live`):
     - راهنمای ۱: بعد از `will` فعل اصلی به چه شکلی می‌آید؟
     - راهنمای ۲: پسوند `-s/-ing/-ed` یا `to` را از فعل بعد از `will` حذف کن و شکل ساده را بنویس.
     - راهنمای نهایی: نمایش `will + V1`.
  3. `l1g1-missing-be-in-going-to` (نوشتن `be going to` به‌جای صرف `am/is/are going to`, مثل خط ۱۰ و ۲۴ تست منبع: `He be going to buy`):
     - راهنمای ۱: در فرمول `be going to` کلمهٔ `be` باید متناسب با فاعل صرف شود.
     - راهنمای ۲: برای فاعل جمله، کدام شکل (`am / is / are`) درست است؟
     - راهنمای نهایی: نمایش `am/is/are + going to + V1`.
  4. `l1g1-missing-to-after-going` (حذف `to` در `going to`, مثل `are going read` در تست خط ۸).
  5. `l1g1-timetable-missed` (استفاده از `will` برای ساعت رسمی پرواز/قطار/فیلم).
- **تمرین‌های درجه‌بندی‌شده:**
  - *ساده (چندگزینه‌ای):* تکمیل ساختار دستوری (`will live`, `are going to read`, `is going to buy`).
  - *متوسط (جای‌خالی متنی با `acceptedAnswers`):* انتخاب معنایی بین `will` و `be going to` با پذیرش شکل مخفف (`'ll send / will send`, `'m going to wash / am going to wash`).
  - *دشوار (مرتب‌سازی + چرخهٔ استثنا):* چیدن جملهٔ سؤالی/منفی با `be going to` و تمرین‌های جدول زمانی رسمی.
- **معیار پایان و فایل داده:** حداقل ۵ پاسخ درست از ۲ قالب + عبور از هر دو چرخهٔ استثنا · فایل: `src/lib/grammar-practice/topics/v1-l1-g1.ts`.

---

### ۴) مبحث `l1-g2`: انواع اسم، جمع بستن، معرف‌ها و ترتیب صفات — جمرساک (`Nouns, Plurals & Determiners`)

- **پایه / درس / منبع:** پایه دهم (`vision-one`) · درس ۱ (`Saving Nature`) · `src/data/vision-one/grammar.ts` خطوط `122–170` + ۴ تست در `questions-grammar-lessons.ts` درس ۱ (خطوط `9, 11, 13, 19`) + ۶ تست ترتیب صفات «جمرساک» در درس ۲ (خطوط `40–46`) · وضعیت منبع: **محتوا دارد** (در بلوک `examples` فقط ۱ مثال دارد ← نیاز به مثال‌های تکمیلی برچسب‌دار)
- **هدف یادگیری:** جمع بستن صحیح اسامی (باقاعده، استثناها و بی‌قاعده)، انتخاب دقیق `a / an / the / -` بر پایهٔ تلفظ و معرفه‌بودن، و چیدمان صحیح چند صفت قبل از اسم با رمز «جمرساک».
- **پیش‌نیازها و بررسی کوتاه آغازین:**
  - پیش‌نیاز: حروف صدادار، اسم مفرد و جمع، صفت قبل از اسم (`g7-4-1`, `g9-1-3`).
  - *بررسی آغازین (۲ پرسش):* (۱) تشخیص اینکه `child` جمع بی‌قاعده دارد؛ (۲) تشخیص جایگاه صفت نسبت به اسم در انگلیسی.
- **توضیح سادهٔ قاعده (مبتنی بر جزوه):**
  - جمع بستن: `s/ss/sh/ch/x/z → +es` · `f/fe → ves` (استثنا: `roofs`, `beliefs`) · صامت+`y → ies` · مصوت+`y → s` · صامت+`o → es` (استثنا: `pianos`) · بی‌قاعده (`men, children, mice`) · یکسان (`sheep, series, species`).
  - معرف‌ها: `a/an` برای مفرد قابل‌شمارش نکره بر اساس **تلفظ اولین صدا**؛ `the` برای معرفه (بار دوم ذکر اسم، منحصربه‌فرد، `the USA` در برابر کشور مفرد بدون حرف تعریف `Mexico`).
  - رمز «جمرساک» از سمت اسم به چپ (یعنی از چپ به راست در انگلیسی): **معرف ← کیفیت ← اندازه ← سن ← رنگ ← ملیت ← جنس ← اسم**.
- **مثال‌های منبع در برابر تکمیلی:**
  - *منبع جزوه:* `I bought a nice big new blue Italian cotton shirt.` + جدول `buses, boxes, wives, knives, roofs, beliefs, cities, days, tomatoes, pianos, men, children, mice, sheep, series, species` + `an hour, an umbrella, a unit, a one-penny coin`.
  - *تکمیلی:* `He saw a cat in the yard. The cat was white.` / `She has a small old wooden box.` / `There are five sheep on the farm.`
- **چرخهٔ ۶مرحله‌ای استثناهای منبع‌دار (۳ استثنا):**
  - *استثنای ۱ — `a / an` بر اساس صدای اول نه حرف نوشتاری (`an hour`, `a unit`, `a one-penny coin`):* یادآوری قاعدهٔ حروف صدادار ← شرط تلفظ ← مقایسه (`an umbrella` / `a unit` و `a house` / `an hour`) ← تمرین تشخیص ← راهنمای تلفظ ← تثبیت.
  - *استثنای ۲ — جمع‌های استثنای `f/o` و یکسان (`roofs`, `beliefs`, `pianos`, `sheep`, `species`):* یادآوری قاعدهٔ `ves/es/s` ← موارد استثنای جدول جزوه ← مقایسه (`knives` ↔ `roofs`, `tomatoes` ↔ `pianos`, `dogs` ↔ `sheep`) ← تمرین تشخیص ← راهنما ← تثبیت.
  - *استثنای ۳ — نکره در بار اول (`a/an`) و معرفه در بار دوم (`the`) (منبع: note خط ۱۵۲ و تست خط ۹):* مقایسه + تمرین دوجای‌خالی (`a boy ... The boy`) + تثبیت.
- **دسته‌های خطای اختصاصی و راهنمای ۳مرحله‌ای:**
  1. `l1g2-plural-f-o-y-rule` (نوشتن `wifes`, `rooves`, `citys`, `boies`, `pianoes`, `sheeps`, `childs`).
  2. `l1g2-a-an-by-letter-not-sound` (`a hour`, `an unit`, `an university`, `an one-penny coin`).
  3. `l1g2-article-first-vs-second-mention` (اشتباه در بار اول/دوم اسم یا آوردن `the` قبل از القاب مثل `the Mr. Del Piero` در تست خط ۱۱).
  4. `l1g2-determiner-number-mismatch` (`This shops` / `These shop`).
  5. `l1g2-adjective-order-jamersak` (جابه‌جایی ترتیب «کیفیت ← اندازه ← سن ← رنگ ← ملیت ← جنس» یا آوردن صفت بعد از اسم).
- **تمرین‌های درجه‌بندی‌شده:**
  - *ساده (چندگزینه‌ای):* انتخاب `a/an/the` و جمع صحیح اسم.
  - *متوسط (جای‌خالی متنی):* نوشتن شکل جمع (`children`, `knives`, `roofs`, `cities`, `sheep`) و انتخاب `a/an` برای `hour/unit`.
  - *دشوار (مرتب‌سازی واژه‌ها):* چیدن ۳ تا ۴ صفت قبل از اسم مطابق «جمرساک» (مانند `a nice small black metal box` و `a beautiful old wooden house`).
- **معیار پایان و فایل داده:** حداقل ۵ پاسخ درست از ۳ قالب + عبور از چرخهٔ استثناها · فایل: `src/lib/grammar-practice/topics/v1-l1-g2.ts`.

---

### ۵) مبحث `l2-g1`: انواع صفت و کاربردهای آن (`Adjectives — Comparative, Superlative & Equality`)

- **پایه / درس / منبع:** پایه دهم (`vision-one`) · درس ۲ (`Wonders of Creation`) · `src/data/vision-one/grammar.ts` خطوط `173–216` + ۱۴ تست صفت در `questions-grammar-lessons.ts` درس ۲ (خطوط `29–39` و `46–48`) · وضعیت منبع: **محتوا دارد** (بسیار کامل؛ دارای پیوند با جمرساک در تست خط ۴۶)
- **هدف یادگیری:** ساخت دقیق صفت برابری (`as...as`), برتری (`-er / more ... than`) و برترین (`the -est / the most ...`), رعایت قواعد املایی، صرف صفات بی‌قاعده، و کاربرد تشدیدکننده‌های صحیح قبل از صفت برتری.
- **پیش‌نیازها و بررسی کوتاه آغازین:**
  - پیش‌نیاز: شناخت صفت و جایگاه آن (`l1-g2`) و تشخیص تقریبی تک‌بخشی در برابر چندبخشی.
  - *بررسی آغازین (۲ پرسش):* (۱) تشخیص وجود نشانهٔ `than` (برتری) یا `in the city / of all` (برترین)؛ (۲) انتخاب شکل برتری صفت تک‌بخشی `tall`.
- **توضیح سادهٔ قاعده (مبتنی بر جزوه):**
  - برابری: `as + صفت ساده + as` (مثبت) / `not so/as + صفت ساده + as` (منفی)؛ دو برابر: `twice as ... as`.
  - برتری: تک‌بخشی `+er + than` · دوبخشی با `y` (`y→ier + than`) · چندبخشی `more + صفت + than`.
  - برترین: `the + -est` / `the most + صفت`.
  - بی‌قاعده‌ها: `good → better / the best` · `bad → worse / the worst` · `far → farther / the farthest` · `little → less / the least` · `many/much → more / the most`.
  - املایی: صامت+مصوت+صامت (`big→bigger`, `hot→hottest`)؛ منتهی به `e` فقط `r/st` (`large→larger`).
- **مثال‌های منبع در برابر تکمیلی:**
  - *منبع جزوه:* `Gold is more expensive than silver.` / `My mother is as kind as your mother.` / `This bicycle is a lot cheaper than that car.`
  - *تکمیلی:* `Mount Damavand is the highest mountain in Iran.` / `Today is hotter than yesterday.` / `This film is more boring than the last one.`
- **چرخهٔ ۶مرحله‌ای استثناهای منبع‌دار (۳ استثنای کلیدی در note خط ۲۰۳):**
  - *استثنای ۱ — تشدیدکننده قبل از صفت برتری (`much / a lot / a little / a bit` به جای `very`):*
    1. قاعدهٔ عمومی: برای تأکید قبل از صفت ساده از `very` استفاده می‌کنیم (`very cheap`).
    2. شرط استثنا: قبل از **صفت برتری** هرگز `very` نمی‌آید؛ برای «خیلی» از `much / a lot` و برای «کمی» از `a little / a bit` استفاده می‌کنیم.
    3. مقایسه: `This bike is very cheap.` ↔ `This bike is much cheaper than that car.`
    4. تمرین تشخیص (جای‌خالی): `This book is ________ more interesting than that one.` (پذیرش `much` و `a lot`).
    5. راهنمایی خطا: اگر دانش‌آموز `very` نوشت ← یادآوری «`very` فقط قبل از صفت ساده می‌آید، نه برتری».
    6. تمرین تثبیت با بافت تازه: `Today's exam was ________ easier than last week's.`
  - *استثنای ۲ — صفات بی‌قاعده (`good/bad/little/far`) و صفات `-ed/-ing` (همیشه `more/most`):* مقایسه + تشخیص + تثبیت (مانند `less time than` در تست خط ۴۸ و `more tired` نه `tireder`).
  - *استثنای ۳ — صفت در برابر قید در ساختار `as ... as` (منبع: formula خط ۱۹۹):* مقایسهٔ دو اسم (`as careful as`) در برابر مقایسهٔ دو فعل (`as carefully as`).
- **دسته‌های خطای اختصاصی و راهنمای ۳مرحله‌ای:**
  1. `l2g1-double-comparative` (ترکیب هم‌زمان `more` و `-er` مثل `more cheaper`, `most tallest`).
  2. `l2g1-wrong-degree-for-cue` (انتخاب برترین با وجود `than`، یا انتخاب برتری در ساختار `as ... as` مثل `as worse as` در تست خط ۲۹).
  3. `l2g1-missing-the-in-superlative` (حذف `the` قبل از برترین مثل `best room in hotel`).
  4. `l2g1-regularized-irregular-adj` (`gooder`, `badder`, `littler`, `more bad`).
  5. `l2g1-very-before-comparative` (نوشتن `very` قبل از صفت برتری).
  6. `l2g1-cvc-or-y-spelling` (تکرار نکردن حرف آخر `biger/hoter` یا تبدیل نکردن `y` در `easyer` — در مرز خطای املایی/قواعد املایی با راهنمای روشن).
- **تمرین‌های درجه‌بندی‌شده:**
  - *ساده (چندگزینه‌ای):* تشخیص درجهٔ صفت از روی `as...as`، `than` و `in the city / of all`.
  - *متوسط (جای‌خالی متنی با `acceptedAnswers`):* ساخت شکل برتری/برترین باقاعده و بی‌قاعده (`better`, `the worst`, `heavier than`, `less`, `hotter`).
  - *دشوار (تصحیح/مرتب‌سازی + چرخهٔ استثنا):* ساخت جمله با `much / a lot` + برتری، و تمرین ترکیبی با جمرساک (`That nice German bicycle is more expensive than...`).
- **معیار پایان و فایل داده:** حداقل ۵ پاسخ درست از ۲ قالب + عبور از چرخهٔ استثناها · فایل: `src/lib/grammar-practice/topics/v1-l2-g1.ts`.

---

### ۶) مبحث `l3-g1`: زمان گذشته استمراری (`Past Continuous Tense`)

- **پایه / درس / منبع:** پایه دهم (`vision-one`) · درس ۳ (`The Value of Knowledge`) · `src/data/vision-one/grammar.ts` خطوط `219–255` + ۱۲ تست در `questions-grammar-lessons.ts` درس ۳ (خطوط `51–62`) · وضعیت منبع: **محتوا دارد** (کامل)
- **هدف یادگیری:** ساخت ساختار `was/were + V-ing`، ترکیب درست آن با گذشتهٔ ساده از طریق `when` و `while` (عمل پس‌زمینه و عمل قطع‌کننده)، تشخیص دو عمل هم‌زمان، و پرهیز از استمراری کردن افعال حالتی.
- **پیش‌نیازها و بررسی کوتاه آغازین:**
  - پیش‌نیاز: گذشته ساده (`r2`) و حال استمراری (`r1`).
  - *بررسی آغازین (۲ پرسش):* (۱) انتخاب `was` یا `were` برای `My parents ___` و `She ___`؛ (۲) تشخیص کدام عمل در گذشته طولانی‌تر و کدام کوتاه‌تر است.
- **توضیح سادهٔ قاعده (مبتنی بر جزوه):**
  - فرمول: `فاعل + was/were + V-ing` (مثلاً با زمان دقیق در گذشته: `at 8 o'clock yesterday`, `this time last year`).
  - الگوهای ترکیب:
    1. `When + گذشته ساده، گذشته استمراری`
    2. `While + گذشته استمراری، گذشته ساده`
    3. `While / When / As + گذشته استمراری، گذشته استمراری` (دو عمل هم‌زمان و ادامه‌دار).
- **مثال‌های منبع در برابر تکمیلی:**
  - *منبع جزوه:* `When the phone rang, she was writing a letter.` / `While John was sleeping, someone stole his car.` / `While my mother was cooking, I was studying.` / `She was cleaning her room when somebody knocked at the door.` / `This time last year we were visiting Spain.`
  - *تکمیلی:* `Were you studying at 9 o'clock last night?` / `While they were playing football, it started to rain.`
- **چرخهٔ ۶مرحله‌ای موارد ویژهٔ منبع‌دار (۲ مورد ویژه در note خط ۲۴۳):**
  - *مورد ویژه ۱ — دو عمل هم‌زمان و طولانی با `while` (هر دو طرف گذشته استمراری):*
    1. قاعدهٔ رایج: در ترکیب `while` یک طرف گذشته استمراری و طرف دیگر گذشته ساده است.
    2. شرط ویژه: اگر دو عمل هر دو طولانی و هم‌زمان باشند (هیچ‌کدام دیگری را قطع نکند)، **هر دو طرف** گذشته استمراری می‌آیند.
    3. مقایسه: `While he was sleeping, someone stole his car.` (قطع‌کننده) ↔ `While my mother was cooking, I was studying.` (هم‌زمان).
    4. تمرین تشخیص: `While I was reading a book, my brother ________ TV.` (`was watching`).
    5. راهنمایی خطا: بررسی کن آیا تماشای تلویزیون خواندن کتاب را ناگهان قطع کرد یا هم‌زمان جریان داشت؟
    6. تمرین تثبیت با بافت تازه: `While the students were writing, the teacher ________ around the class.` (`was walking`).
  - *مورد ویژه ۲ — پیوند با افعال حالتی در گذشته (مثلاً `saw / heard` نه `was seeing / was hearing` — منبع: note خط ۲۴۴ و تست‌های خطوط ۵۴، ۵۷ و ۵۹):* مقایسه + تشخیص + تثبیت.
- **دسته‌های خطای اختصاصی و راهنمای ۳مرحله‌ای:**
  1. `l3g1-swapped-when-while-tenses` (آوردن گذشته ساده بلافاصله بعد از `while` در عمل زمینه‌ای، یا استمراری برای عمل کوتاه قطع‌کننده).
  2. `l3g1-wrong-was-were-agreement` (کاربرد `was` با `we/they/you` یا `were` با `I/he/she/it`).
  3. `l3g1-present-continuous-in-past` (استفاده از `am/is/are + V-ing` با وجود `yesterday / rang / fell`).
  4. `l3g1-missing-was-were` (حذف `was/were` قبل از `V-ing`).
  5. `l3g1-state-verb-in-continuous` (آوردن `was seeing / was hearing / was knowing` برای فعل حالتی).
- **تمرین‌های درجه‌بندی‌شده:**
  - *ساده (چندگزینه‌ای):* انتخاب زمان درست بعد از `While` یا `When` (مبتنی بر الگوی تست‌های خطوط ۵۱–۶۰).
  - *متوسط (جای‌خالی متنی):* تکمیل فعل (`was studying`, `were visiting`, `heard`, `rang`) و انتخاب حرف ربط (`when` در برابر `while`).
  - *دشوار (مرتب‌سازی دوجمله‌واره‌ای + چرخهٔ هم‌زمانی):* ساخت جملهٔ ترکیبی کامل با `While ... , ...`.
- **معیار پایان و فایل داده:** حداقل ۵ پاسخ درست از ۲ قالب + عبور از چرخهٔ موارد ویژه · فایل: `src/lib/grammar-practice/topics/v1-l3-g1.ts`.

---

### ۷) مبحث `l3-g2`: ضمایر انعکاسی و تأکیدی (`Reflexive & Emphatic Pronouns`)

- **پایه / درس / منبع:** پایه دهم (`vision-one`) · درس ۳ (`The Value of Knowledge`) · `src/data/vision-one/grammar.ts` خطوط `257–281` + ۶ تست در `questions-grammar-lessons.ts` درس ۳ (خطوط `63–68`) · وضعیت منبع: **محتوا دارد (بلوک `examples` مستقل ندارد — مثال‌ها درون `note` هستند و مثال‌های تکمیلی برچسب‌گذاری می‌شوند)**
- **هدف یادگیری:** تطابق دقیق ضمیر انعکاسی/تأکیدی با فاعل (مفرد/جمع و جنس)، درک تفاوت حذف‌پذیری تأکیدی با نقش مفعولی انعکاسی، و رعایت استثناهای `Let's`، `by + ضمیر`، حرف اضافهٔ مکان و `each other`.
- **پیش‌نیازها و بررسی کوتاه آغازین:**
  - پیش‌نیاز: ضمایر فاعلی (`I/you/he/she/it/we/they`) و ضمایر مفعولی (`me/him/her/them`).
  - *بررسی آغازین (۲ پرسش):* (۱) تبدیل فاعل اسمی مثل `Maryam and I` به ضمیر فاعلی (`we`) و `Pari's father` به `he`؛ (۲) تشخیص جمع بودن `you and your classmates`.
- **توضیح سادهٔ قاعده (مبتنی بر جزوه):**
  - مفرد (`-self`): `myself, yourself, himself, herself, itself` · جمع (`-selves`): `ourselves, yourselves, themselves`.
  - انعکاسی: در نقش مفعول وقتی فاعل و مفعول یکی باشند (حذف‌ناشدنی: `I saw myself in the mirror.`).
  - تأکیدی: بلافاصله بعد از فاعل یا انتهای جمله برای تأکید (قابل حذف: `They themselves cleaned the room.`).
  - اصطلاحات منبع: `by + ضمیر` (= به‌تنهایی)، `enjoy yourself`, `help yourself`, `make yourself at home`.
- **مثال‌های منبع در برابر تکمیلی:**
  - *منبع جزوه (درون note):* `They themselves cleaned the room.` / `I saw myself in the mirror.` / `They divided the money among them.`
  - *تکمیلی:* `She made this cake by herself.` / `Boys, please do the homework yourselves.` / `Ali and Reza help each other.`
- **چرخهٔ ۶مرحله‌ای استثناهای منبع‌دار (۳ استثنای صریح در note خط ۲۷۸):**
  - *استثنای ۱ — جملهٔ با `Let's` ← همیشه `ourselves` (منبع: نکته ۲ و تست خط ۶۳):* یادآوری تطابق با فاعل ← توضیح `Let's = Let us` ← مقایسه (`Clean the room yourself!` ↔ `Let's clean the room ourselves.`) ← تمرین تشخیص ← راهنما ← تثبیت.
  - *استثنای ۲ — ضمیر مفعولی (نه انعکاسی) بعد از حرف اضافهٔ مکان (`among them`, `behind him`, `near her` — منبع: نکته ۵):* یادآوری قاعدهٔ انعکاسی ← شرط حرف اضافهٔ مکان ← مقایسه (`They blamed themselves.` ↔ `They divided the money among them.`) ← تمرین تشخیص ← راهنما ← تثبیت.
  - *استثنای ۳ — تفاوت `themselves / ourselves` («خودشان/خودمان») با `each other / one another` («همدیگر» — منبع: نکته ۷):* مقایسه (`Ali and Reza looked at themselves in the mirror.` ↔ `Ali and Reza looked at each other.`) ← تمرین تشخیص ← راهنما ← تثبیت.
- **دسته‌های خطای اختصاصی و راهنمای ۳مرحله‌ای:**
  1. `l3g2-nonstandard-form` (صورت‌های غیراستاندارد مثل `hisself`, `theirselves`, `ourself`, `meself`):
     - راهنمای ۱: این شکل در انگلیسی استاندارد وجود ندارد؛ به فهرست ضمایر انعکاسی دقت کن.
     - راهنمای ۲: برای `he` از `him-`، برای `they` از `them-` و برای جمع از پسوند `-selves` استفاده می‌کنیم.
     - راهنمای نهایی: نمایش صورت استاندارد (`himself / themselves / ourselves`).
  2. `l3g2-subject-pronoun-mismatch` (عدم تطابق با فاعل مرکب مثل `Maryam and I → myself` به‌جای `ourselves`، یا `Pari's father → herself` به‌جای `himself`):
     - راهنمای ۱: ابتدا کل فاعل جمله را به یک ضمیر فاعلی ساده (`he / she / we / you / they`) تبدیل کن.
     - راهنمای ۲: فاعل `Pari's father` (پدر پری) مذکر و مفرد (`he`) است، یا `Maryam and I` یعنی `we`؛ ضمیر متناظر را بنویس.
     - راهنمای نهایی: نمایش ضمیر متناظر با دلیل.
  3. `l3g2-singular-vs-plural-you` (اشتباه بین `yourself` و `yourselves` در خطاب جمع مانند `you and your classmates` در تست خط ۶۸).
  4. `l3g2-reflexive-after-place-prep` (کاربرد انعکاسی به‌جای مفعولی بعد از `among / behind / beside / with` مکانی).
  5. `l3g2-reflexive-vs-each-other` (خلط «خودشان» با «همدیگر»).
- **تمرین‌های درجه‌بندی‌شده:**
  - *ساده (چندگزینه‌ای):* تطابق ضمیر انعکاسی با فاعل ساده و `by + ضمیر`.
  - *متوسط (جای‌خالی متنی):* نوشتن ضمیر دقیق برای فاعل‌های مرکب (`ourselves`, `himself`, `themselves`, `yourselves`).
  - *دشوار (تشخیص نقش و چرخهٔ استثنا):* تمایز انعکاسی/مفعولی پس از حرف اضافهٔ مکان و `each other`.
- **معیار پایان و فایل داده:** حداقل ۴ پاسخ درست از ۲ قالب + عبور از چرخهٔ استثناها · فایل: `src/lib/grammar-practice/topics/v1-l3-g2.ts`.

---

### ۸) مبحث `l3-g3`: افعال حالتی و کنشی (`State Verbs vs Action Verbs`)

- **پایه / درس / منبع:** پایه دهم (`vision-one`) · درس ۳ (`The Value of Knowledge`) · `src/data/vision-one/grammar.ts` خطوط `283–314` + ۲ تست در `questions-grammar-lessons.ts` درس ۳ (خطوط `69–70`: `need` و `looked`) · وضعیت منبع: **محتوا دارد** (تعداد تست منبع در درس ۳ فقط ۲ مورد است ← نیازمند تمرین‌های تکمیلی دقیق)
- **هدف یادگیری:** تشخیص ۴ دستهٔ افعال حالتی (افکار، مالکیت، ربطی/حسی، احساسات)، پرهیز از به‌کاربردن آن‌ها در زمان‌های استمراری، و تشخیص دقیق معنای حالتی در برابر کنشی در افعال دومعنایی.
- **پیش‌نیازها و بررسی کوتاه آغازین:**
  - پیش‌نیاز: حال ساده/استمراری (`r1`) و گذشته ساده/استمراری (`l3-g1`).
  - *بررسی آغازین (۲ پرسش):* (۱) تشخیص اینکه `run` عملی قابل مشاهده و قابل توقف است اما `know` یک حالت ذهنی است؛ (۲) انتخاب شکل ساده در برابر استمراری.
- **توضیح سادهٔ قاعده (مبتنی بر جزوه):**
  - افعال حالتی (افکار: `know, believe, understand, remember, forget` · مالکیت: `have, own, possess, belong, contain` · ربطی/حسی: `be, seem, look, appear, taste, smell, sound, see, hear` · احساسات: `love, like, hate, need, want, hope, wish`) بیانگر وضعیت‌اند نه حرکت؛ بنابراین در زمان‌های استمراری (`-ing`) نمی‌آیند.
- **مثال‌های منبع در برابر تکمیلی:**
  - *منبع جزوه:* `They own a big house. (NOT: They are owning…)` / `I am having dinner now.`
  - *تکمیلی:* `I think this book is useful.` ↔ `Be quiet! I am thinking about the answer.` / `This soup tastes delicious.` ↔ `The chef is tasting the soup right now.`
- **چرخهٔ ۶مرحله‌ای استثنای منبع‌دار (افعال دومعنایی — منبع: note خط ۳۰۲):**
  1. قاعدهٔ عمومی: افعال حالتی مانند `have`, `think`, `taste`, `smell`, `look`, `see`, `feel`, `weigh` شکل استمراری نمی‌گیرند.
  2. شرط استثنا: هرگاه همین افعال در **معنای کنشی/حرکتی** به‌کار بروند (`have` = خوردن/سپری کردن؛ `think` = در حال فکر کردن؛ `taste/smell` = چشیدن/بوییدن؛ `look` = نگاه کردن؛ `weigh` = وزن کردن)، می‌توان آن‌ها را در زمان استمراری به‌کار برد.
  3. مثال مقایسه‌ای: `She has a red car.` (مالکیت ← حالتی) ↔ `She is having lunch now.` (خوردن ← کنشی)؛ `He looks tired.` (به نظر رسیدن ← حالتی) ↔ `He is looking at the board.` (نگاه کردن ← کنشی).
  4. تمرین تشخیص (چندگزینه‌ای/جای‌خالی): `A: Where is Ali? B: He ________ lunch in the kitchen right now.` (`is having`).
  5. راهنمایی خطا: اگر دانش‌آموز `has` زد ← به معنای `have + lunch` (خوردن) و قید `right now` اشاره کن؛ اگر در جملهٔ `They ___ a big house` پاسخ `are having` زد ← به معنای مالکیت اشاره کن.
  6. تمرین تثبیت با بافت تازه: جفت مقایسه با `think` (`I think it's easy` در برابر `She is thinking about her future now`).
- **دسته‌های خطای اختصاصی و راهنمای ۳مرحله‌ای:**
  1. `l3g3-continuous-on-pure-state-verb` (آوردن `am needing`, `was knowing`, `is owning`, `is belonging`):
     - راهنمای ۱: این فعل بیانگر یک حالت (نیاز/دانش/مالکیت) است، نه کار فیزیکی در حال انجام.
     - راهنمای ۲: افعال حالتیِ خالص حتی با قید `now` هم `-ing` نمی‌گیرند؛ زمان ساده (حال یا گذشتهٔ ساده) را انتخاب کن.
     - راهنمای نهایی: نمایش زمان سادهٔ صحیح با دلیل.
  2. `l3g3-dual-verb-meaning-missed` (تشخیص نادرست معنای حالتی در برابر کنشی در `have/think/look/taste/smell`).
  3. `l3g3-tense-time-mismatch` (انتخاب حال ساده به‌جای گذشته ساده در بافت گذشته مانند تست خط ۷۰: `who was standing ... looked very tired`).
- **تمرین‌های درجه‌بندی‌شده:**
  - *ساده (چندگزینه‌ای):* تشخیص فعل حالتی در جمله (`need`, `own`, `know`, `belong`).
  - *متوسط (جای‌خالی متنی):* انتخاب زمان درست در حال یا گذشته (`need`, `looked`, `owns`).
  - *دشوار (چرخهٔ افعال دومعنایی + مقایسه):* دو جملهٔ موازی با یک فعل واحد (`have`, `look`, `think`, `taste`).
- **معیار پایان و فایل داده:** حداقل ۴ پاسخ درست از ۲ قالب + عبور از چرخهٔ افعال دومعنایی · فایل: `src/lib/grammar-practice/topics/v1-l3-g3.ts`.

---

### ۹) مبحث `l4-g1`: افعال ناقص و `have to` (`Modals — can / could / may / might / should / must / have to`)

- **پایه / درس / منبع:** پایه دهم (`vision-one`) · درس ۴ (`Traveling the World`) · `src/data/vision-one/grammar.ts` خطوط `317–355` + ۸ تست در `questions-grammar-lessons.ts` درس ۴ (خطوط `73–80`) · وضعیت منبع: **محتوا دارد** (کامل)
- **هدف یادگیری:** انتخاب دقیق فعل ناقص بر اساس کارکرد معنایی (توانایی، اجازه، احتمال، توصیه، اجبار و حدس منطقی)، کاربرد صحیح شکل سادهٔ فعل بعد از modal، و صرف/نفی/پرسش صحیح `have to / has to / had to`.
- **پیش‌نیازها و بررسی کوتاه آغازین:**
  - پیش‌نیاز: حال ساده (`do/does`) و گذشته ساده (`did`) (`r1`, `r2`).
  - *بررسی آغازین (۲ پرسش):* (۱) تشخیص اینکه بعد از `can` شکل ساده می‌آید؛ (۲) انتخاب `does` یا `do` برای `she`.
- **توضیح سادهٔ قاعده (مبتنی بر جزوه):**
  - همهٔ افعال ناقص (`can/could/may/might/should/must`) بدون `s/ed/ing/to` می‌آیند و بعد از آن‌ها **همیشه شکل سادهٔ فعل (و در مورد بودن فقط خود `be`)** قرار می‌گیرد.
  - معانی کلیدی: `can/could` (توانایی/درخواست/اجازه، گذشته `could`) · `may/might` (احتمال/اجازه، `I don't know / I'm not sure`) · `should` (توصیه/پیشنهاد) · `must` (اجبار شدید/قانون).
  - `have to / has to / had to`: اجبار بیرونی؛ منفی و سؤالی با `do/does/did` و بازگشت `has/had` به `have to`.
  - حدس منطقی: مثبت با `must` (`must be tired`) · منفی با `can't` (`can't be hungry`).
- **مثال‌های منبع در برابر تکمیلی:**
  - *منبع جزوه:* `Their son can speak Japanese very well.` / `My sister has to wash all dirty dishes after dinner.` / `You mustn't forget to turn off the lights.` / `They must be very tired.` / `You can't be hungry.`
  - *تکمیلی:* `Did he have to wake up early yesterday?` / `She doesn't have to wear a uniform on Fridays.` / `You should see a doctor.`
- **چرخهٔ ۶مرحله‌ای استثناهای منبع‌دار (۲ مورد ویژه در notes خطوط ۳۳۶–۳۴۴):**
  - *مورد ویژه ۱ — صرف، منفی و سؤالی کردن `have to / has to / had to` با `do/does/did`:*
    1. قاعدهٔ عمومی: افعال ناقص (`can/should/must`) خودشان با `not` منفی و با جابه‌جایی سؤالی می‌شوند (`mustn't`, `Can you...?`).
    2. شرط ویژه: `have to / has to / had to` شبیه‌ناقص است؛ برای منفی/سؤالی نیاز به `do/does/did` دارد و بعد از `doesn't/didn't` شکل `has/had` به **`have to`** برمی‌گردد.
    3. مقایسه: `She mustn't go.` ↔ `She doesn't have to go.` / `Did he have to work?` (نه `Did he had to` یا `Had he to`).
    4. تمرین تشخیص (جای‌خالی): `Yesterday, Reza ________ to stay at home, so he went out.` (`didn't have` / `did not have`).
    5. راهنمایی خطا: اگر نوشت `didn't had` یا `hasn't to` ← یادآوری «`have to` با `do/does/did` منفی می‌شود و فعل بعدش `have` ساده است».
    6. تمرین تثبیت با بافت تازه: `________ your sister ________ to study tonight?` (`Does / have`).
  - *مورد ویژه ۲ — حدس منطقی منفی با `can't` (نه `mustn't`) و شکل سادهٔ `be` بعد از modal:* مقایسه (`You mustn't park here` [ممنوعیت] ↔ `You can't be hungry; you just ate!` [حدس منطقی منفی]) + تشخیص + تثبیت.
- **دسته‌های خطای اختصاصی و راهنمای ۳مرحله‌ای:**
  1. `l4g1-to-or-inflection-after-modal` (آوردن `to`, `-s`, `-ing` یا `is/are` بعد از modal، مثل `must to go`, `can speaks`, `may is sick`).
  2. `l4g1-function-mismatch` (خلط توصیه `should` با اجبار قانونی `must`، یا خلط احتمال نامطمئن `may/might` با توانایی `can`، یا توانایی گذشته `could` با حال `can`).
  3. `l4g1-have-to-auxiliary-error` (نوشتن `didn't had to`, `doesn't has to`, `haven't to`).
  4. `l4g1-mustnt-instead-of-cant-deduction` (استفاده از `mustn't` برای حدس منطقی منفی به‌جای `can't`).
- **تمرین‌های درجه‌بندی‌شده:**
  - *ساده (چندگزینه‌ای):* انتخاب modal متناسب با بافت (توانایی گذشته `could`, تردید `may`, قانون فرودگاه `must`, توصیه `should` — هم‌راستا با تست‌های خطوط ۷۳–۸۰).
  - *متوسط (جای‌خالی متنی):* تکمیل ساختار `modal + V1/be` (`may be`, `mustn't forget`, `can't be`).
  - *دشوار (مرتب‌سازی + چرخهٔ `have to`):* ساخت جملات منفی و سؤالی با `doesn't have to / Did ... have to`.
- **معیار پایان و فایل داده:** حداقل ۵ پاسخ درست از ۲ قالب + عبور از چرخهٔ `have to` و حدس منطقی · فایل: `src/lib/grammar-practice/topics/v1-l4-g1.ts`.

---

### ۱۰) مبحث `l4-g2`: حروف اضافه زمان و مکان (`Prepositions of Time & Place — in / on / at / by / from...to`)

- **پایه / درس / منبع:** پایه دهم (`vision-one`) · درس ۴ (`Traveling the World`) · `src/data/vision-one/grammar.ts` خطوط `357–394` + ۸ تست در `questions-grammar-lessons.ts` درس ۴ (خطوط `85–92`) · وضعیت منبع: **محتوا دارد (بلوک `examples` مستقل ندارد — مثال‌ها در جدول‌ها آمده‌اند و مثال‌های تکمیلی برچسب‌دار خواهند بود)**
- **هدف یادگیری:** انتخاب دقیق `in / on / at` برای زمان و مکان، کاربرد `by` (وسیله نقلیه)، `from ... to` (مسیر) و `between / among`، و رعایت استثنای حیاتی «حذف حرف اضافه قبل از `today/yesterday/tomorrow/last/next/every`».
- **پیش‌نیازها و بررسی کوتاه آغازین:**
  - پیش‌نیاز: روزهای هفته، ماه‌ها و فصل‌ها (`g7-3-3`, `g8-2-3`).
  - *بررسی آغازین (۲ پرسش):* (۱) تشخیص واحد زمانی بزرگ (فصل/ماه) در برابر روز مشخص؛ (۲) تشخیص مکان بسته/شهر در برابر نقطهٔ مشخص (`at home`).
- **توضیح سادهٔ قاعده (مبتنی بر جزوه):**
  - **زمان:** `in` (ماه، فصل، سال، قرن، صبح/بعدازظهر/عصر) · `on` (روز هفته، تاریخ کامل، روز+بخش روز، تعطیلات `on holiday/vacation`، تولد) · `at` (ساعت، ظهر `noon`، شب `night`، طلوع/غروب `sunset`، سن `at the age of`).
  - **مکان:** `in` (شهر، کشور، قاره، فضای بسته) · `on` (سطح، تلویزیون/رادیو/تلفن، وسایل نقلیهٔ سقفی `on the bus`) · `at` (`at home`, `at school`, `at work`, آدرس دقیق با پلاک).
  - **سایر:** وسیله نقلیه بدون معرف ← `by` (`by bus/car`) · مسیر ← `from ... to` · بین دو چیز ← `between` · بین بیش از دو چیز ← `among`.
- **مثال‌های منبع در برابر تکمیلی:**
  - *منبع جزوه (از جدول‌ها و notes):* `in April`, `in summer`, `in 1984`, `in the morning`, `on Monday`, `on 18th of June`, `on Friday evening`, `on vacation`, `at 8 o'clock`, `at noon`, `at night`, `at the age of 26`, `in Tehran`, `on the table`, `on TV`, `on the bus`, `at home`, `at work`, `at 159 Main Street`, `by car`, `from Tehran to Bukan`, `last night (NOT: at last night)`.
  - *تکمیلی:* `We met him yesterday morning.` / `She goes to school by bus in the morning.` / `Our house is between the bank and the park.`
- **چرخهٔ ۶مرحله‌ای استثنای منبع‌دار (حذف حرف اضافه — منبع: note خط ۳۷۵):**
  1. قاعدهٔ عمومی: پیش از عبارت‌های زمانی (`Monday`, `night`, `summer`) از `in / on / at` استفاده می‌کنیم.
  2. شرط استثنا: پیش از `today`, `yesterday`, `tomorrow`, `tonight`, `nowadays` و هر عبارتی که با **`every / last / next`** شروع شود، **هیچ حرف اضافه‌ای (`-`)** نمی‌آید.
  3. مثال مقایسه‌ای: `I saw him at night.` ↔ `I saw him last night.` / `We travel in summer.` ↔ `We travel every summer.` / `See you on Monday.` ↔ `See you next Monday.`
  4. تمرین تشخیص (چندگزینه‌ای شامل گزینهٔ «بدون حرف اضافه (-)»): `My uncle arrived from Shiraz ________ last night.` (پاسخ: `-` بدون حرف اضافه).
  5. راهنمایی خطا: اگر دانش‌آموز `at` یا `in` یا `on` زد ← به وجود کلمهٔ `last` قبل از `night` اشاره کن و شرط حذف حرف اضافه را یادآوری کن.
  6. تمرین تثبیت با بافت تازه: `They are going to visit Mashhad ________ next Friday.` (پاسخ: `-`).
- **دسته‌های خطای اختصاصی و راهنمای ۳مرحله‌ای:**
  1. `l4g2-prep-before-last-next-every` (آوردن `in/on/at` قبل از `last night`, `next week`, `every day`, `yesterday`, `tomorrow`).
  2. `l4g2-time-scale-confusion` (خلط `in` با `on` در تاریخ مثل `in Shahrivar 22`، یا `in` به‌جای `at` برای `night/sunset/8 o'clock`، یا `in` به‌جای `on` برای `Friday evening` و `holiday`).
  3. `l4g2-place-prep-confusion` (نوشتن `in home / in work` به‌جای `at home / at work`، یا `at Iran` به‌جای `in Iran`).
  4. `l4g2-transport-prep-error` (نوشتن `with bus / at bus` به‌جای `by bus`، یا خلط `by bus` بدون `the` با `on the bus`).
  5. `l4g2-between-vs-among` (کاربرد `between` برای بیش از دو مورد یا `among` برای دقیقاً دو مورد).
- **تمرین‌های درجه‌بندی‌شده:**
  - *ساده (چندگزینه‌ای):* انتخاب `in/on/at` برای زمان و مکان‌های استاندارد (`at sunset`, `at work`, `at home`, `on Shahrivar 22`).
  - *متوسط (جای‌خالی متنی و دوجای‌خالی):* ترکیب دو حرف اضافه (`on / in` برای `on your birthday in Khordad`, `by / in` برای `by bus in the afternoon`).
  - *دشوار (چرخهٔ حذف حرف اضافه + `between/among`):* تشخیص دقیق موقعیت‌هایی که حرف اضافه لازم است در برابر مواردی که باید خالی بماند (`-`).
- **معیار پایان و فایل داده:** حداقل ۵ پاسخ درست از ۲ قالب + عبور از چرخهٔ حذف حرف اضافه · فایل: `src/lib/grammar-practice/topics/v1-l4-g2.ts`.

---

### ۱۱) مبحث `l4-g3`: قیدهای حالت (`Adverbs of Manner`)

- **پایه / درس / منبع:** پایه دهم (`vision-one`) · درس ۴ (`Traveling the World`) · `src/data/vision-one/grammar.ts` خطوط `396–435` + ۴ تست در `questions-grammar-lessons.ts` درس ۴ (خطوط `81–84`: `well`, `fast`, `hard`, `politely`) · وضعیت منبع: **محتوا دارد** (در بلوک `examples` فقط ۱ مثال دارد ← تکمیل با مثال‌های برچسب‌دار)
- **هدف یادگیری:** ساخت صحیح قید حالت باقاعده و بی‌قاعده، تشخیص جایگاه درست قید در جمله (به‌ویژه ممنوعیت قرارگیری بین فعل و مفعول)، و تفکیک قید حالت از صفت بعد از افعال ربطی و کلمات دام‌دار (`hard/hardly`, `late/lately`, `friendly`).
- **پیش‌نیازها و بررسی کوتاه آغازین:**
  - پیش‌نیاز: شناخت صفت (`l2-g1`) و ترتیب فاعل-فعل-مفعول (`r1`).
  - *بررسی آغازین (۲ پرسش):* (۱) تشخیص اینکه در `She is a polite girl` کلمهٔ `polite` اسم را توصیف می‌کند (صفت) اما در `She answered politely` چگونگی فعل را (قید)؛ (۲) ساخت قید ساده از `slow`.
- **توضیح سادهٔ قاعده (مبتنی بر جزوه):**
  - ساخت باقاعده: `صفت + ly` (`slow→slowly`) · `y→ily` (`happy→happily`) · `able/ible→ably/ibly` (`comfortable→comfortably`) · `ic→ically` (`scientific→scientifically`).
  - بی‌قاعده‌ها: `good → well` · `fast → fast` · `hard → hard` · `late → late` · `early / high / long / straight` (یکسان با صفت).
  - جایگاه: بعد از `فعل + مفعول` یا قبل از فعل اصلی؛ **هرگز بین فعل و مفعول نمی‌آید**.
- **مثال‌های منبع در برابر تکمیلی:**
  - *منبع جزوه:* `Reza is a hard worker. He works hard.` / `The people of the town generously helped poor people.` / `He could hardly walk.`
  - *تکمیلی:* `She speaks English well.` / `The food smells delicious.` / `Our new neighbor is very friendly.`
- **چرخهٔ ۶مرحله‌ای استثناهای منبع‌دار (۳ استثنای پرتکرار در جدول و notes خطوط ۴۰۸–۴۲۸):**
  - *استثنای ۱ — قیدهای بی‌قاعده (`well`, `fast`, `hard`, `late`) و تلهٔ معنایی `hard/hardly` و `late/lately`:*
    1. قاعدهٔ عمومی: قید حالت با افزودن `-ly` به صفت ساخته می‌شود.
    2. شرط استثنا: `fast`, `hard`, `late` بدون `-ly` قید حالت‌اند و قید `good` برابر `well` است؛ همچنین `hardly` به معنای «به‌ندرت» (منفی‌ساز) و `lately` به معنای «اخیراً» است، نه قید حالت `hard/late`.
    3. مقایسه: `He works hard.` (به‌سختی) ↔ `He can hardly walk.` (به‌ندرت/به‌زحمت)؛ `She is a good writer. She writes well.`
    4. تمرین تشخیص (جای‌خالی): `My brother is a fast driver. He always drives ________.` (`fast`).
    5. راهنمایی خطا: اگر دانش‌آموز `fastly` یا `goodly` یا `hardly` نوشت ← یادآوری جدول قیدهای بی‌قاعده و تفاوت معنایی `hard/hardly`.
    6. تمرین تثبیت با بافت تازه: `Sara studied ________ for the final exam and answered all questions ________.` (`hard / well`).
  - *استثنای ۲ — صفت (نه قید) بعد از افعال ربطی (`be, seem, look, feel, taste, smell`) و صفت‌بودن `friendly` (منبع: note خط ۴۲۷):*
    - مقایسه (`He looks happy.` نه `happily`؛ `a friendly teacher`) + تشخیص + راهنما + تثبیت.
  - *استثنای ۳ — ممنوعیت قرار گرفتن قید حالت بین فعل و مفعول (منبع: note خط ۴۲۲):*
    - مقایسه (`They helped poor people generously.` / `They generously helped poor people.` ✓ ↔ `They helped generously poor people.` ✗) + تمرین مرتب‌سازی + تثبیت.
- **دسته‌های خطای اختصاصی و راهنمای ۳مرحله‌ای:**
  1. `l4g3-regularized-irregular-adverb` (ساختن `fastly`, `goodly`, `hardly` به‌جای `fast/well/hard`).
  2. `l4g3-adj-instead-of-adverb` (آوردن صفت بعد از فعل کنشی مثل `She writes good` / `He answered polite`).
  3. `l4g3-adverb-after-linking-verb` (آوردن قید `-ly` بعد از `look/seem/taste/smell/be` مثل `The soup tastes deliciously`).
  4. `l4g3-adverb-between-verb-and-object` (قرار دادن قید حالت بین فعل و مفعول در تمرین مرتب‌سازی).
  5. `l4g3-ly-spelling-rule` (اشتباه املایی در `happyly`, `comfortablely`, `scientificly` به‌جای `happily`, `comfortably`, `scientifically`).
- **تمرین‌های درجه‌بندی‌شده:**
  - *ساده (چندگزینه‌ای):* انتخاب قید درست (`well`, `fast`, `hard`, `politely` — هم‌راستا با تست‌های خطوط ۸۱–۸۴).
  - *متوسط (جای‌خالی متنی):* تبدیل صفت به قید با رعایت املای `ily / ibly / ically` و بی‌قاعده‌ها.
  - *دشوار (مرتب‌سازی جایگاه + چرخهٔ استثناها):* چیدن جمله بدون شکستن «فعل + مفعول» و تفکیک فعل ربطی از فعل کنشی.
- **معیار پایان و فایل داده:** حداقل ۵ پاسخ درست از ۳ قالب + عبور از چرخهٔ استثناها · فایل: `src/lib/grammar-practice/topics/v1-l4-g3.ts`.

---

## بخش ۲: نقشهٔ فنی پیاده‌سازی بستهٔ پایه دهم (برای فاز دوم)

برای اینکه پیاده‌سازی پایه دهم کاملاً ماژولار، قابل‌تست، آفلاین و منطبق بر سقف `≤ ۲۰۰` خط باشد:

1. **لایهٔ موتور مشترک (قابل استفاده برای همهٔ پایه‌ها در گام‌های بعدی):**
   - `src/lib/grammar-practice/types.ts` — تایپ‌های `GrammarTopicPack`, `GrammarExercise`, `ErrorRule`, `ExceptionCycle`, `DiagnosticItem`, `EvaluationResult`, `CompletionRule`.
   - `src/lib/grammar-practice/evaluator.ts` — نرمال‌سازی، تطبیق `acceptedAnswers`، تشخیص خطای دستوری اختصاصی مبحث، تفکیک `spelling-mistake` (فاصلهٔ ویرایشی)، و مسیر ایمن `ambiguous-fallback`.
   - `src/lib/grammar-practice/session-engine.ts` — منطق گام‌به‌گام (بررسی پیش‌نیاز ← تمرین‌های درجه‌بندی‌شده ← چرخهٔ ۶مرحله‌ای استثناها ← بازگشت تقویتی پس از ۲ خطای تکراری ← تمرین تازه پس از اصلاح ← محاسبهٔ معیار پایان).
2. **لایهٔ داده‌محور پایه دهم (`src/lib/grammar-practice/vision-one/`):**
   - هر مبحث یک فایل دادهٔ مستقل و خوانا (`≤ ۱۸۰` خط): `v1-r1.ts`, `v1-r2.ts`, `v1-l1-g1.ts`, `v1-l1-g2.ts`, `v1-l2-g1.ts`, `v1-l3-g1.ts`, `v1-l3-g2.ts`, `v1-l3-g3.ts`, `v1-l4-g1.ts`, `v1-l4-g2.ts`, `v1-l4-g3.ts` + فایل رجیستری سبک `index.ts`.
3. **لایهٔ ذخیره و رابط کاربری (بدون شکستن تست‌های موجود):**
   - افزودن `practiceProgressByBook` به `grammar-state-model.ts` و `grammar-studio-store.ts` (ذخیرهٔ صرفاً وضعیت گذراندن تمرین، درصد/تعداد قالب‌های تکمیل‌شده و استثناهای گذرانده‌شده روی همین دستگاه).
   - ساخت کامپوننت‌های ماژولار زیر `src/components/book/grammar/` (هر کدام `≤ ۱۹۰` خط): `grammar-practice-panel.tsx`، `grammar-exception-cycle.tsx`، `grammar-feedback-banner.tsx` و اتصال در `grammar-topic-card.tsx`.
4. **تست خودکار واحد (`node:test`):**
   - تست نرمال‌سازی، پاسخ‌های معادل، تفکیک املا از گرامر، مدیریت ابهام، راهنمای ۳مرحله‌ای، چرخهٔ استثناها، و پوشش ۱۰۰٪ هر ۱۱ مبحث پایه دهم.
5. **چک‌لیست ترتیب اجرای مبحث‌به‌مبحث پایه دهم:**
   - [ ] زیرساخت مشترک (`types`, `evaluator`, `session-engine`, `store`, UI)
   - [ ] `r1` — مرور حال ساده و حال استمراری
   - [ ] `r2` — مرور گذشته ساده
   - [ ] `l1-g1` — آینده ساده (`will / be going to`)
   - [ ] `l1-g2` — اسم، جمع، معرف‌ها و جمرساک
   - [ ] `l2-g1` — صفات برتری، برترین و برابری
   - [ ] `l3-g1` — گذشته استمراری (`when/while`)
   - [ ] `l3-g2` — ضمایر انعکاسی و تأکیدی
   - [ ] `l3-g3` — افعال حالتی و کنشی
   - [ ] `l4-g1` — افعال ناقص و `have to`
   - [ ] `l4-g2` — حروف اضافه زمان و مکان
   - [ ] `l4-g3` — قیدهای حالت
