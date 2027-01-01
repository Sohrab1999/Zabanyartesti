# نقشهٔ راه اجرایی مبحث `[g7-7-1]` — بیان ساعت (`Telling the Time`)

> **پایه / کتاب / درس:** پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۷ (صفحه ۹۵ جزوه — **نوزدهمین مبحث پایه هفتم `۱۹ / ۲۱`** و **اولین مبحث درس ۷**)  
> **شناسهٔ مبحث:** `g7-7-1` (کلید سراسری رجیستری: `grade-7:g7-7-1`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۴ (`2026-12-14`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۱، ردیف `g7-7-1`، خط ۸۷)*  
> - [`../grade-7__g7-0-1_to_g7-8-1.md`](../grade-7__g7-0-1_to_g7-8-1.md) *(خطوط ۱۱۸۲ تا ۱۲۵۱)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** زیرساخت کامل پایه هفتم و زیربرل‌های پایدار بخش دوم (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts`، `topics/grade-7-topics-part2.ts`) + پیش‌نیازهای آموزشی `g7-3-1` (اعداد ۱ تا ۵۹) و `g7-1-2` (`It's`) و موتور تمرین و UI یکپارچهٔ سیستم  
> **وضعیت اجرا:** تکمیل‌شده و ممیزی‌شده در مرورگر زنده و تست‌های واحد (`۴ / ۴` قدم تکمیل‌شده)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی یا بک‌اند اضافه نمی‌شود؛ ارزیابی چندگزینه‌ای، جای‌خالی تبدیل ساعت دیجیتال به هر دو روش `past/to` و خواندن مستقیم و تبدیل معکوس به عدد (`4:40`) با پذیرش هم‌زمان `quarter` (متن منبع) و `a quarter` (استاندارد رایج) و نادیده‌گرفتن خط تیره در `twenty-five / forty-five` و **اولویت خطای دستوری بر خطای املایی** روی `twenty to four`, `forty to five`, `ten to ten`, `fifty to eleven`, `quarter to seven`, `seven forty-five o'clock`, `5:40`, `4:20`، مرتب‌سازی عبارت ساعت (`It's quarter past two.`)، تشخیص ۴ کد خطا و بررسی ساختاری بازیابی ۳زمانه (`3:15`, `8:30`, `9:40` به هر دو روش) به‌صورت خالص در TypeScript انجام می‌شوند.
2. **دست‌نخوردگی کامل منابع کتاب، شفاف‌سازی `quarter / a quarter` و `o'clock` و پوشش تست‌های منبع درس ۷:**
   - فایل‌های `src/data/grade-7/grammar.ts` (خطوط ۷۲۶ تا ۷۶۷)، `src/data/grade-7/questions-lesson-7.ts`، `src/data/grade-7/book-meta.ts` و `src/data/grade-7/quiz-seed.ts` به هیچ وجه تغییر داده نمی‌شوند.
   - **شفاف‌سازی کمبود و تنوع منبع (خط ۱۲۵۰ سند بالادستی):**
     - در جدول صفحه ۹۵ `quarter past` بدون `a` (`It's quarter past two.`) آمده اما در تست خط ۲۸ درس ۷ `It's a quarter to eight.` به‌کار رفته است؛ پس در تمام بررسی‌کننده‌ها هر دو صورت `quarter` و `a quarter` پذیرفته می‌شوند.
     - واژهٔ `o'clock` در نکتهٔ عبارت‌های صفحه ساعت (خط ۷۵۱) آمده ولی مثال جمله‌ای ندارد؛ بنابراین `It's three o'clock.` با برچسب شفاف `supplementary` افزوده می‌شود.
   - **وضعیت کفایت منبع و پوشش تست‌های مرتبط درس ۷ (`src/data/grade-7/questions-lesson-7.ts`):**
     - خط ۲۳ منبع درس ۷: ساعت `۹:۱۵` (`It's quarter past nine.`)
     - خط ۲۴ منبع درس ۷: ساعت `۲:۳۰` (`It's half past two.`)
     - خط ۲۵ منبع درس ۷: ساعت `۶:۵۰` (`It's ten to seven.`)
     - خط ۲۶ منبع درس ۷: ساعت `۴:۴۰` (`It's twenty to five.`)
     - خط ۲۷ منبع درس ۷: ساعت `۱۰:۱۰` به روش دوم (`It's ten ten.`)
     - خط ۲۸ منبع درس ۷: ساعت `۷:۴۵` (`It's a quarter to eight.`)
     - جداول ۶جفتی منبع (`origin: "textbook"` — خطوط ۷۴۳–۷۶۴): `2:15`, `2:30`, `4:40`, `6:50`, `10:10`, `10:50` در هر دو روش `past/to` و خواندن مستقیم.
     - مثال‌های تکمیلی (`origin: "supplementary"`): `3:00 → It's three o'clock.`، `5:45 → It's quarter to six. / It's five forty-five.`، `8:25 → It's twenty-five past eight. / It's eight twenty-five.`.
3. **بهره‌برداری صفر‌تغییر از UI، فایل‌های هسته و سه بشکهٔ قفل‌شدهٔ پایه هفتم:**
   - هیچ تغییری در `src/components/book/grammar/*`، `types.ts`، `normalizer.ts`، `evaluator.ts`، `retrieval-target-types.ts`، `retrieval-dispatch.ts`، `registry.ts`، `src/lib/grammar-studio-upgrade.test.ts` و سه بشکهٔ قفل‌شدهٔ پایه هفتم (`retrieval-target-types-grade-7.ts`، `retrieval-grade-7.ts`، `topics/grade-7-topics.ts`) اعمال نمی‌شود.
   - ثبت‌های `g7-7-1` در سه زیربرل `part2` (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts` و `topics/grade-7-topics-part2.ts`) انجام می‌شوند.
   - **قانون خلوص LTR، کادر استدلال/اطمینان و پاکیزگی RTL:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn`، `rightFormulaEn`، `generalEn` و `specialEn` صرفاً شامل عبارت‌های خالص انگلیسی/ASCII خواهند بود؛ برای نمایش کادر «بررسی اختیاری استدلال و اطمینان» دقیقاً از `reasoningQuestionFa` و `reasoningChoicesFa` (مطابق قرارداد `feedback-and-reasoning.tsx`) روی `q3` و `q8` استفاده می‌شود؛ هیچ بک‌تیک خام `` ` `` در متن‌های فارسی قرار نمی‌گیرد و هیچ جای‌خالی پیشرو (`___`) درون گیومهٔ فارسیِ RTL قرار داده نمی‌شود.
4. **پوشش کامل ۴ کد خطای اختصاصی سند بالادستی (با اولویت خطای دستوری بر خطای املایی) + مسیر پاسخ مبهم ایمن:**
   - `g7-7-1-hour-not-incremented-with-to`: اضافه نکردن ۱ به ساعت هنگام استفاده از `to` در نیم‌ساعت دوم (`4:40 → twenty to four`, `6:50 → ten to six`, `10:50 → ten to ten`, `7:45 → quarter to seven`, `11:45 → quarter to eleven`).
   - `g7-7-1-minute-not-subtracted-with-to`: تفریق نکردن دقیقه از ۶۰ در روش `to` (`4:40 → forty to five`, `6:50 → fifty to seven`, `10:50 → fifty to eleven`, `7:45 → forty-five to eight`).
   - `g7-7-1-reversed-order-in-past-to`: آوردن ساعت پیش از دقیقه در روش `past/to` (`It's two past quarter.`, `It's two half past.`, `It's five to twenty.`, `It's eight to quarter.`).
   - `g7-7-1-mixing-two-methods`: ترکیب دو روش بیان ساعت (`It's four forty o'clock.`, `It's two half.`, `It's ten and ten.`, `It's past ten ten.`, `It's half to two.`).
   - با ثبت صریح این الگوها در `itemErrorRules` تمرین‌های `fill-blank`، موتور `evaluator.ts` پیش از Levenshtein آن‌ها را به‌عنوان `grammar-error` تشخیص می‌دهد نه `spelling-mistake`.
   - هر ورودی متنی غیرقابل‌تطبیق، بدون برچسب‌گذاری غلط به مسیر امن `ambiguousFallbackFa` (تعیین روش انتخابی مستقیم یا `past/to` و در روش `to` بازبینی فرمول `60 - m` و `h + 1`) هدایت می‌شود.
5. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام) و انتقال گارد ایزولاسیون به `g7-7-2`:**
   - هیچ فایل جدید یا ویرایش‌شده‌ای نباید از سقف خود و `۱۹۰` خط خام عبور کند.
   - با ثبت رسمی `grade-7:g7-7-1` (اولین مبحث درس ۷ پایه هفتم)، کلید بررسی ایزولاسیون مبحث ثبت‌نشدهٔ بعدی در گاردهای استور به **`g7-7-2`** (`شماره تلفن و آدرس — Phone Numbers & Addresses`) تنظیم و استقلال کامل از `grade-8` و `collocations` تضمین می‌شود.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types-grade-7-part2.ts                (قدم ۱ — ویرایش کمینه: افزودن ۳ حالت هدف بازیابی g7-7-1-*؛ ≤ 40 خط)
    ├── telling-the-time.ts                                    (قدم ۱ — ایجاد: ثابت‌های ص ۹۵، نرمال‌ساز quarter/hyphen، ۴ تشخیص‌گر خطا و تحلیلگر بازیابی دوگانه؛ ≤ 160 خط)
    ├── retrieval-telling-the-time.ts                          (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۳زمانه g7-7-1 [3:15، 8:30 و 9:40 به هر دو روش]؛ ≤ 155 خط)
    ├── retrieval-grade-7-part2.ts                             (قدم ۱ — ویرایش کمینه: ثبت ["g7-7-1-", checkTellingTheTimeRetrievalSentence]؛ ≤ 40 خط)
    ├── topics/
    │   ├── grade-7-topics-part2.ts                            (قدم ۲ — ویرایش کمینه: ثبت G7_7_1_TOPIC؛ ≤ 35 خط)
    │   ├── g7-7-1-special-case.ts                             (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای عبور از دقیقهٔ ۳۰ [تبدیل past به to و h+1] + کاربرد quarter/half؛ ≤ 135 خط)
    │   ├── g7-7-1-rules.ts                                    (قدم ۲ — ایجاد: ۴ کد خطای g7-7-1 با نردبان ۳پله‌ای + بازآموزی ساعت دوکفه‌ای و جفت 10:10 ↔ 10:50 با خلوص LTR؛ ≤ 155 خط)
    │   ├── g7-7-1-items.ts                                    (قدم ۲ — ایجاد: ۸ تمرین مرحله‌بندی‌شده در ۳ قالب با پوشش تست‌های منبع L7، تبدیل دوطرفه، اولویت دستوری و کادر استدلال/اطمینان؛ ≤ 180 خط)
    │   ├── g7-7-1-extra-items.ts                              (قدم ۲ — ایجاد: ۲ تمرین تقویتی کوتاه پس از بازآموزی + ۲ تمرین انتقالی [3:00 با o'clock و 8:25 دوگانه]؛ ≤ 115 خط)
    │   └── g7-7-1.ts                                          (قدم ۲ — ایجاد: متادیتا، پیش‌نیازهای g7-3-1/g7-1-2، تشخیصی ۲سؤالی، جدول مثال‌های منبع + تکمیلی، مسیر ابهام و بازیابی ۳زمانه؛ ≤ 135 خط)
    └── __tests__/
        ├── telling-the-time-retrieval.test.ts                 (قدم ۱ — ایجاد: تست تطابق جداول ص ۹۵، هر ۴ تشخیص‌گر خطا، پذیرش quarter/a quarter، بازیابی ۳زمانه و سقف خطوط؛ ≤ 170 خط)
        ├── g7-7-1.test.ts                                     (قدم ۲ — ایجاد: تست رجیستری، انطباق ص ۹۵ و تست‌های L7، اولویت دستوری بر املایی، بازآموزی، چرخهٔ ۶مرحله‌ای، نشست کامل و سقف خطوط؛ ≤ 185 خط)
        └── grade-7-studio-guard.test.ts / grade-7-part2-studio-guard.test.ts (قدم ۳ — ثبت گارد استور، ایزولاسیون g7-7-2/grade-8/collocations و کنترل سقف خطوط کل فایل‌های g7-7-1؛ ≤ 175 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | تحلیلگر خالص بیان ساعت (`telling-the-time.ts`)، بررسی‌کنندهٔ بازیابی ۳زمانه و ثبت در زیربرل‌های `part2` | Domain / Pure Logic | `telling-the-time.ts`, `retrieval-telling-the-time.ts`, ویرایش کمینهٔ `*-part2.ts` + تست واحد | زیربرل‌های `part2` | تکمیل شد ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `grade-7:g7-7-1` (پوشش ۶ تست منبع L7 + هر دو روش + پذیرش `quarter/a quarter` + ۴ کد خطا) و ثبت در `grade-7-topics-part2.ts` | Content / Data | `g7-7-1-special-case.ts`, `rules`, `items`, `extra-items`, `g7-7-1.ts`, ویرایش `grade-7-topics-part2.ts` + تست واحد | قدم ۱ | تکمیل شد ✅ |
| **قدم ۳** | گارد استور، ایزولاسیون `g7-7-2` و کنترل سقف خطوط فایل‌های `g7-7-1` بدون تغییر UI | Integration / Guard | به‌روزرسانی گارد استور پایه هفتم (استقلال `g7-7-1`، ایزولاسیون `g7-7-2`/`grade-8`/`collocations` و کنترل خطوط) + راستی‌آزمایی تمام تست‌ها | قدم ۱ و ۲ | تکمیل شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره، موبایل `390×844` و ایزولاسیون `g7-7-2`) و تیک سند جامع | QA / Verification | ممیزی زندهٔ کرومیوم روی `/?book=grade-7&view=grammar` (`g7-7-1` و `g7-7-2`)، `9/9` تیک بازیابی، `0px` سرریز، `eslint` `0` خطا و تیک ردیف `g7-7-1` در سند جامع | قدم ۳ | تکمیل شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** تحلیلگر `Telling the Time`، بازیابی ۳زمانهٔ `g7-7-1` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `grade-7:g7-7-1` و ثبت در `grade-7-topics-part2` (`Content & Registry`)
- [x] **قدم ۳:** گارد استور، ایزولاسیون `g7-7-2` و سقف خطوط (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: تحلیلگر `Telling the Time`، بازیابی ۳زمانهٔ `g7-7-1` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)

**هدف:** ساخت ماژول تحلیلگر خالص صفحه ۹۵ (`telling-the-time.ts`) با ثابت‌های دقیق هر دو جدول ۶جفتی منبع و عبارت‌های صفحه ساعت، نرمال‌ساز خط تیره و `quarter / a quarter`، تشخیص هر ۴ کد خطای اختصاصی (`hour-not-incremented-with-to`، `minute-not-subtracted-with-to`، `reversed-order-in-past-to` و `mixing-two-methods`) بدون مثبت کاذب، پیاده‌سازی بررسی‌کنندهٔ آفلاین تمرین بازیابی ۳زمانه (`3:15`، `8:30`، `9:40` به هر دو روش) (`retrieval-telling-the-time.ts`) و اتصال کمینه در زیربرل‌های `part2` بدون هیچ دست‌کاری در سه بشکهٔ قفل‌شده و بدون وابستگی به React/DOM.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts` *(سقف ≤ ۴۰ خط)*
  - افزودن ۳ حالت هدف بازیابی `g7-7-1` به `Grade7Part2RetrievalTargetTense`:
    `"g7-7-1-time-3-15-both-methods" | "g7-7-1-time-8-30-both-methods" | "g7-7-1-time-9-40-both-methods"`.
- [x] **ایجاد:** `src/lib/grammar-practice/telling-the-time.ts` *(سقف ≤ ۱۶۰ خط)*
  - ثابت‌های خالص منبع (منطبق عینی با `src/data/grade-7/grammar.ts` خطوط ۷۴۳–۷۶۴):
    - `TEXTBOOK_G7_7_1_TIME_PAIRS`:
      1. `{ digital: "2:15", pastTo: "It's quarter past two.", direct: "It's two fifteen." }`
      2. `{ digital: "2:30", pastTo: "It's half past two.", direct: "It's two thirty." }`
      3. `{ digital: "4:40", pastTo: "It's twenty to five.", direct: "It's four forty." }`
      4. `{ digital: "6:50", pastTo: "It's ten to seven.", direct: "It's six fifty." }`
      5. `{ digital: "10:10", pastTo: "It's ten past ten.", direct: "It's ten ten." }`
      6. `{ digital: "10:50", pastTo: "It's ten to eleven.", direct: "It's ten fifty." }`
    - `TEXTBOOK_G7_7_1_CLOCK_PHRASES`: `["O'clock", "Five past", "Ten past", "Quarter past", "Twenty past", "Twenty-five past", "Half past", "Twenty-five to", "Twenty to", "Quarter to", "Ten to", "Five to"]`.
  - نرمال‌ساز سبک زمان: نادیده گرفتن تفاوت خط تیره (`twenty-five` ↔ `twenty five`، `forty-five` ↔ `forty five`) و پذیرش هر دو صورت `quarter` و `a quarter`.
  - توابع تشخیص خالص برای هر ۴ کد خطا (بدون مثبت کاذب روی عبارت‌های سالم):
    - `detectHourNotIncrementedWithToError(text, expectedNextHour, currentHour)` (`g7-7-1-hour-not-incremented-with-to`: تشخیص آوردن ساعتِ دیجیتالِ فعلی پس از `to` مانند `twenty to four` برای `4:40` یا `twenty to nine` برای `9:40`).
    - `detectMinuteNotSubtractedWithToError(text)` (`g7-7-1-minute-not-subtracted-with-to`: تشخیص گذاشتن دقیقه‌های بالای ۳۰ مثل `forty / forty five / fifty / fifty five` پیش از `to`).
    - `detectReversedOrderInPastToError(text)` (`g7-7-1-reversed-order-in-past-to`: تشخیص قرارگیری ساعت پیش از `past/to` مانند `two past quarter`, `two half past`, `five to twenty`).
    - `detectMixingTwoTimeMethodsError(text)` (`g7-7-1-mixing-two-methods`: تشخیص `o'clock` همراه با دقیقهٔ غیرصفر، `half/quarter` بدون `past/to` مانند `two half`، `half to ...` یا `ten and ten` / `past ten ten`).
  - تحلیلگر بازیابی ۳زمانه (دقیقاً مطابق خط ۱۲۴۸ سند بالادستی: هر دو روش برای `3:15`، `8:30` و `9:40`):
    - `analyzeDualMethodTimeSentence(text, target: "3:15" | "8:30" | "9:40")`: بررسی (۱) حضور دقیق صورت `past/to` (`(a )?quarter past three`, `half past eight`, `twenty to ten`) بدون خطای ترتیب یا افزایش‌ندادن ساعت، (۲) حضور دقیق صورت خواندن مستقیم (`three fifteen`, `eight thirty`, `nine forty`) و (۳) نبود خطای ترکیب دو روش (`o'clock` اضافه، `half to` یا `forty to ten`).
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-telling-the-time.ts` *(سقف ≤ ۱۵۵ خط)*
  - تابع خالص `checkTellingTheTimeRetrievalSentence(sentence, lower, field, disclaimerFa)`:
    1. **`g7-7-1-time-3-15-both-methods` (ساعت `3:15` به هر دو روش — مانند `It's quarter past three. / It's three fifteen.`):**
       - چک ۱: صحت روش `past` با پذیرش `quarter past three` و `a quarter past three`.
       - چک ۲: صحت روش مستقیم ارقام (`three fifteen`).
       - چک ۳: نبود ترکیب نادرست دو روش (`o'clock` اضافه یا وارونگی `three past quarter`).
    2. **`g7-7-1-time-8-30-both-methods` (ساعت `8:30` به هر دو روش — مانند `It's half past eight. / It's eight thirty.`):**
       - چک ۱: صحت روش `past` (`half past eight` و نه `half to eight`).
       - چک ۲: صحت روش مستقیم ارقام (`eight thirty`).
       - چک ۳: نبود ترکیب نادرست دو روش (`eight half` یا `o'clock` اضافه).
    3. **`g7-7-1-time-9-40-both-methods` (ساعت `9:40` به هر دو روش — مانند `It's twenty to ten. / It's nine forty.`):**
       - چک ۱: صحت روش `to` با تفریق از ۶۰ (`twenty`) و افزایش ساعت (`ten` نه `nine`).
       - چک ۲: صحت روش مستقیم ارقام (`nine forty`).
       - چک ۳: نبود خطای `forty to ten`، `twenty to nine` یا `o'clock` اضافه.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-7-part2.ts` *(سقف ≤ ۴۰ خط)*
  - ایمپورت `checkTellingTheTimeRetrievalSentence` و افزودن `["g7-7-1-", checkTellingTheTimeRetrievalSentence]`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/telling-the-time-retrieval.test.ts` *(سقف ≤ ۱۷۰ خط)*
  - آزمون تطابق عینی هر ۶ جفت جدول ص ۹۵ با `src/data/grade-7/grammar.ts` (خطوط ۷۴۳–۷۶۴)، هر ۴ تشخیص‌گر خطا بدون مثبت کاذب، پذیرش هم‌زمان `quarter` و `a quarter`، هر ۳ محور بازیابی از طریق دیسپچر `grade-7` (`It's quarter past three. / It's three fifteen.` + `It's half past eight. / It's eight thirty.` + `It's twenty to ten. / It's nine forty.` در برابر `twenty to nine`, `forty to ten`, `three past quarter`, `nine forty o'clock` و ورودی تک‌روشه/خالی)، نبود بک‌تیک خام و کنترل سقف خطوط و نبود React/DOM.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین + تست جدید `telling-the-time-retrieval.test.ts` (`۴` تست) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی از سقف خود و `۱۹۰` خط عبور نکند، سه بشکهٔ قفل‌شدهٔ پایه هفتم دست‌نخورده بمانند و `eslint` با `۰` خطا عبور کند.

> **نتیجهٔ ممیزی قدم ۱:** ماژول‌های `telling-the-time.ts` (۱۴۵ خط)، `retrieval-telling-the-time.ts` (۱۱۷ خط)، `telling-the-time-retrieval.test.ts` (۱۲۵ خط) و ثبت‌های `part2` (`retrieval-target-types-grade-7-part2.ts`: ۱۴ خط، `retrieval-grade-7-part2.ts`: ۲۷ خط) با ۴ تست سبز و ۰ خطای ESLint و بدون لمس سه بشکهٔ قفل‌شده (`۱۷ / ۳۲ / ۱۵` خط) تأیید شدند.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `grade-7:g7-7-1` و ثبت در `grade-7-topics-part2` (`Content & Registry`)

**هدف:** تدوین کامل بستهٔ تمرینی مبحث `grade-7:g7-7-1` مطابق تمام بندهای سند بالادستی (خطوط ۱۱۸۲–۱۲۵۱)، صفحه ۹۵ جزوه و ۶ تست منبع درس ۷ (`questions-lesson-7.ts` خطوط ۲۳ تا ۲۸) — شامل تشخیصی ۲سؤالی، جداول مثال‌های منبع + مثال‌های تکمیلی (`o'clock`)، هر ۴ کد خطای اختصاصی با نردبان ۳پله‌ای و اولویت خطای دستوری بر املایی، چرخهٔ ۶مرحله‌ای مورد ویژهٔ عبور از دقیقهٔ ۳۰ (تبدیل `past` به `to` با `60 - m` و `h + 1` + کاربرد `quarter/half`)، کارت بازآموزی ساعت دوکفه‌ای و جفت `10:10 ↔ 10:50` (با خلوص کامل LTR)، ۸ تمرین مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با تبدیل دوطرفه و کادر استدلال/اطمینان (`reasoningQuestionFa` + `reasoningChoicesFa` روی `q3` و `q8`)، تمرین‌های تقویتی/انتقالی و بازیابی ۳زمانه — و ثبت در `grade-7-topics-part2.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-7-1-special-case.ts` *(سقف ≤ ۱۳۵ خط)*
  - صادرات `G7_7_1_SPECIAL_CASE` (`id: "g7-7-1-sc-past-to-crossover-and-quarter-half"`) — چرخهٔ ۶مرحله‌ای مورد ویژه دقیقاً مطابق خطوط ۱۲۳۵–۱۲۴۱ سند بالادستی (**منبع‌دار — خطوط ۷۴۳–۷۵۱ جزوه: عبور از دقیقهٔ ۳۰ و شکل خاص `quarter / half`**):
    - گام ۱ (قاعدهٔ عمومی): در نیم‌ساعت اول (`01–30`) ابتدا دقیقه، سپس `past` و بعد ساعت فعلی می‌آید (`10:10 → It's ten past ten.`).
    - گام ۲ (شرط ویژه): پس از دقیقهٔ ۳۰ (`31–59`) سه تغییر هم‌زمان رخ می‌دهد: حرف اضافه به `to` تبدیل می‌شود، دقیقه از ۶۰ کم می‌شود (`60 - m`) و ساعت یک واحد زیاد می‌شود (`h + 1`)؛ همچنین برای ۱۵ از `quarter` و برای ۳۰ فقط با `past` از `half` استفاده می‌شود.
    - گام ۳ (مثال‌های مقایسه‌ای — خالص LTR):
      - `10:10 -> It's ten past ten.` ↔ `10:50 -> It's ten to eleven.`
      - `2:15 -> It's quarter past two.` ↔ `7:45 -> It's quarter to eight.`
    - گام ۴ (تشخیص — `mcq` دقیقاً مطابق خط ۱۲۳۹ سند بالادستی برای `6:50` به روش `past/to`): انتخاب پاسخ درست برای ساعت `6:50` ← `It's ten to seven.` (`It's ten to six.` ← `g7-7-1-hour-not-incremented-with-to`؛ `It's fifty to seven.` ← `g7-7-1-minute-not-subtracted-with-to`؛ `It's seven to ten.` ← `g7-7-1-reversed-order-in-past-to`).
    - گام ۵ (راهنمای متمرکز): ۵۰ دقیقه در نیم‌ساعت دوم است ← `60 - 50 = 10` ← ساعت بعدی `6 + 1 = 7` ← `It's ten to seven.`.
    - گام ۶ (۲ تمرین تثبیت در بافت تازه — دقیقاً مطابق خط ۱۲۴۱ سند بالادستی: تبدیل `7:45` به هر دو روش):
      - `g7-7-1-sc1-c1` (`fill-blank`): ساعت `7:45` به روش `past / to` (پذیرش `quarter` و `a quarter`) ← `["It's quarter to eight.", "It's quarter to eight", "It's a quarter to eight.", "It's a quarter to eight", "quarter to eight", "a quarter to eight"]` (`quarter to seven`, `a quarter to seven`, `It's quarter to seven.`, `It's a quarter to seven.` ← `g7-7-1-hour-not-incremented-with-to`؛ `forty-five to eight`, `forty five to eight` ← `g7-7-1-minute-not-subtracted-with-to`؛ `eight to quarter` ← `g7-7-1-reversed-order-in-past-to`).
      - `g7-7-1-sc1-c2` (`fill-blank`): ساعت `7:45` به روش خواندن مستقیم ارقام (با/بدون خط تیره) ← `["It's seven forty-five.", "It's seven forty-five", "It's seven forty five.", "It's seven forty five", "seven forty-five", "seven forty five"]` (`It's seven forty-five o'clock.`, `seven forty-five o'clock`, `seven forty five o'clock` ← `g7-7-1-mixing-two-methods`؛ `forty-five seven` ← `g7-7-1-reversed-order-in-past-to`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-7-1-rules.ts` *(سقف ≤ ۱۵۵ خط)*
  - هر ۴ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای (بدون بک‌تیک خام در متن‌های فارسی):
    1. `g7-7-1-hour-not-incremented-with-to`
    2. `g7-7-1-minute-not-subtracted-with-to`
    3. `g7-7-1-reversed-order-in-past-to`
    4. `g7-7-1-mixing-two-methods`
  - تعریف `G7_7_1_REMEDIATION` (`triggerAfterConsecutive: 2` — دقیقاً مطابق خط ۱۲۴۷ سند بالادستی: ساعت دوکفه‌ای `past ← 1..30` و `to ← 31..59 با 60-m و h+1` همراه جفت `10:10 ↔ 10:50`):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری خالص LTR):**
      1. `۱. نیم‌ساعت اول (دقیقه ۱ تا ۳۰ ← دقیقه + past + ساعت فعلی)`: `m (1..30): [minute] + past + [hour]` | `10:10 -> It's ten past ten.`
      2. `۲. نیم‌ساعت دوم (دقیقه ۳۱ تا ۵۹ ← (60-m) + to + (h+1))`: `m (31..59): [60-m] + to + [hour+1]` | `10:50 -> It's ten to eleven.`
      3. `۳. روش مستقیم ارقام (ساعت + دقیقه، بدون o'clock و بدون past/to)`: `[hour] + [minute] (o'clock ONLY for :00)` | `4:40 -> It's four forty.`
    - **`comparisonRows` (۳ ردیف تقابلی خالص LTR):**
      1. افزایش ساعت و تفریق دقیقه از ۶۰ در نیم‌ساعت دوم: `10:50 -> It's ten to eleven.` ↔ `NOT ten to ten / NOT fifty to eleven`
      2. ترتیب «دقیقه پیش از ساعت» در روش `past/to`: `2:15 -> It's quarter past two.` ↔ `NOT It's two past quarter.`
      3. تفکیک کامل دو روش و ممنوعیت ترکیب آن‌ها: `4:40 -> It's four forty. / It's twenty to five.` ↔ `NOT four forty o'clock / NOT two half`
    - **`reinforcementItemIds`:** `["g7-7-1-ref-1", "g7-7-1-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-7-1-items.ts` *(سقف ≤ ۱۸۰ خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با پوشش تست‌های منبع درس ۷، تبدیل دوطرفه، اولویت خطای دستوری بر املایی و کادر استدلال/اطمینان:**
    1. `g7-7-1-q1` (`easy` · `mcq` · `textbook` — خط ۲۷ منبع درس ۷، روش دوم `10:10`): ساعت دیجیتال `10:10` به روش خواندن مستقیم ارقام چگونه است؟ ← `It's ten ten.` (`It's ten and ten.` و `It's past ten ten.` ← `g7-7-1-mixing-two-methods`؛ `It's ten to ten.` ← `g7-7-1-hour-not-incremented-with-to`).
    2. `g7-7-1-q2` (`easy` · `mcq` · `textbook` — خط ۲۴ منبع درس ۷، `2:30`): ساعت `2:30` به روش `past/to` کدام است؟ ← `It's half past two.` (`It's half to two.` ← `g7-7-1-mixing-two-methods`؛ `It's two half past.` ← `g7-7-1-reversed-order-in-past-to`؛ `It's half past three.` ← `g7-7-1-hour-not-incremented-with-to`).
    3. `g7-7-1-q3` (`easy` · `mcq` · `textbook` — خط ۲۳ منبع درس ۷، `9:15` + **کادر استدلال و اطمینان با `reasoningQuestionFa` و `reasoningChoicesFa`**): ساعت `9:15` کدام است؟ ← `It's quarter past nine.` (`It's quarter to nine.` و `It's quarter to ten.` ← `g7-7-1-hour-not-incremented-with-to`؛ `It's nine past quarter.` ← `g7-7-1-reversed-order-in-past-to`).
    4. `g7-7-1-q4` (`medium` · `mcq` · `textbook` — **تلهٔ ۳گانهٔ `g7-7-1-hour-not-incremented-with-to` برای فعال‌سازی کارت بازآموزی** روی مثال منبع `10:50`): ساعت `10:50` به روش `past/to` کدام است؟ ← `It's ten to eleven.` (`It's ten to ten.`، `It's ten to nine.` و `It's five to ten.` ← `g7-7-1-hour-not-incremented-with-to`).
    5. `g7-7-1-q5` (`medium` · `fill-blank` · `textbook` — خط ۲۶ منبع درس ۷، `4:40` به روش `past/to` + **اولویت خطای دستوری بر املایی**): ساعت `4:40` را به روش `past / to` بنویس: `It's ___.` ← `["twenty to five", "twenty to five.", "It's twenty to five.", "It's twenty to five"]` (`twenty to four` ← `g7-7-1-hour-not-incremented-with-to`؛ `forty to five`, `forty to four` ← `g7-7-1-minute-not-subtracted-with-to`؛ `five to twenty` ← `g7-7-1-reversed-order-in-past-to`؛ `four forty o'clock` ← `g7-7-1-mixing-two-methods`).
    6. `g7-7-1-q6` (`medium` · `fill-blank` · `textbook` — **تبدیل معکوس دقیق خط ۱۲۴۳**: از عبارت `It's twenty to five.` به عدد دیجیتال): عبارت `It's twenty to five.` معادل کدام ساعت دیجیتال است؟ (مانند `2:15`) ← `["4:40", "04:40"]` (`5:40`, `5:20` ← `g7-7-1-hour-not-incremented-with-to`؛ `4:20` ← `g7-7-1-minute-not-subtracted-with-to`).
    7. `g7-7-1-q7` (`hard` · `word-order` · `textbook` — مثال منبع `2:15` در قالب مرتب‌سازی): `wordBank: ["two", "past", "quarter", "It's", "."]` ← `["It's quarter past two.", "It's quarter past two"]`.
    8. `g7-7-1-q8` (`hard` · `mcq` · `supplementary` — **تبدیل ترکیبی دقیق خط ۱۲۴۳ روی `11:45` به هر دو روش + کادر استدلال و اطمینان دقیق خط ۱۲۴۶: «چرا برای ساعت 10:50 گفتیم eleven نه ten؟»**): کدام جفت پاسخ برای ساعت `11:45` به هر دو روش کاملاً درست است؟ ← `It's quarter to twelve. / It's eleven forty-five.` (`It's quarter to eleven. / It's eleven forty-five.` ← `g7-7-1-hour-not-incremented-with-to`؛ `It's forty-five to twelve. / It's eleven forty-five.` ← `g7-7-1-minute-not-subtracted-with-to`؛ `It's quarter to twelve. / It's eleven forty-five o'clock.` ← `g7-7-1-mixing-two-methods`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-7-1-extra-items.ts` *(سقف ≤ ۱۱۵ خط)*
  - **۲ تمرین تقویتی کوتاه (Reinforcement) پس از بازآموزی نیم‌ساعت دوم:**
    - `g7-7-1-ref-1` (`mcq` · `textbook` — خط ۲۵ منبع درس ۷، `6:50`): ساعت `6:50` کدام است؟ ← `It's ten to seven.` (`It's ten to six.` ← `g7-7-1-hour-not-incremented-with-to`؛ `It's fifty to six.` ← `g7-7-1-minute-not-subtracted-with-to`؛ `It's ten past seven.` ← `g7-7-1-mixing-two-methods`).
    - `g7-7-1-ref-2` (`fill-blank` · `textbook` — اولویت خطای دستوری روی `ten to ten` و `fifty to eleven`): ساعت `10:50` را به روش `past / to` بنویس: `It's ___.` ← `["ten to eleven", "ten to eleven.", "It's ten to eleven.", "It's ten to eleven"]` (`ten to ten` ← `g7-7-1-hour-not-incremented-with-to`؛ `fifty to eleven`, `fifty to ten` ← `g7-7-1-minute-not-subtracted-with-to`).
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳:**
    - `g7-7-1-tr-1` (`mcq` · `supplementary` — ساعت تمام `3:00` با `o'clock`): ساعت `3:00` چگونه بیان می‌شود؟ ← `It's three o'clock.` (`It's three zero o'clock.` و `It's o'clock past three.` ← `g7-7-1-mixing-two-methods`؛ `It's o'clock three.` ← `g7-7-1-reversed-order-in-past-to`).
    - `g7-7-1-tr-2` (`mcq` · `supplementary` — `8:25` هر دو روش): کدام جفت برای ساعت `8:25` درست است؟ ← `It's twenty-five past eight. / It's eight twenty-five.` (`It's eight past twenty-five. / It's eight twenty-five.` ← `g7-7-1-reversed-order-in-past-to`؛ `It's twenty-five to nine. / It's eight twenty-five.` ← `g7-7-1-hour-not-incremented-with-to`؛ `It's twenty-five past eight. / It's eight twenty-five o'clock.` ← `g7-7-1-mixing-two-methods`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-7-1.ts` *(سقف ≤ ۱۳۵ خط)*
  - متادیتا (`bookId: "grade-7"`, `lessonId: "g7-7-1"`, `lessonNumber: 7`)، پیش‌نیازهای `g7-3-1` (اعداد ۱ تا ۵۹) و `g7-1-2` (`It's`).
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق خطوط ۱۱۸۹–۱۱۹۰ سند بالادستی):
    1. «در ساعت 2:15 عدد دقیقه (15) در نیم‌ساعت اول است یا نیم‌ساعت دوم؟» ← `نیم‌ساعت اول (۱ تا ۳۰ دقیقه ← past)`.
    2. «ساعت 4:40 چند دقیقه به ساعت 5 مانده است؟» ← `۲۰ دقیقه (60 - 40 = 20 ← twenty to five)`.
  - **مثال‌های منبع (`origin: "textbook"` — پوشش کامل ۶ جفت صفحه ۹۵) + مثال‌های تکمیلی (`origin: "supplementary"` با `o'clock`):**
    - `2:15: It's quarter past two. / It's two fifteen.` | `2:30: It's half past two. / It's two thirty.` | `4:40: It's twenty to five. / It's four forty.` | `6:50: It's ten to seven. / It's six fifty.` | `10:10: It's ten past ten. / It's ten ten.` | `10:50: It's ten to eleven. / It's ten fifty.` — `textbook`
    - `3:00: It's three o'clock.` | `5:45: It's quarter to six. / It's five forty-five.` — `supplementary`
  - **مسیر ابهام (`ambiguousFallbackFa`):** راهنمایی خط ۱۲۴۵ (تعیین روش انتخابی مستقیم یا `past/to` و در نیم‌ساعت دوم کنترل تفریق از ۶۰ و افزایش ساعت).
  - **پیکربندی تمرین بازیابی ۳زمانه (`retrievalPrompt` — دقیقاً مطابق خط ۱۲۴۸ سند بالادستی):**
    1. `g7-7-1-ret-315` (`g7-7-1-time-3-15-both-methods`): نوشتن ساعت `3:15` به هر دو روش (`It's quarter past three. / It's three fifteen.`).
    2. `g7-7-1-ret-830` (`g7-7-1-time-8-30-both-methods`): نوشتن ساعت `8:30` به هر دو روش (`It's half past eight. / It's eight thirty.`).
    3. `g7-7-1-ret-940` (`g7-7-1-time-9-40-both-methods`): نوشتن ساعت `9:40` به هر دو روش (`It's twenty to ten. / It's nine forty.`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true }` (دقیقاً مطابق خط ۱۲۴۹ سند بالادستی: حداقل ۵ پاسخ درست شامل هر دو روش و نیم‌ساعت دوم با `to`).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-7-topics-part2.ts` *(سقف ≤ ۳۵ خط)*
  - افزودن ایمپورت `G7_7_1_TOPIC` و ثبت در `GRADE_7_PART2_TOPICS`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g7-7-1.test.ts` *(سقف ≤ ۱۸۵ خط)*
  - آزمون رجیستری و ایزولاسیون `g7-7-2` / `grade-8` / `collocations`، انطباق ص ۹۵ و ۶ تست منبع L7، پذیرش هم‌زمان `quarter` و `a quarter`، **اولویت خطای دستوری بر خطای املایی** (`twenty to four` و `forty to five` روی `q5`، `5:40` و `4:20` روی `q6`، `ten to ten` روی `ref-2`، `quarter to seven` و `seven forty-five o'clock` روی `sc1-c1/sc1-c2` → `grammar-error` نه `spelling-mistake`!)، هر ۴ کد خطا + مسیر ابهام امن (`"banana"` → `ambiguous`)، خلوص LTR و `۰` بک‌تیک خام، وجود `reasoningQuestionFa` و `reasoningChoicesFa` روی `q3` و `q8`، نشست کامل (تشخیصی، بازآموزی ساعت دوکفه‌ای، چرخهٔ ۶مرحله‌ای `6:50` و `7:45` با گام ۵، بازیابی ۳زمانه با `۹ / ۹` چک) و کنترل سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] تمام تست‌های واحد پیشین + تست جامع `g7-7-1.test.ts` (`۴` تست) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از سقف خود و `۱۹۰` خط خام نداشته باشد، `topics/grade-7-topics.ts` دست‌نخورده بماند و `src/data/grade-7/*`، `src/components/book/grammar/*` و فایل‌های هستهٔ موتور کاملاً دست‌نخورده بمانند.

> **نتیجهٔ ممیزی قدم ۲:** بستهٔ محتوای `g7-7-1` (`g7-7-1-special-case.ts`: ۱۲۶ خط، `g7-7-1-rules.ts`: ۱۲۲ خط، `g7-7-1-items.ts`: ۱۶۷ خط، `g7-7-1-extra-items.ts`: ۹۷ خط، `g7-7-1.ts`: ۱۳۳ خط، `topics/grade-7-topics-part2.ts`: ۲۲ خط، `g7-7-1.test.ts`: ۱۷۲ خط) با ثبت ۴۷امین مبحث سراسری (۱۸/۲۱ پایه هفتم)، خلوص LTR، اولویت خطای دستوری بر املایی، کادر استدلال روی `q3` و `q8`، و عبور کامل هر ۴ تست `g7-7-1.test.ts` تأیید شد.

---

### قدم ۳: گارد استور، ایزولاسیون `g7-7-2` و سقف خطوط (`Integration Guard`)

**هدف:** بدون هیچ تغییری در کامپوننت‌های UI و بدون دست‌کاری `grammar-studio-upgrade.test.ts`، ثبت گارد استور برای `grade-7:g7-7-1` (در `grade-7-part2-studio-guard.test.ts` با سقف `≤ ۱۶۵` خط یا `grade-7-studio-guard.test.ts` در صورت جا داشتن زیر `۱۷۵` خط) جهت تضمین استقلال ذخیره‌سازی `practiceProgressByBook["grade-7"]["g7-7-1"]` از مباحث پیشین و `completedByBook`، انتقال کلید ایزولاسیون به **`grade-7:g7-7-2`** همراه با `grade-8:g8-0-1` و `collocations:colloc-g-1`، و کنترل خودکار سقف خطوط و خلوص TypeScript برای تمام فایل‌های `g7-7-1`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش / ایجاد گارد استور بخش دوم:** `src/lib/grammar-practice/__tests__/grade-7-studio-guard.test.ts` *(حفظ سقف ≤ ۱۷۵ خط)* و در صورت عبور از سقف، تفکیک به `src/lib/grammar-practice/__tests__/grade-7-part2-studio-guard.test.ts` *(سقف ≤ ۱۶۵ خط)*
  - تأیید ثبت `g7-7-1` و ایزولاسیون `grade-7:g7-7-2`، `grade-8:g8-0-1` و `collocations:colloc-g-1`.
  - آزمون استقلال رکورد `practiceProgressByBook["grade-7"]["g7-7-1"]` از سایر مباحث و `completedByBook["grade-7"]`.
  - کنترل خودکار سقف خطوط خام (`≤ cap && ≤ ۱۹۰`) و نبود ایمپورت `react` / `document` / `window` برای تمام فایل‌های `g7-7-1` و زیربرل‌های `part2`.

**معیار پذیرش قدم ۳:**
- [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts`) با `۰` شکست.
- [x] اجرای `eslint` روی تمام فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار، بدون تغییر در UI و منابع کتاب.

> **نتیجهٔ ممیزی قدم ۳:** در `grade-7-part2-studio-guard.test.ts` (۱۴۴ خط) و تست‌های پیشین `g7-6-1.test.ts` (۱۶۵ خط) و `g7-5-3.test.ts` (۱۷۳ خط)، کلید ایزولاسیون مبحث ثبت‌نشدهٔ بعدی به `g7-7-2` منتقل شد و استقلال استور برای `g7-7-1` تأیید گردید. اجرای یکپارچهٔ تمام تست‌های واحد با نتیجهٔ `۴۵۲ / ۴۵۲` سبز و `eslint` با `۰` خطا/هشدار به پایان رسید.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری اولین مبحث درس ۷ پایه هفتم (`grade-7:g7-7-1`) در مرورگر واقعی کرومیوم (دسکتاپ `1440×900` تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق کارت بازآموزی ساعت دوکفه‌ای (`past` در برابر `to`)، کادر استدلال/اطمینان روی `q3` و `q8`، اولویت خطای دستوری بر املایی در جای‌خالی (`twenty to four` روی `q5`، `5:40` روی `q6`، `ten to ten` روی `ref-2` و `quarter to seven`/`seven forty-five o'clock` روی `sc1-c1/sc1-c2`)، چیدمان `It's quarter past two.` روی `q7`، چرخهٔ ۶مرحله‌ای عبور از دقیقهٔ ۳۰ (شامل گام ۵)، بازیابی ۳زمانه برای `3:15`، `8:30` و `9:40` (`۹ / ۹` چک سبز)، ماندگاری پیشرفت پس از Reload (`تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-7-2`، سپس تیک‌زدن سند جامع و ثبت گزارش‌های ممیزی.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام تست‌های واحد در `src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts`.
  - [x] تأیید سقف `≤ cap && ≤ ۱۹۰` خط خام برای تمام فایل‌های جدید/ویرایش‌شده و دست‌نخوردگی کامل `src/data/grade-7/*` و `src/components/book/grammar/*`.
  - [x] اجرای `eslint` روی تمام فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (دسکتاپ `1440×900` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-7&view=grammar` ← تأیید نمایش شمارنده‌های آغازین و ایزوله‌بودن کامل مبحث ثبت‌نشدهٔ `g7-7-2` (`0` پنل تمرین ساختاریافته روی `g7-7-2`).
  - [x] انتخاب `g7-7-1` (`بیان ساعت`) و عبور کامل از جریان `[data-grammar-practice-panel="g7-7-1"]`:
    - بررسی تشخیصی ۲سؤالی آغازین (`نیم‌ساعت اول` و `۲۰ دقیقه`) ← ورود به تمرین‌ها.
    - حل `q1` (`It's ten ten.`)، `q2` (`It's half past two.`) و `q3` (`It's quarter past nine.` + تأیید نمایش کادر «بررسی اختیاری استدلال و اطمینان») ← ایجاد ۲ خطای پیاپی `g7-7-1-hour-not-incremented-with-to` روی `q4` برای فعال‌سازی **کارت بازآموزی ساعت دوکفه‌ای** ← تکمیل `ref-1` (`It's ten to seven.`) و `ref-2` (آزمون خطای عمدی `ten to ten` به‌عنوان خطای دستوری، سپس `ten to eleven`) ← حل `q5` (آزمون `twenty to four`، سپس `twenty to five`)، `q6` (آزمون `5:40`، سپس `4:40`)، `q7` (چیدمان `It's quarter past two.`) و `q8` (`It's quarter to twelve. / It's eleven forty-five.` + کادر استدلال/اطمینان).
    - عبور از چرخهٔ ۶مرحله‌ای مورد ویژه (خطای عمدی `It's ten to six.` در گام ۴ ← گام ۵ راهنمای متمرکز ← اصلاح `It's ten to seven.` ← تکمیل `sc1-c1` با آزمون `quarter to seven` و سپس `It's a quarter to eight.` و `sc1-c2` با `It's seven forty-five.`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` و بررسی آفلاین بازیابی ۳زمانه (`۹ / ۹` چک سبز برای `3:15`، `8:30` و `9:40` به هر دو روش).
    - بارگذاری مجدد صفحه و تأیید ماندگاری `تمرین: ۱/۲۱` و برچسب `تسلط کامل با تمرین` روی `g7-7-1` (مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-7-2`.
  - [x] بازبینی بصری اسکرین‌شات‌های دسکتاپ روشن/تیره و موبایل `390×844`: خوانایی کامل فارسی RTL و انگلیسی خالص LTR (بدون بک‌تیک خام)، `0px` سرریز افقی و `0` خطای کنسول/صفحه (و پاک‌سازی کامل `.qa-tmp`).
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `g7-7-1` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) (خط ۸۷) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی نهایی قدم ۴:** در ممیزی زندهٔ کرومیوم (`1440×900` روشن/تیره و `390×844` موبایل)، ایزولاسیون کامل `g7-7-2` و `g7-5-2` (`0` پنل)، فعال‌سازی کارت بازآموزی ساعت دوکفه‌ای پس از ۲ خطای `hour-not-incremented-with-to`، کادر استدلال روی `q3` و `q8`، اولویت خطای دستوری بر املایی در جای‌خالی‌ها، چرخهٔ ۶مرحله‌ای عبور از دقیقهٔ ۳۰ (گام ۱ تا ۶)، بازیابی ۳زمانه (`3:15`، `8:30`، `9:40` با پذیرش `a quarter` و سبز شدن چک‌ها)، ماندگاری پس از Reload (`تمرین: ۱/۲۱` و `مطالعه: ۰/۲۱` با برچسب `تسلط کامل با تمرین`)، نبود بک‌تیک خام، `0px` سرریز افقی و `0` خطای کنسول/صفحه تأیید و پوشهٔ موقت `.qa-tmp` پاک‌سازی شد.
