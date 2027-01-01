# نقشهٔ راه اجرایی مبحث `[g11-1-2]` — صفت‌های شمارش: کمیت‌ها (`Quantifiers`)

> **پایه / کتاب / درس:** پایه یازدهم · `grade-11` (Vision 2) · درس ۱ — **دومین مبحث پایه یازدهم (`۲ / ۹`)**  
> **شناسهٔ مبحث:** `g11-1-2` (کلید سراسری رجیستری: `grade-11:g11-1-2`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۷ (`2026-12-08`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md)  
> - [`../grade-11__g11-1-1_to_g11-3-3.md`](../grade-11__g11-1-1_to_g11-3-3.md) *(خطوط ۸۱ تا ۱۷۹)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** تکمیل ۱۰۰٪ پایه دهم (`۱۱ / ۱۱` مبحث) و نخستین مبحث پایه یازدهم (`grade-11:g11-1-1` در [`./g11-1-1-countable-uncountable-execution-roadmap.md`](./g11-1-1-countable-uncountable-execution-roadmap.md)) شامل موتور تمرین تطبیقی با پشتیبانی بومی از **۲ چرخهٔ ۶مرحله‌ای متوالی مورد ویژه** (`SpecialCaseCycle`)، نمودار تصمیم‌گیری ۳شاخه‌ای و جدول بازآموزی خالص LTR، بشکه‌های کتاب‌محور رجیستری (`topics/grade-11-topics.ts`)، گارد اختصاصی پایه یازدهم (`grade-11-studio-guard.test.ts`) و UI یکپارچهٔ RTL در نمای «گرامر» و تب «گرامر» بخش «فهرست»  
> **وضعیت اجرا:** تکمیل‌شده ✅ (`۴ / ۴` قدم تکمیل‌شده — دومین مبحث پایه یازدهم `۲ / ۹` با ممیزی زندهٔ مرورگر تأیید شد)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
2. **دست‌نخوردگی کامل منابع پایه یازدهم:** فایل‌های `src/data/grade-11/grammar.ts` (خطوط ۱۴۳–۳۷۷)، `src/data/grade-11/questions-lesson-1.ts`، `src/data/grade-11/questions-comprehensive.ts` و `src/data/grade-11/quiz-seed.ts` به هیچ وجه تغییر داده نمی‌شوند.
3. **مدیریت دقیق منابع، پوشش عین‌به‌عین تست‌های واقعی منبع و انضباط نکتهٔ `much` در جملهٔ مثبت:**
   - **پوشش عین‌به‌عین ۷ تست واقعی منبع از `QUESTIONS_LESSON_1` با `origin: "textbook"`:**
     1. `questions-lesson-1.ts` خط ۵۱ (`A: "How ________ apples did you eat?"  B: "I ate ________ apples."` ← `many / a few`).
     2. `questions-lesson-1.ts` خط ۵۲ (`Gary works a lot during the day, so he has very ________ time for his family.` ← `little` — محل پرسش استدلال و اطمینان).
     3. `questions-lesson-1.ts` خط ۵۴ (`I cannot see ________ birds in the sky.` ← `any`).
     4. `questions-lesson-1.ts` خط ۵۹ (`We only have ________ coffee. Won't you buy ________ when you go shopping?` ← `a little / some`).
     5. `questions-lesson-1.ts` خط ۶۳ (`This jar holds ________ water. I will take it.` ← `a lot of`).
     6. `questions-lesson-1.ts` خط ۶۷ (`We can all get on the bus. There are only ________ passengers on it now.` ← `a few`).
     7. `questions-lesson-1.ts` خط ۶۰ (`There is only ________ water in the glass. Please give me some more.` ← `a little`) یا خط ۶۲ (`I wonder how Jack is. I haven't seen him for ________.` ← `a few months`) در تمرین‌های تقویتی/انتقالی.
   - **رعایت دقیق قید آموزشی منبع دربارهٔ `much` در جملهٔ مثبت (سطر ۱۷۷ سند بالادستی):** در تمرین‌های `g11-1-2` تقابل صرفاً روی **`much` تنها** در جملهٔ مثبت (`Not: My brother usually drinks much coffee at night.`) در برابر **`a lot of / lots of`** (`drinks a lot of coffee`) متمرکز می‌ماند و از آوردن تست `too much` (خط ۶۹ `questions-lesson-1.ts`) درون این چرخهٔ تضاد خودداری می‌شود تا هیچ تعارضی با آزمون کتاب ایجاد نگردد.
   - **تفکیک شفاف مثال‌های برگرفته از منبع در برابر ۲ جفت مثال تکمیلی:** مثال‌های عینی خطوط ۲۱۱–۳۴۹ `src/data/grade-11/grammar.ts` (`for many years`، `drinks a lot of coffee`، `didn't have much money`، `Would you like some milk?`، `a few / few students`، `a little / little fruit`، `only a few houses`، `only a little rice`، `very few friends`، `very little time`، `A lot of tourists...` ↔ `She studies a lot.`، `One of my best students has...`، `Both of my brothers are...`، `Every pencil ... has...`، `for any member of the club`) با `origin: "textbook"` و مثال‌های تکمیلی معانی دوگانه (`I found two hairs in my soup.` ↔ `Her hair is black.` و `There isn't much room in the car.` ↔ `There are three rooms in this house.`) با `origin: "supplementary"` جدا می‌شوند.
4. **بهره‌برداری بدون تغییر از زیرساخت UI موجود (Zero UI Churn) + انضباط خالص LTR:**
   - **۲ چرخهٔ ۶مرحله‌ای متوالی مورد ویژهٔ منبع** روی کامپوننت موجود `SpecialCaseCycle` بدون هیچ تغییری در `src/components/book/grammar/*` اجرا می‌شوند:
     - **چرخهٔ ۱:** چهار کلید طلایی کنکوری (`many years`، `a lot of` در مثبت به‌جای `much` تنها، `only/just + a few/a little` در برابر `very + few/little`، و `any` = «هر» در جملهٔ مثبت قبل از اسم مفرد قابل‌شمارش — خطوط ۲۱۱–۲۲۶، ۲۶۵–۲۸۷ و ۳۴۰–۳۵۰).
     - **چرخهٔ ۲:** ۱۲ اسم با معانی دوگانهٔ قابل‌شمارش/غیرقابل‌شمارش جدول صفحهٔ ۲۸ (`work, food, time, room, play, chicken, light, glass, hair, iron, paper, wood` — خطوط ۳۵۴–۳۷۵).
   - **قانون خلوص LTR:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn` و `rightFormulaEn` در `g11-1-2-rules.ts` منحصراً انگلیسی/ASCII (بدون هیچ کاراکتر فارسی درون کادر `dir="ltr"`) خواهند بود.
5. **پوشش کامل هر ۵ کد خطای سند بالادستی + تفکیک لغزش املایی + پذیرش معادل‌های معتبر:**
   - `g11-1-2-countable-uncountable-quantifier-swap`: جابه‌جایی کمیت‌سنج جمع قابل‌شمارش با غیرقابل‌شمارش (`many money`, `much friends`, `a few rice`, `a little books`).
   - `g11-1-2-much-in-positive-or-a-lot-of-years`: به‌کاربردن `much` تنها در جملهٔ مثبت (`drinks much coffee`) یا `a lot of / lots of` قبل از عبارات زمانی جمع (`for a lot of years`).
   - `g11-1-2-few-vs-a-few-and-only-very-mismatch`: جابه‌جایی `few / a few` یا `little / a little` یا ترکیب غلط `only few` / `only little` / `very a few` / `very a little`.
   - `g11-1-2-one-of-plural-verb-or-singular-noun`: آوردن فعل جمع برای `one of` (`One of my best students have...`) یا اسم مفرد بعد از `one of` (`One of my best student has...`) و همچنین خطای تطابق در `every / both`.
   - `g11-1-2-a-lot-before-noun-or-a-lot-of-without-noun`: گذاشتن `a lot` بدون `of` قبل از اسم (`a lot tourists`) یا گذاشتن `a lot of` در پایان جمله بدون اسم (`She studies a lot of.`).
   - پذیرش معادل‌های معتبر (`a lot of` / `lots of` / `plenty of` در جای‌خالی‌های جملهٔ مثبت مجاز) و تفکیک لغزش املایی ساده (مانند `a lot off` یا `litle` به `spelling-mistake`) از خطای ساختاری.
6. **مقیاس‌پذیری تمیز دیسپچ بازیابی و حفظ سقف‌های سخت تمام فایل‌های پایه (`≤ ۱۹۰` خط خام):**
   - **گلوگاه `retrieval-dispatch.ts` (`43` خط با سقف سخت `≤ ۴۵` در تست‌های پیشین):** برای جلوگیری از اشباع `retrieval-dispatch.ts` در `g11-1-2` و ۷ مبحث باقی‌ماندهٔ پایه یازدهم، یک زیردیسپچر کتاب‌محور `src/lib/grammar-practice/retrieval-grade-11.ts` (`≤ ۳۵` خط) ایجاد می‌شود و در `retrieval-dispatch.ts` به‌جای پیشوند تکی `"g11-1-1-"`، پیشوند کتاب‌محور `"g11-"` ثبت می‌گردد؛ به این ترتیب `retrieval-dispatch.ts` دقیقاً روی **`43 ≤ 45` خط** برای تمام ۹ مبحث پایه یازدهم ثابت می‌ماند!
   - `module-types.ts` با افزودن ۱ سطر برای ۴ حالت `g11-1-2-*` از `104` به **`105 ≤ 110` خط** می‌رسد؛ `retrieval-checker.ts` بدون تغییر روی **`159 ≤ 175` خط** و `registry.ts` بدون تغییر روی **`40 ≤ 50` خط** باقی می‌مانند.
   - `topics/grade-11-topics.ts` با افزودن `G11_1_2_TOPIC` از `11` به **`13 ≤ 15` خط** می‌رسد (سازگار کامل با سقف `≤ ۱۵` در `g11-1-1.test.ts`).
   - برای رعایت اکید سقف `≤ ۱۹۰` خط و جلوگیری از فایل‌های سنگین، ۲ چرخهٔ ۶مرحله‌ای مورد ویژه در دو فایل اتمیک مجزا (`g11-1-2-special-case-keys.ts` و `g11-1-2-special-case-dual.ts` هر یک `≤ ۱۳۵` خط) نوشته می‌شوند.
   - `src/lib/grammar-studio-upgrade.test.ts` دست‌نخورده روی **`185` خط** ثابت می‌ماند و گارد استقلال و سقف خطوط در `src/lib/grammar-practice/__tests__/grade-11-studio-guard.test.ts` (`≤ ۱۴۵` خط) گسترش می‌یابد.
7. **انتقال ایزولاسیون مبحث ثبت‌نشده به `grade-11:g11-1-3`:**
   - با ثبت `grade-11:g11-1-2` (جمعاً ۱۳ مبحث ثبت‌شده: ۱۱ در `vision-one` + ۲ در `grade-11`)، آزمون ایزولاسیون مبحث ثبت‌نشده در ۱۲ فایل تست پیشین (`v1-r1.test.ts` تا `v1-l4-g3.test.ts` + `g11-1-1.test.ts`) از `("grade-11", "g11-1-2")` به مبحث بعدی درس ۱ پایه یازدهم `("grade-11", "g11-1-3")` منتقل می‌گردد.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── module-types.ts                                        (قدم ۱ — ویرایش کمینه: افزودن ۴ حالت g11-1-2-* در RetrievalTargetTense؛ 105 ≤ 110 خط)
    ├── retrieval-quantifiers.ts                               (قدم ۱ — ایجاد: بررسی‌کنندهٔ آفلاین ۴ تلهٔ بازیابی one of / very little / a lot قید / many times vs much time؛ ≤ 165 خط)
    ├── retrieval-grade-11.ts                                  (قدم ۱ — ایجاد: زیردیسپچر کتاب‌محور پایه یازدهم برای g11-1-1 تا g11-3-3؛ ≤ 35 خط)
    ├── retrieval-dispatch.ts                                  (قدم ۱ — ویرایش کمینه: ارجاع پیشوند "g11-" به retrieval-grade-11.ts؛ ثابت روی 43 ≤ 45 خط)
    ├── topics/
    │   ├── grade-11-topics.ts                                 (قدم ۲ — ویرایش کمینه: افزودن G11_1_2_TOPIC به GRADE_11_TOPICS؛ 13 ≤ 15 خط؛ registry.ts دست‌نخورده روی 40 خط)
    │   ├── g11-1-2-special-case-keys.ts                       (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای ۱ — چهار کلید طلایی کنکوری many years / a lot of / only-very / any؛ ≤ 135 خط)
    │   ├── g11-1-2-special-case-dual.ts                       (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای ۲ — ۱۲ اسم با معانی دوگانهٔ ص ۲۸ time/room/paper/glass/hair/...؛ ≤ 135 خط)
    │   ├── g11-1-2-rules.ts                                   (قدم ۲ — ایجاد: ۵ کد خطای g11-1-2، نردبان ۳پله‌ای، نقشهٔ ۳شاخه‌ای و جدول ۴سطری بازآموزی خالص LTR؛ ≤ 165 خط)
    │   ├── g11-1-2-items.ts                                   (قدم ۲ — ایجاد: ۸ تمرین اصلی در ۳ قالب + پوشش ۶ تست واقعی منبع + استدلال/اطمینان + معادل‌های a lot of؛ ≤ 185 خط)
    │   ├── g11-1-2-extra-items.ts                             (قدم ۲ — ایجاد: ۲ تمرین تقویتی + ۲ تمرین انتقالی با پوشش تست واقعی خط ۶۰/۶۲ و معانی دوگانه؛ ≤ 115 خط)
    │   └── g11-1-2.ts                                         (قدم ۲ — ایجاد: متادیتا، تشخیصی ۲سؤالی، مثال‌های منبع + ۲ جفت تکمیلی، بازیابی ۴تله‌ای، معیار ۶ پاسخ؛ ≤ 165 خط)
    └── __tests__/
        ├── quantifiers-retrieval.test.ts                      (قدم ۱ — ایجاد: تست هر ۴ حالت بازیابی g11-1-2، دیسپچ کتاب‌محور g11- و کنترل سقف خطوط؛ ≤ 155 خط)
        ├── g11-1-2.test.ts                                    (قدم ۲ — ایجاد: تست ۷ تست واقعی منبع، ۵ کد خطا، ۲ چرخهٔ ۶مرحله‌ای، بازآموزی خالص LTR، جریان کامل و سقف خطوط؛ ≤ 185 خط)
        ├── v1-r1.test.ts .. v1-l4-g3.test.ts + g11-1-1.test.ts(قدم ۲ — ویرایش کمینه در ۱۲ فایل: انتقال آزمون مبحث ثبت‌نشده به grade-11:g11-1-3)
        └── grade-11-studio-guard.test.ts                      (قدم ۳ — ویرایش: افزودن آزمون استقلال استور grade-11:g11-1-2 از g11-1-1/vision-one/completedByBook + سقف تمام فایل‌های جدید؛ ≤ 145 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | بررسی‌کنندهٔ آفلاین بازیابی ۴ تلهٔ `g11-1-2` + زیردیسپچر مقیاس‌پذیر `retrieval-grade-11.ts` | Domain / Pure Logic | `retrieval-quantifiers.ts` (`130` خط)، `retrieval-grade-11.ts` (`34` خط)، ویرایش کمینهٔ `module-types.ts` (`105` خط) و `retrieval-dispatch.ts` (`43` خط) + تست واحد | زیرساخت `g11-1-1` | انجام شد ✅ |
| **قدم ۲** | بستهٔ محتوای `grade-11:g11-1-2` (۲ چرخهٔ ۶مرحله‌ای، ۵ کد خطا، ۸ تست واقعی منبع) و ثبت در `grade-11-topics.ts` | Content / Registry | `g11-1-2-*.ts`، `grade-11-topics.ts` (`13` خط)، `g11-1-2.test.ts` (`183` خط) + انتقال ایزولاسیون ۱۲ تست به `g11-1-3` | قدم ۱ | انجام شد ✅ |
| **قدم ۳** | گسترش گارد استقلال استور پایه یازدهم و دروازهٔ سقف خطوط (بدون تغییر UI و `grammar-studio-upgrade.test.ts`) | Integration / Guard | به‌روزرسانی `grade-11-studio-guard.test.ts` (`112 ≤ 145` خط؛ تضمین استقلال `g11-1-2` از `g11-1-1`، `vision-one` و `completedByBook`) | قدم ۱ و ۲ | انجام شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (نمای گرامر + تب گرامر فهرست، روشن/تیره/موبایل) و سند جامع | QA / Verification | ممیزی زنده روی `#grammar-g11-1-2`، تأیید ۲ چرخهٔ ۶مرحله‌ای و ایزولاسیون `g11-1-3`، RTL/LTR، Lint/Build، تست‌ها و سند جامع | قدم ۳ | انجام شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۴تله‌ای مبحث `g11-1-2` و زیردیسپچر پایه یازدهم (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای `grade-11:g11-1-2` (با ۲ چرخهٔ مورد ویژه) و ثبت در `grade-11-topics.ts` (`Content & Registry`)
- [x] **قدم ۳:** گسترش گارد استقلال استور پایه یازدهم و دروازهٔ سقف خطوط (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۴تله‌ای `g11-1-2` و زیردیسپچر پایه یازدهم (`Domain Extensions`)

**هدف:** پیاده‌سازی بررسی‌کنندهٔ ۱۰۰٪ آفلاین و قاعده‌محور برای تمرین بازیابی ۴بخشی سند بالادستی در `grade-11:g11-1-2` (`one of`, `very little`, قید `a lot`, و تقابل `many times` در برابر `much time`) همراه با جداسازی زیردیسپچر کتاب‌محور `retrieval-grade-11.ts` تا `retrieval-dispatch.ts` برای تمام ۹ مبحث پایه یازدهم زیر سقف سخت `≤ ۴۵` خط بماند.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/module-types.ts` *(سقف سخت ≤ ۱۱۰ خط؛ نهایی: `105` خط)*
  - افزودن یک سطر به اتحاد `RetrievalTargetTense`:
    `"g11-1-2-one-of" | "g11-1-2-very-little" | "g11-1-2-a-lot-adverb" | "g11-1-2-times-vs-time"`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-quantifiers.ts` *(سقف ≤ ۱۶۵ خط؛ نهایی: `130` خط)*
  - تابع خالص `checkQuantifiersRetrievalSentence(sentence, lower, field, disclaimerFa)` با پوشش دقیق هر ۴ حالت بازیابی سند بالادستی:
    1. **`g11-1-2-one-of` (ساختار `one of + اسم جمع + فعل مفرد`):**
       - چک ۱: حضور `one of` همراه با اسم جمع قابل‌شمارش (`students, friends, books, teachers, brothers, sisters, cities, languages, players, movies, cars, problems, members, doctors, countries, houses, subjects` یا اسم مختوم به `-s` پس از مالکیت/صفت عالی مانند `my best ...s`).
       - چک ۲: حضور فعل مفرد (`is / isn't / was / wasn't / has / hasn't / does / doesn't / lives / works / speaks / studies / comes / wants / likes / plays`) و نبود فعل جمع (`are / aren't / were / weren't / have / haven't / do / don't`) و نبود اسم مفرد بلافاصله پس از `one of my/the/these`.
       - چک ۳: جملهٔ کامل انگلیسی (حداقل ۵ واژه).
    2. **`g11-1-2-very-little` (ساختار `very little + اسم غیرقابل‌شمارش` با مفهوم منفی بدون `not`):**
       - چک ۱: حضور ترکیب دقیق `very little` پیش از اسم غیرقابل‌شمارش (`time, money, water, rice, coffee, milk, tea, fruit, sugar, bread, information, advice, homework, traffic, room, work, food, butter, snow, sleep, experience, energy, patience`).
       - چک ۲: نبود خطای `very a little`، نبود اسم جمع قابل‌شمارش پس از `very little` (`friends, books, students, apples, houses, pens, years, months, times`) و نبود نفی مضاعف (`don't / doesn't / didn't / isn't / aren't / haven't / hasn't / can't / won't / not ... very little`).
       - چک ۳: جملهٔ کامل انگلیسی (حداقل ۴ واژه).
    3. **`g11-1-2-a-lot-adverb` (قید `a lot` بدون `of` و بدون اسم بعد از آن):**
       - چک ۱: حضور `a lot` بعد از فعل/مفعول (مثلاً `studies a lot`, `works a lot`, `reads a lot`, `travels a lot`, `exercises a lot`, `helps me a lot`, `learned a lot`).
       - چک ۲: نبود `a lot of` (تبدیل اشتباه به کمیت‌سنج پیش از اسم) و نبود اسم بلافاصله پس از `a lot` (`a lot tourists / books / water / money / time / friends / people`).
       - چک ۳: جملهٔ کامل انگلیسی (حداقل ۳ واژه).
    4. **`g11-1-2-times-vs-time` (تقابل معنای دوگانهٔ `many times` در برابر `much time`):**
       - چک ۱: حضور `many times` (دفعات زیاد — قابل‌شمارش جمع) در بخش اول یا کل پاسخ.
       - چک ۲: حضور `much time` (وقت زیاد — غیرقابل‌شمارش، در بافت منفی/سؤالی مانند `don't/doesn't/didn't have much time` یا `isn't much time` یا `how much time`) و نبود خطای جابه‌جایی (`much times` یا `many time`).
       - چک ۳: ساختار کامل و خوانا (حداقل ۶ واژه در دو بند/جملهٔ مقایسه‌ای).
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-grade-11.ts` *(سقف ≤ ۳۵ خط؛ نهایی: `34` خط)*
  - زیردیسپچر کتاب‌محور `checkGrade11RetrievalSentence` شامل جدول پیشوندی:
    - `["g11-1-1-", checkCountableUncountableRetrievalSentence]`
    - `["g11-1-2-", checkQuantifiersRetrievalSentence]`
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-dispatch.ts` *(سقف سخت ≤ ۴۵ خط؛ ثابت روی `43` خط)*
  - جایگزینی ایمپورت تکی `checkCountableUncountableRetrievalSentence` با `checkGrade11RetrievalSentence` و ثبت `["g11-", checkGrade11RetrievalSentence]` در `PREFIX_CHECKERS` (بدون هیچ تغییری در `retrieval-checker.ts` روی `159` خط).
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/quantifiers-retrieval.test.ts` *(سقف ≤ ۱۵۵ خط؛ نهایی: `152` خط)*
  - آزمون هر ۴ حالت روی ورودی‌های درست (`One of my best students has many books.` · `Gary has very little time for his family.` · `She studies a lot every evening.` · `I visited Shiraz many times, but I don't have much time this year.`) و خطاهای هدف (`One of my best students have many books.`, `One of my best student has a book.`, `He has very a little time.`, `We don't have very little time.`, `He has very little friends.`, `She studies a lot of.`, `I saw a lot tourists.`, `I called him much times and have many time.`) + تأیید حفظ دیسپچ `g11-1-1-*` و پایه دهم + کنترل سقف خطوط و خلوص Pure TS.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین (`۱۳۶` تست) + تست جدید `quantifiers-retrieval.test.ts` (`۶` تست) مجموعاً `۱۴۲ / ۱۴۲` تست ۱۰۰٪ سبز شدند.
- [x] تمام فایل‌ها زیر سقف مجاز (`module-types.ts = 105 ≤ 110`، `retrieval-dispatch.ts = 43 ≤ 45`، `retrieval-grade-11.ts = 34 ≤ 35`، `retrieval-quantifiers.ts = 130 ≤ 165`، `quantifiers-retrieval.test.ts = 152 ≤ 155`) و بدون ایمپورت React/DOM بوده و `compile_applet` + `lint_applet` بدون خطا عبور کردند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۱ (`2026-12-08`):**
> - **تست‌های واحد:** `142 / 142` تست در `28` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` + `src/lib/grammar-studio-upgrade.test.ts`) با `fail: 0` سبز شدند (`6` تست جدید در `quantifiers-retrieval.test.ts` شامل هر ۴ حالت `g11-1-2-one-of`، `g11-1-2-very-little`، `g11-1-2-a-lot-adverb`، `g11-1-2-times-vs-time`، ارزیابی ترکیبی `checkRetrievalSubmission` و سازگاری کامل با دیسپچ `g11-1-1-*` و پایه دهم).
> - **سقف خطوط خام (`split("\n").length`):** `module-types.ts` = `105` (`≤ 110`)، `retrieval-quantifiers.ts` = `130` (`≤ 165`)، `retrieval-grade-11.ts` = `34` (`≤ 35`)، `retrieval-dispatch.ts` = `43` (`≤ 45`، بدون افزایش خط)، `retrieval-checker.ts` = `159` (`≤ 175`، بدون تغییر)، `quantifiers-retrieval.test.ts` = `152` (`≤ 155`).
> - **خلوص معماری و بیلد/لینت:** بدون هیچ ایمپورت React/DOM در لایهٔ دامنه، بدون تغییر در `src/data/grade-11/*` و `src/components/book/grammar/*`؛ `compile_applet` (بیلد کامل) و `lint_applet` (`eslint .` با `0` خطا و `0` هشدار) هر دو با موفقیت کامل عبور کردند.

---

### قدم ۲: بستهٔ محتوای اختصاصی `grade-11:g11-1-2` (با ۲ چرخهٔ مورد ویژه) و ثبت در `grade-11-topics.ts` (`Content & Registry`)

**هدف:** تدوین کامل محتوای آموزشی مبحث `grade-11:g11-1-2` شامل هر ۵ کد خطای کنکوری با نردبان ۳پله‌ای، نقشهٔ تصمیم‌گیری ۳شاخه‌ای و جدول ۴سطری بازآموزی خالص LTR (دقیقاً کارت جمع‌بندی کنکوری سند بالادستی)، ۲ چرخهٔ ۶مرحله‌ای متوالی مورد ویژه (چهار کلید طلایی کنکوری + ۱۲ اسم با معانی دوگانهٔ ص ۲۸)، ۸ تمرین اصلی در ۳ قالب (`mcq`, `fill-blank`, `word-order`) و ۲ تقویتی + ۲ انتقالی با پوشش عین‌به‌عین **۷ تست واقعی منبع** و پذیرش معادل‌های معتبر (`a lot of / lots of / plenty of`)، بازیابی ۴بخشی و ثبت در `grade-11-topics.ts` بدون دست‌زدن به `registry.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-1-2-special-case-keys.ts` *(سقف ≤ ۱۳۵ خط؛ نهایی: `100` خط)*
  - صادرات `G11_1_2_SC_GOLDEN_KEYS: SpecialCaseModule` — **چرخهٔ ۶مرحله‌ای ۱** (`g11-1-2-sc-four-golden-keys` — خطوط ۲۱۱–۲۲۶، ۲۶۵–۲۸۷ و ۳۴۰–۳۵۰ منبع):
    - گام ۱–۳: قاعدهٔ عمومی (`a lot of` مشترک است، `much` برای غیرقابل‌شمارش و `any` در منفی/سؤال می‌آید) ↔ شرط استثنا (۴ کلید طلایی: با `years/months/weeks/days` فقط `many`؛ در جملهٔ مثبت به‌جای `much` تنها از `a lot of / lots of`؛ با `only/just` حتماً `a few/a little` و با `very` حتماً `few/little`؛ و `any` = «هر» در جملهٔ مثبت قبل از اسم مفرد قابل‌شمارش). مقایسه‌های عینی منبع (`for many years` ↔ `Not: for a lot of years`، `only a little rice` ↔ `very little time`، `It is necessary for any member of the club to come on time.`).
    - گام ۴ (تشخیص دقیق سند بالادستی — `mcq`): پر کردن ۴ کلیدواژه (`for ___ years` / `only ___ houses` / `very ___ time` / `for ___ member`) ← `many / a few / little / any` (با نگاشت دقیق گزینه‌های انحرافی به کدهای خطای `g11-1-2-much-in-positive-or-a-lot-of-years` و `g11-1-2-few-vs-a-few-and-only-very-mismatch`).
    - گام ۵ (راهنمای متمرکز): تطبیق هر جای‌خالی با کلیدواژهٔ دقیق آن (`years → many`، `only → a few`، `very → little`، `member` مفرد در جملهٔ مثبت ← `any`).
    - گام ۶ (۲ تثبیت در بافت تازه):
      - `g11-1-2-sc1-c1` (`mcq` — دقیقاً جملهٔ تثبیت سند بالادستی): `She works ___ and drinks ___ tea every day.` ← `a lot / a lot of` (`a lot of / much`, `a lot / much`, `a lot of / a lot`).
      - `g11-1-2-sc1-c2` (`mcq`): `There is only ___ sugar left, so ___ student who wants tea can use it.` ← `a little / any` (`little / any`, `a few / any`, `a little / many`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-1-2-special-case-dual.ts` *(سقف ≤ ۱۳۵ خط؛ نهایی: `95` خط)*
  - صادرات `G11_1_2_SC_DUAL_NOUNS: SpecialCaseModule` — **چرخهٔ ۶مرحله‌ای ۲** (`g11-1-2-sc-dual-meaning-nouns` — جدول ۱۲ اسم با معانی دوگانه ص ۲۸، خطوط ۳۵۴–۳۷۵):
    - گام ۱–۳: قاعدهٔ عمومی (`time, room, paper, glass, hair, work, food, play, chicken, light, iron, wood` در معنای کلی/ماده غیرقابل‌شمارش‌اند) ↔ شرط ویژه (در معنای دوم: دفعه، اتاق، روزنامه، لیوان، تار مو، اثر هنری، نمایشنامه، مرغ زنده، چراغ، اتو، جنگل — قابل‌شمارش شده و `a/an` یا `-s` و `many` می‌گیرند). مقایسهٔ `I don't have much time.` ↔ `I visited Shiraz three times.`، `made of glass` ↔ `a glass of water`، `Her hair is black.` ↔ `I found two hairs in my soup.`.
    - گام ۴ (تشخیص دقیق سند بالادستی — `mcq`): `How ___ times did you call him, and how ___ time do we have now?` ← `many / much` (`much / many`, `many / many`, `much / much`).
    - گام ۵ (راهنمای متمرکز): در اولی `times` جمع است (معنای «دفعه») ← `many`؛ در دومی `time` مفرد غیرقابل‌شمارش است (معنای «وقت») ← `much`.
    - گام ۶ (۲ تثبیت دقیق سند بالادستی در بافت تازه):
      - `g11-1-2-sc2-c1` (`mcq` — تفکیک `room` فضا در برابر اتاق): `There isn't ___ room in this small car, though the house has three big ___.` ← `much / rooms` (`many / room`, `much / room`, `many / rooms`).
      - `g11-1-2-sc2-c2` (`mcq` — تفکیک `paper` کاغذ در برابر روزنامه و `hair` موی سر در برابر تار مو): `I need some ___ to write on, and he bought two ___ and found a ___ on his jacket.` ← `paper / papers / hair` (`papers / paper / hairs`, `paper / paper / hairs`, `a paper / papers / hair`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-1-2-rules.ts` *(سقف ≤ ۱۶۵ خط؛ نهایی: `127` خط)*
  - هر ۵ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای:
    1. `g11-1-2-countable-uncountable-quantifier-swap`
    2. `g11-1-2-much-in-positive-or-a-lot-of-years`
    3. `g11-1-2-few-vs-a-few-and-only-very-mismatch`
    4. `g11-1-2-one-of-plural-verb-or-singular-noun`
    5. `g11-1-2-a-lot-before-noun-or-a-lot-of-without-noun`
  - تعریف `G11_1_2_REMEDIATION` (`triggerAfterConsecutive: 2` — تمام فرمول‌ها خالص LTR):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری):**
      1. `۱. نوع اسم (جمع قابل شمارش یا غیرقابل شمارش)`: `Plural: many / several / a few / few | Uncountable: much / a little / little / less` — نشانه: مشترک‌ها (`a lot of / lots of / plenty of / some`) هرگز قبل از مفرد قابل‌شمارش نمی‌آیند — مثال: `many friends | much money`
      2. `۲. کلیدواژه‌های تشدید و قطبیت جمله`: `only/just + a few / a little | very + few / little | positive -> a lot of` — نشانه: `few/little` جمله را منفی می‌کنند (بدون `not`) و با `years/months/days` فقط `many` می‌آید — مثال: `only a few houses | very little time`
      3. `۳. تطابق فعل کنکوری و قید a lot`: `one of + Plural + Singular V | both + Plural V | every + Sing + Sing V | Verb + a lot` — نشانه: اگر بعد از جای‌خالی اسم نیست، `of` حذف می‌شود (`a lot`) — مثال: `One of my students has... | She studies a lot.`
    - **`comparisonRows` (۴ سطر مقایسه‌ای خالص LTR — دقیقاً کارت جمع‌بندی کنکوری سند بالادستی):**
      1. `only/just + a` در برابر `very + Ø`: `only a few houses | only a little rice` ↔ `very few friends | very little time`
      2. `many` با عبارات زمانی و `a lot of` در مثبت: `for many years | drinks a lot of coffee` ↔ `NOT: for a lot of years | NOT: drinks much coffee`
      3. `one of`، `both`، `each/every` و `any`: `One of my students has | Every pencil has | any member` ↔ `Both of my brothers are (Plural Verb)`
      4. قید `a lot` در برابر `a lot of + اسم` و معنای دوگانه: `She studies a lot. | A lot of tourists` ↔ `many times (plural) | not much time (uncountable)`
    - **`reinforcementItemIds`:** `["g11-1-2-ref-1", "g11-1-2-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-1-2-items.ts` *(سقف ≤ ۱۸۵ خط؛ نهایی: `164` خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش عین‌به‌عین ۶ تست واقعی منبع + استدلال/اطمینان + پذیرش معادل‌های `a lot of / lots of / plenty of`:**
    1. `g11-1-2-q1` (`easy` · `mcq` · `textbook` — `questions-lesson-1.ts` خط ۵۱ عیناً): `A: "How ________ apples did you eat?"  B: "I ate ________ apples."` ← `many / a few` (`much / some`, `many / a little`, `a lot of / a few`).
    2. `g11-1-2-q2` (`easy` · `mcq` · `textbook` — `questions-lesson-1.ts` خط ۵۴ عیناً): `I cannot see ________ birds in the sky.` ← `any` (`much`, `a lot`, `some`).
    3. `g11-1-2-q3` (`easy` · `mcq` · `textbook` — `questions-lesson-1.ts` خط ۶۳ عیناً): `This jar holds ________ water. I will take it.` ← `a lot of` (`fewer`, `any`, `many`).
    4. `g11-1-2-q4` (`medium` · `mcq` · `textbook` — `questions-lesson-1.ts` خط ۶۷ عیناً): `We can all get on the bus. There are only ________ passengers on it now.` ← `a few` (`many`, `much`, `a little`).
    5. `g11-1-2-q5` (`medium` · `mcq` · `textbook` — `questions-lesson-1.ts` خط ۵۲ عیناً + **پرسش استدلال و اطمینان دقیق سند بالادستی**): `Gary works a lot during the day, so he has very ________ time for his family.` ← `little` (`much`, `few`, `lots of`) + پرسش استدلال: «چرا در جملهٔ `We have very little time.` (و همین جمله) گزینهٔ `little` را انتخاب کردی و نه `a little` یا `few`؟ میزان اطمینانت چقدر است؟».
    6. `g11-1-2-q6` (`medium` · `fill-blank` · `textbook` — برگرفته از مثال خط ۲۲۵ منبع + پذیرش معادل‌های معتبر + تفکیک لغزش املایی): `My brother usually drinks ___ (much / a lot of) coffee at night.` ← پذیرش `a lot of`، `lots of` و `plenty of` (`much` ← `g11-1-2-much-in-positive-or-a-lot-of-years`؛ `a lot` ← `g11-1-2-a-lot-before-noun-or-a-lot-of-without-noun`؛ `many` ← `g11-1-2-countable-uncountable-quantifier-swap`؛ لغزش تایپی مانند `a lott of` / `pleny of` ← `spelling-mistake`).
    7. `g11-1-2-q7` (`hard` · `mcq` · `textbook` — `questions-lesson-1.ts` خط ۵۹ عیناً): `We only have ________ coffee. Won't you buy ________ when you go shopping?` ← `a little / some` (`a few / some`, `a lot / much`, `a few / a little`).
    8. `g11-1-2-q8` (`hard` · `word-order` · `textbook` — برگرفته از مثال رسمی خط ۳۱۱ منبع با تلهٔ `one of + جمع + فعل مفرد`): مرتب‌سازی `One of my best students has many story books.` با بانک واژه `["has", "One of", "many story books.", "my best students"]` (پذیرش با و بدون `.` و نگاشت خطای چیدمان به `g11-1-2-one-of-plural-verb-or-singular-noun`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-1-2-extra-items.ts` *(سقف ≤ ۱۱۵ خط؛ نهایی: `84` خط)*
  - ۲ تمرین تقویتی پس از بازآموزی:
    - `g11-1-2-ref-1` (`medium` · `mcq` · `textbook` — پوشش عین‌به‌عین `questions-lesson-1.ts` خط ۶۰): `There is only ________ water in the glass. Please give me some more.` ← `a little` (`many`, `much`, `a few`).
    - `g11-1-2-ref-2` (`medium` · `fill-blank` · `textbook` — تطابق `one of + جمع + فعل مفرد` و قید `a lot`، برگرفته از خطوط ۳۱۱ و ۲۹۹): `One of my best students ___ (have) many books and studies ___ (a lot / a lot of).` ← `has / a lot` (پذیرش `has, a lot`؛ نگاشت `have / a lot` به `g11-1-2-one-of-plural-verb-or-singular-noun` و `has / a lot of` به `g11-1-2-a-lot-before-noun-or-a-lot-of-without-noun`).
  - ۲ تمرین انتقالی:
    - `g11-1-2-tr-1` (`medium` · `mcq` · `textbook` — برگرفته از خطوط ۳۲۳ و ۳۳۵ منبع، پوشش `both` + `every`): `Both of my brothers ___ doctors, and every pencil in his case ___ a different color.` ← `are / has` (`is / has`, `are / have`, `is / have`).
    - `g11-1-2-tr-2` (`hard` · `mcq` · `textbook` — پوشش عین‌به‌عین `questions-lesson-1.ts` خط ۶۲): `I wonder how Jack is. I haven't seen him for ________.` ← `a few months` (`few month`, `few months`, `a few month`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-1-2.ts` *(سقف ≤ ۱۶۵ خط؛ نهایی: `125` خط)*
  - `bookId: "grade-11"`, `lessonId: "g11-1-2"`, `lessonNumber: 1`.
  - **پیش‌نیازها:** `g11-1-1` (تشخیص اسامی قابل‌شمارش و غیرقابل‌شمارش) و `l2-g1` (صفت عالی برای `one of the best`).
  - **بررسی تشخیصی ۲سؤالی آغازین دقیق سند بالادستی:**
    1. در دو جملهٔ `There are ___ students in the class, so the class cannot start.` و `They have lived in Rasht for ___ years.` کدام گزینه‌ها درست‌اند؟ (`few / many`)
    2. در جملهٔ `One of my best students ___ (has / have) many books.` چرا فعل مفرد (`has`) می‌آید؟
  - **۱۱ مثال عینی منبع (`origin: "textbook"`) + ۲ جفت مثال تکمیلی معانی دوگانه (`origin: "supplementary"`).**
  - **`specialCases`:** `[G11_1_2_SC_GOLDEN_KEYS, G11_1_2_SC_DUAL_NOUNS]` (هر دو چرخهٔ ۶مرحله‌ای متوالی!).
  - **راهنمای ایمن مسیر ابهام (`ambiguousFallbackFa`):** دقیقاً ۴ گام تشخیص سند بالادستی: (۱) اسم قابل‌شمارش جمع، مفرد یا غیرقابل‌شمارش است؟ (۲) جمله مثبت است یا منفی/سؤالی؟ (۳) آیا کلیدواژهٔ `only / very / one of / both / every / years` هست؟ (۴) آیا بلافاصله بعد از جای‌خالی اسم وجود دارد؟
  - **پیکربندی تمرین بازیابی بعدی (`retrievalPrompt` — ۴بخشی سند بالادستی):**
    1. `g11-1-2-ret-one-of` (`g11-1-2-one-of`): جملهٔ تازه با `One of + اسم جمع + فعل مفرد`.
    2. `g11-1-2-ret-very-little` (`g11-1-2-very-little`): جملهٔ تازه با `very little + اسم غیرقابل‌شمارش` (بدون `not`).
    3. `g11-1-2-ret-a-lot` (`g11-1-2-a-lot-adverb`): جملهٔ تازه با قید `a lot` (بدون `of` و بدون اسم).
    4. `g11-1-2-ret-times` (`g11-1-2-times-vs-time`): جملهٔ مقایسه‌ای با `many times` (دفعه) در برابر `much time` (وقت).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 6, minDistinctFormats: 3, requireSpecialCase: true }` (دقیقاً مطابق معیار سند بالادستی: حداقل ۶ پاسخ درست شامل هر ۳ سطح/قالب + گذراندن هر ۲ چرخهٔ مورد ویژه؛ معادل تسلط دائمی نیست).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-11-topics.ts` *(سقف ≤ ۱۵ خط؛ از `11` به `13` خط)*
  - افزودن `G11_1_2_TOPIC` به `GRADE_11_TOPICS` (بدون هیچ تغییری در `registry.ts` روی `40` خط).
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g11-1-2.test.ts` *(سقف ≤ ۱۸۵ خط؛ نهایی: `183` خط)* + ویرایش کمینهٔ ۱۲ فایل تست پیشین (`v1-r1.test.ts` تا `v1-l4-g3.test.ts` و `g11-1-1.test.ts` برای انتقال آزمون مبحث ثبت‌نشده از `grade-11:g11-1-2` به `grade-11:g11-1-3`).
  - آزمون رجیستری کامل `۱۳` مبحث (`۱۱` پایه دهم + `g11-1-1` + `g11-1-2`) و ایزوله‌بودن `grade-11:g11-1-3`، تطابق عین‌به‌عین **۸ تست واقعی منبع** با `QUESTIONS_LESSON_1`، تفکیک ۱۱ مثال منبع و ۲ جفت تکمیلی، شلیک دقیق هر ۵ کد خطا + پذیرش معادل‌های `a lot of / lots of / plenty of` + تفکیک `spelling-mistake`، اجرای سرتاسری جلسه با بازآموزی ۳شاخه‌ای/۴سطری خالص LTR، هر **۲ چرخهٔ ۶مرحله‌ای** متوالی مورد ویژه، بازیابی ۴بخشی و کنترل خودکار سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] تمام فایل‌های تست واحد (`۲۹` فایل تست، مجموعاً `۱۴۷ / ۱۴۷` تست) ۱۰۰٪ سبز شدند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام ندارد (`registry.ts = 40 ≤ 50`، `grade-11-topics.ts = 13 ≤ 15`، `retrieval-dispatch.ts = 43 ≤ 45`، `module-types.ts = 105 ≤ 110`) و `src/data/grade-11/*` دست‌نخورده باقی ماند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۲ (`2026-12-08`):**
> - **تست‌های واحد:** `147 / 147` تست در `29` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` + `src/lib/grammar-studio-upgrade.test.ts`) با `fail: 0` سبز شدند (`5` تست جدید در `g11-1-2.test.ts` شامل رجیستری `13` مبحث و ایزولاسیون `grade-11:g11-1-3`، تطابق عین‌به‌عین `8` تست واقعی منبع در `QUESTIONS_LESSON_1`، تطابق `11` مثال منبع + `2` جفت تکمیلی، شلیک هر `5` کد خطا با پذیرش `a lot of / lots of / plenty of` و تفکیک `a lott of` / `pleny of` → `spelling-mistake`، اجرای سرتاسری جلسه با بازآموزی ۳شاخه‌ای/۴سطری خالص LTR، هر ۲ چرخهٔ ۶مرحله‌ای متوالی مورد ویژه و بازیابی ۴تله‌ای).
> - **سقف خطوط خام (`split("\n").length`):** `g11-1-2-special-case-keys.ts` = `100` (`≤ 135`)، `g11-1-2-special-case-dual.ts` = `95` (`≤ 135`)، `g11-1-2-rules.ts` = `127` (`≤ 165`)، `g11-1-2-items.ts` = `164` (`≤ 185`)، `g11-1-2-extra-items.ts` = `84` (`≤ 115`)، `g11-1-2.ts` = `125` (`≤ 165`)، `grade-11-topics.ts` = `13` (`≤ 15`)، `registry.ts` = `40` (`≤ 50`، بدون تغییر)، `g11-1-2.test.ts` = `183` (`≤ 185`).
> - **خلوص معماری و بیلد/لینت:** خلوص ۱۰۰٪ LTR در تمام فرمول‌های بازآموزی، بدون هیچ ایمپورت React/DOM، بدون تغییر در `src/data/grade-11/*` و `src/components/book/grammar/*`؛ `compile_applet` (بیلد کامل) و `lint_applet` (`eslint .` با `0` خطا و `0` هشدار) هر دو با موفقیت کامل عبور کردند.

---

### قدم ۳: گسترش گارد استقلال استور پایه یازدهم و دروازهٔ سقف خطوط (`Integration Guard`)

**هدف:** بدون هیچ تغییری در `src/components/book/grammar/*` و بدون دست‌زدن به `src/lib/grammar-studio-upgrade.test.ts` (ثابت روی `185` خط)، تضمین استقلال ذخیره‌سازی `practiceProgressByBook["grade-11"]["g11-1-2"]` در `vision_grammar_studio_v2` از `grade-11:g11-1-1`، کل کتاب `vision-one` و `completedByBook["grade-11"]` و افزودن تمام فایل‌های جدید `g11-1-2` و `retrieval-grade-11.ts` به دروازهٔ خودکار سقف خطوط و خلوص Pure TS.

**فایل‌های ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش:** `src/lib/grammar-practice/__tests__/grade-11-studio-guard.test.ts` *(سقف ≤ ۱۴۵ خط؛ نهایی: `112` خط)*
  - افزودن تست استقلال `practiceProgressByBook["grade-11"]["g11-1-2"]`:
    - ذخیره و نرمال‌سازی پیشرفت `grade-11:g11-1-2` هیچ تأثیری روی `practiceProgressByBook["grade-11"]["g11-1-1"]`، `practiceProgressByBook["vision-one"]["l4-g3"]` و `completedByBook["grade-11"]` نمی‌گذارد.
    - حذف `grade-11:g11-1-2` پیشرفت `g11-1-1` و `vision-one` را حفظ می‌کند.
  - افزودن `retrieval-grade-11.ts` (`≤ ۳۵`)، `retrieval-quantifiers.ts` (`≤ ۱۶۵`) و هر ۶ فایل `g11-1-2*.ts` (`g11-1-2-special-case-keys.ts`، `g11-1-2-special-case-dual.ts`، `g11-1-2-rules.ts`، `g11-1-2-items.ts`، `g11-1-2-extra-items.ts`، `g11-1-2.ts`) به دروازهٔ خودکار سقف خطوط (`≤ ۱۹۰`) و نبود ایمپورت React/DOM، همراه با حفظ قفل `grammar-studio-upgrade.test.ts === 185`.

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد (`۱۴۷ / ۱۴۷` در `۲۹` فایل)، `compile_applet` و `lint_applet` با `0` خطا و `0` هشدار عبور کردند.
- [x] هیچ کامپوننت UI تغییر نکرد و `grammar-studio-upgrade.test.ts` دقیقاً روی `185` خط ثابت ماند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۳ (`2026-12-08`):**
> - **تست‌های واحد:** `147 / 147` تست در `29` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` + `src/lib/grammar-studio-upgrade.test.ts`) با `fail: 0` سبز شدند.
> - **سقف خطوط و قفل‌ها:** `grade-11-studio-guard.test.ts` = `112` خط (`≤ 145`)، `src/lib/grammar-studio-upgrade.test.ts` دست‌نخورده دقیقاً روی `185` خط؛ تمام فایل‌های پایه یازدهم (`retrieval-grade-11.ts` = `34`، `retrieval-quantifiers.ts` = `130`، هر ۶ فایل `g11-1-2*.ts` زیر سقف مجاز و بدون ایمپورت React/DOM) توسط دروازهٔ خودکار تأیید شدند.
> - **خلوص معماری و بیلد/لینت:** بدون هیچ تغییری در `src/data/grade-11/*` و `src/components/book/grammar/*`؛ `compile_applet` (بیلد کامل) و `lint_applet` (`eslint .` با `0` خطا و `0` هشدار) هر دو با موفقیت کامل عبور کردند.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری دومین مبحث پایه یازدهم (`grade-11:g11-1-2`) در مرورگر واقعی Chromium (دسکتاپ `1280×800` تم روشن و تیره + موبایل `390×844`) در هر دو نمای «گرامر» (`/?book=grade-11&view=grammar`) و تب «گرامر» درس ۱ در بخش «فهرست» (راست‌چینی کامل RTL)، تأیید کارکرد دقیق هر ۵ کد خطا، بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR، هر **۲ چرخهٔ ۶مرحله‌ای** متوالی مورد ویژه، بازیابی ۴تله‌ای، ماندگاری پس از ریلود، ایزوله‌بودن `grade-11:g11-1-3`، تأیید بیلد/لینت و تیک زدن ردیف `g11-1-2` در سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام ۲۹ فایل تست واحد (`۱۴۷ / ۱۴۷`) با `fail: 0`.
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های ایجاد/ویرایش‌شده (`registry.ts = 40 ≤ 50`، `grade-11-topics.ts = 13 ≤ 15`، `retrieval-dispatch.ts = 43 ≤ 45`، `retrieval-checker.ts = 159 ≤ 175`، `module-types.ts = 105 ≤ 110`) و دست‌نخوردگی `src/data/grade-11/*` و `src/components/book/grammar/*`.
  - [x] اجرای هم‌زمان `compile_applet` و `lint_applet` با `0` خطا و `0` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-11&view=grammar` ← باز کردن `#grammar-g11-1-2` و تأیید هم‌زیستی مستقل با `#grammar-g11-1-1` (نشان `تمرین گذرانده شد`) و ایزوله‌بودن `#grammar-g11-1-3` (بدون پنل تمرین).
  - [x] بررسی تب «گرامر» درس ۱ (`Understanding People`) از بخش «فهرست» برای پایه یازدهم و تأیید راست‌چینی کامل RTL (`cardDir: "rtl"`, `asideX: 804 > cardX: 24`)، نمایش هر دو کارت `g11-1-1` و `g11-1-2` با نشان `تمرین گذرانده شد` و سرریز افقی `0px`.
  - [x] عبور کامل از جریان `#grammar-g11-1-2`:
    - بررسی تشخیصی ۲سؤالی آغازین (`few / many` و `has`) ← ورود به تمرین‌ها.
    - حل `q1..q5` (شامل ثبت استدلال و اطمینان روی `q5` — `very little time`).
    - آزمون جای‌خالی `q6` (`a lott of` ← `نکتهٔ املایی (نه خطای گرامری)`، سپس ۲ خطای `much` ← فعال‌سازی **کارت بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR** با ۱۴ بلوک LTR و `0` کاراکتر فارسی درون بلوک‌های LTR ← حل `ref-1` و `ref-2`).
    - حل `q7` (`a little / some`) و `q8` (مرتب‌سازی `One of my best students has many story books.`).
    - عبور کامل از **هر ۲ چرخهٔ ۶مرحله‌ای متوالی استثنای منبع** (چرخهٔ ۱: چهار کلید طلایی کنکوری + چرخهٔ ۲: ۱۲ اسم با معانی دوگانهٔ ص ۲۸، هر دو همراه با خطای عمدی در گام ۴ ← راهنمای متمرکز گام ۵ ← اصلاح ← ۲ تثبیت گام ۶).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` همراه با یادآوری `این مرحله به معنای تسلط دائمی نیست`.
    - تست بازیابی ۴تله‌ای (`One of my best students has many books.` · `Gary has very little time for his family.` · `She studies a lot every evening.` · `I visited Shiraz many times, but I don't have much time this year.`) و مشاهدهٔ تمام چک‌های ساختاری سبز آفلاین.
    - ریلود کامل صفحه در تم تیره و تأیید ماندگاری `practiceProgressByBook["grade-11"]["g11-1-2"].passed === true` در `vision_grammar_studio_v2`، حفظ `g11-1-1` و `vision-one:l4-g3`، خالی ماندن `completedByBook["grade-11"]` و نمایش `تمرین گذرانده شد` در هدر `#grammar-g11-1-2`.
  - [x] بررسی بصری ۵ اسکرین‌شات دسکتاپ (روشن و تیره، نمای گرامر + تب گرامر فهرست) و موبایل `390×844`: خوانایی کامل RTL/LTR خالص، سرریز افقی `0px` و `0` خطای JS/React در کنسول.
- [x] **به‌روزرسانی وضعیت پوشش (پایه یازدهم `۲ / ۹`):**
  - [x] ردیف `g11-1-2` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) تیک زده شد و وضعیت آن به `تمرین و بازخورد اضافه شد` تغییر یافت.
  - [x] گزارش کامل ممیزی زیر هر ۴ قدم همین نقشهٔ راه ثبت شد.

> **نتیجهٔ ممیزی و راستی‌آزمایی نهایی قدم ۴ (`2026-12-08`):**
> - **تست‌های خودکار، بیلد و لینت:** `147 / 147` تست در `29` فایل (`fail: 0`)، `compile_applet` (بیلد کامل بدون خطا) و `lint_applet` (`eslint .` با `0` خطا و `0` هشدار) سبز شدند؛ تمام فایل‌ها زیر سقف `≤ 190` خط خام، `src/lib/grammar-studio-upgrade.test.ts` ثابت روی `185` خط و `src/data/grade-11/*` و `src/components/book/grammar/*` کاملاً دست‌نخورده باقی ماندند.
> - **ممیزی مرورگر زنده Chromium (دسکتاپ `1280×800` روشن/تیره + موبایل `390×844`):**
>   - هم‌زیستی مستقل `#grammar-g11-1-1` (`تمرین گذرانده شد`) و ایزولاسیون کامل `#grammar-g11-1-3` (بدون پنل تمرین تطبیقی) تأیید شد.
>   - کل جریان `#grammar-g11-1-2` شامل تشخیصی ۲سؤالی، `q1..q5` (با استدلال/اطمینان روی `q5`)، تشخیص لغزش املایی `a lott of` ← `نکتهٔ املایی (نه خطای گرامری)`، کارت بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR (`14` بلوک LTR با `0` کاراکتر فارسی)، `ref-1`/`ref-2`/`q7`/`q8` (مرتب‌سازی)، هر ۲ چرخهٔ ۶مرحله‌ای متوالی مورد ویژه (با گام ۵ و ۲ تثبیت)، بنر پایان و یادآوری عدم تسلط دائمی، و بررسی ساختاری آفلاین هر ۴ جملهٔ بازیابی با موفقیت اجرا و بررسی بصری شد (`g11_1_2_remediation_light.png` و `g11_1_2_completed_light.png`).
>   - پس از ریلود کامل در تم تیره (`g11_1_2_dark_reloaded.png`)، ماندگاری `practiceProgressByBook["grade-11"]["g11-1-2"].passed === true` همراه با حفظ `grade-11:g11-1-1` و `vision-one:l4-g3` و خالی ماندن `completedByBook["grade-11"]` تأیید شد.
>   - در تب «گرامر» درس ۱ (`Understanding People`) از بخش «فهرست» (`g11_1_2_toc_grammar_rtl.png`)، راست‌چینی کامل RTL (`cardDir: "rtl"`, `asideX: 804 > cardX: 24`)، حضور هر دو نشان `تمرین گذرانده شد` برای `g11-1-1` و `g11-1-2` و سرریز افقی `0px` تأیید شد.
>   - در نمای موبایل `390×844` (`g11_1_2_mobile_390.png`) سرریز افقی دقیقاً `0px` و در کل ممیزی تعداد خطاهای JS/React در کنسول دقیقاً `0` بود.
> - **سند جامع:** ردیف `g11-1-2` در `grammar-teaching-system-master-plan.md` به `تمرین و بازخورد اضافه شد` به‌روزرسانی شد (پیشرفت پایه یازدهم: `۲ / ۹`).
