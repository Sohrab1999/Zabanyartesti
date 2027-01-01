# نقشهٔ راه اجرایی مبحث `[l4-g1]` — افعال ناقص و `have to` (`Modals — can / could / may / might / should / must / have to`)

> **پایه / کتاب / درس:** پایه دهم · `vision-one` (Vision 1) · درس ۴ (`Traveling the World`)  
> **شناسهٔ مبحث:** `l4-g1` (کلید سراسری رجیستری: `vision-one:l4-g1`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۶ (`2026-12-07`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md)  
> - [`../grade-10-vision-one__r1_to_l4-g3.md`](../grade-10-vision-one__r1_to_l4-g3.md) *(خطوط ۶۳۷ تا ۷۱۶)*  
> - [`../grammar-roadmap-grade-10-vision-one.md`](../grammar-roadmap-grade-10-vision-one.md) *(بخش ۱ — مبحث ۹، خطوط ۳۶۴ تا ۳۹۸)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** موتور تمرین، نمودار تصمیم‌گیری ۳شاخه‌ای بازآموزی، چرخهٔ ۶مرحله‌ای دوگانهٔ موارد ویژه (`specialCases`)، استور و UI ساخته‌شده در [`./r1-present-simple-continuous-execution-roadmap.md`](./r1-present-simple-continuous-execution-roadmap.md) (`۶ / ۶`) تا [`./l3-g3-state-action-verbs-execution-roadmap.md`](./l3-g3-state-action-verbs-execution-roadmap.md) (`۴ / ۴`)  
> **وضعیت اجرا:** تکمیل‌شده (`۴ / ۴` قدم تکمیل‌شده و ممیزی‌شده)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
2. **دست‌نخوردگی کامل منابع کتاب:** فایل‌های `src/data/vision-one/grammar.ts` (خطوط ۳۱۷–۳۵۵)، `src/data/vision-one/book-meta.ts` و `src/data/vision-one/questions-grammar-lessons.ts` (درس ۴، خطوط ۷۳–۸۰) به هیچ وجه تغییر داده نمی‌شوند.
3. **مدیریت شفاف ۳ نکتهٔ ثبت‌شده در منبع درس ۴ (`l4-g1`):**
   - **پوشش کامل ۶ تست شفاف از ۸ تست منبع درس ۴ (خطوط ۷۳–۸۰):** تست‌های شفاف و غیرمبهم درس ۴ عیناً با `origin: "textbook"` در تمرین‌های اصلی و انتقالی قرار می‌گیرند: خط ۷۳ (`could` — توانایی گذشته)، خط ۷۴ (`may` — تردید `I don't know`)، خط ۷۷ (`should` — توصیه `what ___ I do?`)، خط ۷۸ (`must` — قانون فرودگاه)، خط ۷۹ (`may` — `I'm not sure`) و خط ۸۰ (`Can` — درخواست مؤدبانه). از به‌کارگیری تست خط ۷۵ (`Don't touch my school things...`) به‌دلیل ابهام معنایی متن منبع در تمرین خودکار پرهیز می‌شود.
   - **وفاداری کامل به ۵ جملهٔ منبع (`grammar.ts` خطوط ۳۴۳ و ۳۴۹–۳۵۱) + تفکیک مثال‌های تکمیلی:** هر ۳ مثال بلوک `examples` (`Their son can speak Japanese very well.` · `My sister has to wash all dirty dishes after dinner.` · `You mustn't forget to turn off the lights.`) و هر ۲ مثال نکتهٔ کنکوری خط ۳۴۳ (`They must be very tired.` · `You can't be hungry.`) دقیقاً با `origin: "textbook"` ثبت می‌شوند و ۴ مثال تکمیلی سند بالادستی برای پوشش خلأ ثبت‌شده در منبع (شکل منفی/سؤالی `have to` و کاربرد مستقل `could / may / should`) با برچسب شفاف `origin: "supplementary"` جدا می‌گردند.
   - **پوشش کامل هر ۲ استثنای منبع‌دار (خطوط ۳۳۸ و ۳۴۳):** (۱) صرف و منفی/سؤالی کردن `have to / has to / had to` با `do/does/did` و بازگشت `has/had` به `have to`؛ (۲) حدس منطقی مثبت (`must`) در برابر حدس منطقی منفی (`can't`، نه `mustn't`) + الزام شکل سادهٔ `be` پس از همهٔ افعال ناقص.
4. **بهره‌برداری بدون تغییر از زیرساخت UI موجود (Zero UI Churn) + انضباط خالص LTR:**
   - هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه مستقیماً روی موتور آمادهٔ `specialCases` و `SpecialCaseCycle` (مشابه `l3-g1` و `l3-g2`) اجرا می‌شوند.
   - کارت بازآموزی (`RemediationCard`) از پیش هر دو بخش `decisionBranches` (۳ شاخهٔ تصمیم: قانون/ممنوعیت `must/mustn't`، بی‌نیازی `doesn't/didn't have to`، و حدس منطقی `must be / can't be`) و `comparisonRows` (جدول سه‌سطری مقایسه‌ای `mustn't / doesn't have to / can't be` و `do/does/did + have to`) را پشتیبانی می‌کند؛ بنابراین هیچ تغییری در `src/components/book/grammar/*` لازم نیست.
   - **قانون خلوص LTR:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn` و `rightFormulaEn` در `v1-l4-g1-rules.ts` باید فقط شامل عبارات خالص انگلیسی/ASCII (بدون کاراکتر فارسی درون کادر `dir="ltr"`) باشند.
5. **پوشش کامل ۴ کد خطای اختصاصی + تفکیک دقیق لغزش املایی و پاسخ‌های معادل:**
   - هر ۴ کد خطای سند بالادستی (`l4g1-to-or-inflection-after-modal`، `l4g1-have-to-auxiliary-error`، `l4g1-function-mismatch` و `l4g1-mustnt-instead-of-cant-deduction`) با نردبان ۳پله‌ای پیاده‌سازی می‌شوند.
   - پاسخ‌های معادل کامل و مخفف (`can't / cannot / can not`، `mustn't / must not`، `doesn't have to / does not have to`، `didn't have to / did not have to`) و با/بدون علامت سؤال در مرتب‌سازی پذیرفته می‌شوند و لغزش‌های املایی واقعی (مانند `mustntt` یا `coudl` یا `shoudl`) به مسیر `spelling-mistake` هدایت می‌شوند.
6. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام):** هیچ فایل جدید یا ویرایش‌شده‌ای نباید از `۱۹۰` خط خام (`content.split("\n").length`) عبور کند (`module-types.ts` زیر سقف `≤ ۱۱۰` خط باقی می‌ماند).
7. **استقلال پیشرفت و مبحث ثبت‌نشدهٔ بعدی:** پیشرفت تمرین `vision-one:l4-g1` در `practiceProgressByBook["vision-one"]["l4-g1"]` مستقل از `r1` تا `l3-g3` و `completedByBook` ذخیره می‌شود، و مبحث ثبت‌نشدهٔ بعدی (`#grammar-l4-g2` — حروف اضافه زمان و مکان) رفتار پیشین خود را بدون تغییر حفظ می‌کند.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
├── lib/grammar-practice/
│   ├── module-types.ts                                  (قدم ۱ — ویرایش کمینه: افزودن ۳ حالت modals-* در RetrievalTargetTense)
│   ├── retrieval-modals.ts                              (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین ۳جمله‌ای بازیابی should / can't be / Did...have to)
│   ├── retrieval-checker.ts                             (قدم ۱ — ویرایش کمینه: دیسپچ حالت‌های modals-* به retrieval-modals.ts)
│   ├── registry.ts                                      (قدم ۲ — ویرایش کمینه: ثبت V1_L4_G1_TOPIC با کلید vision-one:l4-g1)
│   ├── topics/
│   │   ├── v1-l4-g1-special-cases.ts                    (قدم ۲ — ایجاد: ۲ چرخهٔ ۶مرحله‌ای منبع — have to با do/does/did و حدس منطقی can't + be ساده)
│   │   ├── v1-l4-g1-rules.ts                            (قدم ۲ — ایجاد: ۴ کد خطای l4-g1، نردبان ۳پله‌ای، نمودار ۳شاخه‌ای و جدول ۳سطری بازآموزی)
│   │   ├── v1-l4-g1-items.ts                            (قدم ۲ — ایجاد: ۸ تمرین اصلی ساده/متوسط/دشوار در ۳ قالب + استدلال و اطمینان)
│   │   ├── v1-l4-g1-extra-items.ts                      (قدم ۲ — ایجاد: ۲ تمرین تقویتی پس از بازآموزی + ۲ تمرین انتقالی از تست‌های منبع درس ۴)
│   │   └── v1-l4-g1.ts                                  (قدم ۲ — ایجاد: متادیتا، تشخیصی ۲سؤالی، ۵ مثال منبع + ۴ تکمیلی، بازیابی ۳جمله‌ای)
│   └── __tests__/
│       ├── modals-retrieval.test.ts                     (قدم ۱ — ایجاد: تست بررسی‌کنندهٔ ۳جمله‌ای بازیابی l4-g1 و کنترل سقف ≤۱۹۰ خط)
│       ├── v1-l4-g1.test.ts                             (قدم ۲ — ایجاد: تست جامع تمرین‌ها، ۴ کد خطا، ۲ چرخهٔ ویژه، ۳ قالب و سقف ≤۱۹۰ خط)
│       ├── v1-r1.test.ts                                (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l4-g1 به l4-g2)
│       ├── v1-r2.test.ts                                (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l4-g1 به l4-g2)
│       ├── v1-l1-g1.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l4-g1 به l4-g2)
│       ├── v1-l1-g2.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l4-g1 به l4-g2)
│       ├── v1-l2-g1.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l4-g1 به l4-g2)
│       ├── v1-l3-g1.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l4-g1 به l4-g2)
│       ├── v1-l3-g2.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l4-g1 به l4-g2)
│       └── v1-l3-g3.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l4-g1 به l4-g2)
│
└── lib/grammar-studio-upgrade.test.ts                   (قدم ۳ — ویرایش کمینه: افزودن فایل‌های l4-g1 به کنترل سقف خطوط و تست استقلال استور)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۳جمله‌ای افعال ناقص و `have to` | Domain / Pure Logic | `retrieval-modals.ts`، ویرایش کمینهٔ `module-types.ts` و `retrieval-checker.ts` + تست واحد | زیرساخت `r1..l3-g3` | انجام شد ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `vision-one:l4-g1` و ثبت در رجیستری | Content / Data | `v1-l4-g1-special-cases.ts`, `rules`, `items`, `extra-items`, `v1-l4-g1.ts`, ثبت در `registry.ts` + تست واحد | قدم ۱ | انجام شد ✅ |
| **قدم ۳** | همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (بدون تغییر UI) | Integration / Guard | ویرایش کمینهٔ `grammar-studio-upgrade.test.ts` (و بررسی نبود رگرسیون در UI) | قدم ۱ و ۲ | در انتظار |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره و موبایل) و بستن دروازه‌های کیفیت | QA / Verification | ممیزی زنده روی `#grammar-l4-g1` و `#grammar-l4-g2`، RTL/LTR، Lint/Build، تست‌ها و ثبت پوشش در سند جامع | قدم ۳ | در انتظار |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۳جمله‌ای افعال ناقص (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `vision-one:l4-g1` و ثبت در رجیستری (`Content & Registry`)
- [ ] **قدم ۳:** همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (`Integration Guard`)
- [ ] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۳جمله‌ای افعال ناقص (`Domain Extensions`)

**هدف:** افزودن بررسی‌کنندهٔ کاملاً قاعده‌محور، آفلاین و سازگار با گذشته برای تمرین بازیابی ۳جمله‌ای مبحث `vision-one:l4-g1` دقیقاً مطابق سند بالادستی: (۱) یک توصیه با `should + V1` بدون `to` یا صرف فعل، (۲) یک حدس منطقی منفی با `can't be / cannot be` با کشف دام `mustn't be` و `can't is/are`، و (۳) یک سؤال گذشته با `Did ... have to ...?` با کشف دام‌های `Did ... had to` و `Had ... to`؛ بدون هیچ وابستگی به React/DOM یا تغییر در رفتار مباحث پیشین (`r1` تا `l3-g3`).

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/module-types.ts` *(سقف سخت ≤ ۱۱۰ خط؛ کنونی `101` خط)*
  - افزودن یک سطر به اتحاد `RetrievalTargetTense`:
    `"modals-should-advice" | "modals-cant-deduction" | "modals-did-have-to"`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-modals.ts` *(سقف ≤ ۱۷۵ خط؛ کنونی `172` خط)*
  - تابع خالص `checkModalsRetrievalSentence(sentence, lower, field, disclaimerFa)`:
    1. **`modals-should-advice` (جملهٔ ۱ — توصیه با `should + V1`):**
       - چک ۱: وجود `should` (یا `shouldn't / should not`) همراه با فعل پس از آن.
       - چک ۲: نبود `to` اضافه (`should to ...`)، نبود شکل‌های صرف‌شدهٔ `be` (`should is/are/am/was/were`) و نبود صرف `-s / -ing` مستقیم روی فعل پس از `should`.
       - چک ۳: جملهٔ کامل انگلیسی (حداقل ۴ واژه با فاعل و توصیهٔ روشن).
    2. **`modals-cant-deduction` (جملهٔ ۲ — حدس منطقی منفی با `can't be`):**
       - چک ۱: وجود `can't be` یا `cannot be` یا `can not be` (تشخیص دقیق اگر دانش‌آموز به‌جای `can't` از `mustn't be` استفاده کرده باشد و یادآوری نکتهٔ کنکوری منبع خط ۳۴۳، یا اگر به‌جای `be` ساده از `is/are/am` استفاده کرده باشد).
       - چک ۲: نبود `to` اضافه (`can't to be`) یا صرف غلط پس از `can't`.
       - چک ۳: جملهٔ کامل انگلیسی (حداقل ۴ واژه همراه با صفت/مکمل منطقی پس از `be`).
    3. **`modals-did-have-to` (جملهٔ ۳ — سؤال گذشته با `Did ... have to ...?`):**
       - چک ۱: شروع سؤال با `Did` (یا `Wh + did`) + فاعل + ساختار **`have to`** (تشخیص دقیق خطاهای `Did ... had to`، `Did ... has to` و `Had <subject> to`).
       - چک ۲: وجود فعل ساده (`V1`) پس از `have to` (نبود `to` تکراری یا `-ed / -ing` پس از `have to`).
       - چک ۳: قالب پرسشی کامل (علامت سؤال `?` یا ترتیب پرسشی صحیح + حداقل ۵ واژه).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-checker.ts` *(سقف ≤ ۱۷۵/۱۸۵ خط؛ کنونی `174` خط)*
  - دیسپچ `field.targetTense.startsWith("modals-")` به `checkModalsRetrievalSentence` از طریق جدول دیسپچ `PREFIX_CHECKERS` بدون تغییر در منطق مباحث `r1` تا `l3-g3`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/modals-retrieval.test.ts` *(سقف ≤ ۱۵۰ خط؛ کنونی `140` خط)*
  - آزمون هر ۳ حالت بازیابی روی جمله‌های درست (`You should see a doctor today.` · `You can't be hungry right now.` · `Did he have to wake up early yesterday?`) و خطاهای هدف (`You should to study more.` · `She should is careful.` · `You mustn't be hungry.` · `He can't is at home.` · `Did he had to wake up early?` · `Had he to stay at home?`) + کنترل سقف `≤ ۱۹۰` خط (`module-types.ts ≤ 110`) و نبود ایمپورت React/DOM.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین (`۹۶` تست) و تست جدید `modals-retrieval.test.ts` ۱۰۰٪ سبز شوند.
- [x] تمام فایل‌های ایجاد/ویرایش‌شده زیر سقف مجاز و بدون ایمپورت React/DOM باشند، و `compile_applet` + `lint_applet` بدون خطا عبور کنند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۱ (`2026-12-07`):**  
> - **تست‌های واحد:** `۱۰۱ / ۱۰۱` آزمون در تمام `۱۸` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`) ۱۰۰٪ سبز (`۵` تست جدید در `modals-retrieval.test.ts` شامل هر ۳ حالت بازیابی `should`، `can't be` و `Did ... have to ...?`، کشف خطاهای `should to / should is / should going / mustn't be / can't is / Did ... had to / Had ... to`، عدم رگرسیون روی مباحث پیشین و کنترل سقف خطوط).  
> - **کنترل سقف خطوط خام (`split("\n").length`) و جداسازی لایه‌ها (بدون React/DOM):**  
>   - `src/lib/grammar-practice/module-types.ts`: `۱۰۱` خط *(≤ ۱۱۰)*  
>   - `src/lib/grammar-practice/retrieval-modals.ts`: `۱۷۲` خط *(≤ ۱۷۵)*  
>   - `src/lib/grammar-practice/retrieval-checker.ts`: `۱۷۴` خط *(≤ ۱۷۵ / ۱۸۵؛ با دیسپچ جدولی `PREFIX_CHECKERS`)*  
>   - `src/lib/grammar-practice/__tests__/modals-retrieval.test.ts`: `۱۴۰` خط *(≤ ۱۵۰)*  
> - **بیلد و لینت:** `compile_applet` موفق و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار.  
> - **دست‌نخوردگی منابع و UI:** هیچ تغییری در `src/data/vision-one/*` و `src/components/book/grammar/*` داده نشد.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `vision-one:l4-g1` و ثبت در رجیستری (`Content & Registry`)

**هدف:** تدوین کامل محتوای آموزشی مبحث `vision-one:l4-g1` شامل هر ۴ کد خطای اختصاصی با نردبان ۳پله‌ای، نمودار تصمیم‌گیری ۳شاخه‌ای و جدول سه‌سطری بازآموزی (`mustn't` ممنوعیت / `doesn't have to` بی‌نیازی / `can't be` حدس منفی با فرمول‌های خالص LTR)، هر **۲ چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع** (خطوط ۳۳۸ و ۳۴۳)، ۸ تمرین اصلی درجه‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش عین‌به‌عین تست‌های شفاف درس ۴ (خطوط ۷۳، ۷۴، ۷۷، ۷۸، ۷۹، ۸۰)، تمرین‌های تقویتی/انتقالی، بازیابی ۳جمله‌ای و ثبت در `registry.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l4-g1-special-cases.ts` *(سقف ≤ ۱۸۵ خط؛ کنونی `175` خط)*
  - صادرات `V1_L4_G1_SPECIAL_CASES` شامل **۲ چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع**:
    1. **چرخهٔ ۱ (`v1-l4-g1-sc-have-to` — منبع: note خط ۳۳۸):** صرف، منفی و سؤالی کردن `have to / has to / had to` با `do/does/did` و بازگشت به `have to`:
       - گام ۱–۲: قاعدهٔ عمومی (`must/can/should` خودشان با `not` و جابه‌جایی منفی/سؤالی می‌شوند) ↔ شرط ویژه (`have to / has to / had to` شبیه‌ناقص است؛ با `do/does/did` منفی/سؤالی می‌شود و بعد از آن‌ها `has/had` به **`have to`** برمی‌گردد).
       - گام ۳ (`generalLabelFa: "فعل ناقص واقعی (must / can):"`، `specialLabelFa: "شبیه‌ناقص have to (با do/does/did):"`):
         - `She mustn't go.` ↔ `She doesn't have to go.`
         - `He had to stay.` ↔ `Did he have to stay? / He didn't have to stay.`
       - گام ۴ (تشخیص — `fill-blank` دقیق سند بالادستی): `Yesterday, Reza ___ (not have to) stay at home, so he went out.` ← پذیرش `didn't have to` و `did not have to` (`didn't had to` / `hadn't to` / `doesn't have to` ← `l4g1-have-to-auxiliary-error`).
       - گام ۵ (راهنمای متمرکز): نشانهٔ `Yesterday` زمان گذشته را نشان می‌دهد ← کمکی گذشته `didn't` + شکل سادهٔ **`have to`** (هرگز `didn't had to` یا `hadn't to`).
       - گام ۶ (۲ تمرین تثبیت در بافت تازه — `fill-blank`):
         - `v1-l4-g1-sc1-c1`: `Does your sister ___ (have to) study tonight?` ← `have to` (`has to` / `had to` ← `l4g1-have-to-auxiliary-error`).
         - `v1-l4-g1-sc1-c2`: `She ___ (not have to) wear a uniform on Fridays.` ← پذیرش `doesn't have to` و `does not have to` (`hasn't to` / `doesn't has to` / `don't have to` ← `l4g1-have-to-auxiliary-error`).
    2. **چرخهٔ ۲ (`v1-l4-g1-sc-deduction-be` — منبع: نکتهٔ کنکوری خط ۳۴۳):** حدس منطقی مثبت (`must`) در برابر منفی (`can't`، نه `mustn't`) + کاربرد `be` ساده پس از همهٔ افعال ناقص:
       - گام ۱–۲: قاعدهٔ عمومی (منفی `must` می‌شود `mustn't` و برای مفرد `is` می‌آید) ↔ شرط استثنای منبع (در **حدس منطقی**، متضاد `must be` برابر **`can't be`** است نه `mustn't be`؛ و پس از هر فعل ناقص فقط خودِ **`be`** می‌آید نه `am/is/are`).
       - گام ۳ (`generalLabelFa: "حدس منطقی مثبت / ممنوعیت:"`، `specialLabelFa: "حدس منطقی منفی و be ساده:"`):
         - `They worked all day; they must be very tired.` ↔ `You just ate two pizzas; you can't be hungry!` *(برگرفته از مثال‌های خط ۳۴۳ منبع)*
         - `You mustn't park here.` ↔ `He may be asleep now.`
       - گام ۴ (تشخیص — `mcq` دقیق سند بالادستی): `That man ___ be Ali; Ali is in Tabriz right now!` ← `can't` (دام `mustn't` ← `l4g1-mustnt-instead-of-cant-deduction`، دام `doesn't have to` ← `l4g1-function-mismatch`، دام `can't is` ← `l4g1-to-or-inflection-after-modal`).
       - گام ۵ (راهنمای متمرکز): جمله دربارهٔ «غیرممکن بودن از نظر منطقی» است نه قانون ← **`can't`**؛ و بعد از همهٔ افعال ناقص فقط `be` ساده می‌آید.
       - گام ۶ (۳ تمرین تثبیت در بافت تازه — `mcq` دقیق سند بالادستی):
         - `v1-l4-g1-sc2-c1`: `He isn't answering the phone. He ___ asleep.` ← `may be` (`may is` / `may to be` / `might is` ← `l4g1-to-or-inflection-after-modal`).
         - `v1-l4-g1-sc2-c2`: `Visitors ___ smoke inside the hospital; it is strictly forbidden.` ← `mustn't` (`don't have to` / `can't be` / `must to not`).
         - `v1-l4-g1-sc2-c3`: `Tomorrow is a holiday, so Mina ___ wake up at 6 a.m.` ← `doesn't have to` (`mustn't` / `can't` / `hasn't to`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l4-g1-rules.ts` *(سقف ≤ ۱۷۵ خط؛ کنونی `105` خط)*
  - هر ۴ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای:
    1. `l4g1-to-or-inflection-after-modal`: آوردن `to`، `-s`، `-ing` یا `am/is/are` پس از فعل ناقص (`must to go`، `can speaks`، `may is sick`).
    2. `l4g1-have-to-auxiliary-error`: منفی/سؤالی غلط `have to / has to / had to` (`haven't to`، `doesn't has to`، `didn't had to`، `Had he to...?`).
    3. `l4g1-function-mismatch`: خلط کارکرد معنایی و زمانی `should / must / may / might / can / could / doesn't have to`.
    4. `l4g1-mustnt-instead-of-cant-deduction`: به‌کارگیری `mustn't` به‌جای `can't` در حدس منطقی منفی.
  - تعریف `V1_L4_G1_REMEDIATION` (`triggerAfterConsecutive: 2`):
    - **`decisionBranches` (۳ شاخهٔ تصمیم — تمام `choiceEn` و `exampleEn` خالص LTR):**
      1. `۱. قانون یا ممنوعیت شدید`: `must / mustn't + V1` — نشانه: قانون، تابلو هشدار، اکیداً ممنوع — مثال: `You mustn't forget the lights.`
      2. `۲. بی‌نیازی یا نبود اجبار`: `don't / doesn't / didn't + have to + V1` — نشانه: مجبور نیست / اختیاری است (همیشه `have to` ساده) — مثال: `She doesn't have to go.`
      3. `۳. حدس منطقی مثبت یا منفی`: `must be (positive) | can't be (negative)` — نشانه: استنتاج منطقی با دلیل (هرگز `mustn't be`) — مثال: `You can't be hungry.`
    - **`comparisonRows` (جدول سه‌سطری دقیق سند بالادستی با فرمول‌های خالص LTR):**
      1. ممنوعیت قانونی (`mustn't`) ↔ بی‌نیازی و نبود اجبار (`doesn't have to`): `You mustn't park here.` ↔ `She doesn't have to wear a uniform.`
      2. حدس منطقی مثبت (`must be`) ↔ حدس منطقی منفی (`can't be`): `They must be very tired.` ↔ `You can't be hungry.`
      3. سؤالی/منفی `have to` با `do/does/did` ↔ قانون `modal + V1 / be`: `Did he have to wake up early?` ↔ `She may be sick today.`
    - **`reinforcementItemIds`:** `["v1-l4-g1-ref-1", "v1-l4-g1-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l4-g1-items.ts` *(سقف ≤ ۱۸۵ خط؛ کنونی `167` خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش عین‌به‌عین تست‌های شفاف درس ۴ (خطوط ۷۳، ۷۴، ۷۷، ۷۸):**
    1. `v1-l4-g1-q1` (`easy` · `mcq` · `textbook` درس ۴ خط ۷۳ عیناً): `When I was a child I ___ climb the trees easily but now I can't.` ← `could` (`might`, `should`, `can` ← `l4g1-function-mismatch`).
    2. `v1-l4-g1-q2` (`easy` · `mcq` · `textbook` درس ۴ خط ۷۴ عیناً): `A: "Why isn't Ali in class?" B: "I don't know. He ___ be sick today."` ← `may` (`can`, `should`, `must` ← `l4g1-function-mismatch`).
    3. `v1-l4-g1-q3` (`easy` · `mcq` · `textbook` درس ۴ خط ۷۷ عیناً): `A: "I'm going to be late for the bus, what ___ I do?" B: "You can take a taxi."` ← `should` (`can`, `may`, `must` ← `l4g1-function-mismatch`).
    4. `v1-l4-g1-q4` (`easy` · `mcq` · `textbook` درس ۴ خط ۷۸ عیناً): `All foreign passengers ___ present their passports at the airport.` ← `must` (`should`, `can`, `could` ← `l4g1-function-mismatch`).
    5. `v1-l4-g1-q5` (`medium` · `fill-blank` · `supplementary` — `modal + be` ساده): `She isn't answering the phone. She ___ (may / be) sick today.` ← `may be` (`may is` / `may to be` / `may being` ← `l4g1-to-or-inflection-after-modal`، `must be` ← `l4g1-function-mismatch`).
    6. `v1-l4-g1-q6` (`medium` · `fill-blank` · `textbook` بر پایهٔ مثال خط ۳۵۱ منبع): `You ___ (must not) forget to turn off the lights.` ← پذیرش `mustn't` و `must not` (`mustn't to` / `must not to` ← `l4g1-to-or-inflection-after-modal`، `don't have to` / `can't` ← `l4g1-function-mismatch`؛ لغزش املایی `mustntt` ← `spelling-mistake`).
    7. `v1-l4-g1-q7` (`hard` · `fill-blank` · `textbook` بر پایهٔ مثال خط ۳۴۳ منبع — حدس منطقی منفی): `You just ate a big lunch! You ___ (can't / be) hungry.` ← پذیرش `can't be`، `cannot be` و `can not be` (`mustn't be` / `must not be` ← `l4g1-mustnt-instead-of-cant-deduction`، `can't are` / `can't to be` ← `l4g1-to-or-inflection-after-modal`؛ لغزش املایی `canot be` ← `spelling-mistake`) + **پرسش استدلال و اطمینان:** «چرا در جملهٔ `You can't be hungry.` به جای `mustn't be` از `can't be` استفاده کردیم؟ میزان اطمینانت چقدر است؟».
    8. `v1-l4-g1-q8` (`hard` · `word-order` · `supplementary` — سؤالی گذشته `Did ... have to`): مرتب‌سازی `Did he have to wake up early?` با بانک واژه `["have to", "he", "early?", "Did", "wake up"]` (پذیرش با و بدون `?`) + **پرسش استدلال و اطمینان دقیق سند بالادستی:** «چرا در جملهٔ `Did he have to wake up early?` به جای `had to` نوشتیم `have to`؟ میزان اطمینانت چقدر است؟».
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l4-g1-extra-items.ts` *(سقف ≤ ۱۱۵ خط؛ کنونی `83` خط)*
  - **۲ تمرین تقویتی (Reinforcement) پس از بازآموزی:**
    - `v1-l4-g1-ref-1` (`mcq` · `supplementary`): `You ___ be tired already — you just slept for ten hours!` ← `can't` (`mustn't` ← `l4g1-mustnt-instead-of-cant-deduction`، `don't have to` ← `l4g1-function-mismatch`، `can't to` ← `l4g1-to-or-inflection-after-modal`).
    - `v1-l4-g1-ref-2` (`fill-blank` · `supplementary`): `My brother ___ (not have to) work on Fridays.` ← پذیرش `doesn't have to` و `does not have to` (`hasn't to` / `doesn't has to` / `don't have to` ← `l4g1-have-to-auxiliary-error`، `mustn't` ← `l4g1-function-mismatch`).
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳ (از تست‌های واقعی درس ۴، خطوط ۷۹–۸۰):**
    - `v1-l4-g1-tr-1` (`mcq` · `textbook` درس ۴ خط ۷۹ عیناً): `A: "Why isn't Raman at home?" B: "I'm not sure. He ___ be in the library."` ← `may` (`can`, `must`, `should` ← `l4g1-function-mismatch`).
    - `v1-l4-g1-tr-2` (`mcq` · `textbook` درس ۴ خط ۸۰ عیناً): `A: "___ I borrow your pen?" B: "Yes, of course."` ← `Can` (`Should`, `Would`, `Must` ← `l4g1-function-mismatch`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l4-g1.ts` *(سقف ≤ ۱۵۵ خط؛ کنونی `149` خط)*
  - متادیتای کامل (`bookId: "vision-one"`, `lessonId: "l4-g1"`, `lessonNumber: 4`) و پیش‌نیازها (`r1` حال ساده با `do/does`، `r2` گذشته ساده با `did`).
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق سند بالادستی):
    1. در جملهٔ `She may ___ (is / be / to be) sick.` کدام گزینه پس از `may` درست است؟
    2. شکل منفی جملهٔ `My sister has to wash the dishes.` کدام است: `hasn't to wash` یا `doesn't have to wash`؟
  - **۹ مثال با تفکیک شفاف `origin`:**
    - ۵ مثال دقیق منبع (`grammar.ts` خطوط ۳۴۳ و ۳۴۹–۳۵۱ — `origin: "textbook"`):
      - `Their son can speak Japanese very well.`
      - `My sister has to wash all dirty dishes after dinner.`
      - `You mustn't forget to turn off the lights.`
      - `They must be very tired.`
      - `You can't be hungry.`
    - ۴ مثال تکمیلی سند بالادستی (`origin: "supplementary"`):
      - `Did he have to wake up early yesterday?`
      - `She doesn't have to wear a uniform on Fridays.`
      - `When I was five, I could swim.`
      - `He may be at home; I'm not sure.`
  - **راهنمای ایمن مسیر ابهام (`ambiguousFallbackFa`):** چک‌لیست ۲محوری دقیق سند بالادستی: (۱) نوع معنا را مشخص کن (توانایی، احتمال، توصیه، اجبار/ممنوعیت یا حدس منطقی)؛ (۲) ساختار دستوری را بسنج (`modal + V1/be` بدون `to/-s` یا `do/does/did + have to`).
  - **پیکربندی تمرین بازیابی بعدی (`retrievalPrompt` — ۳جمله‌ای دقیقاً مطابق سند بالادستی):**
    1. `l4g1-ret-should` (`modals-should-advice`): جملهٔ ۱ — یک توصیه با `should` (مثلاً `You should see a doctor today.`).
    2. `l4g1-ret-cant-be` (`modals-cant-deduction`): جملهٔ ۲ — یک حدس منطقی منفی با `can't be` (مثلاً `You can't be hungry right now.`).
    3. `l4g1-ret-did-have-to` (`modals-did-have-to`): جملهٔ ۳ — یک سؤال گذشته با `Did ... have to ...?` (مثلاً `Did he have to wake up early yesterday?`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 5, minDistinctFormats: 3, requireSpecialCase: true }` (حداقل ۵ پاسخ درست در هر ۳ قالب + عبور موفق از هر ۲ چرخهٔ مورد ویژهٔ `have to` و حدس منطقی).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/registry.ts` *(سقف ≤ ۶۵ خط؛ کنونی `50` خط)*
  - ایمپورت و ثبت `V1_L4_G1_TOPIC` با کلید `vision-one:l4-g1`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/v1-l4-g1.test.ts` *(سقف ≤ ۱۸۵ خط؛ کنونی `179` خط)* + ویرایش کمینهٔ `v1-r1.test.ts` تا `v1-l3-g3.test.ts` *(به‌روزرسانی مبحث ثبت‌نشده از `l4-g1` به `l4-g2`)*
  - آزمون رجیستری و ایزوله‌بودن `l4-g2`، تطابق عین‌به‌عین ۵ جملهٔ منبع (`grammar.ts` خطوط ۳۴۳ و ۳۴۹–۳۵۱) و تفکیک ۴ مثال تکمیلی، هر ۴ کد خطا روی تمرین‌های واقعی، پذیرش معادل‌های `cannot be / can't be / must not / didn't have to / doesn't have to` و مرتب‌سازی بدون `?`، تفکیک لغزش املایی (`mustntt` / `canot be`) به `spelling-mistake`، فعال‌سازی بازآموزی ۳شاخه‌ای و جدول سه‌سطری با فرمول‌های خالص LTR، عبور کامل از هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، تکمیل ۳قالبی، بازیابی ۳جمله‌ای و کنترل خودکار سقف `≤ ۱۹۰` خط.

**معیار پذیرش قدم ۲:**
- [x] تمام ۱۹ فایل تست واحد در `src/lib/grammar-practice/__tests__/*.test.ts` و `grammar-studio-upgrade.test.ts` ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشته باشد و `src/data/vision-one/*` دست‌نخورده بماند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۲ (`2026-12-07`):**  
> - **تست‌های واحد:** `۱۰۶ / ۱۰۶` آزمون در تمام `۱۹` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`) ۱۰۰٪ سبز (`۵` تست جامع جدید در `v1-l4-g1.test.ts` شامل رجیستری و ایزوله‌بودن `l4-g2`، تطابق عین‌به‌عین ۵ مثال کتاب `grammar.ts` خطوط ۳۴۳ و ۳۴۹–۳۵۱ + ۴ مثال تکمیلی، هر ۴ کد خطا روی تمرین‌های واقعی، پذیرش معادل‌های `must not / cannot be / did not have to / does not have to` و مرتب‌سازی بدون `?`، تفکیک `mustntt` و `canot be` به `spelling-mistake`، بازآموزی ۳شاخه‌ای + جدول سه‌سطری با فرمول‌های خالص LTR، عبور کامل از هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، تکمیل ۳قالبی و بازیابی ۳جمله‌ای).  
> - **کنترل سقف خطوط خام (`split("\n").length`) و جداسازی لایه‌ها (بدون React/DOM):**  
>   - `src/lib/grammar-practice/topics/v1-l4-g1-special-cases.ts`: `۱۷۵` خط *(≤ ۱۸۵)*  
>   - `src/lib/grammar-practice/topics/v1-l4-g1-rules.ts`: `۱۰۵` خط *(≤ ۱۷۵)*  
>   - `src/lib/grammar-practice/topics/v1-l4-g1-items.ts`: `۱۶۷` خط *(≤ ۱۸۵)*  
>   - `src/lib/grammar-practice/topics/v1-l4-g1-extra-items.ts`: `۸۳` خط *(≤ ۱۱۵)*  
>   - `src/lib/grammar-practice/topics/v1-l4-g1.ts`: `۱۴۹` خط *(≤ ۱۵۵)*  
>   - `src/lib/grammar-practice/registry.ts`: `۵۰` خط *(≤ ۶۵)*  
>   - `src/lib/grammar-practice/__tests__/v1-l4-g1.test.ts`: `۱۷۹` خط *(≤ ۱۸۵)*  
> - **بیلد و لینت:** `compile_applet` موفق و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار.  
> - **عدم رگرسیون و دست‌نخوردگی منابع:** هیچ تغییری در `src/data/vision-one/*` و `src/components/book/grammar/*` داده نشد و تمام تست‌های مباحث پیشین (`r1` تا `l3-g3`) با مبحث ثبت‌نشدهٔ `l4-g2` همگام‌سازی و تأیید شدند.

---

### قدم ۳: همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (`Integration Guard`)

**هدف:** بدون نیاز به هیچ تغییر اضافی در لایهٔ UI (چون `RemediationCard`، `SpecialCaseCycle` دوچرخه‌ای و `GrammarPracticePanel` تمام نیازهای `l4-g1` را از پیش پشتیبانی می‌کنند)، تضمین استقلال ذخیره‌سازی پیشرفت `vision-one:l4-g1` در `vision_grammar_studio_v2` و افزودن تمام فایل‌های جدید `l4-g1` به دروازهٔ خودکار کنترل سقف خطوط استودیو گرامر.

**فایل‌های ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-studio-upgrade.test.ts` *(سقف ≤ ۱۹۰ خط؛ کنونی `180` خط — پس از افزودن ردیف `l4-g1` در `extraTopics` و مسیرهای `retrieval-modals.ts` و ۵ فایل `v1-l4-g1*.ts` در آرایهٔ سقف خطوط، دقیقاً `180` خط و کاملاً زیر سقف `≤ ۱۹۰` خط باقی ماند)*
  - افزودن `retrieval-modals.ts` و همهٔ ۵ فایل `v1-l4-g1*.ts` به کنترل خودکار سقف `≤ ۱۹۰` خط.
  - افزودن آزمون استقلال ثبت پیشرفت `vision-one:l4-g1` از `r1` تا `l3-g3` و `completedByBook` (و حفظ آن هنگام حذف `r1` یا تغییر وضعیت «مطالعه شد»).

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد، بیلد (`compile_applet`) و لینت (`lint_applet`) بدون خطا عبور کنند.
- [x] `grammar-studio-upgrade.test.ts` زیر سقف `≤ ۱۹۰` خط باقی بماند و هیچ کامپوننت UI تغییر نکند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۳ (`2026-12-07`):**  
> - **فایل ویرایش‌شده:** `src/lib/grammar-studio-upgrade.test.ts` با حجم نهایی **`۱۸۰` خط خام** (`≤ ۱۹۰` خط).  
> - **تست‌های واحد:** `۱۰۶ / ۱۰۶` آزمون در تمام `۱۹` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`) ۱۰۰٪ سبز (`fail: 0`)؛ استقلال ذخیره‌سازی `vision-one:l4-g1` از `r1..l3-g3` و `completedByBook` و سقف `≤ ۱۹۰` خط برای تمام فایل‌های `retrieval-modals.ts` و `v1-l4-g1*.ts` به‌صورت خودکار تأیید شد.  
> - **بیلد و لینت:** `compile_applet` موفق و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار؛ هیچ کامپوننت UI در `src/components/book/grammar/*` یا منبع کتاب در `src/data/vision-one/*` تغییر داده نشد.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری مبحث `vision-one:l4-g1` در مرورگر واقعی (دسکتاپ تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق هر ۴ کد خطا، بازآموزی ۳شاخه‌ای و جدول سه‌سطری `mustn't / doesn't have to / can't be`، هر ۲ چرخهٔ ۶مرحله‌ای (`have to` و حدس منطقی/`be` ساده)، بازیابی ۳جمله‌ای و حفظ رفتار مستقل `#grammar-l4-g2`، تأیید بیلد/لینت و به‌روزرسانی سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام فایل‌های تست واحد در `src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`.
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های ایجاد/ویرایش‌شده در قدم‌های ۱ تا ۳ و دست‌نخوردگی کامل `src/data/vision-one/*` و `src/components/book/grammar/*`.
  - [x] اجرای هم‌زمان `compile_applet` و `lint_applet`.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=vision-one&view=grammar` ← باز کردن `#grammar-l4-g1` و تأیید حفظ رفتار طبیعی روی مبحث ثبت‌نشدهٔ `#grammar-l4-g2`.
  - [x] عبور کامل از جریان `l4-g1`:
    - بررسی تشخیصی ۲سؤالی آغازین (`may be` و `doesn't have to wash`) ← ورود به تمرین‌ها.
    - آزمون نردبان خطا روی MCQهای منبع درس ۴ (`q1`: `could`، `q2`: `may`، `q3`: `should`، `q4`: `must`).
    - آزمون جای‌خالی‌های `q5–q7` (شامل بررسی `may bee` ← اصلاح به `may be` در `q5`، تفکیک لغزش املایی روی `mustntt` ← اصلاح به `mustn't` در `q6`، ۲ خطای پیاپی `mustn't be` در `q7` برای فعال‌سازی **کارت بازآموزی ۳شاخه‌ای و جدول سه‌سطری** ← حل `ref-1` (`can't`) و `ref-2` (`doesn't have to`) ← حل `q7` (`can't be`) + ثبت استدلال/اطمینان).
    - تکمیل `q8` (مرتب‌سازی `Did he have to wake up early?` + کادر استدلال/اطمینان) و تمرین‌های انتقالی `tr-1` (`may`) و `tr-2` (`Can`) و تحقق معیار ۳قالبی.
    - عبور کامل از **هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه**:
      - چرخهٔ ۱ (`have to` با `do/does/did`): خطای عمدی `didn't had to` ← گام ۵ ← اصلاح به `didn't have to` ← تثبیت `have to` و `doesn't have to`.
      - چرخهٔ ۲ (حدس منطقی `can't` + `be` ساده): خطای عمدی `mustn't` ← گام ۵ ← اصلاح به `can't` ← تثبیت `may be`، `mustn't` و `doesn't have to`.
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` همراه با یادآوری نبود تسلط دائمی.
    - تست تمرین بازیابی ۳جمله‌ای (`You should see a doctor today.` · `You can't be hungry right now.` · `Did he have to wake up early yesterday?`) و مشاهدهٔ بازخورد ساختاری آفلاین بدون خطا.
    - ریلود کامل صفحه در تم تیره و تأیید ماندگاری `practiceProgressByBook["vision-one"]["l4-g1"].passed === true` در `vision_grammar_studio_v2`، نمایش `تمرین گذرانده شد` در هدر `#grammar-l4-g1` کاملاً مستقل از «مطالعه شد» و مباحث `r1` تا `l3-g3`.
  - [x] بررسی بصری اسکرین‌شات‌های دسکتاپ (روشن و تیره) و موبایل `390×844`: خوانایی فارسی RTL و انگلیسی خالص LTR (بدون تداخل bidi)، سرریز افقی `0px` و `0` خطای JS/React در کنسول مرورگر.
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `l4-g1` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی نهایی و مرورگر زنده قدم ۴ (`2026-12-07`):**  
> - **دروازه‌های خودکار (تست، بیلد، لینت، خطوط):** `۱۰۶ / ۱۰۶` تست واحد سبز (`۱۹` فایل تست)؛ `compile_applet` و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار؛ تمام ۱۲ فایل جدید/ویرایش‌شدهٔ `l4-g1` زیر سقف `≤ ۱۹۰` خط خام (`module-types.ts: 101` · `retrieval-modals.ts: 172` · `retrieval-checker.ts: 174` · `registry.ts: 50` · `v1-l4-g1-special-cases.ts: 175` · `v1-l4-g1-rules.ts: 105` · `v1-l4-g1-items.ts: 167` · `v1-l4-g1-extra-items.ts: 83` · `v1-l4-g1.ts: 149` · `modals-retrieval.test.ts: 140` · `v1-l4-g1.test.ts: 179` · `grammar-studio-upgrade.test.ts: 180`)؛ دست‌نخوردگی کامل `src/data/vision-one/*` و `src/components/book/grammar/*`.  
> - **ممیزی زنده در Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**  
>   - ایزوله‌بودن مبحث ثبت‌نشدهٔ `#grammar-l4-g2` (بدون پنل ساختاریافته) در کنار فعال‌شدن کامل `#grammar-l4-g1` تأیید شد.  
>   - عبور سرتاسری زنده از تشخیصی ۲سؤالی، MCQهای درس ۴ (`q1–q4` + نردبان خطا)، جای‌خالی‌های `q5–q7` (شامل مسیر ایمن `may bee`، تفکیک لغزش املایی `mustntt` در `q6`، فعال‌سازی **کارت بازآموزی ۳شاخه‌ای و جدول سه‌سطری** پس از ۲ خطای `mustn't be` در `q7`، حل `ref-1`/`ref-2` و `q7` + ثبت استدلال)، مرتب‌سازی `q8` (`Did he have to wake up early?` + استدلال)، انتقالی‌های `tr-1`/`tr-2`، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه با گام ۵ متمرکز، بنر تکمیل با یادآوری نبود تسلط دائمی و بررسی ساختاری آفلاین بازیابی ۳جمله‌ای با `۰` هشدار تأیید شد.  
>   - پس از ریلود کامل صفحه در تم تیره، `vision_grammar_studio_v2` مقدار `practiceProgressByBook["vision-one"]["l4-g1"].passed === true` و `specialCasePassed === true` را مستقل از `completedByBook` (`مطالعه شد`) حفظ کرد و نشان `تمرین گذرانده شد` در هدر `#grammar-l4-g1` نمایش داده شد.  
> - **بررسی بصری اسکرین‌شات‌ها و کنسول:** خوانایی کامل RTL/LTR بدون تداخل bidi در تم روشن، تم تیره و موبایل `390×844`، سرریز افقی `0px` در هر سه حالت، و `۰` خطای JS/React (`consoleErrors: 0` · `pageErrors: 0`).  
> - **به‌روزرسانی سند جامع:** ردیف `l4-g1` در `نقشه راه ها/گرامر/grammar-teaching-system-master-plan.md` تیک خورد و وضعیت آن به `تمرین و بازخورد اضافه شد` تغییر یافت.
