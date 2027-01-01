# نقشهٔ راه اجرایی مبحث `[g12-1-3]` — کلمات هم‌آیندی (`Collocations`)

> **پایه / کتاب / درس:** پایه دوازدهم · `grade-12` (Vision Three — جزوهٔ جامع جمال احمدی و همکاران) · درس ۱ — **سومین مبحث پایه دوازدهم (`۳ / ۹` در سند جامع؛ `۳ / ۷` در `grammar.ts`) و سومین مبحث درس ۱ پایه دوازدهم (`۳ / ۴`)**  
> **شناسهٔ مبحث:** `g12-1-3` (کلید سراسری رجیستری: `grade-12:g12-1-3` — **بیست‌وسومین مبحث ثبت‌شده در کل سیستم**)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۰ (`2026-12-10`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۶، ردیف `g12-1-3`، خط ۱۷۶)*  
> - [`../grade-12__g12-1-1_to_g12-3-2.md`](../grade-12__g12-1-1_to_g12-3-2.md) *(خطوط ۲۹۳ تا ۴۰۴)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** تکمیل ۱۰۰٪ پایه دهم (`۱۱ / ۱۱` در `vision-one`)، تکمیل ۱۰۰٪ پایه یازدهم (`۹ / ۹` در `grade-11`)، تکمیل دو مبحث نخست پایه دوازدهم (`grade-12:g12-1-1` و `grade-12:g12-1-2` — جمعاً `۲۲` مبحث ثبت‌شده)، زیردیسپچر آمادهٔ پایه دوازدهم (`retrieval-grade-12.ts`)، بشکهٔ آمادهٔ پایه دوازدهم (`topics/grade-12-topics.ts`)، گارد استور پایه دوازدهم (`grade-12-studio-guard.test.ts`)، نرمال‌ساز متن (`normalizer.ts`) و بازطراحی کامل UX/پداگوژی استودیو گرامر (`۶ / ۶` فاز تکمیل‌شده)  
> **وضعیت اجرا:** تکمیل شد ✅ (`۴ / ۴` قدم تکمیل‌شده — سومین مبحث پایه دوازدهم `۳ / ۹`، درس ۱ `۳ / ۴`، بیست‌وسومین مبحث کل سیستم)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور + ماژول واژگان‌نامه و تحلیلگر خالص هم‌آیندی‌ها (`collocations.ts`):**
   - هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
   - یک ماژول واژگان‌نامه و تحلیلگر خالصِ آفلاین (`src/lib/grammar-practice/collocations.ts` با سقف `≤ ۱۵۵` خط) به‌عنوان منبع حقیقت واحد ساخته می‌شود شامل:
     - **پوشش ۱۰۰٪ هر ۸۳ ردیف جدول منبع (`src/data/grade-12/grammar.ts` خطوط ۷۹۵–۸۳۳ [۳۹ ردیف ص ۱۶] و خطوط ۸۴۱–۸۸۴ [۴۴ ردیف ص ۱۷] = دقیقاً `۸۳` ردیف یکتا)** در ۴ دستهٔ ساختاری افراز‌شده (بدون تکرار و بدون ازقلم‌افتادگی):
       - `VERB_NOUN_COLLOCATIONS_32` (`۳۲` ردیف: `make` [۶]، `do` [۱ ردیف سه‌تایی]، `take` [۳]، `pay` [۲] و سایر افعال اختصاصی [۲۰]).
       - `ADJ_NOUN_COLLOCATIONS_17` (`۱۷` ردیف شامل `strong wind`، `heavy rain / snow`، `fast food`، `quick meal`، `sore throat / eyes`، `balanced diet`، `running nose`، `flat tire`، ...).
       - `NOUN_NOUN_COLLOCATIONS_15` (`۱۵` ردیف شامل `blood pressure`، `heart attack`، `baggage reclaim`، `travel agency`، `brain function`، `health advice`، ...).
       - `PREP_FIXED_COLLOCATIONS_19` (`۱۹` ردیف شامل `by heart`، `by accident`، `by means of`، `be rich in sth`، `forgive sb for sth`، `hard of hearing`، `put in order`، `all over / around the world`، `go abroad`، ...).
       - `ALL_SOURCE_COLLOCATIONS_83` (تجمیع دقیق ۴ دسته با تضمین `length === 83`).
     - **جفت‌های دوصورتی و صرف‌های مجاز افعال:**
       - `TEXTBOOK_STANDARD_DUAL_PAIRS_4` (۴ مورد پذیرش هم‌زمان چاپ جزوه و انگلیسی استاندارد): `catch a flu ↔ catch the flu`، `take turn ↔ take turns`، `running nose ↔ runny nose`، `spare no pain ↔ spare no pains / spare no effort(s)`.
       - `TABLE_NATIVE_DUAL_PAIRS_4` (۴ جفت مترادف رسمی درون جدول منبع): `produce / make a movie`، `tell / narrate a story`، `geographical position / location`، `all over / around the world`.
       - پشتیبانی صرفی افعال کلیدی (`make/makes/made/making`، `do/does/did/doing`، `take/takes/took/taken`، `pay/pays/paid/paying`، `board/boards/boarded`، `bake/bakes/baked`، `burst/bursts/bursting`، `catch/catches/caught`، `hold/holds/held`، `spare/spares/spared`، `find/finds/found`، `meet/meets/met`، `put/puts`، `forgive/forgave`).
     - **توابع خالص تشخیص ۴ خطای سند بالادستی و اعتبارسنجی ۳ محور بازیابی:**
       - `detectMakeDoSwap(text)`: تشخیص `do + (a) mistake / noise / suggestion / dialogue / voyage` یا `make + homework / exercise / experiment`.
       - `detectIntensifierSwap(text)`: تشخیص `strong + rain / snow`، `heavy + wind`، `quick + food` و `fast + meal`.
       - `detectLiteralPersianVerb(text)`: تشخیص فعل‌های ترجمه‌تحت‌اللفظی از فارسی (`get photos / temperature`، `give attention / toll`، `ride a plane`، `cook a cake`، `cry into tears`، `do toll / a game`).
       - `detectWrongCollocationPrep(text)`: تشخیص حرف اضافهٔ غلط در ساختارهای ثابت (`rich of/from`، `emphasis in/at/about`، `with/from heart`، `forgive ... about/from`، `access of/in`، `pay attention in/on`، `in accident`).
       - `detectValidCollocationSentence(text, axis)`: اعتبارسنجی آفلاین جملهٔ کامل انگلیسی دارای هم‌آیندی معتبر منبع (با پذیرش شکل صرف‌شده و صورت‌های دوگانهٔ مجاز) در هر ۳ محور بازیابی (`g12-1-3-verb-noun`، `g12-1-3-adj-noun`، `g12-1-3-prep-idiom`).

2. **دست‌نخوردگی کامل منابع پایه دوازدهم + حفاظت از اشکال‌های ویرایشی/زبانی منبع + پوشش ۲ تست رسمی درس ۱:**
   - فایل‌های `src/data/grade-12/grammar.ts` (خطوط ۷۷۸–۸۸۸)، `src/data/grade-12/questions-lesson-1.ts` و `src/data/grade-12/questions-comprehensive.ts` به هیچ وجه تغییر داده نمی‌شوند.
   - **حفاظت آموزشی صریح در برابر موارد ممیزی‌شدهٔ منبع (بدون دست‌کاری فایل‌های داده):**
     1. **۴ مورد دوصورتیِ چاپی جزوه در برابر انگلیسی استاندارد (الزام صریح خط ۴۰۱ سند بالادستی):** در تمام تمرین‌های جای‌خالی و بازیابی آفلاین، **هر دو صورتِ چاپیِ جزوه و صورتِ استاندارد انگلیسی** صحیح پذیرفته می‌شوند تا دانش‌آموز هرگز جریمه نشود:
        - `catch a flu` (خط ۸۱۶) ↔ `catch the flu`
        - `take turn` (خط ۸۵۱) ↔ `take turns`
        - `running nose` (خط ۸۷۵) ↔ `runny nose`
        - `spare no pain` (خط ۸۴۶) ↔ `spare no pains` (+ پیوند با `spare no efforts` در تست رسمی خط ۲۳)
     2. **اصلاح بیان فارسی در متون جدید تمرینی (بدون تغییر متن جدول منبع):** در جدول چاپی منبع، خط ۸۲۳ عبارت `"شور و صدا کردن"` (غلط تایپی برای «سر و صدا کردن»)، خط ۸۵۴ عبارت محاوره‌ای `"گوش کِری بودن"` و خط ۸۱۷ برای `grow old` ترجمهٔ `"بزرگ شدن"` (به‌جای «پیر شدن / مسن شدن») چاپ شده است. در متون آموزشی، راهنماها و تمرین‌های `g12-1-3` هرگز غلط تایپی `"شور و صدا کردن"` یا تعبیر `"گوش کِری بودن"` تکرار نمی‌شود و تست واحد عدم تکرار آن‌ها را قفل می‌کند.
     3. **تکرار سهوی `balanced diet` در متن سند بالادستی:** در نثر خط ۳۲۴ سند بالادستی `balanced diet` دو بار ذکر شده، اما در جدول واقعی منبع (`src/data/grade-12/grammar.ts` خط ۸۴۷) دقیقاً یک‌بار آمده و مجموع دقیق منبع `۸۳` ردیف یکتا است؛ ماژول `collocations.ts` دقیقاً `۸۳` ردیف یکتا بدون تکرار را تضمین می‌کند.
     4. **جداسازی شفاف `origin: "textbook"` در برابر `origin: "supplementary"` (الزام خط ۴۰۲ سند بالادستی):** از آنجا که `grammar.ts` تنها شامل ۲ جدول ۸۳ردیفی (بدون مثال جمله‌ای) است، تنها جفت‌های رسمی جدول و ۲ تست عینی درس ۱ برچسب `origin: "textbook"` می‌گیرند و تمام مثال‌های جمله‌ای بافت‌دارِ جدید با برچسب شفاف `origin: "supplementary"` علامت‌گذاری می‌شوند.
     5. **قیود واژگانی Pure TS (گارد `v1-r1.test.ts` خط ۱۵۸):** در تمام فایل‌های غیرتست زیر `src/lib/grammar-practice/` از آوردن واژه‌های انگلیسی خام `window`، `document` و `localStorage` درون رشته‌های مثال یا راهنما خودداری می‌شود.
   - **پوشش هدفمند بانک تست واقعی منبع (`src/data/grade-12/questions-lesson-1.ts` — ممیزی عینی خطوط):**
     1. `QUESTIONS_LESSON_1` خط ۲۵ (`category: "vocabulary"`, `lesson: 1` — تطابق دقیق با ردیف خط ۸۱۰ جدول منبع `burst into tears`):
        `Jane suddenly ________ tears thinking about leaving this place and all of her friends for 3 years.` ← `burst into` (گزینه‌های دقیق منبع: `["look for", "care for", "take care of", "burst into"]`).
     2. `QUESTIONS_LESSON_1` خط ۲۳ (`category: "vocabulary"`, `lesson: 1` — پیوند مستقیم با ردیف خط ۸۴۶ جدول منبع `spare no pain`):
        `We will ________ no efforts to find out who did this.` ← `spare` (گزینه‌های دقیق منبع: `["forgive", "spare", "confirm", "dedicate"]`).
   - **قواعد پذیرش انعطاف‌پذیر پاسخ‌ها (`Equivalence & Tense-Separation Rules`):**
     - **تفکیک خطای زمان فعل از خطای انتخاب هم‌آیند (الزام خط ۳۸۸ سند بالادستی):** در تمرین تشریحی `Yesterday, Reza ___ a serious mistake while doing the lab experiment.` اگر دانش‌آموز شکل پایهٔ `make` را بنویسد، سامانه به جای برچسب خطای `make/do` پیام هدفمندِ «هم‌آیندی `make a mistake` کاملاً درست است؛ فقط به‌دلیل قید زمان گذشتهٔ `Yesterday` باید شکل گذشتهٔ `made` را بنویسی» نمایش می‌دهد، در حالی که `did / do` خطای قطعی `g12-1-3-make-do-swap` است.
     - **پذیرش دوگانهٔ ۴ جفت رسمی جدول منبع و ۴ جفت چاپی/استاندارد:** در تمرین‌های جای‌خالی متناظر، هر دو گزینهٔ معتبر (`running` / `runny`، `take turn` / `take turns`، `a flu` / `the flu`، `produce` / `make`، `all over` / `around`) صحیح پذیرفته می‌شوند.
     - **تفکیک خطای املایی (`spelling-mistake`) از خطای هم‌آیندی:** لغزش تایپی ساده (مانند `runing` به‌جای `running` یا `mad` به‌جای `made`) به `spelling-mistake` هدایت می‌شود، نه به کد خطای مفهومی.

3. **بهره‌برداری بدون تغییر از زیرساخت UI بازطراحی‌شده (Zero UI Churn) + خلوص ۱۰۰٪ LTR بدون سرریز:**
   - هیچ تغییری در `src/components/book/grammar/*`، `src/lib/grammar-practice/normalizer.ts` یا `src/lib/grammar-practice/evaluator.ts` انجام نمی‌شود؛ هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه روی `SpecialCaseCycle` و کارت بازآموزی ۳شاخه‌ای + جدول ۴سطری روی `RemediationCard` به‌طور خودکار رندر می‌شوند.
   - تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn` و `rightFormulaEn` در `g12-1-3-rules.ts` منحصراً انگلیسی/ASCII و دارای جداسازهای قابل شکستن (فاصله / `|` / کاما) خواهند بود تا سرریز افقی تمام کادرهای LTR در دسکتاپ و موبایل دقیقاً `0px` باشد.

4. **پوشش کامل هر ۴ کد خطای سند بالادستی با نردبان ۳پله‌ای:**
   - `g12-1-3-make-do-swap` (`ERR_G12_COL_MAKE_DO_SWAP`): جابه‌جا کردن `make` و `do` به‌سبب ترجمهٔ یکسان «انجام دادن/کردن» در فارسی (`do a mistake / noise / suggestion / dialogue / voyage` یا `make homework / exercise / experiment`).
   - `g12-1-3-intensifier-swap` (`ERR_G12_COL_INTENSIFIER_SWAP`): خلط `heavy` و `strong` یا `fast` و `quick` (`strong rain / snow`، `heavy wind`، `quick food`، `fast meal`).
   - `g12-1-3-literal-persian-verb` (`ERR_G12_COL_LITERAL_PERSIAN_VERB`): استفاده از فعلِ ترجمه‌تحت‌اللفظی از فارسی (`get photos / temperature`، `give attention / toll`، `ride a plane`، `cook a cake`، `cry into tears`).
   - `g12-1-3-wrong-preposition` (`ERR_G12_COL_WRONG_PREPOSITION`): خطا در حرف اضافهٔ ثابتِ هم‌آیندی (`rich of`، `emphasis in/at`، `with heart`، `forgive ... about`، `access of`، `pay attention in/on`، `in accident`).

5. **مقیاس‌پذیری بدون اصطکاک روی زیرساخت آمادهٔ پایه دوازدهم (`≤ ۱۹۰` خط خام — صفر تغییر در هستهٔ مشترک):**
   - فایل‌های مشترک **`module-types.ts` (`93 ≤ 110`)**، **`retrieval-dispatch.ts` (`42 ≤ 45`)**، **`retrieval-checker.ts` (`159 ≤ 175`)**، **`registry.ts` (`42 ≤ 50`)** و **`src/lib/grammar-studio-upgrade.test.ts` (`185`)** **کاملاً دست‌نخورده** باقی می‌مانند.
   - تنها ۳ فایل مشترکِ کتاب‌محور پایه دوازدهم ویرایش ۱ تا ۲ خطی می‌گیرند:
     - `retrieval-target-types.ts`: افزودن ۱ خط برای ۳ حالت `g12-1-3-*` (`29 → 30 ≤ 35` خط).
     - `retrieval-grade-12.ts`: افزودن ایمپورت و ۱ ردیف `["g12-1-3-", checkCollocationsRetrievalSentence]` (`21 → 23 ≤ 35` خط).
     - `topics/grade-12-topics.ts`: افزودن ایمپورت و `G12_1_3_TOPIC` (`8 → 9 ≤ 15` خط).
   - تفکیک ۱۰ تمرین اصلی به ۲ فایل زیر سقف (`g12-1-3-items-core.ts` برای `q1..q5 ≤ 145` خط و `g12-1-3-items-advanced.ts` برای `q6..q10 ≤ 145` خط) + `g12-1-3-extra-items.ts` (`≤ 130` خط) + ۲ فایل مورد ویژه (`≤ 145` خط) تا معیار دقیق سند بالادستی (**`minCorrect: 8` از `۱۰` = ۸۰٪ دقت + ۳ قالب + هر ۲ چرخهٔ مورد ویژه**) با حاشیهٔ امن کامل زیر سقف `190` خط پیاده‌سازی شود.

6. **گسترش پایه دوازدهم (`۳ / ۹`؛ درس ۱: `۳ / ۴`) و انتقال ایزولاسیون مبحث ثبت‌نشده به `grade-12:g12-1-4`:**
   - با ثبت `grade-12:g12-1-3` (بیست‌وسومین مبحث ثبت‌شده: `۱۱` پایه دهم + `۹` پایه یازدهم + `۳` پایه دوازدهم)، آزمون ایزولاسیون مبحث ثبت‌نشده در **۲۴ فایل تست پیشین** (`v1-r1.test.ts..v1-l4-g3.test.ts` [۱۱ فایل] + `g11-1-1.test.ts..g11-3-3.test.ts` [۹ فایل] + `g12-1-1.test.ts` [۱] + `g12-1-2.test.ts` [۱] + `grade-11-studio-guard.test.ts` [۱] + `grade-12-studio-guard.test.ts` [۱]) از `("grade-12", "g12-1-3")` به چهارمین و آخرین مبحث درس ۱ پایه دوازدهم یعنی **`("grade-12", "g12-1-4")`** (`Coordinating & Correlative Conjunctions`) منتقل می‌گردد.
   - فایل `grade-12-studio-guard.test.ts` (`≤ 165` خط) به‌روزرسانی می‌شود تا استقلال هم‌زمان `practiceProgressByBook["grade-12"]["g12-1-1"]`، `["g12-1-2"]` و `["g12-1-3"]` از `vision-one`، `grade-11` و `completedByBook["grade-12"]` و نیز سقف خطوط تمام فایل‌های جدید `g12-1-3` را قفل کند.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types.ts                                  (قدم ۱ — ویرایش ۱خطی: افزودن ۳ حالت g12-1-3-*؛ 30 ≤ 35 خط؛ module-types.ts دست‌نخورده روی 93 خط)
    ├── collocations.ts                                            (قدم ۱ — ایجاد: واژگان‌نامهٔ خالص هر ۸۳ هم‌آیندی منبع در ۴ دسته + ۴ جفت دوصورتی چاپی/استاندارد + ۴ جفت مترادف جدول + صرف افعال + تشخیص ۴ خطا و اعتبارسنجی ۳ محور بازیابی؛ ≤ 155 خط)
    ├── retrieval-collocations.ts                                  (قدم ۱ — ایجاد: بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی g12-1-3 با ۹ چک ساختاری؛ ≤ 160 خط)
    ├── retrieval-grade-12.ts                                      (قدم ۱ — ویرایش ۲خطی: افزودن ["g12-1-3-", checkCollocationsRetrievalSentence]؛ 23 ≤ 35 خط؛ retrieval-dispatch.ts و retrieval-checker.ts دست‌نخورده)
    ├── topics/
    │   ├── grade-12-topics.ts                                     (قدم ۲ — ویرایش ۱خطی: افزودن G12_1_3_TOPIC به GRADE_12_TOPICS؛ 9 ≤ 15 خط؛ registry.ts دست‌نخورده روی 42 خط)
    │   ├── g12-1-3-special-case-intensifier-idiom.ts              (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه ۱ — تقابل heavy/strong و fast/quick، اصطلاحات spare no pain / hard of hearing / burst into tears و ۴ جفت دوگانهٔ رسمی جدول؛ ≤ 145 خط)
    │   ├── g12-1-3-special-case-travel-health-variants.ts         (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه ۲ — خوشهٔ ۵تایی سفر، خوشهٔ سلامت و ۴ مورد دوصورتیِ چاپی جزوه در برابر انگلیسی استاندارد؛ ≤ 145 خط)
    │   ├── g12-1-3-rules.ts                                       (قدم ۲ — ایجاد: ۴ کد خطای g12-1-3 با نردبان ۳پله‌ای، نقشهٔ ۳شاخه‌ای و جدول تقابلی ۴سطری خالص LTR قابل‌شکست؛ ≤ 165 خط)
    │   ├── g12-1-3-items-core.ts                                  (قدم ۲ — ایجاد: ۵ تمرین اصلی q1..q5 شامل make/do، heavy/strong، جفت‌سازی/جای‌خالی افعال اختصاصی و ۲ تست رسمی درس ۱ [L25 burst into tears و L23 spare no efforts]؛ ≤ 145 خط)
    │   ├── g12-1-3-items-advanced.ts                              (قدم ۲ — ایجاد: ۵ تمرین اصلی q6..q10 شامل حرف اضافهٔ ثابت با ۲ تلهٔ هم‌کد برای بازآموزی، تفکیک زمان گذشتهٔ made از make، دوصورتی running/runny nose، تشخیص خطا و مرتب‌سازی+استدلال؛ ≤ 145 خط)
    │   ├── g12-1-3-extra-items.ts                                 (قدم ۲ — ایجاد: ۲ تمرین تقویتی [make/do + دوصورتی take turn/turns] + ۲ تمرین انتقالی [کلوزتست سلامت + دوگانهٔ رسمی جدول all over/around the world]؛ ≤ 130 خط)
    │   └── g12-1-3.ts                                             (قدم ۲ — ایجاد: متادیتا، تشخیصی ۳سؤالی، نمونهٔ ۴ دسته از منبع + ۴ مثال تکمیلی سند بالادستی، راهنمای ابهام، بازیابی ۳بخشی، معیار ۸ از ۱۰؛ ≤ 175 خط)
    └── __tests__/
        ├── collocations-retrieval.test.ts                         (قدم ۱ — ایجاد: تست دقیق ۸۳ هم‌آیندی منبع بدون تکرار، ۴ جفت دوصورتی، ۴ جفت مترادف جدول، تشخیص ۴ خطا، ۳ محور بازیابی g12-1-3، سازگاری با g12-1-1 و g12-1-2 و سقف خطوط؛ ≤ 165 خط)
        ├── g12-1-3.test.ts                                        (قدم ۲ — ایجاد: تست رجیستری ۲۳ مبحث، پوشش L25 و L23، پذیرش دوگانهٔ ۴ مورد چاپی/استاندارد و مترادف‌های جدول، تفکیک زمان فعل از هم‌آیندی، حفاظت عبارات فارسی منبع، ۴ کد خطا، ۲ چرخهٔ ۶مرحله‌ای، LTR خالص و سقف خطوط؛ ≤ 185 خط)
        ├── v1-r1.test.ts .. g12-1-2.test.ts (۲۲ فایل)             (قدم ۲ — ویرایش کمینه: انتقال آزمون مبحث ثبت‌نشده از grade-12:g12-1-3 به grade-12:g12-1-4)
        ├── grade-11-studio-guard.test.ts                          (قدم ۳ — ویرایش کمینه در خط ۱۶: انتقال مبحث ثبت‌نشده از grade-12:g12-1-3 به grade-12:g12-1-4؛ ≤ 165 خط)
        └── grade-12-studio-guard.test.ts                          (قدم ۳ — ویرایش: پوشش استقلال هم‌زمان g12-1-1 و g12-1-2 و g12-1-3، ایزولاسیون g12-1-4 و افزودن تمام فایل‌های g12-1-3 به دروازهٔ سقف خطوط؛ ≤ 165 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | واژگان‌نامهٔ خالص `collocations.ts`، بررسی‌کنندهٔ بازیابی ۳بخشی `retrieval-collocations.ts` و اتصال ۲خطی در `retrieval-grade-12.ts` | Domain / Pure Logic | `retrieval-target-types.ts` (`30 ≤ 35`)، `collocations.ts` (`126 ≤ 155`)، `retrieval-collocations.ts` (`136 ≤ 160`)، `retrieval-grade-12.ts` (`23 ≤ 35`) + تست واحد (`153 ≤ 165`)؛ بدون تغییر در `module-types.ts`، `retrieval-dispatch.ts` و `retrieval-checker.ts` | زیرساخت `g12-1-2` | تکمیل شد ✅ |
| **قدم ۲** | بستهٔ محتوای `grade-12:g12-1-3` (۸۳ هم‌آیندی در ۴ دسته، ۴ کد خطا + تفکیک زمان فعل، ۲ چرخهٔ ۶مرحله‌ای، ۱۰ تمرین اصلی + ۴ تقویتی/انتقالی، ۲ تست رسمی درس ۱، پذیرش دوگانهٔ ۴ مورد چاپی/استاندارد، جدول ۴سطری LTR) و ثبت در `grade-12-topics.ts` | Content / Registry | ۷ فایل `g12-1-3*.ts` (`126, 123, 125, 98, 110, 85, 121`)، `grade-12-topics.ts` (`9 ≤ 15`)، `g12-1-3.test.ts` (`175 ≤ 185`) + انتقال ۲۲ تست قبلی به `grade-12:g12-1-4`؛ `registry.ts` دست‌نخورده روی `42` خط | قدم ۱ | تکمیل شد ✅ |
| **قدم ۳** | توسعهٔ گارد استقلال استور پایه دوازدهم (`grade-12-studio-guard.test.ts`) برای پوشش هم‌زمان `g12-1-1` + `g12-1-2` + `g12-1-3` و انتقال خط ۱۶ گارد پایه یازدهم به `g12-1-4` (بدون تغییر UI) | Integration / Guard | `grade-12-studio-guard.test.ts` (`139 ≤ 165`) + ویرایش خط ۱۶ `grade-11-studio-guard.test.ts` (`137 ≤ 165`؛ قفل `grammar-studio-upgrade.test.ts === 185`) | قدم ۱ و ۲ | تکمیل شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (نمای گرامر + تب گرامر درس ۱ پایه دوازدهم، روشن/تیره/موبایل) و به‌روزرسانی سند جامع | QA / Verification | ممیزی زنده روی `#grammar-g12-1-3`، تأیید ایزولاسیون `#grammar-g12-1-4`، RTL/LTR خالص با سرریز `0px`، Typecheck/Lint/Tests (`255 / 255`) و تیک زدن ردیف `g12-1-3` در سند جامع | قدم ۳ | تکمیل شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** واژگان‌نامهٔ ۸۳ هم‌آیندی، بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی و اتصال به زیردیسپچر پایه دوازدهم (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای `grade-12:g12-1-3` و ثبت در بشکهٔ پایه دوازدهم (`Content & Registry`)
- [x] **قدم ۳:** گارد استقلال استور پایه دوازدهم و دروازهٔ سقف خطوط (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: واژگان‌نامهٔ ۸۳ هم‌آیندی، بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی و اتصال به زیردیسپچر پایه دوازدهم (`Domain Extensions`)

**هدف:** ساخت منبع حقیقت واحد و خالص آفلاین (`collocations.ts`) برای هر `۸۳` هم‌آیندی رسمی منبع (`src/data/grade-12/grammar.ts` خطوط ۷۹۵–۸۸۴) در ۴ دستهٔ افرازشده، ۴ جفت دوصورتیِ چاپی/استاندارد، ۴ جفت مترادف رسمی جدول، پشتیبانی از صرف افعال کلیدی و توابع تشخیص هر ۴ الگوی خطای سند بالادستی؛ پیاده‌سازی بررسی‌کنندهٔ بازیابی ۳بخشی `retrieval-collocations.ts`؛ و اتصال کمینه در `retrieval-target-types.ts` (`30 ≤ 35`) و `retrieval-grade-12.ts` (`23 ≤ 35`) بدون کوچک‌ترین تغییر در `module-types.ts`، `retrieval-dispatch.ts` یا `retrieval-checker.ts`.

**فایل‌های ایجاد و ویرایش (هر فایل با سقف `≤ ۱۹۰` خط):**
- [ ] **ویرایش ۱خطی:** `src/lib/grammar-practice/retrieval-target-types.ts` *(سقف سخت ≤ ۳۵ خط؛ هدف: `30` خط؛ `module-types.ts` دست‌نخورده روی `93` خط)*
  - افزودن یک سطر با ۳ حالت جدید به `RetrievalTargetTense`:
    - `"g12-1-3-verb-noun"` (جملهٔ کامل انگلیسی با یکی از هم‌آیندی‌های «فعل + اسم» منبع مانند `make a mistake/noise/suggestion`، `do homework/exercise/experiment`، `take photos/temperature/turn(s)`، `pay attention to/toll`، `board a plane`، `bake a cake`، `burst into tears`، `spare no pain(s)/effort(s)`، `find a solution`، `meet the needs` — با پشتیبانی از شکل‌های صرف‌شده)
    - `"g12-1-3-adj-noun"` (جملهٔ کامل انگلیسی با یکی از هم‌آیندی‌های «صفت + اسم» یا «اسم + اسم» منبع مانند `heavy rain/snow`، `strong wind`، `fast food`، `quick meal`، `balanced diet`، `sore throat/eyes`، `running/runny nose`، `flat tire`، `blood pressure`، `heart attack`، `baggage reclaim`، `travel agency`)
    - `"g12-1-3-prep-idiom"` (جملهٔ کامل انگلیسی با یکی از هم‌آیندی‌های «حرف‌اضافه‌ای / ثابت» منبع مانند `by heart`، `by accident`، `by means of`، `be rich in`، `pay attention to`، `have access to`، `put emphasis on`، `forgive ... for`، `hard of hearing`، `be regarded as`، `put in order`، `all over / around the world`)
- [ ] **ایجاد:** `src/lib/grammar-practice/collocations.ts` *(سقف ≤ ۱۵۵ خط؛ Pure TS بدون React/DOM و بدون واژه‌های خام `window/document/localStorage`)*
  - صادرات `VERB_NOUN_COLLOCATIONS_32` (`۳۲`)، `ADJ_NOUN_COLLOCATIONS_17` (`۱۷`)، `NOUN_NOUN_COLLOCATIONS_15` (`۱۵`)، `PREP_FIXED_COLLOCATIONS_19` (`۱۹`)، `ALL_SOURCE_COLLOCATIONS_83` (`۸۳` یکتا)، `TEXTBOOK_STANDARD_DUAL_PAIRS_4`، `TABLE_NATIVE_DUAL_PAIRS_4` و توابع خالص:
    - `detectMakeDoSwap(text)`
    - `detectIntensifierSwap(text)`
    - `detectLiteralPersianVerb(text)`
    - `detectWrongCollocationPrep(text)`
    - `detectValidCollocationSentence(text, axis)`
- [ ] **ایجاد:** `src/lib/grammar-practice/retrieval-collocations.ts` *(سقف ≤ ۱۶۰ خط؛ Pure TS بدون React/DOM)*
  - پیاده‌سازی `checkCollocationsRetrievalSentence(sentence, lower, field, disclaimerFa)` با ۳ محور و ۹ چک ساختاری آفلاین:
    1. **`g12-1-3-verb-noun`:** (۱) حضور هم‌آیندی معتبر «فعل + اسم» از جدول منبع (شامل صرف‌های گذشته/مضارع/استمراری و ۴ صورت دوگانهٔ مجاز مثل `take turns` و `catch the flu`)؛ (۲) نبود خلط `make/do` و نبود فعل ترجمه‌تحت‌اللفظی فارسی (`get photos`، `give attention`، `ride a plane`، `cook a cake`)؛ (۳) جملهٔ کامل انگلیسی (دست‌کم ۴ واژه).
    2. **`g12-1-3-adj-noun`:** (۱) حضور هم‌آیندی معتبر «صفت + اسم» یا «اسم + اسم» از جدول منبع (شامل پذیرش `runny nose` کنار `running nose` و `geographical location/position`)؛ (۲) نبود خلط `heavy/strong` (`strong rain/snow`، `heavy wind`) و `fast/quick` (`quick food`، `fast meal`)؛ (۳) جملهٔ کامل انگلیسی (دست‌کم ۴ واژه).
    3. **`g12-1-3-prep-idiom`:** (۱) حضور هم‌آیندی معتبر «حرف‌اضافه‌ای / ثابت» از جدول منبع (شامل `all over/around the world` و `spare no pain/pains/efforts`)؛ (۲) نبود حرف اضافهٔ نادرست (`rich of`، `emphasis in/at`، `with heart`، `forgive ... about`، `access of`، `in accident`)؛ (۳) جملهٔ کامل انگلیسی (دست‌کم ۵ واژه).
- [ ] **ویرایش ۲خطی:** `src/lib/grammar-practice/retrieval-grade-12.ts` *(سقف سخت ≤ ۳۵ خط؛ هدف: `23` خط؛ `retrieval-dispatch.ts` دست‌نخورده روی `42` خط و `retrieval-checker.ts` روی `159` خط)*
  - ایمپورت `checkCollocationsRetrievalSentence` و افزودن `["g12-1-3-", checkCollocationsRetrievalSentence]` به جدول `GRADE_12_CHECKERS`.
- [ ] **ایجاد:** `src/lib/grammar-practice/__tests__/collocations-retrieval.test.ts` *(سقف ≤ ۱۶۵ خط)*
  - آزمون تطابق دقیق تعداد و یکتایی هر `۸۳` هم‌آیندی منبع (`32 + 17 + 15 + 19 === 83`، `new Set(...).size === 83`)؛ آزمون ۴ جفت دوصورتی چاپی/استاندارد و ۴ جفت مترادف جدول؛ آزمون تشخیص دقیق هر ۴ الگوی خطا (`do a mistake`, `make homework`, `strong rain`, `heavy wind`, `quick food`, `get photos`, `give attention`, `ride a plane`, `cook a cake`, `rich of`, `with heart`, `emphasis in`, `forgive ... about`) در برابر جملات صحیح صرف‌شده (`She made a mistake`, `We took photos`, `He caught the flu`, `They take turns`, `He has a runny nose`, `We drive carefully in heavy rain and strong wind`, `Our country is rich in natural resources`, `He learned the poem by heart`)؛ آزمون هر ۳ محور بازیابی `g12-1-3`؛ حفظ سازگاری با `g12-1-1` و `g12-1-2` و پایه ۱۰/۱۱؛ و کنترل سقف خطوط و نبود ایمپورت React/DOM.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین + `collocations-retrieval.test.ts` ۱۰۰٪ سبز (`0 fail`) هستند.
- [x] `tsc --noEmit` و `eslint` روی فایل‌های جدید و ویرایش‌شده با `0` خطا و `0` هشدار عبور کردند.
- [x] `retrieval-target-types.ts` (`30 ≤ 35`)، `retrieval-grade-12.ts` (`23 ≤ 35`)، `collocations.ts` (`126 ≤ 155`) و `retrieval-collocations.ts` (`136 ≤ 160`) زیر سقف بوده و `module-types.ts` (`93`)، `retrieval-dispatch.ts` (`42`) و `retrieval-checker.ts` (`159`) دست‌نخورده ماندند.

> **نتیجهٔ ممیزی قدم ۱ (`2026-12-11` — Domain Extensions برای `grade-12:g12-1-3`):**
> - **کنترل خطوط و خلوص Pure TS:** `retrieval-target-types.ts` (`30 ≤ 35`)، `collocations.ts` (`126 ≤ 155`)، `retrieval-collocations.ts` (`136 ≤ 160`)، `retrieval-grade-12.ts` (`23 ≤ 35`) و `collocations-retrieval.test.ts` (`153 ≤ 165`) همگی فاقد ایمپورت React/DOM و زیر سقف مجاز؛ فایل‌های مشترک `module-types.ts` (`93`)، `retrieval-dispatch.ts` (`42`) و `retrieval-checker.ts` (`159`) دست‌نخورده ماندند.
> - **پوشش منطقی آفلاین:** افراز دقیق و بدون تکرار هر `۸۳` هم‌آیندی منبع (`32 + 17 + 15 + 19 = 83`)، ۴ جفت دوصورتی چاپی/استاندارد، ۴ جفت مترادف رسمی جدول، پشتیبانی از صرف افعال و صفات میانی (`made a big mistake`)، تشخیص هر ۴ الگوی خطا و بررسی ۳ محور بازیابی (`9/9` چک سبز) در `collocations-retrieval.test.ts` (`5/5`) و `eslint` (`0` خطا) تأیید شدند.

---

### قدم ۲: بستهٔ محتوای `grade-12:g12-1-3` و ثبت در بشکهٔ پایه دوازدهم (`Content & Registry`)

**هدف:** تدوین کامل بستهٔ آموزشی-تمرینی مبحث `[g12-1-3]` در ۷ فایل ماژولار (`≤ ۱۸۵` خط) با پوشش ساختاریافتهٔ هر ۴ دسته از `۸۳` هم‌آیندی منبع (`src/data/grade-12/grammar.ts` خطوط ۷۷۸–۸۸۸)، هر ۲ تست رسمی درس ۱ (`QUESTIONS_LESSON_1` خطوط ۲۳ و ۲۵)، پذیرش دوگانهٔ ۴ مورد چاپی/استاندارد و ۴ جفت مترادف جدول منبع، تفکیک خطای زمان فعل از خطای هم‌آیندی، حفاظت از خطاهای تایپی/عبارتی فارسی منبع، هر ۴ کد خطا، ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، کارت بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR، ثبت ۱خطی در `topics/grade-12-topics.ts` (`9 ≤ 15` خط؛ بدون تغییر در `registry.ts`) و انتقال آزمون ایزولاسیون ۲۲ فایل تست پیشین به `grade-12:g12-1-4`.

**فایل‌های ایجاد و ویرایش (هر فایل با سقف `≤ ۱۹۰` خط):**
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-3-special-case-intensifier-idiom.ts` *(سقف ≤ ۱۴۵ خط)*
  - چرخهٔ ۶مرحله‌ای مورد ویژه ۱ (`g12-1-3-sc-intensifier-idiom` — تقابل‌های فریبنده، هم‌آیندی‌های اصطلاحی و ۴ جفت دوگانهٔ رسمی جدول منبع):
    - گام ۱–۳: قاعدهٔ پایه (یکتا بودن جفت‌واژه‌ها در برابر ترجمهٔ تحت‌اللفظی) ↔ موارد ویژه: (الف) تقابل صفت‌های تشدیدکننده (`heavy rain/snow` در برابر `strong wind`؛ `fast food` در برابر `quick meal`)؛ (ب) هم‌آیندی‌های اصطلاحی با معنای غیرتحت‌اللفظی (`spare no pain / pains` = از هیچ تلاشی دریغ نکردن [نه درد]، `hard of hearing` = کم‌شنوا، `burst into tears` = ناگهان به گریه افتادن)؛ (ج) ۴ جفت دوگانهٔ مجاز در خود جدول منبع (`produce/make a movie`، `tell/narrate a story`، `geographical position/location`، `all over/around the world`).
    - گام ۴ (تشخیص — `mcq` دقیقاً مطابق خط ۳۷۰ سند بالادستی): `(a) He spared no ___ to help his family. / (b) Because of the ___, we drove slowly.` ← `pain / heavy rain` (مقابل `pain / strong rain` ← `g12-1-3-intensifier-swap` و `money / heavy rain` ← `g12-1-3-literal-persian-verb`).
    - گام ۵ (راهنمای متمرکز): عبارت ثابت کتاب برای «دریغ نکردن» `spare no pain` (در انگلیسی معیار همچنین `spare no pains / efforts`) است و برای باران/برف شدید همواره `heavy` به کار می‌رود، نه `strong`.
    - گام ۶ (۳ تثبیت در بافت تازه):
      1. `g12-1-3-sc1-c1` (`mcq`): `We prepared a ___ meal at home instead of buying ___ food, because a ___ wind was blowing outside.` ← `quick / fast / strong` (تثبیت هر دو تقابل `quick/fast` و `strong wind`).
      2. `g12-1-3-sc1-c2` (`fill-blank`): `My grandfather is ___ of hearing, so please speak slowly and clearly.` ← `hard` (تثبیت اصطلاح `hard of hearing` بدون تکرار تعبیر محاوره‌ای چاپی منبع).
      3. `g12-1-3-sc1-c3` (`fill-blank`): `The young director hopes to ___ a movie about Iran's geographical location.` ← پذیرش هم‌زمان هر دو معادل رسمی جدول منبع `["produce", "make"]` (تلهٔ `do` ← `g12-1-3-make-do-swap`).
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-3-special-case-travel-health-variants.ts` *(سقف ≤ ۱۴۵ خط)*
  - چرخهٔ ۶مرحله‌ای مورد ویژه ۲ (`g12-1-3-sc-travel-health-variants` — خوشهٔ ۵تایی سفر مطابق خط ۳۷۲ سند بالادستی + خوشهٔ سلامت + ۴ مورد دوصورتی چاپی جزوه در برابر انگلیسی استاندارد):
    - گام ۱–۳: یادگیری خوشه‌ای برای بازیابی بلندمدت: (الف) خوشهٔ سفر (`pack for a trip`, `travel agency`, `board a plane`, `baggage reclaim`, `go abroad`)؛ (ب) خوشهٔ سلامت (`take temperature`, `catch a/the flu`, `sore throat`, `running/runny nose`, `blood pressure`, `heart attack`, `balanced diet`)؛ (ج) ۴ مورد دوصورتی که هر دو صورتِ چاپی جزوه و انگلیسی استاندارد پذیرفته می‌شوند (`catch a/the flu`, `take turn/turns`, `running/runny nose`, `spare no pain/pains`).
    - گام ۴ (تشخیص — `mcq` مطابق خط ۳۷۲ سند بالادستی): تکمیل یک روایت کوتاه سفر هوایی: `First we visited a travel ___ and packed for our ___; then we ___ the plane and picked up our bags at ___.` ← `agency / trip / boarded / baggage reclaim` (تلهٔ `rode` ← `g12-1-3-literal-persian-verb`).
    - گام ۵ (راهنمای متمرکز): برای سوار هواپیما شدن همیشه فعل اختصاصی `board a plane` (نه `ride`)، برای تحویل چمدان `baggage reclaim` و برای سفر به خارج `go abroad` به کار می‌رود.
    - گام ۶ (۳ تثبیت در بافت تازه):
      1. `g12-1-3-sc2-c1` (`fill-blank` — تکمیل ۵مین هم‌آیندی خوشهٔ سفر خط ۳۷۲): `Next year, my cousin plans to ___ abroad to study medicine.` ← `go` (تلهٔ `ride` / `do` ← `g12-1-3-literal-persian-verb`).
      2. `g12-1-3-sc2-c2` (`fill-blank` — دوصورتیِ خط ۸۱۶): `Wear a warm jacket in winter, or you might catch ___.` ← پذیرش هر دو صورت `["a flu", "the flu"]`.
      3. `g12-1-3-sc2-c3` (`mcq` — خوشهٔ سلامت): `The nurse ___ my temperature because I had a ___ throat and didn't ___ well.` ← `took / sore / feel` (تلهٔ `got / pain / feel` ← `g12-1-3-literal-persian-verb`).
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-3-rules.ts` *(سقف ≤ ۱۶۵ خط؛ ۱۰۰٪ خالص LTR در فیلدهای `*En`)*
  - تعریف هر ۴ کد خطای سند بالادستی با نردبان ۳پله‌ای:
    1. `g12-1-3-make-do-swap`
    2. `g12-1-3-intensifier-swap`
    3. `g12-1-3-literal-persian-verb`
    4. `g12-1-3-wrong-preposition`
  - تعریف `G12_1_3_REMEDIATION` (`triggerAfterConsecutive: 2` — تمام فیلدهای `*En` خالص LTR با جداساز قابل شکستن):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری — مطابق ۳ نشانهٔ طلایی سند بالادستی):**
      1. `۱. تفکیک make و do در فعل + اسم`: `make: mistake, noise, suggestion, voyage | do: homework, exercise, experiment` — مثال: `Do your homework and do not make a mistake.`
      2. `۲. تقابل صفت‌های شدت/سرعت و افعال اختصاصی`: `heavy rain/snow | strong wind | fast food vs quick meal | take/pay/board/bake` — مثال: `We boarded the plane despite the heavy rain and strong wind.`
      3. `۳. حفظ حرف اضافهٔ ثابت هم‌آیندی`: `be rich in | put emphasis on | pay attention to | by heart | forgive sb for` — مثال: `Our country is rich in resources and we pay attention to rules.`
    - **`comparisonRows` (۴ سطر مقایسه‌ای خالص LTR):**
      1. تقابل `make` و `do`: `make a mistake / noise / suggestion | do homework / exercise` ↔ `NOT: do a mistake / noise | make homework`
      2. تقابل `heavy / strong` و `fast / quick`: `heavy rain / snow | strong wind | fast food | quick meal` ↔ `NOT: strong rain | heavy wind | quick food | fast meal`
      3. افعال اختصاصی در برابر ترجمهٔ فارسی: `take photos / temperature | pay attention | board a plane | bake a cake` ↔ `NOT: get photos | give attention | ride a plane | cook a cake`
      4. حرف اضافهٔ ثابت در هم‌آیندی‌ها: `be rich in | put emphasis on | by heart | forgive sb for | access to` ↔ `NOT: rich of | emphasis in | with heart | forgive about`
    - **`reinforcementItemIds`:** `["g12-1-3-ref-1", "g12-1-3-ref-2"]`.
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-3-items-core.ts` *(سقف ≤ ۱۴۵ خط — ۵ تمرین اصلی `q1..q5`)*
  - `g12-1-3-q1` (`easy` · `mcq` · `supplementary` بر پایهٔ جدول منبع — نشانهٔ طلایی ۱ `make/do`): `Don't worry if you ________ a mistake; just ________ attention to the rule.` ← `make / pay` (`do / pay` ← `g12-1-3-make-do-swap`، `make / give` ← `g12-1-3-literal-persian-verb`، `do / give` ← `g12-1-3-make-do-swap`).
  - `g12-1-3-q2` (`easy` · `mcq` · `supplementary` بر پایهٔ جدول منبع — نشانهٔ طلایی ۲ `heavy/strong`): `Because of the ________ rain and ________ wind, we stayed indoors.` ← `heavy / strong` (`strong / heavy` ← `g12-1-3-intensifier-swap`، `strong / strong` ← `g12-1-3-intensifier-swap`، `fast / heavy` ← `g12-1-3-intensifier-swap`).
  - `g12-1-3-q3` (`easy` · `fill-blank` · `supplementary` بر پایهٔ جدول منبع — افعال اختصاصی `take / pay / bake / board`): `Tourists love to ___ photos of historic bridges in Isfahan.` ← `take` (کشف `get` / `give` ← `g12-1-3-literal-persian-verb`، `do` / `make` ← `g12-1-3-make-do-swap` و لغزش املایی `tak` ← `spelling-mistake`).
  - `g12-1-3-q4` (`medium` · `mcq` · `textbook` — **`QUESTIONS_LESSON_1` خط ۲۵ عیناً**، تطابق دقیق با ردیف خط ۸۱۰ جدول منبع): `Jane suddenly ________ tears thinking about leaving this place and all of her friends for 3 years.` با گزینه‌های دقیق منبع `["look for", "care for", "take care of", "burst into"]` ← `burst into`.
  - `g12-1-3-q5` (`medium` · `mcq` · `textbook` — **`QUESTIONS_LESSON_1` خط ۲۳ عیناً**، پیوند مستقیم با ردیف خط ۸۴۶ جدول منبع `spare no pain`): `We will ________ no efforts to find out who did this.` با گزینه‌های دقیق منبع `["forgive", "spare", "confirm", "dedicate"]` ← `spare`.
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-3-items-advanced.ts` *(سقف ≤ ۱۴۵ خط — ۵ تمرین اصلی `q6..q10`)*
  - `g12-1-3-q6` (`medium` · `mcq` · `supplementary` بر پایهٔ جدول منبع — نشانهٔ طلایی ۳ حرف اضافهٔ ثابت؛ **دارای ۲ گزینهٔ تله با کد خطای یکسان `g12-1-3-wrong-preposition`** برای تضمین شلیک بازآموزی): `Our country is rich ________ natural resources, and schools put emphasis ________ teamwork.` ← `in / on` (`of / in` ← `g12-1-3-wrong-preposition`، `of / on` ← `g12-1-3-wrong-preposition`، `from / at` ← `g12-1-3-wrong-preposition`).
  - `g12-1-3-q7` (`medium` · `fill-blank` · `supplementary` بر پایهٔ جدول منبع — **تفکیک خطای زمان فعل از خطای هم‌آیندی مطابق خط ۳۸۸ سند بالادستی**): `Yesterday, Reza ___ a serious mistake during the chemistry experiment.` ← `made` (`did` / `do` ← `g12-1-3-make-do-swap`؛ `took` ← `g12-1-3-literal-persian-verb`؛ پاسخ `make` با پیام اختصاصی «هم‌آیندی `make a mistake` درست است، فقط به‌دلیل `Yesterday` باید شکل گذشتهٔ `made` را بنویسی»؛ لغزش تایپی `mad` ← `spelling-mistake`).
  - `g12-1-3-q8` (`hard` · `fill-blank` · `supplementary` بر پایهٔ جدول منبع — **پذیرش هم‌زمان چاپ جزوه و انگلیسی استاندارد خط ۸۷۵**): `When you catch a cold, you often have a sore throat and a ___ nose.` ← پذیرش هر دو صورت `["running", "runny"]` (کشف `strong` / `heavy` / `fast` ← `g12-1-3-intensifier-swap` و لغزش تایپی `runing` ← `spelling-mistake`).
  - `g12-1-3-q9` (`hard` · `mcq` · `supplementary` بر پایهٔ جدول منبع — قالب `error-spotting` / ویرایش خطای هم‌آیندی مطابق خط ۳۸۳ سند بالادستی): `کدام جمله از نظر «کلمات هم‌آیندی» کاملاً درست و طبیعی است؟` ← `We boarded the plane on time and later had a quick meal.` (مقابل `We rode the plane on time and cooked a cake.` ← `g12-1-3-literal-persian-verb`، `We drove in strong rain and ate quick food.` ← `g12-1-3-intensifier-swap` و `She learned the poem with heart and has access of the library.` ← `g12-1-3-wrong-preposition`).
  - `g12-1-3-q10` (`hard` · `word-order` · `supplementary` بر پایهٔ جدول منبع + **پرسش استدلال و اطمینان دقیق سند بالادستی خط ۳۹۲**): مرتب‌سازی `He learned the whole poem by heart and found a solution quickly.` با بانک واژه `["He learned", "the whole poem", "by heart", "and found", "a solution quickly."]` + پرسش استدلال: «چگونه جفتِ درست هم‌آیندی را انتخاب کردی؟ (حفظِ هم‌آیندیِ جدول کتاب / حذف ترجمهٔ کلمه‌به‌کلمه از فارسی / تشخیص حرف اضافهٔ ثابت / حدسی) و میزان اطمینانت چقدر است؟».
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-3-extra-items.ts` *(سقف ≤ ۱۳۰ خط — ۲ تقویتی + ۲ انتقالی)*
  - ۲ تمرین تقویتی (مطابق چرخهٔ بازآموزی سند بالادستی):
    - `g12-1-3-ref-1` (`medium` · `mcq` · `supplementary` — تقابل فوری `do` در برابر `make`): `Before you ___ your homework, please don't ___ a noise in the library.` ← `do / make` (`make / do` ← `g12-1-3-make-do-swap`، `do / do` ← `g12-1-3-make-do-swap`، `take / make` ← `g12-1-3-literal-persian-verb`).
    - `g12-1-3-ref-2` (`medium` · `fill-blank` · `supplementary` — **پذیرش هم‌زمان چاپ جزوه خط ۸۵۱ و انگلیسی استاندارد**): `The students decided to ___ so everyone could use the lab computer fairly.` ← پذیرش هر دو صورت `["take turn", "take turns"]` (تلهٔ `make turn` / `do turn` ← `g12-1-3-make-do-swap` و `get turn` ← `g12-1-3-literal-persian-verb`).
  - ۲ تمرین انتقالی (مطابق خطوط ۳۸۳–۳۸۵ سند بالادستی):
    - `g12-1-3-tr-1` (`hard` · `mcq` · `supplementary` — کلوزتست موضوعی سلامت): `To prevent a heart ___ and high blood ___, doctors give health ___ to follow a ___ diet.` ← `attack / pressure / advice / balanced`.
    - `g12-1-3-tr-2` (`hard` · `fill-blank` · `supplementary` — **پذیرش هر دو هم‌آیند جایگزین جدول منبع خط ۸۶۳**): `People ___ the world enjoy telling stories and learning new languages.` ← پذیرش هر دو صورت رسمی جدول منبع `["all over", "around"]` (تلهٔ `in` / `at` ← `g12-1-3-wrong-preposition`).
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-3.ts` *(سقف ≤ ۱۷۵ خط)*
  - `bookId: "grade-12"`, `lessonId: "g12-1-3"`, `lessonNumber: 1`.
  - **پیش‌نیازها:** `l1-g2`, `g11-2-2` (ترکیب صفت + اسم و ساختارهای ثابت حرف‌اضافه‌ای).
  - **بررسی تشخیصی ۳سؤالی آغازین دقیق سند بالادستی (خطوط ۳۰۹–۳۱۱):**
    1. `کدام ترکیب در انگلیسی طبیعی و درست است؟` (`do a mistake` / `make a mistake`) ← `make a mistake`
    2. `برای «باران شدید» و «باد شدید» کدام ترکیب‌ها درست‌اند؟` (`heavy rain / strong wind` / `strong rain / heavy wind`) ← `heavy rain / strong wind`
    3. `You should ___ attention to the teacher.` (`pay` / `do` / `give`) ← `pay`
  - **مثال‌های منبع (`origin: "textbook"` — نمایندهٔ هر ۴ دسته از جدول ۸۳ردیفی + اشاره به ۲ تست رسمی درس ۱) در برابر ۴ مثال جمله‌ای بافت‌دار تکمیلی دقیق سند بالادستی (خطوط ۳۳۷–۳۴۰ با `origin: "supplementary"`):**
    - `Don't worry if you make a mistake; just pay attention to the rule.`
    - `Because of the heavy rain and strong wind, we couldn't board the plane on time.`
    - `Our country is rich in natural resources, and we should meet the needs of future generations.`
    - `He learned the whole poem by heart and found a solution quickly.`
  - **راهنمای ایمن مسیر ابهام (`ambiguousFallbackFa`):** توضیح شفافِ (۱) پذیرش هم‌زمان ۴ جفت مترادف رسمی جدول (`produce/make a movie`، `tell/narrate a story`، `geographical position/location`، `all over/around the world`)؛ (۲) پذیرش هم‌زمان ۴ مورد چاپی جزوه و انگلیسی استاندارد (`catch a/the flu`، `take turn/turns`، `running/runny nose`، `spare no pain/pains`)؛ (۳) تفکیک خطای زمان فعل (`make` در برابر `made`) از خطای انتخاب هم‌آیند.
  - **پیکربندی تمرین بازیابی بعدی (`retrievalPrompt` — ۳بخشی):**
    1. `g12-1-3-ret-verb-noun` (`g12-1-3-verb-noun`): ۱. جمله‌ای با یکی از هم‌آیندی‌های «فعل + اسم» کتاب بنویس (مثل `make a mistake`, `do homework`, `take photos`, `pay attention to`, `board a plane`, `burst into tears`).
    2. `g12-1-3-ret-adj-noun` (`g12-1-3-adj-noun`): ۲. جمله‌ای با یکی از هم‌آیندی‌های «صفت + اسم» یا «اسم + اسم» کتاب بنویس (مثل `heavy rain`, `strong wind`, `fast food`, `quick meal`, `balanced diet`, `blood pressure`, `baggage reclaim`).
    3. `g12-1-3-ret-prep-idiom` (`g12-1-3-prep-idiom`): ۳. جمله‌ای با یکی از هم‌آیندی‌های «حرف‌اضافه‌ای / ثابت» کتاب بنویس (مثل `by heart`, `by accident`, `be rich in`, `put emphasis on`, `have access to`, `forgive ... for`, `hard of hearing`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 8, minDistinctFormats: 3, requireSpecialCase: true }` (دقیقاً مطابق معیار ۸۰٪ سند بالادستی: `۸` از `۱۰` سؤال اصلی در ۳ قالب + گذراندن هر ۲ چرخهٔ مورد ویژه، با تأکید آموزشی که موفقیت در یک جلسه معادل تثبیت دائمی هر ۸۳ هم‌آیندی نیست و مرور فاصله‌دار روزهای ۱، ۴، ۱۲ و ۲۸ و کاربرد در `g12-2-3` ضروری است).
- [ ] **ویرایش ۱خطی بشکهٔ پایه دوازدهم (`registry.ts` دست‌نخورده روی `42` خط):**
  - ویرایش `src/lib/grammar-practice/topics/grade-12-topics.ts` *(سقف ≤ ۱۵ خط؛ از `8` به `9` خط)* برای افزودن `G12_1_3_TOPIC` به `GRADE_12_TOPICS`.
- [ ] **ویرایش کمینهٔ ۲۲ فایل تست پیشین (`v1-r1.test.ts` .. `g12-1-2.test.ts`):**
  - انتقال آزمون مبحث ثبت‌نشده از `("grade-12", "g12-1-3")` به **`("grade-12", "g12-1-4")`** (`Coordinating & Correlative Conjunctions`).
- [ ] **ایجاد:** `src/lib/grammar-practice/__tests__/g12-1-3.test.ts` *(سقف ≤ ۱۸۵ خط)*
  - آزمون رجیستری `23` مبحث (`11` پایه دهم + `9` پایه یازدهم + `g12-1-1`، `g12-1-2` و `g12-1-3`) و ایزوله‌بودن `grade-12:g12-1-4`؛ تطابق عینی با ۲ تست رسمی درس ۱ (`L25` و `L23`)؛ حفاظت صریح از تکرار نشدن `"شور و صدا کردن"` و `"گوش کِری بودن"` در متون `g12-1-3`؛ شلیک دقیق هر ۴ کد خطا؛ پذیرش هم‌زمان ۴ جفت چاپی/استاندارد (`running/runny`، `take turn/turns`، `a flu/the flu`، `spare no pain/pains`) و جفت‌های مترادف جدول (`produce/make`، `all over/around`)؛ تفکیک زمان فعل (`make` در برابر `made` در `q7`) و تفکیک `spelling-mistake`؛ عبور کامل از جلسه (`q1..q10` با `minCorrect: 8`، بازآموزی ۳شاخه‌ای/۴سطری خالص LTR، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه و بازیابی ۳بخشی) و کنترل سقف خطوط تمام فایل‌های جدید.

**معیار پذیرش قدم ۲:**
- [x] تمام فایل‌های تست واحد (`0 fail`)، `tsc --noEmit` و `eslint` با `0` خطا و `0` هشدار عبور کردند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نیست (`grade-12-topics.ts = 9 ≤ 15`، `registry.ts = 42` دست‌نخورده) و `src/data/grade-12/*` و `src/components/book/grammar/*` کاملاً دست‌نخورده ماندند.

> **نتیجهٔ ممیزی قدم ۲ (`2026-12-11` — Content & Registry برای `grade-12:g12-1-3`):**
> - **کنترل خطوط و خلوص LTR/Pure TS:** `g12-1-3-special-case-intensifier-idiom.ts` (`126 ≤ 145`)، `g12-1-3-special-case-travel-health-variants.ts` (`123 ≤ 145`)، `g12-1-3-rules.ts` (`125 ≤ 165`)، `g12-1-3-items-core.ts` (`98 ≤ 145`)، `g12-1-3-items-advanced.ts` (`110 ≤ 145`)، `g12-1-3-extra-items.ts` (`85 ≤ 130`)، `g12-1-3.ts` (`121 ≤ 175`)، `grade-12-topics.ts` (`9 ≤ 15`) و `g12-1-3.test.ts` (`175 ≤ 185`)؛ `registry.ts` (`42`) بدون تغییر ماند و تمام کادرهای `generalEn/specialEn` و `comparisonRows` ۱۰۰٪ خالص LTR بررسی و اصلاح شدند.
> - **انطباق با منبع و حفاظت موارد ویژه:** رجیستری `23` مبحث (`11` پایه دهم + `9` پایه یازدهم + `g12-1-1`، `g12-1-2` و `g12-1-3`) و انتقال ایزولاسیون ۲۲ تست قبلی به `grade-12:g12-1-4`، تطابق عینی با هر ۲ تست رسمی درس ۱ (`L25: burst into tears` و `L23: spare no efforts`)، حفاظت در برابر `"شور و صدا کردن"` و `"گوش کِری بودن"`، تفکیک خطای زمان فعل (`g12-1-3-verb-tense-form` روی `make` در `q7`) از خطای هم‌آیندی و املایی، پذیرش دوصورتی‌های چاپی/استاندارد (`running/runny`، `take turn/turns`، `a flu/the flu`) و مترادف‌های رسمی جدول (`produce/make`، `all over/around`) و عبور کامل از هر ۲ چرخهٔ ۶مرحله‌ای در `g12-1-3.test.ts` پاس شدند.

---

### قدم ۳: گارد استقلال استور پایه دوازدهم و دروازهٔ سقف خطوط (`Integration Guard`)

**هدف:** بدون دست‌زدن به `src/components/book/grammar/*` و بدون تغییر `src/lib/grammar-studio-upgrade.test.ts` (ثابت روی `185` خط)، انتقال مبحث ثبت‌نشده در خط ۱۶ `grade-11-studio-guard.test.ts` به `grade-12:g12-1-4` و توسعهٔ `grade-12-studio-guard.test.ts` برای تضمین استقلال هم‌زمان `practiceProgressByBook["grade-12"]["g12-1-1"]`، `["g12-1-2"]` و `["g12-1-3"]` از `vision-one`، `grade-11` و `completedByBook["grade-12"]` و افزودن تمام فایل‌های جدید `g12-1-3` به دروازهٔ خودکار سقف خطوط و خلوص Pure TS.

**فایل‌های ویرایشی (هر فایل با سقف `≤ ۱۹۰` خط):**
- [ ] **ویرایش کمینه:** `src/lib/grammar-practice/__tests__/grade-11-studio-guard.test.ts` *(سقف ≤ ۱۶۵ خط؛ باقی‌مانده روی `137` خط)*
  - تغییر آزمون ثبت‌نشدن در خط ۱۶ از `hasGrammarPracticeTopic("grade-12", "g12-1-3")` به `hasGrammarPracticeTopic("grade-12", "g12-1-4")`.
- [ ] **ویرایش:** `src/lib/grammar-practice/__tests__/grade-12-studio-guard.test.ts` *(سقف ≤ ۱۶۵ خط)*
  - آزمون هم‌زمان `hasGrammarPracticeTopic("grade-12", "g12-1-1") === true`، `hasGrammarPracticeTopic("grade-12", "g12-1-2") === true`، `hasGrammarPracticeTopic("grade-12", "g12-1-3") === true` و `hasGrammarPracticeTopic("grade-12", "g12-1-4") === false`.
  - آزمون `normalizeGrammarStudioState`، `upsertPracticeRecord`، `removePracticeRecord` و `toggleBookLessonCompleted` برای تضمین اینکه ذخیره، حذف یا تکمیل مطالعهٔ `grade-12:g12-1-3` هیچ تداخلی با `grade-12:g12-1-1`، `grade-12:g12-1-2`، `grade-11:g11-3-3`، `vision-one:l4-g3` و `completedByBook["grade-12"]` ندارد.
  - افزودن تمام فایل‌های جدید `g12-1-3` (`collocations.ts ≤ 155`، `retrieval-collocations.ts ≤ 160`، هر ۷ فایل `topics/g12-1-3*.ts`، `collocations-retrieval.test.ts ≤ 165` و `g12-1-3.test.ts ≤ 185`) به جدول دروازهٔ سقف خطوط و خلوص Pure TS + حفظ قفل `grammar-studio-upgrade.test.ts === 185`.

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد (`255 / 255`، `0 fail`)، `tsc --noEmit` و `eslint` با `0` خطا و `0` هشدار عبور کردند.
- [x] هیچ کامپوننت UI تغییر نکرده و `grammar-studio-upgrade.test.ts` دقیقاً روی `185` خط ثابت مانده است.

> **نتیجهٔ ممیزی قدم ۳ (`2026-12-11` — Integration Guard برای `grade-12:g12-1-3`):**
> - **استقلال استور و دروازهٔ خطوط (`grade-12-studio-guard.test.ts = 139 ≤ 165`، `grade-11-studio-guard.test.ts = 137 ≤ 165`):** استقلال کامل هم‌زمان `practiceProgressByBook["grade-12"]["g12-1-1"]`، `["g12-1-2"]` و `["g12-1-3"]` کنار `vision-one:l4-g3`، `grade-11:g11-3-3` و `completedByBook["grade-12"]`، ثبت‌نشدن `grade-12:g12-1-4`، قفل `grammar-studio-upgrade.test.ts === 185` و خلوص Pure TS تمامی ۴۱ فایل تحت گارد با `0` خطا پاس شدند.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری سومین مبحث پایه دوازدهم (`grade-12:g12-1-3` — **`۳ / ۹` در سند جامع، `۳ / ۴` درس ۱**) در مرورگر واقعی Chromium (دسکتاپ `1280×800` تم روشن و تیره + موبایل `390×844`) در هر دو نمای «گرامر» (`/?book=grade-12&view=grammar`) و تب «گرامر» درس ۱ پایه دوازدهم (`/?book=grade-12&view=chapter&lesson=1`)، اطمینان از کارکرد دقیق هر ۴ کد خطا، تفکیک زمان فعل در `q7`، پذیرش دوصورتی‌های چاپی/استاندارد (`runny` در `q8`، `take turns` در `ref-2`، `the flu` در `sc2-c2`)، بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR با سرریز `0px`، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، بازیابی ۳بخشی آفلاین، ماندگاری پس از ریلود کنار `g12-1-1` و `g12-1-2`، ایزوله‌بودن `#grammar-g12-1-4`، تأیید Typecheck/Lint/Tests و تیک زدن ردیف `g12-1-3` در سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`255 / 255` قبول، `0 fail`).
  - [x] تأیید سقف `≤ ۱۹۰` خط خام روی تمام فایل‌های ایجاد/ویرایش‌شده و دست‌نخوردگی `src/data/grade-12/*` و `src/components/book/grammar/*`.
  - [x] اجرای `tsc --noEmit` و `eslint` با `0` خطا و `0` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-12&view=grammar` ← باز کردن `#grammar-g12-1-3` و تأیید فعال بودن پنل تمرین تطبیقی (`g123StageBar: 1`) در کنار `#grammar-g12-1-1` و `#grammar-g12-1-2` و ایزوله‌بودن کامل `#grammar-g12-1-4` (`g124StageBar: 0`).
  - [x] بررسی تب «گرامر» درس ۱ پایه دوازدهم (`/?book=grade-12&view=chapter&lesson=1`) و تأیید راست‌چینی کامل RTL و سرریز افقی `0px`.
  - [x] عبور کامل از جریان `#grammar-g12-1-3` (تشخیصی ۳سؤالی → `q1..q5` شامل تشخیص لغزش املایی `tak` روی `q3` و هر ۲ تست رسمی درس ۱ `L25` و `L23` → ۲ خطای پیاپی هم‌کد روی `q6` ← بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR با `pageOverflow: 0` و `maxLtrOverflow: 0` در تمام `14` کادر LTR → `ref-1` و `ref-2` با پذیرش `take turns` → `q6..q10` شامل پیام تفکیک زمان روی `make` و پاسخ `made` در `q7`، پذیرش `runny` در `q8` و مرتب‌سازی+استدلال در `q10` → هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه شامل مسیر خطای ۴→۵→۴ و پذیرش `produce` و `the flu` → بنر پایان + بازیابی ۳بخشی آفلاین → ماندگاری پس از ریلود با نشان `تسلط در تمرین` و `تمرین: ۱ / ۷` کنار `مطالعه: ۰ / ۷` در تم روشن و تیره).
  - [x] بازبینی بصری اسکرین‌شات‌های دسکتاپ (روشن/تیره، نمای گرامر + تب گرامر درس ۱) و موبایل `390×844` (`hasTitle: true`, `hasStageBar: 1`, `mobileOverflow: 0`) و پاک‌سازی پوشهٔ موقت `.tmp-g12-1-3-qa`: سرریز افقی `0px` و `0` خطای کنسول/صفحه.
- [x] **به‌روزرسانی وضعیت پوشش (`۳ / ۹` پایه دوازدهم — `۳ / ۴` درس ۱ — `۲۳` مبحث کل سیستم):**
  - [x] ردیف `g12-1-3` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) (خط ۱۷۶) تیک زده شد و وضعیت آن به `تمرین و بازخورد اضافه شد` تغییر یافت.
  - [x] گزارش کامل ممیزی زیر هر ۴ قدم همین نقشهٔ راه ثبت شد.

> **نتیجهٔ ممیزی قدم ۴ (`2026-12-11` — QA & Verification نهایی برای `grade-12:g12-1-3` — سومین مبحث پایه دوازدهم `۳ / ۹`):**
> - **ممیزی زندهٔ مرورگر Chromium (`1280×800` روشن/تیره + موبایل `390×844`):** کل جریان `#grammar-g12-1-3` از تشخیصی ۳سؤالی تا `q1..q10`، بازآموزی خالص LTR (`pageOverflow: 0`, `maxLtrOverflow: 0` در تمام `14` کادر LTR)، تفکیک زمان فعل در `q7` (`q7TenseMsg: true`)، پذیرش دوصورتی‌های `take turns`/`runny`/`the flu` و `produce`، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، بازیابی ۳بخشی آفلاین (`retrievalOk: true`)، ماندگاری پس از ریلود (`تسلط در تمرین` و `تمرین: ۱ / ۷` کنار `مطالعه: ۰ / ۷`)، ایزوله‌بودن `g12-1-4` (`g124StageBar: 0`)، تم تیرهٔ واقعی (`isDark: true`, `darkOverflow: 0`)، تب گرامر درس ۱ (`chapterOverflow: 0`) و موبایل (`mobileOverflow: 0`, `hasStageBar: 1`) با **`0` خطای کنسول/صفحه** تأیید شدند و پوشهٔ موقت `.tmp-g12-1-3-qa` پاک‌سازی شد.
> - **سند جامع و پوشش سیستم:** ردیف `g12-1-3` در `grammar-teaching-system-master-plan.md` به `[x]` و `تمرین و بازخورد اضافه شد` به‌روزرسانی شد (پایه دوازدهم: **`۳ / ۹`**، درس ۱: **`۳ / ۴`**، مجموع سیستم: **`۲۳` مبحث ثبت‌شده**).
> - **راستی‌آزمایی خودکار نهایی:** `npx tsx --test` (**`255 / 255` قبول، `0` شکست**)، `tsc --noEmit` (`0` خطا) و `eslint` (`0` خطا و `0` هشدار)؛ بدون هیچ تغییر در `src/components/book/grammar/*` یا `src/data/grade-12/*`.
