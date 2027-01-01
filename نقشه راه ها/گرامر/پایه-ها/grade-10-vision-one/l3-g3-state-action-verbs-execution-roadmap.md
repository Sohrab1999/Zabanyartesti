# نقشهٔ راه اجرایی مبحث `[l3-g3]` — افعال حالتی و کنشی (`State Verbs vs Action Verbs`)

> **پایه / کتاب / درس:** پایه دهم · `vision-one` (Vision 1) · درس ۳ (`The Value of Knowledge`)  
> **شناسهٔ مبحث:** `l3-g3` (کلید سراسری رجیستری: `vision-one:l3-g3`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۶ (`2026-12-07`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md)  
> - [`../grade-10-vision-one__r1_to_l4-g3.md`](../grade-10-vision-one__r1_to_l4-g3.md) *(خطوط ۵۶۷ تا ۶۳۵)*  
> - [`../grammar-roadmap-grade-10-vision-one.md`](../grammar-roadmap-grade-10-vision-one.md) *(بخش ۱ — مبحث ۸، خطوط ۳۳۰ تا ۳۶۱)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** موتور تمرین، نمودار تصمیم‌گیری ۳شاخه‌ای بازآموزی، چرخهٔ ۶مرحله‌ای مورد ویژه، استور و UI ساخته‌شده در [`./r1-present-simple-continuous-execution-roadmap.md`](./r1-present-simple-continuous-execution-roadmap.md) (`۶ / ۶`)، [`./r2-simple-past-execution-roadmap.md`](./r2-simple-past-execution-roadmap.md) (`۴ / ۴`)، [`./l1-g1-simple-future-execution-roadmap.md`](./l1-g1-simple-future-execution-roadmap.md) (`۴ / ۴`)، [`./l1-g2-nouns-plurals-determiners-execution-roadmap.md`](./l1-g2-nouns-plurals-determiners-execution-roadmap.md) (`۴ / ۴`)، [`./l2-g1-adjectives-comparative-superlative-execution-roadmap.md`](./l2-g1-adjectives-comparative-superlative-execution-roadmap.md) (`۴ / ۴`)، [`./l3-g1-past-continuous-execution-roadmap.md`](./l3-g1-past-continuous-execution-roadmap.md) (`۴ / ۴`) و [`./l3-g2-reflexive-emphatic-pronouns-execution-roadmap.md`](./l3-g2-reflexive-emphatic-pronouns-execution-roadmap.md) (`۴ / ۴`)  
> **وضعیت اجرا:** تکمیل‌شده (`۴ / ۴` قدم تکمیل‌شده ✅)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
2. **دست‌نخوردگی کامل منابع کتاب:** فایل‌های `src/data/vision-one/grammar.ts` (خطوط ۲۸۳–۳۱۴)، `src/data/vision-one/book-meta.ts` و `src/data/vision-one/questions-grammar-lessons.ts` (درس ۳، خطوط ۶۹–۷۰) به هیچ وجه تغییر داده نمی‌شوند.
3. **مدیریت شفاف ۳ نکتهٔ ثبت‌شده در منبع درس ۳ (`l3-g3`):**
   - **مرز دقیق تست‌های درس ۳ و جبران کمبود تست منبع:** از ۲۰ تست درس ۳ در `questions-grammar-lessons.ts`، تنها **۲ تست (خطوط ۶۹–۷۰)** به `l3-g3` اختصاص دارند (`I really ___ some new clothes for next winter.` ← `need`، و `That boy who was standing next to your brother ___ very tired.` ← `looked`) و هیچ تستی برای افعال دومعنایی در درس ۳ وجود ندارد. هر ۲ تست واقعی درس ۳ عیناً با `origin: "textbook"` در تمرین‌های اصلی قرار می‌گیرند و تمرین‌های افعال دومعنایی (`have`, `think`, `taste`, `smell`, `look`) و دسته‌بندی ۴گانهٔ جدول منبع با برچسب شفاف `origin: "supplementary"` و کاملاً منطبق بر جدول خطوط ۲۹۰–۲۹۹ و نکتهٔ خط ۳۰۲ طراحی می‌شوند.
   - **حفظ وفاداری کامل به ۲ مثال منبع (`grammar.ts` خطوط ۳۰۹–۳۱۰):** هر ۲ مثال منبع (`They own a big house. (NOT: They are owning…)` و `I am having dinner now. (خوردن ← کنشی)`) دقیقاً با `origin: "textbook"` در بخش مثال‌های مبحث ثبت می‌شوند و ۵ مثال تکمیلی سند بالادستی (پوشش جفت‌های `think`، `taste` و تلهٔ `right now` روی فعل حالتی `need`) با `origin: "supplementary"` از آن‌ها جدا می‌شوند.
   - **پوشش کامل ۴ دستهٔ جدول منبع + ۹ فعل دومعنایی نکتهٔ خط ۳۰۲:** افعال جدول منبع (`know, believe, understand, remember, forget` · `have, own, possess, belong, contain` · `be, seem, look, appear, feel, taste, smell, sound, see, hear` · `love, like, hate, need, want, hope, wish`) و افعال دومعنایی (`have, think, taste, smell, look, see, appear, feel, weigh`) هم در قواعد خطایابی و هم در بررسی‌کنندهٔ بازیابی ۲جمله‌ای به‌صورت ساختاریافته پوشش داده می‌شوند.
4. **بهره‌برداری بدون تغییر از زیرساخت UI موجود (Zero UI Churn) + انضباط خالص LTR:**
   - چرخهٔ ۶مرحله‌ای مورد ویژهٔ افعال دومعنایی مستقیماً روی موتور آمادهٔ `specialCases` و `SpecialCaseCycle` اجرا می‌شود.
   - کارت بازآموزی (`RemediationCard`) از پیش هر دو بخش `decisionBranches` (۳ شاخهٔ تصمیم: فعل حالتی خالص، فعل دومعنایی در بافت، و تطابق زمان حال/گذشته) و `comparisonRows` (۴ ردیف جدول مقایسه‌ای جفت‌های `have / think / look / taste-smell` با دو ستون «حالتی (ساده) ↔ کنشی (`-ing`)» دقیقاً مطابق سند بالادستی) را پشتیبانی می‌کند؛ بنابراین هیچ تغییری در کامپوننت‌های UI لازم نیست.
   - **قانون خلوص LTR:** تمام فیلدهای `choiceEn`، `leftFormulaEn` و `rightFormulaEn` در `v1-l3-g3-rules.ts` باید فقط شامل فرمول‌های خالص انگلیسی/ASCII (بدون کاراکتر فارسی درون کادر `dir="ltr"`) باشند تا هیچ تداخل نمایشی RTL/LTR ایجاد نشود.
5. **پوشش کامل ۳ کد خطای اختصاصی + تفکیک دقیق خطای املایی و پاسخ‌های معادل:**
   - هر ۳ کد خطای سند بالادستی (`l3g3-continuous-on-pure-state-verb`، `l3g3-dual-verb-meaning-missed` و `l3g3-tense-time-mismatch`) با نردبان ۳پله‌ای پیاده‌سازی می‌شوند.
   - شکل‌های مخفف معادل در تمرین‌های جای‌خالی (`is tasting / 's tasting`، `is thinking / 's thinking`) و با/بدون نقطهٔ انتهایی در مرتب‌سازی پذیرفته می‌شوند؛ همچنین لغزش‌های املایی واقعی (مانند `neads` به‌جای `needs` یا `tastse` به‌جای `tastes`) از خطاهای گرامری تفکیک و به مسیر `spelling-mistake` هدایت می‌شوند.
6. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام):** هیچ فایل جدید یا ویرایش‌شده‌ای نباید از `۱۹۰` خط خام (`content.split("\n").length`) عبور کند (حاشیهٔ امن زیر سقف `۲۰۰` خط).
7. **استقلال پیشرفت و مبحث ثبت‌نشدهٔ بعدی:** پیشرفت تمرین `vision-one:l3-g3` در `practiceProgressByBook["vision-one"]["l3-g3"]` مستقل از `r1` تا `l3-g2` و `completedByBook` ذخیره می‌شود، و مبحث ثبت‌نشدهٔ بعدی (`#grammar-l4-g1` — درس ۴، افعال ناقص) رفتار پیشین خود را بدون تغییر حفظ می‌کند.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
├── lib/grammar-practice/
│   ├── module-types.ts                                  (قدم ۱ — ویرایش کمینه: افزودن ۲ حالت state-action-* در RetrievalTargetTense)
│   ├── retrieval-state-action.ts                        (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین جفت‌جملهٔ بازیابی افعال دومعنایی حالتی/کنشی)
│   ├── retrieval-checker.ts                             (قدم ۱ — ویرایش کمینه: دیسپچ حالت‌های state-action-* به retrieval-state-action.ts)
│   ├── registry.ts                                      (قدم ۲ — ویرایش کمینه: ثبت V1_L3_G3_TOPIC با کلید vision-one:l3-g3)
│   ├── topics/
│   │   ├── v1-l3-g3-special-cases.ts                    (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای افعال دومعنایی منبع — have / think / taste / look)
│   │   ├── v1-l3-g3-rules.ts                            (قدم ۲ — ایجاد: ۳ کد خطای l3-g3، نردبان ۳پله‌ای، نمودار ۳شاخه‌ای و جدول جفت‌های حالتی/کنشی)
│   │   ├── v1-l3-g3-items.ts                            (قدم ۲ — ایجاد: ۸ تمرین اصلی ساده/متوسط/دشوار در ۳ قالب + استدلال و اطمینان)
│   │   ├── v1-l3-g3-extra-items.ts                      (قدم ۲ — ایجاد: ۲ تمرین تقویتی پس از بازآموزی + ۲ تمرین انتقالی پس از پلهٔ ۳)
│   │   └── v1-l3-g3.ts                                  (قدم ۲ — ایجاد: متادیتا، تشخیصی ۲سؤالی، ۲ مثال منبع + ۵ تکمیلی، بازیابی ۲جمله‌ای)
│   └── __tests__/
│       ├── state-action-retrieval.test.ts               (قدم ۱ — ایجاد: تست بررسی‌کنندهٔ جفت‌جملهٔ بازیابی l3-g3 و کنترل سقف ≤۱۹۰ خط)
│       ├── v1-l3-g3.test.ts                             (قدم ۲ — ایجاد: تست جامع تمرین‌ها، ۳ کد خطا، چرخهٔ افعال دومعنایی، ۳ قالب و سقف ≤۱۹۰ خط)
│       ├── v1-r1.test.ts                                (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l3-g3 به l4-g1)
│       ├── v1-r2.test.ts                                (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l3-g3 به l4-g1)
│       ├── v1-l1-g1.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l3-g3 به l4-g1)
│       ├── v1-l1-g2.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l3-g3 به l4-g1)
│       ├── v1-l2-g1.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l3-g3 به l4-g1)
│       ├── v1-l3-g1.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l3-g3 به l4-g1)
│       └── v1-l3-g2.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l3-g3 به l4-g1)
│
└── lib/grammar-studio-upgrade.test.ts                   (قدم ۳ — ویرایش کمینه: افزودن فایل‌های l3-g3 به کنترل سقف خطوط و تست استقلال استور)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۲جمله‌ای افعال دومعنایی (`stative / dynamic`) | Domain / Pure Logic | `retrieval-state-action.ts`، ویرایش کمینهٔ `module-types.ts` و `retrieval-checker.ts` + تست واحد | زیرساخت `r1..l3-g2` | انجام شد ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `vision-one:l3-g3` و ثبت در رجیستری | Content / Data | `v1-l3-g3-special-cases.ts`, `rules`, `items`, `extra-items`, `v1-l3-g3.ts`, ثبت در `registry.ts` + تست واحد | قدم ۱ | انجام شد ✅ |
| **قدم ۳** | همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (بدون تغییر UI) | Integration / Guard | ویرایش کمینهٔ `grammar-studio-upgrade.test.ts` (و بررسی نبود رگرسیون در UI) | قدم ۱ و ۲ | انجام شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره و موبایل) و بستن دروازه‌های کیفیت | QA / Verification | ممیزی زنده روی `#grammar-l3-g3` و `#grammar-l4-g1`، RTL/LTR، Lint/Build، تست‌ها و ثبت پوشش در سند جامع | قدم ۳ | انجام شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۲جمله‌ای افعال دومعنایی (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `vision-one:l3-g3` و ثبت در رجیستری (`Content & Registry`)
- [x] **قدم ۳:** همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۲جمله‌ای افعال دومعنایی (`Domain Extensions`)

**هدف:** افزودن بررسی‌کنندهٔ کاملاً قاعده‌محور، آفلاین و سازگار با گذشته برای تمرین بازیابی ۲جمله‌ای مبحث `vision-one:l3-g3` (جملهٔ ۱: کاربرد یکی از افعال دومعنایی منبع مانند `have / look / taste / think / smell / feel / weigh` در **معنای حالتی و زمان ساده** بدون `-ing`؛ جملهٔ ۲: کاربرد همان گروه افعال دومعنایی در **معنای کنشی و زمان استمراری** با الگوی `am/is/are/was/were + V-ing` و منع استمراری کردن افعال حالتیِ خالص مانند `owning / needing / knowing / belonging`) بدون هیچ وابستگی به React/DOM یا تغییر در رفتار مباحث پیشین (`r1` تا `l3-g2`).

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/module-types.ts` *(سقف ≤ ۱۲۰ خط؛ کنونی `100` خط)*
  - گسترش `RetrievalTargetTense` با دو مقدار جدید:
    `"state-action-stative" | "state-action-dynamic"`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-state-action.ts` *(سقف ≤ ۱۷۵ خط؛ کنونی `125` خط)*
  - تابع خالص `checkStateActionRetrievalSentence(sentence, lower, field, disclaimerFa)`:
    1. **فهرست‌های ساختاریافتهٔ مبتنی بر منبع (`grammar.ts` خطوط ۲۹۴–۳۰۳):**
       - شکل‌های سادهٔ ۹ فعل دومعنایی منبع (`have/has/had`, `think/thinks/thought`, `taste/tastes/tasted`, `smell/smells/smelled/smelt`, `look/looks/looked`, `see/sees/saw`, `appear/appears/appeared`, `feel/feels/felt`, `weigh/weighs/weighed`).
       - شکل‌های `-ing` همین ۹ فعل دومعنایی (`having, thinking, tasting, smelling, looking, seeing, appearing, feeling, weighing`).
       - شکل‌های `-ing` ممنوع افعال حالتیِ خالص جدول ۴گانه (`owning, needing, knowing, belonging, possessing, believing, understanding, remembering, forgetting, wanting, loving, liking, hating, seeming, containing`).
    2. **`state-action-stative` (جملهٔ ۱ — فعل دومعنایی در معنای حالتی / زمان ساده):**
       - چک ۱: وجود یکی از ۹ فعل دومعنایی منبع در شکل ساده (بدون `-ing`).
       - چک ۲: نبود ساختار استمراری (`am/is/are/was/were + V-ing`) و نبود شکل `-ing` ممنوع روی افعال حالتی خالص.
       - چک ۳: جملهٔ کامل انگلیسی (حداقل ۴ واژه) و هشدار کمکی در صورت به‌کاربردن ترکیب صریحاً کنشیِ `have dinner/lunch/breakfast/a shower` یا `look at` در جایگاه جملهٔ حالتی.
    3. **`state-action-dynamic` (جملهٔ ۲ — فعل دومعنایی در معنای کنشی / زمان استمراری):**
       - چک ۱: وجود ساختار کامل `be (am/is/are/was/were یا مخفف) + <فعل دومعنایی -ing>`؛ تشخیص دقیق اگر `be` جا افتاده باشد، یا اگر دانش‌آموز به‌جای فعل دومعنایی از فعل حالتیِ خالص `-ing` (مثل `is needing / is owning`) استفاده کرده باشد.
       - چک ۲: وجود نشانهٔ لحظه/بافت کنشی (`now`, `right now`, `at the moment`, `lunch`, `dinner`, `breakfast`, `a shower`, `fun`, `about`, `at`, `soup`, `food`, `flowers`, `bag`, `box`, `doctor`, `currently`, `look!`, `be quiet`) برای تأیید معنای کنشی.
       - چک ۳: جملهٔ کامل انگلیسی (حداقل ۴ واژه) و نبود فعل حالتیِ خالص در فرم استمراری.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-checker.ts` *(سقف ≤ ۱۸۵ خط؛ کنونی `175` خط)*
  - دیسپچ `field.targetTense.startsWith("state-action-")` به `checkStateActionRetrievalSentence` بدون هیچ تغییری در منطق `r1` تا `l3-g2`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/state-action-retrieval.test.ts` *(سقف ≤ ۱۵۰ خط؛ کنونی `126` خط)*
  - آزمون هر ۲ حالت بازیابی برای جفت‌جمله‌های درست (`She has a red car.` ↔ `She is having lunch right now.`، `This soup tastes delicious.` ↔ `The chef is tasting the soup right now.`، `He looks tired today.` ↔ `He is looking at the board now.`، `I think this book is useful.` ↔ `I am thinking about my future now.`) و خطاهای هدف (`She is having a red car.` در کادر حالتی، `She is needing help right now.` / `They are owning a house.` در کادر کنشی، حذف `am/is/are` قبل از `having/tasting`، نوشتن زمان ساده در کادر کنشی) + کنترل سقف `≤ ۱۹۰` خط و نبود ایمپورت React/DOM.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین (`۸۵` تست) و تست جدید `state-action-retrieval.test.ts` ۱۰۰٪ سبز شوند.
- [x] تمام فایل‌های ایجاد/ویرایش‌شده `≤ ۱۹۰` خط خام و بدون ایمپورت React/DOM باشند، و `compile_applet` + `lint_applet` بدون خطا عبور کنند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۱ (`2026-12-07`):**  
> - **تست‌های واحد:** `۹۱ / ۹۱` آزمون در تمام `۱۶` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`) ۱۰۰٪ سبز (`۶` تست جدید در `state-action-retrieval.test.ts` شامل جفت‌جمله‌های درست حالتی/کنشی، منع استمراری کردن افعال حالتیِ خالص `owning / needing / knowing`، تشخیص حذف `be` و ترکیب کنشی در جایگاه حالتی، و عدم رگرسیون روی مباحث پیشین).  
> - **کنترل سقف خطوط خام (`split("\n").length`) و جداسازی لایه‌ها (بدون React/DOM):**  
>   - `src/lib/grammar-practice/module-types.ts`: `۱۰۰` خط *(≤ ۱۱۰ / ۱۲۰؛ با فشرده‌سازی خوانای اتحاد `RetrievalTargetTense` بر اساس هر مبحث)*  
>   - `src/lib/grammar-practice/retrieval-state-action.ts`: `۱۲۵` خط *(≤ ۱۷۵)*  
>   - `src/lib/grammar-practice/retrieval-checker.ts`: `۱۷۵` خط *(≤ ۱۸۵)*  
>   - `src/lib/grammar-practice/__tests__/state-action-retrieval.test.ts`: `۱۲۶` خط *(≤ ۱۵۰)*  
> - **بیلد و لینت:** `compile_applet` موفق و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار.  
> - **عدم رگرسیون و دست‌نخوردگی منابع:** هیچ تغییری در `src/data/vision-one/*` و `src/components/book/grammar/*` داده نشد و منطق بازیابی مباحث `r1` تا `l3-g2` بدون تغییر حفظ شد.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `vision-one:l3-g3` و ثبت در رجیستری (`Content & Registry`)

**هدف:** تدوین کامل محتوای آموزشی مبحث `vision-one:l3-g3` شامل هر ۳ کد خطای اختصاصی با نردبان ۳پله‌ای، نمودار تصمیم‌گیری ۳شاخه‌ای و جدول ۴ردیفهٔ جفت‌های حالتی/کنشی (`have`, `think`, `look`, `taste / smell` با فرمول‌های خالص LTR)، چرخهٔ ۶مرحله‌ای مورد ویژهٔ افعال دومعنایی منبع (خطوط ۳۰۲–۳۱۰)، ۸ تمرین درجه‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش عین‌به‌عین هر ۲ تست واقعی درس ۳ (خطوط ۶۹–۷۰)، تلهٔ قید `right now` روی فعل حالتی، جفت‌جمله‌های موازی افعال دومعنایی، تمرین‌های تقویتی/انتقالی و بازیابی ۲جمله‌ای، و ثبت در `registry.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l3-g3-special-cases.ts` *(سقف ≤ ۱۸۵ خط؛ کنونی `116` خط)*
  - صادرات `V1_L3_G3_SPECIAL_CASES` شامل چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع (`v1-l3-g3-sc-dual-verbs` — نکتهٔ خطوط ۳۰۲–۳۱۰ منبع):
    - گام ۱–۲: قاعدهٔ عمومی (افعال ۴ دستهٔ جدول منبع حالتی‌اند و `-ing` نمی‌گیرند) ↔ شرط استثنای منبع (هرگاه افعال دومعنایی `have, think, taste, smell, look, see, appear, feel, weigh` در معنای **کنشی/حرکتی** به کار روند — مانند `have` = خوردن/سپری کردن، `think` = اندیشیدن به، `taste/smell` = چشیدن/بوییدن، `look at` = نگاه کردن، `weigh` = وزن کردن — کاملاً استمراری می‌شوند).
    - گام ۳ (`generalLabelFa: "معنای حالتی (فقط زمان ساده):"`، `specialLabelFa: "معنای کنشی (قابل استمراری‌شدن):"`):
      - `She has a red car.` ↔ `She is having lunch now.` *(مقایسهٔ کلیدی سند بالادستی)*
      - `This soup tastes great.` ↔ `The chef is tasting the soup now.` *(مقایسهٔ کلیدی سند بالادستی)*
      - `He looks tired.` ↔ `He is looking at the board now.` *(تکمیلی منطبق بر نکتهٔ خط ۳۰۲)*
    - گام ۴ (تشخیص — `mcq` دقیق سند بالادستی): `A: Where is Ali? B: He ___ lunch in the kitchen right now.` ← گزینهٔ درست `is having` (دام `has` ← `l3g3-dual-verb-meaning-missed`، دام `had` ← `l3g3-tense-time-mismatch`، دام `is owning` ← `l3g3-continuous-on-pure-state-verb`).
    - گام ۵ (راهنمای متمرکز): `have lunch` به معنای «ناهار خوردن» (عمل فیزیکی) است و قید `right now` زمان لحظهٔ اکنون را نشان می‌دهد ← `is having`؛ در مقابل `have two bicycles` مالکیت (حالت) است ← `has`.
    - گام ۶ (۳ تمرین تثبیت در بافت تازه — `fill-blank` مطابق بخش‌های ۴ و ۶ چرخه در سند بالادستی):
      - `v1-l3-g3-sc1-c1`: `Ali ___ (have) two bicycles.` ← `has` (`is having` / `was having` ← `l3g3-dual-verb-meaning-missed`، `have` / `had` ← `l3g3-tense-time-mismatch`).
      - `v1-l3-g3-sc1-c2`: `I ___ (think) this lesson is easy.` ← `think` (`am thinking` / `'m thinking` / `thinking` ← `l3g3-dual-verb-meaning-missed`، `thought` ← `l3g3-tense-time-mismatch`).
      - `v1-l3-g3-sc1-c3`: `Be quiet! She ___ (think) about the math problem now.` ← پذیرش `is thinking` و `'s thinking` (`thinks` ← `l3g3-dual-verb-meaning-missed`، `was thinking` / `thought` ← `l3g3-tense-time-mismatch`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l3-g3-rules.ts` *(سقف ≤ ۱۷۵ خط؛ کنونی `101` خط)*
  - هر ۳ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای:
    1. `l3g3-continuous-on-pure-state-verb`: استمراری کردن افعال حالتی خالص (`am needing`, `is owning`, `was knowing`, `is belonging`, `are wanting`).
    2. `l3g3-dual-verb-meaning-missed`: تشخیص نادرست معنای حالتی در برابر کنشی در `have / think / look / taste / smell`.
    3. `l3g3-tense-time-mismatch`: انتخاب زمان اشتباه (حال به‌جای گذشته یا برعکس) هنگام پرهیز از استمراری (مانند `who was standing ... looks tired` به‌جای `looked` در تست خط ۷۰ منبع).
  - تعریف `V1_L3_G3_REMEDIATION` (`triggerAfterConsecutive: 2`):
    - **`decisionBranches` (۳ شاخهٔ تصمیم — همهٔ `choiceEn` خالص LTR بدون کاراکتر فارسی):**
      1. `۱. فعل حالتیِ خالص (۴ دستهٔ جدول منبع)`: `own / need / know / belong / love -> SIMPLE ONLY` — نشانه: حتی با `now / right now / while` هرگز `-ing` نمی‌گیرد — مثال: `They own a big house.`
      2. `۲. فعل دومعنایی (معنا را در جمله بسنج)`: `have / think / look / taste: state -> simple | action -> be + V-ing` — نشانه: مالکیت/عقیده/ویژگی (ساده) ↔ خوردن/اندیشیدن/نگاه کردن/چشیدن (استمراری) — مثال: `I am having dinner now.`
      3. `۳. تطابق زمان جمله (حال ساده در برابر گذشته ساده)`: `now / next winter -> V1(s) | was standing / yesterday -> V2` — نشانه: بعد از حذف استمراری، زمان بقیهٔ جمله را چک کن — مثال: `That boy looked very tired.`
    - **`comparisonRows` (۴ ردیف مقایسه‌ای دقیقاً مطابق «چرخهٔ بازآموزی» سند بالادستی با فرمول‌های خالص LTR):**
      1. فعل `have` (مالکیت ↔ خوردن/سپری کردن): `She has a red car.` ↔ `She is having lunch now.`
      2. فعل `think` (عقیده داشتن ↔ در حال فکر کردن): `I think this book is useful.` ↔ `I am thinking about the answer now.`
      3. فعل `look` (به نظر رسیدن ↔ نگاه کردن): `That boy looked very tired.` ↔ `He is looking at the board now.`
      4. افعال `taste / smell` (مزه/بو دادن ↔ چشیدن/بوییدن): `This soup tastes delicious.` ↔ `The chef is tasting the soup right now.`
    - **`reinforcementItemIds`:** `["v1-l3-g3-ref-1", "v1-l3-g3-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l3-g3-items.ts` *(سقف ≤ ۱۸۵ خط؛ کنونی `170` خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش هر ۲ تست واقعی درس ۳ (خطوط ۶۹–۷۰):**
    1. `v1-l3-g3-q1` (`easy` · `mcq` · `textbook` درس ۳ خط ۶۹ عیناً): `I really ___ some new clothes for next winter.` ← `need` (`needed` ← `l3g3-tense-time-mismatch`، `am needing` و `was needing` ← `l3g3-continuous-on-pure-state-verb`).
    2. `v1-l3-g3-q2` (`easy` · `mcq` · `supplementary` — دسته‌بندی فعل حالتی خالص در برابر کنشی): `کدام گزینه یک «فعل حالتیِ خالص» (از جدول ۴ دستهٔ منبع) است که در زمان‌های استمراری به کار نمی‌رود؟` ← `belong` (`run`, `clean`, `eat` ← `l3g3-continuous-on-pure-state-verb`).
    3. `v1-l3-g3-q3` (`easy` · `mcq` · `textbook` درس ۳ خط ۷۰ عیناً): `That boy who was standing next to your brother ___ very tired.` ← `looked` (`was looking` و `is looking` ← `l3g3-dual-verb-meaning-missed`، `looks` ← `l3g3-tense-time-mismatch`).
    4. `v1-l3-g3-q4` (`medium` · `fill-blank` · `supplementary` — تلهٔ قید `right now` روی فعل حالتی خالص): `She ___ (need) your help right now.` ← `needs` (`is needing` / `'s needing` / `needing` ← `l3g3-continuous-on-pure-state-verb`، `needed` / `need` ← `l3g3-tense-time-mismatch`؛ لغزش املایی مانند `neads` ← `spelling-mistake`) + **پرسش استدلال و اطمینان دقیق سند بالادستی:** «چرا با وجود کلمهٔ `right now` در جملهٔ `She needs your help right now.` گفتیم `needs` نه `is needing`، اما در `I am having dinner now.` از استمراری استفاده کردیم؟ میزان اطمینانت چقدر است؟».
    5. `v1-l3-g3-q5` (`medium` · `fill-blank` · `supplementary` — فعل حالتی خالص در بافت گذشته): `I ___ (know) the answer during the exam yesterday.` ← `knew` (`was knowing` / `am knowing` / `knowing` ← `l3g3-continuous-on-pure-state-verb`، `know` / `knows` ← `l3g3-tense-time-mismatch`).
    6. `v1-l3-g3-q6` (`medium` · `fill-blank` · `supplementary` — جفت موازی ۱ فعل دومعنایی `taste` در معنای حالتی): `This soup ___ (taste) delicious.` ← `tastes` (`is tasting` / `'s tasting` / `tasting` ← `l3g3-dual-verb-meaning-missed`، `tasted` / `taste` ← `l3g3-tense-time-mismatch`).
    7. `v1-l3-g3-q7` (`hard` · `fill-blank` · `supplementary` — جفت موازی ۲ فعل دومعنایی `taste` در معنای کنشی): `The chef ___ (taste) the soup right now to check the salt.` ← پذیرش `is tasting` و `'s tasting` (`tastes` ← `l3g3-dual-verb-meaning-missed`، `was tasting` / `tasted` ← `l3g3-tense-time-mismatch`).
    8. `v1-l3-g3-q8` (`hard` · `word-order` · `textbook` بر پایهٔ مثال خط ۳۱۰ منبع): مرتب‌سازی `I am having dinner now.` با بانک واژه `["having", "I", "now.", "am", "dinner"]` (پذیرش با و بدون نقطهٔ انتهایی) + **پرسش استدلال و اطمینان:** «چرا در جملهٔ `I am having dinner now.` آوردن `am having` درست است، اما در جملهٔ `They own a big house.` نمی‌توانیم بگوییم `are owning`؟ میزان اطمینانت چقدر است؟».
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l3-g3-extra-items.ts` *(سقف ≤ ۱۱۰ خط؛ کنونی `83` خط)*
  - **۲ تمرین تقویتی (Reinforcement) پس از بازآموزی (جفت موازی `smell`):**
    - `v1-l3-g3-ref-1` (`mcq` · `supplementary`): `These fresh flowers ___ wonderful.` ← `smell` (`are smelling` / `is smelling` ← `l3g3-dual-verb-meaning-missed`، `smelled` ← `l3g3-tense-time-mismatch`).
    - `v1-l3-g3-ref-2` (`fill-blank` · `supplementary`): `Look! Mina ___ (smell) the flowers in the garden right now.` ← پذیرش `is smelling` و `'s smelling` (`smells` ← `l3g3-dual-verb-meaning-missed`، `was smelling` / `smelled` ← `l3g3-tense-time-mismatch`).
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳:**
    - `v1-l3-g3-tr-1` (`mcq` · `textbook` بر پایهٔ مثال خط ۳۰۹ منبع): `My grandparents ___ a big house near the park.` ← `own` (`are owning` / `were owning` ← `l3g3-continuous-on-pure-state-verb`، `owns` ← `l3g3-tense-time-mismatch`).
    - `v1-l3-g3-tr-2` (`mcq` · `supplementary` — فعل دومعنایی `look at` در معنای کنشی): `Look! The students ___ at the science map on the board right now.` ← `are looking` (`look` ← `l3g3-dual-verb-meaning-missed`، `looked` / `were looking` ← `l3g3-tense-time-mismatch`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l3-g3.ts` *(سقف ≤ ۱۵۰ خط؛ کنونی `130` خط)*
  - متادیتای کامل (`bookId: "vision-one"`, `lessonId: "l3-g3"`, `lessonNumber: 3`) و پیش‌نیازها (`r1` حال ساده/استمراری، `l3-g1` گذشته ساده/استمراری).
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق سند بالادستی):
    1. کدام جمله درست است: `They are owning a big house.` یا `They own a big house.`؟
    2. چرا جملهٔ `I am having dinner now.` درست است اما `I am having a car now.` نادرست است؟
  - **۷ مثال با تفکیک شفاف `origin`:**
    - ۲ مثال دقیق منبع (`grammar.ts` خطوط ۳۰۹–۳۱۰ — `origin: "textbook"`):
      - `They own a big house. (NOT: They are owning…)`
      - `I am having dinner now. (خوردن ← کنشی)`
    - ۵ مثال تکمیلی سند بالادستی (`origin: "supplementary"` — جفت‌های `think`، `taste` و تلهٔ `right now` روی `need`):
      - `I think this book is useful.`
      - `Be quiet! I am thinking about the answer.`
      - `This soup tastes delicious.`
      - `The chef is tasting the soup right now.`
      - `She needs some help right now.`
  - **راهنمای ایمن مسیر ابهام (`ambiguousFallbackFa`):** چک‌لیست ۲سؤالی دقیق سند بالادستی: (۱) فعل در این جمله بیانگر حالت/مالکیت/عقیده/ویژگی است (زمان ساده) یا عمل فیزیکی و حرکتی (قابل استمراری‌شدن)؟ (۲) زمان کل جمله حال است یا گذشته؟
  - **پیکربندی تمرین بازیابی بعدی (`retrievalPrompt` — جفت‌جملهٔ ۲قسمتی دقیقاً مطابق سند بالادستی):**
    1. `l3g3-ret-stative` (`state-action-stative`): جملهٔ ۱ — یک جمله با یکی از افعال دومعنایی (`have / look / taste / think / smell`) در **معنای حالتی (زمان ساده)** (مثلاً `This soup tastes delicious.`).
    2. `l3g3-ret-dynamic` (`state-action-dynamic`): جملهٔ ۲ — یک جمله با یکی از افعال دومعنایی در **معنای کنشی (زمان استمراری)** (مثلاً `The chef is tasting the soup right now.`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 5, minDistinctFormats: 3, requireSpecialCase: true }` (حداقل ۵ پاسخ درست از هر ۳ قالب `mcq`، `fill-blank` و `word-order` — فراتر از حداقل ۴ پاسخ و ۲ قالبِ سند بالادستی — به‌همراه عبور موفق از چرخهٔ ۶مرحله‌ای افعال دومعنایی).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/registry.ts` *(سقف ≤ ۶۰ خط؛ کنونی `48` خط)*
  - ایمپورت و ثبت `V1_L3_G3_TOPIC` با کلید `vision-one:l3-g3`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/v1-l3-g3.test.ts` *(سقف ≤ ۱۸۵ خط؛ کنونی `175` خط)* + ویرایش کمینهٔ `v1-r1.test.ts`، `v1-r2.test.ts`، `v1-l1-g1.test.ts`، `v1-l1-g2.test.ts`، `v1-l2-g1.test.ts`، `v1-l3-g1.test.ts` و `v1-l3-g2.test.ts` *(به‌روزرسانی مبحث ثبت‌نشده از `l3-g3` به `l4-g1`)*
  - آزمون رجیستری و ایزوله‌بودن `l4-g1`، تطابق عین‌به‌عین ۲ مثال منبع (`grammar.ts` خطوط ۳۰۹–۳۱۰) و تفکیک ۵ مثال تکمیلی، هر ۳ کد خطا روی تمرین‌های واقعی، پذیرش معادل‌های کوتاه (`'s tasting` / `'s thinking` و با/بدون نقطه در مرتب‌سازی)، تفکیک لغزش املایی (`neads` ← `spelling-mistake`)، فعال‌سازی بازآموزی ۳شاخه‌ای و جدول ۴ردیفهٔ جفت‌های حالتی/کنشی پس از ۲ خطای پیاپی، خلوص LTR تمام فرمول‌های بازآموزی، عبور از چرخهٔ ۶مرحله‌ای افعال دومعنایی (`is having` ← `has` / `think` / `is thinking`)، معیار پایان ۳قالبی، تمرین بازیابی ۲جمله‌ای و کنترل خودکار سقف `≤ ۱۹۰` خط.

**معیار پذیرش قدم ۲:**
- [x] تمام ۱۷ فایل تست واحد در `src/lib/grammar-practice/__tests__/*.test.ts` و `grammar-studio-upgrade.test.ts` ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشته باشد و `src/data/vision-one/*` دست‌نخورده بماند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۲ (`2026-12-07`):**  
> - **تست‌های واحد:** `۹۶ / ۹۶` آزمون در تمام `۱۷` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`) ۱۰۰٪ سبز (`۵` تست جامع جدید در `v1-l3-g3.test.ts` شامل رجیستری و ایزوله‌بودن `l4-g1`، تطابق عین‌به‌عین ۲ مثال کتاب `grammar.ts` خطوط ۳۰۹–۳۱۰ + ۵ مثال تکمیلی، هر ۳ کد خطا روی تمرین‌های واقعی، پذیرش معادل‌های `'s tasting / 's thinking` و مرتب‌سازی بدون نقطه، تفکیک `neads` به `spelling-mistake`، بازآموزی ۳شاخه‌ای + جدول ۴ردیفهٔ جفت‌های حالتی/کنشی با فرمول‌های خالص LTR، عبور کامل از چرخهٔ ۶مرحله‌ای افعال دومعنایی، تکمیل ۳قالبی و بازیابی ۲جمله‌ای).  
> - **کنترل سقف خطوط خام (`split("\n").length`) و جداسازی لایه‌ها (بدون React/DOM):**  
>   - `src/lib/grammar-practice/topics/v1-l3-g3-special-cases.ts`: `۱۱۶` خط *(≤ ۱۸۵)*  
>   - `src/lib/grammar-practice/topics/v1-l3-g3-rules.ts`: `۱۰۱` خط *(≤ ۱۷۵)*  
>   - `src/lib/grammar-practice/topics/v1-l3-g3-items.ts`: `۱۷۰` خط *(≤ ۱۸۵)*  
>   - `src/lib/grammar-practice/topics/v1-l3-g3-extra-items.ts`: `۸۳` خط *(≤ ۱۱۰)*  
>   - `src/lib/grammar-practice/topics/v1-l3-g3.ts`: `۱۳۰` خط *(≤ ۱۵۰)*  
>   - `src/lib/grammar-practice/registry.ts`: `۴۸` خط *(≤ ۶۰)*  
>   - `src/lib/grammar-practice/__tests__/v1-l3-g3.test.ts`: `۱۷۵` خط *(≤ ۱۸۵)*  
> - **بیلد و لینت:** `compile_applet` موفق و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار.  
> - **عدم رگرسیون و دست‌نخوردگی منابع:** هیچ تغییری در `src/data/vision-one/*` و `src/components/book/grammar/*` داده نشد و تمام تست‌های مباحث پیشین (`r1` تا `l3-g2`) با مبحث ثبت‌نشدهٔ `l4-g1` همگام‌سازی و تأیید شدند.

---

### قدم ۳: همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (`Integration Guard`)

**هدف:** بدون نیاز به هیچ تغییر اضافی در لایهٔ UI (چون `RemediationCard`، `SpecialCaseCycle` و `GrammarPracticePanel` تمام نیازهای `l3-g3` را از پیش پشتیبانی می‌کنند)، تضمین استقلال ذخیره‌سازی پیشرفت `vision-one:l3-g3` در `vision_grammar_studio_v2` و افزودن تمام فایل‌های جدید `l3-g3` به دروازهٔ خودکار کنترل سقف خطوط استودیو گرامر.

**فایل‌های ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-studio-upgrade.test.ts` *(سقف ≤ ۱۹۰ خط؛ کنونی `178` خط)*
  - افزودن `retrieval-state-action.ts` و همهٔ ۵ فایل `v1-l3-g3*.ts` به کنترل خودکار سقف `≤ ۱۹۰` خط.
  - افزودن آزمون استقلال ثبت پیشرفت `vision-one:l3-g3` از `r1` تا `l3-g2` و `completedByBook` (و حفظ آن هنگام حذف `r1` یا تغییر وضعیت «مطالعه شد»).

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد، بیلد (`compile_applet`) و لینت (`lint_applet`) بدون خطا عبور کنند.
- [x] `grammar-studio-upgrade.test.ts` زیر سقف `≤ ۱۹۰` خط باقی بماند و هیچ کامپوننت UI تغییر نکند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۳ (`2026-12-07`):**  
> - **تست‌های واحد و استقلال استور:** `۹۶ / ۹۶` آزمون در تمام `۱۷` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`) ۱۰۰٪ سبز؛ ثبت `practiceProgressByBook["vision-one"]["l3-g3"].passed === true` به‌طور کامل از `r1..l3-g2` و `completedByBook["vision-one"]` جداست و با حذف `r1` یا تغییر وضعیت «مطالعه شد» دست‌نخورده می‌ماند.  
> - **کنترل سقف خطوط خام (`split("\n").length`):** `src/lib/grammar-studio-upgrade.test.ts` دارای `۱۷۸` خط خام *(≤ ۱۹۰)* و تمام ۶ فایل جدید `l3-g3` (`retrieval-state-action.ts` و `v1-l3-g3*.ts`) زیر کنترل خودکار `≤ ۱۹۰` خط قرار گرفتند.  
> - **بیلد، لینت و نبود تغییر UI/منبع:** `compile_applet` و `lint_applet` با `۰` خطا/هشدار عبور کردند و هیچ تغییری در `src/components/book/grammar/*` یا `src/data/vision-one/*` اعمال نشد.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری مبحث `vision-one:l3-g3` در مرورگر واقعی (دسکتاپ تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق هر ۳ کد خطا، بازآموزی ۳شاخه‌ای و جدول جفت‌های `have / think / look / taste-smell`، چرخهٔ ۶مرحله‌ای افعال دومعنایی، بازیابی ۲جمله‌ای و حفظ رفتار مستقل `#grammar-l4-g1`، تأیید بیلد/لینت و به‌روزرسانی سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام فایل‌های تست واحد در `src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`.
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های ایجاد/ویرایش‌شده در قدم‌های ۱ تا ۳ و دست‌نخوردگی کامل `src/data/vision-one/*` و `src/components/book/grammar/*`.
  - [x] اجرای هم‌زمان `compile_applet` و `lint_applet`.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=vision-one&view=grammar` ← باز کردن `#grammar-l3-g3` و تأیید حفظ رفتار طبیعی روی مبحث ثبت‌نشدهٔ `#grammar-l4-g1`.
  - [x] عبور کامل از جریان `l3-g3`:
    - بررسی تشخیصی ۲سؤالی آغازین (`They own a big house.` و تفاوت `having dinner` با `having a car`) ← ورود به تمرین‌ها.
    - آزمون نردبان خطا روی MCQهای منبع درس ۳ (`q1`: `need`، `q2`: `belong`، `q3`: `looked`).
    - آزمون جای‌خالی‌های `q4–q7` (شامل تفکیک لغزش املایی روی `neads` ← اصلاح به `needs` همراه با کادر استدلال/اطمینان، حل `q5`: `knew`، ۲ خطای پیاپی `is tasting` در `q6` برای فعال‌سازی **کارت بازآموزی ۳شاخه‌ای و جدول ۴ردیفهٔ جفت‌های حالتی/کنشی** ← حل `ref-1` (`smell`) و `ref-2` (`is smelling`) ← حل `q6` (`tastes`) و `q7` (`is tasting`)).
    - تکمیل `q8` (مرتب‌سازی `I am having dinner now.` + کادر استدلال/اطمینان) و تحقق معیار ۳قالبی (`≥ ۵` پاسخ درست از ۳ قالب `mcq`، `fill-blank` و `word-order`).
    - عبور کامل از **چرخهٔ ۶مرحله‌ای افعال دومعنایی** (`have` / `think`: خطای عمدی `has` در تشخیص `Where is Ali? He ___ lunch right now.` ← گام ۵ ← انتخاب `is having` ← تثبیت `has`، `think` و `is thinking`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` همراه با یادآوری نبود تسلط دائمی.
    - تست تمرین بازیابی ۲جمله‌ای (`This soup tastes delicious.` و `The chef is tasting the soup right now.`) و مشاهدهٔ بازخورد ساختاری آفلاین بدون خطا.
    - ریلود کامل صفحه در تم تیره و تأیید ماندگاری `practiceProgressByBook["vision-one"]["l3-g3"].passed === true` در `vision_grammar_studio_v2`، نمایش `تمرین گذرانده شد` در هدر `#grammar-l3-g3` کاملاً مستقل از «مطالعه شد» و مباحث `r1` تا `l3-g2`.
  - [x] بررسی بصری اسکرین‌شات‌های دسکتاپ (روشن و تیره) و موبایل `390×844`: خوانایی فارسی RTL و انگلیسی خالص LTR (بدون تداخل bidi)، سرریز افقی `0px` و `0` خطا/هشدار در کنسول مرورگر.
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `l3-g3` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۴ (`2026-12-07`):**  
> - **ممیزی زندهٔ Chromium (`1280×800` روشن و تیره + موبایل `390×844`):**  
>   - ایزوله‌بودن مبحث ثبت‌نشدهٔ `#grammar-l4-g1` (`0` پنل تمرین ساختاریافته) تأیید شد.  
>   - جریان کامل `#grammar-l3-g3` به‌صورت زنده و بدون خطا طی شد: تشخیصی ۲سؤالی آغازین، خطای عمدی `am needing` و حل `q1` (`need`)، `q2` (`belong`)، `q3` (`looked`)، تفکیک لغزش املایی `neads` ← `نکتهٔ املایی (نه خطای گرامری)` ← حل `q4` (`needs`) همراه با ثبت استدلال/اطمینان (`مطمئن`)، حل `q5` (`knew`)، فعال‌سازی **کارت بازآموزی ۳شاخه‌ای و هر ۴ ردیف جدول جفت‌های حالتی/کنشی** پس از ۲ خطای پیاپی `is tasting` در `q6`، حل ۲ تمرین تقویتی (`ref-1`: `smell` و `ref-2`: `is smelling`)، بازگشت و حل `q6` (`tastes`)، `q7` (`is tasting`) و مرتب‌سازی `q8` (`I am having dinner now.`) همراه با ثبت استدلال/اطمینان.  
>   - **چرخهٔ ۶مرحله‌ای افعال دومعنایی** با خطای عمدی `has` (ورود به گام ۵ و راهنمای متمرکز) ← تلاش مجدد و انتخاب `is having` ← تکمیل هر ۳ تمرین تثبیت (`has`، `think`، `is thinking`) تا نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` (۹ پاسخ درست در ۳ قالب) و عبور موفق `۶ / ۶` چک آفلاین تمرین بازیابی ۲جمله‌ای (`This soup tastes delicious.` و `The chef is tasting the soup right now.`) تأیید شد.  
>   - **ریلود در تم تیره و موبایل `390×844`:** ماندگاری `practiceProgressByBook["vision-one"]["l3-g3"].passed === true` در `vision_grammar_studio_v2` بدون افزوده‌شدن به `completedByBook["vision-one"]`، نمایش برچسب `تمرین گذرانده شد` بدون `مطالعه شد` در هدر `#grammar-l3-g3`، سرریز افقی `0px` در تمام نماها (`remOverflow = 0`، `compOverflow = 0`، `darkOverflow = 0`، `mobileOverflow = 0`)، خوانایی کامل فارسی RTL و انگلیسی خالص LTR و `0` خطای JS/React (`pageErrors = 0`, `consoleWarnings = 0`) از روی اسکرین‌شات‌های واقعی تأیید شد.  
> - **دروازه‌های نهایی کیفیت:** `۹۶ / ۹۶` تست واحد سبز، سقف خطوط خام `≤ ۱۹۰` برای تمام فایل‌های `l3-g3`، بیلد (`compile_applet`) و لینت (`lint_applet`) بدون خطا/هشدار و تیک ردیف `l3-g3` در سند جامع ثبت شد.
