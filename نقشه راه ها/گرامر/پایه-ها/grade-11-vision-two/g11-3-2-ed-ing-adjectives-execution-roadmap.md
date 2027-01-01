# نقشهٔ راه اجرایی مبحث `[g11-3-2]` — صفات فاعیلی (`-ing`) و مفعولی (`-ed`) + افعال ربطی (`-ed` vs `-ing` Adjectives & Linking Verbs)

> **پایه / کتاب / درس:** پایه یازدهم · `grade-11` (Vision 2) · درس ۳ — **هشتمین مبحث پایه یازدهم (`۸ / ۹`) و دومین مبحث درس ۳ پایه یازدهم (`۲ / ۳`)**  
> **شناسهٔ مبحث:** `g11-3-2` (کلید سراسری رجیستری: `grade-11:g11-3-2`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۹ (`2026-12-10`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md)  
> - [`../grade-11__g11-1-1_to_g11-3-3.md`](../grade-11__g11-1-1_to_g11-3-3.md) *(خطوط ۷۴۴ تا ۸۵۸)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** تکمیل ۱۰۰٪ پایه دهم (`۱۱ / ۱۱`)، تکمیل ۱۰۰٪ درس ۱ (`۳ / ۳`: `g11-1-1..g11-1-3`)، تکمیل ۱۰۰٪ درس ۲ (`۳ / ۳`: `g11-2-1..g11-2-3`) و نخستین مبحث درس ۳ (`g11-3-1`) شامل موتور تمرین تطبیقی، فایل تفکیک‌شدهٔ `retrieval-target-types.ts`، زیردیسپچر کتاب‌محور `retrieval-grade-11.ts`، بشکهٔ رجیستری `topics/grade-11-topics.ts`، گارد اختصاصی پایه یازدهم (`grade-11-studio-guard.test.ts`) و UI یکپارچهٔ RTL در نمای «گرامر» و تب «گرامر» درس ۳ در «فهرست»  
> **وضعیت اجرا:** تکمیل شد (`۴ / ۴` قدم تکمیل شده)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور + واژگان‌نامهٔ خالص ۱۸ فعل و ۱۵ فعل ربطی منبع (`ed-ing-adjectives.ts`):**
   - هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
   - یک ماژول تحلیلگر خالصِ آفلاین (`src/lib/grammar-practice/ed-ing-adjectives.ts`) به‌عنوان منبع حقیقت واحد ساخته می‌شود شامل:
     - **جدول کامل ۱۸ فعل سازندهٔ منبع** (`src/data/grade-11/grammar.ts` خطوط ۱۰۸۹–۱۱۰۶) با سه صورت استاندارد (`base`, `ed`, `ing`) و خطاهای صرفی رایج (`worryed`, `satisfyed`, `boreing`, `amuseing`, `tireing`, `exciteing`, `confuseing`, `convinceing`, `surpriseing`, `encourageing`):
       `amuse, annoy, tire, bore, comfort, confuse, convince, depress, disappoint, embarrass, encourage, excite, frighten, interest, satisfy, shock, surprise, worry`.
     - **فهرست کامل ۱۵ فعل ربطی منبع** (`src/data/grade-11/grammar.ts` خطوط ۱۱۴۷–۱۱۵۱) در ۳ دستهٔ معنایی به همراه صورت‌های صرفی آن‌ها:
       - **تغییر حالت («شدن»):** `get (got/gets/getting)`, `become (became/becomes/becoming)`, `turn (turned/turns)`, `go (went/goes/gone)`, `grow (grew/grows/grown)`
       - **حسی و ظاهر:** `look (looked/looks)`, `sound (sounded/sounds)`, `taste (tasted/tastes)`, `appear (appeared/appears)`, `seem (seemed/seems)`, `smell (smelled/smelt/smells)`, `feel (felt/feels)`
       - **بودن و تداوم:** `to be (am/is/are/was/were/be/been)`, `remain (remained/remains)`, `stay (stayed/stays)`
     - **توابع خالص تشخیص:**
       - `findEdIngMatches(text)`: شناسایی صفات `-ed` و `-ing` معتبر از جدول ۱۸ فعل، تشخیص غلط‌های املاییِ صرفی (`worryed / boreing / exciteing`) و کشف تداخل تفضیلی غلط (`more boringer / more interestinger`).
       - `detectAdverbAfterLinkingVerb(text)`: تشخیص الگوی غلط `LinkingVerb (از ۱۵ فعل) + (very/so/really)? + Adj-ly` (مانند `seemed tiredly`, `became coldly`, `got amusedly`, `looks interestingly`, `felt excitedly`, `sounds surprisingly`, `was frighteningly`).
       - `detectNonBeLinkingWithAdjective(text)`: تشخیص کاربرد درست یکی از ۱۴ فعل ربطی غیر از `to be` همراه با صفتِ معتبر (صفات ۱۸ فعل یا صفات رایج مانند `cold, calm, happy, angry, sad, good, bad, fresh, delicious, quiet`).
       - `detectHumanWithIngAdjective(text)`: تشخیص الگوی استثنای کلیدی منبع (فاعل یا اسم انسانی مانند `brother, teacher, speaker, person, friend, man, woman, student, he, she, Ali, Sara, Dr. ...` همراه با صفت `-ing` اثرگذار).
       - `detectThingWithEdAdjective(text)`: تشخیص خطای کلاسیک صفت `-ed` برای شیء یا رویداد بی‌جان (`movie, cartoon, lesson, book, story, news, film, game, trip, problem, instructions, weather, it`).
2. **دست‌نخوردگی کامل منابع پایه یازدهم + پوشش شفاف تمام ۷ تست واقعی منبع + مدیریت مرز کاربرد عملی افعال حسی:**
   - فایل‌های `src/data/grade-11/grammar.ts` (خطوط ۱۰۷۲–۱۱۷۰)، `src/data/grade-11/questions-lesson-3.ts`، `src/data/grade-11/questions-comprehensive.ts` و `src/data/grade-11/quiz-seed.ts` مطلقاً تغییر داده نمی‌شوند.
   - **پوشش کامل بانک تست واقعی منبع (ممیزی عینی `questions-lesson-3.ts` و `questions-comprehensive.ts` — جمعاً ۵ تست گرامری مستقیم + ۲ تست واژگانی ربطی/صفت درس ۳ = ۷ تست واقعی):**
     1. `QUESTIONS_LESSON_3` خط ۵۳ (گرامر — احساس انسان با `-ed` + حرف اضافهٔ `about` + تلهٔ فعل ساده/مصدر): `Hamid has never been in Shiraz. He is very ________ about going there.` ← `excited` (`to excite`, `excite`, `excited`, `exciting`).
     2. `QUESTIONS_LESSON_3` خط ۵۵ (گرامر — احساس انسان با `-ed` در برابر قید `-ly` و فعل ساده): `My little son was very ________ when he saw a lion at the zoo.` ← `frightened` (`frighten`, `frightening`, `frightened`, `frighteningly`).
     3. `QUESTIONS_LESSON_3` خط ۵۸ (گرامر کنکوری — فعل ربطی `got` + انتخاب صفت `-ed` متناسب با بافت): `It was dark in the room and she got ________ when he shouted at her suddenly.` ← `frightened` (`surprised`, `frightening`, `surprising`, `frightened`).
     4. `QUESTIONS_LESSON_3` خط ۶۶ (گرامر کنکوری — غیرانسان `It is not ...` با `-ing` در برابر قید `surprisingly`): `Ali works very hard. It is not ________ that he has a lot of money.` ← `surprising` (`surprise`, `surprised`, `surprising`, `surprisingly`).
     5. `QUESTIONS_COMPREHENSIVE` خط ۴۰ (گرامر آزمون جامع — احساس انسان با `-ed` در برابر `-ing`/فعل/اسم): `I'm so ________ that we're going to Yazd.` ← `excited` (`exciting`, `excite`, `excited`, `excitement`).
     6. `QUESTIONS_LESSON_3` خط ۴۰ (هم‌پوشانی کنکوری درس ۳ — فعل ربطی `seemed` + صفت `satisfied with` از جدول ۱۸ فعل): `After finishing my exam, my teacher seemed ________ with my progress.` ← `satisfied`.
     7. `QUESTIONS_LESSON_3` خط ۴۷ (هم‌پوشانی کنکوری درس ۳ — فعل ربطی `got` + صفت `frightened`): `I was walking slowly in the dark street when he suddenly shouted at me and I got ________.` ← `frightened`.
   - **تفکیک شفاف مثال‌های منبع (`origin: "textbook"`) در برابر مثال‌های تکمیلی (`origin: "supplementary"`):**
     - **۱۰ مثال عینی منبع** از خطوط ۱۱۱۳ تا ۱۱۶۱ `src/data/grade-11/grammar.ts`:
       1. `The children are excited because the cartoon is exciting.` (خط ۱۱۱۳)
       2. `The students were amused because the lesson was amusing.` (خط ۱۱۱۴)
       3. `Our grandma told us an interesting story.` (خط ۱۱۱۵)
       4. `The computer had confusing instructions that all of us became confused.` (خط ۱۱۱۶)
       5. `They are very interested in physics because they think physics is interesting.` (خط ۱۱۲۸)
       6. `My brother is an interesting person. All his jokes are really funny.` (خط ۱۱۲۹ — **استثنای کلیدی انسان با `-ing`**)
       7. `Bahram is a teacher. (Bahram = a teacher)` (خط ۱۱۳۵ — نقش علامت مساویِ فعل ربطی)
       8. `My mother seemed tired after cleaning the rooms. (Not: My mother seemed tiredly. ✗)` (خط ۱۱۴۰)
       9. `We got amused by the film because it was really amusing. (Not: We got amusedly... / amusingly. ✗)` (خطوط ۱۱۵۸–۱۱۵۹)
       10. `The weather became very cold last week. (Not: The weather became very coldly last week. ✗)` (خطوط ۱۱۶۰–۱۱۶۱)
     - **۴ مثال تکمیلی** دقیق سند بالادستی (`The news was shocking, and everyone looked shocked.`، `He is a boring speaker; all the students got bored.`، `She felt embarrassed when she forgot his name.`، `The math problem was confusing, so Ali became confused.`) با برچسب صریح `origin: "supplementary"`.
   - **مدیریت صریح نکتهٔ مرزی افعال حسی/ارادی (جلوگیری از تعمیم نادرست بدون تضاد با کتاب):**
     - تمام تمرین‌های آزمون‌محورِ افعال ربطی در `g11-3-2` منحصراً در **نقش ربطی** (توصیف حالت فاعل) طراحی می‌شوند تا با چارچوب صفحهٔ ۹۶ منبع ۱۰۰٪ همسو باشند؛ و در متن راهنمای مورد ویژه ۲ و یادداشت مسیر مبهم، نکتهٔ مرزی «کاربرد عملی/ارادی افعالی مثل `look` یا `taste` با قید (`He looked carefully at the map`)» صرفاً به‌عنوان **توضیح تکمیلی جلوگیری از تعمیم نادرست** ذکر می‌شود.
   - **الزام سرنخ بافتی روشن در تمرین‌های فاعل انسانی:**
     - هیچ تمرینی با فاعل انسانی بدون سرنخ بافتیِ قطعی (مثل `All his jokes are really funny`، `so nobody likes listening to him` یا حرف اضافهٔ `interested in / excited about / satisfied with`) ساخته نمی‌شود تا دوپهلویی معنایی حذف گردد.
3. **بهره‌برداری بدون تغییر از زیرساخت UI موجود (Zero UI Churn) + خلوص ۱۰۰٪ LTR:**
   - هیچ تغییری در `src/components/book/grammar/*` یا `src/lib/grammar-practice/normalizer.ts` انجام نمی‌شود.
   - تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn` و `rightFormulaEn` در `g11-3-2-rules.ts` منحصراً انگلیسی/ASCII (بدون هیچ کاراکتر فارسی درون بلوک‌های `dir="ltr"`) خواهند بود.
4. **پوشش کامل هر ۴ کد خطای سند بالادستی + تفکیک خطای املایی صرفی:**
   - `g11-3-2-human-always-ed` (`ERR_G11_EDING_HUMAN_ALWAYS_ED`): تصور غلط «برای انسان همیشه `-ed` می‌آید» (`an interested person` به‌جای `an interesting person` برای شخص جذاب؛ `a bored speaker` به‌جای `a boring speaker`).
   - `g11-3-2-thing-with-ed` (`ERR_G11_EDING_THING_WITH_ED`): استفاده از صفت `-ed` برای شیء یا رویداد بی‌جان (`The movie was bored` / `It is not surprised` / `confused instructions`).
   - `g11-3-2-adverb-after-linking` (`ERR_G11_EDING_ADVERB_AFTER_LINKING`): آوردن قید `-ly` بعد از ۱۵ فعل ربطی منبع (`seemed tiredly`, `became coldly`, `got amusedly`, `frighteningly`, `surprisingly`).
   - `g11-3-2-confused-with-verb-tense` (`ERR_G11_EDING_CONFUSED_WITH_VERB_TENSE`): اشتباه گرفتن صفت `-ed/-ing` با فعل ساده/مصدر/اسم (`excite`, `to excite`, `frighten`, `surprise`, `excitement`)، حذف فعل ربطی (`The story exciting`) یا تداخل تفضیلی (`more boringer`).
   - **تفکیک خطای املایی صرفی (`spelling-mistake`):** لغزش‌های املایی مانند `worryed` (فراموشی `y → ied`)، `boreing` / `tireing` / `amuseing` / `exciteing` (فراموشی حذف `e` پایانی) یا لغزش یک‌حرفی (`frightned`, `intersting`) در `evaluator.ts` / `normalizer.ts` به‌عنوان **نکتهٔ املایی** از خطای گرامری تفکیک می‌شوند و در تمرین‌های جای‌خالی تست می‌گردند.
5. **کنترل سخت سقف خطوط فایل‌های پایه (`≤ ۱۹۰` خط خام) و حفظ ظرفیت نهایی برای `g11-3-3`:**
   - **`retrieval-target-types.ts` (ویرایش کمینه: افزودن ۳ حالت `g11-3-2-*` → `28 ≤ 35` خط):** `module-types.ts` کاملاً **دست‌نخورده روی `93 ≤ 110` خط** می‌ماند!
   - **`retrieval-grade-11.ts` (ویرایش کمینه: افزودن پیشوند `"g11-3-2-"` → `31 ≤ 35` خط):** همچنان ۴ خط ظرفیت برای آخرین مبحث پایه یازدهم (`g11-3-3` در `33 ≤ 35`) محفوظ است.
   - **`topics/grade-11-topics.ts` (ویرایش کمینه: افزودن `G11_3_2_TOPIC` → `14 ≤ 15` خط):** همچنان ۱ خط دقیق برای `g11-3-3` (`15 ≤ 15`) بدون نیاز به تغییر `registry.ts` (`40 ≤ 50`) محفوظ است.
   - **`module-types.ts` (`93 ≤ 110`)، `retrieval-dispatch.ts` (`43 ≤ 45`)، `retrieval-checker.ts` (`159 ≤ 175`)، `registry.ts` (`40 ≤ 50`) و `src/lib/grammar-studio-upgrade.test.ts` (`185`)** همگی **کاملاً دست‌نخورده** باقی می‌مانند.
6. **گام ماقبل آخر پایه یازدهم (`۸ / ۹`) و انتقال ایزولاسیون مبحث ثبت‌نشده به آخرین مبحث پایه یازدهم (`grade-11:g11-3-3`):**
   - با ثبت `grade-11:g11-3-2` (جمعاً **۱۹ مبحث ثبت‌شده**: ۱۱ در `vision-one` + ۸ در `grade-11`، درس ۳: **`۲ / ۳`**)، آزمون ایزولاسیون مبحث ثبت‌نشده در **۱۸ فایل تست پیشین** (`v1-r1.test.ts` تا `v1-l4-g3.test.ts` + `g11-1-1.test.ts` تا `g11-3-1.test.ts`) از `("grade-11", "g11-3-2")` به **`("grade-11", "g11-3-3")`** منتقل می‌گردد.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types.ts                              (قدم ۱ — ویرایش کمینه: افزودن ۳ حالت g11-3-2-*؛ 28 ≤ 35 خط؛ module-types.ts دست‌نخورده روی 93 خط)
    ├── ed-ing-adjectives.ts                                   (قدم ۱ — ایجاد: واژگان‌نامهٔ خالص ۱۸ فعل منبع + ۱۵ فعل ربطی + تشخیص خطای -ly، انسان با -ing، شیء با -ed و غلط‌های صرفی؛ ≤ 130 خط)
    ├── retrieval-ed-ing.ts                                    (قدم ۱ — ایجاد: بررسی‌کنندهٔ آفلاین ۳ محور بازیابی g11-3-2 (تقابل -ed/-ing، استثنای انسان با -ing، افعال ربطی بدون -ly)؛ ≤ 155 خط)
    ├── retrieval-grade-11.ts                                  (قدم ۱ — ویرایش کمینه: افزودن پیشوند "g11-3-2-"؛ 31 ≤ 35 خط؛ retrieval-dispatch.ts دست‌نخورده روی 43 خط)
    ├── topics/
    │   ├── grade-11-topics.ts                                 (قدم ۲ — ویرایش کمینه: افزودن G11_3_2_TOPIC؛ 14 ≤ 15 خط؛ registry.ts دست‌نخورده روی 40 خط)
    │   ├── g11-3-2-special-case-human-ing.ts                  (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه ۱ — استثنای انسانِ ایجادکنندهٔ حس با صفت -ing در برابر -ed + نشانهٔ حروف اضافه؛ ≤ 145 خط)
    │   ├── g11-3-2-special-case-linking-verbs.ts              (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه ۲ — ۱۵ فعل ربطی در ۳ دسته و قانون طلایی صفت بدون قید -ly + نکتهٔ مرزی کاربرد عملی؛ ≤ 145 خط)
    │   ├── g11-3-2-rules.ts                                   (قدم ۲ — ایجاد: ۴ کد خطای g11-3-2، نردبان ۳پله‌ای، نقشهٔ ۳شاخه‌ای و جدول تقابلی ۴سطری خالص LTR؛ ≤ 165 خط)
    │   ├── g11-3-2-items.ts                                   (قدم ۲ — ایجاد: ۸ تمرین اصلی در ۳ قالب mcq/fill-blank/word-order شامل ۵ تست واقعی منبع، تلهٔ -ly پس از افعال ربطی، املای صرفی و استدلال/اطمینان؛ ≤ 185 خط)
    │   ├── g11-3-2-extra-items.ts                             (قدم ۲ — ایجاد: ۲ تمرین تقویتی (انسانِ اثرگذار -ing + حذف -ly پس از فعل ربطی) + ۲ تمرین انتقالی (هم‌پوشانی L40 seemed satisfied + تقابل دوتایی)؛ ≤ 115 خط)
    │   └── g11-3-2.ts                                         (قدم ۲ — ایجاد: متادیتا، تشخیصی ۳سؤالی، ۱۰ مثال عینی منبع + ۴ تکمیلی، بازیابی ۳بخشی، مسیر نرم بافت/املا و معیار ۶ پاسخ؛ ≤ 165 خط)
    └── __tests__/
        ├── ed-ing-retrieval.test.ts                           (قدم ۱ — ایجاد: تست جدول ۱۸ فعل، ۱۵ فعل ربطی، هر ۳ محور بازیابی g11-3-2، سازگاری با g11-1-1..g11-3-1 و پایه دهم و سقف خطوط؛ ≤ 165 خط)
        ├── g11-3-2.test.ts                                    (قدم ۲ — ایجاد: تست رجیستری ۱۹ مبحث، ۱۰ مثال منبع + ۷ تست واقعی، هر ۴ کد خطا، تفکیک املایی، دو چرخهٔ ۶مرحله‌ای، LTR خالص و سقف خطوط؛ ≤ 185 خط)
        ├── v1-r1.test.ts .. g11-3-1.test.ts (۱۸ فایل)         (قدم ۲ — ویرایش کمینه: انتقال آزمون مبحث ثبت‌نشده به grade-11:g11-3-3)
        └── grade-11-studio-guard.test.ts                      (قدم ۳ — ویرایش: افزودن استقلال استور grade-11:g11-3-2 کنار g11-1-1..g11-3-1 و vision-one و completedByBook=["g11-3-3"] + سقف فایل‌های جدید؛ ≤ 165 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | افزودن ۳ حالت `g11-3-2-*` به `retrieval-target-types.ts` + واژگان‌نامهٔ خالص `ed-ing-adjectives.ts` و بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی `retrieval-ed-ing.ts` + اتصال به `retrieval-grade-11.ts` | Domain / Pure Logic | `retrieval-target-types.ts` (`26 ≤ 35`)، `ed-ing-adjectives.ts` (`107 ≤ 130`)، `retrieval-ed-ing.ts` (`154 ≤ 155`)، `retrieval-grade-11.ts` (`31 ≤ 35`) + تست واحد (`145 ≤ 165`) | زیرساخت `g11-3-1` | تکمیل شد |
| **قدم ۲** | بستهٔ محتوای `grade-11:g11-3-2` (۴ کد خطا، ۲ چرخهٔ ۶مرحله‌ای، پوشش ۷ تست واقعی منبع، جدول ۴سطری LTR) و ثبت در `grade-11-topics.ts` | Content / Registry | `g11-3-2*.ts` (`6` فایل: `105, 98, 114, 161, 90, 164`)، `grade-11-topics.ts` (`14 ≤ 15`)، `g11-3-2.test.ts` (`178 ≤ 185`) + انتقال ۱۸ تست به `g11-3-3` | قدم ۱ | تکمیل شد |
| **قدم ۳** | گسترش گارد استقلال استور پایه یازدهم (`۸ / ۹` — درس ۳ `۲ / ۳`) و دروازهٔ سقف خطوط | Integration / Guard | `grade-11-studio-guard.test.ts` (`128 ≤ 165`؛ استقلال `g11-3-2` از `g11-1-1..g11-3-1`، `vision-one` و `completedByBook=["g11-3-3"]`) | قدم ۱ و ۲ | تکمیل شد |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (نمای گرامر + تب گرامر درس ۳، روشن/تیره/موبایل) و سند جامع | QA / Verification | ممیزی زنده روی `#grammar-g11-3-2`، تأیید هم‌زیستی با `g11-3-1` و ایزولاسیون `g11-3-3`، RTL/LTR خالص، Lint/Build و سند جامع | قدم ۳ | تکمیل شد |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** واژگان‌نامهٔ ۱۸ فعل و ۱۵ فعل ربطی و بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی `g11-3-2` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای `grade-11:g11-3-2` و ثبت در `grade-11-topics.ts` (`Content & Registry`)
- [x] **قدم ۳:** گسترش گارد استقلال استور پایه یازدهم و دروازهٔ سقف خطوط (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: واژگان‌نامهٔ ۱۸ فعل و ۱۵ فعل ربطی و بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی `g11-3-2` (`Domain Extensions`)

**هدف:** ساخت واژگان‌نامهٔ خالص و منبع حقیقت واحدِ ۱۸ فعل سازنده و ۱۵ فعل ربطی منبع (`ed-ing-adjectives.ts`) با قابلیت تشخیص قطبیت `-ed/-ing`، استثنای انسان با `-ing`، خطای شیء با `-ed`، خطای قید `-ly` پس از افعال ربطی و غلط‌های صرفی (`worryed / boreing / more boringer`)؛ پیاده‌سازی بررسی‌کنندهٔ بازیابی ۳بخشی `retrieval-ed-ing.ts`؛ و اتصال آن به `retrieval-target-types.ts` و `retrieval-grade-11.ts` بدون هیچ تغییری در `module-types.ts` یا `retrieval-dispatch.ts`.

**فایل‌های ایجاد و ویرایش (هر فایل با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-target-types.ts` *(سقف ≤ ۳۵ خط؛ واقعی: `26` خط)*
  - افزودن دقیقاً ۳ حالت به `RetrievalTargetTense`: `"g11-3-2-ed-ing-contrast"`، `"g11-3-2-human-ing"` و `"g11-3-2-linking-verb"`.
  - `src/lib/grammar-practice/module-types.ts` کاملاً دست‌نخورده روی `93 ≤ 110` خط ماند.
- [x] **ایجاد:** `src/lib/grammar-practice/ed-ing-adjectives.ts` *(سقف ≤ ۱۳۰ خط؛ واقعی: `107` خط؛ Pure TS بدون React/DOM)*
  - `ED_ING_LEXICON` (هر ۱۸ فعل منبع)، `LINKING_VERBS_15` (هر ۱۵ فعل ربطی منبع)، `MORPH_SPELLING_SLIPS` و توابع خالص `findEdIngMatches`، `detectAdverbAfterLinkingVerb`، `detectNonBeLinkingWithAdjective`، `detectHumanWithIngAdjective` و `detectThingWithEdAdjective`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-ed-ing.ts` *(سقف ≤ ۱۵۵ خط؛ واقعی: `154` خط؛ Pure TS بدون React/DOM)*
  - پیاده‌سازی `checkEdIngRetrievalSentence` با ۳ محور و ۹ چک ساختاری آفلاین (`g11-3-2-ed-ing-contrast`، `g11-3-2-human-ing` و `g11-3-2-linking-verb`).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-11.ts` *(سقف ≤ ۳۵ خط؛ واقعی: `31` خط؛ `retrieval-dispatch.ts` دست‌نخورده روی `43` خط)*
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/ed-ing-retrieval.test.ts` *(سقف ≤ ۱۶۵ خط؛ واقعی: `145` خط)*

**معیار پذیرش قدم ۱:**
- [x] تمامی تست‌های واحد (`ed-ing-retrieval.test.ts` + تمام تست‌های قبلی) بدون شکست اجرا شدند.
- [x] `compile_applet` و `lint_applet` با `0` خطا و `0` هشدار عبور کردند.
- [x] `module-types.ts` (`93`) و `retrieval-dispatch.ts` (`43`) بدون تغییر، `retrieval-target-types.ts` (`26 ≤ 35`) و `retrieval-grade-11.ts` (`31 ≤ 35`) ماندند.

> **نتیجهٔ ممیزی قدم ۱ (`2026-12-10` — Domain Extensions برای `grade-11:g11-3-2`):**
> - **کنترل خطوط و خلوص Pure TS:** `retrieval-target-types.ts` (`26 ≤ 35`)، `ed-ing-adjectives.ts` (`107 ≤ 130`)، `retrieval-ed-ing.ts` (`154 ≤ 155`)، `retrieval-grade-11.ts` (`31 ≤ 35`) و `ed-ing-retrieval.test.ts` (`145 ≤ 165`) همگی بدون ایمپورت React/DOM و زیر سقف؛ `module-types.ts` (`93`) و `retrieval-dispatch.ts` (`43`) دست‌نخورده ماندند.
> - **پوشش منطقی:** هر ۱۸ فعل جدول صفحهٔ ۹۵، هر ۱۵ فعل ربطی صفحهٔ ۹۶، تفکیک قید تشدید (`really amusing`) از قید ممنوع پس از فعل ربطی (`seemed tiredly / became coldly / got amusedly`)، استثنای انسان با `-ing`، خطای شیء با `-ed` و لغزش‌های صرفی (`worryed / boreing / more boringer`) با تست‌های واحد تأیید شدند.

---

### قدم ۲: بستهٔ محتوای `grade-11:g11-3-2` و ثبت در `grade-11-topics.ts` (`Content & Registry`)

**هدف:** تدوین بستهٔ کامل آموزشی-تمرینی مبحث `[g11-3-2]` در ۶ فایل ماژولار (`≤ ۱۸۵` خط)، پوشش ۱۰۰٪ جدول ۱۸ فعل، ۱۵ فعل ربطی، ۱۰ مثال عینی منبع + ۴ مثال تکمیلی، هر ۷ تست واقعی منبع (۵ گرامر + ۲ ربطی درس ۳)، هر ۴ کد خطا + تفکیک املای صرفی، ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، کارت بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR، ثبت در `topics/grade-11-topics.ts` (`14 ≤ 15`) و انتقال تست ایزولاسیون ۱۸ فایل قبلی به `grade-11:g11-3-3`.

**فایل‌های ایجاد و ویرایش (هر فایل با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-3-2-special-case-human-ing.ts` *(سقف ≤ ۱۴۵ خط؛ واقعی: `105` خط)*
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-3-2-special-case-linking-verbs.ts` *(سقف ≤ ۱۴۵ خط؛ واقعی: `98` خط)*
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-3-2-rules.ts` *(سقف ≤ ۱۶۵ خط؛ واقعی: `114` خط؛ جدول ۴سطری و ۳ شاخهٔ ۱۰۰٪ خالص LTR)*
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-3-2-items.ts` *(سقف ≤ ۱۸۵ خط؛ واقعی: `161` خط)*
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-3-2-extra-items.ts` *(سقف ≤ ۱۱۵ خط؛ واقعی: `90` خط)*
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-3-2.ts` *(سقف ≤ ۱۶۵ خط؛ واقعی: `164` خط)*
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-11-topics.ts` *(سقف ≤ ۱۵ خط؛ واقعی: `14` خط؛ `registry.ts` دست‌نخورده روی `40` خط)*
- [x] **ویرایش کمینه ۱۸ فایل تست قبلی (`v1-r1.test.ts` .. `g11-3-1.test.ts`):** انتقال آزمون مبحث ثبت‌نشده از `grade-11:g11-3-2` به **`grade-11:g11-3-3`**.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g11-3-2.test.ts` *(سقف ≤ ۱۸۵ خط؛ واقعی: `178` خط)*

**معیار پذیرش قدم ۲:**
- [x] تمامی تست‌های واحد (`0 fail`)، `compile_applet` و `lint_applet` (`0` خطا و `0` هشدار) عبور کردند.
- [x] هیچ فایلی در `src/components/book/grammar/*` یا `src/data/grade-11/*` تغییر نکرد.

> **نتیجهٔ ممیزی قدم ۲ (`2026-12-10` — Content & Registry برای `grade-11:g11-3-2`):**
> - **کنترل خطوط و خلوص LTR:** تمامی ۶ فایل محتوا (`105, 98, 114, 161, 90, 164`)، بشکهٔ `grade-11-topics.ts` (`14 ≤ 15`) و `g11-3-2.test.ts` (`178 ≤ 185`) زیر سقف تعیین‌شده و فاقد هرگونه کاراکتر فارسی در فیلدهای `*En` تأیید شدند (`registry.ts` دست‌نخورده روی `40`).
> - **انطباق کامل با منبع:** هر ۱۰ مثال عینی منبع (`grammar.ts` خطوط ۱۱۱۳–۱۱۶۰) به‌صورت verbatim و هر ۵ تست گرامری + هم‌پوشانی کنکوری `L40` منبع، ۴ کد خطا، تفکیک املایی `exciteing / worryed`، ۲ چرخهٔ ۶مرحله‌ای مورد ویژه و انتقال ایزولاسیون ۱۸ تست قبلی به `grade-11:g11-3-3` (`19` مبحث ثبت‌شده) در `g11-3-2.test.ts` پاس شدند.

---

### قدم ۳: گسترش گارد استقلال استور پایه یازدهم و دروازهٔ سقف خطوط (`Integration Guard`)

**هدف:** بدون هیچ تغییری در `src/components/book/grammar/*` و بدون دست‌زدن به `src/lib/grammar-studio-upgrade.test.ts` (ثابت روی `185` خط)، تضمین استقلال ذخیره‌سازی دومین مبحث درس ۳ پایه یازدهم (`g11-3-2`) کنار ۷ مبحث قبلی (`g11-1-1..g11-3-1`)، کتاب `vision-one` و `completedByBook["grade-11"]` در `vision_grammar_studio_v2` و افزودن `ed-ing-adjectives.ts`، `retrieval-ed-ing.ts` و تمام ۶ فایل `g11-3-2*.ts` به دروازهٔ خودکار سقف خطوط و خلوص Pure TS.

**فایل‌های ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش:** `src/lib/grammar-practice/__tests__/grade-11-studio-guard.test.ts` *(سقف ≤ ۱۶۵ خط؛ واقعی: `128` خط)*
  - به‌روزرسانی `completedByBook["grade-11"]` تست به `["g11-3-3"]` و افزودن تست استقلال `practiceProgressByBook["grade-11"]["g11-3-2"]` کنار `g11-1-1..g11-3-1` و `vision-one:l4-g3`.
  - افزودن `ed-ing-adjectives.ts` (`≤ ۱۳۰`)، `retrieval-ed-ing.ts` (`≤ ۱۵۵`) و هر ۶ فایل `g11-3-2*.ts` به دروازهٔ خودکار سقف خطوط (`≤ ۱۹۰`) و نبود ایمپورت React/DOM، همراه با حفظ قفل `grammar-studio-upgrade.test.ts === 185`.

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد (`215 / 215`)، `compile_applet` و `lint_applet` با `0` خطا و `0` هشدار عبور کردند.
- [x] هیچ کامپوننت UI تغییر نکرده و `grammar-studio-upgrade.test.ts` دقیقاً روی `185` خط ثابت مانده است.

> **نتیجهٔ ممیزی قدم ۳ (`2026-12-10` — Integration Guard برای `grade-11:g11-3-2`):**
> - **استقلال استور و دروازهٔ خطوط (`grade-11-studio-guard.test.ts = 128 ≤ 165` خط):** هر `8` مبحث پایه یازدهم (`g11-1-1..g11-3-2`) کنار `vision-one:l4-g3` و `completedByBook["grade-11"] = ["g11-3-3"]` کاملاً ایزوله تأیید شدند؛ قفل `grammar-studio-upgrade.test.ts === 185` و خلوص Pure TS تمامی فایل‌های جدید `g11-3-2` با `0` خطا پاس شد.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری هشتمین مبحث پایه یازدهم (`grade-11:g11-3-2` — **دومین مبحث درس ۳ پایه یازدهم `۲ / ۳`**) در مرورگر واقعی Chromium (دسکتاپ `1280×800` تم روشن و تیره + موبایل `390×844`) در هر دو نمای «گرامر» (`/?book=grade-11&view=grammar`) و تب «گرامر» درس ۳ (`/?book=grade-11&view=chapter&lesson=3`)، تأیید استثنای انسان با `-ing`، قانون طلایی ۱۵ فعل ربطی بدون `-ly`، تفکیک املایی (`exciteing / worryed`)، کارت بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، بازیابی ۳بخشی (`9/9` سبز)، ماندگاری پس از ریلود، هم‌زیستی با `g11-3-1` و ایزوله‌بودن `grade-11:g11-3-3`، تأیید بیلد/لینت و تیک زدن ردیف `g11-3-2` در سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`215 / 215` قبول، `0 fail`).
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های ایجاد/ویرایش‌شده و دست‌نخوردگی `src/data/grade-11/*` و `src/components/book/grammar/*`.
  - [x] اجرای هم‌زمان `compile_applet` و `lint_applet` با `0` خطا و `0` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-11&view=grammar` ← باز کردن `#grammar-g11-3-2` و تأیید هم‌زیستی مستقل با `g11-1-1..g11-3-1` و ایزوله‌بودن `#grammar-g11-3-3` (فاقد پنل تمرین تطبیقی).
  - [x] بررسی تب «گرامر» درس ۳ (`/?book=grade-11&view=chapter&lesson=3`) و تأیید راست‌چینی کامل RTL، نمایش نشان `تمرین گذرانده شد` روی `g11-3-2` و `g11-3-1` در کنار ایزوله‌ماندن `g11-3-3` و سرریز افقی `0px`.
  - [x] عبور کامل از جریان `#grammar-g11-3-2`: تشخیصی ۳سؤالی → `q1..q5` (تفکیک خطای گرامری `excited` از لغزش صرفی `exciteing` در `q3` و ثبت استدلال/اطمینان در `q5`) → ۲ خطای پیاپی `tiredly` روی `q6` ← کارت بازآموزی ۳شاخه‌ای و ۴ سطر تقابلی خالص LTR → `ref-1` (`amused`) و `ref-2` (`boring`) → `q7` (لغزش `worryed` + اصلاح `worried`) → `q8` مرتب‌سازی `My brother is an interesting person.` → هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه (شامل مسیر ۴→۵→۴→۶ روی `tiredly`) → بنر پایان + بازیابی ۳بخشی (`9/9` سبز آفلاین) → ماندگاری پس از ریلود در تم تیره.
  - [x] بررسی بصری اسکرین‌شات‌های دسکتاپ (روشن و تیره، نمای گرامر + تب گرامر درس ۳) و موبایل `390×844` (و رفع شکستن خط شاخهٔ ۳ کارت بازآموزی با جداساز کاما-فاصله برای سرریز `[0,0,0]`): خوانایی کامل RTL/LTR خالص، سرریز افقی `0px` و `0` خطای JS/React در کنسول.
- [x] **به‌روزرسانی وضعیت پوشش (پایه یازدهم `۸ / ۹` — درس ۳ `۲ / ۳`):**
  - [x] ردیف `g11-3-2` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) تیک زده شد و وضعیت آن به `تمرین و بازخورد اضافه شد` تغییر یافت.
  - [x] گزارش کامل ممیزی زیر هر ۴ قدم همین نقشهٔ راه ثبت شد.

> **نتیجهٔ ممیزی قدم ۴ (`2026-12-10` — QA & Verification نهایی برای `grade-11:g11-3-2`):**
> - **ممیزی زندهٔ مرورگر Chromium (`1280×800` روشن/تیره + موبایل `390×844` در `view=grammar` و تب گرامر درس ۳ `view=chapter&lesson=3`):**
>   - کل جریان `#grammar-g11-3-2` از تشخیصی ۳سؤالی تا `q1..q8` (با تفکیک لغزش‌های املایی `exciteing` و `worryed`)، کارت بازآموزی ۳شاخه‌ای/۴سطری خالص LTR (پس از اصلاح شکستن خط شاخهٔ ۳ و تأیید سرریز `[0,0,0]`)، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه (شامل مسیر خطای عمدی ۴→۵→۴→۶ روی `tiredly`)، بنر پایان و **`9/9` چک سبز آفلاین بازیابی ۳بخشی** (`0` هشدار) با موفقیت پاس شد.
>   - پس از ریلود کامل در تم تیره، `practiceProgressByBook["grade-11"]["g11-3-2"].passed === true` در کنار `g11-3-1` و `vision-one:l4-g3` حفظ شد، `completedByBook["grade-11"]` خالی ماند، نشان `تمرین گذرانده شد` در هر دو نما نمایش یافت، و `#grammar-g11-3-3` فاقد پنل تمرین تطبیقی باقی ماند.
>   - بازبینی بصری هر ۶ اسکرین‌شات با سرریز افقی **`0px`**، **`0` خطای کنسول** و **`0` خطای صفحه** تأیید شد و پوشهٔ موقت اسکرین‌شات حذف گردید.
> - **سند جامع و پوشش کل سیستم:** ردیف `g11-3-2` در `grammar-teaching-system-master-plan.md` به `[x]` و `تمرین و بازخورد اضافه شد` به‌روزرسانی شد (پوشش پایه یازدهم: **`۸ / ۹`**، درس ۳: **`۲ / ۳`**، مجموع سیستم: **`۱۹` مبحث ثبت‌شده**).
> - **تست کامل، بیلد و لینت نهایی:** `npx tsx --test` (**`215 / 215` قبول، `0` شکست**)، `compile_applet` (سبز) و `lint_applet` (`0` خطا و `0` هشدار)؛ بدون هیچ تغییر در `src/components/book/grammar/*` یا `src/data/grade-11/*`.
