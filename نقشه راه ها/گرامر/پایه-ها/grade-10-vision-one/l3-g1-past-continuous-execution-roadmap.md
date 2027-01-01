# نقشهٔ راه اجرایی مبحث `[l3-g1]` — زمان گذشته استمراری (`Past Continuous Tense`)

> **پایه / کتاب / درس:** پایه دهم · `vision-one` (Vision 1) · درس ۳ (`The Value of Knowledge`)  
> **شناسهٔ مبحث:** `l3-g1` (کلید سراسری رجیستری: `vision-one:l3-g1`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۵ (`2026-12-06`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md)  
> - [`../grade-10-vision-one__r1_to_l4-g3.md`](../grade-10-vision-one__r1_to_l4-g3.md) *(خطوط ۴۰۵ تا ۴۸۴)*  
> - [`../grammar-roadmap-grade-10-vision-one.md`](../grammar-roadmap-grade-10-vision-one.md) *(بخش ۲ — مبحث ۴)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** موتور تمرین، تشخیص‌دهندهٔ افعال بی‌قاعده (`irregular-verb-detector.ts`)، نمودار تصمیم‌گیری ۳شاخه‌ای بازآموزی، چندچرخهٔ مورد ویژه، استور و UI ساخته‌شده در [`./r1-present-simple-continuous-execution-roadmap.md`](./r1-present-simple-continuous-execution-roadmap.md) (`۶ / ۶`)، [`./r2-simple-past-execution-roadmap.md`](./r2-simple-past-execution-roadmap.md) (`۴ / ۴`)، [`./l1-g1-simple-future-execution-roadmap.md`](./l1-g1-simple-future-execution-roadmap.md) (`۴ / ۴`)، [`./l1-g2-nouns-plurals-determiners-execution-roadmap.md`](./l1-g2-nouns-plurals-determiners-execution-roadmap.md) (`۴ / ۴`) و [`./l2-g1-adjectives-comparative-superlative-execution-roadmap.md`](./l2-g1-adjectives-comparative-superlative-execution-roadmap.md) (`۴ / ۴`)  
> **وضعیت اجرا:** تکمیل‌شده (`۴ / ۴` قدم تکمیل‌شده ✅)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
2. **دست‌نخوردگی کامل منابع کتاب:** فایل‌های `src/data/vision-one/grammar.ts` (خطوط ۲۱۹–۲۵۵)، `src/data/vision-one/book-meta.ts`، `src/data/vision-one/irregular-verbs.ts` و `src/data/vision-one/questions-grammar-lessons.ts` (درس ۳، خطوط ۵۱–۷۰) به هیچ وجه تغییر داده نمی‌شوند.
3. **مدیریت شفاف ۳ نکتهٔ ثبت‌شده در منبع درس ۳:**
   - **مرز دقیق تست‌های درس ۳ در `questions-grammar-lessons.ts`:** از ۲۰ تست درس ۳، دقیقاً **۱۲ تست (خطوط ۵۱–۶۲)** متعلق به `l3-g1` (گذشته استمراری و `when/while`، از جمله تست‌های افعال حالتی در خطوط ۵۴، ۵۷ و ۵۹) هستند؛ خطوط ۶۳–۶۸ متعلق به `l3-g2` (ضمایر انعکاسی) و خطوط ۶۹–۷۰ متعلق به `l3-g3` (افعال حالتی/کنشی) هستند. در بستهٔ `v1-l3-g1` فقط تست‌های مرتبط با `l3-g1` به کار می‌روند.
   - **جبران شفاف کمبود مثال سؤالی و منفی در `grammar.ts`:** جزوهٔ منبع (`grammar.ts` خطوط ۲۱۹–۲۵۵) ۵ مثال مثبت (۳ مثال در جدول ترکیب + ۲ مثال در بلوک مثال‌ها) دارد اما مثال مستقلی برای شکل سؤالی (`Were you studying at 9 o'clock last night?`) و شکل منفی (`They weren't studying.`) ندارد؛ این دو ساختار در مثال‌ها و تمرین‌های `origin: "supplementary"` با برچسب شفاف «مثال/تمرین تکمیلی» پوشش داده می‌شوند.
   - **دقت آموزشی در نکتهٔ `when` در برابر `while` (خط ۲۴۴ منبع و خط ۶۲ تست‌ها):** طبق خود منبع، پس از `while` معمولاً گذشته استمراری و پس از `when` معمولاً گذشته ساده می‌آید، اما `when` می‌تواند پیش از گذشته استمراری نیز بیاید؛ بنابراین در تمرین‌های جای‌خالی/گزینه‌ای حرف ربط (مانند تست خط ۶۱: `The sun was shining ... they went out`), گزینه‌های قطعی و غیرمبهم انتخاب می‌شوند تا پاسخ درست دانش‌آموز بی‌دلیل غلط نشود.
4. **بهره‌برداری بدون تغییر از زیرساخت UI موجود (Zero UI Churn) + انضباط خالص LTR:**
   - هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع (۱. دو عمل هم‌زمان و طولانی با `While / When / As`، و ۲. منع استمراری برای افعال حالتی `saw / heard / knew`) مستقیماً روی موتور آمادهٔ `specialCases` و `SpecialCaseCycle` اجرا می‌شوند.
   - کارت بازآموزی (`RemediationCard`) از پیش هر سه بخش `decisionBranches` (نمودار خط زمانی ۳الگویی `When + V2`، `While + V-ing` و دو عمل هم‌زمان موازی)، `comparisonRows` (تطابق `was/were`، تقابل قطع‌کننده با هم‌زمان و تقابل کنشی با حالتی) و `referenceAction: { labelFa: "مرور جدول افعال بی‌قاعده در آزمایشگاه", viewId: "verbs" }` را پشتیبانی می‌کند؛ بنابراین هیچ تغییری در کامپوننت‌های UI لازم نیست.
   - **قانون خلوص LTR:** تمام فیلدهای `choiceEn`، `leftFormulaEn` و `rightFormulaEn` در `v1-l3-g1-rules.ts` باید فقط شامل فرمول‌های خالص انگلیسی/ASCII (بدون واژهٔ فارسی درون کادر `dir="ltr"`) باشند تا هیچ تداخل نمایشی RTL/LTR ایجاد نشود.
5. **پوشش کامل ۵ کد خطای اختصاصی + بازاستفاده از `irregular-verb-detector.ts` + تفکیک خطای املایی:** تمام ۵ کد خطای سند بالادستی در `v1-l3-g1-rules.ts` با نردبان ۳پله‌ای پیاده‌سازی می‌شوند، برای تشخیص افعال بی‌قاعدهٔ جمله‌وارهٔ گذشته ساده (`rang`, `stole`, `saw`, `heard`, `came`, `fell`, `ate`) از `irregular-verb-detector.ts` استفاده می‌شود، پاسخ‌های معادل طبیعی (مانند شکل کامل و مخفف `was not / wasn't`، `were not / weren't`، `did not know / didn't know` و وجود یا نبود ویرگول در مرتب‌سازی) پذیرفته می‌شوند و لغزش‌های املایی (مانند `was studyng` یا `was writting`) در مسیر جداگانهٔ `spelling-mistake` قرار می‌گیرند.
6. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام):** هیچ فایل جدید یا ویرایش‌شده‌ای نباید از `۱۹۰` خط خام (`content.split("\n").length`) عبور کند (حاشیهٔ امن زیر سقف `۲۰۰` خط).
7. **استقلال پیشرفت و مبحث ثبت‌نشدهٔ بعدی:** پیشرفت تمرین `vision-one:l3-g1` در `practiceProgressByBook["vision-one"]["l3-g1"]` مستقل از `r1`، `r2`، `l1-g1`، `l1-g2`، `l2-g1` و `completedByBook` ذخیره می‌شود، و مبحث ثبت‌نشدهٔ بعدی (`#grammar-l3-g2`) رفتار پیشین خود را بدون تغییر حفظ می‌کند.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
├── lib/grammar-practice/
│   ├── module-types.ts                                  (قدم ۱ — ویرایش کمینه: افزودن ۲ حالت past-continuous-* در RetrievalTargetTense)
│   ├── retrieval-past-continuous.ts                     (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲جمله‌ای عمل قطع‌کننده و دو عمل هم‌زمان)
│   ├── retrieval-checker.ts                             (قدم ۱ — ویرایش کمینه: دیسپچ حالت‌های past-continuous-* به retrieval-past-continuous.ts)
│   ├── registry.ts                                      (قدم ۲ — ویرایش کمینه: ثبت V1_L3_G1_TOPIC با کلید vision-one:l3-g1)
│   ├── topics/
│   │   ├── v1-l3-g1-special-cases.ts                    (قدم ۲ — ایجاد: ۲ چرخهٔ ۶مرحله‌ای منبع — ۱) دو عمل هم‌زمان با While/When/As و ۲) منع استمراری افعال حالتی)
│   │   ├── v1-l3-g1-rules.ts                            (قدم ۲ — ایجاد: ۵ کد خطای l3-g1، نردبان ۳پله‌ای، نمودار خط زمانی ۳الگویی و پیوند آزمایشگاه افعال)
│   │   ├── v1-l3-g1-items.ts                            (قدم ۲ — ایجاد: ۸ تمرین اصلی ساده/متوسط/دشوار در ۳ قالب + استدلال و اطمینان + سؤالی/منفی)
│   │   ├── v1-l3-g1-extra-items.ts                      (قدم ۲ — ایجاد: ۲ تمرین تقویتی پس از بازآموزی + ۲ تمرین انتقالی پس از پلهٔ ۳)
│   │   └── v1-l3-g1.ts                                  (قدم ۲ — ایجاد: متادیتا، تشخیصی ۲سؤالی، ۵ مثال منبع + ۳ تکمیلی، بازیابی ۲جمله‌ای)
│   └── __tests__/
│       ├── past-continuous-retrieval.test.ts            (قدم ۱ — ایجاد: تست بررسی‌کنندهٔ بازیابی ۲جمله‌ای l3-g1 و کنترل سقف ≤۱۹۰ خط)
│       ├── v1-l3-g1.test.ts                             (قدم ۲ — ایجاد: تست جامع تمرین‌ها، ۵ کد خطا، هر ۲ استثنا، ۳ قالب و سقف ≤۱۹۰ خط)
│       ├── v1-r1.test.ts                                (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l3-g1 به l3-g2)
│       ├── v1-r2.test.ts                                (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l3-g1 به l3-g2)
│       ├── v1-l1-g1.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l3-g1 به l3-g2)
│       ├── v1-l1-g2.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l3-g1 به l3-g2)
│       └── v1-l2-g1.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l3-g1 به l3-g2)
│
└── lib/grammar-studio-upgrade.test.ts                   (قدم ۳ — ویرایش کمینه: افزودن فایل‌های l3-g1 به کنترل سقف خطوط و تست استقلال استور)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۲جمله‌ای گذشته استمراری (`interrupted / parallel`) | Domain / Pure Logic | `retrieval-past-continuous.ts`، ویرایش کمینهٔ `module-types.ts` و `retrieval-checker.ts` + تست واحد | زیرساخت `r1..l2-g1` | انجام شد ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `vision-one:l3-g1` و ثبت در رجیستری | Content / Data | `v1-l3-g1-special-cases.ts`, `rules`, `items`, `extra-items`, `v1-l3-g1.ts`, ثبت در `registry.ts` + تست واحد | قدم ۱ | انجام شد ✅ |
| **قدم ۳** | همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (بدون تغییر UI) | Integration / Guard | ویرایش کمینهٔ `grammar-studio-upgrade.test.ts` (و بررسی نبود رگرسیون در UI) | قدم ۱ و ۲ | انجام شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره و موبایل) و بستن دروازه‌های کیفیت | QA / Verification | ممیزی زنده روی `#grammar-l3-g1` و `#grammar-l3-g2`، RTL/LTR، Lint/Build، تست‌ها و ثبت پوشش در سند جامع | قدم ۳ | انجام شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۲جمله‌ای گذشته استمراری (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `vision-one:l3-g1` و ثبت در رجیستری (`Content & Registry`)
- [x] **قدم ۳:** همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۲جمله‌ای گذشته استمراری (`Domain Extensions`)

**هدف:** افزودن بررسی‌کنندهٔ کاملاً قاعده‌محور، آفلاین و سازگار با گذشته برای تمرین بازیابی ۲جمله‌ای مبحث `vision-one:l3-g1` (جملهٔ ۱: یک عمل در جریان با یک عمل قطع‌کننده همراه با `when / while`، جملهٔ ۲: دو عمل هم‌زمان و طولانی با `while / when / as` و هر دو فعل گذشته استمراری) با بهره‌گیری از `irregular-verb-detector.ts` و بدون هیچ وابستگی به React/DOM یا تغییر در رفتار مباحث پیشین (`r1`، `r2`، `l1-g1`، `l1-g2`، `l2-g1`).

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/module-types.ts` *(سقف ≤ ۱۱۵ خط؛ کنونی `107` خط)*
  - گسترش `RetrievalTargetTense` با دو مقدار جدید:
    `"past-continuous-interrupted" | "past-continuous-parallel"`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-past-continuous.ts` *(سقف ≤ ۱۷۵ خط؛ کنونی `153` خط)*
  - تابع خالص `checkPastContinuousRetrievalSentence(sentence, lower, field, disclaimerFa)` با بازاستفاده از `findIrregularPastVerbsUsed` و `findRegularizedIrregulars` از `irregular-verb-detector.ts`:
    1. **چک‌های مشترک ساختاری:**
       - تشخیص الگوهای گذشته استمراری `was/were (+ not) + V-ing` (با فیلتر کردن واژه‌های غیرفعلیِ `-ing` مانند `morning / evening / nothing / something / building / boring / interesting`).
       - تشخیص عدم تطابق فاعل با `was/were` (`\b(?:we|they|you)\s+was(?:n't|\s+not)?\b` و `\b(?:he|she|it|i)\s+were(?:n't|\s+not)?\b`).
       - تشخیص استفادهٔ اشتباه از حال استمراری (`am/is/are + V-ing`) در جملهٔ گذشته.
       - تشخیص استمراری شدن افعال حالتیِ منبع (`was/were + seeing / hearing / knowing / wanting / needing`).
    2. **`past-continuous-interrupted` (یک عمل در جریان + یک عمل قطع‌کننده با `when / while`):**
       - چک ۱: وجود ساختار گذشته استمراری (`was/were + V-ing`) با تطابق درست `was/were` (و راهنمای دقیق در صورت نبود `was/were` یا استفاده از `am/is/are`).
       - چک ۲: وجود حرف ربط زمانی (`when` یا `while`) همراه با یک فعل گذشته سادهٔ معتبر (فعل باقاعدهٔ `-ed` غیر از صفت‌های `-ed` یا فعل بی‌قاعدهٔ `V2` از `findIrregularPastVerbsUsed`) و نبود فعل بی‌قاعدهٔ باقاعده‌شده (`findRegularizedIrregulars` مانند `heared / stealed / comed / ringed`).
       - چک ۳: نبود افعال حالتی در شکل استمراری (`was seeing / was hearing / was knowing`) و نبود حال استمراری.
    3. **`past-continuous-parallel` (دو عمل هم‌زمان و طولانی با `while / when / as`):**
       - چک ۱: وجود حرف ربط هم‌زمانی (`while`، `when` یا `as`).
       - چک ۲: وجود **حداقل ۲ ساختار `was/were + V-ing`** در جمله (هر دو جمله‌واره در گذشته استمراری برای دو عمل طولانی و هم‌زمان).
       - چک ۳: تطابق درست `was/were` با فاعل، نبود حال استمراری (`am/is/are + V-ing`) و نبود استمراری کردن افعال حالتی.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-checker.ts` *(سقف ≤ ۱۸۰ خط؛ کنونی `171` خط)*
  - دیسپچ `field.targetTense.startsWith("past-continuous-")` به `checkPastContinuousRetrievalSentence` بدون هیچ تغییری در منطق `r1`، `r2`، `l1-g1`، `l1-g2` و `l2-g1`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/past-continuous-retrieval.test.ts` *(سقف ≤ ۱۵۵ خط؛ کنونی `124` خط)*
  - آزمون هر ۲ حالت بازیابی برای جملات درست (مانند `I was studying when my friend called me yesterday.`، `While she was walking home, she saw an old friend.`، `While my mother was cooking, I was studying.`، `While they were playing football, we were watching them.`) و خطاهای هدف (`we was studying`، `She is cleaning when he knocked`، `While John sleeping, someone stole his car`، `was seeing / was hearing`، `heared / comed` و داشتن فقط یک `was/were + V-ing` در جملهٔ هم‌زمان) + کنترل سقف `≤ ۱۹۰` خط.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین و تست جدید `past-continuous-retrieval.test.ts` ۱۰۰٪ سبز شوند.
- [x] تمام فایل‌های ایجاد/ویرایش‌شده `≤ ۱۹۰` خط خام و بدون ایمپورت React/DOM باشند، و `compile_applet` + `lint_applet` بدون خطا عبور کنند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۱ (`2026-12-06`):**  
> - **تست‌های واحد:** `۶۹ / ۶۹` آزمون در تمام `۱۲` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`) ۱۰۰٪ سبز (`۶` تست جدید در `past-continuous-retrieval.test.ts` + تمام تست‌های مباحث پیشین `r1`، `r2`، `l1-g1`، `l1-g2` و `l2-g1`).  
> - **کنترل سقف خطوط خام (`split("\n").length`) و جداسازی لایه‌ها (بدون React/DOM):**  
>   - `src/lib/grammar-practice/module-types.ts`: `۱۰۷` خط *(≤ ۱۱۵)*  
>   - `src/lib/grammar-practice/retrieval-past-continuous.ts`: `۱۵۳` خط *(≤ ۱۷۵)*  
>   - `src/lib/grammar-practice/retrieval-checker.ts`: `۱۷۱` خط *(≤ ۱۸۰)*  
>   - `src/lib/grammar-practice/__tests__/past-continuous-retrieval.test.ts`: `۱۲۴` خط *(≤ ۱۵۵)*  
> - **بیلد و لینت:** `compile_applet` موفق و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار.  
> - **عدم رگرسیون و دست‌نخوردگی منابع:** هیچ تغییری در `src/data/vision-one/*` و کامپوننت‌های UI داده نشد و منطق بازیابی تمام مباحث پیشین دست‌نخورده ماند.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `vision-one:l3-g1` و ثبت در رجیستری (`Content & Registry`)

**هدف:** تدوین کامل محتوای آموزشی مبحث `vision-one:l3-g1` شامل هر ۵ کد خطای اختصاصی، نمودار خط زمانی ۳الگویی و جدول بازآموزی با دکمهٔ ارجاع به آزمایشگاه افعال بی‌قاعده، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع، ۸ تمرین درجه‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش تست‌های واقعی درس ۳ (خطوط ۵۱–۶۲) و ساختارهای سؤالی/منفی تکمیلی، تمرین‌های تقویتی/انتقالی و بازیابی ۲جمله‌ای، و ثبت در `registry.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l3-g1-special-cases.ts` *(سقف ≤ ۱۸۵ خط؛ کنونی `183` خط)*
  - صادرات `V1_L3_G1_SPECIAL_CASES` شامل ۲ چرخهٔ ۶مرحله‌ای متوالی مطابق سند بالادستی:
    1. **مورد ویژهٔ ۱ (`v1-l3-g1-sc-parallel-actions` — خط ۲۳۸ منبع):** دو عمل هم‌زمان و طولانی با `While / When / As` (هر دو طرف گذشته استمراری):
       - گام ۱–۲: قاعدهٔ رایج (یک طرف گذشته استمراری + طرف دیگر گذشته ساده برای عمل قطع‌کننده) ↔ شرط ویژهٔ منبع (وقتی دو عمل هر دو طولانی و هم‌زمان باشند و هیچ‌کدام دیگری را قطع نکند، **هر دو طرف** به شکل `was/were + V-ing` می‌آیند).
       - گام ۳ (`generalLabelFa: "عمل پس‌زمینه + عمل قطع‌کننده:"`، `specialLabelFa: "دو عمل طولانی و هم‌زمان (هر دو استمراری):"`):
         - `While John was sleeping, someone stole his car.` ↔ `While my mother was cooking, I was studying.` *(منبع — خطوط ۲۳۷–۲۳۸)*
         - `She was cleaning her room when somebody knocked at the door.` ↔ `While Ali was reading a book, his sister was drawing a picture.` *(منبع + تکمیلی)*
       - گام ۴ (تشخیص — `mcq` دقیق سند بالادستی): `While I was reading a book, my brother ___ (watch) TV.` ← گزینهٔ درست `was watching` (دام `watched` ← `l3g1-swapped-when-while-tenses`، دام `is watching` ← `l3g1-present-continuous-in-past`، دام `were watching` ← `l3g1-wrong-was-were-agreement`).
       - گام ۵ (راهنمای متمرکز): آیا تماشای تلویزیون خواندن کتاب را ناگهان قطع کرد یا هر دو هم‌زمان جریان داشتند؟ چون دو عمل طولانی و هم‌زمان‌اند و فاعل `my brother` مفرد است ← `was watching`.
       - گام ۶ (۲ تمرین تثبیت در بافت تازه — `fill-blank`):
         - `v1-l3-g1-sc1-c1` (دقیقاً مطابق سند بالادستی): `While the students were writing, the teacher ___ (walk) around the class.` ← `was walking` (`walked` ← `l3g1-swapped-when-while-tenses`، `were walking` ← `l3g1-wrong-was-were-agreement`، `is walking` ← `l3g1-present-continuous-in-past`، `walking` ← `l3g1-missing-was-were`).
         - `v1-l3-g1-sc1-c2`: `While my parents were talking in the living room, we ___ (play) chess.` ← `were playing` (`was playing` ← `l3g1-wrong-was-were-agreement`، `played` ← `l3g1-swapped-when-while-tenses`، `are playing` ← `l3g1-present-continuous-in-past`، `playing` ← `l3g1-missing-was-were`).
    2. **مورد ویژهٔ ۲ (`v1-l3-g1-sc-stative-verbs` — خط ۲۴۴ منبع و تست‌های ۵۴، ۵۷، ۵۹):** منع استمراری برای افعال حالتی و حسی (`see, hear, know, want, need`) در بافت گذشته استمراری:
       - گام ۱–۲: قاعدهٔ عمومی (`was/were + V-ing` برای کار در جریان) ↔ شرط استثنای منبع (افعال حالتی و ادراکی مانند `want, know, need, see, hear` حتی در بافت گذشته استمراری شکل `-ing` نمی‌گیرند و در گذشته ساده `saw, heard, knew, wanted, needed` می‌آیند).
       - گام ۳ (`generalLabelFa: "فعل کنشی در جریان (استمراری):"`، `specialLabelFa: "فعل حالتی/ادراکی (فقط گذشته ساده):"`):
         - `While Zahra was walking along the street, ...` ↔ `... she heard a noise behind her. (✗ was hearing)` *(منبع — خط ۵۹)*
         - `While he was swimming in the river, ...` ↔ `... he saw a big black fish. (✗ was seeing)` *(منبع — خط ۵۷)*
         - `She was cleaning her room...` ↔ `He didn't know the answer when the teacher asked him. (✗ wasn't knowing)` *(تکمیلی بر پایهٔ خط ۲۴۴)*
       - گام ۴ (تشخیص — `mcq` دقیق سند بالادستی): `While she was crossing the street, she ___ an accident.` ← گزینهٔ درست `saw` (دام `was seeing` و `were seeing` ← `l3g1-state-verb-in-continuous`، دام `sees` ← `l3g1-present-continuous-in-past`).
       - گام ۵ (راهنمای متمرکز): فعل `see` یک فعل حسی/ادراکی و کوتاه است و در این بافت استمراری نمی‌شود ← شکل گذشته سادهٔ بی‌قاعدهٔ `saw`.
       - گام ۶ (۲ تمرین تثبیت در بافت تازه — `fill-blank`):
         - `v1-l3-g1-sc2-c1` (دقیقاً مطابق سند بالادستی): `He ___ (not know) the answer when the teacher asked him.` ← پذیرش `didn't know` و `did not know` (`wasn't knowing` / `was not knowing` / `weren't knowing` ← `l3g1-state-verb-in-continuous`، `doesn't know` / `don't know` ← `l3g1-present-continuous-in-past`).
         - `v1-l3-g1-sc2-c2` (برگرفته از تست خط ۵۹ منبع): `While I was walking in the park, I ___ (hear) a strange noise.` ← `heard` (`was hearing` / `were hearing` ← `l3g1-state-verb-in-continuous`، `am hearing` / `hear` ← `l3g1-present-continuous-in-past`، `hearing` ← `l3g1-missing-was-were`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l3-g1-rules.ts` *(سقف ≤ ۱۷۵ خط؛ کنونی `121` خط)*
  - هر ۵ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای:
    1. `l3g1-swapped-when-while-tenses`: جابه‌جا کردن زمان عمل پس‌زمینه و عمل قطع‌کننده در `when / while` (آوردن گذشته ساده پس از `while` برای عمل طولانی یا استمراری برای عمل کوتاه و ناگهانی).
    2. `l3g1-wrong-was-were-agreement`: عدم تطابق فاعل با `was / were` (`we was`, `they was`, `you was`, `she were`, `he were`, `I were`).
    3. `l3g1-present-continuous-in-past`: به‌کاربردن حال استمراری (`am / is / are + V-ing`) در جملهٔ گذشته (`yesterday`, `last year`, `knocked`, `rang`, `called`).
    4. `l3g1-missing-was-were`: حذف فعل کمکی `was / were` پیش از `V-ing` (`While John sleeping`, `She cleaning`).
    5. `l3g1-state-verb-in-continuous`: استمراری کردن افعال حالتی/حسی (`was seeing`, `were seeing`, `was hearing`, `was knowing`, `was wanting`, `was needing`).
  - تعریف `V1_L3_G1_REMEDIATION` (`triggerAfterConsecutive: 2`):
    - **`decisionBranches` (۳ شاخهٔ خط زمانی — همهٔ `choiceEn` خالص LTR بدون فارسی):**
      1. `عمل پس‌زمینه + قطع ناگهانی (When)`: `When + V2, was/were + V-ing  (~~~ X)` — نشانه: `when + عمل کوتاه (rang, knocked, arrived)` — مثال: `When the phone rang, she was writing a letter.`
      2. `عمل طولانی در جریان + قطع ناگهانی (While)`: `While + was/were + V-ing, V2  (~~~ X)` — نشانه: `while + عمل طولانی در جریان` — مثال: `While John was sleeping, someone stole his car.`
      3. `دو عمل طولانی و هم‌زمان (موازی)`: `While / When / As + was/were + V-ing, was/were + V-ing  (~~~ // ~~~)` — نشانه: هیچ عملی دیگری را قطع نمی‌کند — مثال: `While my mother was cooking, I was studying.`
    - **`comparisonRows` (۳ ردیف مقایسه‌ای با فرمول‌های خالص LTR):**
      1. تطابق `was / were`: `I / He / She / It + was + V-ing` ↔ `You / We / They + were + V-ing`.
      2. عمل قطع‌کننده در برابر دو عمل هم‌زمان: `While John was sleeping, someone stole his car.` ↔ `While my mother was cooking, I was studying.`.
      3. فعل کنشی در برابر فعل حالتی: `was walking / was driving / was studying` ↔ `saw / heard / knew / wanted / needed (no -ing)`.
    - **`referenceAction`:** `{ labelFa: "مرور جدول افعال بی‌قاعده در آزمایشگاه", viewId: "verbs" }`.
    - **`reinforcementItemIds`:** `["v1-l3-g1-ref-1", "v1-l3-g1-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l3-g1-items.ts` *(سقف ≤ ۱۸۵ خط؛ کنونی `175` خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`):**
    1. `v1-l3-g1-q1` (`easy` · `mcq` · `textbook` درس ۳ خط ۵۱): `While I ___ yesterday, my brother called.` ← `was studying` (`studied` ← `l3g1-swapped-when-while-tenses`، `am studying` ← `l3g1-present-continuous-in-past`، `were studying` ← `l3g1-wrong-was-were-agreement`).
    2. `v1-l3-g1-q2` (`easy` · `mcq` · `textbook` درس ۳ خط ۵۲): `When I ___ my hand, the teacher was talking.` ← `raised` (`was raising` ← `l3g1-swapped-when-while-tenses`، `am raising` ← `l3g1-present-continuous-in-past`، `raising` ← `l3g1-missing-was-were`).
    3. `v1-l3-g1-q3` (`easy` · `mcq` · `textbook` درس ۳ خط ۶۱): `The sun was shining in the sky ___ they went out for a walk.` ← `when` (`while` و `as` ← `l3g1-swapped-when-while-tenses`، `so` ← `l3g1-swapped-when-while-tenses`).
    4. `v1-l3-g1-q4` (`medium` · `fill-blank` · `textbook` مثال خط ۲۵۱): `This time last year we ___ (visit) Spain.` ← `were visiting` (`was visiting` ← `l3g1-wrong-was-were-agreement`، `are visiting` ← `l3g1-present-continuous-in-past`، `visiting` ← `l3g1-missing-was-were`، `visited` ← `l3g1-swapped-when-while-tenses`؛ لغزش املایی `were visitting` ← `spelling-mistake`).
    5. `v1-l3-g1-q5` (`medium` · `fill-blank` · `textbook` درس ۳ خط ۵۸ با تطبیق بی‌قاعده `came`): `Narin was watching a movie about Newton when I ___ (come) in.` ← `came` (`was coming` ← `l3g1-swapped-when-while-tenses`، `am coming` / `come` ← `l3g1-present-continuous-in-past`، `coming` ← `l3g1-missing-was-were`، و الگوی `REGULARIZED_IRREGULAR_PATTERN` برای `comed`).
    6. `v1-l3-g1-q6` (`medium` · `fill-blank` · `textbook` درس ۳ خط ۶۰ — جای‌خالی دوطرفه): `Raman ___ (watch) television at 8 o'clock yesterday when we ___ (arrive). (دو پاسخ را با / بنویس)` ← پذیرش `was watching / arrived` و `was watching/arrived` (`watched / were arriving` ← `l3g1-swapped-when-while-tenses`، `were watching / arrived` ← `l3g1-wrong-was-were-agreement`، `is watching / arrived` ← `l3g1-present-continuous-in-past`، `watching / arrived` ← `l3g1-missing-was-were`) + **پرسش استدلال و اطمینان مطابق سند بالادستی:** «چرا در جملهٔ `While my mother was cooking, I was studying.` هر دو فعل استمراری شدند اما در `While John was sleeping, someone stole his car.` فعل دوم ساده شد؟ میزان اطمینانت چقدر است؟».
    7. `v1-l3-g1-q7` (`hard` · `mcq` · `supplementary` — پوشش شفاف ساختار **سؤالی و منفی** گذشته استمراری): `A: "___ you ___ at 9 o'clock last night?" B: "No, we ___ studying; we were having dinner."` ← `Were / studying / weren't` (`Was / studying / wasn't` ← `l3g1-wrong-was-were-agreement`، `Are / studying / aren't` ← `l3g1-present-continuous-in-past`، `Did / studying / didn't` ← `l3g1-missing-was-were`).
    8. `v1-l3-g1-q8` (`hard` · `word-order` · `textbook` بر پایهٔ مثال خط ۲۳۶ منبع): مرتب‌سازی دوجمله‌واره‌ای `When the phone rang, she was writing a letter.` با بانک واژه `["was", "rang,", "phone", "she", "When", "writing", "the", "a", "letter."]` (پذیرش با و بدون ویرگول و نقطهٔ انتهایی) + **پرسش استدلال و اطمینان:** «در جملهٔ `When the phone rang, she was writing a letter.` چرا پس از `When` از `rang` و در بخش دوم از `was writing` استفاده کردیم؟ میزان اطمینانت چقدر است؟».
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l3-g1-extra-items.ts` *(سقف ≤ ۱۱۰ خط؛ کنونی `86` خط)*
  - **۲ تمرین تقویتی (Reinforcement) پس از بازآموزی:**
    - `v1-l3-g1-ref-1` (`mcq` · `textbook` درس ۳ خط ۵۳): `A tree fell on my father's car while he ___ home yesterday.` ← `was driving` (`drove` ← `l3g1-swapped-when-while-tenses`، `drives` و `is going to drive` ← `l3g1-present-continuous-in-past`).
    - `v1-l3-g1-ref-2` (`fill-blank` · `textbook` درس ۳ خط ۵۹): `While Zahra was walking along the street, she ___ (hear) a noise behind her.` ← `heard` (`was hearing` / `were hearing` ← `l3g1-state-verb-in-continuous`، `hears` / `is hearing` ← `l3g1-present-continuous-in-past`، `hearing` ← `l3g1-missing-was-were`).
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳:**
    - `v1-l3-g1-tr-1` (`mcq` · `textbook` درس ۳ خط ۵۵): `My little sister ate some chocolate while she ___ to school yesterday.` ← `was walking` (`walked` ← `l3g1-swapped-when-while-tenses`، `is walking` و `walks` ← `l3g1-present-continuous-in-past`).
    - `v1-l3-g1-tr-2` (`mcq` · `textbook` درس ۳ خط ۵۴): `We were having dinner at the restaurant when we ___ an old friend.` ← `saw` (`were seeing` ← `l3g1-state-verb-in-continuous`، `to see` و `will see` ← `l3g1-swapped-when-while-tenses`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l3-g1.ts` *(سقف ≤ ۱۵۰ خط؛ کنونی `136` خط)*
  - متادیتای کامل (`bookId: "vision-one"`, `lessonId: "l3-g1"`, `lessonNumber: 3`) و پیش‌نیازها (`r2` گذشته ساده و `was/were`، `r1` حال استمراری و قواعد افزودن `-ing`).
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق سند بالادستی):
    1. در جملهٔ `She was cleaning her room when somebody knocked at the door.` کدام عمل طولانی‌تر و در جریان بوده و کدام عمل ناگهان آن را قطع کرده است؟
    2. برای فاعل‌های `We` و `The phone` کدام یک `was` و کدام یک `were` می‌گیرد؟
  - **۸ مثال با تفکیک شفاف `origin`:**
    - ۵ مثال دقیق منبع (`origin: "textbook"`):
      - `When the phone rang, she was writing a letter.`
      - `While John was sleeping, someone stole his car.`
      - `While my mother was cooking, I was studying.`
      - `She was cleaning her room when somebody knocked at the door.`
      - `This time last year we were visiting Spain.`
    - ۳ مثال تکمیلی سند بالادستی (`origin: "supplementary"` — شامل شکل سؤالی و فعل حالتی):
      - `Were you studying at 9 o'clock last night?`
      - `While they were playing football, it started to rain.`
      - `While I was walking home, I saw an old friend.`
  - **راهنمای ایمن مسیر ابهام (`ambiguousFallbackFa`):** چک‌لیست ۳مرحله‌ای سند بالادستی: (۱) آیا دو عمل «قطع‌کننده» هستند (`was/were + V-ing` با `V2`) یا «هم‌زمان و طولانی» (هر دو استمراری)؟ (۲) آیا فعل جزو افعال حالتی (`see, hear, know, want, need`) نیست؟ (۳) آیا تطابق `was/were` با فاعل رعایت شده است؟
  - **پیکربندی تمرین بازیابی بعدی (`retrievalPrompt` — ۲ جمله دقیقاً مطابق سند بالادستی):**
    1. `l3g1-ret-interrupted` (`past-continuous-interrupted`): جملهٔ اول دربارهٔ دیروز — یک عملِ در جریان همراه با یک عمل قطع‌کننده (`when` یا `while`).
    2. `l3g1-ret-parallel` (`past-continuous-parallel`): جملهٔ دوم دربارهٔ دیروز — دو عمل هم‌زمان و طولانی با `while` (هر دو فعل گذشته استمراری).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 5, minDistinctFormats: 3, requireSpecialCase: true }` (حداقل ۵ پاسخ درست از هر ۳ قالب `mcq`، `fill-blank` و `word-order` — فراتر از حداقل ۲ قالبِ سند بالادستی — به‌همراه عبور موفق از هر ۲ چرخهٔ مورد ویژه).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/registry.ts` *(سقف ≤ ۵۰ خط؛ کنونی `44` خط)*
  - ایمپورت و ثبت `V1_L3_G1_TOPIC` با کلید `vision-one:l3-g1`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/v1-l3-g1.test.ts` *(سقف ≤ ۱۸۵ خط؛ کنونی `184` خط)* + ویرایش کمینهٔ `v1-r1.test.ts`، `v1-r2.test.ts`، `v1-l1-g1.test.ts`، `v1-l1-g2.test.ts` و `v1-l2-g1.test.ts` *(به‌روزرسانی مبحث ثبت‌نشده از `l3-g1` به `l3-g2`)*
  - آزمون رجیستری، تطابق دقیق ۵ مثال منبع و تفکیک ۳ مثال تکمیلی، هر ۵ کد خطا، پذیرش پاسخ‌های معادل (`didn't know / did not know`، `was watching / arrived` با/بدون فاصله دور `/`)، تفکیک لغزش املایی (`were visitting` ← `spelling-mistake`)، فعال‌سازی بازآموزی خط زمانی ۳الگویی و دکمهٔ `verbs` پس از ۲ خطای پیاپی، عبور متوالی از **هر ۲ چرخهٔ مورد ویژه** (اطمینان از `isComplete === false` پس از چرخهٔ اول)، معیار پایان ۳قالبی، تمرین بازیابی ۲جمله‌ای و کنترل خودکار سقف `≤ ۱۹۰` خط.

**معیار پذیرش قدم ۲:**
- [x] تمام ۱۳ فایل تست واحد در `src/lib/grammar-practice/__tests__/*.test.ts` و `grammar-studio-upgrade.test.ts` ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشته باشد و `src/data/vision-one/*` دست‌نخورده بماند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۲ (`2026-12-06`):**  
> - **تست‌های واحد:** `۷۴ / ۷۴` آزمون در تمام `۱۳` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`) ۱۰۰٪ سبز (`۵` تست جامع جدید در `v1-l3-g1.test.ts` شامل رجیستری، انزوای `l3-g2`، تطابق ۵ مثال منبع و ۳ مثال تکمیلی، هر ۵ کد خطا، پاسخ‌های معادل، تفکیک لغزش املایی `were visitting`، بازآموزی ۳شاخه‌ای با پیوند `verbs`، عبور متوالی از هر ۲ چرخهٔ مورد ویژه، معیار پایان ۳قالبی، بازیابی ۲جمله‌ای و خلوص LTR فرمول‌های بازآموزی).  
> - **کنترل سقف خطوط خام (`split("\n").length`) و جداسازی لایه‌ها (بدون React/DOM):**  
>   - `src/lib/grammar-practice/topics/v1-l3-g1-special-cases.ts`: `۱۸۳` خط *(≤ ۱۸۵)*  
>   - `src/lib/grammar-practice/topics/v1-l3-g1-rules.ts`: `۱۲۱` خط *(≤ ۱۷۵)*  
>   - `src/lib/grammar-practice/topics/v1-l3-g1-items.ts`: `۱۷۵` خط *(≤ ۱۸۵)*  
>   - `src/lib/grammar-practice/topics/v1-l3-g1-extra-items.ts`: `۸۶` خط *(≤ ۱۱۰)*  
>   - `src/lib/grammar-practice/topics/v1-l3-g1.ts`: `۱۳۶` خط *(≤ ۱۵۰)*  
>   - `src/lib/grammar-practice/registry.ts`: `۴۴` خط *(≤ ۵۰)*  
>   - `src/lib/grammar-practice/__tests__/v1-l3-g1.test.ts`: `۱۸۴` خط *(≤ ۱۸۵)*  
> - **بیلد و لینت:** `compile_applet` موفق و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار.  
> - **عدم رگرسیون و دست‌نخوردگی منابع:** هیچ تغییری در `src/data/vision-one/*` و `src/components/book/grammar/*` داده نشد، تمام فرمول‌های `choiceEn`، `leftFormulaEn` و `rightFormulaEn` فاقد کاراکتر فارسی (خالص LTR) تأیید شدند و مبحث ثبت‌نشدهٔ بعدی (`vision-one:l3-g2`) بدون تغییر حفظ شد.

---

### قدم ۳: همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (`Integration Guard`)

**هدف:** بدون نیاز به هیچ تغییر اضافی در لایهٔ UI (چون `RemediationCard`، `SpecialCaseCycle` و دکمهٔ `referenceAction` به آزمایشگاه افعال بی‌قاعده تمام نیازهای `l3-g1` را از پیش پشتیبانی می‌کنند)، تضمین استقلال ذخیره‌سازی پیشرفت `vision-one:l3-g1` در `vision_grammar_studio_v2` و افزودن تمام فایل‌های جدید `l3-g1` به دروازهٔ خودکار کنترل سقف خطوط استودیو گرامر.

**فایل‌های ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-studio-upgrade.test.ts` *(سقف ≤ ۱۹۰ خط؛ کنونی `174` خط — با فشرده‌سازی منظم آرایهٔ مسیرها و حلقهٔ تست استقلال استور زیر سقف `≤ ۱۹۰` ماند)*
  - افزودن `retrieval-past-continuous.ts` و همهٔ ۵ فایل `v1-l3-g1*.ts` به کنترل خودکار سقف `≤ ۱۹۰` خط.
  - افزودن آزمون استقلال ثبت پیشرفت `vision-one:l3-g1` از `r1`، `r2`، `l1-g1`، `l1-g2`، `l2-g1` و `completedByBook` (و حفظ آن هنگام حذف `r1` یا تغییر وضعیت «مطالعه شد»).

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد، بیلد (`compile_applet`) و لینت (`lint_applet`) بدون خطا عبور کنند.
- [x] `grammar-studio-upgrade.test.ts` زیر سقف `≤ ۱۹۰` خط باقی بماند و هیچ کامپوننت UI تغییر نکند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۳ (`2026-12-06`):**  
> - **فایل ویرایش‌شده و سقف خطوط:** `src/lib/grammar-studio-upgrade.test.ts` برابر با `۱۷۴` خط خام *(≤ ۱۹۰)*؛ شامل پوشش کنترل سقف `≤ ۱۹۰` خط برای `retrieval-past-continuous.ts` و هر ۵ ماژول `v1-l3-g1*.ts` و تست کامل استقلال ذخیره‌سازی `practiceProgressByBook["vision-one"]["l3-g1"]` از `r1..l2-g1` و `completedByBook`.  
> - **تست‌ها، بیلد و لینت:** `۷۴ / ۷۴` تست واحد در تمام `۱۳` فایل تست سبز، `compile_applet` موفق و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار.  
> - **تضمین صفر تغییر در UI و منابع:** هیچ کامپوننتی در `src/components/book/grammar/*` و هیچ فایل منبعی در `src/data/vision-one/*` تغییر داده نشد.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری مبحث `vision-one:l3-g1` در مرورگر واقعی (دسکتاپ تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق هر ۵ کد خطا، بازآموزی خط زمانی ۳الگویی و دکمهٔ آزمایشگاه افعال، هر ۲ چرخهٔ مورد ویژه، بازیابی ۲جمله‌ای و حفظ رفتار مستقل `#grammar-l3-g2`، تأیید بیلد/لینت و به‌روزرسانی سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام فایل‌های تست واحد در `src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`.
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های ایجاد/ویرایش‌شده در قدم‌های ۱ تا ۳ و دست‌نخوردگی کامل `src/data/vision-one/*` و `src/components/book/grammar/*`.
  - [x] اجرای هم‌زمان `compile_applet` و `lint_applet`.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=vision-one&view=grammar` ← باز کردن `#grammar-l3-g1` و تأیید حفظ رفتار طبیعی روی مبحث ثبت‌نشدهٔ `#grammar-l3-g2`.
  - [x] عبور کامل از جریان `l3-g1`:
    - بررسی تشخیصی ۲سؤالی آغازین (`was cleaning` در برابر `knocked`، و تطابق `We → were` / `The phone → was`) ← ورود به تمرین‌ها.
    - آزمون نردبان خطا روی MCQهای منبع درس ۳ (`q1–q3`) و حل درست آن‌ها.
    - آزمون جای‌خالی‌های `q4–q6` (شامل تفکیک لغزش املایی روی `were visitting` ← اصلاح به `were visiting`، فعل بی‌قاعدهٔ `came` در `q5` و ۲ خطای پیاپی برای فعال‌سازی **کارت بازآموزی خط زمانی ۳الگویی** + تأیید نمایش دکمهٔ «مرور جدول افعال بی‌قاعده در آزمایشگاه» ← حل `ref-1` و `ref-2` شامل `heard` ← جای‌خالی دوطرفهٔ `q6` با `was watching / arrived` و کادر استدلال/اطمینان).
    - تکمیل `q7` (ساختار سؤالی و منفی تکمیلی: `Were / studying / weren't`) و `q8` (مرتب‌سازی `When the phone rang, she was writing a letter.` + کادر استدلال/اطمینان) و تحقق معیار ۳قالبی (`≥ ۵` پاسخ درست از ۳ قالب `mcq`، `fill-blank` و `word-order`).
    - عبور کامل از **هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه**:
      1. `چرخهٔ ۱ از ۲` (دو عمل هم‌زمان و طولانی: خطای عمدی `watched` در تشخیص ← گام ۵ ← انتخاب `was watching` ← تثبیت `was walking` و `were playing`).
      2. `چرخهٔ ۲ از ۲` (افعال حالتی: خطای عمدی `was seeing` در تشخیص ← گام ۵ ← انتخاب `saw` ← تثبیت `didn't know` و `heard`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` همراه با یادآوری نبود تسلط دائمی.
    - تست تمرین بازیابی ۲جمله‌ای (`I was studying when my friend called me yesterday.` و `While my mother was cooking, I was studying.`) و مشاهدهٔ بازخورد ساختاری آفلاین بدون خطا.
    - ریلود کامل صفحه در تم تیره و تأیید ماندگاری `practiceProgressByBook["vision-one"]["l3-g1"].passed === true` در `vision_grammar_studio_v2`، نمایش `تمرین گذرانده شد` در هدر `#grammar-l3-g1` کاملاً مستقل از «مطالعه شد»، `r1`، `r2`، `l1-g1`، `l1-g2` و `l2-g1`.
  - [x] بررسی بصری اسکرین‌شات‌های دسکتاپ (روشن و تیره) و موبایل `390×844`: خوانایی فارسی RTL و انگلیسی خالص LTR (بدون تداخل bidi)، سرریز افقی `0px` و `0` خطا/هشدار در کنسول مرورگر.
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `l3-g1` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی زنده و راستی‌آزمایی نهایی قدم ۴ (`2026-12-06`):**  
> - **ممیزی سرتاسری مرورگر Chromium (دسکتاپ روشن/تیره `1280×800` + موبایل `390×844`):**
>   - **انزوای مبحث ثبت‌نشده (`#grammar-l3-g2`):** تأیید شد که `#grammar-l3-g2` پنل جدید تمرین را رندر نمی‌کند (`hasPracticePanel: false`) و همچنان «خودآزمایی امتحانی این درس» را بدون تغییر نمایش می‌دهد (`hasLegacyQuizSeedCheck: true`).
>   - **جریان کامل `#grammar-l3-g1`:** بررسی تشخیصی ۲سؤالی، نردبان خطای `q1`، حل `q1–q3`، تفکیک خطای املایی روی `were visitting` در `q4`، فعال‌سازی کارت بازآموزی خط زمانی ۳الگویی با فرمول‌های خالص LTR (`When + V2, was/were + V-ing (~~~ X)` و `While + was/were + V-ing, V2 (~~~ X)`) و دکمهٔ «مرور جدول افعال بی‌قاعده در آزمایشگاه» پس از ۲ خطای پیاپی، حل `ref-1`/`ref-2` و `q5` (`came`)، جای‌خالی دوطرفهٔ `q6` (`was watching / arrived`) و مرتب‌سازی `q8` همراه با کادر استدلال/اطمینان، ساختار سؤالی/منفی `q7`، عبور متوالی از هر ۲ چرخهٔ مورد ویژه (`چرخهٔ ۱ از ۲` و `چرخهٔ ۲ از ۲` شامل گام ۵ راهنمای متمرکز و تثبیت‌ها)، نمایش بنر پایان `تمرین این مبحث با موفقیت گذرانده شد` همراه با یادآوری نبود تسلط دائمی، و بررسی ساختاری سبز هر ۲ جملهٔ بازیابی (`I was studying when my friend called me yesterday.` و `While my mother was cooking, I was studying.`) همگی با موفقیت راستی‌آزمایی شدند.
>   - **ماندگاری پس از ریلود در تم تیره:** `practiceProgressByBook["vision-one"]["l3-g1"].passed === true` در `vision_grammar_studio_v2` حفظ شد، برچسب `تمرین گذرانده شد` در هدر `#grammar-l3-g1` نمایش داده شد و برچسب «مطالعه شد» مستقل (`false`) باقی ماند.
>   - **کیفیت بصری، RTL/LTR و کنسول:** بررسی اسکرین‌شات‌های دسکتاپ روشن، دسکتاپ تیره و موبایل `390×844` بدون هیچ تداخل bidi، با سرریز افقی `0px` در هر سه نما و `0` خطای کنسول/صفحه تأیید شد.
> - **به‌روزرسانی سند جامع:** ردیف `l3-g1` در `grammar-teaching-system-master-plan.md` تیک خورد (`- [x]`) و به وضعیت `تمرین و بازخورد اضافه شد` تغییر یافت.
