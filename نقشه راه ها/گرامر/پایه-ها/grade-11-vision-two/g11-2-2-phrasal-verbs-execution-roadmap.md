# نقشهٔ راه اجرایی مبحث `[g11-2-2]` — افعال دوکلمه‌ای جدانشدنی و جداشدنی (`Phrasal Verbs: Inseparable & Separable`)

> **پایه / کتاب / درس:** پایه یازدهم · `grade-11` (Vision 2) · درس ۲ — **پنجمین مبحث پایه یازدهم (`۵ / ۹`) و دومین مبحث درس ۲ پایه یازدهم (`۲ / ۳`)**  
> **شناسهٔ مبحث:** `g11-2-2` (کلید سراسری رجیستری: `grade-11:g11-2-2`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۸ (`2026-12-09`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md)  
> - [`../grade-11__g11-1-1_to_g11-3-3.md`](../grade-11__g11-1-1_to_g11-3-3.md) *(خطوط ۳۸۸ تا ۵۰۰)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** تکمیل ۱۰۰٪ پایه دهم (`۱۱ / ۱۱`)، تکمیل ۱۰۰٪ درس ۱ پایه یازدهم (`۳ / ۳`: `g11-1-1..g11-1-3`) و تکمیل مبحث اول درس ۲ (`grade-11:g11-2-1`) شامل موتور تمرین تطبیقی، زیردیسپچر کتاب‌محور `retrieval-grade-11.ts`، بشکهٔ رجیستری `topics/grade-11-topics.ts`، گارد اختصاصی پایه یازدهم (`grade-11-studio-guard.test.ts`) و UI یکپارچهٔ RTL در نمای «گرامر» و تب «گرامر» درس ۲ در «فهرست»  
> **وضعیت اجرا:** آمادهٔ اجرا (`۰ / ۴` قدم تکمیل شده)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور + فرهنگ‌لغت ساخت‌یافتهٔ ۷۰ موردی منبع:**
   - هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
   - یک ماژول دادهٔ خالصِ آفلاین (`src/lib/grammar-practice/phrasal-verbs-lexicon.ts`) شامل تمام **۲۰ فعل جداشدنی** جدول صفحهٔ ۶۶ (خطوط ۷۸۷–۷۹۶) و تمام **۵۰ مورد جدانشدنی و «صفت + حرف اضافه»** جدول صفحهٔ ۶۵ (خطوط ۷۴۲–۷۶۶) با برچسب دقیق `separable: true | false` ساخته می‌شود تا هم بررسی‌کنندهٔ بازیابی و هم تست‌ها بر پایهٔ یک منبع حقیقت واحد عمل کنند.
2. **دست‌نخوردگی کامل منابع پایه یازدهم + مدیریت شفاف ۳ نکتهٔ واقعی منبع در لایهٔ تمرین:**
   - فایل‌های `src/data/grade-11/grammar.ts` (خطوط ۷۱۷–۸۱۷)، `src/data/grade-11/questions-lesson-2.ts`، `src/data/grade-11/questions-comprehensive.ts` و `src/data/grade-11/quiz-seed.ts` مطلقاً تغییر داده نمی‌شوند.
   - **غلط تایپی خط ۷۵۹ منبع (`keep of` به‌جای `keep off`):** در جدول صفحهٔ ۶۵ منبع، عبارت `keep of` ثبت شده (در حالی که در `QUESTIONS_COMPREHENSIVE` خط ۸۲ شکل صحیح `keeps off` آمده است). در لایهٔ تمرین، فایل منبع دست‌نخورده می‌ماند، `keep of` به‌عنوان تلهٔ گنگ در تست‌ها استفاده نمی‌شود و در فرهنگ‌لغت آفلاین، `keep off` به‌عنوان شکل استانداردِ هم‌ارزِ ردیف خط ۷۵۹ ثبت و مستند می‌گردد.
   - **هم‌پوشانی دوگانهٔ `look up` (خط ۷۶۵ جدانشدنی «نگاه کردن به بالا» در برابر خط ۷۹۰ جداشدنی «گشتن به دنبال معنی لغت»):** این دوگانگی منبع محور اختصاصی **مورد ویژهٔ ۱** است و در فرهنگ‌لغت و بررسی‌کنندهٔ بازیابی با تفکیک معنایی (مفعولِ واژه/لغت/ضمیر ← جداشدنی `look it up` در برابر جهتِ بدون مفعول) مدیریت می‌شود تا هیچ تعارضی در ارزیابی ایجاد نشود.
   - **شفافیت پوشش بانک تست منبع (ممیزی واقعی `questions-lesson-2.ts` و `questions-comprehensive.ts`):** در ۲۰ تست دستهٔ `grammar` درس ۲ (`questions-lesson-2.ts` خطوط ۴۸–۶۷)، ۱۲ تست مربوط به `g11-2-1` (حال کامل) و ۸ تست مربوط به `g11-2-3` (اسم مصدر) است و هیچ تست `category: "grammar"` مستقل برای `g11-2-2` وجود ندارد؛ در مقابل:
     - **تست کنکوری رسمی حل‌شدهٔ خود درسنامه (`grammar.ts` خطوط ۸۰۸–۸۱۴):** `A: Where are the letters I put on the kitchen table? — B: I picked them up and took them to the post office.` *(با ۴ گزینهٔ واقعیِ توضیح‌داده‌شده در پاسخ تشریحی خط ۸۱۴: `picked them up` ✓ در برابر `picked up them`، `picked letters up` و `picked up letters`)* به‌طور کامل به تمرین کنکوری اصلی تبدیل می‌شود.
     - **۳ تست واقعی مرتبط از بخش واژگان/جمع‌بندی منبع عیناً در تمرین‌های تقویتی/انتقالی و تثبیت پوشش داده می‌شوند:**
       1. `QUESTIONS_LESSON_2` خط ۴۰ (`look after` — جدول جدانشدنی خط ۷۵۴): `I want to go back to work if I can find somebody to ________ the children.` ← `look after`
       2. `QUESTIONS_COMPREHENSIVE` خط ۸۲ (`belongs to / depends on / gives up / keeps off`): `The car parked just on the corner of the street ________ the richest man in the town.` ← `belongs to`
       3. `QUESTIONS_COMPREHENSIVE` خط ۱۰۶ (`ashamed of` — جدول جدانشدنی خط ۷۵۳): `I really felt ________ of the very impolite behavior that my friend had at the party.` ← `ashamed`
     - **تفکیک شفاف مثال‌های منبع (`origin: "textbook"`) در برابر مثال‌های تکمیلی (`origin: "supplementary"`):**
       - هر **۵ مثال عینی** خطوط ۷۳۳–۸۰۸ `src/data/grade-11/grammar.ts` (`A: Is the boy afraid of the leopards? → B: Yes, he is afraid of them.`، `A: Please listen to the radio after dinner. → B: Ok, I'll listen to it.`، `Turn on the TV please. = Turn the TV on please. = Turn it on please.`، `Not: Turn on it please. ✗`، `A: Where are the letters I put on the kitchen table? — B: I picked them up and took them to the post office.`) با برچسب `origin: "textbook"`.
       - **۴ مثال تکمیلی** دقیق مبتنی بر دو جدول ۶۵–۶۶ منبع (`If you don't know the word, look it up in the dictionary.`، `You can always depend on him. (NOT: depend him on)`، `We must wait for her at the station. (NOT: wait her for)`، `She woke up her brother. = She woke her brother up. → She woke him up.`) با برچسب `origin: "supplementary"`.
3. **بهره‌برداری بدون تغییر از زیرساخت UI موجود (Zero UI Churn) + خلوص ۱۰۰٪ LTR:**
   - هیچ تغییری در `src/components/book/grammar/*` یا `src/lib/grammar-practice/normalizer.ts` انجام نمی‌شود.
   - تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn` و `rightFormulaEn` در `g11-2-2-rules.ts` منحصراً انگلیسی/ASCII (بدون هیچ کاراکتر فارسی درون بلوک‌های `dir="ltr"`) خواهند بود.
4. **پوشش کامل هر ۴ کد خطای سند بالادستی + تفکیک املا + پذیرش هر دو ترتیب مفعول اسمی در جداشدنی‌ها:**
   - `g11-2-2-pronoun-after-separable`: قرار دادن ضمیر مفعولی بعد از جزء قیدی در افعال جداشدنی (`Turn on it`, `picked up them`, `woke up him`, `put on it`, `look up it`).
   - `g11-2-2-split-inseparable`: جدا کردن فعل جدانشدنی یا ترکیب «صفت + حرف اضافه» با اسم یا ضمیر (`look him after`, `listen it to`, `afraid them of`, `wait her for`, `depend him on`, `insist it on`).
   - `g11-2-2-pronoun-agreement`: انتخاب ضمیر مفعولی ناسازگار از نظر شمار/جنس با مرجع قبلی (`the letters / shoes / leopards → it` به‌جای `them` یا `the TV / coat / jacket → them` به‌جای `it`).
   - `g11-2-2-subject-pronoun-used`: استفاده از ضمیر فاعلی به‌جای ضمیر مفعولی (`picked they up`, `wait for he`, `afraid of they`, `woke he up`, `depend on he`).
   - **پذیرش پاسخ‌های معادل:** در افعال جداشدنی با مفعول **اسمی** (مانند `Turn on the TV` / `Turn the TV on` یا `Put on your jacket` / `Put your jacket on`) هر دو چیدمان به‌صورت یکسان «درست» ارزیابی شوند؛ اما با مفعول **ضمیری** فقط چیدمان میانی (`Turn it on` / `Put it on`) پذیرفته شود.
5. **کنترل سخت سقف خطوط فایل‌های پایه (`≤ ۱۹۰` خط خام) و ظرفیت پایدار برای ادامهٔ پایه یازدهم:**
   - **`module-types.ts`:** افزودن ۱ سطر برای ۳ حالت بازیابی `g11-2-2-*` (`107` → **`108 ≤ 110`** خط).
   - **`retrieval-grade-11.ts`:** افزودن ۱ ایمپورت و ۱ ردیف `["g11-2-2-", checkPhrasalVerbsRetrievalSentence]` (`28` → **`30 ≤ 35`** خط؛ همچنان ۵ خط ظرفیت آزاد برای `g11-2-3..g11-3-3`).
   - **`topics/grade-11-topics.ts`:** افزودن ایمپورت `G11_2_2_TOPIC` و ثبت در آرایهٔ تک‌خطی (`12` → **`13 ≤ 15`** خط).
   - **`retrieval-dispatch.ts` (`43 ≤ 45`)، `retrieval-checker.ts` (`159 ≤ 175`)، `registry.ts` (`40 ≤ 50`) و `src/lib/grammar-studio-upgrade.test.ts` (`185`)** همگی **کاملاً دست‌نخورده** باقی می‌مانند.
6. **انتقال ایزولاسیون مبحث ثبت‌نشده به سومین مبحث درس ۲ پایه یازدهم (`grade-11:g11-2-3`):**
   - با ثبت `grade-11:g11-2-2` (جمعاً ۱۶ مبحث ثبت‌شده: ۱۱ در `vision-one` + ۵ در `grade-11`)، آزمون ایزولاسیون مبحث ثبت‌نشده در ۱۵ فایل تست پیشین (`v1-r1.test.ts` تا `v1-l4-g3.test.ts` + `g11-1-1.test.ts` تا `g11-2-1.test.ts`) از `("grade-11", "g11-2-2")` به `("grade-11", "g11-2-3")` منتقل می‌گردد.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── module-types.ts                                        (قدم ۱ — ویرایش کمینه: افزودن ۳ حالت g11-2-2-* در RetrievalTargetTense؛ 108 ≤ 110 خط)
    ├── phrasal-verbs-lexicon.ts                               (قدم ۱ — ایجاد: فرهنگ‌لغت آفلاین ۲۰ فعل جداشدنی + ۵۰ مورد جدانشدنی/صفت+حرف‌اضافه منبع با برچسب separable و یادداشت look up / keep off؛ ≤ 105 خط)
    ├── retrieval-phrasal-verbs.ts                             (قدم ۱ — ایجاد: بررسی‌کنندهٔ آفلاین توکنی ۳ محور بازیابی جداشدنی+ضمیر، جدانشدنی+ضمیر/اسم و جفت تقابلی مفعول اسمی/ضمیری؛ ≤ 165 خط)
    ├── retrieval-grade-11.ts                                  (قدم ۱ — ویرایش کمینه: افزودن پیشوند "g11-2-2-"؛ 30 ≤ 35 خط؛ retrieval-dispatch.ts دست‌نخورده روی 43 خط)
    ├── topics/
    │   ├── grade-11-topics.ts                                 (قدم ۲ — ویرایش کمینه: افزودن G11_2_2_TOPIC در آرایه؛ 13 ≤ 15 خط؛ registry.ts دست‌نخورده روی 40 خط)
    │   ├── g11-2-2-special-case-look-up.ts                    (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه ۱ — دوگانگی look up در دو جدول منبع + معیار معنایی on/off در depend on و get on در برابر put on/turn on؛ ≤ 140 خط)
    │   ├── g11-2-2-special-case-pronouns.ts                   (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه ۲ — تلهٔ مطابقت شمار ضمیر و ضمیر فاعلی/مفعولی + تست کنکوری رسمی خط ۸۰۸ منبع و صفت+حرف‌اضافه؛ ≤ 140 خط)
    │   ├── g11-2-2-rules.ts                                   (قدم ۲ — ایجاد: ۴ کد خطای g11-2-2، نردبان ۳پله‌ای، نقشهٔ ۳شاخه‌ای و جدول تقابلی ۲×۲ خالص LTR؛ ≤ 165 خط)
    │   ├── g11-2-2-items.ts                                   (قدم ۲ — ایجاد: ۸ تمرین اصلی در ۳ قالب mcq/fill-blank/word-order شامل تست کنکوری خط ۸۰۸، پرسش استدلال/اطمینان، تفکیک املا و پذیرش دو ترتیب مفعول اسمی؛ ≤ 185 خط)
    │   ├── g11-2-2-extra-items.ts                             (قدم ۲ — ایجاد: ۲ تمرین تقویتی + ۲ تمرین انتقالی با پوشش ۳ تست واقعی منبع L40/L82/L106 و تبدیل ضمیر؛ ≤ 115 خط)
    │   └── g11-2-2.ts                                         (قدم ۲ — ایجاد: متادیتا، تشخیصی ۳سؤالی، ۵ مثال عینی منبع + ۴ تکمیلی، بازیابی ۳بخشی، مسیر ایمن افعال خارج جدول و معیار ۶ پاسخ؛ ≤ 165 خط)
    └── __tests__/
        ├── phrasal-verbs-retrieval.test.ts                    (قدم ۱ — ایجاد: تست فرهنگ‌لغت ۷۰ موردی، هر ۳ حالت بازیابی g11-2-2، ایمنی افعال خارج جدول، دیسپچ g11- و سقف خطوط؛ ≤ 155 خط)
        ├── g11-2-2.test.ts                                    (قدم ۲ — ایجاد: تست رجیستری ۱۶ مبحث، ۵ مثال منبع + ۳ تست واقعی منبع + تست کنکوری L808، هر ۴ کد خطا، دو چرخهٔ ۶مرحله‌ای، LTR خالص و سقف خطوط؛ ≤ 185 خط)
        ├── v1-r1.test.ts .. g11-2-1.test.ts (۱۵ فایل)         (قدم ۲ — ویرایش کمینه: انتقال آزمون مبحث ثبت‌نشده به grade-11:g11-2-3)
        └── grade-11-studio-guard.test.ts                      (قدم ۳ — ویرایش: افزودن استقلال استور grade-11:g11-2-2 کنار g11-1-1..g11-2-1 و vision-one و completedByBook + سقف فایل‌های جدید؛ ≤ 165 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | فرهنگ‌لغت ۷۰ موردی منبع + بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی `g11-2-2` + اتصال به `retrieval-grade-11.ts` | Domain / Pure Logic | `phrasal-verbs-lexicon.ts` (`≤ 105` خط)، `retrieval-phrasal-verbs.ts` (`≤ 165` خط)، ویرایش `module-types.ts` (`108 ≤ 110` خط) و `retrieval-grade-11.ts` (`30 ≤ 35` خط) + تست واحد (`≤ 155` خط) | زیرساخت `g11-2-1` | در انتظار |
| **قدم ۲** | بستهٔ محتوای `grade-11:g11-2-2` (۴ کد خطا، ۲ چرخهٔ ۶مرحله‌ای، تست کنکوری L808 + ۳ تست منبع، جدول ۲×۲ LTR) و ثبت در `grade-11-topics.ts` | Content / Registry | `g11-2-2*.ts` (`6` فایل، همگی `≤ 185` خط)، `grade-11-topics.ts` (`13 ≤ 15` خط)، `g11-2-2.test.ts` (`≤ 185` خط) + انتقال ایزولاسیون ۱۵ تست به `g11-2-3` | قدم ۱ | در انتظار |
| **قدم ۳** | گسترش گارد استقلال استور پایه یازدهم (`۵ / ۹`) و دروازهٔ سقف خطوط | Integration / Guard | به‌روزرسانی `grade-11-studio-guard.test.ts` (`≤ 165` خط؛ استقلال `g11-2-2` از `g11-1-1..g11-2-1`، `vision-one` و `completedByBook`) | قدم ۱ و ۲ | در انتظار |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (نمای گرامر + تب گرامر درس ۲ در فهرست، روشن/تیره/موبایل) و سند جامع | QA / Verification | ممیزی زنده روی `#grammar-g11-2-2`، تأیید هم‌زیستی با `g11-2-1` و ایزولاسیون `g11-2-3`، RTL/LTR خالص، Lint/Build و سند جامع | قدم ۳ | در انتظار |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [ ] **قدم ۱:** فرهنگ‌لغت ۷۰ موردی منبع و بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۳بخشی مبحث `g11-2-2` (`Domain Extensions`)
- [ ] **قدم ۲:** بستهٔ محتوای `grade-11:g11-2-2` و ثبت در `grade-11-topics.ts` (`Content & Registry`)
- [ ] **قدم ۳:** گسترش گارد استقلال استور پایه یازدهم و دروازهٔ سقف خطوط (`Integration Guard`)
- [ ] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: فرهنگ‌لغت ۷۰ موردی منبع و بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی `g11-2-2` (`Domain Extensions`)

**هدف:** ساخت فرهنگ‌لغت ساخت‌یافتهٔ ۱۰۰٪ آفلاین شامل تمام **۲۰ فعل جداشدنی** صفحهٔ ۶۶ و **۵۰ مورد جدانشدنی / صفت + حرف اضافه** صفحهٔ ۶۵، پیاده‌سازی بررسی‌کنندهٔ توکنیِ آفلاین برای تمرین بازیابی ۳بخشی مبحث `grade-11:g11-2-2` (۱: فعل جداشدنی با ضمیر مفعولی در وسط؛ ۲: فعل یا صفت جدانشدنی با مفعول پس از حرف اضافه؛ ۳: جفت/جملهٔ تقابلی شامل دو جایگاه مفعول اسمی یا تقابل `on` جداشدنی در برابر `on` جدانشدنی) با مسیر ایمن برای افعال خارج از جدول، و اتصال آن به `retrieval-grade-11.ts` بدون دست‌زدن به `retrieval-dispatch.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/module-types.ts` *(سقف سخت ≤ ۱۱۰ خط؛ واقعی: `108` خط)*
  - افزودن یک سطر به اتحاد `RetrievalTargetTense`:
    `"g11-2-2-separable-pronoun" | "g11-2-2-inseparable-object" | "g11-2-2-noun-vs-pronoun-pair"`.
- [x] **ایجاد:** `src/lib/grammar-practice/phrasal-verbs-lexicon.ts` *(سقف ≤ ۱۰۵ خط؛ واقعی: `99` خط)*
  - صادرات `SEPARABLE_PHRASAL_VERBS` (دقیقاً ۲۰ مورد جدول خط ۷۸۷–۷۹۶: `turn on, turn off, turn up, turn down, give back, call back, pick up, look up, wake up, put on, take off, take apart, put out, throw away, find out, add up, keep on, bring up, use up, figure out` به‌همراه صرف‌های گذشته/سوم‌شخص/استمراری پایه‌های فعلی مثل `turned, gave, picked, looked, woke, put, took, threw, found, kept, brought` و `give up` از تست جامع خط ۸۴).
  - صادرات `INSEPARABLE_PHRASAL_ENTRIES` (دقیقاً ۵۰ مورد جدول خطوط ۷۴۲–۷۶۶ از جمله `listen to, afraid of, look after, look for, look at, wait for, depend on, rely on, interested in, responsible for, similar to, different from, sorry about, tired of, ashamed of, talk to/about, speak to/about, get on, get off, keep off [هم‌ارز چاپی keep of خط ۷۵۹], ...` به‌همراه برچسب `separable: false` و یادداشت دوگانگی `look up`).
  - صادرات فهرست ضمایر مفعولی `OBJECT_PRONOUNS = ["me", "you", "him", "her", "it", "us", "them"]`، ضمایر فاعلی خطاساز در جایگاه مفعول `SUBJECT_ONLY_PRONOUNS = ["i", "he", "she", "we", "they"]` و ۸ جزء قیدی معیار کنکور `SEPARABLE_PARTICLES = ["up", "down", "on", "off", "back", "away", "apart", "out"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-phrasal-verbs.ts` *(سقف ≤ ۱۶۵ خط؛ واقعی: `159` خط)*
  - تابع خالص `checkPhrasalVerbsRetrievalSentence(sentence, lower, field, disclaimerFa)` با تحلیل توکنی و مسیر ایمن برای افعال خارج از جدول ۷۰ موردی:
    1. **`g11-2-2-separable-pronoun` (کاربرد فعل جداشدنی با ضمیر مفعولی در وسط):**
       - چک ۱ (`g11-2-2-sep-verb-found`): شناسایی یکی از افعال جداشدنی جدول ۲۰تایی (با تمام صورت‌های صرفی مثل `turned ... on`, `picked ... up`, `put ... on`, `looked ... up`, `woke ... up`, `took ... off`). اگر فعل خارج از جدول ۷۰ موردی باشد، پیام ایمن و غیرقطعی نمایش دهد.
       - چک ۲ (`g11-2-2-sep-pronoun-middle`): قرار گرفتن ضمیر مفعولی (`me/you/him/her/it/us/them`) **دقیقاً میان فعل و جزء قیدی** (`Verb + ObjectPronoun + Particle`) و کشف صریح تلهٔ ضمیر بعد از جزء قیدی (`turn on it`, `picked up them` ✗) و ضمیر فاعلی (`picked they up`, `woke he up` ✗).
       - چک ۳ (`g11-2-2-sep-complete`): کامل بودن جمله (حداقل ۵ واژه) بدون ترکیب غیرمجاز.
    2. **`g11-2-2-inseparable-object` (کاربرد فعل جدانشدنی یا صفت + حرف اضافه با مفعول پس از حرف اضافه):**
       - چک ۱ (`g11-2-2-insep-entry-found`): شناسایی یکی از اقلام جدول ۵۰ موردی جدانشدنی (مانند `listen to`, `look after`, `wait for`, `depend on`, `afraid of`, `interested in`, `responsible for`, `get on/off`).
       - چک ۲ (`g11-2-2-insep-object-after-prep`): قرار گرفتن مفعول (ضمیر مفعولی یا اسم) **پس از حرف اضافه** (`Verb/Adj + Prep + Obj`) و کشف صریح خطای شکستن جدانشدنی (`look him after`, `listen it to`, `afraid them of`, `depend him on` ✗) و ضمیر فاعلی (`wait for he`, `afraid of they` ✗).
       - چک ۳ (`g11-2-2-insep-complete`): کامل بودن جمله (حداقل ۵ واژه).
    3. **`g11-2-2-noun-vs-pronoun-pair` (کاربرد ترکیبی مفعول اسمی و تبدیل به ضمیر، یا تقابل دو فعل هم‌حرف‌اضافه مانند `put on` در برابر `depend on`):**
       - چک ۱ (`g11-2-2-pair-noun-form`): وجود یک ساختار معتبر با مفعول اسمی (در فعل جداشدنی **هر دو ترتیب** `Turn on the TV` و `Turn the TV on` پذیرفته شود و در بازخورد یادآوری گردد که هر دو با اسم مجازند).
       - چک ۲ (`g11-2-2-pair-pronoun-form`): وجود یک ساختار معتبر با ضمیر مفعولی در جایگاه صحیح (`Turn it on` / `look it up` در جداشدنی یا `depend on him` / `wait for it` در جدانشدنی) بدون هیچ‌یک از خطاهای جایگاه یا ضمیر فاعلی.
       - چک ۳ (`g11-2-2-pair-complete`): کامل بودن جفت/جملهٔ ترکیبی (حداقل ۷ واژه).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-11.ts` *(سقف سخت ≤ ۳۵ خط؛ واقعی: `30` خط)*
  - افزودن ایمپورت `checkPhrasalVerbsRetrievalSentence` و ردیف `["g11-2-2-", checkPhrasalVerbsRetrievalSentence]` در `GRADE_11_CHECKERS`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/phrasal-verbs-retrieval.test.ts` *(سقف ≤ ۱۵۵ خط؛ واقعی: `149` خط)*
  - آزمون شمارش و صحت فرهنگ‌لغت (۲۰ جداشدنی + ۵۰ جدانشدنی، تفکیک دوگانگی `look up` و هم‌ارزی `keep off`).
  - آزمون هر ۳ حالت بازیابی روی ورودی‌های معتبر (`I picked them up from the floor.`، `Please turn it on right now.`، `We must wait for her at the station.`، `He is afraid of them.`، `Turn the TV on, or turn it on now.`، `Put your jacket on and depend on him.`) و تله‌های هدف (`Turn on it`, `I picked up them`, `I picked they up`, `He looked him after`, `She is afraid them of`, `We wait for he`, `depend him on`) + مسیر ایمن برای فعل خارج از جدول + سازگاری با `g11-1-1..g11-2-1` و پایه دهم + کنترل سقف خطوط و خلوص Pure TS.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین + تست جدید `phrasal-verbs-retrieval.test.ts` ۱۰۰٪ سبز شوند.
- [x] تمام فایل‌ها زیر سقف مجاز (`module-types.ts = 108 ≤ 110`، `retrieval-dispatch.ts = 43 ≤ 45`، `retrieval-grade-11.ts = 30 ≤ 35`، `phrasal-verbs-lexicon.ts = 99 ≤ 105`، `retrieval-phrasal-verbs.ts = 159 ≤ 165`، `phrasal-verbs-retrieval.test.ts = 149 ≤ 155`) و بدون ایمپورت React/DOM بوده و `compile_applet` + `lint_applet` بدون خطا عبور کنند.

> **نتیجهٔ ممیزی قدم ۱ (ثبت‌شده پس از اجرا — ۹ دسامبر ۲۰۲۶):**
> - **تست‌های واحد:** `177 pass / 0 fail` در کل مجموعهٔ `src/lib/grammar-practice/__tests__/*.test.ts` + `src/lib/grammar-studio-upgrade.test.ts` (شامل ۶ تست جدید `phrasal-verbs-retrieval.test.ts` با پوشش کامل ۲۰ جداشدنی + ۵۰ جدانشدنی، دوگانگی `look up`، هم‌ارزی `keep off / keep of`، هر ۳ حالت بازیابی، تله‌های ضمیر و شکستن جدانشدنی، مسیر ایمن خارج از جدول و سازگاری با `g11-2-1` و پایهٔ دهم).
> - **سقف حجم و خلوص معماری (Pure TS):** `module-types.ts` (`108 ≤ 110`)، `retrieval-dispatch.ts` (`43 ≤ 45` بدون تغییر)، `retrieval-grade-11.ts` (`30 ≤ 35`)، `phrasal-verbs-lexicon.ts` (`99 ≤ 105`)، `retrieval-phrasal-verbs.ts` (`159 ≤ 165`)، `phrasal-verbs-retrieval.test.ts` (`149 ≤ 155`) — بدون ایمپورت React/DOM.
> - **بیلد و لینت:** `compile_applet` و `lint_applet` (`eslint .`) هر دو بدون خطا و هشدار عبور کردند.

---

### قدم ۲: بستهٔ محتوای اختصاصی `grade-11:g11-2-2` و ثبت در `grade-11-topics.ts` (`Content & Registry`)

**هدف:** تدوین کامل محتوای آموزشی مبحث `grade-11:g11-2-2` شامل هر ۴ کد خطای سند بالادستی با نردبان ۳پله‌ای، نقشهٔ تصمیم‌گیری ۳شاخه‌ای و جدول تقابلی ۲×۲ (اسم/ضمیر × جداشدنی/جدانشدنی) خالص LTR، **۲ چرخهٔ ۶مرحله‌ای مورد ویژه** (۱: دوگانگی `look up` و تلهٔ `on/off` در جدانشدنی‌هایی مثل `depend on` و `get on/off`؛ ۲: تست کنکوری رسمی خط ۸۰۸ منبع + مطابقت شمار ضمیر و ضمیر فاعلی/مفعولی)، ۸ تمرین اصلی در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پذیرش هر دو ترتیب مفعول اسمی در جداشدنی‌ها، پرسش استدلال/اطمینان و تفکیک املا، ۲ تمرین تقویتی + ۲ تمرین انتقالی با پوشش ۳ تست واقعی منبع (`L40`, `L82`, `L106`)، بازیابی ۳بخشی و ثبت در `grade-11-topics.ts` بدون تغییر `registry.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-2-2-special-case-look-up.ts` *(سقف ≤ ۱۴۰ خط؛ واقعی: `115` خط)*
  - صادرات `G11_2_2_SPECIAL_CASE_LOOK_UP: SpecialCaseModule` — **چرخهٔ ۶مرحله‌ای مورد ویژه ۱** (`g11-2-2-sc-look-up-and-on-trap` — خطوط ۷۵۱، ۷۵۸، ۷۶۵، ۷۹۰ و ۸۰۲ منبع):
    - گام ۱–۳: قاعدهٔ عمومی (افعال دارای `up/down/on/off/back/away/apart/out` اغلب جداشدنی‌اند) ↔ شرط ویژه (طبق نکتهٔ کنکوری خط ۸۰۲ منبع، وجود `on/off/up` به‌تنهایی کافی نیست و باید تغییر معنا بررسی شود: `depend on`, `rely on`, `get on/off` با وجود `on/off` جدانشدنی‌اند؛ همچنین `look up` در دو جدول منبع دو نقش دارد: در معنای «جست‌وجوی معنی لغت» جداشدنی است `look it up` ✓، اما در معنای «نگاه کردن به بالا» جدانشدنی/لازم است). مقایسهٔ عینی: `If you don't know the word, look it up in the dictionary.` ↔ `You can always depend on him. (NOT: depend him on)`.
    - گام ۴ (تشخیص دقیق سند بالادستی — `mcq`): «کدام جمله از نظر جایگاه مفعول و ضمیر **نادرست** است؟» ← `Depend him on.` (`Look up the word.`, `Look the word up.`, `Look it up.`).
    - گام ۵ (راهنمای متمرکز): `depend on` با وجود داشتن `on` جزو افعال جدانشدنی جدول صفحهٔ ۶۵ است و ضمیر `him` هرگز نمی‌تواند میان `depend` و `on` قرار گیرد؛ شکل درست `Depend on him.` است.
    - گام ۶ (۲ تثبیت در بافت هم‌جوار با `on` برگرفته از سند بالادستی):
      - `g11-2-2-sc1-c1` (`fill-blank` — تبدیل مفعول اسمی به ضمیر در دو فعل هم‌جوار با `on`): `Put on your jacket, and depend on this plan. → Put ___ and depend ___.` ← `it on / on it` (با نگاشت `on it / on it` به `g11-2-2-pronoun-after-separable`، `it on / it on` به `g11-2-2-split-inseparable` و `them on / on it` به `g11-2-2-pronoun-agreement`).
      - `g11-2-2-sc1-c2` (`mcq` — دوگانگی `look up` + `get on` خط ۷۵۸): «جملهٔ درست برای جست‌وجوی معنی واژه‌های جدید و سوار شدن به اتوبوس کدام است؟» ← `Look them up in the dictionary, then get on the bus.` (`Look up them in the dictionary, then get on the bus.`, `Look them up in the dictionary, then get the bus on.`, `Look they up in the dictionary, then get on it.`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-2-2-special-case-pronouns.ts` *(سقف ≤ ۱۴۰ خط؛ واقعی: `110` خط)*
  - صادرات `G11_2_2_SPECIAL_CASE_PRONOUNS: SpecialCaseModule` — **چرخهٔ ۶مرحله‌ای مورد ویژه ۲** (`g11-2-2-sc-agreement-and-adj-prep` — خطوط ۷۳۳–۷۳۴، ۷۵۳ و ۸۰۸–۸۱۴ منبع):
    - گام ۱–۳: قاعدهٔ عمومی (برای مفعول تکراری می‌توان آن را به ضمیر تبدیل کرد) ↔ شرط ویژه (در تست‌های کنکوری باید هم‌زمان ۳ فیلتر بررسی شود: ۱. جداشدنی یا جدانشدنی/صفت+حرف‌اضافه بودن ترکیب؛ ۲. تطابق شمار و جنس ضمیر با مرجع مثل `letters/shoes/leopards → them` در برابر `radio/TV/jacket → it`؛ ۳. استفاده از صورت **مفعولی** ضمیر `me/him/her/it/us/them` نه فاعلی `they/he/she`).
    - گام ۴ (تشخیص — `mcq`): «جملهٔ درست برای مرجع جمع `shoes` و صفتِ با حرف اضافه `tired of` کدام است؟» ← `Your shoes are dirty; take them off. I'm tired of them.` (`take off them ... tired of them`, `take it off ... tired of them`, `take them off ... tired them of`).
    - گام ۵ (راهنمای متمرکز): `shoes` جمع است ← `them`؛ `take off` جداشدنی است ← `take them off`؛ `tired of` صفت + حرف اضافه (جدانشدنی) است ← `tired of them`.
    - گام ۶ (۲ تثبیت — شامل پوشش تست واقعی `QUESTIONS_COMPREHENSIVE` خط ۱۰۶ و تبدیل جملهٔ `wake up`):
      - `g11-2-2-sc2-c1` (`mcq` — عیناً از `QUESTIONS_COMPREHENSIVE` خط ۱۰۶ برای صفت + حرف اضافه `ashamed of` جدول خط ۷۵۳): `I really felt ________ of the very impolite behavior that my friend had at the party.` ← `ashamed` (`confused`, `depressed`, `worried`).
      - `g11-2-2-sc2-c2` (`fill-blank` — تبدیل مفعول اسمی به ضمیر مفعولی برای `wake up` خط ۷۹۱): `She woke up her little brother at 6 a.m. → She woke ___ at 6 a.m.` ← `him up` (با نگاشت `up him` به `g11-2-2-pronoun-after-separable`، `he up` به `g11-2-2-subject-pronoun-used` و `it up` / `them up` به `g11-2-2-pronoun-agreement`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-2-2-rules.ts` *(سقف ≤ ۱۶۵ خط؛ واقعی: `117` خط)*
  - هر ۴ کد خطای سند بالادستی با نردبان ۳پله‌ای:
    1. `g11-2-2-pronoun-after-separable`
    2. `g11-2-2-split-inseparable`
    3. `g11-2-2-pronoun-agreement`
    4. `g11-2-2-subject-pronoun-used`
  - تعریف `G11_2_2_REMEDIATION` (`triggerAfterConsecutive: 2` — تمام فرمول‌ها ۱۰۰٪ خالص LTR):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری):**
      1. `۱. فعل دوکلمه‌ای جداشدنی (۲۰ فعل جدول ص ۶۶)`: `Noun -> Turn on the TV / Turn the TV on | Pronoun -> Turn it on (middle ONLY)` — نشانه: تغییر معنا + یکی از ۸ جزء `up, down, on, off, back, away, apart, out` — مثال: `I picked them up from the table.`
      2. `۲. فعل جدانشدنی یا صفت + حرف اضافه (۵۰ مورد جدول ص ۶۵)`: `Verb / Adj + Prep + Noun / Object Pronoun (NEVER split)` — نشانه: حرف اضافه معنی خود را حفظ می‌کند؛ هیچ اسم یا ضمیری وسط نمی‌آید — مثال: `He is afraid of them. | Listen to it.`
      3. `۳. مطابقت شمار و صورت مفعولی ضمیر`: `plural -> them | singular thing -> it | person -> him / her | object form ONLY` — نشانه: هرگز ضمیر فاعلی (`they/he/she`) در جایگاه مفعول نیاورید — مثال: `Take them off. | Wait for her.`
    - **`comparisonRows` (جدول تقابلی ۲×۲ یعنی ۴ سطر خالص LTR — اسم/ضمیر × جداشدنی/جدانشدنی):**
      1. جداشدنی + مفعول اسمی (هر دو جایگاه درست): `Turn on the TV. = Turn the TV on.` ↔ `Put on your coat. = Put your coat on.`
      2. جداشدنی + ضمیر مفعولی (فقط در وسط): `Turn it on. | I picked them up.` ↔ `NOT: Turn on it. | NOT: I picked up them.`
      3. جدانشدنی / صفت + حرف اضافه + مفعول (فقط در انتها): `Listen to it. | He is afraid of them.` ↔ `NOT: Listen it to. | NOT: He is afraid them of.`
      4. مطابقت شمار و ضمیر مفعولی در برابر ضمیر فاعلی: `picked them up | wait for her` ↔ `NOT: picked it up (letters) | NOT: picked they up`
    - **`reinforcementItemIds`:** `["g11-2-2-ref-1", "g11-2-2-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-2-2-items.ts` *(سقف ≤ ۱۸۵ خط؛ واقعی: `185` خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش تست کنکوری خط ۸۰۸ منبع، پرسش استدلال/اطمینان، پذیرش دو ترتیب مفعول اسمی و تفکیک املا:**
    1. `g11-2-2-q1` (`easy` · `mcq` · `textbook` — برگرفته از مثال خط ۷۳۴ منبع): `A: Please listen to the radio after dinner. → B: OK, I'll ________.` ← `listen to it` (`listen it to`, `listen to them`, `listen to he`).
    2. `g11-2-2-q2` (`easy` · `mcq` · `textbook` — برگرفته از مثال خطوط ۷۷۸–۷۷۹ منبع): `The TV is too loud. Please ________ right now.` ← `turn it down` (`turn down it`, `turn them down`, `turn down they`).
    3. `g11-2-2-q3` (`easy` · `mcq` · `textbook` — برگرفته از مثال خط ۷۳۳ منبع): `A: Is the boy afraid of the leopards? → B: Yes, he is ________.` ← `afraid of them` (`afraid them of`, `afraid of it`, `afraid of they`).
    4. `g11-2-2-q4` (`medium` · `mcq` · `textbook` — **تست کنکوری رسمی خط ۸۰۸–۸۱۴ منبع** با هر ۴ گزینهٔ واقعی پاسخ تشریحی خط ۸۱۴): `A: Where are the letters I put on the kitchen table? — B: I ________ and took them to the post office.` ← `picked them up` (`picked letters up`, `picked up them`, `picked up letters`).
    5. `g11-2-2-q5` (`medium` · `mcq` · `supplementary` + **پرسش استدلال و اطمینان سند بالادستی** — تقابل `on` جداشدنی در برابر `on` جدانشدنی): `This is a great coat; please ________, and remember you can always ________.` ← `put it on / depend on him` (`put on it / depend on him`, `put it on / depend him on`, `put them on / depend on he`) + پرسش استدلال: «چرا ضمیر اول میان دو جز و ضمیر دوم پس از حرف اضافه قرار گرفت و چقدر از پاسخت مطمئنی؟» + `transferItemId: "g11-2-2-tr-1"`.
    6. `g11-2-2-q6` (`medium` · `fill-blank` · `textbook` — تبدیل مفعول اسمی به ضمیر با تفکیک دقیق املا از خطای گرامری، برگرفته از `give back` خط ۷۸۹ و `turn on` خط ۷۷۸): `I borrowed Ali's book yesterday, so I will ___ (give back / it) tomorrow.` ← `give it back` (نگاشت `give back it` به `g11-2-2-pronoun-after-separable`، `give them back` به `g11-2-2-pronoun-agreement`، `give he back` به `g11-2-2-subject-pronoun-used`؛ لغزش املایی واقعی مانند `giv it back` یا `give it bak` ← `spelling-mistake`).
    7. `g11-2-2-q7` (`hard` · `fill-blank` · `textbook` — پذیرش هم‌زمان **هر دو چیدمان مفعول اسمی** در فعل جداشدنی خط ۷۷۸ منبع): `Rewrite using the noun object "the TV" with "turn on": Please ___ before the news starts.` ← `["turn on the TV", "turn the TV on"]` (با پیام تأیید که هر دو جایگاه برای مفعول اسمی مجازند؛ نگاشت `turn on it` به `g11-2-2-pronoun-after-separable`) + `transferItemId: "g11-2-2-tr-2"`.
    8. `g11-2-2-q8` (`hard` · `word-order` · `textbook` — جملهٔ رسمی خط ۸۰۸ منبع برای مرتب‌سازی): مرتب‌سازی `I picked them up and took them to the post office.` با بانک واژه `["and took them", "picked", "I", "up", "them", "to the post office."]` (پذیرش با/بدون نقطه؛ نگاشت `picked up them` به `g11-2-2-pronoun-after-separable`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-2-2-extra-items.ts` *(سقف ≤ ۱۱۵ خط؛ واقعی: `101` خط)*
  - ۲ تمرین تقویتی پس از بازآموزی:
    - `g11-2-2-ref-1` (`medium` · `mcq` · `textbook` — عیناً از `QUESTIONS_LESSON_2` خط ۴۰ برای `look after` جدول خط ۷۵۴): `I want to go back to work if I can find somebody to ________ the children.` ← `look after` (`call up`, `call out`, `look for`).
    - `g11-2-2-ref-2` (`medium` · `fill-blank` · `supplementary` — تمرین تک‌تغییری جدانشدنی با ضمیر): `They are waiting for the bus at the station. → They are ___ (wait for / it) at the station.` ← `waiting for it` (نگاشت `waiting it for` به `g11-2-2-split-inseparable` و `waiting for them` به `g11-2-2-pronoun-agreement`).
  - ۲ تمرین انتقالی پس از خطا:
    - `g11-2-2-tr-1` (`hard` · `mcq` · `textbook` — عیناً از `QUESTIONS_COMPREHENSIVE` خط ۸۲ برای تقابل `belongs to / depends on / gives up / keeps off`): `The car parked just on the corner of the street ________ the richest man in the town.` ← `belongs to` (`depends on`, `gives up`, `keeps off`).
    - `g11-2-2-tr-2` (`hard` · `mcq` · `supplementary` — تلهٔ ترکیبی `throw away` جداشدنی + `interested in` صفت با حرف اضافه): `These old papers are useless; ________, because nobody is ________.` ← `throw them away / interested in them` (`throw away them / interested in them`, `throw them away / interested them in`, `throw it away / interested in they`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-2-2.ts` *(سقف ≤ ۱۶۵ خط؛ واقعی: `158` خط)*
  - `bookId: "grade-11"`, `lessonId: "g11-2-2"`, `lessonNumber: 2`, `titleFa: "افعال دوکلمه‌ای جدانشدنی و جداشدنی"`.
  - **پیش‌نیازها:** `g7-0-2` و `g8-0-1` (ضمایر فاعلی و مفعولی `me, you, him, her, it, us, them`)، `g9-1-1` (ساختار پایهٔ جمله و تشخیص مفعول).
  - **بررسی تشخیصی ۳سؤالی آغازین دقیق سند بالادستی:**
    1. کدام جمله از نظر جایگاه ضمیر مفعولی **نادرست** است؟ (`Turn on it.` در برابر `Turn on the TV.`, `Turn the TV on.`, `Turn it on.`)
    2. `She is afraid of dogs, and I am afraid ___ too.` ← `of them` (در برابر `them of`, `of it`)
    3. در جملهٔ `He looked after his little brother.` جایگاه صحیح ضمیر `him` کدام است؟ ← `He looked after him.` (چون `look after` جدانشدنی است و ضمیر بعد از حرف اضافه می‌آید)
  - **۵ مثال عینی منبع (`origin: "textbook"`) + ۴ مثال تکمیلی (`origin: "supplementary"`).**
  - **`specialCases`:** `[G11_2_2_SPECIAL_CASE_LOOK_UP, G11_2_2_SPECIAL_CASE_PRONOUNS]`.
  - **راهنمای ایمن مسیر ابهام (`ambiguousFallbackFa`):** یادآوری ۴ اصل (۱. در افعال جداشدنی با مفعول اسمی هر دو جایگاه درست است اما ضمیر فقط در وسط می‌آید؛ ۲. در افعال جدانشدنی و صفت+حرف‌اضافه هیچ مفعولی میان دو جز قرار نمی‌گیرد؛ ۳. ضمیر مفعولی باید هم‌شمار مرجع و در حالت مفعولی باشد؛ ۴. برای افعال خارج از جدول ۷۰ موردی کتاب ابتدا تغییر معنا و جداشدنی بودن را در فرهنگ‌لغت چک کنید).
  - **پیکربندی تمرین بازیابی بعدی (`retrievalPrompt` — ۳بخشی):**
    1. `g11-2-2-ret-sep` (`g11-2-2-separable-pronoun`): جمله با یکی از ۲۰ فعل جداشدنی کتاب + ضمیر مفعولی در وسط.
    2. `g11-2-2-ret-insep` (`g11-2-2-inseparable-object`): جمله با یکی از ۵۰ مورد جدانشدنی یا صفت+حرف‌اضافه کتاب + مفعول پس از حرف اضافه.
    3. `g11-2-2-ret-pair` (`g11-2-2-noun-vs-pronoun-pair`): جفت/جملهٔ تقابلی شامل مفعول اسمی (هر دو جایگاه مجاز در جداشدنی) و تبدیل به ضمیر مفعولی.
  - **معیار پایان (`completionRule`):** `{ minCorrect: 6, minDistinctFormats: 3, requireSpecialCase: true }` (حداقل ۶ پاسخ درست در هر ۳ قالب + عبور از هر دو چرخهٔ ۶مرحله‌ای مورد ویژه؛ یادآوری صریح اینکه پایان تمرین جلسه معادل تسلط دائمی نیست و تثبیت کامل در بازیابی فاصله‌دار و ترکیب با `g11-2-3` رخ می‌دهد).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-11-topics.ts` *(سقف سخت ≤ ۱۵ خط؛ واقعی: `13` خط)*
  - افزودن `G11_2_2_TOPIC` به `GRADE_11_TOPICS` (بدون هیچ تغییری در `registry.ts` روی `40` خط).
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g11-2-2.test.ts` *(سقف ≤ ۱۸۵ خط؛ واقعی: `178` خط)* + ویرایش کمینهٔ ۱۵ فایل تست پیشین (`v1-r1.test.ts` تا `v1-l4-g3.test.ts` و `g11-1-1.test.ts` تا `g11-2-1.test.ts` برای انتقال آزمون مبحث ثبت‌نشده از `grade-11:g11-2-2` به `grade-11:g11-2-3`).
  - آزمون رجیستری کامل `۱۶` مبحث (`۱۱` پایه دهم + `۵` پایه یازدهم) و ایزوله‌بودن `grade-11:g11-2-3`، تطابق عین‌به‌عین ۵ مثال منبع + ۳ تست واقعی منبع (`L40`, `L82`, `L106`) و تست کنکوری `grammar.ts` خط ۸۰۸، شلیک دقیق هر ۴ کد خطا، پذیرش هم‌زمان `turn on the TV` و `turn the TV on` در `q7`، تفکیک لغزش املایی (`giv it back`) از خطای گرامری در `q6`، اجرای سرتاسری جلسه با بازآموزی ۲×۲ خالص LTR، عبور از هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، بازیابی ۳بخشی و کنترل خودکار سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] تمام فایل‌های تست واحد ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشته باشد (`registry.ts = 40 ≤ 50`، `grade-11-topics.ts = 13 ≤ 15`، `retrieval-dispatch.ts = 43 ≤ 45`، `retrieval-grade-11.ts = 30 ≤ 35`، `module-types.ts = 108 ≤ 110`) و `src/data/grade-11/*` دست‌نخورده بماند.

> **نتیجهٔ ممیزی قدم ۲ (ثبت‌شده پس از اجرا — ۹ دسامبر ۲۰۲۶):**
> - **تست‌های واحد:** `182 pass / 0 fail` در کل مجموعهٔ `36` فایل تست (شامل ۵ تست جامع جدید `g11-2-2.test.ts` برای رجیستری ۱۶ مبحث، ۵ مثال عینی منبع + ۳ تست واقعی `L40/L82/L106` + تست کنکوری `L808`، شلیک دقیق ۴ کد خطا، پذیرش هم‌زمان `turn on the TV` و `turn the TV on` در `q7`، تفکیک لغزش املایی `giv it back` در `q6`، چرخهٔ کامل جلسه با بازآموزی ۲×۲ خالص LTR، هر دو چرخهٔ ۶مرحله‌ای مورد ویژه و بازیابی ۳بخشی، و انتقال گارد ایزولاسیون ۱۵ فایل تست پیشین به `grade-11:g11-2-3`).
> - **سقف حجم و خلوص معماری (Pure TS):** `g11-2-2-special-case-look-up.ts` (`115 ≤ 140`)، `g11-2-2-special-case-pronouns.ts` (`110 ≤ 140`)، `g11-2-2-rules.ts` (`117 ≤ 165`)، `g11-2-2-items.ts` (`185 ≤ 185`)، `g11-2-2-extra-items.ts` (`101 ≤ 115`)، `g11-2-2.ts` (`158 ≤ 165`)، `grade-11-topics.ts` (`13 ≤ 15`)، `registry.ts` (`40 ≤ 50` بدون تغییر)، `g11-2-2.test.ts` (`178 ≤ 185`) — تمام فرمول‌های بازآموزی ۱۰۰٪ خالص LTR، بدون ایمپورت React/DOM، و `src/data/grade-11/*` کاملاً دست‌نخورده.
> - **بیلد و لینت:** `compile_applet` و `lint_applet` (`eslint .`) هر دو بدون خطا و هشدار عبور کردند.

---

### قدم ۳: گسترش گارد استقلال استور پایه یازدهم و دروازهٔ سقف خطوط (`Integration Guard`)

**هدف:** بدون هیچ تغییری در `src/components/book/grammar/*` و بدون دست‌زدن به `src/lib/grammar-studio-upgrade.test.ts` (ثابت روی `185` خط)، تضمین استقلال ذخیره‌سازی دومین مبحث درس ۲ پایه یازدهم (`g11-2-2`) کنار ۴ مبحث قبلی (`g11-1-1..g11-1-3`, `g11-2-1`)، کتاب `vision-one` و `completedByBook["grade-11"]` در `vision_grammar_studio_v2` و افزودن `phrasal-verbs-lexicon.ts`، `retrieval-phrasal-verbs.ts` و تمام ۶ فایل `g11-2-2*.ts` به دروازهٔ خودکار سقف خطوط و خلوص Pure TS.

**فایل‌های ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش:** `src/lib/grammar-practice/__tests__/grade-11-studio-guard.test.ts` *(سقف ≤ ۱۶۵ خط)*
  - به‌روزرسانی `completedByBook["grade-11"]` تست به `["g11-2-3"]` و افزودن تست استقلال `practiceProgressByBook["grade-11"]["g11-2-2"]` کنار `g11-1-1..g11-2-1` و `vision-one:l4-g3`.
  - افزودن `phrasal-verbs-lexicon.ts` (`≤ ۱۰۵`)، `retrieval-phrasal-verbs.ts` (`≤ ۱۶۵`) و هر ۶ فایل `g11-2-2*.ts` به دروازهٔ خودکار سقف خطوط (`≤ ۱۹۰`) و نبود ایمپورت React/DOM، همراه با حفظ قفل `grammar-studio-upgrade.test.ts === 185`.

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد، `compile_applet` و `lint_applet` با `0` خطا و `0` هشدار عبور کنند.
- [x] هیچ کامپوننت UI تغییر نکرده و `grammar-studio-upgrade.test.ts` دقیقاً روی `185` خط ثابت مانده باشد.

> **نتیجهٔ ممیزی قدم ۳ (ثبت‌شده پس از اجرا — ۹ دسامبر ۲۰۲۶):**
> - **گارد استقلال استور و سقف خطوط:** `src/lib/grammar-practice/__tests__/grade-11-studio-guard.test.ts` (`122 ≤ 165` خط خام) به‌روزرسانی شد؛ استقلال ذخیره‌سازی `practiceProgressByBook["grade-11"]["g11-2-2"]` کنار `g11-1-1..g11-2-1`، `vision-one:l4-g3` و `completedByBook["grade-11"] = ["g11-2-3"]` و همچنین سقف خطوط و خلوص Pure TS (نبود ایمپورت React/DOM) برای `phrasal-verbs-lexicon.ts` (`99 ≤ 105`)، `retrieval-phrasal-verbs.ts` (`159 ≤ 165`) و هر ۶ فایل `g11-2-2*.ts` پوشش داده شد.
> - **تست‌های واحد و فایل‌های قفل‌شده:** `182 pass / 0 fail` در کل مجموعهٔ `36` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` + `src/lib/grammar-studio-upgrade.test.ts`)؛ فایل `src/lib/grammar-studio-upgrade.test.ts` دقیقاً روی `185` خط ثابت و `src/components/book/grammar/*` و `src/data/grade-11/*` کاملاً دست‌نخورده باقی ماندند.
> - **بیلد و لینت:** `compile_applet` و `lint_applet` (`eslint .`) هر دو با `0` خطا و `0` هشدار عبور کردند.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری پنجمین مبحث پایه یازدهم (`grade-11:g11-2-2` — **درس ۲ پایه یازدهم `۲ / ۳`**) در مرورگر واقعی Chromium (دسکتاپ `1280×800` تم روشن و تیره + موبایل `390×844`) در هر دو نمای «گرامر» (`/?book=grade-11&view=grammar`) و تب «گرامر» درس ۲ (`A healthy Lifestyle` در `/?book=grade-11&view=chapter&lesson=2`)، تأیید پذیرش هر دو ترتیب مفعول اسمی (`turn on the TV` / `turn the TV on`)، تفکیک املا (`giv it back`)، کارت بازآموزی ۲×۲ خالص LTR، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، بازیابی ۳بخشی، ماندگاری پس از ریلود، هم‌زیستی با `g11-1-1..g11-2-1` و ایزوله‌بودن `grade-11:g11-2-3`، تأیید بیلد/لینت و تیک زدن ردیف `g11-2-2` در سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`0 fail`).
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های ایجاد/ویرایش‌شده و دست‌نخوردگی `src/data/grade-11/*` و `src/components/book/grammar/*`.
  - [x] اجرای هم‌زمان `compile_applet` و `lint_applet` با `0` خطا و `0` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-11&view=grammar` ← باز کردن `#grammar-g11-2-2` و تأیید هم‌زیستی مستقل با `g11-1-1..g11-2-1` و ایزوله‌بودن `#grammar-g11-2-3` (فاقد پنل تمرین تطبیقی).
  - [x] بررسی تب «گرامر» درس ۲ (`/?book=grade-11&view=chapter&lesson=2`) و تأیید راست‌چینی کامل RTL، نمایش نشان `تمرین گذرانده شد` روی `g11-2-1` و `g11-2-2`، ایزوله‌بودن `g11-2-3` و سرریز افقی `0px`.
  - [x] عبور کامل از جریان `#grammar-g11-2-2`:
    - بررسی تشخیصی ۳سؤالی آغازین (`Turn on it.`, `of them`, `He looked after him.`) ← ورود به تمرین‌ها.
    - حل `q1..q5` (شامل تست کنکوری `picked them up` روی `q4` و ثبت استدلال و اطمینان روی `q5`).
    - آزمون جای‌خالی `q6`: ابتدا لغزش املایی `giv it back` ← `نکتهٔ املایی (نه خطای گرامری)`، سپس ۲ خطای ساختاری متوالی (`give back it` ← `pronoun-after-separable`) ← فعال‌سازی **کارت بازآموزی ۳شاخه‌ای و جدول تقابلی ۲×۲ خالص LTR** ← حل `ref-1` و `ref-2`.
    - حل `q7` با یکی از دو چیدمان مجاز مفعول اسمی (`turn the TV on`)، حل `q8` (مرتب‌سازی `I picked them up and took them to the post office.`) و حل `q6` (`give it back`).
    - عبور کامل از **هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه** (`look up` و تلهٔ `on` با خطای عمدی گام ۴→۵→۴→۶؛ و مطابقت شمار/صورت مفعولی ضمیر + `ashamed of`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` همراه با یادآوری `این مرحله به معنای تسلط دائمی نیست`.
    - تست بازیابی ۳بخشی (`Please turn it on right now.` · `We must wait for her at the station.` · `Turn the TV on and then turn it off quickly.`) و مشاهدهٔ تمام ۹ چک ساختاری سبز آفلاین (`9/9`).
    - ریلود کامل صفحه در تم تیره و تأیید ماندگاری `practiceProgressByBook["grade-11"]["g11-2-2"].passed === true` در `vision_grammar_studio_v2`، حفظ `g11-1-1..g11-2-1` و `vision-one:l4-g3`، خالی ماندن `completedByBook["grade-11"]` و نمایش `تمرین گذرانده شد` در هدر `#grammar-g11-2-2`.
  - [x] بررسی بصری اسکرین‌شات‌های دسکتاپ (روشن و تیره، نمای گرامر + تب گرامر درس ۲ در فهرست) و موبایل `390×844`: خوانایی کامل RTL/LTR خالص، سرریز افقی `0px` و `0` خطای JS/React در کنسول.
- [x] **به‌روزرسانی وضعیت پوشش (پایه یازدهم `۵ / ۹` — درس ۲ `۲ / ۳`):**
  - [x] ردیف `g11-2-2` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) تیک زده شود و وضعیت آن به `تمرین و بازخورد اضافه شد` تغییر یابد.
  - [x] گزارش کامل ممیزی زیر هر ۴ قدم همین نقشهٔ راه ثبت شود.

> **نتیجهٔ ممیزی قدم ۴ (ثبت‌شده پس از اجرا — ۹ دسامبر ۲۰۲۶):**
> - **ممیزی مرورگر زنده Chromium (`playwright-cli`):**
>   - **دسکتاپ `1280×800` تم روشن (`/?book=grade-11&view=grammar`):** `#grammar-g11-2-3` کاملاً ایزوله (`0` پنل تمرین تطبیقی)؛ جریان کامل `#grammar-g11-2-2` با موفقیت طی شد: تشخیصی ۳سؤالی ← `q1..q5` (تست کنکوری `picked them up` و استدلال/اطمینان `q5`) ← `q6` (لغزش املایی `giv it back` با برچسب `نکتهٔ املایی` + ۲ خطای متوالی `give back it` و مشاهدهٔ بصری کارت بازآموزی ۳شاخه‌ای و جدول تقابلی ۲×۲ خالص LTR ← `ref-1`/`ref-2`) ← `q7` (`turn the TV on`) ← `q8` (`I picked them up and took them to the post office.`) ← هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه (با شاخهٔ گام ۴→۵→۴→۶ در مورد اول) ← بنر موفقیت و یادآوری تسلط ← بازیابی ۳بخشی آفلاین با **`9/9` چک ساختاری سبز**.
>   - **دسکتاپ `1280×800` تم تیره + ریلود کامل:** ماندگاری `practiceProgressByBook["grade-11"]["g11-2-2"].passed === true` در `vision_grammar_studio_v2`، حفظ `g11-2-1` و `vision-one:l4-g3`، خالی ماندن `completedByBook["grade-11"]`، نمایش `درس ۲ · ✓ تمرین گذرانده شد` در هدر `#grammar-g11-2-2`، سرریز افقی `0px` و `0` خطای کنسول/صفحه.
>   - **تب «گرامر» درس ۲ (`/?book=grade-11&view=chapter&lesson=2`, `1280×800`):** نمایش نشان `درس ۲ · ✓ تمرین گذرانده شد` روی `g11-2-1` و `g11-2-2`، ایزوله‌بودن `g11-2-3`، راست‌چینی کامل RTL و سرریز افقی `0px`.
>   - **موبایل `390×844` (`/?book=grade-11&view=grammar`):** خوانایی کامل RTL/LTR روی `#grammar-g11-2-2` بازشده، سرریز افقی `0px` و `0` خطای کنسول/صفحه.
> - **تست‌های واحد، بیلد، لینت و سند جامع:** `182 pass / 0 fail` در کل `36` فایل تست، `compile_applet` و `lint_applet` (`eslint .`) با `0` خطا و `0` هشدار، تمام فایل‌های ایجاد/ویرایش‌شده زیر سقف `≤ ۱۹۰` خط خام (`src/data/grade-11/*` و `src/components/book/grammar/*` دست‌نخورده)، و ردیف `g11-2-2` در `grammar-teaching-system-master-plan.md` به `- [x]` و وضعیت `تمرین و بازخورد اضافه شد` به‌روزرسانی شد (پایه یازدهم **`۵ / ۹`** — درس ۲ **`۲ / ۳`**).

