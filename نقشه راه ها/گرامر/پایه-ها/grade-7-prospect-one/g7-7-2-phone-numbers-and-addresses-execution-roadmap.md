# نقشهٔ راه اجرایی مبحث `[g7-7-2]` — شماره تلفن و آدرس (`Phone Numbers & Addresses`)

> **پایه / کتاب / درس:** پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۷ (صفحه ۹۶ جزوه — **بیستمین مبحث پایه هفتم `۲۰ / ۲۱`** و **دومین و آخرین مبحث درس ۷**)  
> **شناسهٔ مبحث:** `g7-7-2` (کلید سراسری رجیستری: `grade-7:g7-7-2`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۴ (`2026-12-14`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۱، ردیف `g7-7-2`، خط ۸۸)*  
> - [`../grade-7__g7-0-1_to_g7-8-1.md`](../grade-7__g7-0-1_to_g7-8-1.md) *(خطوط ۱۲۵۵ تا ۱۳۲۲)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** زیرساخت کامل پایه هفتم و زیربرل‌های پایدار بخش دوم (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts`، `topics/grade-7-topics-part2.ts`) + پیش‌نیاز آموزشی `g7-3-1` (اعداد ۰ تا ۹) و موتور تمرین و UI یکپارچهٔ سیستم  
> **وضعیت اجرا:** تکمیل‌شده و ممیزی‌شده (`۴ / ۴` قدم تکمیل‌شده)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی یا بک‌اند اضافه نمی‌شود؛ ارزیابی چندگزینه‌ای، مرتب‌سازی بلوک‌های آدرس (`15 Shahid Hakim Street, Manzarieh.` و `12 Ferdowsi Street, Tehran.`)، جای‌خالی خواندن تک‌رقمی شماره تلفن با صفر به‌شکل `O / oh` (و هدایت آموزشیِ بدون رد کامل روی `zero`) و نوشتن آدرس انگلیسی با **اولویت خطای دستوری بر خطای املایی** روی اعداد ده‌گان (`forty-three`, `sixty-five`, `eighty`, `twenty`)، ترتیب فارسی آدرس (`Shiraz, Hafez Street, 28`, `Tehran, Azadi Street, 24`) و پیش‌آمدن `Street` (`28 Street Hafez, Shiraz`)، تشخیص ۳ کد خطا و بررسی ساختاری بازیابی ۲بخشی (آدرس انگلیسی تازه + خوانش شماره تلفن ۷رقمی دارای صفر) به‌صورت خالص در TypeScript انجام می‌شوند.
2. **دست‌نخوردگی کامل منابع کتاب، شفاف‌سازی الگوی آدرس و `zero / O` و پوشش تست‌های منبع درس ۷:**
   - فایل‌های `src/data/grade-7/grammar.ts` (خطوط ۷۶۸ تا ۸۰۲)، `src/data/grade-7/questions-lesson-7.ts`، `src/data/grade-7/book-meta.ts` و `src/data/grade-7/quiz-seed.ts` به هیچ وجه تغییر داده نمی‌شوند.
   - **شفاف‌سازی مرز محتوایی منبع (خطوط ۱۳۱۵ و ۱۳۲۱ سند بالادستی):**
     - منبع فقط یک مثال آدرس (`15 Shahid Hakim Street, Manzarieh.`) دارد و دربارهٔ واحدهای دیگر مانند `Avenue / Alley` یا قواعد حروف بزرگ توضیحی نداده است؛ بنابراین تمرین‌ها دقیقاً به الگوی منبع **`[پلاک] + [نام خیابان] + Street, [محله/شهر].`** وفادار می‌مانند.
     - برای رقم `0` در شماره تلفن، اولویت آموزشی کتاب `O` («اُ») است؛ اگر دانش‌آموز `zero` بنویسد به جای رد کامل، پذیرفته می‌شود و یادآوری آموزشی دریافت می‌کند که در شماره تلفن انگلیسی و کتاب درسی بیشتر `O` گفته می‌شود.
   - **وضعیت کفایت منبع و پوشش تست‌های مرتبط درس ۷ (`src/data/grade-7/questions-lesson-7.ts`):**
     - خط ۳۰ منبع درس ۷: `شمارهٔ تلفن 433-7851 چگونه خوانده می‌شود؟` (`four three three, seven eight five one`)
     - خط ۳۱ منبع درس ۷: `در خواندن شماره تلفن، عدد صفر معمولاً به‌جای zero چگونه تلفظ می‌شود؟` (`oh (O)`)
     - خط ۳۳ منبع درس ۷: `کدام آدرس به سبک انگلیسی (از کوچک به بزرگ) نوشته شده است؟` (`15 Shahid Hakim Street, Manzarieh.`)
     - مثال‌های صریح صفحه ۹۶ (`origin: "textbook"` — خطوط ۷۸۵–۷۹۸): `433-7851 → four – three – three – seven – eight – five – one`، `6503-86074 → six – five – O – three – eight – six – O – seven – four` و `15 Shahid Hakim Street, Manzarieh.`.
     - مثال‌های تکمیلی (`origin: "supplementary"`): `804-2901 → eight – O – four – two – nine – O – one`، `24 Azadi Street, Tehran.`، `28 Hafez Street, Shiraz.`، `12 Ferdowsi Street, Tehran.`.
3. **بهره‌برداری صفر‌تغییر از UI، فایل‌های هسته و سه بشکهٔ قفل‌شدهٔ پایه هفتم:**
   - هیچ تغییری در `src/components/book/grammar/*`، `types.ts`، `normalizer.ts`، `evaluator.ts`، `retrieval-target-types.ts`، `retrieval-dispatch.ts`، `registry.ts`، `src/lib/grammar-studio-upgrade.test.ts` و سه بشکهٔ قفل‌شدهٔ پایه هفتم (`retrieval-target-types-grade-7.ts`، `retrieval-grade-7.ts`، `topics/grade-7-topics.ts`) اعمال نمی‌شود.
   - ثبت‌های `g7-7-2` در سه زیربرل `part2` (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts` و `topics/grade-7-topics-part2.ts`) انجام می‌شوند.
   - **قانون خلوص LTR، کادر استدلال/اطمینان و پاکیزگی RTL:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn`، `rightFormulaEn`، `generalEn` و `specialEn` صرفاً شامل عبارت‌های خالص انگلیسی/ASCII خواهند بود؛ برای نمایش کادر «بررسی اختیاری استدلال و اطمینان» دقیقاً از `reasoningQuestionFa` و `reasoningChoicesFa` (مطابق قرارداد `feedback-and-reasoning.tsx`) روی `q3` و `q8` استفاده می‌شود؛ هیچ بک‌تیک خام `` ` `` در متن‌های فارسی قرار نمی‌گیرد و هیچ جای‌خالی پیشرو (`___`) درون گیومهٔ فارسیِ RTL قرار داده نمی‌شود.
4. **پوشش کامل ۳ کد خطای اختصاصی سند بالادستی (با اولویت خطای دستوری بر خطای املایی) + مسیر پاسخ مبهم ایمن:**
   - `g7-7-2-reading-phone-as-multi-digit`: خواندن شماره تلفن به‌صورت اعداد دو یا سه‌رقمی (`forty-three`, `seventy-eight`, `thirty-three`, `fifty-one`, `sixty-five`, `eighty`, `twenty-nine`, `seventy-four`).
   - `g7-7-2-persian-address-order`: نوشتن آدرس به ترتیب فارسی از کل به جزء (`Manzarieh, Shahid Hakim Street, 15`, `Shiraz, Hafez Street, 28`, `Tehran, Azadi Street, 24`, `Tehran, Ferdowsi Street, 12`).
   - `g7-7-2-street-before-name`: گذاشتن کلمهٔ `Street` قبل از نام خیابان به تقلید از فارسی (`Street Shahid Hakim`, `15 Street Shahid Hakim, Manzarieh.`, `28 Street Hafez, Shiraz.`, `24 Street Azadi, Tehran.`).
   - با ثبت صریح این الگوها در `itemErrorRules` تمرین‌های `fill-blank`، موتور `evaluator.ts` پیش از Levenshtein آن‌ها را به‌عنوان `grammar-error` تشخیص می‌دهد نه `spelling-mistake`.
   - هر ورودی متنی غیرقابل‌تطبیق، بدون برچسب‌گذاری غلط به مسیر امن `ambiguousFallbackFa` (یادآوری دو اصل: ۱. شماره تلفن رقم‌به‌رقم با `O` برای صفر، ۲. آدرس انگلیسی از پلاک به نام خیابان + `Street` و در آخر محله/شهر) هدایت می‌شود.
5. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام) و انتقال گارد ایزولاسیون به `g7-8-1`:**
   - هیچ فایل جدید یا ویرایش‌شده‌ای نباید از سقف خود و `۱۹۰` خط خام عبور کند.
   - با ثبت رسمی `grade-7:g7-7-2` (دومین و آخرین مبحث درس ۷ پایه هفتم)، کلید بررسی ایزولاسیون مبحث ثبت‌نشدهٔ بعدی در گاردهای استور به **`g7-8-1`** (`پیشنهاد دادن — Making Suggestions`، آخرین مبحث پایه هفتم) تنظیم و استقلال کامل از `grade-8` و `collocations` تضمین می‌شود.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types-grade-7-part2.ts                (قدم ۱ — ویرایش کمینه: افزودن ۲ حالت هدف بازیابی g7-7-2-*؛ ≤ 45 خط)
    ├── phone-numbers-and-addresses.ts                         (قدم ۱ — ایجاد: ثابت‌های ص ۹۶، ۳ تشخیص‌گر خطای g7-7-2، تشخیص zero/O و تحلیلگر بازیابی ۲بخشی؛ ≤ 155 خط)
    ├── retrieval-phone-numbers-and-addresses.ts               (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی g7-7-2 [آدرس انگلیسی + شماره ۷رقمی با صفر]؛ ≤ 155 خط)
    ├── retrieval-grade-7-part2.ts                             (قدم ۱ — ویرایش کمینه: ثبت ["g7-7-2-", checkPhoneNumbersAndAddressesRetrievalSentence]؛ ≤ 45 خط)
    ├── topics/
    │   ├── grade-7-topics-part2.ts                            (قدم ۲ — ویرایش کمینه: ثبت G7_7_2_TOPIC؛ ≤ 35 خط)
    │   ├── g7-7-2-special-case.ts                             (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای تلفظ صفر با O در شماره تلفن + ترتیب معکوس آدرس انگلیسی؛ ≤ 130 خط)
    │   ├── g7-7-2-rules.ts                                    (قدم ۲ — ایجاد: ۳ کد خطای g7-7-2 با نردبان ۳پله‌ای + بازآموزی فلش مقایسه‌ای فارسی/انگلیسی آدرس با خلوص LTR؛ ≤ 145 خط)
    │   ├── g7-7-2-items.ts                                    (قدم ۲ — ایجاد: ۸ تمرین مرحله‌بندی‌شده در ۳ قالب با پوشش تست‌های منبع L7، اولویت دستوری و کادر استدلال/اطمینان؛ ≤ 180 خط)
    │   ├── g7-7-2-extra-items.ts                              (قدم ۲ — ایجاد: ۲ تمرین تقویتی کوتاه پس از بازآموزی + ۲ تمرین انتقالی [804-2901 و 12 Ferdowsi Street]؛ ≤ 110 خط)
    │   └── g7-7-2.ts                                          (قدم ۲ — ایجاد: متادیتا، پیش‌نیاز g7-3-1، تشخیصی ۲سؤالی، ۳ مثال منبع + تکمیلی، مسیر ابهام و بازیابی ۲بخشی؛ ≤ 130 خط)
    └── __tests__/
        ├── phone-numbers-and-addresses-retrieval.test.ts      (قدم ۱ — ایجاد: تست تطابق مثال‌های ص ۹۶، هر ۳ تشخیص‌گر خطا، رفتار آموزشی zero/O، بازیابی ۲بخشی و سقف خطوط؛ ≤ 170 خط)
        ├── g7-7-2.test.ts                                     (قدم ۲ — ایجاد: تست رجیستری، انطباق ص ۹۶ و ۳ تست منبع L7، اولویت دستوری بر املایی، بازآموزی، چرخهٔ ۶مرحله‌ای، نشست کامل و سقف خطوط؛ ≤ 185 خط)
        └── grade-7-studio-guard.test.ts / grade-7-part2-studio-guard.test.ts (قدم ۳ — ثبت گارد استور، ایزولاسیون g7-8-1/grade-8/collocations و کنترل سقف خطوط کل فایل‌های g7-7-2؛ ≤ 175 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | تحلیلگر خالص شماره تلفن و آدرس (`phone-numbers-and-addresses.ts`)، بررسی‌کنندهٔ بازیابی ۲بخشی و ثبت در زیربرل‌های `part2` | Domain / Pure Logic | `phone-numbers-and-addresses.ts`, `retrieval-phone-numbers-and-addresses.ts`, ویرایش کمینهٔ `*-part2.ts` + تست واحد | زیربرل‌های `part2` | تکمیل‌شده ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `grade-7:g7-7-2` (پوشش ۳ تست منبع L7 + الگوی «پلاک + نام خیابان + Street + محله/شهر» + `O` برای صفر + ۳ کد خطا) و ثبت در `grade-7-topics-part2.ts` | Content / Data | `g7-7-2-special-case.ts`, `rules`, `items`, `extra-items`, `g7-7-2.ts`, ویرایش `grade-7-topics-part2.ts` + تست واحد | قدم ۱ | تکمیل‌شده ✅ |
| **قدم ۳** | گارد استور، ایزولاسیون `g7-8-1` و کنترل سقف خطوط فایل‌های `g7-7-2` بدون تغییر UI | Integration / Guard | به‌روزرسانی گارد استور پایه هفتم (استقلال `g7-7-2`، ایزولاسیون `g7-8-1`/`grade-8`/`collocations` و کنترل خطوط) + راستی‌آزمایی تمام تست‌ها | قدم ۱ و ۲ | تکمیل‌شده ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره، موبایل `390×844` و ایزولاسیون `g7-8-1`) و تیک سند جامع | QA / Verification | ممیزی زندهٔ کرومیوم روی `/?book=grade-7&view=grammar` (`g7-7-2` و `g7-8-1`)، `6/6` تیک بازیابی، `0px` سرریز، `eslint` `0` خطا و تیک ردیف `g7-7-2` در سند جامع | قدم ۳ | تکمیل‌شده ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** تحلیلگر `Phone Numbers & Addresses`، بازیابی ۲بخشی `g7-7-2` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `grade-7:g7-7-2` و ثبت در `grade-7-topics-part2` (`Content & Registry`)
- [x] **قدم ۳:** گارد استور، ایزولاسیون `g7-8-1` و سقف خطوط (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: تحلیلگر `Phone Numbers & Addresses`، بازیابی ۲بخشی `g7-7-2` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)

**هدف:** ساخت ماژول تحلیلگر خالص صفحه ۹۶ (`phone-numbers-and-addresses.ts`) با ثابت‌های دقیق ۳ مثال منبع، فهرست واژه‌های تک‌رقمی `0..9` (با اولویت `O / oh` و یادآوری آموزشی برای `zero`)، تشخیص هر ۳ کد خطای اختصاصی (`reading-phone-as-multi-digit`، `persian-address-order` و `street-before-name`) بدون مثبت کاذب، پیاده‌سازی بررسی‌کنندهٔ آفلاین تمرین بازیابی ۲بخشی (یک آدرس انگلیسی تازه و خوانش تک‌رقمی یک شماره تلفن ۷رقمی شامل صفر) (`retrieval-phone-numbers-and-addresses.ts`) و اتصال کمینه در زیربرل‌های `part2` بدون هیچ دست‌کاری در سه بشکهٔ قفل‌شده و بدون وابستگی به React/DOM.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts` *(سقف ≤ ۴۵ خط)*
  - افزودن ۲ حالت هدف بازیابی `g7-7-2` به `Grade7Part2RetrievalTargetTense`:
    `"g7-7-2-english-address-order" | "g7-7-2-seven-digit-phone-with-zero"`.
- [x] **ایجاد:** `src/lib/grammar-practice/phone-numbers-and-addresses.ts` *(سقف ≤ ۱۵۵ خط)*
  - ثابت‌های خالص منبع (منطبق عینی با `src/data/grade-7/grammar.ts` خطوط ۷۸۵–۷۹۸):
    - `TEXTBOOK_G7_7_2_PHONE_EXAMPLES`:
      1. `{ digits: "433-7851", reading: "four – three – three – seven – eight – five – one" }`
      2. `{ digits: "6503-86074", reading: "six – five – O – three – eight – six – O – seven – four" }`
    - `TEXTBOOK_G7_7_2_ADDRESS_EXAMPLE`: `"15 Shahid Hakim Street, Manzarieh."`.
    - `PHONE_SINGLE_DIGIT_WORDS`: `["o", "oh", "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]`.
  - توابع تشخیص خالص برای هر ۳ کد خطا (بدون مثبت کاذب روی آدرس‌ها و شماره‌های سالم):
    - `detectMultiDigitPhoneReadingError(text)` (`g7-7-2-reading-phone-as-multi-digit`: تشخیص واژه‌های چندرقمی مانند `ten..nineteen`, `twenty..ninety`, `hundred`, `thousand` در خوانش شماره تلفن).
    - `detectPersianAddressOrderError(text)` (`g7-7-2-persian-address-order`: تشخیص قرارگیری شماره پلاک در انتها یا نبود عدد پلاک در ابتدای آدرس انگلیسی مانند `Manzarieh, Shahid Hakim Street, 15`, `Shiraz, Hafez Street, 28`, `Tehran, 12 Ferdowsi Street`).
    - `detectStreetBeforeNameError(text)` (`g7-7-2-street-before-name`: تشخیص قرار گرفتن `Street` بلافاصله پیش از نام خیابان مانند `Street Shahid Hakim`, `15 Street Hakim, Manzarieh.`, `28 Street Hafez, Shiraz.`).
  - تحلیلگرهای بازیابی ۲بخشی (دقیقاً مطابق خط ۱۳۱۹ سند بالادستی):
    - `analyzeEnglishAddressSentence(text)`: بررسی (۱) آغاز آدرس با شماره پلاک عددی (ترتیب کوچک به بزرگ، نه ترتیب فارسی)، (۲) حضور نام خیابان و سپس کلمهٔ `Street` (نه `Street` قبل از نام خیابان)، (۳) حضور نام محله یا شهر پس از `Street` (مانند `24 Azadi Street, Tehran.` یا `12 Ferdowsi Street, Shiraz.`).
    - `analyzeSevenDigitPhoneReading(text)`: بررسی (۱) خوانش تک‌رقمی بدون هیچ عدد چندرقمی (`twenty..ninety`, `hundred`)، (۲) وجود دقیقاً ۷ واژهٔ رقم انگلیسی (با نادیده‌گرفتن خط تیره و ویرگول)، (۳) حضور حداقل یک صفر خوانده‌شده با `O / oh` (در صورت استفاده از `zero` پیام یادآوری آموزشی کتاب دربارهٔ ترجیح `O` نمایش داده می‌شود).
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-phone-numbers-and-addresses.ts` *(سقف ≤ ۱۵۵ خط)*
  - تابع خالص `checkPhoneNumbersAndAddressesRetrievalSentence(sentence, lower, field, disclaimerFa)`:
    1. **`g7-7-2-english-address-order` (نوشتن یک آدرس خیالی تازه به سبک انگلیسی مانند `24 Azadi Street, Tehran.` یا `12 Ferdowsi Street, Shiraz.`):**
       - چک ۱: شروع آدرس با شماره پلاک (ترتیب کوچک به بزرگ، بدون ترتیب فارسی).
       - چک ۲: قرارگیری `Street` دقیقاً پس از نام خیابان (نه `Street` پیش از نام).
       - چک ۳: ذکر نام محله یا شهر در انتهای آدرس پس از خیابان.
    2. **`g7-7-2-seven-digit-phone-with-zero` (خواندن یک شماره تلفن ۷رقمی شامل صفر مانند `eight - O - four - two - nine - O - one`):**
       - چک ۱: خوانش تک‌به‌تک ارقام بدون اعداد دو یا سه‌رقمی (`twenty..ninety`).
       - چک ۲: کامل بودن شمار ۷ رقم به حروف انگلیسی.
       - چک ۳: بیان عدد صفر در شماره تلفن با `O / oh` (یا یادآوری ترجیح `O` در صورت نوشتن `zero`).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-7-part2.ts` *(سقف ≤ ۴۵ خط)*
  - ایمپورت `checkPhoneNumbersAndAddressesRetrievalSentence` و افزودن `["g7-7-2-", checkPhoneNumbersAndAddressesRetrievalSentence]`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/phone-numbers-and-addresses-retrieval.test.ts` *(سقف ≤ ۱۷۰ خط)*
  - آزمون تطابق عینی ۳ مثال صفحه ۹۶ با `src/data/grade-7/grammar.ts` (خطوط ۷۸۵–۷۹۸)، هر ۳ تشخیص‌گر خطا بدون مثبت کاذب، هر ۲ محور بازیابی از طریق دیسپچر `grade-7` (`24 Azadi Street, Tehran.` + `eight - O - four - two - nine - O - one` و رفتار آموزشی `zero` در برابر `Tehran, Azadi Street, 24.`, `24 Street Azadi, Tehran.`, `eighty four twenty nine O one`, شمارهٔ ناقص و ورودی خالی)، نبود بک‌تیک خام و کنترل سقف خطوط و نبود React/DOM.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین + تست جدید `phone-numbers-and-addresses-retrieval.test.ts` (`۴` تست) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی از سقف خود و `۱۹۰` خط عبور نکند، سه بشکهٔ قفل‌شدهٔ پایه هفتم دست‌نخورده بمانند و `eslint` با `۰` خطا عبور کند.

> **ممیزی قدم ۱ (`۲۰۲۶-۱۲-۱۶`):** تحلیلگر دامنه و بررسی‌کنندهٔ بازیابی ۲بخشی پیاده‌سازی و در زیربرل‌های `part2` ثبت شد (`retrieval-target-types-grade-7-part2.ts` = ۱۵ خط، `phone-numbers-and-addresses.ts` = ۱۲۸ خط، `retrieval-phone-numbers-and-addresses.ts` = ۱۱۵ خط، `retrieval-grade-7-part2.ts` = ۲۹ خط، `phone-numbers-and-addresses-retrieval.test.ts` = ۱۰۶ خط)؛ ۴ تست واحد اختصاصی با `۰` خطای ESLint سبز شدند و سه بشکهٔ قفل‌شدهٔ پایه هفتم دست‌نخورده ماندند.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `grade-7:g7-7-2` و ثبت در `grade-7-topics-part2` (`Content & Registry`)

**هدف:** تدوین کامل بستهٔ تمرینی مبحث `grade-7:g7-7-2` مطابق تمام بندهای سند بالادستی (خطوط ۱۲۵۵–۱۳۲۲)، صفحه ۹۶ جزوه و ۳ تست منبع درس ۷ (`questions-lesson-7.ts` خطوط ۳۰، ۳۱ و ۳۳) — شامل تشخیصی ۲سؤالی، ۳ مثال منبع + مثال‌های تکمیلی وفادار به الگوی «پلاک + نام خیابان + Street + محله/شهر»، هر ۳ کد خطای اختصاصی با نردبان ۳پله‌ای و اولویت خطای دستوری بر املایی، چرخهٔ ۶مرحله‌ای مورد ویژهٔ تلفظ صفر با `O` و ترتیب معکوس آدرس انگلیسی، کارت بازآموزی فلش مقایسه‌ای ترتیب فارسی در برابر انگلیسی (با خلوص کامل LTR)، ۸ تمرین مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با کادر استدلال/اطمینان (`reasoningQuestionFa` + `reasoningChoicesFa` روی `q3` و `q8`)، تمرین‌های تقویتی/انتقالی و بازیابی ۲بخشی — و ثبت در `grade-7-topics-part2.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-7-2-special-case.ts` *(سقف ≤ ۱۳۰ خط)*
  - صادرات `G7_7_2_SPECIAL_CASE` (`id: "g7-7-2-sc-zero-as-o-and-reversed-address"`) — چرخهٔ ۶مرحله‌ای مورد ویژه دقیقاً مطابق خطوط ۱۳۰۱–۱۳۰۷ سند بالادستی (**منبع‌دار — خط ۷۸۶ و ۷۹۲ جزوه: تلفظ صفر به‌صورت `O` در شماره تلفن + ترتیب کاملاً معکوس آدرس نسبت به فارسی**):
    - گام ۱ (قاعدهٔ عمومی): عدد `0` در شمارش عادی `zero` خوانده می‌شود و در فارسی آدرس از کل (محله/شهر) به جزء (پلاک) نوشته می‌شود.
    - گام ۲ (شرط ویژه): در شماره تلفن انگلیسی طبق کتاب درسی هر رقم جدا خوانده می‌شود و به جای `zero` حرف `O` («اُ») می‌آید؛ در آدرس انگلیسی نیز ترتیب دقیقاً برعکس فارسی از پلاک به خیابان (`... Street`) و سپس محله/شهر است.
    - گام ۳ (مثال‌های مقایسه‌ای — خالص LTR):
      - `6503 -> six - five - O - three` ↔ `NOT sixty-five zero three`
      - `15 Shahid Hakim Street, Manzarieh.` ↔ `NOT Manzarieh, Street Shahid Hakim, 15`
    - گام ۴ (تشخیص — `mcq` دقیقاً مطابق خط ۱۳۰۵ سند بالادستی برای `309-5012`): خوانش تلفنی انگلیسی شمارهٔ `309-5012` کدام است؟ ← `three – O – nine – five – O – one – two` (`thirty-nine – fifty – twelve` و `three hundred nine – fifty – twelve` ← `g7-7-2-reading-phone-as-multi-digit`؛ `three – zero – ninety – five – O – twelve` ← `g7-7-2-reading-phone-as-multi-digit`).
    - گام ۵ (راهنمای متمرکز): در شماره تلفن هر رقم جدا خوانده می‌شود (`3, 0, 9, 5, 0, 1, 2`) و هر صفر به `O` تبدیل می‌شود؛ در آدرس انگلیسی نیز ابتدا پلاک، سپس نام خیابان + `Street` و در پایان محله/شهر می‌آید.
    - گام ۶ (۲ تمرین تثبیت در بافت تازه — دقیقاً مطابق خط ۱۳۰۷ سند بالادستی: مرتب‌سازی `Tehran / 12 / Ferdowsi Street` و خوانش شمارهٔ منبع `6503`):
      - `g7-7-2-sc1-c1` (`word-order`): مرتب‌سازی اجزای آدرس `wordBank: ["Tehran.", "Street,", "Ferdowsi", "12"]` ← `["12 Ferdowsi Street, Tehran.", "12 Ferdowsi Street, Tehran"]`.
      - `g7-7-2-sc1-c2` (`fill-blank`): خوانش تک‌رقمی شمارهٔ `6503` با حروف انگلیسی (با `O` برای صفر) ← `["six five O three", "six - five - O - three", "six five oh three", "six - five - oh - three", "six five zero three"]` (`sixty-five O three`, `sixty five O three`, `sixty-five zero three` ← `g7-7-2-reading-phone-as-multi-digit`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-7-2-rules.ts` *(سقف ≤ ۱۴۵ خط)*
  - هر ۳ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای (بدون بک‌تیک خام در متن‌های فارسی):
    1. `g7-7-2-reading-phone-as-multi-digit`
    2. `g7-7-2-persian-address-order`
    3. `g7-7-2-street-before-name`
  - تعریف `G7_7_2_REMEDIATION` (`triggerAfterConsecutive: 2` — دقیقاً مطابق خط ۱۳۱۸ سند بالادستی: فلش مقایسه‌ای ترتیب فارسی در برابر انگلیسی آدرس + خوانش تک‌رقمی شماره تلفن با `O`):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری خالص LTR):**
      1. `۱. ترتیب آدرس انگلیسی (کوچک به بزرگ — برعکس فارسی)`: `[Number] -> [Street Name + Street] -> [Area/City]` | `15 Shahid Hakim Street, Manzarieh.`
      2. `۲. جایگاه واژهٔ Street (همیشه بعد از نام خیابان)`: `[Street Name] + Street (NOT Street + Name)` | `Azadi Street / Hafez Street`
      3. `۳. خوانش شماره تلفن (یک‌به‌یک و صفر = O)`: `[digit] - [digit] - O - [digit]` | `6503 -> six - five - O - three`
    - **`comparisonRows` (۳ ردیف تقابلی خالص LTR):**
      1. ترتیب کوچک به بزرگ در انگلیسی: `15 Shahid Hakim Street, Manzarieh.` ↔ `NOT Manzarieh, Shahid Hakim Street, 15`
      2. قرارگیری `Street` پس از نام خیابان: `28 Hafez Street, Shiraz.` ↔ `NOT 28 Street Hafez, Shiraz.`
      3. خوانش تک‌رقمی شماره تلفن و `O` برای صفر: `433 -> four - three - three / 0 -> O` ↔ `NOT four thirty-three`
    - **`reinforcementItemIds`:** `["g7-7-2-ref-1", "g7-7-2-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-7-2-items.ts` *(سقف ≤ ۱۸۰ خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با پوشش هر ۳ تست مستقیم درس ۷، اولویت خطای دستوری بر املایی و کادر استدلال/اطمینان:**
    1. `g7-7-2-q1` (`easy` · `mcq` · `textbook` — خط ۳۰ منبع درس ۷): شمارهٔ تلفن `433-7851` چگونه خوانده می‌شود؟ ← `four three three, seven eight five one` (`four thirty-three, seventy-eight fifty-one`، `fourteen thirty-three, seven eight fifty-one` و `four three three, seventeen eighty-five one` ← `g7-7-2-reading-phone-as-multi-digit`).
    2. `g7-7-2-q2` (`easy` · `mcq` · `textbook` — خط ۳۱ منبع درس ۷): در خواندن شماره تلفن، عدد صفر معمولاً به‌جای `zero` چگونه تلفظ می‌شود؟ ← `oh (O)` (`double zero`، `hundred` و `thirty` ← `g7-7-2-reading-phone-as-multi-digit`).
    3. `g7-7-2-q3` (`easy` · `mcq` · `textbook` — خط ۳۳ منبع درس ۷ + **کادر استدلال و اطمینان دقیق خط ۱۳۱۷ با `reasoningQuestionFa` و `reasoningChoicesFa`:** «چرا در آدرس انگلیسی عدد 15 را در ابتدای جمله گذاشتیم و Street را بعد از نام خیابان آوردیم؟»): کدام آدرس به سبک انگلیسی (از کوچک به بزرگ) نوشته شده است؟ ← `15 Shahid Hakim Street, Manzarieh.` (`Manzarieh, 15 Shahid Hakim Street.` و `Manzarieh Street, 15 Shahid Hakim.` ← `g7-7-2-persian-address-order`؛ `Street Shahid Hakim 15, Manzarieh.` ← `g7-7-2-street-before-name`).
    4. `g7-7-2-q4` (`medium` · `mcq` · `supplementary` — **تلهٔ ۳گانهٔ `g7-7-2-persian-address-order` برای فعال‌سازی کارت بازآموزی**): کدام گزینه آدرس «تهران، خیابان آزادی، پلاک ۲۴» را به ترتیب درست انگلیسی نوشته است؟ ← `24 Azadi Street, Tehran.` (`Tehran, Azadi Street, 24.`، `Tehran, 24 Azadi Street.` و `Azadi Street, Tehran, 24.` ← `g7-7-2-persian-address-order`).
    5. `g7-7-2-q5` (`medium` · `word-order` · `textbook` — متوسط دقیق خط ۱۳۱۰ روی مثال منبع): `wordBank: ["Manzarieh.", "Street,", "Shahid Hakim", "15"]` ← `["15 Shahid Hakim Street, Manzarieh.", "15 Shahid Hakim Street, Manzarieh"]`.
    6. `g7-7-2-q6` (`medium` · `fill-blank` · `supplementary` — متوسط خط ۱۳۱۰ تبدیل شمارهٔ ۵رقمی دارای دو صفر `80420` به حروف تک‌رقمی + **اولویت خطای دستوری بر املایی روی `eighty` و `twenty`**): شمارهٔ `80420` را رقم‌به‌رقم به حروف انگلیسی بنویس (برای صفر از `O` استفاده کن): ← `["eight O four two O", "eight - O - four - two - O", "eight oh four two oh", "eight - oh - four - two - oh", "eight zero four two zero"]` (`eighty four twenty`, `eighty-four twenty`, `eight O four twenty` ← `g7-7-2-reading-phone-as-multi-digit`).
    7. `g7-7-2-q7` (`hard` · `fill-blank` · `supplementary` — **دشوار دقیق خط ۱۳۱۱: ترجمهٔ آدرس «شیراز، خیابان حافظ، پلاک ۲۸» به انگلیسی** + اولویت دستوری روی ترتیب فارسی و `Street` قبل از اسم): آدرس «شیراز، خیابان حافظ، پلاک ۲۸» را به انگلیسی بنویس: ← `["28 Hafez Street, Shiraz.", "28 Hafez Street, Shiraz"]` (`Shiraz, Hafez Street, 28`, `Shiraz, Hafez Street, 28.`, `Shiraz, 28 Hafez Street.` ← `g7-7-2-persian-address-order`؛ `28 Street Hafez, Shiraz`, `28 Street Hafez, Shiraz.` ← `g7-7-2-street-before-name`).
    8. `g7-7-2-q8` (`hard` · `mcq` · `textbook` — دشوار ترکیبی روی مثال شماره تلفن منبع دارای دو صفر `6503-86074` + **کادر استدلال و اطمینان**): خوانش دقیق شماره تلفن `6503-86074` مطابق کتاب درسی کدام است؟ ← `six – five – O – three – eight – six – O – seven – four` (`sixty-five – O – three – eighty-six – O – seventy-four`، `six – five – O – three – eight – six – seventy-four` و `sixty-five – three – eighty-six – seventy-four` ← `g7-7-2-reading-phone-as-multi-digit`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-7-2-extra-items.ts` *(سقف ≤ ۱۱۰ خط)*
  - **۲ تمرین تقویتی کوتاه (Reinforcement) پس از بازآموزی ترتیب آدرس:**
    - `g7-7-2-ref-1` (`mcq` · `supplementary`): معادل انگلیسی «اصفهان، خیابان بهار، پلاک ۸» کدام است؟ ← `8 Bahar Street, Isfahan.` (`Isfahan, Bahar Street, 8.` و `Isfahan, 8 Bahar Street.` ← `g7-7-2-persian-address-order`؛ `8 Street Bahar, Isfahan.` ← `g7-7-2-street-before-name`).
    - `g7-7-2-ref-2` (`fill-blank` · `supplementary` — اولویت خطای دستوری روی `Tehran, Azadi Street, 24` و `24 Street Azadi, Tehran`): آدرس «تهران، خیابان آزادی، پلاک ۲۴» را به انگلیسی بنویس: ← `["24 Azadi Street, Tehran.", "24 Azadi Street, Tehran"]` (`Tehran, Azadi Street, 24`, `Tehran, Azadi Street, 24.` ← `g7-7-2-persian-address-order`؛ `24 Street Azadi, Tehran`, `24 Street Azadi, Tehran.` ← `g7-7-2-street-before-name`).
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳:**
    - `g7-7-2-tr-1` (`mcq` · `supplementary`): خوانش شماره تلفن `804-2901` کدام است؟ ← `eight – O – four – two – nine – O – one` (`eighty-four – twenty-nine – O – one`، `eight – O – four – twenty-nine – O – one` و `eight hundred four – two – nine – O – one` ← `g7-7-2-reading-phone-as-multi-digit`).
    - `g7-7-2-tr-2` (`mcq` · `supplementary`): کدام آدرس از نظر جایگاه `Street` و ترتیب واحدها کاملاً درست است؟ ← `12 Ferdowsi Street, Tehran.` (`12 Street Ferdowsi, Tehran.` ← `g7-7-2-street-before-name`؛ `Tehran, Ferdowsi Street, 12.` و `Ferdowsi Street, Tehran, 12.` ← `g7-7-2-persian-address-order`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-7-2.ts` *(سقف ≤ ۱۳۰ خط)*
  - متادیتا (`bookId: "grade-7"`, `lessonId: "g7-7-2"`, `lessonNumber: 7`)، پیش‌نیاز `g7-3-1` (اعداد ۰ تا ۹).
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق خطوط ۱۲۶۲–۱۲۶۳ سند بالادستی):
    1. «در انگلیسی عدد 43 در شماره تلفن را forty-three می‌خوانیم یا four – three؟» ← `four – three (ارقام شماره تلفن تک‌به‌تک خوانده می‌شوند)`.
    2. «در آدرس انگلیسی کدام واحد اول می‌آید: نام محله یا شماره پلاک؟» ← `شماره پلاک (از کوچک‌ترین واحد به بزرگ‌ترین واحد)`.
  - **مثال‌های منبع (`origin: "textbook"` — پوشش کامل ۳ مثال صفحه ۹۶) + مثال‌های تکمیلی (`origin: "supplementary"`):**
    - `433-7851 -> four - three - three - seven - eight - five - one` / `6503-86074 -> six - five - O - three - eight - six - O - seven - four` / `15 Shahid Hakim Street, Manzarieh.` — `textbook`
    - `804-2901 -> eight - O - four - two - nine - O - one` / `24 Azadi Street, Tehran.` — `supplementary`
  - **مسیر ابهام (`ambiguousFallbackFa`):** یادآوری ۲ اصل خط ۱۳۱۶ (۱. شماره تلفن رقم‌به‌رقم و صفر به‌شکل `O`، ۲. آدرس انگلیسی از پلاک به نام خیابان + `Street` و در آخر محله/شهر).
  - **پیکربندی تمرین بازیابی ۲بخشی (`retrievalPrompt` — دقیقاً مطابق خط ۱۳۱۹ سند بالادستی):**
    1. `g7-7-2-ret-address` (`g7-7-2-english-address-order`): نوشتن یک آدرس خیالی تازه به ترتیب انگلیسی (مانند `24 Azadi Street, Tehran.` یا `12 Ferdowsi Street, Shiraz.`).
    2. `g7-7-2-ret-phone` (`g7-7-2-seven-digit-phone-with-zero`): نوشتن خوانش تک‌رقمی یک شماره تلفن ۷رقمی شامل صفر با `O` (مانند `eight - O - four - two - nine - O - one`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true }` (دقیقاً مطابق خط ۱۳۲۰ سند بالادستی: حداقل ۴ پاسخ درست شامل هر دو بخش شماره تلفن و آدرس).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-7-topics-part2.ts` *(سقف ≤ ۳۵ خط)*
  - افزودن ایمپورت `G7_7_2_TOPIC` و ثبت در `GRADE_7_PART2_TOPICS`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g7-7-2.test.ts` *(سقف ≤ ۱۸۵ خط)*
  - آزمون رجیستری و ایزولاسیون `g7-8-1` / `grade-8` / `collocations`، انطباق ص ۹۶ و ۳ تست منبع L7، **اولویت خطای دستوری بر خطای املایی** (`eighty four twenty` روی `q6`، `Shiraz, Hafez Street, 28` و `28 Street Hafez, Shiraz` روی `q7`، `Tehran, Azadi Street, 24` و `24 Street Azadi, Tehran` روی `ref-2`، `sixty-five O three` روی `sc1-c2` → `grammar-error` نه `spelling-mistake`!)، هر ۳ کد خطا + مسیر ابهام امن (`"banana"` → `ambiguous`)، خلوص LTR و `۰` بک‌تیک خام، وجود `reasoningQuestionFa` و `reasoningChoicesFa` روی `q3` و `q8`، نشست کامل (تشخیصی، بازآموزی فلش ترتیب آدرس، چرخهٔ ۶مرحله‌ای `309-5012` و `12 Ferdowsi Street, Tehran.` با گام ۵، بازیابی ۲بخشی با `۶ / ۶` چک) و کنترل سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] تمام تست‌های واحد پیشین + تست جامع `g7-7-2.test.ts` (`۴` تست) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از سقف خود و `۱۹۰` خط خام نداشته باشد، `topics/grade-7-topics.ts` دست‌نخورده بماند و `src/data/grade-7/*`، `src/components/book/grammar/*` و فایل‌های هستهٔ موتور کاملاً دست‌نخورده بمانند.

> **ممیزی قدم ۲ (`۲۰۲۶-۱۲-۱۶`):** بستهٔ کامل مبحث `grade-7:g7-7-2` تولید و ثبت شد (`g7-7-2-special-case.ts` = ۱۰۸ خط، `g7-7-2-rules.ts` = ۱۰۶ خط، `g7-7-2-items.ts` = ۱۶۸ خط، `g7-7-2-extra-items.ts` = ۱۰۴ خط، `g7-7-2.ts` = ۱۰۷ خط، `grade-7-topics-part2.ts` = ۲۳ خط، `g7-7-2.test.ts` = ۱۷۴ خط)؛ تمام تست‌ها با اولویت خطای دستوری بر املایی، خلوص LTR و صفر بک‌تیک خام عبور کردند.

---

### قدم ۳: گارد استور، ایزولاسیون `g7-8-1` و سقف خطوط (`Integration Guard`)

**هدف:** بدون هیچ تغییری در کامپوننت‌های UI و بدون دست‌کاری `grammar-studio-upgrade.test.ts`، ثبت گارد استور برای `grade-7:g7-7-2` (در `grade-7-part2-studio-guard.test.ts` با سقف `≤ ۱۶۵` خط یا `grade-7-studio-guard.test.ts` در صورت جا داشتن زیر `۱۷۵` خط) جهت تضمین استقلال ذخیره‌سازی `practiceProgressByBook["grade-7"]["g7-7-2"]` از مباحث پیشین و `completedByBook`، انتقال کلید ایزولاسیون به **`grade-7:g7-8-1`** (آخرین مبحث پایه هفتم) همراه با `grade-8:g8-0-1` و `collocations:colloc-g-1`، و کنترل خودکار سقف خطوط و خلوص TypeScript برای تمام فایل‌های `g7-7-2`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش / ایجاد گارد استور بخش دوم:** `src/lib/grammar-practice/__tests__/grade-7-studio-guard.test.ts` *(حفظ سقف ≤ ۱۷۵ خط)* و در صورت عبور از سقف، تفکیک به `src/lib/grammar-practice/__tests__/grade-7-part2-studio-guard.test.ts` *(سقف ≤ ۱۶۵ خط)*
  - تأیید ثبت `g7-7-2` و ایزولاسیون `grade-7:g7-8-1`، `grade-8:g8-0-1` و `collocations:colloc-g-1`.
  - آزمون استقلال رکورد `practiceProgressByBook["grade-7"]["g7-7-2"]` از سایر مباحث و `completedByBook["grade-7"]`.
  - کنترل خودکار سقف خطوط خام (`≤ cap && ≤ ۱۹۰`) و نبود ایمپورت `react` / `document` / `window` برای تمام فایل‌های `g7-7-2` و زیربرل‌های `part2`.

**معیار پذیرش قدم ۳:**
- [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts`) با `۰` شکست.
- [x] اجرای `eslint` روی تمام فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار، بدون تغییر در UI و منابع کتاب.

> **ممیزی قدم ۳ (`۲۰۲۶-۱۲-۱۶`):** گارد استور `grade-7-part2-studio-guard.test.ts` (۱۵۱ خط `<= 165`) و تست‌های `g7-5-3`/`g7-6-1`/`g7-7-1` به ایزولاسیون `g7-8-1` منتقل شدند؛ اجرای هم‌زمان تمام ۴۶۰ تست واحد با نتیجهٔ `460 / 460` سبز و ESLint با `۰` خطا/هشدار به پایان رسید.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری دومین و آخرین مبحث درس ۷ پایه هفتم (`grade-7:g7-7-2`) در مرورگر واقعی کرومیوم (دسکتاپ `1440×900` تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق کارت بازآموزی فلش ترتیب فارسی در برابر انگلیسی آدرس، کادر استدلال/اطمینان روی `q3` و `q8`، اولویت خطای دستوری بر املایی در جای‌خالی (`eighty four twenty` روی `q6`، `Shiraz, Hafez Street, 28` و `28 Street Hafez, Shiraz` روی `q7`، `Tehran, Azadi Street, 24` روی `ref-2` و `sixty-five O three` روی `sc1-c2`)، چیدمان `15 Shahid Hakim Street, Manzarieh.` روی `q5` و `12 Ferdowsi Street, Tehran.` روی `sc1-c1`، چرخهٔ ۶مرحله‌ای `O` و ترتیب آدرس (شامل گام ۵)، بازیابی ۲بخشی (`۶ / ۶` چک سبز)، ماندگاری پیشرفت پس از Reload (`تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-8-1`، سپس تیک‌زدن سند جامع و ثبت گزارش‌های ممیزی.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام تست‌های واحد در `src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts`.
  - [x] تأیید سقف `≤ cap && ≤ ۱۹۰` خط خام برای تمام فایل‌های جدید/ویرایش‌شده و دست‌نخوردگی کامل `src/data/grade-7/*` و `src/components/book/grammar/*`.
  - [x] اجرای `eslint` روی تمام فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (دسکتاپ `1440×900` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-7&view=grammar` ← تأیید نمایش شمارنده‌های آغازین و ایزوله‌بودن کامل مبحث ثبت‌نشدهٔ `g7-8-1` (`0` پنل تمرین ساختاریافته روی `g7-8-1`).
  - [x] انتخاب `g7-7-2` (`شماره تلفن و آدرس`) و عبور کامل از جریان `[data-grammar-practice-panel="g7-7-2"]`:
    - بررسی تشخیصی ۲سؤالی آغازین (`four – three` و `شماره پلاک`) ← ورود به تمرین‌ها.
    - حل `q1` (`four three three, seven eight five one`)، `q2` (`oh (O)`) و `q3` (`15 Shahid Hakim Street, Manzarieh.` + تأیید نمایش کادر «بررسی اختیاری استدلال و اطمینان») ← ایجاد ۲ خطای پیاپی `g7-7-2-persian-address-order` روی `q4` برای فعال‌سازی **کارت بازآموزی ترتیب آدرس** ← تکمیل `ref-1` (`8 Bahar Street, Isfahan.`) و `ref-2` (آزمون خطای عمدی `Tehran, Azadi Street, 24` به‌عنوان خطای دستوری، سپس `24 Azadi Street, Tehran.`) ← حل `q5` (چیدمان `15 Shahid Hakim Street, Manzarieh.`)، `q6` (آزمون `eighty four twenty`، سپس `eight O four two O`)، `q7` (آزمون `28 Street Hafez, Shiraz`، سپس `28 Hafez Street, Shiraz.`) و `q8` (`six – five – O – three – eight – six – O – seven – four` + کادر استدلال/اطمینان).
    - عبور از چرخهٔ ۶مرحله‌ای مورد ویژه (خطای عمدی در گام ۴ ← گام ۵ راهنمای متمرکز ← اصلاح `three – O – nine – five – O – one – two` ← تکمیل `sc1-c1` با چیدمان `12 Ferdowsi Street, Tehran.` و `sc1-c2` با آزمون `sixty-five O three` و سپس `six five O three`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` و بررسی آفلاین بازیابی ۲بخشی (`۶ / ۶` چک سبز برای `24 Azadi Street, Tehran.` و `eight - O - four - two - nine - O - one`).
    - بارگذاری مجدد صفحه و تأیید ماندگاری `تمرین: ۱/۲۱` و برچسب `تسلط در تمرین` روی `g7-7-2` (مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-8-1`.
  - [x] بازبینی بصری اسکرین‌شات‌های دسکتاپ روشن/تیره و موبایل `390×844`: خوانایی کامل فارسی RTL و انگلیسی خالص LTR (بدون بک‌تیک خام)، `0px` سرریز افقی و `0` خطای کنسول/صفحه (و پاک‌سازی کامل `.qa-tmp`).
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `g7-7-2` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) (خط ۸۸) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **ممیزی نهایی قدم ۴ (`۲۰۲۶-۱۲-۱۶`):** ممیزی زندهٔ کرومیوم روی `/?book=grade-7&view=grammar` بدون هیچ خطای کنسول یا صفحه و با `0px` سرریز افقی در دسکتاپ `1440×900` (روشن/تیره) و موبایل `390×844` انجام شد؛ تمام اسکرین‌شات‌ها بازبینی، `.qa-tmp` پاک‌سازی و ردیف `g7-7-2` در سند جامع تیک زده شد. (مبحث آمادهٔ بعدی: `g7-8-1` — پیشنهاد دادن.)
