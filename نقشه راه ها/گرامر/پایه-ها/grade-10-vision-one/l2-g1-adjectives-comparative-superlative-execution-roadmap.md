# نقشهٔ راه اجرایی مبحث `[l2-g1]` — صفت برتری، برترین و برابری (`Adjectives — Comparative & Superlative`)

> **پایه / کتاب / درس:** پایه دهم · `vision-one` (Vision 1) · درس ۲ (`Wonders of Creation`)  
> **شناسهٔ مبحث:** `l2-g1` (کلید سراسری رجیستری: `vision-one:l2-g1`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۵ (`2026-12-06`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md)  
> - [`../grade-10-vision-one__r1_to_l4-g3.md`](../grade-10-vision-one__r1_to_l4-g3.md) *(خطوط ۳۲۰ تا ۴۰۳)*  
> - [`../grammar-roadmap-grade-10-vision-one.md`](../grammar-roadmap-grade-10-vision-one.md) *(بخش ۲ — مبحث ۳)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** موتور تمرین، نمودار تصمیم‌گیری ۳شاخه‌ای بازآموزی، چندچرخهٔ مورد ویژه، استور و UI ساخته‌شده در [`./r1-present-simple-continuous-execution-roadmap.md`](./r1-present-simple-continuous-execution-roadmap.md) (`۶ / ۶`)، [`./r2-simple-past-execution-roadmap.md`](./r2-simple-past-execution-roadmap.md) (`۴ / ۴`)، [`./l1-g1-simple-future-execution-roadmap.md`](./l1-g1-simple-future-execution-roadmap.md) (`۴ / ۴`) و [`./l1-g2-nouns-plurals-determiners-execution-roadmap.md`](./l1-g2-nouns-plurals-determiners-execution-roadmap.md) (`۴ / ۴`)  
> **وضعیت اجرا:** تکمیل شد ✅ (`۴ / ۴` قدم تکمیل‌شده)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
2. **دست‌نخوردگی کامل منابع کتاب:** فایل‌های `src/data/vision-one/grammar.ts` (خطوط ۱۷۳–۲۱۶)، `src/data/vision-one/book-meta.ts` و `src/data/vision-one/questions-grammar-lessons.ts` (درس ۲، خطوط ۲۹–۴۸) به هیچ وجه تغییر داده نمی‌شوند.
3. **مدیریت شفاف ۲ نکتهٔ ثبت‌شده در منبع درس ۲:**
   - **تایپوی خط ۳۰ در `questions-grammar-lessons.ts`:** در فایل منبع عبارت `"I expected is to be ________ than my car."` (به جای `it`) وجود دارد؛ فایل منبع دست‌نخورده می‌ماند اما در تمرین اقتباس‌شده در بستهٔ `v1-l2-g1` صورت دستوری صحیح `"I expected it to be ___ than my car."` به کار می‌رود.
   - **پیوند متقابل با جمرساک (`l1-g2`):** از ۲۰ تست درس ۲ در `questions-grammar-lessons.ts`، ۱۴ تست مربوط به برابری/برتری/برترین (خطوط ۲۹–۳۹، ۴۴، ۴۶–۴۸) و ۶ تست مربوط به ترتیب صفات جمرساک (خطوط ۴۰–۴۳، ۴۵) هستند و تست خط ۴۶ (`That nice German bicycle is more expensive than this motorcycle.`) هر دو مهارت را ترکیب می‌کند؛ این تست ترکیبی به‌صورت هدفمند در بخش تمرین‌های دشوار `v1-l2-g1` پوشش داده می‌شود.
4. **بهره‌برداری بدون تغییر از زیرساخت UI موجود (Zero UI Churn):**
   - هر ۲ چرخهٔ ۶مرحله‌ای استثنای منبع (`much/a lot` نه `very` قبل از برتری، و صفات بی‌قاعده / `-ed,-ing` / `elder` بدون `than`) مستقیماً روی موتور آمادهٔ `specialCases` و `SpecialCaseCycle` اجرا می‌شوند.
   - کارت بازآموزی (`RemediationCard`) از پیش هر دو بخش `decisionBranches` (نمودار تصمیم‌گیری ۳شاخه‌ای برابری / برتری / برترین) و `comparisonRows` (جدول ۵ صفت بی‌قاعده + ممنوعیت `very` و `more + -er` + نکات `-ed/-ing` و `elder`) را پشتیبانی می‌کند؛ بنابراین هیچ تغییری در کامپوننت‌های UI لازم نیست.
5. **پوشش کامل ۶ کد خطای اختصاصی + پذیرش پاسخ‌های معادل + تفکیک خطای املایی:** تمام ۶ کد خطای سند بالادستی در `v1-l2-g1-rules.ts` با نردبان ۳پله‌ای پیاده‌سازی می‌شوند، معادل‌های طبیعی (`much / a lot`، `a little / a bit`، `farther / further`، `not as ... as / not so ... as`) پذیرفته می‌شوند و لغزش‌های املایی (مانند `expensiv` یا `biggr` بدون تطابق با خطای گرامری) در مسیر جداگانهٔ `spelling-mistake` قرار می‌گیرند.
6. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام):** هیچ فایل جدید یا ویرایش‌شده‌ای نباید از `۱۹۰` خط خام (`content.split("\n").length`) عبور کند (حاشیهٔ امن زیر سقف `۲۰۰` خط).
7. **استقلال پیشرفت و مبحث ثبت‌نشدهٔ بعدی:** پیشرفت تمرین `vision-one:l2-g1` در `practiceProgressByBook["vision-one"]["l2-g1"]` مستقل از `r1`، `r2`، `l1-g1`، `l1-g2` و `completedByBook` ذخیره می‌شود، و مبحث ثبت‌نشدهٔ بعدی (`#grammar-l3-g1`) رفتار پیشین خود را بدون تغییر حفظ می‌کند.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
├── lib/grammar-practice/
│   ├── module-types.ts                                  (قدم ۱ — ویرایش کمینه: افزودن ۳ حالت adjectives-* در RetrievalTargetTense)
│   ├── retrieval-adjectives.ts                          (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۳جمله‌ای برابری/برتری/برترین)
│   ├── retrieval-checker.ts                             (قدم ۱ — ویرایش کمینه: دیسپچ حالت‌های adjectives-* به retrieval-adjectives.ts)
│   ├── registry.ts                                      (قدم ۲ — ویرایش کمینه: ثبت V1_L2_G1_TOPIC با کلید vision-one:l2-g1)
│   ├── topics/
│   │   ├── v1-l2-g1-special-cases.ts                    (قدم ۲ — ایجاد: ۲ چرخهٔ ۶مرحله‌ای منبع — ۱) much/a lot نه very و ۲) بی‌قاعده‌ها، -ed/-ing و elder)
│   │   ├── v1-l2-g1-rules.ts                            (قدم ۲ — ایجاد: ۶ کد خطای l2-g1، نردبان ۳پله‌ای، نمودار ۳شاخه‌ای و جدول بازآموزی)
│   │   ├── v1-l2-g1-items.ts                            (قدم ۲ — ایجاد: ۸ تمرین اصلی ساده/متوسط/دشوار در ۳ قالب + استدلال و اطمینان)
│   │   ├── v1-l2-g1-extra-items.ts                      (قدم ۲ — ایجاد: ۲ تمرین تقویتی پس از بازآموزی + ۲ تمرین انتقالی پس از پلهٔ ۳)
│   │   └── v1-l2-g1.ts                                  (قدم ۲ — ایجاد: متادیتا، تشخیصی ۲سؤالی، ۳ مثال منبع + ۴ تکمیلی، بازیابی ۳جمله‌ای)
│   └── __tests__/
│       ├── adjectives-retrieval.test.ts                 (قدم ۱ — ایجاد: تست بررسی‌کنندهٔ بازیابی ۳جمله‌ای l2-g1 و کنترل سقف ≤۱۹۰ خط)
│       ├── v1-l2-g1.test.ts                             (قدم ۲ — ایجاد: تست جامع تمرین‌ها، ۶ کد خطا، هر ۲ استثنا، ۳ قالب و سقف ≤۱۹۰ خط)
│       ├── v1-r1.test.ts                                (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l2-g1 به l3-g1)
│       ├── v1-r2.test.ts                                (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l2-g1 به l3-g1)
│       ├── v1-l1-g1.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l2-g1 به l3-g1)
│       └── v1-l1-g2.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l2-g1 به l3-g1)
│
└── lib/grammar-studio-upgrade.test.ts                   (قدم ۳ — ویرایش کمینه: افزودن فایل‌های l2-g1 به کنترل سقف خطوط و تست استقلال استور)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۳جمله‌ای صفات (`equality / comparative / superlative`) | Domain / Pure Logic | `retrieval-adjectives.ts`، ویرایش کمینهٔ `module-types.ts` و `retrieval-checker.ts` + تست واحد | زیرساخت `r1..l1-g2` | انجام شد ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `vision-one:l2-g1` و ثبت در رجیستری | Content / Data | `v1-l2-g1-special-cases.ts`, `rules`, `items`, `extra-items`, `v1-l2-g1.ts`, ثبت در `registry.ts` + تست واحد | قدم ۱ | انجام شد ✅ |
| **قدم ۳** | همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (بدون تغییر UI) | Integration / Guard | ویرایش کمینهٔ `grammar-studio-upgrade.test.ts` (و بررسی نبود رگرسیون در UI) | قدم ۱ و ۲ | انجام شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره و موبایل) و بستن دروازه‌های کیفیت | QA / Verification | ممیزی زنده روی `#grammar-l2-g1` و `#grammar-l3-g1`، RTL/LTR، Lint/Build، تست‌ها و ثبت پوشش در سند جامع | قدم ۳ | انجام شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۳جمله‌ای صفات (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `vision-one:l2-g1` و ثبت در رجیستری (`Content & Registry`)
- [x] **قدم ۳:** همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۳جمله‌ای صفات (`Domain Extensions`)

**هدف:** افزودن بررسی‌کنندهٔ کاملاً قاعده‌محور، آفلاین و سازگار با گذشته برای تمرین بازیابی ۳جمله‌ای مبحث `vision-one:l2-g1` (جملهٔ برابری با `as...as`، جملهٔ برتری همراه با تشدیدکنندهٔ `much / a lot` و جملهٔ برترین با `the`) بدون هیچ وابستگی به React/DOM و بدون تغییر در رفتار مباحث پیشین (`r1`، `r2`، `l1-g1`، `l1-g2`).

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/module-types.ts` *(سقف ≤ ۱۱۰ خط؛ کنونی `105` خط)*
  - گسترش `RetrievalTargetTense` با سه مقدار جدید:
    `"adjectives-equality" | "adjectives-comparative-intensifier" | "adjectives-superlative"`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-adjectives.ts` *(سقف ≤ ۱۷۰ خط؛ کنونی `144` خط)*
  - تابع خالص `checkAdjectivesRetrievalSentence(sentence, lower, field, disclaimerFa)` برای بررسی ۳ جملهٔ بازیابی:
    1. **`adjectives-equality` (برابری با `as...as` / `not so/as...as` / `twice as...as`):**
       - بررسی وجود الگوی `(?:twice\s+)?(?:not\s+)?(?:as|so)\s+[a-z-]+\s+as` (در حالت مثبت فقط `as ... as`؛ در حالت منفی `not as/so ... as`).
       - بررسی نبود صفت برتری یا برترین بین `as ... as` (رد کردن صورت‌هایی مانند `as worse as`، `as better as`، `as cheaper as`، `as more expensive as`، `as best as`).
       - بررسی وجود فعل در جمله برای کامل بودن ساختار (`is/are/was/were/looks/runs/...`).
    2. **`adjectives-comparative-intensifier` (برتری همراه با `much / a lot / a little / a bit`):**
       - بررسی وجود ساختار برتری + `than` (پسوند `-er`، `more + صفت` یا بی‌قاعده‌های `better / worse / farther / further / less / more`).
       - بررسی وجود تشدیدکنندهٔ مجاز پیش از برتری (`much`، `a lot`، `a little` یا `a bit`).
       - بررسی نبود `very` پیش از صفت برتری (`very cheaper`، `very better`، `very more ...`).
       - بررسی نبود ترکیب مضاعف (`more cheaper`، `more better`، `more taller`، `more easier`) و نبود `elder than`.
    3. **`adjectives-superlative` (برترین با `the`):**
       - بررسی وجود `the` همراه با صفت برترین (`the + -est`، `the most + صفت` یا بی‌قاعده‌های `the best / the worst / the farthest / the furthest / the least / the most`).
       - بررسی نبود ترکیب مضاعف (`the most cheapest`، `the most tallest`، `the most best`).
       - بررسی وجود نشانهٔ محدودهٔ مقایسه (`in ...` / `of ...` / `ever`) یا راهنمای کمکی برای افزودن محدوده (مانند `in Iran` / `of all`).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-checker.ts` *(سقف ≤ ۱۸۲ خط؛ کنونی `169` خط)*
  - دیسپچ `field.targetTense.startsWith("adjectives-")` به `checkAdjectivesRetrievalSentence` بدون هیچ تغییری در منطق `r1`، `r2`، `l1-g1` و `l1-g2`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/adjectives-retrieval.test.ts` *(سقف ≤ ۱۶۵ خط؛ کنونی `141` خط)*
  - آزمون هر ۳ حالت بازیابی برای جملات درست (شامل `My city is as clean as Shiraz.`، `This room is twice as big as that room.`، `This train is much faster than the bus.`، `Shiraz is a lot warmer than Tabriz.`، `Mount Damavand is the highest mountain in Iran.`) و خطاهای هدف (`as worse as`، `as cheaper as`، `very cheaper than`، `more cheaper than`، `elder than`، حذف `the` در برترین و `the most tallest`) + کنترل سقف `≤ ۱۹۰` خط.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین و تست جدید `adjectives-retrieval.test.ts` ۱۰۰٪ سبز شوند.
- [x] تمام فایل‌های ایجاد/ویرایش‌شده `≤ ۱۹۰` خط خام و بدون ایمپورت React/DOM باشند، و `compile_applet` + `lint_applet` بدون خطا عبور کنند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۱ (`2026-12-06`):**  
> - **تست‌های واحد:** `۵۸ / ۵۸` آزمون در `src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts` ۱۰۰٪ سبز (`۷` تست جدید در `adjectives-retrieval.test.ts` + تمام تست‌های مباحث پیشین `r1`، `r2`، `l1-g1` و `l1-g2`).  
> - **کنترل سقف خطوط خام (`split("\n").length`) و جداسازی لایه‌ها (بدون React/DOM):**  
>   - `src/lib/grammar-practice/module-types.ts`: `۱۰۵` خط *(≤ ۱۱۰)*  
>   - `src/lib/grammar-practice/retrieval-adjectives.ts`: `۱۴۴` خط *(≤ ۱۷۰)*  
>   - `src/lib/grammar-practice/retrieval-checker.ts`: `۱۶۹` خط *(≤ ۱۷۵ / ≤ ۱۸۲)*  
>   - `src/lib/grammar-practice/__tests__/adjectives-retrieval.test.ts`: `۱۴۱` خط *(≤ ۱۶۵)*  
> - **بیلد و لینت:** `compile_applet` موفق و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار.  
> - **عدم رگرسیون و دست‌نخوردگی منابع:** هیچ تغییری در `src/data/vision-one/*` و کامپوننت‌های UI داده نشد و رفتار مباحث پیشین دست‌نخورده ماند.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `vision-one:l2-g1` و ثبت در رجیستری (`Content & Registry`)

**هدف:** تدوین کامل محتوای آموزشی مبحث `vision-one:l2-g1` شامل هر ۶ کد خطای اختصاصی، نمودار ۳شاخه‌ای و جدول بازآموزی، هر ۲ چرخهٔ ۶مرحله‌ای استثنای منبع، ۸ تمرین درجه‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش تست‌های واقعی درس ۲ (از جمله اصلاح تایپوی خط ۳۰ و تست ترکیبی جمرساک+برتری خط ۴۶)، تمرین‌های تقویتی/انتقالی و بازیابی ۳جمله‌ای، و ثبت در `registry.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l2-g1-special-cases.ts` *(سقف ≤ ۱۸۵ خط؛ کنونی `184` خط)*
  - صادرات `V1_L2_G1_SPECIAL_CASES` شامل ۲ چرخهٔ ۶مرحله‌ای متوالی مطابق سند بالادستی:
    1. **استثنای ۱ (`v1-l2-g1-sc-comparative-intensifiers` — خط ۲۰۴ منبع):** کاربرد `much / a lot / a little / a bit` (نه `very`) پیش از صفت برتری:
       - گام ۱–۲: قاعدهٔ عمومی `very` پیش از صفت ساده (`very cheap`) ↔ شرط استثنای کنکوری منبع (پیش از صفت **برتری** هرگز `very` نمی‌آید؛ برای «خیلی» از `much / a lot` و برای «کمی» از `a little / a bit` استفاده می‌کنیم).
       - گام ۳ (`generalLabelFa: "پیش از صفت ساده (very):"`، `specialLabelFa: "پیش از صفت برتری (much / a lot / a bit):"`):
         - `This bicycle is very cheap.` ↔ `This bicycle is a lot / much cheaper than that car.` *(منبع)*
         - `Gold is very expensive.` ↔ `Gold is much more expensive than silver.` *(تکمیلی بر پایهٔ مثال منبع)*
         - `The test was very easy.` ↔ `Today's test is a little easier than yesterday's.` *(تکمیلی)*
       - گام ۴ (تشخیص — `mcq` دقیق سند بالادستی): `This book is ___ (very / much) more interesting than that one.` ← گزینهٔ درست `much` (دام `very` ← `l2g1-very-before-comparative`، دام‌های `most` و `more` ← `l2g1-double-comparative`).
       - گام ۵ (راهنمای متمرکز): چون `more interesting` صفت **برتری** است، `very` غیرمجاز است و باید از `much` یا `a lot` استفاده کنید.
       - گام ۶ (۲ تمرین تثبیت در بافت تازه — `fill-blank`):
         - `v1-l2-g1-sc1-c1` (دقیقاً مطابق سند بالادستی): `Today's exam was ___ (a lot / very) easier than last week's.` ← پذیرش `a lot` و `much` (`very` ← `l2g1-very-before-comparative`).
         - `v1-l2-g1-sc1-c2`: `My bag is ___ (a bit / very) heavier than your bag.` ← پذیرش `a bit` و `a little` (`very` ← `l2g1-very-before-comparative`).
    2. **استثنای ۲ (`v1-l2-g1-sc-irregular-ed-elder` — خطوط ۱۸۸ و ۲۰۴ منبع):** صفات بی‌قاعده (`good/bad/far/little/many/much`)، صفات `-ed/-ing` (`more/most`) و `elder` بدون `than`:
       - گام ۱–۲: قاعدهٔ عمومی افزودن `-er / -est` به صفات کوتاه ↔ شرط استثنای منبع: (الف) ۵ صفت بی‌قاعده شکل ویژه دارند، (ب) صفات مختوم به `-ed / -ing` حتی اگر کوتاه باشند (`tired, bored`) فقط با `more / the most` می‌آیند، و (ج) `elder / eldest` فقط پیش از اسم عضو خانواده و **بدون `than`** به کار می‌رود.
       - گام ۳ (`generalLabelFa: "قاعدهٔ عمومی یا همراه با than:"`، `specialLabelFa: "استثنای جدول و نکات کنکوری منبع:"`):
         - `He is older than me.` ↔ `He is my elder brother.` *(منبع — `elder` بدون `than`)*
         - `tall → taller than` ↔ `tired → more tired than` *(منبع — صفات `-ed/-ing` با `more/most`)*
         - `cheap → cheaper / the cheapest` ↔ `little → less / the least · bad → worse / the worst` *(منبع — بی‌قاعده)*
       - گام ۴ (تشخیص — `mcq` مطابق سند بالادستی): `Choose the correct forms: He has ___ (little) time than me, and he looks ___ (tired) than yesterday.` ← `less / more tired` (دام `littler / tireder` ← `l2g1-regularized-irregular-adj`، دام `less / tireder` ← `l2g1-ed-ing-with-er-or-elder-with-than`، دام `more little / more tired` ← `l2g1-regularized-irregular-adj`).
       - گام ۵ (راهنمای متمرکز): `little` صفت بی‌قاعده است (`less`) و `tired` صفت مختوم به `-ed` است که هیچ‌گاه `-er` نمی‌گیرد (`more tired`).
       - گام ۶ (۲ تمرین تثبیت در بافت تازه — `fill-blank`):
         - `v1-l2-g1-sc2-c1` (جملهٔ اصلاحی دقیق سند بالادستی): `Fix the two mistakes in "She is elder than her brother and more happier." → She is ___ than her brother and ___ happier. (دو واژه را با / بنویس)` ← پذیرش `older / much`، `older / a lot`، `older/much`، `older/a lot` (خطایابی `elder / more`، `elder / much` ← `l2g1-ed-ing-with-er-or-elder-with-than` و `older / more` ← `l2g1-double-comparative` و `older / very` ← `l2g1-very-before-comparative`).
         - `v1-l2-g1-sc2-c2`: `This film is ___ (boring) than the last one, and it is ___ (bad) movie of the year. (دو پاسخ را با / بنویس)` ← پذیرش `more boring / the worst` و `more boring/the worst` (خطایابی `boringer / the worst` ← `l2g1-ed-ing-with-er-or-elder-with-than`، `more boring / worst` ← `l2g1-missing-the-in-superlative` و `more boring / the baddest` ← `l2g1-regularized-irregular-adj`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l2-g1-rules.ts` *(سقف ≤ ۱۷۵ خط؛ کنونی `129` خط)*
  - هر ۶ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای:
    1. `l2g1-double-comparative`: ترکیب هم‌زمان `more + -er` یا `most + -est` (`more cheaper`, `most tallest`, `more better`, `more happier`).
    2. `l2g1-very-before-comparative`: آوردن `very` پیش از صفت برتری (`very cheaper`, `very more expensive`, `very easier`).
    3. `l2g1-wrong-degree-for-cue`: ناسازگاری درجهٔ صفت با نشانهٔ جمله (`as worse as` داخل `as...as`، یا برترین کنار `than`، یا ساده کنار `in/of all`).
    4. `l2g1-missing-the-in-superlative`: حذف `the` پیش از صفت برترین (`best room in this hotel`, `worst hospital`, `cheapest thing`).
    5. `l2g1-regularized-irregular-adj`: صرف باقاعدهٔ صفات بی‌قاعده (`gooder`, `badder`, `littler`, `more bad`, `more good`, `farer`).
    6. `l2g1-ed-ing-with-er-or-elder-with-than`: افزودن `-er/-est` به صفات `-ed/-ing` (`tireder`, `boringer`, `boredest`) یا آوردن `than` پس از `elder` (`elder than`).
  - تعریف `V1_L2_G1_REMEDIATION` (`triggerAfterConsecutive: 2`):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری درجهٔ صفت — رندر خودکار توسط `RemediationCard`):**
      1. برابری (دو چیز هم‌اندازه) ← `as + صفت ساده + as` / `not so/as ... as` (مثال: `My mother is as kind as your mother.`)
      2. برتری (مقایسهٔ دو چیز) ← `-er / more + صفت + than` (مثال: `This bicycle is a lot cheaper than that car.`)
      3. برترین (یکی در برابر کل گروه) ← `the + -est / the most + صفت` (مثال: `It is the best room in this hotel.`)
    - **`comparisonRows` (۳ ردیف مقایسه‌ای منطبق با سند بالادستی):**
      1. جدول ۵ صفت بی‌قاعدهٔ منبع: `good→better/the best · bad→worse/the worst` ↔ `far→farther/the farthest · little→less/the least · many/much→more/the most`.
      2. ممنوعیت `very` پیش از برتری و ممنوعیت ترکیب `more + -er`: `very cheap` (صفت ساده) ↔ `much / a lot cheaper than` (برتری؛ هرگز `very cheaper` و هرگز `more cheaper`).
      3. نکات کنکوری `-ed/-ing` و `elder`: `tired / boring → more tired / the most boring` ↔ `my elder brother` (بدون `than`) در برابر `older than me`.
    - `reinforcementItemIds`: `["v1-l2-g1-ref-1", "v1-l2-g1-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l2-g1-items.ts` *(سقف ≤ ۱۸۵ خط؛ کنونی `163` خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`):**
    1. `v1-l2-g1-q1` (`easy` · `mcq` · `textbook` درس ۲ خط ۲۹): `Her handwriting is not as ___ as my handwriting.` ← `bad` (دام‌های `worse`, `the worst`, `the best` ← `l2g1-wrong-degree-for-cue`).
    2. `v1-l2-g1-q2` (`easy` · `mcq` · `textbook` درس ۲ خط ۳۱): `It's a very good room. It is ___ room in this hotel.` ← `the best` (`worst` ← `l2g1-missing-the-in-superlative`، `better` و `the worst` ← `l2g1-wrong-degree-for-cue`).
    3. `v1-l2-g1-q3` (`easy` · `mcq` · `textbook` درس ۲ خط ۳۰ با **اصلاح تایپوی منبع** `it` به جای `is` بدون دست زدن به فایل منبع): `His car was very cheap. I expected it to be ___ than my car.` ← `more expensive` (`the most expensive`, `expensive`, `as expensive as` ← `l2g1-wrong-degree-for-cue`).
    4. `v1-l2-g1-q4` (`medium` · `fill-blank` · `supplementary` بر پایهٔ جدول املایی خط ۱۹۴): `Summer in Ahvaz is ___ (hot) than in Tehran, and this box is ___ (big) than that one. (با / جدا کن)` — یا تک‌جای‌خالی بسیار شفاف با تمرکز روی املای CVC + بی‌قاعده: `July is ___ (hot) month of the year in this city.` ← `the hottest` (`hottest` ← `l2g1-missing-the-in-superlative`، `more hot` / `the most hot` / `the most hottest` ← `l2g1-double-comparative`، `hotter` ← `l2g1-wrong-degree-for-cue`؛ لغزش املایی `the hotest` ← `spelling-mistake`).
    5. `v1-l2-g1-q5` (`medium` · `fill-blank` · `textbook` درس ۲ خط ۴۸): `I had ___ (little) time than I needed to finish that work.` ← `less` (`littler` / `more little` ← `l2g1-regularized-irregular-adj`، `little` / `the least` ← `l2g1-wrong-degree-for-cue`، `more less` ← `l2g1-double-comparative`).
    6. `v1-l2-g1-q6` (`medium` · `fill-blank` · `textbook` مثال خط ۲۱۲): `This bicycle is ___ (a lot / very) cheaper than that car.` ← پذیرش `a lot` و `much` (`very` ← `l2g1-very-before-comparative`، `more` ← `l2g1-double-comparative`) + **پرسش استدلال و اطمینان مطابق سند بالادستی:** «چرا در جملهٔ `This bicycle is a lot cheaper than that car.` نتوانستیم `very` بگذاریم؟ میزان اطمینانت چقدر است؟».
    7. `v1-l2-g1-q7` (`hard` · `mcq` · `textbook` درس ۲ خط ۴۶ — **تمرین ترکیبی جمرساک + برتری**): `That ___ bicycle is ___ expensive than this motorcycle.` ← `nice German / more` (`German nice / more` ← `l2g1-wrong-degree-for-cue` با توضیح جمرساک کیفیت قبل از ملیت، `nice German / most` و `German nice / most` ← `l2g1-wrong-degree-for-cue`).
    8. `v1-l2-g1-q8` (`hard` · `word-order` · `supplementary` بر پایهٔ ساختار کنکوری خط ۲۰۴): مرتب‌سازی جملهٔ `This room is twice as big as that room.` با بانک واژه `["big", "as", "This room", "twice", "is", "as", "that room."]` (یا بانک تک‌تک واژه‌های بدون تکرار کلیدی: `["This", "room", "is", "twice", "as", "big", "as", "that", "one."]` ← `This room is twice as big as that one.`) + **پرسش استدلال و اطمینان:** «در ساختار `twice as ... as` چرا صفت `big` را به شکل ساده آوردیم و `bigger` نگفتیم؟ میزان اطمینانت چقدر است؟».
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l2-g1-extra-items.ts` *(سقف ≤ ۱۲۵ خط؛ کنونی `84` خط)*
  - **۲ تمرین تقویتی (Reinforcement) پس از بازآموزی:**
    - `v1-l2-g1-ref-1` (`mcq` · `textbook` درس ۲ خط ۴۴): `Which sport is ___ dangerous of all the sports in the Olympics?` ← `the most` (`least` ← `l2g1-missing-the-in-superlative`، `more` و `many` ← `l2g1-wrong-degree-for-cue`).
    - `v1-l2-g1-ref-2` (`fill-blank` · `supplementary` بر پایهٔ خط ۲۰۴): `My ___ (elder / older) sister is a doctor, and she is ___ (much / very) taller than me. (دو واژه را با / بنویس)` ← پذیرش `elder / much`، `elder / a lot`، `elder/much`، `elder/a lot` (`elder / very` ← `l2g1-very-before-comparative`).
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳:**
    - `v1-l2-g1-tr-1` (`mcq` · `textbook` درس ۲ خط ۳۸): `The man is 70 kilos. The woman is 67 kilos. The man is ___ the woman.` ← `heavier than` (`the heaviest`, `as heavy as`, `heavier` ← `l2g1-wrong-degree-for-cue`).
    - `v1-l2-g1-tr-2` (`mcq` · `textbook` درس ۲ خط ۴۷): `There are many cheap things in the shop, but the cake is ___ thing of all.` ← `the cheapest` (`cheap`, `cheaper than`, `cheaper` ← `l2g1-wrong-degree-for-cue`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l2-g1.ts` *(سقف ≤ ۱۵۵ خط؛ کنونی `137` خط)*
  - متادیتای کامل (`bookId: "vision-one"`, `lessonId: "l2-g1"`, `lessonNumber: 2`) و پیش‌نیازها (`l1-g2` صفت و ترتیب صفات جمرساک، `g9-1-3` کاربرد `the` قبل از صفت برترین).
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق سند بالادستی):
    1. وجود کلمهٔ `than` نشانهٔ کدام درجهٔ صفت است و وجود `in the world / of all` نشانهٔ کدام درجه؟
    2. کدام جمله درست است: `This bike is very cheaper than that car.` یا `This bike is a lot cheaper than that car.`؟
  - **۷ مثال با تفکیک شفاف `origin`:**
    - ۳ مثال دقیق منبع (`origin: "textbook"`): `Gold is more expensive than silver.`، `My mother is as kind as your mother.`، `This bicycle is a lot cheaper than that car.`.
    - ۴ مثال تکمیلی سند بالادستی (`origin: "supplementary"`): `Mount Damavand is the highest mountain in Iran.`، `This film is more boring than the last one.`، `My elder sister is a doctor.`، `This room is twice as big as that room.`.
  - **راهنمای ایمن مسیر ابهام (`ambiguousFallbackFa`):** چک‌لیست ۳مرحله‌ای سند بالادستی: (۱) نشانهٔ درجه چیست (`as...as` / `than` / `the ... in/of`)؟ (۲) صفت تک‌بخشی، چندبخشی، بی‌قاعده یا `-ed/-ing` است؟ (۳) آیا تشدیدکننده (`much / a lot` نه `very`) پیش از برتری وجود دارد؟
  - **پیکربندی تمرین بازیابی بعدی (`retrievalPrompt` — ۳ جمله مطابق سند بالادستی):**
    1. `l2g1-ret-equality` (`adjectives-equality`): یک جملهٔ برابری دربارهٔ دو شهر یا دو وسیله با `as ... as` (یا `not so/as ... as`).
    2. `l2g1-ret-comparative` (`adjectives-comparative-intensifier`): یک جملهٔ برتری با `than` و تشدیدکنندهٔ `much` یا `a lot` (بدون `very`).
    3. `l2g1-ret-superlative` (`adjectives-superlative`): یک جملهٔ برترین با `the` و محدوده (`in ...` / `of all`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 5, minDistinctFormats: 3, requireSpecialCase: true }` (حداقل ۵ پاسخ درست از هر **۳ قالب** چندگزینه‌ای، جای‌خالی و مرتب‌سازی + عبور از هر ۲ چرخهٔ استثنا).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/registry.ts` *(سقف ≤ ۵۰ خط؛ کنونی `42` خط)*
  - ایمپورت و ثبت `V1_L2_G1_TOPIC` با کلید `vision-one:l2-g1`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/v1-l2-g1.test.ts` *(سقف ≤ ۱۸۵ خط؛ کنونی `177` خط)* + ویرایش کمینهٔ `v1-r1.test.ts`، `v1-r2.test.ts`، `v1-l1-g1.test.ts` و `v1-l1-g2.test.ts` *(به‌روزرسانی مبحث ثبت‌نشده از `l2-g1` به `l3-g1`)*
  - آزمون رجیستری، تفکیک `۳` مثال منبع و `۴` مثال تکمیلی، هر ۶ کد خطا، پذیرش پاسخ‌های معادل (`a lot / much`، `older / much` و `older / a lot`)، تفکیک لغزش املایی (`the hotest` ← `spelling-mistake`)، فعال‌سازی بازآموزی ۳شاخه‌ای پس از ۲ خطای پیاپی، عبور متوالی از **هر ۲ چرخهٔ استثنا** (اطمینان از `isComplete === false` پس از چرخهٔ اول)، معیار پایان ۳قالبی، تمرین بازیابی ۳جمله‌ای و کنترل خودکار سقف `≤ ۱۹۰` خط.

**معیار پذیرش قدم ۲:**
- [x] تمام ۱۱ فایل تست واحد در `src/lib/grammar-practice/__tests__/*.test.ts` و `grammar-studio-upgrade.test.ts` ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشته باشد و `src/data/vision-one/*` دست‌نخورده بماند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۲ (`2026-12-06`):**  
> - **تست‌های واحد:** `۶۳ / ۶۳` آزمون در تمام `۱۱` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`) ۱۰۰٪ سبز (`۵` تست جدید جامع در `v1-l2-g1.test.ts` شامل رجیستری، ۳ مثال دقیق منبع و ۴ مثال تکمیلی، هر ۶ کد خطا، پاسخ‌های معادل و تفکیک لغزش املایی `the hotest`، بازآموزی ۳شاخه‌ای، هر ۲ چرخهٔ استثنا، معیار پایان ۳قالبی و بازیابی ۳جمله‌ای).  
> - **کنترل سقف خطوط خام (`split("\n").length`) و جداسازی لایه‌ها (بدون React/DOM):**  
>   - `src/lib/grammar-practice/topics/v1-l2-g1-special-cases.ts`: `۱۸۴` خط *(≤ ۱۸۵)*  
>   - `src/lib/grammar-practice/topics/v1-l2-g1-rules.ts`: `۱۲۹` خط *(≤ ۱۷۵)*  
>   - `src/lib/grammar-practice/topics/v1-l2-g1-items.ts`: `۱۶۳` خط *(≤ ۱۸۵)*  
>   - `src/lib/grammar-practice/topics/v1-l2-g1-extra-items.ts`: `۸۴` خط *(≤ ۱۲۵)*  
>   - `src/lib/grammar-practice/topics/v1-l2-g1.ts`: `۱۳۷` خط *(≤ ۱۵۵)*  
>   - `src/lib/grammar-practice/registry.ts`: `۴۲` خط *(≤ ۵۰)*  
>   - `src/lib/grammar-practice/__tests__/v1-l2-g1.test.ts`: `۱۷۷` خط *(≤ ۱۸۵)*  
> - **بیلد و لینت:** `compile_applet` موفق و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار.  
> - **عدم رگرسیون و دست‌نخوردگی منابع:** فایل‌های `src/data/vision-one/*` دست‌نخورده باقی ماندند، تایپوی خط ۳۰ فقط در متن تمرین `v1-l2-g1-q3` اصلاح شد و مبحث ثبت‌نشدهٔ بعدی (`l3-g1`) در همهٔ تست‌های رجیستری ایزوله تأیید شد.

---

### قدم ۳: همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (`Integration Guard`)

**هدف:** بدون نیاز به هیچ تغییر اضافی در لایهٔ UI (چون `RemediationCard` و `SpecialCaseCycle` تمام نیازهای `l2-g1` را از پیش پشتیبانی می‌کنند)، تضمین استقلال ذخیره‌سازی پیشرفت `vision-one:l2-g1` در `vision_grammar_studio_v2` و افزودن تمام فایل‌های جدید `l2-g1` به دروازهٔ خودکار کنترل سقف خطوط استودیو گرامر.

**فایل‌های ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-studio-upgrade.test.ts` *(سقف ≤ ۱۹۰ خط؛ کنونی `174` خط)*
  - افزودن `retrieval-adjectives.ts` و همهٔ ۵ فایل `v1-l2-g1*.ts` به کنترل خودکار سقف `≤ ۱۹۰` خط.
  - افزودن آزمون استقلال ثبت پیشرفت `vision-one:l2-g1` از `r1`، `r2`، `l1-g1`، `l1-g2` و `completedByBook` (و حفظ آن هنگام حذف `r1` یا تغییر وضعیت «مطالعه شد»).

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد، بیلد (`compile_applet`) و لینت (`lint_applet`) بدون خطا عبور کنند.
- [x] `grammar-studio-upgrade.test.ts` زیر سقف `≤ ۱۹۰` خط باقی بماند و هیچ کامپوننت UI بدون دلیل تغییر نکند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۳ (`2026-12-06`):**  
> - **تست استقلال استور و سقف خطوط:** در `src/lib/grammar-studio-upgrade.test.ts` (`۱۷۴` خط خام، زیر سقف `≤ ۱۹۰` خط) استقلال ذخیره‌سازی `practiceProgressByBook["vision-one"]["l2-g1"]` از `r1`، `r2`، `l1-g1`، `l1-g2` و `completedByBook` (شامل حفظ آن پس از حذف `r1` یا تغییر وضعیت «مطالعه شد») و کنترل خودکار سقف خطوط برای `retrieval-adjectives.ts` و هر ۵ فایل `v1-l2-g1*.ts` ثبت و تأیید شد.  
> - **Zero UI Churn:** هیچ کامپوننت UI تغییر داده نشد و `RemediationCard` و `SpecialCaseCycle` بدون هیچ ویرایشی تمام نیازهای `l2-g1` را پشتیبانی کردند.  
> - **تست، بیلد و لینت:** `۶۳ / ۶۳` آزمون واحد سبز، `compile_applet` موفق و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری مبحث `vision-one:l2-g1` در مرورگر واقعی (دسکتاپ تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق هر ۶ کد خطا، بازآموزی ۳شاخه‌ای، هر ۲ چرخهٔ مورد ویژه، بازیابی ۳جمله‌ای و حفظ رفتار مستقل `#grammar-l3-g1`، تأیید بیلد/لینت و به‌روزرسانی سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام فایل‌های تست واحد در `src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`.
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های ایجاد/ویرایش‌شده در قدم‌های ۱ تا ۳ و دست‌نخوردگی کامل `src/data/vision-one/*` (از جمله باقی‌ماندن متن اصلی خط ۳۰ در فایل منبع).
  - [x] اجرای هم‌زمان `compile_applet` و `lint_applet`.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=vision-one&view=grammar` ← باز کردن `#grammar-l2-g1` و تأیید حفظ رفتار طبیعی روی مبحث ثبت‌نشدهٔ `#grammar-l3-g1`.
  - [x] عبور کامل از جریان `l2-g1`:
    - بررسی تشخیصی ۲سؤالی آغازین (`than / in the world` و `very cheaper` در برابر `a lot cheaper`) ← ورود به تمرین‌ها.
    - آزمون نردبان خطا روی MCQهای منبع درس ۲ (`q1–q3` شامل اصلاح تایپوی خط ۳۰ در متن تمرین) و حل درست آن‌ها.
    - آزمون جای‌خالی‌های `q4–q6` (شامل تفکیک لغزش املایی روی `the hotest` ← اصلاح به `the hottest`، صفت بی‌قاعدهٔ `less`، و `a lot` در `This bicycle is a lot cheaper than that car.` با کادر استدلال/اطمینان).
    - آزمون ۲ خطای پیاپی (روی صرف باقاعدهٔ بی‌قاعده در `q5`: `littler` و `more little`) ← نمایش **کارت بازآموزی ۳شاخه‌ای** و جدول ۵ صفت بی‌قاعده / ممنوعیت `very` ← حل ۲ تمرین تقویتی (`ref-1` و `ref-2`).
    - تکمیل `q7` (ترکیبی جمرساک+برتری: `nice German / more`) و `q8` (مرتب‌سازی `This room is twice as big as that one.` + کادر استدلال/اطمینان) و تحقق معیار ۳قالبی (`≥ ۵` پاسخ درست از ۳ قالب `mcq`، `fill-blank` و `word-order`).
    - عبور کامل از **هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه**:
      1. `چرخهٔ ۱ از ۲` (`much/a lot` نه `very` قبل از برتری: خطای عمدی `very` در تشخیص ← گام ۵ ← انتخاب `much` ← تثبیت `a lot` و `a bit`).
      2. `چرخهٔ ۲ از ۲` (بی‌قاعده‌ها، `-ed/-ing` و `elder`: خطای عمدی `less / tireder` در تشخیص ← گام ۵ ← انتخاب `less / more tired` ← تثبیت `older / much` و `more boring / the worst`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` همراه با یادآوری نبود تسلط دائمی.
    - تست تمرین بازیابی ۳جمله‌ای (`Shiraz is as warm as Yazd.`، `This train is a lot faster than the bus.`، `Mount Damavand is the highest mountain in Iran.`) و مشاهدهٔ بازخورد ساختاری آفلاین (`۹/۹` چک سبز، `۰` خطا).
    - ریلود کامل صفحه در تم تیره و تأیید ماندگاری `practiceProgressByBook["vision-one"]["l2-g1"].passed === true` در `vision_grammar_studio_v2`، نمایش `تمرین گذرانده شد` در هدر `#grammar-l2-g1` کاملاً مستقل از «مطالعه شد»، `r1`، `r2`، `l1-g1` و `l1-g2`.
  - [x] بررسی بصری اسکرین‌شات‌های دسکتاپ (روشن و تیره) و موبایل `390×844`: خوانایی فارسی RTL و انگلیسی LTR، سرریز افقی `0px` و `0` خطا/هشدار در کنسول مرورگر.
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `l2-g1` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی و راستی‌آزمایی نهایی قدم ۴ (`2026-12-06`):**  
> - **تست‌های خودکار و سقف خطوط (`split("\n").length`):** `۶۳ / ۶۳` آزمون واحد سبز (`۰` شکست). تمام فایل‌های درگیر زیر سقف `≤ ۱۹۰` خط خام قرار دارند: `module-types.ts` (`۱۰۵`)، `retrieval-adjectives.ts` (`۱۴۴`)، `retrieval-checker.ts` (`۱۶۹`)، `registry.ts` (`۴۲`)، `v1-l2-g1-special-cases.ts` (`۱۸۴`)، `v1-l2-g1-rules.ts` (`۱۲۹`)، `v1-l2-g1-items.ts` (`۱۶۳`)، `v1-l2-g1-extra-items.ts` (`۸۴`)، `v1-l2-g1.ts` (`۱۳۷`) و `grammar-studio-upgrade.test.ts` (`۱۷۴`). فایل‌های منبع `src/data/vision-one/*` و کامپوننت‌های UI دست‌نخورده ماندند.  
> - **اصلاح بصری RTL/LTR در ممیزی زنده:** در بازبینی اسکرین‌شات نخست کارت بازآموزی (`v1-l2-g1-rules.ts`)، تداخل نمایشی چند واژهٔ فارسی درون فرمول‌های LTR در `decisionBranches[].choiceEn` و `comparisonRows[1].rightFormulaEn` شناسایی و به فرمول‌های خالص انگلیسی LTR اصلاح شد و در دور دوم ممیزی بصری به‌صورت کامل تأیید گردید.  
> - **ممیزی زندهٔ مرورگر Chromium (`1280×800` روشن/تیره + `390×844` موبایل):**  
>   - ایزوله‌بودن مبحث ثبت‌نشدهٔ `#grammar-l3-g1` تأیید شد (`l3HasAdaptive === 0`).  
>   - کل چرخهٔ `l2-g1` از ابتدا تا انتها عبور کرد: تشخیصی ۲سؤالی ← `q1` (پلهٔ ۱ نردبان خطا و اصلاح) ← `q2` ← `q3` (نمایش صورت اصلاح‌شدهٔ `expected it to be`) ← `q4` (تشخیص جداگانهٔ نکتهٔ املایی روی `the hotest` و اصلاح به `the hottest`) ← `q5` (۲ خطای پیاپی `littler` / `more little` و فعال‌سازی بازآموزی ۳شاخه‌ای) ← `ref-1` و `ref-2` ← `q6` (نمایش کادر استدلال/اطمینان) ← `q7` (جمرساک + برتری) ← `q8` (مرتب‌سازی `twice as big as` + کادر استدلال/اطمینان) ← هر دو چرخهٔ ۶مرحله‌ای استثنا (`چرخهٔ ۱ از ۲` و `چرخهٔ ۲ از ۲` شامل خطای عمدی تشخیص، گام ۵ و تثبیت‌های بافت تازه) ← بنر پایان `تمرین این مبحث با موفقیت گذرانده شد` همراه با یادآوری نبود تسلط دائمی ← بررسی ساختاری ۳ جملهٔ بازیابی (`۹/۹` چک سبز، `۰` خطا).  
>   - پس از تغییر به تم تیره و ریلود کامل صفحه: `isDarkAfterReload === true`، `practiceProgressByBook["vision-one"]["l2-g1"].passed === true`، `l2g1InCompletedByBook === false` و برچسب `تمرین گذرانده شد` در هدر `#grammar-l2-g1` پایدار ماند.  
>   - سرریز افقی در تمام نماها `0px` (`overflowLight: 0`، `overflowDark: 0`، `overflowMobile: 0`) و خطاهای کنسول/صفحه `0` بود.  
> - **بیلد، لینت و سند جامع:** `compile_applet` موفق، `lint_applet` (`eslint .`) بدون خطا/هشدار، و ردیف `l2-g1` در `grammar-teaching-system-master-plan.md` به `- [x]` و وضعیت `تمرین و بازخورد اضافه شد` به‌روزرسانی شد.
