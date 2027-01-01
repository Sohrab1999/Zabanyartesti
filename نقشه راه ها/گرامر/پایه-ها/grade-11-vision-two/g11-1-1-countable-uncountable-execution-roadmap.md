# نقشهٔ راه اجرایی مبحث `[g11-1-1]` — اسامی قابل شمارش و غیرقابل شمارش (`Countable & Uncountable Nouns`)

> **پایه / کتاب / درس:** پایه یازدهم · `grade-11` (Vision 2) · درس ۱ — **نخستین مبحث پایه یازدهم (`۱ / ۹`)**  
> **شناسهٔ مبحث:** `g11-1-1` (کلید سراسری رجیستری: `grade-11:g11-1-1`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۷ (`2026-12-08`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md)  
> - [`../grade-11__g11-1-1_to_g11-3-3.md`](../grade-11__g11-1-1_to_g11-3-3.md) *(خطوط ۹ تا ۷۸)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** تکمیل ۱۰۰٪ پایه دهم (`۱۱ / ۱۱` مبحث در [`../grade-10-vision-one/`](../grade-10-vision-one/)) شامل موتور تمرین تطبیقی، نمودار تصمیم‌گیری ۳شاخه‌ای بازآموزی، چرخهٔ ۶مرحله‌ای مورد ویژه (`SpecialCaseCycle`)، دیسپچ سبک `retrieval-dispatch.ts`، استور مستقل چندکتابی `practiceProgressByBook[bookId][lessonId]` و UI یکپارچهٔ RTL (در هر دو نمای «گرامر» و تب «گرامر» بخش «فهرست»)  
> **وضعیت اجرا:** تکمیل‌شده ✅ (`۴ / ۴` قدم تکمیل‌شده — نخستین مبحث پایه یازدهم `۱ / ۹`)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
2. **دست‌نخوردگی کامل منابع پایه یازدهم:** فایل‌های `src/data/grade-11/grammar.ts` (خطوط ۲۹–۱۴۰)، `src/data/grade-11/questions-lesson-1.ts`، `src/data/grade-11/questions-comprehensive.ts` و `src/data/grade-11/quiz-seed.ts` به هیچ وجه تغییر داده نمی‌شوند.
3. **مدیریت دقیق منابع، ۵ تست واقعی و اصلاح آموزشی نقص سطر ۵۵ منبع:**
   - **پوشش عین‌به‌عین ۵ تست واقعی منبع در `g11-1-1`:** تمام ۵ تست مستقیم این مبحث در بانک سؤالات پایه یازدهم عیناً با `origin: "textbook"` در تمرین‌ها پوشش داده می‌شوند:
     1. `questions-lesson-1.ts` خط ۵۳ (`He had three useful ________ information to tell me.` ← `pieces of`).
     2. `questions-lesson-1.ts` خط ۵۵ (`There ________ on the roads this morning.` ← `was much traffic`).
     3. `questions-lesson-1.ts` خط ۵۶ (`For the picnic, my friend and I took some ________.` ← `fruit, bread and eggs`).
     4. `questions-lesson-1.ts` خط ۶۵ (`Yesterday we had some ________ and I went to the bakery to buy three ________.` ← `guests / loaves of bread`).
     5. `questions-comprehensive.ts` خط ۴۲ (`What has your father bought? → ________ (تصویر سؤال: کیسه‌ای برنج)` ← `He has bought a bag of rice.`).
   - **حفاظت آموزشی در برابر نقص جدول منبع (خط ۵۵ `grade-11/grammar.ts`):** در ردیف پنجم جدول «معرف‌های قبل از اسم مفرد قابل شمارش» نوشته شده `صفت ← red pen`. بدون تغییر دادن فایل منبع، در تمرین‌ها، راهنماها و بازآموزی `g11-1-1` هرگز صفت به‌عنوان جایگزین معرف آموزش داده نمی‌شود و صراحتاً آموزش و سنجش می‌شود که `I have red pen.` نادرست و `I have a red pen.` درست است (`g11-1-1-bare-singular-countable`).
   - **تفکیک شفاف ۷ مثال رسمی منبع در برابر ۳ مثال تکمیلی:** هر ۷ جملهٔ رسمی خطوط ۶۲، ۹۰–۹۳، ۱۲۰ و ۱۳۶ (`I have pen. → I have a pen.`، `Raman is drinking a glass of milk now.`، `He drank three glasses of milk last night.`، `My father bought one kilo of meat yesterday.`، `He didn't buy two kilos of meat yesterday.`، `There is a lot of snow on the street.`، `Sadly, there isn't any good news about your son and his terrible car accident.`) با `origin: "textbook"` و ۳ مثال تکمیلی سند بالادستی (`She gave me a piece of good advice.`، `Physics is my favorite subject.`، `We bought two loaves of bread.`) با `origin: "supplementary"` جدا می‌شوند.
4. **بهره‌برداری بدون تغییر از زیرساخت UI موجود (Zero UI Churn) + انضباط خالص LTR:**
   - چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع (تلهٔ شمارش‌پذیری فارسی/انگلیسی + ۶ اسم به‌ظاهر جمع با فعل مفرد `news, mathematics, physics, economics, gymnastics, mumps` در خطوط ۹۹ و ۱۲۴–۱۳۷) مستقیماً روی `SpecialCaseCycle` و کارت بازآموزی ۳شاخه‌ای + جدول ۳سطری روی `RemediationCard` رندر می‌شوند؛ هیچ تغییری در `src/components/book/grammar/*` لازم نیست.
   - **قانون خلوص LTR:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn` و `rightFormulaEn` در `g11-1-1-rules.ts` باید منحصراً انگلیسی/ASCII (بدون هیچ کاراکتر فارسی درون کادر `dir="ltr"`) باشند.
5. **پوشش کامل هر ۴ کد خطای سند بالادستی + تفکیک لغزش املایی:**
   - `g11-1-1-pluralizing-uncountable`: جمع بستن یا گذاشتن `a/an` قبل از غیرقابل‌شمارش‌های دام‌دار (`informations`, `advices`, `homeworks`, `furnitures`, `traffics`, `breads`, `a bread`, `a news`, `an advice`).
   - `g11-1-1-plural-verb-with-uncountable-or-news`: آوردن فعل جمع (`are / were / have`) برای اسم غیرقابل‌شمارش یا ۶ اسم `-s`-دار مفرد (`There are a lot of snow`, `were much traffic`, `The news are`, `Physics are`).
   - `g11-1-1-bare-singular-countable`: آوردن اسم مفرد قابل‌شمارش بدون معرف (شامل تلهٔ صفت تنها مانند `I have pen.`, `I have red pen.`, `He bought red car.`).
   - `g11-1-1-pluralizing-noun-instead-of-measure-unit`: جمع بستن اسم غیرقابل‌شمارش به‌جای واحد شمارش یا جمع نبستن واحد (`three glass of milks`, `two kilo of meats`, `three loaf of bread`, `two piece of advices`).
   - در تمرین‌های جای‌خالی (`glasses of milk`, `loaves of bread`), خطای ساختاریِ واحد شمارش (`glass of milks` / `loaf of breads`) دقیقاً به `g11-1-1-pluralizing-noun-instead-of-measure-unit` می‌رود، اما لغزش تایپی ساده (`glases of milk` / `loavs of bread`) به مسیر `spelling-mistake` هدایت می‌شود.
6. **مقیاس‌پذیری تمیز رجیستری و گاردهای تست برای پایه یازدهم (`≤ ۱۹۰` خط خام و حفظ سقف‌های legacy):**
   - چون `src/lib/grammar-practice/registry.ts` اکنون `49` خط است و تست‌های پیشین سقف `≤ ۵۰` خط روی آن دارند، در قدم ۲ دو بشکهٔ سبک کتاب‌محور (`topics/vision-one-topics.ts` ≤ ۲۵ خط و `topics/grade-11-topics.ts` ≤ ۱۵ خط) ایجاد می‌شوند تا `registry.ts` به حدود **`34` خط (`≤ ۵۰`)** کاهش یابد و برای تمام ۹ مبحث پایه یازدهم و ۷۹ مبحث کل کتاب‌ها بدون رشد خطی مقیاس‌پذیر شود.
   - `src/lib/grammar-studio-upgrade.test.ts` (اکنون `185` خط) دست‌نخورده می‌ماند و گارد استقلال استور و سقف خطوط پایه یازدهم در فایل اختصاصی `src/lib/grammar-practice/__tests__/grade-11-studio-guard.test.ts` (`≤ ۱۱۰` خط) قرار می‌گیرد.
   - `module-types.ts` از `103` به `104` خط (`≤ ۱۱۰`)، `retrieval-dispatch.ts` از `41` به `43` خط (`≤ ۴۵`)، و `retrieval-checker.ts` بدون تغییر روی `159` خط (`≤ ۱۷۵`) باقی می‌ماند.
7. **نقطهٔ آغاز پایه یازدهم (`۱ / ۹`) و انتقال ایزولاسیون به `grade-11:g11-1-2`:**
   - پیشرفت `grade-11:g11-1-1` در `practiceProgressByBook["grade-11"]["g11-1-1"]` مستقل از کل پایه دهم (`vision-one`) و `completedByBook["grade-11"]` ذخیره می‌شود.
   - آزمون ایزولاسیون مبحث ثبت‌نشده در ۱۱ فایل تست پایه دهم (`v1-r1.test.ts` تا `v1-l4-g3.test.ts`) از `("grade-11", "g11-1-1")` به مبحث بعدی پایه یازدهم `("grade-11", "g11-1-2")` منتقل می‌گردد.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── module-types.ts                                        (قدم ۱ — ویرایش کمینه: افزودن ۲ حالت g11-1-1-* در RetrievalTargetTense؛ 104 ≤ 110 خط)
    ├── retrieval-countable-uncountable.ts                     (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۳ عبارت واحد شمارش جمع + ۱ جمله با news/mathematics)
    ├── retrieval-dispatch.ts                                  (قدم ۱ — ویرایش کمینه: ثبت پیشوند "g11-1-1-" در PREFIX_CHECKERS؛ 43 ≤ 45 خط)
    ├── registry.ts                                            (قدم ۲ — بازآرایی مقیاس‌پذیر با بشکه‌های کتاب‌محور؛ از 49 به ~34 ≤ 50 خط)
    ├── topics/
    │   ├── vision-one-topics.ts                               (قدم ۲ — ایجاد: تجمیع ۱۱ مبحث پایه دهم VISION_ONE_TOPICS؛ ≤ 25 خط)
    │   ├── grade-11-topics.ts                                 (قدم ۲ — ایجاد: تجمیع مباحث پایه یازدهم GRADE_11_TOPICS با G11_1_1_TOPIC؛ ≤ 15 خط)
    │   ├── g11-1-1-special-case.ts                            (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای تلهٔ فارسی/انگلیسی و ۶ اسم -sدار مفرد خطوط ۹۹ و ۱۲۴–۱۳۷)
    │   ├── g11-1-1-rules.ts                                   (قدم ۲ — ایجاد: ۴ کد خطای g11-1-1، نردبان ۳پله‌ای، نقشهٔ ۳شاخه‌ای و جدول ۳سطری بازآموزی خالص LTR)
    │   ├── g11-1-1-items.ts                                   (قدم ۲ — ایجاد: ۸ تمرین اصلی در ۳ قالب + پوشش ۵ تست واقعی منبع + تلهٔ خط ۵۵ + استدلال/اطمینان)
    │   ├── g11-1-1-extra-items.ts                             (قدم ۲ — ایجاد: ۲ تمرین تقویتی ۸ کلمهٔ پرتله/۶ اسم -sدار + ۲ تمرین انتقالی)
    │   └── g11-1-1.ts                                         (قدم ۲ — ایجاد: متادیتا، تشخیصی ۲سؤالی، ۷ مثال منبع + ۳ تکمیلی، بازیابی ۲بخشی، معیار ۶ پاسخ)
    └── __tests__/
        ├── countable-uncountable-retrieval.test.ts            (قدم ۱ — ایجاد: تست بررسی‌کنندهٔ بازیابی g11-1-1 و کنترل سقف ≤ ۱۹۰/≤ ۱۱۰/≤ ۴۵ خط)
        ├── g11-1-1.test.ts                                    (قدم ۲ — ایجاد: تست ۵ تست واقعی، ۷ مثال منبع، ۴ کد خطا، چرخهٔ ۶مرحله‌ای، بازآموزی LTR و سقف خطوط)
        ├── v1-r1.test.ts .. v1-l4-g3.test.ts                  (قدم ۲ — ویرایش کمینه در ۱۱ فایل: انتقال آزمون مبحث ثبت‌نشده به grade-11:g11-1-2)
        └── grade-11-studio-guard.test.ts                      (قدم ۳ — ایجاد: گارد استقلال استور grade-11 از vision-one و completedByBook + سقف خطوط فایل‌های پایه ۱۱)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | بررسی‌کنندهٔ ساختاری آفلاین بازیابی واحدهای شمارش و `news / mathematics` + ثبت دیسپچ | Domain / Pure Logic | `retrieval-countable-uncountable.ts`، ویرایش کمینهٔ `module-types.ts` و `retrieval-dispatch.ts` + تست واحد | زیرساخت پایه ۱۰ | انجام شد ✅ |
| **قدم ۲** | بستهٔ محتوای `grade-11:g11-1-1`، بازآرایی کتاب‌محور رجیستری و تست‌های واحد | Content / Registry | `g11-1-1-*.ts`، `vision-one-topics.ts`، `grade-11-topics.ts`، `registry.ts` (`40` خط) + `g11-1-1.test.ts` | قدم ۱ | انجام شد ✅ |
| **قدم ۳** | گارد استقلال استور چندکتابی پایه یازدهم و کنترل خودکار سقف خطوط (بدون تغییر UI) | Integration / Guard | `grade-11-studio-guard.test.ts` (`92` خط؛ تضمین استقلال `grade-11:g11-1-1` از `vision-one` و `completedByBook`) | قدم ۱ و ۲ | انجام شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (نمای گرامر + تب گرامر فهرست، روشن/تیره/موبایل) و سند جامع | QA / Verification | ممیزی زنده روی `#grammar-g11-1-1` و تأیید ایزولاسیون `g11-1-2`، RTL/LTR، Lint/Build، تست‌ها و سند جامع | قدم ۳ | انجام شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** بررسی‌کنندهٔ ساختاری آفلاین بازیابی مبحث `g11-1-1` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای `grade-11:g11-1-1` و ثبت مقیاس‌پذیر در رجیستری (`Content & Registry`)
- [x] **قدم ۳:** گارد استقلال استور پایه یازدهم و دروازهٔ سقف خطوط (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: بررسی‌کنندهٔ ساختاری آفلاین بازیابی واحدهای شمارش و `news / mathematics` (`Domain Extensions`)

**هدف:** پیاده‌سازی بررسی‌کنندهٔ کاملاً آفلاین و قاعده‌محور برای تمرین بازیابی ۲بخشی سند بالادستی در `grade-11:g11-1-1`: (۱) ساخت ۳ عبارت با واحد شمارش جمع از جدول ۱۸گانهٔ منبع (`two/three/four/... + glasses/kilos/loaves/pieces/bars/jars/bottles/cups/packets/bags/cartons/sheets/slices/cans/tubes/boxes/bowls/drops + of + uncountable noun`) بدون جمع بستن اسم غیرقابل‌شمارش، و (۲) نوشتن یک جملهٔ کامل و صحیح با `news` یا یکی از ۶ اسم به‌ظاهر جمع جدول ص ۲۴ (`mathematics, physics, economics, gymnastics, mumps`) همراه با فعل مفرد (`is / isn't / was / wasn't / has / hasn't / becomes / seems / helps`).

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/module-types.ts` *(سقف سخت ≤ ۱۱۰ خط؛ نهایی: `104` خط)*
  - افزودن یک سطر به اتحاد `RetrievalTargetTense`:
    `"g11-1-1-measure-units" | "g11-1-1-news-singular-verb"`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-countable-uncountable.ts` *(سقف ≤ ۱۶۰ خط؛ نهایی: `140` خط)*
  - تابع خالص `checkCountableUncountableRetrievalSentence(sentence, lower, field, disclaimerFa)`:
    1. **`g11-1-1-measure-units` (بخش ۱ — ساخت ۳ عبارت با واحد شمارش جمع از جدول ۱۸گانهٔ ص ۲۲):**
       - چک ۱: وجود دست‌کم ۳ عبارت معتبر با الگوی «عددِ بزرگ‌تر از ۱ (رقمی `2..99` یا واژه‌ای `two..ten` / `several` / `many`) + واحد شمارش جمع (`kilos, loaves, pieces, packets, cartons, glasses, cans, jars, bowls, bottles, drops, cups, bags, sheets, slices, tubes, boxes, bars`) + `of` + اسم غیرقابل‌شمارش از ۹ دستهٔ منبع (`milk, meat, bread, advice, information, water, tea, coffee, sugar, rice, soap, chocolate, jam, paper, cheese, cake, soup, butter, oil, toothpaste, wood, salt, flour, snow, honey, juice`)».
       - چک ۲: نبود خطای جمع بستن اسم غیرقابل‌شمارش (`milks, meats, breads, advices, informations, waters, rices, sugars, soaps, chocolates, jams, papers, cheeses, butters, toothpastes, furnitures, homeworks, traffics`) و نبود واحد شمارش مفرد پس از عدد جمع (`three glass of` / `two kilo of` / `three loaf of` / `two piece of`).
       - چک ۳: پوشش حداقل ۳ واحد شمارش مختلف (یا ۳ عبارت جداشده با ویرگول/نقطه‌ویرگول/خط جدید) به‌صورت خوانا.
    2. **`g11-1-1-news-singular-verb` (بخش ۲ — جملهٔ صحیح با `news / mathematics / physics / economics / gymnastics / mumps` + فعل مفرد):**
       - چک ۱: وجود یکی از ۶ اسم جدول ص ۲۴ (`news`, `mathematics`, `physics`, `economics`, `gymnastics`, `mumps`) همراه با فعل مفرد (`there is / isn't / was / wasn't` یا پس از فاعل `is / isn't / was / wasn't / has / hasn't / seems / becomes / looks / sounds`).
       - چک ۲: نبود فعل جمع (`there are / aren't / were / weren't ... news` یا `news/physics/mathematics/economics/gymnastics/mumps + are/were/have`) و نبود `a news` / `an news` / `many news`.
       - چک ۳: جملهٔ کامل انگلیسی (حداقل ۴ واژه با ساختار روشن).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-dispatch.ts` *(سقف سخت ≤ ۴۵ خط؛ نهایی: `43` خط)*
  - ایمپورت `checkCountableUncountableRetrievalSentence` و افزودن `["g11-1-1-", checkCountableUncountableRetrievalSentence]` به `PREFIX_CHECKERS` (بدون تغییر در `retrieval-checker.ts` روی `159` خط).
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/countable-uncountable-retrieval.test.ts` *(سقف ≤ ۱۴۵ خط؛ نهایی: `119` خط)*
  - آزمون هر ۲ حالت روی ورودی‌های درست (`three glasses of milk, two loaves of bread, two pieces of advice` · `Sadly, there isn't any good news today.` · `Mathematics is very useful for students.`) و خطاهای هدف (`three glass of milks, two kilo of meats, two piece of advices` · `There are good news today.` · `Physics are very difficult.` · `I heard a news yesterday.`) + حفظ دیسپچ پایه دهم + کنترل سقف خطوط و نبود ایمپورت React/DOM.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین (`۱۲۵` تست) و تست جدید `countable-uncountable-retrieval.test.ts` (`۴` تست) مجموعاً `۱۲۹ / ۱۲۹` تست ۱۰۰٪ سبز شدند.
- [x] تمام فایل‌های ایجاد/ویرایش‌شده زیر سقف مجاز و بدون ایمپورت React/DOM هستند و `compile_applet` + `lint_applet` بدون خطا عبور کردند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۱ (`2026-12-08`):**
> - **تست‌های واحد:** `129 / 129` تست در `25` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` + `src/lib/grammar-studio-upgrade.test.ts`) با `fail: 0` سبز شدند (`4` تست جدید در `countable-uncountable-retrieval.test.ts` شامل هر دو حالت `g11-1-1-measure-units` و `g11-1-1-news-singular-verb`، تله‌های جمع بستن غیرقابل‌شمارش/واحد شمارش مفرد/فعل جمع/`a news`، ارزیابی ترکیبی `checkRetrievalSubmission` و سازگاری کامل با دیسپچ پایه دهم `adverbs-irregular-manner`).
> - **سقف خطوط خام (`split("\n").length`):** `module-types.ts` = `104` (`≤ 110`)، `retrieval-countable-uncountable.ts` = `140` (`≤ 160`)، `retrieval-dispatch.ts` = `43` (`≤ 45`)، `retrieval-checker.ts` = `159` (`≤ 175`، بدون تغییر)، `countable-uncountable-retrieval.test.ts` = `119` (`≤ 145`).
> - **خلوص معماری و بیلد/لینت:** بدون هیچ ایمپورت React/DOM در لایهٔ دامنه، بدون دست‌کاری فایل‌های منبع (`src/data/grade-11/*`) و UI (`src/components/book/grammar/*`)؛ `compile_applet` (بیلد کامل) و `lint_applet` (`eslint .` با `0` خطا و `0` هشدار) هر دو با موفقیت کامل عبور کردند.

---

### قدم ۲: بستهٔ محتوای اختصاصی `grade-11:g11-1-1` و ثبت مقیاس‌پذیر در رجیستری (`Content & Registry`)

**هدف:** تدوین کامل محتوای آموزشی مبحث `grade-11:g11-1-1` شامل هر ۴ کد خطای اختصاصی با نردبان ۳پله‌ای، نقشهٔ تصمیم‌گیری ۳شاخه‌ای و جدول ۳سطری بازآموزی خالص LTR (مرور ۸ کلمهٔ پرتلهٔ فارسی + ۶ اسم `-s`-دار مفرد + قاعدهٔ ۱۸ واحد شمارش)، چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع (خطوط ۹۹ و ۱۲۴–۱۳۷)، ۸ تمرین اصلی درجه‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) و ۲ تقویتی + ۲ انتقالی با پوشش عین‌به‌عین **۵ تست واقعی منبع** و اصلاح آموزشی خط ۵۵ (`a red pen`), بازیابی ۲بخشی، و بازآرایی کتاب‌محور `registry.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-1-1-special-case.ts` *(سقف ≤ ۱۶۵ خط؛ نهایی: `135` خط)*
  - صادرات `G11_1_1_SPECIAL_CASES: readonly SpecialCaseModule[]` شامل چرخهٔ ۶مرحله‌ای دقیق سند بالادستی (`g11-1-1-sc-persian-trap-and-s-nouns` — خطوط ۹۹ و ۱۲۴–۱۳۷ منبع):
    - گام ۱–۳: قاعدهٔ عمومی (اسامی مختوم به `-s` جمع‌اند و فعل جمع می‌گیرند) ↔ شرط استثنا (۶ اسم جدول ص ۲۴: `news, mathematics, physics, economics, gymnastics, mumps` با وجود `-s` غیرقابل‌شمارش و مفردند و فعل مفرد می‌گیرند؛ همچنین `information, advice, furniture, homework, traffic, help, clothing, baggage` با وجود جمع‌پذیری در فارسی، در انگلیسی غیرقابل‌شمارش‌اند). مقایسهٔ `There are some books.` ↔ `Sadly, there isn't any good news about your son.` (`origin: "textbook"`) و `He has two pens.` ↔ `Mathematics is very useful.` (`origin: "supplementary"`).
    - گام ۴ (تشخیص — `mcq`): `Physics ___ difficult, and he gave me two ___ of ___.` ← `is / pieces / advice` (`are / pieces / advice` ← `g11-1-1-plural-verb-with-uncountable-or-news`، `is / piece / advices` ← `g11-1-1-pluralizing-noun-instead-of-measure-unit`، `are / pieces / advices` ← `g11-1-1-pluralizing-uncountable`).
    - گام ۵ (راهنمای متمرکز): `Physics` از ۶ اسم `-s`-دارِ مفرد جدول ص ۲۴ است (`is`) و پس از `two` واحد شمارش جمع (`pieces`) و اسم غیرقابل‌شمارش مفرد (`advice`) می‌آید.
    - گام ۶ (۳ تثبیت در بافت تازه):
      - `g11-1-1-sc-c1` (`mcq` — دقیقاً جملهٔ تثبیت سند بالادستی): اصلاح خطا در `There are good news and many furnitures in this room.` ← `There is good news and a lot of furniture in this room.`
      - `g11-1-1-sc-c2` (`mcq`): `Economics ___ a very interesting field, and we need more ___ about it.` ← `is / information` (`are / informations`, `is / informations`, `are / information`).
      - `g11-1-1-sc-c3` (`mcq`): `Before the exam, our teacher gave us ___ useful ___ and some ___ to do.` ← `a piece of / advice / homework` (`an / advice / homeworks`, `a / advices / homework`, `pieces / advices / homeworks`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-1-1-rules.ts` *(سقف ≤ ۱۶۵ خط؛ نهایی: `110` خط)*
  - هر ۴ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای:
    1. `g11-1-1-pluralizing-uncountable`: جمع بستن یا آوردن `a/an` پیش از غیرقابل‌شمارش‌های ۹ دستهٔ منبع (`informations`, `advices`, `homeworks`, `furnitures`, `traffics`, `breads`, `a bread`, `a news`).
    2. `g11-1-1-plural-verb-with-uncountable-or-news`: آوردن فعل جمع (`are / were / have`) برای غیرقابل‌شمارش یا ۶ اسم `-s`-دار مفرد (`There are a lot of snow`, `were much traffic`, `The news are`, `Physics are`).
    3. `g11-1-1-bare-singular-countable`: آوردن اسم مفرد قابل‌شمارش بدون معرف (شامل یادآوری صریح نقص خط ۵۵ منبع: صفتِ تنها مثل `red pen` جایگزین معرف نیست و باید `a red pen` باشد).
    4. `g11-1-1-pluralizing-noun-instead-of-measure-unit`: جمع بستن اسم غیرقابل‌شمارش یا مفرد نگه داشتن واحد شمارش پس از عددِ بزرگ‌تر از ۱ (`three glass of milks`, `two kilo of meats`, `three loaf of bread`).
  - تعریف `G11_1_1_REMEDIATION` (`triggerAfterConsecutive: 2` — تمام `choiceEn`, `exampleEn`, `leftFormulaEn`, `rightFormulaEn` خالص LTR):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری):**
      1. `۱. مفرد قابل شمارش (معرف الزامی)`: `a / an / the / this / my / one + (adj) + Noun` — نشانه: هرگز بدون معرف نمی‌آید (صفت تنها معرف نیست!) — مثال: `I have a red pen.`
      2. `۲. غیرقابل شمارش و ۶ اسم -sدار`: `Uncountable / news / physics -> Singular Verb (is / was)` — نشانه: بدون `a/an`، بدون `-s` جمع و همیشه فعل مفرد — مثال: `There is a lot of snow.`
      3. `۳. شمارش با ۱۸ واحد اندازه‌گیری`: `Number (>1) + Units (-s) + of + Uncountable` — نشانه: جمع فقط روی واحد شمارش می‌رود نه روی اسم — مثال: `three glasses of milk`
    - **`comparisonRows` (۳ سطر مقایسه‌ای خالص LTR — دقیقاً جعبهٔ مرور سند بالادستی):**
      1. ۸ کلمهٔ پرتلهٔ فارسی (غیرقابل‌شمارش): `news / information / advice / furniture / homework / traffic / bread / money` ↔ `NOT: a news / informations / advices / furnitures / homeworks`
      2. ۶ اسم به‌ظاهر جمع با فعل مفرد (ص ۲۴): `news / mathematics / physics / economics / gymnastics / mumps + is / was` ↔ `NOT: The news are... | Physics are... | Mathematics have...`
      3. جمع بستن واحد شمارش در برابر اسم (ص ۲۲): `three glasses of milk | two kilos of meat | three loaves of bread` ↔ `NOT: three glass of milks | two kilo of meats | three loaf of breads`
    - **`reinforcementItemIds`:** `["g11-1-1-ref-1", "g11-1-1-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-1-1-items.ts` *(سقف ≤ ۱۸۵ خط؛ نهایی: `159` خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش عین‌به‌عین ۵ تست واقعی منبع + اصلاح خط ۵۵ + استدلال/اطمینان:**
    1. `g11-1-1-q1` (`easy` · `mcq` · `textbook` — `questions-comprehensive.ts` خط ۴۲ عیناً): `What has your father bought?  →  ________ (تصویر سؤال: کیسه‌ای برنج)` ← `He has bought a bag of rice.` (تطبیق واحد شمارش مناسب از جدول ۱۸گانه).
    2. `g11-1-1-q2` (`easy` · `mcq` · `textbook` — `questions-lesson-1.ts` خط ۵۳ عیناً): `He had three useful ________ information to tell me.` ← `pieces of` (`bars of`, `loaves of`, `many`).
    3. `g11-1-1-q3` (`easy` · `mcq` · `supplementary` — پوشش صریح خط ۶۲ و اصلاح آموزشی نقص خط ۵۵ منبع): `Which sentence is grammatically correct?` ← `I have a red pen in my bag.` (`I have pen in my bag.`, `I have red pen in my bag.` ← `g11-1-1-bare-singular-countable`، `I have a breads in my bag.` ← `g11-1-1-pluralizing-uncountable`).
    4. `g11-1-1-q4` (`medium` · `mcq` · `textbook` — `questions-lesson-1.ts` خط ۵۵ عیناً): `There ________ on the roads this morning.` ← `was much traffic` (`was many traffics`, `were much traffic`, `were many traffics`).
    5. `g11-1-1-q5` (`medium` · `mcq` · `textbook` — `questions-lesson-1.ts` خط ۶۵ عیناً): `Yesterday we had some ________ and I went to the bakery to buy three ________.` ← `guests / loaves of bread` (`guest / loaf of bread`, `guests / loaf of bread`, `guest / loaves of bread`).
    6. `g11-1-1-q6` (`medium` · `fill-blank` · `textbook` — برگرفته از مثال خط ۹۱ منبع + تفکیک خطای واحد شمارش از لغزش املایی): `He drank three ___ (glass / milk) last night.` ← `glasses of milk` (`glass of milks`, `glass of milk`, `glasses of milks` ← `g11-1-1-pluralizing-noun-instead-of-measure-unit`؛ لغزش تایپی `glases of milk` ← `spelling-mistake`).
    7. `g11-1-1-q7` (`hard` · `mcq` · `textbook` — `questions-lesson-1.ts` خط ۵۶ عیناً + ربط به تلهٔ فارسی): `For the picnic, my friend and I took some ________.` ← `fruit, bread and eggs` (`fruit, breads and egg`, `fruits, breads and eggs`, `fruits, bread and eggs`).
    8. `g11-1-1-q8` (`hard` · `word-order` · `textbook` — برگرفته از مثال رسمی خط ۱۳۶ منبع + **پرسش استدلال و اطمینان دقیق سند بالادستی**): مرتب‌سازی `Sadly, there isn't any good news about your son.` با بانک واژه `["any good news", "Sadly,", "about your son.", "there isn't"]` (پذیرش با و بدون `.` و کشف ترتیب نادرست) + پرسش استدلال: «چرا با اینکه `news` و `mathematics` در آخرشان `s` دارند، فعل مفرد (`is / isn't`) برایشان انتخاب کردی؟ میزان اطمینانت چقدر است؟».
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-1-1-extra-items.ts` *(سقف ≤ ۱۰۰ خط؛ نهایی: `92` خط)*
  - ۲ تمرین تقویتی پس از بازآموزی:
    - `g11-1-1-ref-1` (`medium` · `mcq` · `supplementary` — ۸ کلمهٔ پرتلهٔ فارسی): `My teacher gave me some useful ___ and ___ for the project.` ← `advice / information` (`advices / informations`, `an advice / information`, `advice / informations`).
    - `g11-1-1-ref-2` (`medium` · `fill-blank` · `supplementary` — ۶ اسم `-s`-دار جدول ص ۲۴): `Mathematics ___ (be) very useful for students.` ← `is` (با کشف `are / were / have` ← `g11-1-1-plural-verb-with-uncountable-or-news`).
  - ۲ تمرین انتقالی:
    - `g11-1-1-tr-1` (`medium` · `mcq` · `supplementary` — تطبیق واحدهای کمتر دیده‌شدهٔ جدول ۱۸گانه ص ۲۲): `Please buy a ___ of soap, a ___ of toothpaste, and a ___ of jam.` ← `bar / tube / jar` (`loaf / bar / sheet`, `slice / jar / bar`, `tube / bar / loaf`).
    - `g11-1-1-tr-2` (`hard` · `mcq` · `textbook` — برگرفته از مثال خط ۱۲۰ منبع): `Look outside! There ___ a lot of ___ on the street.` ← `is / snow` (`are / snow`, `is / snows`, `are / snows`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-1-1.ts` *(سقف ≤ ۱۵۵ خط؛ نهایی: `148` خط)*
  - `bookId: "grade-11"`, `lessonId: "g11-1-1"`, `lessonNumber: 1`.
  - **پیش‌نیازها:** `l1-g2` (انواع اسم، جمع بستن و معرف‌ها — پایه دهم) و `g9-1-4` (`There is` برای غیرقابل‌شمارش — پایه نهم).
  - **بررسی تشخیصی ۲سؤالی آغازین دقیق سند بالادستی:**
    1. کدام جمله درست است و چرا؟ (`I have a pen.` / `I have pen.` / `I have red pen.`)
    2. در جملهٔ `Sadly, there ___ (isn't / aren't) any good news.` کدام فعل درست است؟
  - **۷ مثال منبع (`origin: "textbook"`) + ۳ مثال تکمیلی (`origin: "supplementary"`).**
  - **راهنمای ایمن مسیر ابهام (`ambiguousFallbackFa`):** ۲ پرسش کلیدی سند بالادستی: (۱) اسم قابل شمارش است یا غیرقابل‌شمارش (به تلهٔ فارسی و ۶ اسم `-s`-دار دقت کن)؟ (۲) اگر واحد شمارش داری، `-s` را روی واحد گذاشته‌ای نه روی اسم؟
  - **پیکربندی تمرین بازیابی بعدی (`retrievalPrompt` — ۲بخشی سند بالادستی):**
    1. `g11-1-1-ret-measures` (`g11-1-1-measure-units`): بخش ۱ — ۳ عبارت با واحد شمارش جمع از جدول ۱۸گانهٔ منبع (مثلاً `three glasses of milk, two loaves of bread, two pieces of advice`).
    2. `g11-1-1-ret-news` (`g11-1-1-news-singular-verb`): بخش ۲ — یک جملهٔ کامل و صحیح با `news` یا `mathematics` / `physics` با فعل مفرد (مثلاً `Sadly, there isn't any good news today.`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 6, minDistinctFormats: 3, requireSpecialCase: true }` (دقیقاً مطابق معیار سند بالادستی: حداقل ۶ پاسخ درست در هر ۳ قالب + گذراندن چرخهٔ مورد ویژه).
- [x] **ایجاد بشکه‌های کتاب‌محور + بازآرایی کمینهٔ رجیستری:**
  - ایجاد `src/lib/grammar-practice/topics/vision-one-topics.ts` *(سقف ≤ ۲۵ خط؛ نهایی: `22` خط)* شامل `VISION_ONE_TOPICS` (۱۱ مبحث پایه دهم).
  - ایجاد `src/lib/grammar-practice/topics/grade-11-topics.ts` *(سقف ≤ ۱۵ خط؛ نهایی: `11` خط)* شامل `GRADE_11_TOPICS = [G11_1_1_TOPIC]`.
  - ویرایش `src/lib/grammar-practice/registry.ts` *(سقف ≤ ۵۰ خط؛ کاهش از `49` به `40` خط)* برای ترکیب `[...VISION_ONE_TOPICS, ...GRADE_11_TOPICS]`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g11-1-1.test.ts` *(سقف ≤ ۱۸۵ خط؛ نهایی: `181` خط)* + ویرایش کمینهٔ ۱۱ فایل تست پایه دهم (`v1-r1.test.ts` تا `v1-l4-g3.test.ts` برای انتقال آزمون مبحث ثبت‌نشده از `grade-11:g11-1-1` به `grade-11:g11-1-2`).
  - آزمون رجیستری کامل ۱۱ مبحث پایه دهم + `grade-11:g11-1-1` و ایزوله‌بودن `grade-11:g11-1-2`، پوشش عین‌به‌عین ۵ تست واقعی منبع، تطابق ۷ مثال منبع و تفکیک ۳ مثال تکمیلی، شلیک دقیق هر ۴ کد خطا + اصلاح تلهٔ خط ۵۵ (`I have red pen.`) + تفکیک `glass of milks` از `glases of milk` (`spelling-mistake`)، جریان سرتاسری جلسه (بازآموزی ۳شاخه‌ای و جدول ۳سطری خالص LTR، چرخهٔ ۶مرحله‌ای مورد ویژه، ۳ قالب، بازیابی ۲بخشی) و کنترل خودکار سقف خطوط (`registry.ts ≤ 50`).

**معیار پذیرش قدم ۲:**
- [x] تمام فایل‌های تست واحد (`۲۶` فایل تست، مجموعاً `۱۳۴ / ۱۳۴` تست) ۱۰۰٪ سبز شدند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام ندارد (`registry.ts = 40 ≤ 50`، `retrieval-dispatch.ts = 43 ≤ 45`، `retrieval-checker.ts = 159 ≤ 175`، `module-types.ts = 104 ≤ 110`) و `src/data/grade-11/*` دست‌نخورده باقی ماند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۲ (`2026-12-08`):**
> - **تست‌های واحد:** `134 / 134` تست در `26` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` + `src/lib/grammar-studio-upgrade.test.ts`) با `fail: 0` سبز شدند (`5` تست جدید در `g11-1-1.test.ts` شامل رجیستری `12` مبحث و ایزولاسیون `grade-11:g11-1-2`، تطابق عین‌به‌عین ۵ تست واقعی منبع در `QUESTIONS_LESSON_1` و `QUESTIONS_COMPREHENSIVE`، تطابق ۷ مثال منبع + ۳ مثال تکمیلی، شلیک هر ۴ کد خطا از جمله اصلاح تلهٔ خط ۵۵ `I have red pen` و تفکیک `glases of milk` → `spelling-mistake`، اجرای سرتاسری جلسه با بازآموزی ۳شاخه‌ای/۳سطری خالص LTR، چرخهٔ ۶مرحله‌ای مورد ویژه و بازیابی ۲بخشی).
> - **سقف خطوط خام (`split("\n").length`):** `g11-1-1-special-case.ts` = `135` (`≤ 165`)، `g11-1-1-rules.ts` = `110` (`≤ 165`)، `g11-1-1-items.ts` = `159` (`≤ 185`)، `g11-1-1-extra-items.ts` = `92` (`≤ 100`)، `g11-1-1.ts` = `148` (`≤ 155`)، `vision-one-topics.ts` = `22` (`≤ 25`)، `grade-11-topics.ts` = `11` (`≤ 15`)، `registry.ts` = `40` (`≤ 50`، کاهش از `49`)، `g11-1-1.test.ts` = `181` (`≤ 185`).
> - **خلوص معماری و بیلد/لینت:** خلوص ۱۰۰٪ LTR در تمام فرمول‌های بازآموزی، بدون هیچ ایمپورت React/DOM، بدون تغییر در `src/data/grade-11/*` و `src/components/book/grammar/*`؛ `compile_applet` (بیلد کامل) و `lint_applet` (`eslint .` با `0` خطا و `0` هشدار) هر دو با موفقیت کامل عبور کردند.

---

### قدم ۳: گارد استقلال استور چندکتابی پایه یازدهم و دروازهٔ سقف خطوط (`Integration Guard`)

**هدف:** بدون دست‌زدن به `src/components/book/grammar/*` و بدون افزایش حجم `src/lib/grammar-studio-upgrade.test.ts` (ثابت روی `185` خط)، ایجاد گارد اختصاصی پایه یازدهم برای تضمین استقلال ذخیره‌سازی `practiceProgressByBook["grade-11"]["g11-1-1"]` در `vision_grammar_studio_v2` از کل کتاب `vision-one` و `completedByBook["grade-11"]` و کنترل خودکار سقف `≤ ۱۹۰` خط روی تمام فایل‌های پایه یازدهم و بشکه‌های رجیستری.

**فایل‌های ایجاد (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/grade-11-studio-guard.test.ts` *(سقف ≤ ۱۱۰ خط؛ نهایی: `92` خط)*
  - آزمون `normalizeGrammarStudioState`، `upsertPracticeRecord` و `removePracticeRecord` برای تأیید اینکه ذخیره یا حذف پیشرفت `grade-11:g11-1-1` هیچ تأثیری روی `practiceProgressByBook["vision-one"]` و `completedByBook["grade-11"]` ندارد.
  - آزمون خودکار سقف `≤ ۱۹۰` خط خام و نبود ایمپورت React/DOM برای `retrieval-countable-uncountable.ts`، `vision-one-topics.ts`، `grade-11-topics.ts`، `registry.ts` (`≤ ۵۰`) و تمام ۵ فایل `g11-1-1*.ts`.

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد (`۲۷` فایل تست، مجموعاً `۱۳۶ / ۱۳۶` تست)، بیلد (`compile_applet`) و لینت (`lint_applet`) بدون خطا عبور کردند.
- [x] هیچ کامپوننت UI تغییر نکرد و `grammar-studio-upgrade.test.ts` دقیقاً روی `185` خط ثابت ماند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۳ (`2026-12-08`):**
> - **تست‌های واحد:** `136 / 136` تست در `27` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` + `src/lib/grammar-studio-upgrade.test.ts`) با `fail: 0` سبز شدند (`2` تست جدید در `grade-11-studio-guard.test.ts`).
> - **استقلال استور و سقف خطوط:** ذخیره/حذف `practiceProgressByBook["grade-11"]["g11-1-1"]` بدون هیچ تداخلی با `practiceProgressByBook["vision-one"]` و `completedByBook["grade-11"]` تأیید شد؛ `grade-11-studio-guard.test.ts` = `92` (`≤ 110`) و `grammar-studio-upgrade.test.ts` = `185` (بدون تغییر).
> - **بیلد و لینت:** `compile_applet` (بیلد کامل Next.js + TypeScript) و `lint_applet` (`eslint .` با `0` خطا و `0` هشدار) هر دو با موفقیت عبور کردند و هیچ فایلی در `src/components/book/grammar/*` یا `src/data/grade-11/*` تغییر نکرد.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری نخستین مبحث پایه یازدهم (`grade-11:g11-1-1`) در مرورگر واقعی Chromium (دسکتاپ `1280×800` تم روشن و تیره + موبایل `390×844`) در هر دو نمای «گرامر» (`/?book=grade-11&view=grammar`) و تب «گرامر» درس ۱ در بخش «فهرست» (راست‌چینی کامل RTL)، اطمینان از کارکرد دقیق هر ۴ کد خطا، بازآموزی ۳شاخه‌ای و جدول ۳سطری خالص LTR، چرخهٔ ۶مرحله‌ای مورد ویژه، بازیابی ۲بخشی، ماندگاری پس از ریلود، ایزوله‌بودن `grade-11:g11-1-2`، تأیید بیلد/لینت و تیک زدن ردیف `g11-1-1` در سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام ۲۷ فایل تست واحد (`136 / 136` تست سبز، `fail: 0`).
  - [x] تأیید سقف `≤ ۱۹۰` خط خام (`registry.ts = 40 ≤ 50`، `retrieval-dispatch.ts = 43 ≤ 45`، `retrieval-checker.ts = 159 ≤ 175`، `module-types.ts = 104 ≤ 110`) و دست‌نخوردگی `src/data/grade-11/*` و `src/components/book/grammar/*`.
  - [x] اجرای هم‌زمان `compile_applet` و `lint_applet` با `0` خطا و `0` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-11&view=grammar` ← باز کردن `#grammar-g11-1-1` و تأیید ایزوله‌بودن `#grammar-g11-1-2` (`hasG11_1_1_Panel: true, g11_1_2_PanelVisible: false`).
  - [x] بررسی تب «گرامر» درس ۱ (`Understanding People`) از بخش «فهرست» برای پایه یازدهم و تأیید راست‌چینی کامل (`cardDir: "rtl"`, `asideX: 804 > cardX: 24`, `overflow: 0`, `badgeInToc: true`).
  - [x] عبور کامل از جریان `#grammar-g11-1-1`:
    - بررسی تشخیصی ۲سؤالی آغازین (`I have a pen.` و `isn't`) ← ورود به تمرین‌ها.
    - حل `q1..q5` شامل تست‌های واقعی منبع و تلهٔ خط ۵۵ (`I have red pen in my bag.` ← پلهٔ ۱ از ۳ خطای `g11-1-1-bare-singular-countable` ← اصلاح به `I have a red pen in my bag.`).
    - آزمون جای‌خالی `q6` (`glases of milk` ← `نکتهٔ املایی (نه خطای گرامری)`، سپس `glass of milks` و `glass of milk` ← فعال‌سازی **کارت بازآموزی ۳شاخه‌ای و جدول ۳سطری خالص LTR** ← حل `ref-1` و `ref-2` ← اصلاح `q6` به `glasses of milk`).
    - حل `q7` (`fruit, bread and eggs`) و `q8` (مرتب‌سازی `Sadly, there isn't any good news about your son.` + ثبت استدلال و اطمینان) و تمرین‌های انتقالی (`tr-1` / `tr-2`).
    - عبور کامل از چرخهٔ ۶مرحله‌ای استثنای منبع (`Physics ___ difficult...`: خطای عمدی `are / pieces / advice` ← گام ۵ ← `is / pieces / advice` ← ۳ تثبیت شامل `There is good news and a lot of furniture in this room.`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` همراه با یادآوری `این مرحله به معنای تسلط دائمی نیست`.
    - تست بازیابی ۲بخشی (`three glasses of milk, two loaves of bread, two pieces of advice` و `Sadly, there isn't any good news today.`) و مشاهدهٔ هر ۶ چک ساختاری سبز آفلاین.
    - ریلود کامل صفحه در تم تیره و تأیید ماندگاری `practiceProgressByBook["grade-11"]["g11-1-1"].passed === true` در `vision_grammar_studio_v2`، حفظ `practiceProgressByBook["vision-one"]["l4-g3"].passed === true`، خالی ماندن `completedByBook["grade-11"]` و نمایش `تمرین گذرانده شد` در هدر `#grammar-g11-1-1`.
  - [x] بررسی بصری ۵ اسکرین‌شات دسکتاپ (روشن و تیره، نمای گرامر + تب گرامر فهرست) و موبایل `390×844`: خوانایی کامل RTL/LTR خالص، سرریز افقی `0px` در دسکتاپ و موبایل، و `0` خطای JS/React در کنسول.
- [x] **به‌روزرسانی وضعیت پوشش (آغاز پایه یازدهم `۱ / ۹`):**
  - [x] ردیف `g11-1-1` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) تیک زده شد و وضعیت آن به `تمرین و بازخورد اضافه شد` تغییر یافت.
  - [x] گزارش کامل ممیزی زیر هر چهار قدم این نقشهٔ راه ثبت شد.

> **نتیجهٔ ممیزی نهایی و راستی‌آزمایی قدم ۴ (`2026-12-08`):**
> - **آزمون‌های خودکار و بیلد/لینت:** `136 / 136` تست واحد در `27` فایل (`fail: 0`)، `compile_applet` (بیلد موفق) و `lint_applet` (`eslint .` با `0` خطا و `0` هشدار).
> - **ممیزی زندهٔ مرورگر Chromium (دسکتاپ `1280×800` روشن/تیره + موبایل `390×844`):**
>   - ایزولاسیون مبحث: `hasG11_1_1_Panel: true`, `g11_1_2_PanelVisible: false`.
>   - تفکیک دقیق خطای گرامری خط ۵۵ (`I have red pen`)، لغزش املایی (`glases of milk`)، بازآموزی ۳شاخه‌ای + جدول ۳سطری خالص LTR (`g11_1_1_remediation_light.png`)، چرخهٔ ۶مرحله‌ای استثنا، بنر اتمام + بازیابی ۲بخشی با ۶ چک سبز (`g11_1_1_completed_light.png`).
>   - ماندگاری و استقلال پس از ریلود در تم تیره (`g11_1_1_dark_reloaded.png`): `g11Passed: true`, `v1StillPassed: true`, `g11CompletedList: []`, `badgeVisible: true`, `desktopOverflow: 0`.
>   - تب «گرامر» درس ۱ از بخش «فهرست» (`g11_1_1_toc_grammar_rtl.png`): `cardDir: "rtl"`, `asideX: 804`, `cardX: 24`, `overflow: 0`, `badgeInToc: true`.
>   - موبایل `390×844` (`g11_1_1_mobile_390.png`): `mobileOverflow: 0` و `0` خطای JS/React در کل نشست‌های دسکتاپ و موبایل.
> - **سند جامع:** ردیف `g11-1-1` در `grammar-teaching-system-master-plan.md` به `- [x]` و `تمرین و بازخورد اضافه شد` به‌روزرسانی شد (پیشرفت پایه یازدهم: **`۱ / ۹`**).
