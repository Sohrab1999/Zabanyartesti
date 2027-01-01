# نقشهٔ راه اجرایی مبحث `[l4-g3]` — قیدهای حالت (`Adverbs of Manner — -ly / Irregulars / Linking Verbs / Position`)

> **پایه / کتاب / درس:** پایه دهم · `vision-one` (Vision 1) · درس ۴ (`Traveling the World`) — **مبحث یازدهم و پایانی کتاب پایه دهم (`۱۱ / ۱۱`)**  
> **شناسهٔ مبحث:** `l4-g3` (کلید سراسری رجیستری: `vision-one:l4-g3`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۷ (`2026-12-08`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md)  
> - [`../grade-10-vision-one__r1_to_l4-g3.md`](../grade-10-vision-one__r1_to_l4-g3.md) *(خطوط ۷۹۵ تا ۸۸۱)*  
> - [`../grammar-roadmap-grade-10-vision-one.md`](../grammar-roadmap-grade-10-vision-one.md) *(بخش ۱ — مبحث ۱۱، خطوط ۴۳۶ تا ۴۷۲)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** موتور تمرین، نمودار تصمیم‌گیری ۳شاخه‌ای بازآموزی، چرخهٔ چندگانهٔ ۶مرحله‌ای مورد ویژه (`specialCases` روی `SpecialCaseCycle`)، دیسپچ سبک `retrieval-dispatch.ts`، استور و UI ساخته‌شده در [`./r1-present-simple-continuous-execution-roadmap.md`](./r1-present-simple-continuous-execution-roadmap.md) (`۶ / ۶`) تا [`./l4-g2-prepositions-time-place-execution-roadmap.md`](./l4-g2-prepositions-time-place-execution-roadmap.md) (`۴ / ۴`)  
> **وضعیت اجرا:** تکمیل‌شده (`۴ / ۴` قدم تکمیل‌شده — پوشش پایه دهم `۱۱ / ۱۱` = ۱۰۰٪) ✅

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
2. **دست‌نخوردگی کامل منابع کتاب:** فایل‌های `src/data/vision-one/grammar.ts` (خطوط ۳۹۶–۴۳۵)، `src/data/vision-one/book-meta.ts` و `src/data/vision-one/questions-grammar-lessons.ts` (درس ۴، خطوط ۸۱–۸۴) به هیچ وجه تغییر داده نمی‌شوند.
3. **مدیریت شفاف ۳ نکتهٔ ثبت‌شده در منبع درس ۴ (`l4-g3`):**
   - **پوشش کامل هر ۴ تست منبع درس ۴ (خطوط ۸۱–۸۴):** تمام ۴ تست `l4-g3` در `questions-grammar-lessons.ts` عیناً با `origin: "textbook"` در ۴ تمرین نخست (`q1..q4`) قرار می‌گیرند: خط ۸۱ (`well` پس از `writes interesting novels`)، خط ۸۲ (`fast` پس از `always drives`)، خط ۸۳ (`hard` پس از `answered it`) و خط ۸۴ (`politely` پس از `answered all their questions`).
   - **شفافیت کامل در مثال‌های منبع در برابر تکمیلی:** چون در بلوک `examples` منبع تنها ۱ مثال وجود دارد (`Reza is a hard worker. He works hard.` — خط ۴۳۲) و ۲ جملهٔ رسمی دیگر در نکات خطوط ۴۲۲ و ۴۲۷ آمده‌اند (`The people of the town generously helped poor people.` و `He could hardly walk.`)، هر ۳ جملهٔ منبع با `origin: "textbook"` و ۴ مثال جمله‌ای تکمیلی سند بالادستی (`She speaks English well.`، `He answered the question politely.`، `The food smells delicious.`، `Our new neighbor is very friendly.`) با برچسب روشن `origin: "supplementary"` تفکیک می‌شوند.
   - **جبران هدفمند ۲ شکاف آزمونی منبع با برچسب تکمیلی:** چون ۴ تست درس ۴ جایگاه قید میان فعل و مفعول (`helped generously poor people` ✗) و صفت بعد از افعال ربطی (`tastes delicious` ✓) و املای `-ily / -ably / -ically` را مستقیم نمی‌سنجند، این موارد با برچسب `origin: "supplementary"` و وفاداری کامل به خطوط ۴۰۵، ۴۲۲ و ۴۲۷ منبع در تمرین‌های متوسط/دشوار، تقویتی، انتقالی و ۲ چرخهٔ مورد ویژه پوشش داده می‌شوند.
4. **بهره‌برداری بدون تغییر از زیرساخت UI موجود (Zero UI Churn) + انضباط خالص LTR:**
   - هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع (چرخهٔ ۱: قیدهای بی‌قاعده `well/fast/hard/late` + تلهٔ معنایی `hard/hardly`, `late/lately` + صفت‌بودن `friendly`؛ چرخهٔ ۲: صفت بعد از افعال ربطی `be/seem/look/feel/taste/smell` + ممنوعیت قرار گرفتن قید بین فعل و مفعول) مستقیماً از طریق `specialCases` روی `SpecialCaseCycle` اجرا می‌شوند.
   - کارت بازآموزی (`RemediationCard`) از پیش هر دو بخش `decisionBranches` (۳ شاخهٔ فعل کنشی / فعل ربطی / جایگاه قید) و `comparisonRows` (۳ سطر: بی‌قاعده‌ها، قواعد املای `-ly` و جایگاه قید+صفت ربطی) را پشتیبانی می‌کند؛ بنابراین هیچ تغییری در `src/components/book/grammar/*` لازم نیست.
   - **قانون خلوص LTR:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn` و `rightFormulaEn` در `v1-l4-g3-rules.ts` باید فقط شامل عبارات خالص انگلیسی/ASCII (بدون هیچ کاراکتر فارسی درون کادر `dir="ltr"`) باشند.
5. **پوشش کامل ۵ کد خطای اختصاصی + تفکیک خطای قاعدهٔ املای `-ly` از لغزش تایپی:**
   - هر ۵ کد خطای سند بالادستی (`l4g3-regularized-irregular-adverb`، `l4g3-adj-instead-of-adverb`، `l4g3-adverb-after-linking-verb`، `l4g3-adverb-between-verb-and-object` و `l4g3-ly-spelling-rule`) با نردبان ۳پله‌ای پیاده‌سازی می‌شوند.
   - در تمرین‌های جای‌خالی (`happily`، `comfortably`، `scientifically`)، خطای سیستماتیک قاعدهٔ املا (`happyly`، `comfortablely`، `scientificly`) دقیقاً به `l4g3-ly-spelling-rule` می‌رود، در حالی که لغزش تایپی ساده (`happpily` / `comfortabyl`) به مسیر `spelling-mistake` هدایت می‌شود؛ و در مرتب‌سازی، هر دو جایگاه معتبر قید (`The people of the town generously helped poor people.` و `The people of the town helped poor people generously.`) با و بدون نقطهٔ پایانی پذیرفته می‌شوند.
6. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام) و حفظ سقف‌های legacy:**
   - `module-types.ts` از `102` به `103` خط (`≤ ۱۱۰` خط)، `retrieval-dispatch.ts` از `39` به `41` خط (`≤ ۴۵` خط)، و `retrieval-checker.ts` بدون نیاز به ویرایش روی `159` خط (`≤ ۱۷۵` خط) باقی می‌ماند.
   - `registry.ts` با افزودن `V1_L4_G3_TOPIC` به آرایهٔ فشردهٔ `TOPICS` از `48` به `49` خط می‌رسد تا سقف `≤ ۵۰` خط تست‌های پیشین و سقف `≤ ۶۵` خط هر دو رعایت شوند.
   - `grammar-studio-upgrade.test.ts` از `183` به حدود `186` خط (`≤ ۱۹۰` خط) می‌رسد و تمام فایل‌های جدید زیر سقف‌های اختصاصی و `≤ ۱۹۰` خط خام (`content.split("\n").length`) باقی می‌مانند.
7. **نقطهٔ عطف تکمیل ۱۰۰٪ پایه دهم (`۱۱ / ۱۱` مبحث) و گذار ایزولاسیون به پایه یازدهم:**
   - با ثبت `vision-one:l4-g3`، هر ۱۱ مبحث کتاب پایه دهم (`r1`, `r2`, `l1-g1`, `l1-g2`, `l2-g1`, `l3-g1`, `l3-g2`, `l3-g3`, `l4-g1`, `l4-g2`, `l4-g3`) تکمیل می‌شود.
   - پیشرفت `vision-one:l4-g3` در `practiceProgressByBook["vision-one"]["l4-g3"]` مستقل از `r1..l4-g2` و `completedByBook` ذخیره می‌شود و تست‌های ایزولاسیون مبحث ثبت‌نشده در ۱۰ فایل تست قبلی از `("vision-one", "l4-g3")` به اولین مبحث ثبت‌نشدهٔ پایه یازدهم `("grade-11", "g11-1-1")` منتقل می‌گردند.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
├── lib/grammar-practice/
│   ├── module-types.ts                                  (قدم ۱ — ویرایش کمینه: افزودن ۲ حالت adverbs-* در RetrievalTargetTense؛ 103 ≤ 110 خط)
│   ├── retrieval-adverbs.ts                             (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین ۲جمله‌ای بازیابی قید بی‌قاعده و فعل ربطی+صفت)
│   ├── retrieval-dispatch.ts                            (قدم ۱ — ویرایش کمینه: ثبت پیشوند "adverbs-" در PREFIX_CHECKERS؛ 41 ≤ 45 خط)
│   ├── registry.ts                                      (قدم ۲ — ویرایش کمینه: ثبت V1_L4_G3_TOPIC با کلید vision-one:l4-g3؛ 49 ≤ 50 خط)
│   ├── topics/
│   │   ├── v1-l4-g3-special-cases.ts                    (قدم ۲ — ایجاد: ۲ چرخهٔ ۶مرحله‌ای استثناهای خطوط ۴۰۸–۴۲۷: بی‌قاعده‌ها/hardly/friendly + فعل ربطی و جایگاه قید)
│   │   ├── v1-l4-g3-rules.ts                            (قدم ۲ — ایجاد: ۵ کد خطای l4-g3، نردبان ۳پله‌ای، نقشهٔ ۳شاخه‌ای و جدول ۳سطری بازآموزی خالص LTR)
│   │   ├── v1-l4-g3-items.ts                            (قدم ۲ — ایجاد: ۸ تمرین اصلی ساده/متوسط/دشوار در ۳ قالب + ۴ تست عین‌به‌عین L4 + استدلال/اطمینان)
│   │   ├── v1-l4-g3-extra-items.ts                      (قدم ۲ — ایجاد: ۲ تمرین تقویتی پس از بازآموزی + ۲ تمرین انتقالی برای friendly/جایگاه قید)
│   │   └── v1-l4-g3.ts                                  (قدم ۲ — ایجاد: متادیتا، تشخیصی ۲سؤالی، ۳ مثال منبع + ۴ تکمیلی، بازیابی ۲جمله‌ای)
│   └── __tests__/
│       ├── adverbs-retrieval.test.ts                    (قدم ۱ — ایجاد: تست بررسی‌کنندهٔ ۲جمله‌ای بازیابی l4-g3 و کنترل سقف ≤۱۹۰/≤۱۱۵/≤۴۵ خط)
│       ├── v1-l4-g3.test.ts                             (قدم ۲ — ایجاد: تست جامع ۴ تست L4، ۵ کد خطا، ۲ چرخهٔ ویژه، ۳ قالب، تکمیل ۱۱/۱۱ پایه دهم و سقف خطوط)
│       ├── v1-r1.test.ts .. v1-l4-g2.test.ts            (قدم ۲ — ویرایش کمینه در ۱۰ فایل: انتقال آزمون مبحث ثبت‌نشده به grade-11:g11-1-1)
│
└── lib/grammar-studio-upgrade.test.ts                   (قدم ۳ — ویرایش کمینه: افزودن فایل‌های l4-g3 به کنترل سقف خطوط و تست استقلال استور؛ ~186 ≤ 190 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۲جمله‌ای قیدهای حالت و ثبت دیسپچ | Domain / Pure Logic | `retrieval-adverbs.ts`، ویرایش کمینهٔ `module-types.ts` و `retrieval-dispatch.ts` + تست واحد | زیرساخت `r1..l4-g2` | انجام شد ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `vision-one:l4-g3` و ثبت نهایی پایه دهم در رجیستری | Content / Data | `v1-l4-g3-special-cases.ts`, `rules`, `items`, `extra-items`, `v1-l4-g3.ts`, ثبت در `registry.ts` + تست واحد | قدم ۱ | انجام شد ✅ |
| **قدم ۳** | همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (بدون تغییر UI) | Integration / Guard | ویرایش کمینهٔ `grammar-studio-upgrade.test.ts` (تضمین استقلال `r1..l4-g3` و سقف خطوط) | قدم ۱ و ۲ | انجام شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره و موبایل) و بستن پوشش پایه دهم (`۱۱/۱۱`) | QA / Verification | ممیزی زنده روی `#grammar-l4-g3` و تأیید ایزولاسیون `grade-11:g11-1-1`، RTL/LTR، Lint/Build، تست‌ها و سند جامع | قدم ۳ | انجام شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۲جمله‌ای قیدهای حالت (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `vision-one:l4-g3` و ثبت در رجیستری (`Content & Registry`)
- [x] **قدم ۳:** همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت پایه دهم (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۲جمله‌ای قیدهای حالت (`Domain Extensions`)

**هدف:** افزودن بررسی‌کنندهٔ کاملاً قاعده‌محور، آفلاین و سازگار با گذشته برای تمرین بازیابی ۲جمله‌ای سند بالادستی در مبحث `vision-one:l4-g3`: (۱) یک جمله با قید حالت بی‌قاعده (`well / fast / hard / late / early`) همراه با کشف خطاهای `fastly / goodly`، خلط `writes/drives/speaks good` و شکستن «فعل + مفعول» (`speaks well English`)، و (۲) یک جمله با فعل ربطی (`looks / smells / tastes / seems / feels / is / are`) + صفت (`delicious / happy / good / friendly / tired / fresh / nice / great`) همراه با کشف خطای قید `-ly` بعد از فعل ربطی (`tastes deliciously / looks happily / smells nicely`).

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/module-types.ts` *(سقف سخت ≤ ۱۱۰ خط؛ نهایی `103` خط)*
  - افزودن یک سطر به اتحاد `RetrievalTargetTense`:
    `"adverbs-irregular-manner" | "adverbs-linking-adjective"`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-adverbs.ts` *(سقف ≤ ۱۶۰ خط؛ نهایی `130` خط)*
  - تابع خالص `checkAdverbsRetrievalSentence(sentence, lower, field, disclaimerFa)`:
    1. **`adverbs-irregular-manner` (جملهٔ ۱ — قید حالت بی‌قاعده `well / fast / hard / late / early` با فعل کنشی):**
       - چک ۱: وجود یکی از قیدهای بی‌قاعدهٔ جدول منبع (`well`, `fast`, `hard`, `late`, `early`, `high`, `long`, `straight`) در کنار فعل کنشی (بدون اینکه `hardly` یا `lately` به‌جای آن آمده باشد و بدون صفت‌بودن پیش از اسم مانند صرفاً `a hard worker` بدون قید).
       - چک ۲: نبود خطای ساختگی `fastly / goodly`، نبود صفت `good / polite / quick` در جایگاه قید پس از فعل کنشی (`speaks English good` / `drives fastly`) و نبود قرارگیری قید بین فعل متعدی و مفعول (`speaks well English` / `writes well novels`).
       - چک ۳: جملهٔ کامل انگلیسی (حداقل ۴ واژه با فاعل و فعل روشن).
    2. **`adverbs-linking-adjective` (جملهٔ ۲ — فعل ربطی `look / smell / taste / seem / feel / be` + صفت):**
       - چک ۱: وجود یکی از افعال ربطی منبع (`look(s/ed)`, `smell(s/ed)`, `taste(s/ed)`, `seem(s/ed)`, `feel(s/ed)`, `am/is/are/was/were`) همراه با صفت مناسب (`delicious`, `happy`, `good`, `friendly`, `tired`, `nice`, `great`, `fresh`, `warm`, `cold`, `sad`, `angry`, `quiet`, `polite`, `kind`, `wonderful`, `interesting`, `beautiful`, `sweet`, `bad`).
       - چک ۲: نبود قید `-ly` پس از فعل ربطی (`tastes deliciously` / `looks happily` / `smells nicely` / `seems sadly` / `feels badly` / `is friendlyly`) و نبود `well` در معنای صفت حسی پس از `smells / tastes`.
       - چک ۳: جملهٔ کامل انگلیسی (حداقل ۴ واژه).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-dispatch.ts` *(سقف سخت ≤ ۴۵ خط؛ نهایی `41` خط)*
  - ایمپورت `checkAdverbsRetrievalSentence` و افزودن `["adverbs-", checkAdverbsRetrievalSentence]` به `PREFIX_CHECKERS` (بدون هیچ تغییری در `retrieval-checker.ts` که روی `159` خط ثابت می‌ماند).
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/adverbs-retrieval.test.ts` *(سقف ≤ ۱۴۵ خط؛ نهایی `111` خط)*
  - آزمون هر ۲ حالت بازیابی روی جمله‌های درست (`My sister speaks English well.` · `Reza always works hard.` · `The soup smells delicious today.` · `Our new neighbor looks very friendly.`) و خطاهای هدف (`He drives fastly on the road.` · `She speaks well English.` · `She writes interesting novels good.` · `The soup tastes deliciously today.` · `He looks happily in class.`) + حفظ دیسپچ مباحث پیشین + کنترل سقف `≤ ۱۹۰` خط (`module-types.ts ≤ 110`، `retrieval-dispatch.ts ≤ 45`، `retrieval-checker.ts ≤ 175`) و نبود ایمپورت React/DOM.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین (`۱۱۶` تست) و تست جدید `adverbs-retrieval.test.ts` ۱۰۰٪ سبز شوند.
- [x] تمام فایل‌های ایجاد/ویرایش‌شده زیر سقف مجاز و بدون ایمپورت React/DOM باشند، و `compile_applet` + `lint_applet` بدون خطا عبور کنند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۱ (`2026-12-08`):**  
> - **تست‌های واحد:** `۱۲۰ / ۱۲۰` آزمون در تمام `۲۳` فایل تست (`۲۲` فایل در `src/lib/grammar-practice/__tests__/*.test.ts` + `src/lib/grammar-studio-upgrade.test.ts`) ۱۰۰٪ سبز (`fail: 0`)؛ شامل `۴` تست جدید در `adverbs-retrieval.test.ts` برای هر ۲ حالت بازیابی (`adverbs-irregular-manner` و `adverbs-linking-adjective`)، کشف خطاهای `fastly`، `speaks well English`، `writes ... good`، صفت‌بودن صرف `a hard worker`، `tastes deliciously`، `looks happily`، `smells well` و حفظ دیسپچ مباحث پیشین.  
> - **کنترل سقف خطوط خام (`split("\n").length`) و جداسازی لایه‌ها (بدون React/DOM):**  
>   - `src/lib/grammar-practice/module-types.ts`: `۱۰۳` خط *(≤ ۱۱۰)*  
>   - `src/lib/grammar-practice/retrieval-adverbs.ts`: `۱۳۰` خط *(≤ ۱۶۰)*  
>   - `src/lib/grammar-practice/retrieval-dispatch.ts`: `۴۱` خط *(≤ ۴۵)*  
>   - `src/lib/grammar-practice/retrieval-checker.ts`: `۱۵۹` خط *(≤ ۱۷۵؛ بدون تغییر)*  
>   - `src/lib/grammar-practice/__tests__/adverbs-retrieval.test.ts`: `۱۱۱` خط *(≤ ۱۴۵)*  
> - **بیلد و لینت:** `compile_applet` موفق و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار.  
> - **دست‌نخوردگی منابع و UI:** هیچ تغییری در `src/data/vision-one/*` و `src/components/book/grammar/*` داده نشد.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `vision-one:l4-g3` و ثبت در رجیستری (`Content & Registry`)

**هدف:** تدوین کامل محتوای آموزشی مبحث `vision-one:l4-g3` شامل هر ۵ کد خطای اختصاصی با نردبان ۳پله‌ای، نقشهٔ تصمیم‌گیری ۳شاخه‌ای بازآموزی و جدول سه‌سطری با فرمول‌های خالص LTR، هر ۲ چرخهٔ ۶مرحله‌ای استثناهای منبع (خطوط ۴۰۸–۴۲۷)، ۸ تمرین اصلی درجه‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) و ۲ تقویتی + ۲ انتقالی با پوشش عین‌به‌عین **هر ۴ تست منبع درس ۴ (خطوط ۸۱–۸۴)**، بازیابی ۲جمله‌ای و ثبت نهایی پایه دهم در `registry.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l4-g3-special-cases.ts` *(سقف ≤ ۱۸۵ خط؛ نهایی `181` خط)*
  - صادرات `V1_L4_G3_SPECIAL_CASES: readonly SpecialCaseModule[]` شامل **۲ چرخهٔ ۶مرحله‌ای کامل**:
    1. **چرخهٔ ۱ (`v1-l4-g3-sc-irregular-traps` — جدول بی‌قاعده‌ها و نکتهٔ خط ۴۲۷):**
       - گام ۱–۳: قاعدهٔ عمومی (`صفت + ly`) ↔ شرط استثنا (`good→well`, `fast/hard/late` بدون `-ly`؛ معنای متفاوت `hardly` = «به‌ندرت/به‌زحمت» و `lately` = «اخیراً»؛ صفت‌بودن `friendly`). مقایسهٔ `He works hard.` ↔ `He could hardly walk.` (`origin: "textbook"`) و `She is a friendly teacher.` ↔ `She speaks English well.` (`origin: "supplementary"`).
       - گام ۴ (تشخیص — `mcq`): `He was so weak that he could ___ stand.` ← `hardly` (`hard` / `fastly` / `lately` ← `l4g3-regularized-irregular-adverb`).
       - گام ۵ (راهنمای متمرکز): `hard` به معنای «به‌سختی» است، اما در این جمله معنای منفی «به‌زحمت/به‌ندرت» مد نظر است ← `hardly`.
       - گام ۶ (۳ تثبیت در بافت تازه):
         - `v1-l4-g3-sc1-c1` (`mcq`): `Sara studied ___ for the exam and answered all questions ___.` ← `hard / well` (`hardly / good`, `hard / goodly`, `hardly / well`).
         - `v1-l4-g3-sc1-c2` (`mcq`): `Have you seen Reza ___? He arrived ___ to class yesterday.` ← `lately / late` (`late / lately`, `lately / lately`, `late / late`).
         - `v1-l4-g3-sc1-c3` (`mcq`): `Our new neighbor is very ___. She always greets us ___.` ← `friendly / politely` (`friendly / polite`, `friendlyly / politely`, `friend / politely`).
    2. **چرخهٔ ۲ (`v1-l4-g3-sc-linking-position` — نکات خطوط ۴۲۲ و ۴۲۷: فعل ربطی + ممنوعیت بین فعل و مفعول):**
       - گام ۱–۳: قاعدهٔ عمومی (قید بعد از فعل می‌آید) ↔ شرط استثنا (بعد از افعال ربطی `be, seem, look, feel, taste, smell` صفت می‌آید نه قید؛ و قید حالت هرگز بین فعل و مفعول قرار نمی‌گیرد). مقایسهٔ `The people of the town generously helped poor people.` ✓ ↔ `helped generously poor people` ✗ (`origin: "textbook"`) و `He looks happy.` ✓ ↔ `He looks happily.` ✗ (`origin: "supplementary"`).
       - گام ۴ (تشخیص — `mcq`): `This soup smells ___.` ← `good` (`well` / `deliciously` / `happily` ← `l4g3-adverb-after-linking-verb`).
       - گام ۵ (راهنمای متمرکز): فعل `smells` یک فعل ربطی/حسی است و وضعیت سوپ را توصیف می‌کند؛ پس بعد از آن صفت (`good`) می‌آید نه قید.
       - گام ۶ (۳ تثبیت در بافت تازه):
         - `v1-l4-g3-sc2-c1` (`mcq`): `Which sentence has the correct adverb position?` ← `She speaks English well.` (`She speaks well English.` ← `l4g3-adverb-between-verb-and-object`، `She speaks English good.` ← `l4g3-adj-instead-of-adverb`، `She speaks English goodly.` ← `l4g3-regularized-irregular-adverb`).
         - `v1-l4-g3-sc2-c2` (`mcq`): `The old man looks ___ today after hearing the good news.` ← `happy` (`happily` / `goodly` / `well`).
         - `v1-l4-g3-sc2-c3` (`word-order`): مرتب‌سازی `Ali answered all the questions politely.` با بانک واژه `["politely.", "Ali answered", "all the questions"]` (پذیرش با/بدون `.` و کشف `answered politely all the questions` ← `l4g3-adverb-between-verb-and-object`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l4-g3-rules.ts` *(سقف ≤ ۱۶۵ خط؛ نهایی `118` خط)*
  - هر ۵ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای:
    1. `l4g3-regularized-irregular-adverb`: ساختن `fastly`, `goodly`, `friendlyly` یا خلط `hard/hardly` و `late/lately`.
    2. `l4g3-adj-instead-of-adverb`: آوردن صفت بعد از فعل کنشی (`writes good`, `answered polite`, `played happy`).
    3. `l4g3-adverb-after-linking-verb`: آوردن قید `-ly` بعد از افعال ربطی (`tastes deliciously`, `looks happily`, `smells well`).
    4. `l4g3-adverb-between-verb-and-object`: قرار دادن قید حالت میان فعل و مفعول (`helped generously poor people`, `speaks well English`).
    5. `l4g3-ly-spelling-rule`: خطای قاعدهٔ املای `-ly` (`happyly`, `comfortablely`, `scientificly`).
  - تعریف `V1_L4_G3_REMEDIATION` (`triggerAfterConsecutive: 2` — تمام `choiceEn`, `exampleEn`, `leftFormulaEn`, `rightFormulaEn` خالص LTR):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری):**
      1. `۱. فعل کنشی (توصیف چگونگی کار)`: `Action verb -> Adverb (-ly / well / fast / hard)` — نشانه: `write / drive / speak / work / answer` — مثال: `She writes novels well.`
      2. `۲. فعل ربطی (توصیف حالت فاعل)`: `be / seem / look / taste / smell -> Adjective` — نشانه: بیان وضعیت/حس فاعل نه عمل فیزیکی — مثال: `The soup tastes delicious.`
      3. `۳. جایگاه قید (هرگز بین فعل و مفعول!)`: `S + Adv + V + Obj  |  S + V + Obj + Adv` — نشانه: قبل از فعل اصلی یا پس از «فعل + مفعول» — مثال: `They generously helped poor people.`
    - **`comparisonRows` (۳ سطر مقایسه‌ای خالص LTR):**
      1. قیدهای بی‌قاعده و تله‌های معنایی: `good -> well | fast -> fast | hard -> hard | late -> late` ↔ `NOT: goodly / fastly | hardly != hard | lately != late`
      2. قواعد املای `-ly` (فرمول خط ۴۰۵): `happily / comfortably / scientifically` ↔ `NOT: happyly / comfortablely / scientificly`
      3. جایگاه درست قید و صفت ربطی (خطوط ۴۲۲ و ۴۲۷): `helped poor people generously | tastes delicious` ↔ `NOT: helped generously poor people | tastes deliciously`
    - **`reinforcementItemIds`:** `["v1-l4-g3-ref-1", "v1-l4-g3-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l4-g3-items.ts` *(سقف ≤ ۱۸۵ خط؛ نهایی `172` خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش عین‌به‌عین هر ۴ تست منبع درس ۴ (خطوط ۸۱–۸۴):**
    1. `v1-l4-g3-q1` (`easy` · `mcq` · `textbook` درس ۴ خط ۸۱ عیناً): `She's a good writer. She writes interesting novels ___.` ← `well` (`good`, `quiet` ← `l4g3-adj-instead-of-adverb`، `worse` ← `l4g3-regularized-irregular-adverb`).
    2. `v1-l4-g3-q2` (`easy` · `mcq` · `textbook` درس ۴ خط ۸۲ عیناً): `My brother is a fast driver. He always drives ___.` ← `fast` (`good`, `polite` ← `l4g3-adj-instead-of-adverb`، `slowly` ← `l4g3-regularized-irregular-adverb`).
    3. `v1-l4-g3-q3` (`easy` · `mcq` · `textbook` درس ۴ خط ۸۳ عیناً): `The teacher didn't ask an easy question. I answered it ___.` ← `hard` (`quick`, `good`, `easy` ← `l4g3-adj-instead-of-adverb`).
    4. `v1-l4-g3-q4` (`easy` · `mcq` · `textbook` درس ۴ خط ۸۴ عیناً): `Ali spoke with the tourists well. Actually, he answered all their questions ___.` ← `politely` (`good`, `polite` ← `l4g3-adj-instead-of-adverb`، `carelessly` ← `l4g3-regularized-irregular-adverb`).
    5. `v1-l4-g3-q5` (`medium` · `fill-blank` · `supplementary` — قاعدهٔ `y → ily` + تست لغزش املایی): `The children played ___ (happy) in the park.` ← `happily` (`happyly` ← `l4g3-ly-spelling-rule`، `happy` ← `l4g3-adj-instead-of-adverb`؛ لغزش تایپی `happpily` ← `spelling-mistake`).
    6. `v1-l4-g3-q6` (`medium` · `fill-blank` · `supplementary` — قاعدهٔ `able → ably` + تست لغزش املایی): `She sat ___ (comfortable) in the armchair.` ← `comfortably` (`comfortablely`, `comfortablly` ← `l4g3-ly-spelling-rule`، `comfortable` ← `l4g3-adj-instead-of-adverb`؛ لغزش تایپی `comfortabyl` ← `spelling-mistake`).
    7. `v1-l4-g3-q7` (`hard` · `mcq` · `textbook` — برگرفته از نکتهٔ کنکوری خط ۴۲۷ `He could hardly walk.`): `He was very sick and could ___ walk across the room.` ← `hardly` (`hard`, `fastly`, `lately` ← `l4g3-regularized-irregular-adverb`) + **پرسش استدلال و اطمینان دقیق سند بالادستی:** «چرا در جملهٔ `He works hard.` از `hard` استفاده کردیم اما در `He could hardly walk.` از `hardly`؟ میزان اطمینانت چقدر است؟».
    8. `v1-l4-g3-q8` (`hard` · `word-order` · `textbook` — برگرفته از جملهٔ رسمی نکتهٔ خط ۴۲۲): مرتب‌سازی `The people of the town generously helped poor people.` با بانک واژه `["poor people.", "generously", "The people of the town", "helped"]` (پذیرش هر دو جایگاه معتبر `The people of the town generously helped poor people.` و `The people of the town helped poor people generously.` با و بدون `.`، و کشف قطعی `helped generously poor people` ← `l4g3-adverb-between-verb-and-object`) + **پرسش استدلال و اطمینان:** «چرا نمی‌توانیم در این جمله قید `generously` را بین `helped` و `poor people` بگذاریم؟ میزان اطمینانت چقدر است؟».
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l4-g3-extra-items.ts` *(سقف ≤ ۱۰۰ خط؛ نهایی `83` خط)*
  - ۲ تمرین تقویتی پس از بازآموزی:
    - `v1-l4-g3-ref-1` (`medium` · `fill-blank` · `supplementary` — قاعدهٔ `ic → ically`): `Scientists test every new idea ___ (scientific).` ← `scientifically` (`scientificly` ← `l4g3-ly-spelling-rule`، `scientific` ← `l4g3-adj-instead-of-adverb`).
    - `v1-l4-g3-ref-2` (`medium` · `mcq` · `supplementary` — افعال ربطی خط ۴۲۷): `The food smells ___ and tastes ___!` ← `good / delicious` (`well / deliciously`, `good / deliciously`, `well / delicious` ← `l4g3-adverb-after-linking-verb`).
  - ۲ تمرین انتقالی:
    - `v1-l4-g3-tr-1` (`medium` · `mcq` · `supplementary` — صفت‌بودن `friendly` + قید `-ly`): `Our new neighbor is very ___. She always speaks ___ to everyone.` ← `friendly / politely`.
    - `v1-l4-g3-tr-2` (`hard` · `mcq` · `supplementary` — جایگاه قید و قید بی‌قاعده `well`): `Which sentence is grammatically correct?` ← `She speaks English well.` (`She speaks well English.` ← `l4g3-adverb-between-verb-and-object`، `She speaks English good.` ← `l4g3-adj-instead-of-adverb`، `She speaks English goodly.` ← `l4g3-regularized-irregular-adverb`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l4-g3.ts` *(سقف ≤ ۱۵۵ خط؛ نهایی `130` خط)*
  - `bookId: "vision-one"`, `lessonId: "l4-g3"`, `lessonNumber: 4`.
  - **پیش‌نیازها:** `l2-g1` (شناخت صفت و تفاوت آن با قید) و `r1` (ترتیب اجزای جمله).
  - **بررسی تشخیصی ۲سؤالی آغازین دقیق سند بالادستی:**
    1. در جفت جملهٔ `Reza is a hard worker. He works ___.` کدام گزینه درست است: `hard` یا `hardly`؟
    2. کدام جمله از نظر جایگاه قید حالت نادرست است؟ (`They generously helped poor people.` / `They helped generously poor people.` / `They helped poor people generously.`)
  - **تفکیک شفاف ۳ مثال منبع (`origin: "textbook"`) در برابر ۴ مثال تکمیلی (`origin: "supplementary"`):**
    - منبع: `Reza is a hard worker. He works hard.` (خط ۴۳۲) · `The people of the town generously helped poor people.` (خط ۴۲۲) · `He could hardly walk.` (خط ۴۲۷).
    - تکمیلی: `She speaks English well.` · `He answered the question politely.` · `The food smells delicious.` · `Our new neighbor is very friendly.`
  - **راهنمای ایمن مسیر ابهام (`ambiguousFallbackFa`):** ۳ پرسش کلیدی سند بالادستی: (۱) فعل جمله کنشی است یا ربطی (`be/seem/look/taste/smell`)؟ (۲) قید باقاعده است یا بی‌قاعده (`well/fast/hard/late`)؟ (۳) آیا قید بین فعل و مفعول نیفتاده است؟
  - **پیکربندی تمرین بازیابی بعدی (`retrievalPrompt` — ۲جمله‌ای سند بالادستی):**
    1. `l4g3-ret-irregular` (`adverbs-irregular-manner`): جملهٔ ۱ — جمله با قید حالت بی‌قاعده (`well / fast / hard / late`) برای یک فعل کنشی (مثلاً `My sister speaks English well.`).
    2. `l4g3-ret-linking` (`adverbs-linking-adjective`): جملهٔ ۲ — جمله با فعل ربطی (`looks / smells / tastes / seems`) + صفت (مثلاً `The soup smells delicious today.`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 5, minDistinctFormats: 3, requireSpecialCase: true }` (دقیقاً مطابق سند بالادستی: حداقل ۵ پاسخ درست در هر ۳ قالب + عبور از هر ۲ چرخهٔ استثناها).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/registry.ts` *(سقف ≤ ۵۰ خط؛ از `48` به `49` خط)*
  - ایمپورت و افزودن `V1_L4_G3_TOPIC` به آرایهٔ فشردهٔ `TOPICS` با کلید `vision-one:l4-g3` (تکمیل ۱۱/۱۱ مبحث کتاب `vision-one`).
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/v1-l4-g3.test.ts` *(سقف ≤ ۱۸۵ خط؛ نهایی `182` خط)* + ویرایش کمینهٔ ۱۰ فایل تست قبلی (`v1-r1.test.ts` تا `v1-l4-g2.test.ts` برای انتقال آزمون مبحث ثبت‌نشده از `vision-one:l4-g3` به `grade-11:g11-1-1`)
  - آزمون رجیستری کامل هر ۱۱ مبحث `vision-one` (`r1..l4-g3`) و ایزوله‌بودن `grade-11:g11-1-1`، پوشش عین‌به‌عین هر ۴ تست منبع درس ۴ (خطوط ۸۱–۸۴)، تطابق ۳ مثال منبع و تفکیک ۴ مثال تکمیلی، شلیک دقیق هر ۵ کد خطا + تفکیک `happyly` (`l4g3-ly-spelling-rule`) از `happpily` (`spelling-mistake`) + پذیرش هر دو جایگاه معتبر مرتب‌سازی در `q8`، جریان سرتاسری جلسه (بازآموزی ۳شاخه‌ای و جدول سه‌سطری خالص LTR، هر ۲ چرخهٔ ۶مرحله‌ای استثناها، ۳ قالب، بازیابی ۲جمله‌ای) و کنترل خودکار سقف `≤ ۱۹۰` خط.

**معیار پذیرش قدم ۲:**
- [x] تمام ۲۴ فایل تست واحد (`۲۳` فایل در `src/lib/grammar-practice/__tests__/*.test.ts` + `grammar-studio-upgrade.test.ts`) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشته باشد (`registry.ts ≤ 50`، `retrieval-checker.ts ≤ 175`، `module-types.ts ≤ 110`) و `src/data/vision-one/*` دست‌نخورده بماند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۲ (`2026-12-08`):**  
> - **تست‌های واحد:** `۱۲۵ / ۱۲۵` آزمون در تمام `۲۴` فایل تست (`۲۳` فایل در `src/lib/grammar-practice/__tests__/*.test.ts` + `src/lib/grammar-studio-upgrade.test.ts`) ۱۰۰٪ سبز (`fail: 0`)؛ شامل `۵` تست جدید در `v1-l4-g3.test.ts` (ثبت کامل ۱۱/۱۱ مبحث پایه دهم و ایزولاسیون `grade-11:g11-1-1`، پوشش عین‌به‌عین هر ۴ تست درس ۴ خطوط ۸۱–۸۴ و ۳ مثال منبع + ۴ تکمیلی، شلیک دقیق هر ۵ کد خطا + جداسازی `spelling-mistake` + پذیرش هر دو جایگاه معتبر `q8`، جریان سرتاسری جلسه شامل بازآموزی ۳شاخه‌ای/۳سطری خالص LTR و هر ۲ چرخهٔ ۶مرحله‌ای استثناها و بازیابی ۲جمله‌ای).  
> - **کنترل سقف خطوط خام (`split("\n").length`)، خلوص LTR و جداسازی لایه‌ها (بدون React/DOM):**  
>   - `src/lib/grammar-practice/topics/v1-l4-g3-special-cases.ts`: `۱۸۱` خط *(≤ ۱۸۵)*  
>   - `src/lib/grammar-practice/topics/v1-l4-g3-rules.ts`: `۱۱۸` خط *(≤ ۱۶۵)*  
>   - `src/lib/grammar-practice/topics/v1-l4-g3-items.ts`: `۱۷۲` خط *(≤ ۱۸۵)*  
>   - `src/lib/grammar-practice/topics/v1-l4-g3-extra-items.ts`: `۸۳` خط *(≤ ۱۰۰)*  
>   - `src/lib/grammar-practice/topics/v1-l4-g3.ts`: `۱۳۰` خط *(≤ ۱۵۵)*  
>   - `src/lib/grammar-practice/registry.ts`: `۴۹` خط *(≤ ۵۰)*  
>   - `src/lib/grammar-practice/__tests__/v1-l4-g3.test.ts`: `۱۸۲` خط *(≤ ۱۸۵)*  
> - **بیلد و لینت:** `compile_applet` موفق و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار.  
> - **دست‌نخوردگی منابع و UI:** هیچ تغییری در `src/data/vision-one/*` و `src/components/book/grammar/*` داده نشد.

---

### قدم ۳: همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (`Integration Guard`)

**هدف:** بدون هیچ تغییری در لایهٔ UI، تضمین استقلال ذخیره‌سازی پیشرفت `vision-one:l4-g3` در `vision_grammar_studio_v2` از ۱۰ مبحث قبلی (`r1..l4-g2`) و `completedByBook` و افزودن تمام فایل‌های جدید `l4-g3` به دروازهٔ خودکار کنترل سقف خطوط استودیو گرامر.

**فایل‌های ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-studio-upgrade.test.ts` *(سقف ≤ ۱۹۰ خط؛ از `183` به `185` خط)*
  - افزودن `retrieval-adverbs.ts` و هر ۵ فایل `v1-l4-g3*.ts` به دروازهٔ خودکار کنترل سقف `≤ ۱۹۰` خط.
  - افزودن ردیف `["l4-g3", 8, "l4g3-regularized-irregular-adverb"]` به `extraTopics` و تأیید استقلال پیشرفت هر ۱۱ مبحث پایه دهم از `completedByBook` و حفظ آن‌ها هنگام حذف `r1` یا تغییر وضعیت «مطالعه شد».

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد، بیلد (`compile_applet`) و لینت (`lint_applet`) بدون خطا عبور کنند.
- [x] `grammar-studio-upgrade.test.ts` زیر سقف `≤ ۱۹۰` خط باقی بماند و هیچ کامپوننت UI تغییر نکند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۳ (`2026-12-08`):**  
> - **تست‌های واحد:** `۱۲۵ / ۱۲۵` آزمون در تمام `۲۴` فایل تست (`۲۳` فایل در `src/lib/grammar-practice/__tests__/*.test.ts` + `src/lib/grammar-studio-upgrade.test.ts`) ۱۰۰٪ سبز (`fail: 0`)؛ استقلال کامل پیشرفت هر ۱۱ مبحث پایه دهم (`r1..l4-g3`) از `completedByBook` و حفظ آن‌ها هنگام حذف `r1` یا تغییر «مطالعه شد» تأیید شد.  
> - **کنترل سقف خطوط خام:** `src/lib/grammar-studio-upgrade.test.ts` برابر `۱۸۵` خط *(≤ ۱۹۰)* و تمام ۶ فایل جدید `l4-g3` در دروازهٔ خودکار کنترل سقف خطوط ثبت شدند.  
> - **بیلد، لینت و Zero UI Churn:** `compile_applet` موفق، `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار، و هیچ تغییری در `src/components/book/grammar/*` یا `src/data/vision-one/*` داده نشد.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت پایه دهم (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری مبحث پایانی پایه دهم (`vision-one:l4-g3`) در مرورگر واقعی Chromium (دسکتاپ `1280×800` تم روشن و تیره + موبایل `390×844`)، اطمینان از کارکرد دقیق هر ۵ کد خطا، بازآموزی ۳شاخه‌ای و جدول ۳سطری خالص LTR، هر ۲ چرخهٔ ۶مرحله‌ای استثناها، بازیابی ۲جمله‌ای، ماندگاری پس از ریلود، حفظ رفتار طبیعی کتاب پایه یازدهم (`grade-11:g11-1-1` ثبت‌نشده)، تأیید بیلد/لینت و تکمیل `۱۱ / ۱۱` ردیف پایه دهم در سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام ۲۴ فایل تست واحد (`src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`).
  - [x] تأیید سقف `≤ ۱۹۰` خط خام (`registry.ts ≤ 50`، `retrieval-dispatch.ts ≤ 45`، `retrieval-checker.ts ≤ 175`، `module-types.ts ≤ 110`) و دست‌نخوردگی `src/data/vision-one/*` و `src/components/book/grammar/*`.
  - [x] اجرای هم‌زمان `compile_applet` و `lint_applet`.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=vision-one&view=grammar` ← باز کردن `#grammar-l4-g3` (و تأیید اینکه همهٔ ۱۱ مبحث پایه دهم فعال‌اند).
  - [x] عبور کامل از جریان `l4-g3`:
    - بررسی تشخیصی ۲سؤالی آغازین (`hard` و جملهٔ نادرست `They helped generously poor people.`) ← ورود به تمرین‌ها.
    - حل هر ۴ تست منبع درس ۴ (`q1`: `well`، `q2`: `fast`، `q3`: `hard`، `q4`: `politely`).
    - آزمون جای‌خالی `q5` (`happyly` ← `l4g3-ly-spelling-rule`، `happpily` ← `spelling-mistake` ← اصلاح به `happily`) و `q6` (۲ خطای پیاپی `comfortablely` برای فعال‌سازی **کارت بازآموزی ۳شاخه‌ای و جدول ۳سطری خالص LTR** ← حل `ref-1`: `scientifically` و `ref-2`: `good / delicious` ← اصلاح `q6` به `comfortably`).
    - حل `q7` (`hardly` + ثبت استدلال/اطمینان) و `q8` (مرتب‌سازی `The people of the town generously helped poor people.` + استدلال/اطمینان) و تمرین‌های انتقالی (`tr-1` / `tr-2`).
    - عبور کامل از **هر ۲ چرخهٔ ۶مرحله‌ای استثناها**: چرخهٔ ۱ (خطای عمدی `hard` روی `could ___ stand` ← گام ۵ ← `hardly` ← ۳ تثبیت) و چرخهٔ ۲ (خطای عمدی `deliciously` روی `This soup smells ___` ← گام ۵ ← `good` ← ۳ تثبیت شامل مرتب‌سازی `Ali answered all the questions politely.`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` همراه با یادآوری نبود تسلط دائمی.
    - تست تمرین بازیابی ۲جمله‌ای (`My sister speaks English well.` و `The soup smells delicious today.`) و مشاهدهٔ بازخورد ساختاری سبز آفلاین.
    - ریلود کامل صفحه در تم تیره و تأیید ماندگاری `practiceProgressByBook["vision-one"]["l4-g3"].passed === true` در `vision_grammar_studio_v2` و نمایش `تمرین گذرانده شد` در هدر `#grammar-l4-g3` مستقل از «مطالعه شد» و `r1..l4-g2`.
  - [x] بررسی بصری اسکرین‌شات‌های دسکتاپ (روشن و تیره) و موبایل `390×844`: خوانایی RTL/LTR خالص، سرریز افقی `0px` و `0` خطای JS/React در کنسول.
- [x] **به‌روزرسانی وضعیت پوشش (بستن ۱۰۰٪ پایه دهم `۱۱ / ۱۱`):**
  - [x] تیک زدن ردیف `l4-g3` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی نهایی و راستی‌آزمایی قدم ۴ (`2026-12-08`):**  
> - **تست‌های خودکار، بیلد و لینت:** تمام `۱۲۵ / ۱۲۵` تست واحد در `۲۴` فایل تست ۱۰۰٪ سبز (`fail: 0`)، `compile_applet` موفق، و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار؛ تمام فایل‌های پروژه زیر سقف `≤ ۱۹۰` خط (`registry.ts = 49`، `retrieval-dispatch.ts = 41`، `retrieval-checker.ts = 159`، `module-types.ts = 103`، `grammar-studio-upgrade.test.ts = 185`).  
> - **ممیزی زندهٔ Chromium (`1280×800` تم روشن/تیره + موبایل `390×844`):** حضور هر ۱۱ کارت پایه دهم در `/?book=vision-one&view=grammar` و عبور کامل از `#grammar-l4-g3` تأیید شد: تشخیصی ۲سؤالی، هر ۴ تست عین‌به‌عین درس ۴ (`q1..q4`)، تفکیک `happyly` (`l4g3-ly-spelling-rule`) از `happpily` (`spelling-mistake`) در `q5`، فعال‌سازی کارت بازآموزی ۳شاخه‌ای و جدول ۳سطری خالص LTR روی ۲ خطای پیاپی `comfortablely` در `q6` + `ref-1`/`ref-2`، استدلال و اطمینان روی `q7`/`q8`، عبور کامل از هر ۲ چرخهٔ ۶مرحله‌ای استثناها (از جمله گام ۵ و مرتب‌سازی `Ali answered all the questions politely.`)، بنر تکمیل و یادآوری نبود تسلط دائمی، بررسی ساختاری سبز (`۶` چک سبز) روی ۲ جملهٔ بازیابی، ماندگاری `practiceProgressByBook["vision-one"]["l4-g3"].passed === true` و نشان `تمرین گذرانده شد` پس از ریلود در تم تیره مستقل از «مطالعه شد»، ایزوله‌ماندن `grade-11:g11-1-1` در `/?book=grade-11&view=grammar`، سرریز افقی `0px` در دسکتاپ روشن/تیره و موبایل `390×844`، و `۰` خطای JS/React در کنسول.  
> - **بستن پوشش پایه دهم (`۱۱ / ۱۱` = ۱۰۰٪):** ردیف `l4-g3` در `grammar-teaching-system-master-plan.md` تیک خورد و به `تمرین و بازخورد اضافه شد` تغییر یافت.
