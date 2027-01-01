# نقشهٔ راه اجرایی مبحث `[g11-1-3]` — اعداد و ترتیب اجزای جمله (`Numbers & Word Order`)

> **پایه / کتاب / درس:** پایه یازدهم · `grade-11` (Vision 2) · درس ۱ — **سومین مبحث پایه یازدهم (`۳ / ۹`) و تکمیل ۱۰۰٪ درس ۱ پایه یازدهم (`۳ / ۳`)**  
> **شناسهٔ مبحث:** `g11-1-3` (کلید سراسری رجیستری: `grade-11:g11-1-3`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۷ (`2026-12-08`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md)  
> - [`../grade-11__g11-1-1_to_g11-3-3.md`](../grade-11__g11-1-1_to_g11-3-3.md) *(خطوط ۱۸۱ تا ۲۶۰)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** تکمیل ۱۰۰٪ پایه دهم (`۱۱ / ۱۱`) و دو مبحث نخست درس ۱ پایه یازدهم (`grade-11:g11-1-1` و `grade-11:g11-1-2`) شامل موتور تمرین تطبیقی، زیردیسپچر کتاب‌محور `retrieval-grade-11.ts`، بشکهٔ رجیستری `topics/grade-11-topics.ts`، گارد اختصاصی پایه یازدهم (`grade-11-studio-guard.test.ts`) و UI یکپارچهٔ RTL در نمای «گرامر» و تب «گرامر» بخش «فهرست»  
> **وضعیت اجرا:** تکمیل‌شده (`۴ / ۴` قدم تکمیل و ممیزی شد ✅ — سومین مبحث پایه یازدهم `۳ / ۹` و تکمیل ۱۰۰٪ درس ۱ `۳ / ۳`)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
2. **دست‌نخوردگی کامل منابع پایه یازدهم + ترمیم تمیز ترجمهٔ خط ۵۲۳ فقط در لایهٔ تمرین:**
   - فایل‌های `src/data/grade-11/grammar.ts` (خطوط ۳۸۰–۵۵۰)، `src/data/grade-11/questions-lesson-1.ts`، `src/data/grade-11/questions-comprehensive.ts` و `src/data/grade-11/quiz-seed.ts` به هیچ وجه تغییر داده نمی‌شوند.
   - **ترمیم خطای تایپی منبع بدون دست‌زدن به منبع:** در خط ۵۲۳ `src/data/grade-11/grammar.ts` ترجمهٔ فارسی مثال `Sometimes I have lunch at work.` به‌اشتباه «در شرکتم کار می‌خورم» چاپ شده است؛ در فایل تمرین `g11-1-3.ts` ترجمهٔ روان و دقیق **«بعضی اوقات ناهار را در محل کار می‌خورم.»** به کار می‌رود و فایل منبع کاملاً دست‌نخورده می‌ماند.
3. **پوشش عین‌به‌عین تست‌های واقعی منبع (`origin: "textbook"`) در ۳ محور (اعداد، ترتیب اجزا/قیدهای منفی‌ساز، `How many / How much / How often`):**
   - **پوشش عین‌به‌عین ۶ تست واقعی از `QUESTIONS_LESSON_1` (`src/data/grade-11/questions-lesson-1.ts`):**
     1. خط ۵۷ (`A drop of water is made up of ________ of atoms.` ← `millions`).
     2. خط ۵۸ (`There are more than two ________ languages in Africa and about thirteen ________ in Oceania.` ← `thousand / hundred`).
     3. خط ۶۴ (`________ people attended the stadium to watch the competition.` ← `Twelve thousand eight hundred forty-two`).
     4. خط ۶۶ (`A: "How ________ butter do you need?"  B: "I only need a little."` ← `much`).
     5. خط ۶۸ (`I haven't been paid for two ________. Can I ask you to lend me ________ money?` ← `months / some`).
     6. خط ۷۰ (`کدام جمله از نظر نگارش درست است؟` ← `I take my children to school every day.`).
   - **پوشش عین‌به‌عین ۲ تست واقعی از `QUESTIONS_COMPREHENSIVE` (`src/data/grade-11/questions-comprehensive.ts` — خطوط ۴۹ و ۵۰) در تمرین‌های تقویتی/انتقالی:**
     7. خط ۴۹ (`قید حالت (adverb of manner) در جملهٔ «My friend can speak French fluently.» کدام است؟` ← `fluently`).
     8. خط ۵۰ (`قید زمان (adverb of time) در جملهٔ «Last week, I saw my English teacher in the street.» کدام است؟` ← `Last week`).
   - **تفکیک شفاف مثال‌های برگرفته از منبع در برابر ۳ مثال تکمیلی:** ۹ مثال عینی خطوط ۳۹۶–۵۴۶ `src/data/grade-11/grammar.ts` (`twelve books ✓ / three bottles of milk ✓ / Not: five milk ✗`، `twenty-five languages / eighty-three horses / seventy-six students / forty-seven books`، `three hundred horses / eight thousand dollars / one million books / five billion birds`، `hundreds of students / thousands of books / millions of birds / billions of cells`، `I bought four interesting books last week.`، `The children are playing football happily at the park right now.`، `He was walking slowly on the street this morning.`، `I rarely go swimming.`، `Sometimes I have lunch at work.`، `How often do you have Math?`، `How many cups of coffee do you drink for breakfast?`) با `origin: "textbook"` و ۳ مثال تکمیلی سند بالادستی (`How much sugar do you need for the cake?`، `He seldom watches TV at night.` و `She lives in a small room in Tehran.` برای قید مکان کوچک به بزرگ) با `origin: "supplementary"` جدا می‌شوند.
4. **بهره‌برداری بدون تغییر از زیرساخت UI موجود (Zero UI Churn) + حساسیت دقیق به خط‌تیره بدون تغییر `normalizer.ts`:**
   - هیچ تغییری در `src/components/book/grammar/*` یا `src/lib/grammar-practice/normalizer.ts` ایجاد نمی‌شود: `normalizer.ts` خط‌تیره (`-`) را حفظ می‌کند و چون تعداد کلمات در `"forty seven books"` (`3` کلمه) یا `"seventy-six-students"` (`1` کلمه) با `"forty-seven books"` (`2` کلمه) و `"seventy-six students"` (`2` کلمه) متفاوت است، هیچ‌کدام به اشتباه `spelling-mistake` برچسب نمی‌خورند و دقیقاً توسط قواعد خطای `g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun` شکار می‌شوند؛ در عین حال لغزش املایی واقعی با حفظ خط‌تیره (مانند `"two hundrd thirty-five cities"` یا `"fourty-seven books"`) دقیقاً `spelling-mistake` تشخیص داده می‌شود.
   - **قانون خلوص LTR:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn` و `rightFormulaEn` در `g11-1-3-rules.ts` منحصراً انگلیسی/ASCII (بدون هیچ کاراکتر فارسی درون بلوک‌های `dir="ltr"`) خواهند بود.
5. **پوشش کامل هر ۴ کد خطای سند بالادستی + پذیرش انعطاف مجاز قید زمان و `sometimes`:**
   - `g11-1-3-pluralizing-exact-hundred-thousand`: جمع بستن `hundred / thousand / million / billion` پس از عدد مشخص (`three hundreds horses`, `two millions birds`) یا حذف `of` در مفهوم کلی (`hundreds students`).
   - `g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun`: گذاشتن خط‌تیره بین عدد و اسم (`seventy-six-students`)، حذف خط‌تیره بین دهگان و یکان ۲۱–۹۹ (`forty seven books`, `two hundred thirty five cities`)، گذاشتن خط‌تیرهٔ اضافی روی `hundred/thousand` (`two-hundred`) یا آوردن معرف/حرف اضافه بین عدد و اسم (`four these students`, `four hundred the dollars`, `thirty-nine from lions`).
   - `g11-1-3-double-negative-with-seldom-rarely-hardly`: آوردن `not / n't / no` کنار ۷ قید تکرار منفی‌ساز منبع (`rarely, barely, scarcely, hardly, seldom, hardly ever, never`) مانند `I don't rarely go swimming.`.
   - `g11-1-3-how-much-before-measure-unit`: به‌کاربردن `How much` به‌جای `How many` پیش از واحد شمارش جمع (`How much cups of coffee...?` / `How much bottles of milk...?`) یا جابه‌جایی `How many / How much / How often`.
   - پذیرش معادل‌های معتبر در جایگاه قید زمان و `sometimes` (ابتدا و انتهای جمله در `word-order` / تمرین‌های مرتبط، همراه با پذیرش با/بدون نقطهٔ پایانی).
6. **کنترل سخت سقف خطوط فایل‌های پایه (`≤ ۱۹۰` خط خام) و فشرده‌سازی هدفمند برای مقیاس‌پذیری بقیهٔ پایه یازدهم:**
   - **`retrieval-grade-11.ts`** در حال حاضر `34` خط دارد و سقف قفل‌شدهٔ آن در تست‌های قبلی `≤ ۳۵` است؛ با فشرده‌سازی تمیز امضای تابع و کامنت سرصفحه به حدود **`26–29 ≤ 35` خط**، هم `g11-1-3` ثبت می‌شود و هم ظرفیت برای مباحث `g11-2-1..g11-3-3` باز می‌ماند!
   - **`topics/grade-11-topics.ts`** در حال حاضر `13` خط دارد و سقف قفل‌شدهٔ آن در تست‌های قبلی `≤ ۱۵` است؛ با یک‌خطی‌کردن آرایهٔ `GRADE_11_TOPICS` (`[G11_1_1_TOPIC, G11_1_2_TOPIC, G11_1_3_TOPIC]`)، تعداد خطوط آن روی **`12 ≤ 15` خط** باقی می‌ماند (با ظرفیت کافی برای درس ۲ و ۳)!
   - **`module-types.ts`** با افزودن ۱ سطر برای ۲ حالت بازیابی `g11-1-3-*` از `105` به **`106 ≤ 110` خط** می‌رسد؛ **`retrieval-dispatch.ts`** (`43 ≤ 45`)، **`retrieval-checker.ts`** (`159 ≤ 175`)، **`registry.ts`** (`40 ≤ 50`) و **`src/lib/grammar-studio-upgrade.test.ts`** (`185`) همگی **کاملاً دست‌نخورده** باقی می‌مانند!
7. **انتقال ایزولاسیون مبحث ثبت‌نشده به آغاز درس ۲ پایه یازدهم (`grade-11:g11-2-1`):**
   - با ثبت `grade-11:g11-1-3` (جمعاً ۱۴ مبحث ثبت‌شده: ۱۱ در `vision-one` + ۳ در `grade-11` = تکمیل ۱۰۰٪ درس ۱ پایه یازدهم)، آزمون ایزولاسیون مبحث ثبت‌نشده در ۱۳ فایل تست پیشین (`v1-r1.test.ts` تا `v1-l4-g3.test.ts` + `g11-1-1.test.ts` + `g11-1-2.test.ts`) از `("grade-11", "g11-1-3")` به نخستین مبحث درس ۲ پایه یازدهم `("grade-11", "g11-2-1")` منتقل می‌گردد.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── module-types.ts                                        (قدم ۱ — ویرایش کمینه: افزودن ۲ حالت g11-1-3-* در RetrievalTargetTense؛ 106 ≤ 110 خط)
    ├── retrieval-numbers-word-order.ts                        (قدم ۱ — ایجاد: بررسی‌کنندهٔ آفلاین ۲ تلهٔ بازیابی عدد+صفت+جمع+حالت/مکان/زمان و How many+واحد شمارش؛ ≤ 160 خط)
    ├── retrieval-grade-11.ts                                  (قدم ۱ — ویرایش + فشرده‌سازی: افزودن پیشوند "g11-1-3-" در عین حفظ سقف سخت ≤ 35 خط؛ retrieval-dispatch.ts دست‌نخورده روی 43 خط)
    ├── topics/
    │   ├── grade-11-topics.ts                                 (قدم ۲ — ویرایش + یک‌خطی‌سازی آرایه: افزودن G11_1_3_TOPIC با حفظ ≤ 15 خط؛ registry.ts دست‌نخورده روی 40 خط)
    │   ├── g11-1-3-special-case.ts                            (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه — تقابل three hundred ↔ hundreds of + How many cups of coffee؛ ≤ 155 خط)
    │   ├── g11-1-3-rules.ts                                   (قدم ۲ — ایجاد: ۴ کد خطای g11-1-3، نردبان ۳پله‌ای، نقشهٔ ۳شاخه‌ای و کارت ۴خطی بازآموزی خالص LTR؛ ≤ 165 خط)
    │   ├── g11-1-3-items.ts                                   (قدم ۲ — ایجاد: ۸ تمرین اصلی در ۳ قالب + پوشش ۶ تست واقعی QUESTIONS_LESSON_1 + خط‌تیرهٔ حساس + استدلال/اطمینان + جملهٔ ۷جزئی؛ ≤ 185 خط)
    │   ├── g11-1-3-extra-items.ts                             (قدم ۲ — ایجاد: ۲ تمرین تقویتی + ۲ تمرین انتقالی با پوشش ۲ تست واقعی QUESTIONS_COMPREHENSIVE و قیدهای منفی‌ساز/مکان کوچک به بزرگ؛ ≤ 110 خط)
    │   └── g11-1-3.ts                                         (قدم ۲ — ایجاد: متادیتا، تشخیصی ۲سؤالی، ۹ مثال منبع + ۳ تکمیلی با ترجمهٔ اصلاح‌شدهٔ خط ۵۲۳، بازیابی ۲بخشی، معیار ۶ پاسخ؛ ≤ 165 خط)
    └── __tests__/
        ├── numbers-word-order-retrieval.test.ts               (قدم ۱ — ایجاد: تست هر ۲ حالت بازیابی g11-1-3، دیسپچ کتاب‌محور g11- و کنترل سقف خطوط؛ ≤ 150 خط)
        ├── g11-1-3.test.ts                                    (قدم ۲ — ایجاد: تست ۸ تست واقعی منبع، ۴ کد خطا، خط‌تیرهٔ حساس، بازآموزی خالص LTR، چرخهٔ ۶مرحله‌ای، جریان کامل و سقف خطوط؛ ≤ 185 خط)
        ├── v1-r1.test.ts .. g11-1-2.test.ts (۱۳ فایل)         (قدم ۲ — ویرایش کمینه: انتقال آزمون مبحث ثبت‌نشده به grade-11:g11-2-1)
        └── grade-11-studio-guard.test.ts                      (قدم ۳ — ویرایش: افزودن آزمون استقلال استور grade-11:g11-1-3 از g11-1-1/g11-1-2/vision-one/completedByBook + سقف تمام فایل‌های جدید؛ ≤ 165 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | بررسی‌کنندهٔ آفلاین بازیابی ۲بخشی `g11-1-3` + اتصال به `retrieval-grade-11.ts` | Domain / Pure Logic | `retrieval-numbers-word-order.ts` (`117 ≤ 160` خط)، ویرایش `module-types.ts` (`106` خط) و `retrieval-grade-11.ts` (`26 ≤ 35` خط) + تست واحد (`150` خط) | زیرساخت `g11-1-2` | انجام شد ✅ |
| **قدم ۲** | بستهٔ محتوای `grade-11:g11-1-3` (۴ کد خطا، چرخهٔ ۶مرحله‌ای، ۸ تست واقعی منبع، خط‌تیرهٔ حساس) و ثبت در `grade-11-topics.ts` | Content / Registry | `g11-1-3*.ts` (`114/118/183/92/110` خط)، `grade-11-topics.ts` (`11 ≤ 15` خط)، `g11-1-3.test.ts` (`180 ≤ 185` خط) + انتقال ایزولاسیون ۱۳ تست به `g11-2-1` | قدم ۱ | انجام شد ✅ |
| **قدم ۳** | گسترش گارد استقلال استور پایه یازدهم (تکمیل درس ۱) و دروازهٔ سقف خطوط | Integration / Guard | به‌روزرسانی `grade-11-studio-guard.test.ts` (`122 ≤ 165` خط؛ استقلال `g11-1-3` از `g11-1-1`/`g11-1-2`/`vision-one`/`completedByBook`) | قدم ۱ و ۲ | انجام شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (تکمیل ۳/۳ درس ۱ در نمای گرامر + تب گرامر فهرست، روشن/تیره/موبایل) و سند جامع | QA / Verification | ممیزی زنده روی `#grammar-g11-1-3`، تأیید هم‌زیستی ۳ کارت درس ۱ و ایزولاسیون `g11-2-1`، RTL/LTR، Lint/Build، تست‌ها و سند جامع | قدم ۳ | انجام شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۲بخشی مبحث `g11-1-3` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای `grade-11:g11-1-3` و ثبت در `grade-11-topics.ts` (`Content & Registry`)
- [x] **قدم ۳:** گسترش گارد استقلال استور پایه یازدهم و دروازهٔ سقف خطوط (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۲بخشی `g11-1-3` (`Domain Extensions`)

**هدف:** پیاده‌سازی بررسی‌کنندهٔ ۱۰۰٪ آفلاین و قاعده‌محور برای تمرین بازیابی ۲بخشی سند بالادستی در `grade-11:g11-1-3` (۱: جملهٔ کامل با `عدد + صفت + اسم جمع` و ترتیب `حالت + مکان + زمان`؛ ۲: سؤال `How many + واحد شمارش جمع + of + اسم غیرقابل‌شمارش`) و اتصال آن به `retrieval-grade-11.ts` بدون افزایش خط در `retrieval-dispatch.ts` (`43`) و با حفظ سقف سخت `≤ 35` خط روی `retrieval-grade-11.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/module-types.ts` *(سقف سخت ≤ ۱۱۰ خط؛ نهایی: `106` خط)*
  - افزودن یک سطر به اتحاد `RetrievalTargetTense`:
    `"g11-1-3-number-adj-word-order" | "g11-1-3-how-many-measure"`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-numbers-word-order.ts` *(سقف ≤ ۱۶۰ خط؛ نهایی: `117` خط)*
  - تابع خالص `checkNumbersWordOrderRetrievalSentence(sentence, lower, field, disclaimerFa)` با پوشش دقیق هر ۲ بخش بازیابی سند بالادستی:
    1. **`g11-1-3-number-adj-word-order` (جملهٔ کامل با `عدد + صفت + اسم جمع` و ترتیب `حالت + مکان + زمان`):**
       - چک ۱ (`g11-1-3-num-adj-plural`): حضور الگوی `عدد (۲+ عددی یا حروفی مثل two/three/four/.../twenty-five) + صفت (interesting, good, new, old, big, small, nice, famous, useful, cheap, expensive, red, blue, fresh, warm, cold, great, beautiful, ...) + اسم جمع قابل‌شمارش` و نبود خطای معرف/حرف اضافه بین عدد و اسم (`four the/these/my/from ...`)، نبود `three hundreds / two thousands` و نبود خط‌تیرهٔ اشتباه پیش از اسم (`twenty-five-books`) یا نبود خط‌تیره بین دهگان و یکان (`twenty five`).
       - چک ۲ (`g11-1-3-adverb-order`): حضور قید حالت (`happily, slowly, quickly, carefully, quietly, well, fast, hard, fluently, easily, nicely, loudly, politely, clearly, neatly`) + قید مکان (`at the park, in the park, at school, in the library, on the street, at home, in the classroom, in the room, in tehran, in the shop, at the bookstore, in the garden, in the kitchen`) + قید زمان (`right now, now, today, yesterday, last week, last night, this morning, every day, on fridays, in the morning, every morning`) با حفظ ترتیب مجاز (`قید حالت پیش از قید مکان` و نبود قید زمان بین حالت و مکان — با پذیرش قید زمان هم در ابتدا مانند `Yesterday ...` و هم در انتهای جمله!).
       - چک ۳ (`g11-1-3-clean-sentence`): جملهٔ کامل انگلیسی (حداقل ۶ واژه) و نبود تلهٔ نفی مضاعف با قیدهای منفی‌ساز (`don't/doesn't/didn't/not ... rarely/seldom/hardly/barely/scarcely/never`).
    2. **`g11-1-3-how-many-measure` (سؤال با `How many + واحد شمارش جمع + of + اسم غیرقابل‌شمارش`):**
       - چک ۱ (`g11-1-3-how-many-unit`): شروع جمله با `How many` بلافاصله پیش از واحد شمارش جمع (`cups, glasses, bottles, loaves, pieces, kilos, slices, bars, bags, bowls, boxes, cans, jars, plates, tubes, liters, packets, cartons`) + `of` + اسم غیرقابل‌شمارش (`coffee, tea, milk, water, bread, meat, rice, sugar, cheese, cake, soup, juice, honey, butter, soap, chocolate, oil, advice, information, news, paper`) و نبود خطای `How much + واحد جمع` (`How much cups of...`) یا واحد مفرد پس از `How many` (`How many cup of...`) یا جمع‌بستن اسم غیرقابل‌شمارش (`cups of coffees`).
       - چک ۲ (`g11-1-3-question-verb`): ساختار سؤالی انگلیسی پس از گروه اسمی (`do / does / did / are / were / can / will / would / have / has` + فاعل/ادامهٔ جمله).
       - چک ۳ (`g11-1-3-question-complete`): طول کافی و کامل بودن پرسش (حداقل ۶ واژه).
- [x] **ویرایش + فشرده‌سازی تمیز:** `src/lib/grammar-practice/retrieval-grade-11.ts` *(سقف سخت ≤ ۳۵ خط؛ نهایی: `26` خط)*
  - افزودن ایمپورت `checkNumbersWordOrderRetrievalSentence` و سطر `["g11-1-3-", checkNumbersWordOrderRetrievalSentence]` در `GRADE_11_CHECKERS` و فشرده‌سازی امضای تایپ/تابع برای ماندن امن زیر `≤ ۳۵` خط (`retrieval-dispatch.ts` بدون تغییر روی `43` خط).
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/numbers-word-order-retrieval.test.ts` *(سقف ≤ ۱۵۰ خط؛ نهایی: `150` خط)*
  - آزمون هر ۲ حالت روی ورودی‌های درست (`I bought four interesting books happily at the bookstore last week.`، `Yesterday I read three useful books carefully at the library.`، `How many cups of coffee do you drink for breakfast?`، `How many bottles of milk did you buy yesterday?`) و خطاهای هدف (`three hundreds books`, `four these interesting books`, `twenty five interesting books`, `twenty-five-books`, ترتیب غلط `at the park happily`, نفی مضاعف `don't rarely`, `How much cups of coffee do you drink?`, `How many cup of coffee do you drink?`, `How many cups of coffees do you drink?`) + تأیید سازگاری با `g11-1-1`, `g11-1-2` و پایه دهم + کنترل سقف خطوط و خلوص Pure TS.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین (`۱۴۷` تست) + تست جدید `numbers-word-order-retrieval.test.ts` (`۴` تست جدید ← جمعاً `۱۵۱ / ۱۵۱` تست) ۱۰۰٪ سبز شوند.
- [x] تمام فایل‌ها زیر سقف مجاز (`module-types.ts = 106 ≤ 110`، `retrieval-dispatch.ts = 43 ≤ 45`، `retrieval-grade-11.ts = 26 ≤ 35`، `retrieval-numbers-word-order.ts = 117 ≤ 160`، `numbers-word-order-retrieval.test.ts = 150 ≤ 150`) و بدون ایمپورت React/DOM بوده و `compile_applet` + `lint_applet` بدون خطا عبور کنند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۱ (`2026-12-09`):**
> - **تست‌های واحد (`bun test src/lib/grammar-practice/__tests__ src/lib/grammar-studio-upgrade.test.ts`):** `151 pass / 0 fail` در `30` فایل تست (شامل `4` تست جدید در `numbers-word-order-retrieval.test.ts` با پوشش هر ۲ حالت بازیابی `g11-1-3-number-adj-word-order` و `g11-1-3-how-many-measure`، تمامی تله‌های اعداد/خط‌تیره/ترتیب قیدها/نفی مضاعف/`How much` قبل از واحد شمارش و سازگاری کامل با `g11-1-1`، `g11-1-2` و پایه دهم).
> - **ممیزی سقف خطوط (شمارش دقیق خطوط خام با `split("\n").length`):**
>   - `src/lib/grammar-practice/module-types.ts`: `106 ≤ 110` خط ✅
>   - `src/lib/grammar-practice/retrieval-numbers-word-order.ts`: `117 ≤ 160` خط ✅
>   - `src/lib/grammar-practice/retrieval-grade-11.ts`: `26 ≤ 35` خط ✅ (فشرده‌شده از `34` خط با ۹ خط ظرفیت آزاد برای `g11-2-1..g11-3-3`)
>   - `src/lib/grammar-practice/retrieval-dispatch.ts`: `43 ≤ 45` خط ✅ (دست‌نخورده)
>   - `src/lib/grammar-practice/retrieval-checker.ts`: `159 ≤ 175` خط ✅ (دست‌نخورده)
>   - `src/lib/grammar-practice/__tests__/numbers-word-order-retrieval.test.ts`: `150 ≤ 150` خط ✅
> - **تفکیک لایه‌ها و خلوص دامنه:** ۱۰۰٪ TypeScript خالص و آفلاین بدون هیچ ایمپورت React/DOM و بدون هیچ تغییر در `src/data/grade-11/*` یا `src/components/book/grammar/*`.
> - **بیلد و لینت:** `compile_applet` (بیلد موفق) و `lint_applet` (`eslint .` با `0` خطا و `0` هشدار) هر دو با موفقیت عبور کردند ✅.

---

### قدم ۲: بستهٔ محتوای اختصاصی `grade-11:g11-1-3` و ثبت در `grade-11-topics.ts` (`Content & Registry`)

**هدف:** تدوین کامل محتوای آموزشی مبحث `grade-11:g11-1-3` شامل هر ۴ کد خطای سند بالادستی با نردبان ۳پله‌ای، نقشهٔ تصمیم‌گیری ۳شاخه‌ای و کارت ۴خطی بازآموزی خالص LTR، چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع (تقابل `three hundred` ↔ `hundreds of` + `How many cups of coffee`)، ۸ تمرین اصلی در ۳ قالب (`mcq`, `fill-blank` حساس به خط‌تیره، `word-order` جملهٔ ۷جزئی) و ۲ تقویتی + ۲ انتقالی با پوشش عین‌به‌عین **۸ تست واقعی منبع** (`۶` مورد از `QUESTIONS_LESSON_1` + `۲` مورد از `QUESTIONS_COMPREHENSIVE`)، بازیابی ۲بخشی و ثبت در `grade-11-topics.ts` بدون دست‌زدن به `registry.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-1-3-special-case.ts` *(سقف ≤ ۱۵۵ خط؛ نهایی: `114` خط)*
  - صادرات `G11_1_3_SPECIAL_CASE: SpecialCaseModule` — **چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع** (`g11-1-3-sc-hundreds-and-measure-how-many` — خطوط ۴۲۶–۴۵۶ و ۵۴۵):
    - گام ۱–۳: قاعدهٔ عمومی (بعد از عدد ۲+ اسم جمع می‌آید و برای مایعات/غیرقابل‌شمارش‌ها `How much` می‌آید) ↔ شرط ویژه (`hundred / thousand / million / billion` بعد از عدد دقیق مفرد و بدون `of` می‌مانند مانند `three hundred`, `eight thousand`؛ اما در مفهوم کلی جمع + `of` می‌گیرند مانند `hundreds of`, `thousands of`؛ همچنین هرگاه واحد شمارش جمع مثل `cups of coffee` / `bottles of milk` بلافاصله بعد از کلمهٔ پرسشی بیاید، از `How many` استفاده می‌شود). مقایسهٔ عینی منبع: `eight thousand dollars` ↔ `thousands of books` و `How much coffee...?` ↔ `How many cups of coffee do you drink for breakfast?`.
    - گام ۴ (تشخیص دقیق سند بالادستی — `mcq`): `There are ___ students in the hall, and how ___ bottles of milk did you buy?` ← `two hundred / many` (`two hundreds / many`, `two hundreds of / much`, `two hundred / much`).
    - گام ۵ (راهنمای متمرکز): عدد دقیق `two` ← `two hundred` (مفرد، بدون `-s` و بدون `of`)؛ واحد جمع `bottles` ← `How many`.
    - گام ۶ (۲ تثبیت دقیق سند بالادستی در بافت تازه):
      - `g11-1-3-sc-c1` (`fill-blank` حساس به خط‌تیره): نوشتن حروفی `235 cities` ← `two hundred thirty-five cities` (نگاشت `two hundreds thirty-five cities` به `g11-1-3-pluralizing-exact-hundred-thousand`؛ `two hundred thirty five cities` و `two-hundred thirty-five cities` و `two hundred thirty-five-cities` به `g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun`؛ لغزش املایی مانند `two hundrd thirty-five cities` به `spelling-mistake`).
      - `g11-1-3-sc-c2` (`mcq`): `___ of birds fly south in autumn.` ← `Thousands` (`Thousand`, `A thousand`, `Two thousands`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-1-3-rules.ts` *(سقف ≤ ۱۶۵ خط؛ نهایی: `118` خط)*
  - هر ۴ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای:
    1. `g11-1-3-pluralizing-exact-hundred-thousand`
    2. `g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun`
    3. `g11-1-3-double-negative-with-seldom-rarely-hardly`
    4. `g11-1-3-how-much-before-measure-unit`
  - تعریف `G11_1_3_REMEDIATION` (`triggerAfterConsecutive: 2` — تمام فرمول‌ها ۱۰۰٪ خالص LTR):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری):**
      1. `۱. نگارش اعداد و خط‌تیره`: `21-99 -> hyphen | 300 -> singular | hundreds + of | Num + Adj + Plural N` — نشانه: بین عدد و اسم هرگز `the / these / my / from` یا خط‌تیره نمی‌آید — مثال: `two hundred thirty-five cities`
      2. `۲. ترتیب جمله و قیدهای منفی‌ساز`: `S + Aux + V + O + Manner + Place (small->big) + Time` — نشانه: `rarely / seldom / hardly / barely / scarcely / never` خودشان منفی‌اند (بدون `not`)؛ `sometimes` و قید زمان در ابتدا یا انتها می‌آیند — مثال: `I rarely go swimming.`
      3. `۳. پرسش با How many / How much / How often`: `How many + Plural/Unit | How much + Uncountable | How often + Frequency` — نشانه: به کلمهٔ بلافاصله بعد از جای‌خالی نگاه کنید (`cups` جمع است ← `How many`) — مثال: `How many cups of coffee...?`
    - **`comparisonRows` (۴ سطر مقایسه‌ای خالص LTR — دقیقاً کارت ۴خطی منبع در سند بالادستی + محور قید/پرسش):**
      1. خط‌تیره فقط بین دهگان و یکان (`۲۱–۹۹`): `twenty-five languages | forty-seven books` ↔ `NOT: seventy-six-students | NOT: forty seven books`
      2. عدد دقیق (`300` بدون `-s`) در برابر مفهوم کلی (`hundreds of`): `three hundred horses | eight thousand dollars` ↔ `hundreds of students | millions of atoms`
      3. الگوی `عدد + صفت + اسم` و ممنوعیت معرف/حرف اضافه: `four interesting books | one interesting novel` ↔ `NOT: four these students | NOT: thirty-nine from lions`
      4. قید منفی‌ساز بدون `not` و `How many + واحد شمارش`: `I rarely go swimming. | How many cups of coffee?` ↔ `NOT: I don't rarely go. | NOT: How much cups of coffee?`
    - **`reinforcementItemIds`:** `["g11-1-3-ref-1", "g11-1-3-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-1-3-items.ts` *(سقف ≤ ۱۸۵ خط؛ نهایی: `183` خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش عین‌به‌عین ۶ تست واقعی `QUESTIONS_LESSON_1` + حساسیت خط‌تیره + پرسش استدلال/اطمینان + جملهٔ ۷جزئی:**
    1. `g11-1-3-q1` (`easy` · `mcq` · `textbook` — `questions-lesson-1.ts` خط ۶۶ عیناً): `A: "How ________ butter do you need?"  B: "I only need a little."` ← `much` (`many`, `few`, `a lot`).
    2. `g11-1-3-q2` (`easy` · `mcq` · `textbook` — `questions-lesson-1.ts` خط ۵۷ عیناً): `A drop of water is made up of ________ of atoms.` ← `millions` (`million`, `a million`, `a millions`).
    3. `g11-1-3-q3` (`easy` · `mcq` · `textbook` — `questions-lesson-1.ts` خط ۵۸ عیناً): `There are more than two ________ languages in Africa and about thirteen ________ in Oceania.` ← `thousand / hundred` (`thousands / hundreds`, `thousand / hundreds`, `thousands / hundred`).
    4. `g11-1-3-q4` (`medium` · `mcq` · `textbook` — `questions-lesson-1.ts` خط ۶۸ عیناً): `I haven't been paid for two ________. Can I ask you to lend me ________ money?` ← `months / some` (`month / many`, `months / a few`, `month / few`).
    5. `g11-1-3-q5` (`medium` · `mcq` · `textbook` — `questions-lesson-1.ts` خط ۶۴ عیناً + **پرسش استدلال و اطمینان دقیق سند بالادستی**): `________ people attended the stadium to watch the competition.` ← `Twelve thousand eight hundred forty-two` (`Twelve thousand eight hundred forty two`, `Twelve-thousand-eight-hundred-forty-two`, `Twelve thousand eight-hundred forty-two`) + پرسش استدلال: «چرا در `two hundred thirty-five cities` (و همین عدد) کلمهٔ `hundred` جمع بسته نشد و خط‌تیره فقط بین دهگان و یکان قرار گرفت؟ میزان اطمینانت چقدر است؟».
    6. `g11-1-3-q6` (`medium` · `fill-blank` · `textbook` — برگرفته از نکته ۲ ص ۲۷ خط ۴۲۰، حساس به خط‌تیره + تفکیک لغزش املایی): `She bought ___ (47 books) for the school library.` ← `forty-seven books` (نگاشت `forty seven books`، `forty-seven-books`، `forty-seven the books` به `g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun`؛ `forty-seven book` به `g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun`؛ لغزش املایی واقعی مانند `fourty-seven books` ← `spelling-mistake`).
    7. `g11-1-3-q7` (`hard` · `mcq` · `textbook` — `questions-lesson-1.ts` خط ۷۰ عیناً): `کدام جمله از نظر نگارش درست است؟` ← `I take my children to school every day.` (`My children I take it school every day.`, `Take my children I to school every day.`, `I my children take to school every day.`).
    8. `g11-1-3-q8` (`hard` · `word-order` · `textbook` — جملهٔ رسمی ۷جزئی ص ۳۲ خط ۴۸۱ منبع با پذیرش جایگاه ابتدایی/انتهایی قید زمان): مرتب‌سازی `The children are playing football happily at the park right now.` با بانک واژه `["at the park", "The children", "happily", "are playing football", "right now."]` (پذیرش `The children are playing football happily at the park right now.` و `Right now The children are playing football happily at the park.` با/بدون نقطه؛ نگاشت اشتباه ترتیب به `g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-1-3-extra-items.ts` *(سقف ≤ ۱۱۰ خط؛ نهایی: `92` خط)*
  - ۲ تمرین تقویتی پس از بازآموزی:
    - `g11-1-3-ref-1` (`medium` · `mcq` · `textbook` — پوشش خط ۴۳۹ و ۵۱۸ منبع: تلهٔ `four these students` و `don't rarely`): `کدام جمله هم در کاربرد عدد و هم در قید تکرار منفی‌ساز کاملاً درست است؟` ← `I bought four interesting books and I rarely watch TV.` (`I bought four these books and I rarely watch TV.`, `I bought four interesting books and I don't rarely watch TV.`, `I bought four-interesting-books and I never don't watch TV.`).
    - `g11-1-3-ref-2` (`medium` · `fill-blank` · `textbook` — پوشش خط ۵۴۵ و ۵۲۸: `How many` + واحد شمارش جمع و `How often`): `___ (How many / How much) cups of coffee do you drink, and ___ (How often / How much) do you have Math?` ← `How many / How often` (پذیرش `How many, How often`؛ نگاشت `How much / How often` به `g11-1-3-how-much-before-measure-unit`).
  - ۲ تمرین انتقالی (پوشش عین‌به‌عین ۲ تست واقعی `QUESTIONS_COMPREHENSIVE` خطوط ۴۹ و ۵۰):
    - `g11-1-3-tr-1` (`medium` · `mcq` · `textbook` — `questions-comprehensive.ts` خط ۴۹ عیناً): `قید حالت (adverb of manner) در جملهٔ «My friend can speak French fluently.» کدام است؟` ← `fluently` (`My friend`, `French`, `can speak`).
    - `g11-1-3-tr-2` (`medium` · `mcq` · `textbook` — `questions-comprehensive.ts` خط ۵۰ عیناً): `قید زمان (adverb of time) در جملهٔ «Last week, I saw my English teacher in the street.» کدام است؟` ← `Last week` (`I saw`, `my English teacher`, `in the street`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-1-3.ts` *(سقف ≤ ۱۶۵ خط؛ نهایی: `110` خط)*
  - `bookId: "grade-11"`, `lessonId: "g11-1-3"`, `lessonNumber: 1`.
  - **پیش‌نیازها:** `g9-1-1` (ترتیب اجزای جمله)، `g9-4-2` (جایگاه قید تکرار)، `g11-1-1` و `g11-1-2` (اسامی قابل‌شمارش/غیرقابل‌شمارش و کمیت‌سنج‌ها).
  - **بررسی تشخیصی ۲سؤالی آغازین دقیق سند بالادستی:**
    1. کدام عبارت از نظر نگارش عدد درست است؟ (`three hundred horses` در برابر `three hundreds horses` و `hundreds horses`)
    2. در جملهٔ `How ___ (many / much) cups of coffee do you drink?` با وجود اینکه `coffee` غیرقابل‌شمارش است، چرا `How many` می‌آید؟
  - **۹ مثال عینی منبع (`origin: "textbook"` — همراه با ترجمهٔ روان اصلاح‌شده برای خط ۵۲۳: «بعضی اوقات ناهار را در محل کار می‌خورم.») + ۳ مثال تکمیلی (`origin: "supplementary"`).**
  - **`specialCases`:** `[G11_1_3_SPECIAL_CASE]`.
  - **راهنمای ایمن مسیر ابهام (`ambiguousFallbackFa`):** چک‌لیست ۳ محور سند بالادستی: (۱) عدد مشخص ← بدون `-s/of` و خط‌تیره فقط بین دهگان و یکان (`21–99`)؛ (۲) ترتیب جمله ← `S + Aux + V + O + Manner + Place (کوچک به بزرگ) + Time` و قیدهای منفی‌ساز بدون `not`؛ (۳) `How many` با اسم جمع/واحد شمارش جمع و `How much` با غیرقابل‌شمارش.
  - **پیکربندی تمرین بازیابی بعدی (`retrievalPrompt` — ۲بخشی سند بالادستی):**
    1. `g11-1-3-ret-order` (`g11-1-3-number-adj-word-order`): نوشتن یک جملهٔ کامل با `عدد + صفت + اسم جمع` و ترتیب `حالت + مکان + زمان`.
    2. `g11-1-3-ret-how-many` (`g11-1-3-how-many-measure`): ساختن یک سؤال با `How many + واحد شمارش جمع + of + اسم غیرقابل‌شمارش`.
  - **معیار پایان (`completionRule`):** `{ minCorrect: 6, minDistinctFormats: 3, requireSpecialCase: true }` (دقیقاً مطابق معیار سند بالادستی: حداقل ۶ پاسخ درست در هر ۳ محور/قالب + عبور از چرخهٔ مورد ویژه؛ معادل تسلط دائمی نیست).
- [x] **ویرایش + یک‌خطی‌سازی آرایه:** `src/lib/grammar-practice/topics/grade-11-topics.ts` *(سقف سخت ≤ ۱۵ خط؛ نهایی: `11` خط)*
  - افزودن `G11_1_3_TOPIC` به `GRADE_11_TOPICS` (بدون هیچ تغییری در `registry.ts` روی `40` خط).
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g11-1-3.test.ts` *(سقف ≤ ۱۸۵ خط؛ نهایی: `180` خط)* + ویرایش کمینهٔ ۱۳ فایل تست پیشین (`v1-r1.test.ts` تا `v1-l4-g3.test.ts` و `g11-1-1.test.ts` و `g11-1-2.test.ts` برای انتقال آزمون مبحث ثبت‌نشده از `grade-11:g11-1-3` به `grade-11:g11-2-1`).
  - آزمون رجیستری کامل `۱۴` مبحث (`۱۱` پایه دهم + `۳` درس ۱ پایه یازدهم) و ایزوله‌بودن `grade-11:g11-2-1`، تطابق عین‌به‌عین **۸ تست واقعی منبع** (`۶` مورد در `QUESTIONS_LESSON_1` + `۲` مورد در `QUESTIONS_COMPREHENSIVE`)، تفکیک ۹ مثال منبع و ۳ تکمیلی (و اصلاح ترجمهٔ خط ۵۲۳ بدون تغییر منبع)، شلیک دقیق هر ۴ کد خطا، حساسیت دقیق به خط‌تیره (`forty seven books` / `seventy-six-students` / `two hundred thirty five cities` ← خطای ساختاری و `fourty-seven books` / `two hundrd thirty-five cities` ← `spelling-mistake`)، اجرای سرتاسری جلسه با بازآموزی ۳شاخه‌ای/۴سطری خالص LTR، چرخهٔ ۶مرحله‌ای مورد ویژه، بازیابی ۲بخشی و کنترل خودکار سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] تمام فایل‌های تست واحد (`۳۱` فایل تست — `۱۵۶ / ۱۵۶` تست) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشته باشد (`registry.ts = 40 ≤ 50`، `grade-11-topics.ts = 11 ≤ 15`، `retrieval-dispatch.ts = 43 ≤ 45`، `retrieval-grade-11.ts = 26 ≤ 35`، `module-types.ts = 106 ≤ 110`) و `src/data/grade-11/*` دست‌نخورده بماند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۲ (`2026-12-09`):**
> - **تست‌های واحد (`bun test src/lib/grammar-practice/__tests__ src/lib/grammar-studio-upgrade.test.ts`):** `156 pass / 0 fail` در `31` فایل تست (شامل `5` تست جدید در `g11-1-3.test.ts` با پوشش ثبت `14` مبحث و ایزولاسیون `grade-11:g11-2-1`، تطابق عین‌به‌عین `8` تست واقعی منبع — `6` تست `QUESTIONS_LESSON_1` + `2` تست `QUESTIONS_COMPREHENSIVE` — تفکیک `9` مثال منبع + `3` مثال تکمیلی و ترمیم ترجمهٔ خط ۵۲۳ بدون تغییر منبع، شلیک دقیق هر `4` کد خطا، حساسیت کامل به خط‌تیره در برابر `spelling-mistake`، اجرای سرتاسری جلسه شامل بازآموزی خالص LTR، چرخهٔ ۶مرحله‌ای مورد ویژه با خطای تشخیصی و بازگشت گام ۵→۴→۶، و بازیابی ۲بخشی).
> - **ممیزی سقف خطوط (شمارش دقیق خطوط خام با `split("\n").length`):**
>   - `src/lib/grammar-practice/topics/g11-1-3-special-case.ts`: `114 ≤ 155` خط ✅
>   - `src/lib/grammar-practice/topics/g11-1-3-rules.ts`: `118 ≤ 165` خط ✅ (۱۰۰٪ خالص LTR بدون هیچ کاراکتر فارسی درون فرمول‌ها)
>   - `src/lib/grammar-practice/topics/g11-1-3-items.ts`: `183 ≤ 185` خط ✅
>   - `src/lib/grammar-practice/topics/g11-1-3-extra-items.ts`: `92 ≤ 110` خط ✅
>   - `src/lib/grammar-practice/topics/g11-1-3.ts`: `110 ≤ 165` خط ✅
>   - `src/lib/grammar-practice/topics/grade-11-topics.ts`: `11 ≤ 15` خط ✅ (یک‌خطی‌سازی آرایه؛ `registry.ts` دست‌نخورده روی `40 ≤ 50` خط)
>   - `src/lib/grammar-practice/__tests__/g11-1-3.test.ts`: `180 ≤ 185` خط ✅
>   - ۱۳ فایل تست پیشین (`v1-r1.test.ts` تا `v1-l4-g3.test.ts` + `g11-1-1.test.ts` + `g11-1-2.test.ts`): ویرایش کمینه برای انتقال ایزولاسیون به `grade-11:g11-2-1` بدون تغییر در تعداد خطوط.
> - **تفکیک لایه‌ها و دست‌نخوردگی منابع:** ۱۰۰٪ TypeScript خالص و آفلاین بدون هیچ ایمپورت React/DOM، بدون هیچ تغییر در `src/data/grade-11/*`، `src/components/book/grammar/*` یا `normalizer.ts`.
> - **بیلد و لینت:** `compile_applet` (بیلد موفق) و `lint_applet` (`eslint .` با `0` خطا و `0` هشدار) هر دو با موفقیت عبور کردند ✅.

---

### قدم ۳: گسترش گارد استقلال استور پایه یازدهم و دروازهٔ سقف خطوط (`Integration Guard`)

**هدف:** بدون هیچ تغییری در `src/components/book/grammar/*` و بدون دست‌زدن به `src/lib/grammar-studio-upgrade.test.ts` (ثابت روی `185` خط)، تضمین استقلال ذخیره‌سازی هر ۳ مبحث درس ۱ پایه یازدهم (`g11-1-1`، `g11-1-2`، `g11-1-3`) در `vision_grammar_studio_v2` از یکدیگر، از کتاب `vision-one` و از `completedByBook["grade-11"]` و افزودن تمام فایل‌های جدید `g11-1-3` و `retrieval-numbers-word-order.ts` به دروازهٔ خودکار سقف خطوط و خلوص Pure TS.

**فایل‌های ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش:** `src/lib/grammar-practice/__tests__/grade-11-studio-guard.test.ts` *(سقف ≤ ۱۶۵ خط؛ نهایی: `122` خط)*
  - به‌روزرسانی `completedByBook["grade-11"]` تست به `["g11-2-1"]` و افزودن تست استقلال `practiceProgressByBook["grade-11"]["g11-1-3"]` کنار `g11-1-1` و `g11-1-2` و `vision-one:l4-g3`.
  - افزودن `retrieval-numbers-word-order.ts` (`≤ ۱۶۰`) و هر ۵ فایل `g11-1-3*.ts` (`g11-1-3-special-case.ts`، `g11-1-3-rules.ts`، `g11-1-3-items.ts`، `g11-1-3-extra-items.ts`، `g11-1-3.ts`) به دروازهٔ خودکار سقف خطوط (`≤ ۱۹۰`) و نبود ایمپورت React/DOM، همراه با حفظ قفل `grammar-studio-upgrade.test.ts === 185`.

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد (`156 / 156`)، `compile_applet` و `lint_applet` با `0` خطا و `0` هشدار عبور کنند.
- [x] هیچ کامپوننت UI تغییر نکرده و `grammar-studio-upgrade.test.ts` دقیقاً روی `185` خط ثابت مانده باشد.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۳ (`2026-12-09`):**
> - **گارد استقلال استور (`src/lib/grammar-practice/__tests__/grade-11-studio-guard.test.ts` — `122 ≤ 165` خط):** تأیید کامل استقلال ذخیره‌سازی هر ۳ مبحث درس ۱ پایه یازدهم (`g11-1-1`، `g11-1-2`، `g11-1-3`) از یکدیگر، از `vision-one:l4-g3` و از `completedByBook["grade-11"]` (`["g11-2-1"]`) در `vision_grammar_studio_v2` (شامل افزودن، تغییر وضعیت «مطالعه شد» و حذف جداگانه).
> - **دروازهٔ خودکار سقف خطوط و خلوص Pure TS:** پوشش کامل ۲۷ فایل دامنه/رجیستری پایه یازدهم شامل `retrieval-numbers-word-order.ts` (`117 ≤ 160`) و هر ۵ فایل `g11-1-3*.ts` (`114`, `118`, `183`, `92`, `110`) با نبود ایمپورت React/DOM و قفل دقیق `src/lib/grammar-studio-upgrade.test.ts === 185` خط (دست‌نخورده).
> - **نتیجهٔ کل پروژه:** `156 pass / 0 fail` در `31` فایل تست، `compile_applet` موفق و `lint_applet` (`eslint .`) با `0` خطا و `0` هشدار، بدون هیچ تغییری در `src/components/book/grammar/*` یا `src/data/grade-11/*` ✅.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری سومین مبحث پایه یازدهم (`grade-11:g11-1-3` — **تکمیل ۱۰۰٪ درس ۱ پایه یازدهم `۳ / ۳`**) در مرورگر واقعی Chromium (دسکتاپ `1280×800` تم روشن و تیره + موبایل `390×844`) در هر دو نمای «گرامر» (`/?book=grade-11&view=grammar`) و تب «گرامر» درس ۱ (`Understanding People`) در بخش «فهرست» (راست‌چینی کامل RTL با حضور هم‌زمان هر ۳ کارت تکمیل‌شدهٔ درس ۱)، تأیید حساسیت خط‌تیره و تفکیک املا، کارت بازآموزی خالص LTR، چرخهٔ ۶مرحله‌ای مورد ویژه، بازیابی ۲بخشی، ماندگاری پس از ریلود، ایزوله‌بودن `grade-11:g11-2-1` (آغاز درس ۲)، تأیید بیلد/لینت و تیک زدن ردیف `g11-1-3` در سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام ۳۱ فایل تست واحد (`156 pass / 0 fail`).
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های ایجاد/ویرایش‌شده و دست‌نخوردگی `src/data/grade-11/*` و `src/components/book/grammar/*`.
  - [x] اجرای هم‌زمان `compile_applet` و `lint_applet` با `0` خطا و `0` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-11&view=grammar` ← باز کردن `#grammar-g11-1-3` و تأیید هم‌زیستی مستقل با `#grammar-g11-1-1` و `#grammar-g11-1-2` و ایزوله‌بودن `#grammar-g11-2-1` (درس ۲، بدون پنل تمرین).
  - [x] بررسی تب «گرامر» درس ۱ (`Understanding People`) از بخش «فهرست» و تأیید راست‌چینی کامل RTL، نمایش هر ۳ کارت درس ۱ (`g11-1-1`، `g11-1-2`، `g11-1-3`) با نشان `تمرین گذرانده شد` و سرریز افقی `0px`.
  - [x] عبور کامل از جریان `#grammar-g11-1-3`:
    - بررسی تشخیصی ۲سؤالی آغازین (`three hundred horses` و `How many + cups`) ← ورود به تمرین‌ها.
    - حل `q1..q5` (شامل ثبت استدلال و اطمینان روی `q5` — `Twelve thousand eight hundred forty-two`).
    - آزمون جای‌خالی حساس به خط‌تیره `q6`: ابتدا `fourty-seven books` ← `نکتهٔ املایی (نه خطای گرامری)`، سپس ۲ خطای ساختاری خط‌تیره (`forty seven books` و `forty-seven-books`) ← فعال‌سازی **کارت بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR** ← حل `ref-1` و `ref-2`.
    - حل `q7` (`I take my children to school every day.`) و `q8` (مرتب‌سازی جملهٔ ۷جزئی `The children are playing football happily at the park right now.`).
    - عبور کامل از **چرخهٔ ۶مرحله‌ای مورد ویژه** (`two hundred / many` با خطای عمدی ← گام ۵ ← اصلاح ← تثبیت `two hundred thirty-five cities` و `Thousands`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` همراه با یادآوری `این مرحله به معنای تسلط دائمی نیست`.
    - تست بازیابی ۲بخشی (`I bought four interesting books happily at the bookstore last week.` · `How many cups of coffee do you drink for breakfast?`) و مشاهدهٔ تمام ۶ چک ساختاری سبز آفلاین (`6/6`).
    - ریلود کامل صفحه در تم تیره و تأیید ماندگاری `practiceProgressByBook["grade-11"]["g11-1-3"].passed === true` در `vision_grammar_studio_v2`، حفظ `g11-1-1`، `g11-1-2` و `vision-one:l4-g3`، خالی ماندن `completedByBook["grade-11"]` و نمایش `تمرین گذرانده شد` در هدر `#grammar-g11-1-3`.
  - [x] بررسی بصری اسکرین‌شات‌های دسکتاپ (روشن و تیره، نمای گرامر + تب گرامر فهرست) و موبایل `390×844`: خوانایی کامل RTL/LTR خالص، سرریز افقی `0px` و `0` خطای JS/React در کنسول.
- [x] **به‌روزرسانی وضعیت پوشش (پایه یازدهم `۳ / ۹` — تکمیل ۱۰۰٪ درس ۱):**
  - [x] ردیف `g11-1-3` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) تیک زده شد و وضعیت آن به `تمرین و بازخورد اضافه شد` تغییر یافت.
  - [x] گزارش کامل ممیزی زیر هر ۴ قدم همین نقشهٔ راه ثبت شد.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۴ — پایان مبحث `[g11-1-3]` و تکمیل ۱۰۰٪ درس ۱ پایه یازدهم (`2026-12-09`):**
> - **ممیزی زندهٔ مرورگر Chromium (Playwright واقعی روی `http://127.0.0.1:3000`):**
>   - **نمای گرامر دسکتاپ روشن (`1280×800`):** تأیید هم‌زیستی مستقل `#grammar-g11-1-1`، `#grammar-g11-1-2` و `#grammar-g11-1-3` و ایزولاسیون کامل `#grammar-g11-2-1` (درس ۲ فاقد پنل تمرین)؛ عبور کامل از تشخیصی ۲سؤالی، `q1..q5` (به‌همراه ثبت استدلال/اطمینان روی `q5`)، تفکیک املایی `fourty-seven books` از ۲ خطای خط‌تیرهٔ `forty seven books` / `forty-seven-books` ← فعال‌سازی کارت بازآموزی ۳شاخه‌ای و ۴سطری خالص LTR، حل `ref-1`/`ref-2`/`q6`/`q7`/`q8` (مرتب‌سازی ۷جزئی)، عبور کامل از چرخهٔ ۶مرحله‌ای مورد ویژه با خطای عمدی گام ۴→۵→۴→۶ (`two hundred thirty-five cities` و `Thousands`)، نمایش بنر تکمیل + یادآوری غیرتسلط دائمی و قبولی `6/6` چک ساختاری آفلاین در بازیابی ۲بخشی؛ سرریز افقی `0px`.
>   - **ریلود کامل در تم تیره (`1280×800`):** ماندگاری `practiceProgressByBook["grade-11"]["g11-1-3"].passed === true` در `vision_grammar_studio_v2`، حفظ کامل `g11-1-1`، `g11-1-2` و `vision-one:l4-g3`، خالی ماندن `completedByBook["grade-11"]` (`۰ از ۹ مطالعه شده`) و نمایش نشان `تمرین گذرانده شد` در هدر هر ۳ کارت درس ۱ با کنتراست خوانا و سرریز افقی `0px`.
>   - **تب «گرامر» درس ۱ (`Understanding People`) در بخش «فهرست»:** راست‌چینی کامل `dir="rtl"`، نمایش هم‌زمان هر ۳ کارت تکمیل‌شدهٔ درس ۱ (`g11-1-1`، `g11-1-2`، `g11-1-3`) با نشان `تمرین گذرانده شد` و سرریز افقی `0px`.
>   - **نمای موبایل (`390×844`):** باز شدن تمیز `#grammar-g11-1-3` و ایزولاسیون درس ۲/۳ با سرریز افقی `0px` و `0` خطای JS/React در کنسول و `0` خطای صفحه (`pageerror`).
> - **بازبینی بصری ۵ اسکرین‌شات واقعی:** کارت بازآموزی خالص LTR، بنر تکمیل + بازیابی ۲بخشی (روشن)، نمای گرامر پس از ریلود (تیره)، تب گرامر درس ۱ در فهرست، و موبایل `390×844` همگی بدون هم‌پوشانی، شکستگی یا سرریز تأیید شدند ✅.
> - **تست‌ها، بیلد و لینت نهایی:** `156 pass / 0 fail` در `31` فایل تست، `compile_applet` موفق و `lint_applet` (`eslint .`) با `0` خطا و `0` هشدار؛ `src/data/grade-11/*`، `src/components/book/grammar/*` و `src/lib/grammar-studio-upgrade.test.ts` (`185` خط) کاملاً دست‌نخورده و ردیف `g11-1-3` در سند جامع تیک زده شد ✅.
