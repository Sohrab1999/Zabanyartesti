# نقشهٔ راه اجرایی مبحث `[g11-2-1]` — زمان حال کامل / ماضی نقلی (`Present Perfect`)

> **پایه / کتاب / درس:** پایه یازدهم · `grade-11` (Vision 2) · درس ۲ — **چهارمین مبحث پایه یازدهم (`۴ / ۹`) و آغاز درس ۲ پایه یازدهم (`۱ / ۳`)**  
> **شناسهٔ مبحث:** `g11-2-1` (کلید سراسری رجیستری: `grade-11:g11-2-1`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۸ (`2026-12-09`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md)  
> - [`../grade-11__g11-1-1_to_g11-3-3.md`](../grade-11__g11-1-1_to_g11-3-3.md) *(خطوط ۲۶۲ تا ۳۸۷)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** تکمیل ۱۰۰٪ پایه دهم (`۱۱ / ۱۱`) و تکمیل ۱۰۰٪ درس ۱ پایه یازدهم (`۳ / ۳`: `grade-11:g11-1-1`، `grade-11:g11-1-2` و `grade-11:g11-1-3`) شامل موتور تمرین تطبیقی، زیردیسپچر کتاب‌محور `retrieval-grade-11.ts`، بشکهٔ رجیستری `topics/grade-11-topics.ts`، گارد اختصاصی پایه یازدهم (`grade-11-studio-guard.test.ts`) و UI یکپارچهٔ RTL در نمای «گرامر» و تب «گرامر» بخش «فهرست»  
> **وضعیت اجرا:** تکمیل‌شده (`۴ / ۴` قدم تکمیل و ممیزی شد ✅ — پایه یازدهم `۴ / ۹` و درس ۲ `۱ / ۳` تکمیل شد)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
2. **دست‌نخوردگی کامل منابع پایه یازدهم + مدیریت شفاف دو نکتهٔ منبع در لایهٔ تمرین:**
   - فایل‌های `src/data/grade-11/grammar.ts` (خطوط ۵۵۴–۷۱۴)، `src/data/grade-11/questions-lesson-2.ts`، `src/data/grade-11/questions-comprehensive.ts` و `src/data/grade-11/quiz-seed.ts` در طول پیاده‌سازی این نقشهٔ راه تغییر داده نمی‌شوند.
   - **ترمیم عنوان فارسی بدون دست‌زدن به منبع:** در خط ۵۵۷ `src/data/grade-11/grammar.ts` عنوان فارسی به‌صورت `زمان حال کامل (نقیل ماضی)` (غلط تایپی OCR) ثبت شده است؛ در لایهٔ تمرین `g11-2-1.ts` عنوان استاندارد **«زمان حال کامل (ماضی نقلی)»** به کار می‌رود و فایل منبع دست‌نخورده می‌ماند.
   - **پرش شماره‌گذاری نکات منبع (خطوط ۷۰۵–۷۱۰):** در فایل منبع، شماره‌گذاری از «نکته ۳ — حذف `for` در جملات مثبت» مستقیم به «نکته ۵ — `never` و `always` در زمان حال کامل» می‌پرد؛ در بستهٔ تمرین هر ۴ نکتهٔ موجود منبع (`نکته ۱: since + Simple Past`، `نکته ۲: عمل بدون اثر در حال`، `نکته ۳: حذف اختیاری for فقط در مثبت و ممنوعیت حذف آن در منفی`، و `نکته ۵: always/never در حال کامل`) کامل و شفاف پوشش داده می‌شوند.
3. **پوشش عین‌به‌عین ۱۱ تست واقعی منبع (`origin: "textbook"`) در تمام محورهای کنکوری حال کامل:**
   - **پوشش عین‌به‌عین ۱۰ تست واقعی از `QUESTIONS_LESSON_2` (`src/data/grade-11/questions-lesson-2.ts`):**
     1. خط ۵۴ (`Recently, using new kinds of technology such as smart phones, tablets ________ bad habits among teenagers.` ← `has created`)
     2. خط ۵۵ (`Has your father ________ a letter in English so far?` ← `written`)
     3. خط ۵۶ (`What have you done since you ________ this morning?` ← `got up`)
     4. خط ۵۷ (`I have been to Norway but I haven't been to Sweden ________.` ← `yet`)
     5. خط ۵۹ (`She hasn't bought any new clothes ________ the beginning of the year.` ← `since`)
     6. خط ۶۰ (`What a boring film! It's the most boring film ________.` ← `I've ever seen`)
     7. خط ۶۱ (`This is the third time my car ________ down this month.` ← `has broken`)
     8. خط ۶۲ (`I ________ this book two weeks ago. I ________ this book for two weeks.` ← `bought / have had`)
     9. خط ۶۳ (`A: "Can I borrow your car?"  B: "________?"` ← `Have you ever driven a car?`)
     10. خط ۶۴ (`Mr. Thomson has just received an offer for a job but he ________ what to do about it yet.` ← `hasn't decided`)
     11. خط ۶۵ (`My friend, Jack, is a better football player than I am, but in the last few months he ________ some trouble with his left knee.` ← `has had`)
   - **پوشش عین‌به‌عین ۱ تست واقعی از `QUESTIONS_COMPREHENSIVE` (`src/data/grade-11/questions-comprehensive.ts`):**
     12. خط ۵۲ (`Has your old grandfather ________ this interesting book?  (write)` ← `written`) *(جمعاً ۱۲ تست واقعی منبع در تمرین‌های اصلی، تقویتی، انتقالی و تثبیت موارد ویژه)*
   - **تفکیک شفاف مثال‌های منبع (`origin: "textbook"`) در برابر ۴ مثال تکمیلی (`origin: "supplementary"`):**
     - ۱۰ مثال عینی از خطوط ۵۷۵–۷۱۱ `src/data/grade-11/grammar.ts` (`We have lived in Boukan since 1356.`، `His father has worked in that office for 15 years.`، `It hasn't rained in the last few months.`، `His mother has just cooked dinner.`، `My son has lost his keys.`، `They moved into a new apartment last week.`، `This is the second time you have lost your pencil at school.`، `She has cleaned the rooms since she got up in the morning.`، `Marlon Brando died many years ago.`، `We've always been interested in football.`) با برچسب `origin: "textbook"`.
     - ۴ مثال تکمیلی دقیق سند بالادستی (`Have you ever eaten sushi? — No, I haven't tried it yet.`، `This is the second time he has forgotten his umbrella.`، `It is the best movie I have ever watched.`، `They haven't visited their uncle for three months.`) با برچسب `origin: "supplementary"`.
4. **بهره‌برداری بدون تغییر از زیرساخت UI موجود (Zero UI Churn) + لینک مستقیم به جدول افعال بی‌قاعده:**
   - هیچ تغییری در `src/components/book/grammar/*` یا `src/lib/grammar-practice/normalizer.ts` انجام نمی‌شود.
   - در کارت بازآموزی `G11_2_1_REMEDIATION` از فیلد آمادهٔ `referenceAction: { labelFa: "مرور شکل سوم افعال بی‌قاعده (P.P.)", viewId: "verbs" }` بهره گرفته می‌شود تا دانش‌آموز در صورت خطا روی `V2 / P.P.` با یک کلیک به جدول افعال بی‌قاعده دسترسی داشته باشد.
   - **قانون خلوص LTR:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn` و `rightFormulaEn` در `g11-2-1-rules.ts` منحصراً انگلیسی/ASCII (بدون هیچ کاراکتر فارسی درون بلوک‌های `dir="ltr"`) خواهند بود.
5. **پوشش کامل هر ۵ کد خطای سند بالادستی + تفکیک املا + پذیرش شکل کامل و مخفف:**
   - `g11-2-1-past-adverb-with-perfect`: استفاده از حال کامل با قید زمان دقیق گذشته (`yesterday, last week, two days ago, in 2010`) یا رویداد بی‌اثر در حال (`Marlon Brando has died...`)، یا به‌کاربردن گذشتهٔ ساده با `yet / since / so far`.
   - `g11-2-1-v2-or-base-instead-of-pp`: استفاده از شکل ساده (`V1`) یا شکل دوم (`V2`) به‌جای شکل سوم (`P.P.`) پس از `have/has` (مانند `has wrote`, `have saw`, `hasn't finish`, `has broke`).
   - `g11-2-1-since-for-or-since-tense-confusion`: جابه‌جایی `since` (مبدأ زمان) و `for` (مدت زمان)، استفاده از حال کامل پس از `since` (`since you have got up` به‌جای `since you got up`)، یا حذف غیرمجاز `for` در جملهٔ منفی (`I haven't seen him five years`).
   - `g11-2-1-yet-already-position-or-polarity`: به‌کاربردن `yet` در جملهٔ مثبت یا آوردن `already/still` به‌جای `yet` در پایان جملهٔ منفی/پرسشی.
   - `g11-2-1-subject-have-has-mismatch`: ناهماهنگی `have/has` با هستهٔ فاعل (مانند فاعل مصدری `using ... → has`، سوم‌شخص مفرد `he → has had` نه `have had`، یا فاعل‌های جمع بی‌قاعده `people / children → have`).
   - پذیرش هم‌زمان شکل‌های کامل و مخفف استاندارد (`has not` ↔ `hasn't`، `have not` ↔ `haven't`، `has` ↔ `'s`، `have` ↔ `'ve`) و پذیرش اختیاری `for` در جملهٔ مثبتِ بازیابی با یادآوری ممنوعیت حذف در منفی.
6. **کنترل سخت سقف خطوط فایل‌های پایه (`≤ ۱۹۰` خط خام) و ظرفیت پایدار برای ادامهٔ پایه یازدهم:**
   - **`module-types.ts`:** افزودن ۱ سطر برای ۳ حالت بازیابی `g11-2-1-*` (`106` → **`107 ≤ 110`** خط).
   - **`retrieval-grade-11.ts`:** افزودن ۱ ایمپورت و ۱ ردیف `["g11-2-1-", checkPresentPerfectRetrievalSentence]` (`26` → **`28 ≤ 35`** خط؛ همچنان ۷ خط ظرفیت آزاد برای `g11-2-2..g11-3-3`).
   - **`topics/grade-11-topics.ts`:** افزودن ایمپورت `G11_2_1_TOPIC` و ثبت در آرایهٔ تک‌خطی (`11` → **`12 ≤ 15`** خط).
   - **`retrieval-dispatch.ts` (`43 ≤ 45`)، `retrieval-checker.ts` (`159 ≤ 175`)، `registry.ts` (`40 ≤ 50`) و `src/lib/grammar-studio-upgrade.test.ts` (`185`)** همگی **کاملاً دست‌نخورده** باقی می‌مانند.
7. **انتقال ایزولاسیون مبحث ثبت‌نشده به مبحث دوم درس ۲ پایه یازدهم (`grade-11:g11-2-2`):**
   - با ثبت `grade-11:g11-2-1` (جمعاً ۱۵ مبحث ثبت‌شده: ۱۱ در `vision-one` + ۴ در `grade-11`)، آزمون ایزولاسیون مبحث ثبت‌نشده در ۱۴ فایل تست پیشین (`v1-r1.test.ts` تا `v1-l4-g3.test.ts` + `g11-1-1.test.ts` تا `g11-1-3.test.ts`) از `("grade-11", "g11-2-1")` به `("grade-11", "g11-2-2")` منتقل می‌گردد.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── module-types.ts                                        (قدم ۱ — ویرایش کمینه: افزودن ۳ حالت g11-2-1-* در RetrievalTargetTense؛ 107 ≤ 110 خط)
    ├── retrieval-present-perfect.ts                           (قدم ۱ — ایجاد: بررسی‌کنندهٔ آفلاین ۳ محور بازیابی since+Past، تقابل ago/for و منفی+for/yet؛ ≤ 165 خط)
    ├── retrieval-grade-11.ts                                  (قدم ۱ — ویرایش کمینه: افزودن پیشوند "g11-2-1-"؛ 28 ≤ 35 خط؛ retrieval-dispatch.ts دست‌نخورده روی 43 خط)
    ├── topics/
    │   ├── grade-11-topics.ts                                 (قدم ۲ — ویرایش کمینه: افزودن G11_2_1_TOPIC در آرایه؛ 12 ≤ 15 خط؛ registry.ts دست‌نخورده روی 40 خط)
    │   ├── g11-2-1-special-case-since.ts                      (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه ۱ — since + Simple Past و الزام حفظ for در منفی؛ ≤ 140 خط)
    │   ├── g11-2-1-special-case-past.ts                       (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه ۲ — مرز قید گذشتهٔ دقیق/عمل بی‌اثر با حال کامل و always/never؛ ≤ 140 خط)
    │   ├── g11-2-1-rules.ts                                   (قدم ۲ — ایجاد: ۵ کد خطای g11-2-1، نردبان ۳پله‌ای، نقشهٔ ۳شاخه‌ای، جدول ۴خطی خالص LTR و لینک جدول افعال بی‌قاعده؛ ≤ 165 خط)
    │   ├── g11-2-1-items.ts                                   (قدم ۲ — ایجاد: ۸ تمرین اصلی در ۳ قالب + پوشش ۶ تست واقعی QUESTIONS_LESSON_2 + استدلال/اطمینان + fill-blank مخفف‌سازگار + word-order؛ ≤ 185 خط)
    │   ├── g11-2-1-extra-items.ts                             (قدم ۲ — ایجاد: ۲ تمرین تقویتی + ۲ تمرین انتقالی با پوشش ۴ تست واقعی دیگر QUESTIONS_LESSON_2؛ ≤ 115 خط)
    │   └── g11-2-1.ts                                         (قدم ۲ — ایجاد: متادیتا با عنوان اصلاح‌شده «ماضی نقلی»، تشخیصی ۳سؤالی، ۱۰ مثال منبع + ۴ تکمیلی، بازیابی ۳بخشی، معیار ۶ پاسخ؛ ≤ 165 خط)
    └── __tests__/
        ├── present-perfect-retrieval.test.ts                  (قدم ۱ — ایجاد: تست هر ۳ حالت بازیابی g11-2-1، دیسپچ کتاب‌محور g11- و کنترل سقف خطوط؛ ≤ 150 خط)
        ├── g11-2-1.test.ts                                    (قدم ۲ — ایجاد: تست ۱۲ تست واقعی منبع، ۵ کد خطا، هر ۲ چرخهٔ ۶مرحله‌ای، بازآموزی خالص LTR، جریان کامل و سقف خطوط؛ ≤ 185 خط)
        ├── v1-r1.test.ts .. g11-1-3.test.ts (۱۴ فایل)         (قدم ۲ — ویرایش کمینه: انتقال آزمون مبحث ثبت‌نشده به grade-11:g11-2-2)
        └── grade-11-studio-guard.test.ts                      (قدم ۳ — ویرایش: افزودن آزمون استقلال استور grade-11:g11-2-1 از درس ۱ و vision-one و completedByBook + سقف فایل‌های جدید؛ ≤ 165 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی `g11-2-1` + اتصال به `retrieval-grade-11.ts` | Domain / Pure Logic | `retrieval-present-perfect.ts` (`143 ≤ 165` خط)، ویرایش `module-types.ts` (`107 ≤ 110` خط) و `retrieval-grade-11.ts` (`28 ≤ 35` خط) + تست واحد (`127 ≤ 150` خط) | زیرساخت `g11-1-3` | انجام شد ✅ |
| **قدم ۲** | بستهٔ محتوای `grade-11:g11-2-1` (۵ کد خطا، ۲ چرخهٔ ۶مرحله‌ای، ۱۲ تست واقعی منبع، لینک افعال بی‌قاعده) و ثبت در `grade-11-topics.ts` | Content / Registry | `g11-2-1*.ts` (`6` فایل، همگی `≤ 179` خط)، `grade-11-topics.ts` (`12 ≤ 15` خط)، `g11-2-1.test.ts` (`183 ≤ 185` خط) + انتقال ایزولاسیون ۱۴ تست به `g11-2-2` | قدم ۱ | انجام شد ✅ |
| **قدم ۳** | گسترش گارد استقلال استور پایه یازدهم (ورود به درس ۲) و دروازهٔ سقف خطوط | Integration / Guard | به‌روزرسانی `grade-11-studio-guard.test.ts` (`113 ≤ 165` خط؛ استقلال `g11-2-1` از درس ۱، `vision-one` و `completedByBook`) | قدم ۱ و ۲ | انجام شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (نمای گرامر + تب گرامر درس ۲ در فهرست، روشن/تیره/موبایل) و سند جامع | QA / Verification | ممیزی زنده روی `#grammar-g11-2-1`، تأیید هم‌زیستی با درس ۱ و ایزولاسیون `g11-2-2`، لینک جدول افعال بی‌قاعده، RTL/LTR، Lint/Build و سند جامع | قدم ۳ | انجام شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۳بخشی مبحث `g11-2-1` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای `grade-11:g11-2-1` و ثبت در `grade-11-topics.ts` (`Content & Registry`)
- [x] **قدم ۳:** گسترش گارد استقلال استور پایه یازدهم و دروازهٔ سقف خطوط (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۳بخشی `g11-2-1` (`Domain Extensions`)

**هدف:** پیاده‌سازی بررسی‌کنندهٔ ۱۰۰٪ آفلاین و قاعده‌محور برای تمرین بازیابی ۳بخشی مبحث `grade-11:g11-2-1` (۱: جملهٔ مرکب `Present Perfect + since + Simple Past clause`؛ ۲: جملهٔ تقابلیِ گذشتهٔ ساده با قید دقیق گذشته در برابر حال کامل با `for / so far / recently`؛ ۳: جملهٔ منفی حال کامل با حفظ الزامی `for + مدت‌زمان` یا `yet` در پایان جمله) و اتصال آن به `retrieval-grade-11.ts` بدون تغییر `retrieval-dispatch.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/module-types.ts` *(سقف سخت ≤ ۱۱۰ خط؛ نهایی: `107` خط)*
  - افزودن یک سطر به اتحاد `RetrievalTargetTense`:
    `"g11-2-1-since-clause" | "g11-2-1-past-vs-perfect" | "g11-2-1-for-negative"`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-present-perfect.ts` *(سقف ≤ ۱۶۵ خط؛ نهایی: `143` خط)*
  - تابع خالص `checkPresentPerfectRetrievalSentence(sentence, lower, field, disclaimerFa)` با بانک مختصر شکل سوم (`P.P.`) پرکاربردِ باقاعده (`-ed`) و بی‌قاعده (`been, gone, seen, written, done, had, lived, worked, read, bought, driven, broken, eaten, tried, known, lived, made, taken, met, found, lost, built, taught, slept, cleaned, studied, visited, finished, traveled, watched, moved, started, decided`) و تشخیص خطاهای کلاسیک `V2` پس از `have/has` (`went, saw, wrote, did, ate, broke, drove, took, began, spoke`) و ناهماهنگی `have/has` با ضمایر/فاعل‌های رایج:
    1. **`g11-2-1-since-clause` (جملهٔ مرکب با `Present Perfect + since + Simple Past`):**
       - چک ۱ (`g11-2-1-main-perfect`): وجود ساختار حال کامل در بخش قبل از `since` (`have/has/'ve/'s + P.P.`) بدون خطای `V2` (`has went/saw/wrote`) و بدون ناهماهنگی آشکار فاعل و فعل کمکی (`he/she/it have` یا `I/we/they/people has`).
       - چک ۲ (`g11-2-1-since-past-clause`): وجود `since` به‌همراه بند پیروِ دارای فاعل + فعل گذشتهٔ ساده (`moved, arrived, got up, started, was, were, graduated, came, left, met, bought, finished, worked, lived, joined, became, ...`) و نبود حال کامل در بند پیرو (`since ... have/has/'ve/'s`) و نبود طول مدت پس از `since` (`since 5 years / since two hours`).
       - چک ۳ (`g11-2-1-no-past-adverb-clash`): نبود قید زمان مشخص گذشته (`yesterday, last week/year/month, ... ago`) در بند اصلی حال کامل و طول کافی جمله (حداقل ۷ واژه).
    2. **`g11-2-1-past-vs-perfect` (تقابل `Simple Past` با قید دقیق گذشته در برابر `Present Perfect` با `for / so far / recently`):**
       - چک ۱ (`g11-2-1-simple-past-anchor`): وجود یک قید زمان دقیق گذشته (`yesterday, last week/month/year/night, ... ago, in 1390/1395/1400/2010..2025`) در کنار فعل گذشتهٔ ساده، بدون ترکیب غیرمجاز آن بند با `have/has + P.P.` (`I have bought ... ago` ✗).
       - چک ۲ (`g11-2-1-perfect-duration-cue`): وجود یک بند حال کامل (`have/has/'ve/'s + P.P.`) همراه با نشانهٔ معتبر حال کامل (`for + مدت`, `so far`, `recently`, `lately`, `in the last few months`, `already`, `twice`, `several times`) و نبود `V2` پس از `have/has`.
       - چک ۳ (`g11-2-1-two-clauses-complete`): کامل بودن جمله/دو جملهٔ تقابلی (حداقل ۸ واژه).
    3. **`g11-2-1-for-negative` (جملهٔ منفی حال کامل با حفظ الزامی `for` یا `yet`):**
       - چک ۱ (`g11-2-1-negative-perfect`): وجود ساختار منفی حال کامل (`haven't / hasn't / have not / has not + P.P.`) بدون ناهماهنگی فاعل و بدون `V2/V1` پس از `haven't/hasn't`.
       - چک ۲ (`g11-2-1-for-or-yet-kept`): حضور `for + مدت‌زمان` (`for 5 years, for three months, for two weeks, for a long time, ...`) یا `yet` در انتهای جمله؛ و کشف صریح تله‌های حذف `for` در منفی (`haven't seen him five years` ✗)، به‌کاربردن `since + مدت` (`since five years` ✗) یا `already` در پایان منفی (`haven't finished already` ✗).
       - چک ۳ (`g11-2-1-no-past-adverb`): نبود قید زمان دقیق گذشته (`yesterday, ago, last week`) کنار حال کامل منفی و طول کافی جمله (حداقل ۶ واژه).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-11.ts` *(سقف سخت ≤ ۳۵ خط؛ نهایی: `28` خط)*
  - افزودن ایمپورت `checkPresentPerfectRetrievalSentence` و ردیف `["g11-2-1-", checkPresentPerfectRetrievalSentence]` در `GRADE_11_CHECKERS`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/present-perfect-retrieval.test.ts` *(سقف ≤ ۱۵۰ خط؛ نهایی: `127` خط)*
  - آزمون هر ۳ حالت روی ورودی‌های معتبر (`She has lived in Tabriz since she moved here in 1398.`، `She has cleaned the rooms since she got up.`، `I bought this book two weeks ago and I have had it for two weeks.`، `They haven't visited their uncle for three months.`، `I haven't finished my homework yet.`) و تله‌های هدف (`since she has moved`, `since five years`, `has went`, `I have bought this book two weeks ago`, `They haven't visited their uncle three months`, `haven't finished already`, `People has worked`) + سازگاری کامل با `g11-1-1..g11-1-3` و پایه دهم + کنترل سقف خطوط و خلوص Pure TS.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین + تست جدید `present-perfect-retrieval.test.ts` (`۱۶۶ / ۱۶۶` تست در `۳۳` فایل) ۱۰۰٪ سبز شوند.
- [x] تمام فایل‌ها زیر سقف مجاز (`module-types.ts = 107 ≤ 110`، `retrieval-dispatch.ts = 43 ≤ 45`، `retrieval-grade-11.ts = 28 ≤ 35`، `retrieval-present-perfect.ts = 143 ≤ 165`، `present-perfect-retrieval.test.ts = 127 ≤ 150`) و بدون ایمپورت React/DOM بوده و `compile_applet` + `lint_applet` بدون خطا عبور کنند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۱ (`2026-12-09`):**
> - **تست‌های واحد (`bun test src/lib/grammar-practice/__tests__ src/lib/grammar-studio-upgrade.test.ts`):** `166 pass / 0 fail` در `33` فایل تست (شامل `5` تست جدید در `present-perfect-retrieval.test.ts` با پوشش کامل هر ۳ حالت بازیابی `g11-2-1-since-clause`، `g11-2-1-past-vs-perfect` و `g11-2-1-for-negative`، تله‌های `since + Present Perfect`، `since + مدت`، `V2` پس از `have/has`، ناهماهنگی فاعل، تداخل `ago` با `have/has`، حذف غیرمجاز `for` در منفی، `already` در پایان منفی، حفظ یکپارچگی `so far` هنگام تفکیک بندها و سازگاری کامل با درس ۱ پایه یازدهم و پایه دهم).
> - **ممیزی سقف خطوط (شمارش دقیق خطوط خام با `split("\n").length`):**
>   - `src/lib/grammar-practice/module-types.ts`: `107 ≤ 110` خط ✅
>   - `src/lib/grammar-practice/retrieval-present-perfect.ts`: `143 ≤ 165` خط ✅
>   - `src/lib/grammar-practice/retrieval-grade-11.ts`: `28 ≤ 35` خط ✅ (با ۷ خط ظرفیت آزاد برای مباحث بعدی پایه یازدهم)
>   - `src/lib/grammar-practice/retrieval-dispatch.ts`: `43 ≤ 45` خط ✅ (دست‌نخورده)
>   - `src/lib/grammar-practice/retrieval-checker.ts`: `159 ≤ 175` خط ✅ (دست‌نخورده)
>   - `src/lib/grammar-practice/__tests__/present-perfect-retrieval.test.ts`: `127 ≤ 150` خط ✅
> - **تفکیک لایه‌ها و خلوص دامنه:** ۱۰۰٪ TypeScript خالص و آفلاین بدون هیچ ایمپورت React/DOM و بدون هیچ تغییری در `src/data/grade-11/*` یا `src/components/book/grammar/*`.
> - **بیلد و لینت:** `compile_applet` (بیلد موفق) و `lint_applet` (`eslint .` با `0` خطا و `0` هشدار) هر دو با موفقیت عبور کردند ✅.

---

### قدم ۲: بستهٔ محتوای اختصاصی `grade-11:g11-2-1` و ثبت در `grade-11-topics.ts` (`Content & Registry`)

**هدف:** تدوین کامل محتوای آموزشی مبحث `grade-11:g11-2-1` شامل هر ۵ کد خطای سند بالادستی با نردبان ۳پله‌ای، نقشهٔ تصمیم‌گیری ۳شاخه‌ای و کارت ۴خطی بازآموزی خالص LTR (به‌همراه دکمهٔ ارجاع مستقیم به جدول افعال بی‌قاعده)، **۲ چرخهٔ ۶مرحله‌ای مورد ویژه** (۱: `since + Simple Past` و الزام حفظ `for` در منفی؛ ۲: مرز قید گذشتهٔ دقیق/رویداد بی‌اثر در برابر حال کامل و `always/never`)، ۸ تمرین اصلی در ۳ قالب (`mcq`, `fill-blank`, `word-order`) و ۲ تقویتی + ۲ انتقالی با پوشش عین‌به‌عین **۱۲ تست واقعی منبع** (`۱۱` مورد از `QUESTIONS_LESSON_2` + `۱` مورد از `QUESTIONS_COMPREHENSIVE`)، بازیابی ۳بخشی و ثبت در `grade-11-topics.ts` بدون تغییر `registry.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-2-1-special-case-since.ts` *(سقف ≤ ۱۴۰ خط؛ نهایی: `115` خط)*
  - صادرات `G11_2_1_SPECIAL_CASE_SINCE: SpecialCaseModule` — **چرخهٔ ۶مرحله‌ای مورد ویژه ۱** (`g11-2-1-sc-since-and-negative-for` — خطوط ۶۸۶–۷۰۷ منبع):
    - گام ۱–۳: قاعدهٔ عمومی (در جملهٔ حال کامل فعل از `have/has + P.P.` ساخته می‌شود و `for` در جملهٔ مثبت گاهی حذف می‌شود) ↔ شرط ویژه (اگر پس از `since` یک جملهٔ کامل بیاید، زمان بندِ پس از `since` حتماً **گذشتهٔ ساده `V2`** است و بند اصلی حال کامل؛ همچنین در جملهٔ **منفی** حذف `for` پیش از مدت‌زمان به‌هیچ‌وجه مجاز نیست). مقایسهٔ عینی منبع: `She has cleaned the rooms since she got up.` ↔ `NOT: since she has got up` و `He hasn't cleaned his room for three weeks.` ↔ `NOT: He hasn't cleaned his room three weeks.`.
    - گام ۴ (تشخیص دقیق سند بالادستی — `mcq`): «جملهٔ درست را انتخاب کن:» ← `He has written three poems since he arrived.` (`He has written three poems since he has arrived.`, `He wrote three poems since he arrived.`, `He has wrote three poems since he arrived.`).
    - گام ۵ (راهنمای متمرکز): قبل از `since` تداوم تا حال ← حال کامل (`has written`)؛ بعد از `since` نقطهٔ آغاز در گذشته ← گذشتهٔ ساده (`arrived`).
    - گام ۶ (۲ تثبیت در بافت جدید):
      - `g11-2-1-sc1-c1` (`fill-blank` — تبدیل جملهٔ سند بالادستی با پذیرش شکل مخفف): `She ___ (live) in Tabriz since she moved here in 1398.` ← `has lived` (پذیرش `'s lived`؛ نگاشت `lived` / `have lived` / `has live` به کدهای خطای دقیق).
      - `g11-2-1-sc1-c2` (`mcq` — الزام حفظ `for` در جملهٔ منفی + پوشش `QUESTIONS_LESSON_2` خط ۶۷): «کدام جملهٔ منفی در زمان حال کامل کاملاً درست است؟» ← `I haven't seen him for five years, and I haven't decided yet.` (`I haven't seen him five years, and I haven't decided yet.`, `I haven't seen him since five years, and I haven't decided yet.`, `I haven't saw him for five years, and I haven't decided already.`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-2-1-special-case-past.ts` *(سقف ≤ ۱۴۰ خط؛ نهایی: `99` خط)*
  - صادرات `G11_2_1_SPECIAL_CASE_PAST: SpecialCaseModule` — **چرخهٔ ۶مرحله‌ای مورد ویژه ۲** (`g11-2-1-sc-past-border-and-always` — خطوط ۶۴۲–۶۴۵، ۶۸۲ و ۶۹۹–۷۱۲ منبع):
    - گام ۱–۳: قاعدهٔ عمومی (کلمات تکرار مثل `several times` با حال کامل و `always/never` با حال ساده می‌آیند) ↔ شرط ویژه (به‌محض حضور قید زمان دقیق گذشته مثل `last year / yesterday / ago` یا رویداد بی‌اثر در حال مثل مرگ شخص در گذشته، جمله حتماً **گذشتهٔ ساده** می‌شود؛ از سوی دیگر `always` و `never` برای بیان تجربه/تداوم تا اکنون با **حال کامل** پیش از `P.P.` نیز می‌آیند). مقایسهٔ عینی منبع: `We have seen this movie several times.` ↔ `We saw this movie several times last year.` و `Marlon Brando died many years ago.` ↔ `We've always been interested in football.`.
    - گام ۴ (تشخیص — `mcq`): «با توجه به قید زمان و بافت جمله، کدام گزینه درست است؟» ← `We saw this movie several times last year, and we've always liked it.` (`We have seen this movie several times last year, and we've always liked it.`, `We saw this movie several times last year, and we always has liked it.`, `We have saw this movie several times last year, and we've always liked it.`).
    - گام ۵ (راهنمای متمرکز): `last year` زمان بسته در گذشته است ← گذشتهٔ ساده (`saw`)؛ اما `always` برای تداوم تا اکنون با `we` ← حال کامل (`we've always liked`).
    - گام ۶ (۲ تثبیت عین‌به‌عین از تست‌های منبع):
      - `g11-2-1-sc2-c1` (`mcq` — `QUESTIONS_COMPREHENSIVE` خط ۵۲ عیناً): `Has your old grandfather ________ this interesting book?  (write)` ← `written` (`wrote`, `writing`, `write`).
      - `g11-2-1-sc2-c2` (`mcq` — `QUESTIONS_LESSON_2` خط ۶۴ عیناً): `Mr. Thomson has just received an offer for a job but he ________ what to do about it yet.` ← `hasn't decided` (`didn't decide`, `hadn't decided`, `won't decide`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-2-1-rules.ts` *(سقف ≤ ۱۶۵ خط؛ نهایی: `135` خط)*
  - هر ۵ کد خطای سند بالادستی با نردبان ۳پله‌ای:
    1. `g11-2-1-past-adverb-with-perfect`
    2. `g11-2-1-v2-or-base-instead-of-pp`
    3. `g11-2-1-since-for-or-since-tense-confusion`
    4. `g11-2-1-yet-already-position-or-polarity`
    5. `g11-2-1-subject-have-has-mismatch`
  - تعریف `G11_2_1_REMEDIATION` (`triggerAfterConsecutive: 2` — تمام فرمول‌ها ۱۰۰٪ خالص LTR + `referenceAction: { labelFa: "مرور شکل سوم افعال بی‌قاعده (P.P.)", viewId: "verbs" }`):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری):**
      1. `۱. حال کامل در برابر گذشتهٔ ساده`: `yesterday / last ... / ago -> V2 | so far / yet / recently -> have/has + P.P.` — نشانه: اگر زمان دقیق گذشته بسته شده یا اثر در حال ندارد، فقط گذشتهٔ ساده مجاز است — مثال: `I bought it two weeks ago; I have had it for two weeks.`
      2. `۲. تقابل since و for (+ بند پیرو)`: `since + Start / Simple Past | for + Duration (required in negative)` — نشانه: بعد از `since` نقطهٔ شروع یا جملهٔ گذشتهٔ ساده و بعد از `for` طول مدت می‌آید — مثال: `She has worked hard since she got up.`
      3. `۳. قیدهای ویژه و مطابقت فعل`: `already/just/never/always -> before P.P. | yet -> end of negative/question` — نشانه: سوم‌شخص مفرد و مصدرِ فاعل `has` و جمع `have` می‌گیرد؛ پس از آن فقط `P.P.` می‌آید — مثال: `It's the most boring film I've ever seen.`
    - **`comparisonRows` (۴ سطر مقایسه‌ای خالص LTR):**
      1. قید زمان دقیق گذشته در برابر تداوم تا اکنون: `I saw him yesterday. | Marlon Brando died years ago.` ↔ `I have seen him twice so far. | NOT: I have seen him yesterday.`
      2. شکل سوم فعل (`P.P.`) در برابر شکل دوم (`V2`): `Has he written it? | They have seen / broken / driven` ↔ `NOT: Has he wrote it? | NOT: They have saw / broke`
      3. الگوی `since + Simple Past` و الزام `for` در منفی: `has worked since she got up | haven't seen him for 5 years` ↔ `NOT: since she has got up | NOT: haven't seen him 5 years`
      4. جایگاه `yet / already / ever / always`: `has already finished | hasn't finished yet | Have you ever...?` ↔ `NOT: has yet finished | NOT: hasn't finished already`
    - **`reinforcementItemIds`:** `["g11-2-1-ref-1", "g11-2-1-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-2-1-items.ts` *(سقف ≤ ۱۸۵ خط؛ نهایی: `179` خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش عین‌به‌عین ۶ تست واقعی `QUESTIONS_LESSON_2` + پرسش استدلال/اطمینان + تفکیک املا:**
    1. `g11-2-1-q1` (`easy` · `mcq` · `textbook` — `QUESTIONS_LESSON_2` خط ۵۵ عیناً): `Has your father ________ a letter in English so far?` ← `written` (`write`, `to write`, `wrote`).
    2. `g11-2-1-q2` (`easy` · `mcq` · `textbook` — `QUESTIONS_LESSON_2` خط ۵۹ عیناً): `She hasn't bought any new clothes ________ the beginning of the year.` ← `since` (`for`, `as`, `from`).
    3. `g11-2-1-q3` (`easy` · `mcq` · `textbook` — `QUESTIONS_LESSON_2` خط ۵۷ عیناً): `I have been to Norway but I haven't been to Sweden ________.` ← `yet` (`still`, `already`, `recently`).
    4. `g11-2-1-q4` (`medium` · `mcq` · `textbook` — `QUESTIONS_LESSON_2` خط ۵۶ عیناً): `What have you done since you ________ this morning?` ← `got up` (`have got up`, `get up`, `getting up`).
    5. `g11-2-1-q5` (`medium` · `mcq` · `textbook` — `QUESTIONS_LESSON_2` خط ۶۲ عیناً + **پرسش استدلال و اطمینان سند بالادستی**): `I ________ this book two weeks ago. I ________ this book for two weeks.` ← `bought / have had` (`have bought / had`, `bought / had`, `have bought / have had`) + پرسش استدلال: «دلیل انتخاب زمان اول و دوم چه بود (قید دقیق گذشته در برابر تداوم تا حال) و چقدر از پاسخت مطمئنی؟».
    6. `g11-2-1-q6` (`medium` · `fill-blank` · `textbook` — برگرفته از الگوی `yet` و منفی منبع، سازگار با مخفف و تفکیک لغزش املایی): `She ___ (not / finish) her homework yet, so she is still studying.` ← `hasn't finished` (پذیرش `has not finished`؛ نگاشت `didn't finish` / `did not finish` به `g11-2-1-past-adverb-with-perfect`، `haven't finished` / `have not finished` به `g11-2-1-subject-have-has-mismatch`، `hasn't finish` / `has not finish` به `g11-2-1-v2-or-base-instead-of-pp`؛ لغزش املایی واقعی مانند `hasn't finishd` ← `spelling-mistake`).
    7. `g11-2-1-q7` (`hard` · `mcq` · `textbook` — `QUESTIONS_LESSON_2` خط ۶۰ عیناً): `What a boring film! It's the most boring film ________.` ← `I've ever seen` (`I ever see`, `I ever saw`, `had ever seen`).
    8. `g11-2-1-q8` (`hard` · `word-order` · `textbook` — جملهٔ رسمی خط ۶۹۵ منبع برای `since + Simple Past`): مرتب‌سازی `She has cleaned the rooms since she got up.` با بانک واژه `["since", "She", "the rooms", "has cleaned", "she got up."]` (پذیرش با/بدون نقطه؛ نگاشت ترتیب اشتباه به `g11-2-1-since-for-or-since-tense-confusion`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-2-1-extra-items.ts` *(سقف ≤ ۱۱۵ خط؛ نهایی: `90` خط)*
  - ۲ تمرین تقویتی پس از بازآموزی (عین‌به‌عین از `QUESTIONS_LESSON_2`):
    - `g11-2-1-ref-1` (`medium` · `mcq` · `textbook` — خط ۵۴ عیناً): `Recently, using new kinds of technology such as smart phones, tablets ________ bad habits among teenagers.` ← `has created` (`created`, `creating`, `will create`).
    - `g11-2-1-ref-2` (`medium` · `mcq` · `textbook` — خط ۶۱ عیناً): `This is the third time my car ________ down this month.` ← `has broken` (`breaks`, `broke`, `breaking`).
  - ۲ تمرین انتقالی پس از خطا (عین‌به‌عین از `QUESTIONS_LESSON_2`):
    - `g11-2-1-tr-1` (`hard` · `mcq` · `textbook` — خط ۶۵ عیناً): `My friend, Jack, is a better football player than I am, but in the last few months he ________ some trouble with his left knee.` ← `has had` (`will have`, `have had`, `is having`).
    - `g11-2-1-tr-2` (`medium` · `mcq` · `textbook` — خط ۶۳ عیناً): `A: "Can I borrow your car?"  B: "________?"` ← `Have you ever driven a car?` (`Did you ever drive a car?`, `Did you drive a car yet?`, `Did you already driven a car?`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-2-1.ts` *(سقف ≤ ۱۶۵ خط؛ نهایی: `131` خط)*
  - `bookId: "grade-11"`, `lessonId: "g11-2-1"`, `lessonNumber: 2`, `titleFa: "زمان حال کامل (ماضی نقلی)"`.
  - **پیش‌نیازها:** `g9-3-1` (گذشتهٔ ساده و افعال بی‌قاعده)، `r2` (مرور گذشتهٔ ساده)، `l4-g1` (مبانی حال کامل و شکل سوم افعال `P.P.`).
  - **بررسی تشخیصی ۳سؤالی آغازین دقیق سند بالادستی:**
    1. `My brother ___ (visit) Mashhad three times so far.` ← `has visited`
    2. کدام جمله از نظر قید زمان گذشته درست است؟ ← `I saw him yesterday.` (در برابر `I have seen him yesterday.`)
    3. `She has lived in Shiraz ___ she was ten.` ← `since` (در برابر `for`)
  - **۱۰ مثال عینی منبع (`origin: "textbook"`) + ۴ مثال تکمیلی سند بالادستی (`origin: "supplementary"`).**
  - **`specialCases`:** `[G11_2_1_SPECIAL_CASE_SINCE, G11_2_1_SPECIAL_CASE_PAST]`.
  - **راهنمای ایمن مسیر ابهام (`ambiguousFallbackFa`):** چک‌لیست ۳بخشی سند بالادستی (۱: نبود قید زمان دقیق گذشته در حال کامل؛ ۲: مطابقت `have/has` با فاعل + شکل سوم `P.P.` و پذیرش `'ve/'s/haven't/hasn't` و یادآوری پذیرش حذف اختیاری `for` فقط در مثبت و ممنوعیت آن در منفی؛ ۳: گذشتهٔ ساده پس از `since + clause`).
  - **پیکربندی تمرین بازیابی بعدی (`retrievalPrompt` — ۳بخشی):**
    1. `g11-2-1-ret-since` (`g11-2-1-since-clause`): نوشتن جملهٔ مرکب با `Present Perfect + since + Simple Past clause`.
    2. `g11-2-1-ret-contrast` (`g11-2-1-past-vs-perfect`): نوشتن جملهٔ تقابلی با قید دقیق گذشته (`ago / yesterday / last ...`) در برابر حال کامل با `for / so far / recently`.
    3. `g11-2-1-ret-neg-for` (`g11-2-1-for-negative`): نوشتن جملهٔ منفی حال کامل با حفظ الزامی `for + مدت‌زمان` یا `yet` در پایان جمله.
  - **معیار پایان (`completionRule`):** `{ minCorrect: 6, minDistinctFormats: 3, requireSpecialCase: true }` (حداقل ۶ پاسخ درست در هر ۳ قالب + عبور از هر دو چرخهٔ مورد ویژه؛ معادل تسلط دائمی نیست).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-11-topics.ts` *(سقف سخت ≤ ۱۵ خط؛ نهایی: `12` خط)*
  - افزودن `G11_2_1_TOPIC` به `GRADE_11_TOPICS` (بدون هیچ تغییری در `registry.ts` روی `40` خط).
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g11-2-1.test.ts` *(سقف ≤ ۱۸۵ خط؛ نهایی: `183` خط)* + ویرایش کمینهٔ ۱۴ فایل تست پیشین (`v1-r1.test.ts` تا `v1-l4-g3.test.ts` و `g11-1-1.test.ts` تا `g11-1-3.test.ts` برای انتقال آزمون مبحث ثبت‌نشده از `grade-11:g11-2-1` به `grade-11:g11-2-2`).
  - آزمون رجیستری کامل `۱۵` مبحث (`۱۱` پایه دهم + `۴` پایه یازدهم) و ایزوله‌بودن `grade-11:g11-2-2`، تطابق عین‌به‌عین **۱۲ تست واقعی منبع** (`۱۱` مورد در `QUESTIONS_LESSON_2` + `۱` مورد در `QUESTIONS_COMPREHENSIVE`)، تفکیک ۱۰ مثال منبع و ۴ تکمیلی، شلیک دقیق هر ۵ کد خطا، پذیرش مخفف (`has not finished` / `hasn't finished`) و تفکیک لغزش املایی (`hasn't finishd`)، اجرای سرتاسری جلسه با بازآموزی ۳شاخه‌ای/۴سطری خالص LTR + لینک `verbs`، عبور از هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، بازیابی ۳بخشی و کنترل خودکار سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] تمام فایل‌های تست واحد (`۱۷۱ / ۱۷۱` تست در `۳۴` فایل) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشته باشد (`registry.ts = 40 ≤ 50`، `grade-11-topics.ts = 12 ≤ 15`، `retrieval-dispatch.ts = 43 ≤ 45`، `retrieval-grade-11.ts = 28 ≤ 35`، `module-types.ts = 107 ≤ 110`) و `src/data/grade-11/*` دست‌نخورده بماند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۲ (`2026-12-09`):**
> - **تست‌های واحد (`bun test src/lib/grammar-practice/__tests__ src/lib/grammar-studio-upgrade.test.ts`):** `171 pass / 0 fail` در `34` فایل تست (شامل `5` تست جدید در `g11-2-1.test.ts` با تأیید ثبت `15` مبحث و ایزوله‌شدن `grade-11:g11-2-2` در ۱۴ فایل تست پیشین، پوشش عین‌به‌عین **۱۲ تست واقعی منبع** شامل `11` تست `QUESTIONS_LESSON_2` و `1` تست `QUESTIONS_COMPREHENSIVE`، تطابق عینی `10` مثال منبع + `4` مثال تکمیلی، اصلاح عنوان فارسی در لایهٔ تمرین به `زمان حال کامل (ماضی نقلی)` همراه با دست‌نخوردگی `نقیل ماضی` در منبع، شلیک دقیق هر `5` کد خطا، پذیرش مخفف/کامل و تفکیک لغزش املایی، خلوص ۱۰۰٪ LTR فرمول‌های بازآموزی + لینک `referenceAction.viewId === "verbs"` و اجرای سرتاسری هر `2` چرخهٔ ۶مرحله‌ای مورد ویژه و بازیابی ۳بخشی).
> - **ممیزی سقف خطوط (شمارش دقیق خطوط خام با `split("\n").length`):**
>   - `src/lib/grammar-practice/topics/g11-2-1-special-case-since.ts`: `115 ≤ 140` خط ✅
>   - `src/lib/grammar-practice/topics/g11-2-1-special-case-past.ts`: `99 ≤ 140` خط ✅
>   - `src/lib/grammar-practice/topics/g11-2-1-rules.ts`: `135 ≤ 165` خط ✅
>   - `src/lib/grammar-practice/topics/g11-2-1-items.ts`: `179 ≤ 185` خط ✅
>   - `src/lib/grammar-practice/topics/g11-2-1-extra-items.ts`: `90 ≤ 115` خط ✅
>   - `src/lib/grammar-practice/topics/g11-2-1.ts`: `131 ≤ 165` خط ✅
>   - `src/lib/grammar-practice/topics/grade-11-topics.ts`: `12 ≤ 15` خط ✅
>   - `src/lib/grammar-practice/registry.ts`: `40 ≤ 50` خط ✅ (دست‌نخورده)
>   - `src/lib/grammar-practice/__tests__/g11-2-1.test.ts`: `183 ≤ 185` خط ✅
> - **تفکیک لایه‌ها و خلوص دامنه:** ۱۰۰٪ TypeScript خالص و آفلاین بدون هیچ ایمپورت React/DOM، بدون هیچ کاراکتر فارسی در فیلدهای LTR بازآموزی و بدون هیچ تغییری در `src/data/grade-11/*` یا `src/components/book/grammar/*`.

---

### قدم ۳: گسترش گارد استقلال استور پایه یازدهم و دروازهٔ سقف خطوط (`Integration Guard`)

**هدف:** بدون هیچ تغییری در `src/components/book/grammar/*` و بدون دست‌زدن به `src/lib/grammar-studio-upgrade.test.ts` (ثابت روی `185` خط)، تضمین استقلال ذخیره‌سازی نخستین مبحث درس ۲ پایه یازدهم (`g11-2-1`) کنار هر ۳ مبحث درس ۱ (`g11-1-1`، `g11-1-2`، `g11-1-3`)، کتاب `vision-one` و `completedByBook["grade-11"]` در `vision_grammar_studio_v2` و افزودن تمام فایل‌های جدید `g11-2-1` و `retrieval-present-perfect.ts` به دروازهٔ خودکار سقف خطوط و خلوص Pure TS.

**فایل‌های ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش:** `src/lib/grammar-practice/__tests__/grade-11-studio-guard.test.ts` *(سقف ≤ ۱۶۵ خط؛ نهایی: `113` خط)*
  - به‌روزرسانی `completedByBook["grade-11"]` تست به `["g11-2-2"]` و افزودن تست استقلال `practiceProgressByBook["grade-11"]["g11-2-1"]` کنار `g11-1-1..g11-1-3` و `vision-one:l4-g3`.
  - افزودن `retrieval-present-perfect.ts` (`≤ ۱۶۵`) و هر ۶ فایل `g11-2-1*.ts` به دروازهٔ خودکار سقف خطوط (`≤ ۱۹۰`) و نبود ایمپورت React/DOM، همراه با حفظ قفل `grammar-studio-upgrade.test.ts === 185`.

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد، `compile_applet` و `lint_applet` با `0` خطا و `0` هشدار عبور کنند.
- [x] هیچ کامپوننت UI تغییر نکرده و `grammar-studio-upgrade.test.ts` دقیقاً روی `185` خط ثابت مانده باشد.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۳ (`2026-12-09`):**
> - **گارد استقلال استور و سقف خطوط (`grade-11-studio-guard.test.ts`):** هر `2` تست گارد (استقلال هم‌زمان هر ۴ مبحث پایه یازدهم `g11-1-1`، `g11-1-2`، `g11-1-3` و `g11-2-1` در برابر یکدیگر، `vision-one:l4-g3` و `completedByBook["grade-11"] = ["g11-2-2"]` در عملیات `upsert` / `toggle` / `remove` + کنترل خودکار سقف خطوط و خلوص Pure TS برای تمامی `34` فایل دامنه و رجیستری پایه یازدهم) ۱۰۰٪ سبز شدند ✅.
> - **ممیزی سقف خطوط قدم ۳:**
>   - `src/lib/grammar-practice/__tests__/grade-11-studio-guard.test.ts`: `113 ≤ 165` خط ✅
>   - `src/lib/grammar-studio-upgrade.test.ts`: `185 === 185` خط ✅ (کاملاً دست‌نخورده)
> - **Zero UI Churn:** هیچ فایلی در `src/components/book/grammar/*` یا `src/data/grade-11/*` تغییر نکرد.
> - **تست کامل، بیلد و لینت:** `bun test` (`171 pass / 0 fail` در `34` فایل)، `compile_applet` (بیلد موفق) و `lint_applet` (`eslint .` با `0` خطا و `0` هشدار) همگی با موفقیت عبور کردند ✅.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری چهارمین مبحث پایه یازدهم (`grade-11:g11-2-1` — **آغاز درس ۲ پایه یازدهم `۱ / ۳`**) در مرورگر واقعی Chromium (دسکتاپ `1280×800` تم روشن و تیره + موبایل `390×844`) در هر دو نمای «گرامر» (`/?book=grade-11&view=grammar`) و تب «گرامر» درس ۲ (`A Healthy Lifestyle`) در بخش «فهرست» (راست‌چینی کامل RTL)، تأیید تفکیک املا و پذیرش مخفف، کارت بازآموزی خالص LTR و دکمهٔ لینک جدول افعال بی‌قاعده، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، بازیابی ۳بخشی، ماندگاری پس از ریلود، ایزوله‌بودن `grade-11:g11-2-2`، تأیید بیلد/لینت و تیک زدن ردیف `g11-2-1` در سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`171 pass / 0 fail` در `34` فایل).
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های ایجاد/ویرایش‌شده و دست‌نخوردگی `src/data/grade-11/*` و `src/components/book/grammar/*`.
  - [x] اجرای هم‌زمان `compile_applet` و `lint_applet` با `0` خطا و `0` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-11&view=grammar` ← باز کردن `#grammar-g11-2-1` و تأیید هم‌زیستی مستقل با درس ۱ (`g11-1-1..g11-1-3`) و ایزوله‌بودن `#grammar-g11-2-2` (فاقد پنل تمرین).
  - [x] بررسی تب «گرامر» درس ۲ (`A healthy Lifestyle` در `/?book=grade-11&view=chapter&lesson=2`) از بخش «فهرست» و تأیید راست‌چینی کامل RTL، نمایش نشان `تمرین گذرانده شد` روی `g11-2-1`، ایزوله‌بودن `g11-2-2`/`g11-2-3` و سرریز افقی `0px`.
  - [x] عبور کامل از جریان `#grammar-g11-2-1`:
    - بررسی تشخیصی ۳سؤالی آغازین (`has visited`, `I saw him yesterday.`, `since`) ← ورود به تمرین‌ها.
    - حل `q1..q5` (شامل ثبت استدلال و اطمینان روی `q5` — `bought / have had`).
    - آزمون جای‌خالی `q6`: ابتدا لغزش املایی `hasn't finishd` ← `نکتهٔ املایی (نه خطای گرامری)`، سپس ۲ خطای ساختاری متوالی (`hasn't finish` و `has not finish`) ← فعال‌سازی **کارت بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR** و بررسی حضور دکمهٔ «مرور شکل سوم افعال بی‌قاعده (P.P.)» ← حل `ref-1` و `ref-2`.
    - حل `q6` (`has not finished`)، `q7` (`I've ever seen`) و `q8` (مرتب‌سازی `She has cleaned the rooms since she got up.`).
    - عبور کامل از **هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه** (`since + Simple Past` با خطای عمدی گام ۴→۵→۴→۶ و مرز قید گذشتهٔ دقیق/`always`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` همراه با یادآوری `این مرحله به معنای تسلط دائمی نیست`.
    - تست بازیابی ۳بخشی (`She has lived in Tabriz since she moved here in 1398.` · `I bought this book two weeks ago and I have had it for two weeks.` · `They haven't visited their uncle for three months.`) و مشاهدهٔ تمام ۹ چک ساختاری سبز آفلاین (`9/9`).
    - ریلود کامل صفحه در تم تیره و تأیید ماندگاری `practiceProgressByBook["grade-11"]["g11-2-1"].passed === true` در `vision_grammar_studio_v2`، حفظ درس ۱ و `vision-one:l4-g3`، خالی ماندن `completedByBook["grade-11"]` و نمایش `تمرین گذرانده شد` در هدر `#grammar-g11-2-1`.
  - [x] بررسی بصری اسکرین‌شات‌های دسکتاپ (روشن و تیره، نمای گرامر + تب گرامر درس ۲ در فهرست) و موبایل `390×844`: خوانایی کامل RTL/LTR خالص، سرریز افقی `0px` و `0` خطای JS/React در کنسول.
- [x] **به‌روزرسانی وضعیت پوشش (پایه یازدهم `۴ / ۹` — درس ۲ `۱ / ۳`):**
  - [x] ردیف `g11-2-1` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) تیک زده شد و وضعیت آن به `تمرین و بازخورد اضافه شد` تغییر یافت.
  - [x] گزارش کامل ممیزی زیر هر ۴ قدم همین نقشهٔ راه ثبت شد.

> **نتیجهٔ ممیزی و راستی‌آزمایی نهایی قدم ۴ (`2026-12-09`):**
> - **ممیزی زنده در مرورگر Chromium (`1280×800` روشن/تیره + موبایل `390×844`):**
>   - **نمای «گرامر» (`/?book=grade-11&view=grammar`):** هم‌زیستی کامل نشان `تمرین گذرانده شد` روی ۳ مبحث درس ۱ (`g11-1-1`، `g11-1-2`، `g11-1-3`) در کنار فعال‌شدن کامل `#grammar-g11-2-1` و ایزوله‌ماندن `#grammar-g11-2-2` (فاقد پنل تمرین تطبیقی) تأیید شد ✅.
>   - **جریان کامل آموزشی `#grammar-g11-2-1`:** بررسی تشخیصی ۳سؤالی، حل `q1..q5` (به‌همراه ثبت استدلال/اطمینان روی `q5`)، تفکیک لغزش املایی `hasn't finishd` (`نکتهٔ املایی`) از ۲ خطای ساختاری متوالی (`hasn't finish` / `has not finish`) ← فعال‌شدن کارت بازآموزی ۳شاخه‌ای و جدول ۴سطری با `0` کاراکتر فارسی در بلوک‌های `dir="ltr"` و نمایش دکمهٔ «مرور شکل سوم افعال بی‌قاعده (P.P.)» ← حل `ref-1`, `ref-2`, `q7`, `q8` (مرتب‌سازی)، عبور کامل از هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه (شامل خطای عمدی گام ۴→۵→۴→۶ در مورد ویژه ۱) و حل `q6` با شکل کامل `has not finished` ← نمایش بنر پایان و یادآوری غیرقطعی‌بودن تسلط دائمی ← بازیابی ۳بخشی با تمامی چک‌های ساختاری سبز آفلاین (`9/9`) همگی در DOM زنده با موفقیت انجام شدند ✅.
>   - **ماندگاری پس از ریلود در تم تیره:** در `vision_grammar_studio_v2` مقدار `practiceProgressByBook["grade-11"]["g11-2-1"]` با `passed: true`، `correctCount: 10`، `formatsPassed: ["mcq", "word-order", "fill-blank"]` و `specialCasePassed: true` ثبت و پس از ریلود کامل حفظ شد؛ `g11-1-1..g11-1-3` و `vision-one:l4-g3` دست‌نخورده باقی ماندند، `completedByBook["grade-11"]` خالی ماند (`۰ از ۳ مطالعه شده`) و نشان `تمرین گذرانده شد` در هدر `#grammar-g11-2-1` نمایش داده شد ✅.
>   - **تب «گرامر» درس ۲ در فهرست (`/?book=grade-11&view=chapter&lesson=2`):** نمایش دقیق ۳ کارت درس ۲ (`grammar-g11-2-1`، `grammar-g11-2-2`، `grammar-g11-2-3`) با راست‌چینی کامل `dir="rtl"`، نشان `تمرین گذرانده شد` صرفاً روی `g11-2-1`، ایزوله‌بودن `g11-2-2` و `g11-2-3` و سرریز افقی `0px` تأیید شد ✅.
>   - **بررسی بصری اسکرین‌شات‌ها (دسکتاپ روشن/تیره، تب گرامر درس ۲ و موبایل `390×844`):** خوانایی و کنتراست کامل در هر دو تم، خلوص LTR فرمول‌ها، سرریز افقی `0px` در تمامی ویوپورت‌ها و `0` خطای JS/React در کنسول (`consoleErrors: []`, `pageErrors: []`) تأیید شد ✅.
> - **تست خودکار، بیلد، لینت و سند جامع:** `bun test` (`171 pass / 0 fail` در `34` فایل)، `compile_applet` (بیلد موفق)، `lint_applet` (`eslint .` با `0` خطا و `0` هشدار) و تیک‌زدن ردیف `g11-2-1` در `grammar-teaching-system-master-plan.md` همگی تکمیل شدند ✅. **پوشش پایه یازدهم اکنون به `۴ / ۹` (درس ۱: `۳ / ۳`، درس ۲: `۱ / ۳`) و کل پوشش پروژه به `۱۵` مبحث فعال رسید.**
