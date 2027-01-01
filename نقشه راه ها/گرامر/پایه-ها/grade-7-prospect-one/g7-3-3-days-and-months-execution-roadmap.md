# نقشهٔ راه اجرایی مبحث `[g7-3-3]` — روزهای هفته و ماه‌ها (`Days & Months`)

> **پایه / کتاب / درس:** پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۳ (صفحات ۶۰ تا ۶۴ جزوه — **دوازدهمین مبحث پایه هفتم `۱۲ / ۲۱`** و **سومین و آخرین مبحث درس ۳**)  
> **شناسهٔ مبحث:** `g7-3-3` (کلید سراسری رجیستری: `grade-7:g7-3-3` — **چهل‌ویکمین مبحث ثبت‌شده در کل سیستم**)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۴ (`2026-12-14`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۱، ردیف `g7-3-3`، خط ۸۰)*  
> - [`../grade-7__g7-0-1_to_g7-8-1.md`](../grade-7__g7-0-1_to_g7-8-1.md) *(خطوط ۷۱۶ تا ۷۷۸)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** زیرساخت کامل پایه هفتم و زیربرل‌های پایدار بخش دوم (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts`، `topics/grade-7-topics-part2.ts`، `grade-7-studio-guard.test.ts`) + تکمیل کامل ۱۱ مبحث پیشین پایه هفتم (`g7-0-1..g7-3-2` به‌ویژه پیش‌نیازهای `g7-0-1` و `g7-3-1`) و موتور تمرین و UI یکپارچهٔ ۴۰ مبحث پیشین  
> **وضعیت اجرا:** تکمیل‌شده و ممیزی‌شده (`۴ / ۴` قدم تکمیل‌شده — ۱۴۰۵/۰۹/۲۴ / `2026-12-15`؛ ۴۲ مبحث ثبت‌شده در کل سیستم و ۱۳ / ۲۱ مبحث پایه هفتم با پوشش ۱۰۰٪ درس‌های ۰ تا ۳)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی یا بک‌اند اضافه نمی‌شود؛ ارزیابی چندگزینه‌ای، جای‌خالی حروف اضافه/اسم/بزرگ‌نویسی (با `caseSensitive: true` در تمرین‌های بزرگ‌نویسی روز و ماه و **اولویت خطای دستوری بر خطای املایی** روی اسم مفرد پس از عدد بزرگ‌تر از یک مانند `book/student` به‌جای `books/students`)، مرتب‌سازی پرسش زمان با `When`، تشخیص ۳ کد خطا و بررسی ساختاری بازیابی ۲بخشی (روز کلاس انگلیسی با `on` و ماه تولد با `in`) به‌صورت خالص در TypeScript انجام می‌شوند.
2. **دست‌نخوردگی کامل منابع کتاب، تمرکز گرامری (بدون درگیری با جزئیات فرهنگی ریشهٔ رومی) و پوشش تست‌های منبع درس ۳:**
   - فایل‌های `src/data/grade-7/grammar.ts` (خطوط ۴۲۱ تا ۴۸۰)، `src/data/grade-7/questions-lesson-3.ts`، `src/data/grade-7/book-meta.ts` و `src/data/grade-7/quiz-seed.ts` به هیچ وجه تغییر داده نمی‌شوند.
   - **تمرکز آموزشی مطابق سند بالادستی (خط ۷۷۷):** بخش‌های فرهنگی جزوه (ریشهٔ رومی روزها، آغاز هفتهٔ دوشنبه/یکشنبه، `weekdays / weekends` و مخفف‌های `Tues. / Thur. / Thurs.`) در کارت درسنامهٔ کتاب دست‌نخورده و خواندنی باقی می‌مانند؛ اما هستهٔ تمرین‌های گرامری دقیقاً بر ۴ محور اصلی متمرکز است: **`on` برای روز / `in` برای ماه**، **بزرگ‌نویسی روزها و ماه‌ها**، **پرسش زمان با `When`**، و **مفرد پس از `one` در برابر جمع پس از سایر اعداد (`≥ 2`)**.
   - **پوشش تست‌های مرتبط با `g7-3-3` در درس ۳ (`src/data/grade-7/questions-lesson-3.ts`):**
     - خط ۲۲ و ۴۷۵–۴۷۶ جزوه: `When is your birthday? — It's in Bahman.` / `It is in Bahman.`
     - خط ۳۰: `My birthday is ________ Azar.` (`in`)
     - خط ۳۱: `We go to school ________ Saturday.` (`on`)
     - خط ۴۱: `Two ________ are in the classroom.` (`students`)
3. **بهره‌برداری صفر‌تغییر از UI، فایل‌های هسته و حتی سه فایل اصلی قفل‌شدهٔ پایه هفتم:**
   - هیچ تغییری در `src/components/book/grammar/*`، `types.ts`، `normalizer.ts`، `evaluator.ts`، `retrieval-target-types.ts`، `retrieval-dispatch.ts`، `registry.ts` و سه فایل اصلی قفل‌شدهٔ پایه هفتم (`retrieval-target-types-grade-7.ts`، `retrieval-grade-7.ts`، `topics/grade-7-topics.ts`) اعمال نمی‌شود.
   - تمام ثبت‌های `g7-3-3` صرفاً در سه زیربرل `part2` (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts` و `topics/grade-7-topics-part2.ts`) انجام می‌شوند.
   - **قانون خلوص LTR، کادر استدلال/اطمینان و پاکیزگی RTL:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn`، `rightFormulaEn`، `generalEn` و `specialEn` صرفاً شامل عبارت‌های خالص انگلیسی/ASCII خواهند بود؛ برای نمایش کادر «بررسی اختیاری استدلال و اطمینان» دقیقاً از `reasoningQuestionFa` و `reasoningChoicesFa` (مطابق قرارداد `feedback-and-reasoning.tsx`) استفاده می‌شود؛ هیچ بک‌تیک خام `` ` `` در متن‌های فارسی قرار نمی‌گیرد و هیچ جای‌خالی پیشرو (`___`) درون گیومهٔ فارسیِ RTL قرار داده نمی‌شود.
4. **پوشش کامل ۳ کد خطای اختصاصی سند بالادستی (با اولویت خطای دستوری بر خطای املایی) + مسیر پاسخ مبهم ایمن:**
   - `g7-3-3-in-on-swap`: جابه‌جایی `in` و `on` برای روز و ماه (`in Monday`، `in Saturday`، `in Friday`، `on Bahman`، `on Azar`، `on Mehr`، `on April`) یا به‌کار بردن `at / of` به‌جای `on / in`.
   - `g7-3-3-lowercase-day-month`: کوچک نوشتن حرف اول نام روز یا ماه (`monday`، `friday`، `saturday`، `june`، `april`، `mehr`، `aban`، `bahman`) حتی در میانهٔ جمله.
   - `g7-3-3-singular-after-plural-number`: آوردن اسم مفرد بعد از اعداد بزرگ‌تر از یک به تقلید از فارسی (`two boy`، `ten girl`، `three book`، `two student`، `twelve girl`) یا جمع بستن نادرست بعد از `one` (`one books`، `one teachers`). با ثبت صریح `book`، `student` و `girl` در `itemErrorRules` تمرین‌های `fill-blank`، موتور `evaluator.ts` پیش از بررسی فاصلهٔ املایی Levenshtein آن را به‌عنوان `grammar-error` تشخیص می‌دهد نه `spelling-mistake`.
   - هر ورودی متنی غیرقابل‌تطبیق، بدون برچسب‌گذاری غلط به مسیر امن `ambiguousFallbackFa` (بررسی نوع واژهٔ زمانی — روز یا ماه — و عدد قبل از اسم) هدایت می‌شود.
5. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام) و انتقال گارد ایزولاسیون به درس ۴ (`g7-4-1`):**
   - هیچ فایل جدید یا ویرایش‌شده‌ای نباید از `۱۹۰` خط خام عبور کند.
   - با ثبت رسمی `grade-7:g7-3-3` (پایان ۱۰۰٪ مباحث درس ۳ پایه هفتم)، کلید بررسی ایزولاسیون مبحث ثبت‌نشدهٔ بعدی در `g7-0-1.test.ts`..`g7-3-2.test.ts` و `grade-7-studio-guard.test.ts` از `g7-3-3` به **`g7-4-1`** (`a / an و قواعد جمع بستن`) منتقل می‌شود.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types-grade-7-part2.ts          (قدم ۱ — ویرایش کمینه: افزودن ۲ حالت هدف بازیابی g7-3-3-*؛ ≤ 30 خط)
    ├── days-and-months.ts                               (قدم ۱ — ایجاد: ثابت‌های صفحات ۶۰–۶۴، تشخیص ۳ کد خطای g7-3-3 و تحلیلگر بازیابی ۲بخشی روز کلاس/ماه تولد؛ ≤ 145 خط)
    ├── retrieval-days-and-months.ts                     (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی g7-3-3 [on + Day با حرف بزرگ و in + Month با حرف بزرگ]؛ ≤ 155 خط)
    ├── retrieval-grade-7-part2.ts                       (قدم ۱ — ویرایش کمینه: ثبت ["g7-3-3-", checkDaysAndMonthsRetrievalSentence]؛ ≤ 35 خط)
    ├── topics/
    │   ├── grade-7-topics-part2.ts                      (قدم ۲ — ویرایش کمینه: ثبت G7_3_3_TOPIC [۱۲ / ۲۱]؛ ≤ 30 خط)
    │   ├── g7-3-3-special-case.ts                       (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع خط ۴۶۹ — مفرد پس از one در برابر جمع پس از سایر اعداد؛ ≤ 125 خط)
    │   ├── g7-3-3-rules.ts                              (قدم ۲ — ایجاد: ۳ کد خطای g7-3-3 با نردبان ۳پله‌ای و بستهٔ بازآموزی on + Day ↔ in + Month با خلوص LTR؛ ≤ 145 خط)
    │   ├── g7-3-3-items.ts                              (قدم ۲ — ایجاد: ۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب [mcq, fill-blank, word-order] با پوشش تست‌های منبع L3، caseSensitive و استدلال/اطمینان؛ ≤ 175 خط)
    │   ├── g7-3-3-extra-items.ts                        (قدم ۲ — ایجاد: ۲ تمرین تقویتی کوتاه پس از بازآموزی on/in + ۲ تمرین انتقالی [بزرگ‌نویسی ماه و جملهٔ ترکیبی]؛ ≤ 105 خط)
    │   └── g7-3-3.ts                                    (قدم ۲ — ایجاد: متادیتا، پیش‌نیازهای g7-0-1 و g7-3-1، تشخیصی ۲سؤالی، مثال‌های منبع + تکمیلی، مسیر ابهام و بازیابی ۲بخشی؛ ≤ 125 خط)
    └── __tests__/
        ├── days-and-months-retrieval.test.ts            (قدم ۱ — ایجاد: تست مثال‌های ص ۶۰–۶۴، هر ۳ تشخیص‌گر خطا، بزرگ‌نویسی ماه‌های میلادی و شمسی، بازیابی ۲بخشی از طریق دیسپچر grade-7 و سقف خطوط؛ ≤ 165 خط)
        ├── g7-0-1.test.ts .. g7-3-2.test.ts             (قدم ۲ — ویرایش ۱خطی: انتقال کلید ایزولاسیون از g7-3-3 به g7-4-1؛ هرکدام ≤ 185 خط)
        ├── g7-3-3.test.ts                               (قدم ۲ — ایجاد: تست رجیستری ۴۱ مبحث، انطباق ص ۶۰–۶۴ و تست‌های L3، اولویت دستوری بر املایی روی book/student، بررسی caseSensitive روی Monday/June، بازآموزی، چرخهٔ ۶مرحله‌ای، نشست کامل و سقف خطوط؛ ≤ 185 خط)
        └── grade-7-studio-guard.test.ts                 (قدم ۳ — ویرایش کمینه: ثبت g7-0-1..g7-3-3، انتقال ایزولاسیون به g7-4-1 و افزودن سقف خطوط کل فایل‌های g7-3-3؛ ≤ 175 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | تحلیلگر خالص روزها و ماه‌ها (`days-and-months.ts`)، بررسی‌کنندهٔ بازیابی ۲بخشی `g7-3-3` و ثبت در زیربرل‌های `part2` | Domain / Pure Logic | `days-and-months.ts`, `retrieval-days-and-months.ts`, ویرایش کمینهٔ `*-part2.ts` + تست واحد | تکمیل `g7-3-2` و زیربرل‌های `part2` | تکمیل‌شده ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `grade-7:g7-3-3` (پوشش تست‌های منبع L3 + `caseSensitive` بزرگ‌نویسی + اولویت دستوری بر املایی) و ثبت در `grade-7-topics-part2.ts` | Content / Data | `g7-3-3-special-case.ts`, `rules`, `items`, `extra-items`, `g7-3-3.ts`, ویرایش `grade-7-topics-part2.ts` + تست واحد | قدم ۱ | تکمیل‌شده ✅ |
| **قدم ۳** | به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`grade-7-studio-guard.test.ts`) بدون تغییر UI | Integration / Guard | `grade-7-studio-guard.test.ts` (استقلال `g7-0-1..g7-3-3`، ایزولاسیون `g7-4-1` و کنترل خطوط فایل‌های `g7-3-3`) + راستی‌آزمایی تمام تست‌ها | قدم ۱ و ۲ | تکمیل‌شده ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره، موبایل و ایزولاسیون `g7-4-1`) و تیک سند جامع | QA / Verification | ممیزی زندهٔ کرومیوم روی `/?book=grade-7&view=grammar` (`g7-3-3` و `g7-4-1`)، `0px` سرریز، `eslint`، و تیک ردیف `g7-3-3` در سند جامع | قدم ۳ | تکمیل‌شده ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** تحلیلگر `Days & Months`، بازیابی ۲بخشی `g7-3-3` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `grade-7:g7-3-3` و ثبت در `grade-7-topics-part2` (`Content & Registry`)
- [x] **قدم ۳:** به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: تحلیلگر `Days & Months`، بازیابی ۲بخشی `g7-3-3` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)

**هدف:** ساخت ماژول تحلیلگر خالص روزهای هفته، ماه‌های میلادی/شمسی و قواعد خط ۴۶۹ (`days-and-months.ts`) با تشخیص دقیق هر ۳ کد خطای اختصاصی (`in-on-swap`، `lowercase-day-month` و `singular-after-plural-number`)، پیاده‌سازی بررسی‌کنندهٔ آفلاین تمرین بازیابی ۲بخشی پاسخ دربارهٔ روز کلاس انگلیسی و ماه تولد (`retrieval-days-and-months.ts`) و اتصال کمینه در زیربرل‌های `part2` بدون هیچ دست‌کاری در سه فایل قفل‌شدهٔ پایه هفتم و بدون وابستگی به React/DOM.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts` *(۲۲ خط ≤ ۳۰)*
- [x] **ایجاد:** `src/lib/grammar-practice/days-and-months.ts` *(۱۱۶ خط ≤ ۱۴۵)*
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-days-and-months.ts` *(۱۰۵ خط ≤ ۱۵۵)*
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-7-part2.ts` *(۲۶ خط ≤ ۳۵)*
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/days-and-months-retrieval.test.ts` *(۱۴۱ خط ≤ ۱۶۵)*

**معیار پذیرش قدم ۱:**
- [x] ۴ تست جدید `days-and-months-retrieval.test.ts` به همراه کل مجموعه تست‌های واحد (۴۱۰ / ۴۱۰) ۱۰۰٪ سبز شدند.
- [x] تمام ۵ فایل قدم ۱ زیر سقف تعیین‌شده و زیر ۱۹۰ خط خام، بدون ایمپورت React/DOM، با دست‌نخوردگی کامل ۳ فایل قفل‌شدهٔ پایه هفتم و `۰` خطای `eslint`.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۱ (`2026-12-15`):**
> - **تعداد خطوط خام (`split("\n").length`):** `retrieval-target-types-grade-7-part2.ts` (`۲۲/۳۰`)، `days-and-months.ts` (`۱۱۶/۱۴۵`)، `retrieval-days-and-months.ts` (`۱۰۵/۱۵۵`)، `retrieval-grade-7-part2.ts` (`۲۶/۳۵`)، `days-and-months-retrieval.test.ts` (`۱۴۱/۱۶۵`).
> - **پوشش منطقی:** تطابق عینی `TEXTBOOK_WHEN_EXAMPLES` با خطوط ۴۷۵–۴۷۶ `src/data/grade-7/grammar.ts`، تشخیص دقیق هر ۳ کد خطا (از جمله گارد عدم مثبت کاذب روی فعل کمکی `may`)، ارزیابی ۲محورهٔ بازیابی (`We have English class on Monday.` و `My birthday is in April.` / `It's in Bahman.`) از طریق دیسپچر `grade-7` با `۶/۶` چک ساختاری و `۰` بک‌تیک خام.
> - **کیفیت کد:** `eslint` با `۰` خطا و `۰` هشدار؛ `۰` تغییر در فایل‌های قفل‌شده و هستهٔ موتور.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `grade-7:g7-3-3` و ثبت در `grade-7-topics-part2` (`Content & Registry`)

**هدف:** تدوین کامل بستهٔ تمرینی مبحث `grade-7:g7-3-3` مطابق تمام بندهای سند بالادستی، صفحات ۶۰ تا ۶۴ جزوه و تست‌های مرتبط در درس ۳ (`questions-lesson-3.ts` خطوط ۲۲، ۳۰، ۳۱ و ۴۱) — شامل تشخیصی ۲سؤالی، مثال‌های عینی منبع + ۳ مثال تکمیلی، هر ۳ کد خطای اختصاصی با نردبان ۳پله‌ای و اولویت خطای دستوری بر املایی، بررسی `caseSensitive: true` برای بزرگ‌نویسی نام روز/ماه، چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع خط ۴۶۹ (مفرد پس از `one` در برابر جمع پس از سایر اعداد)، کارت بازآموزی `on + Day ↔ in + Month` (با خلوص کامل LTR)، ۸ تمرین مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با کادر استدلال/اطمینان (`reasoningQuestionFa` + `reasoningChoicesFa`)، تمرین‌های تقویتی/انتقالی و بازیابی ۲بخشی — و ثبت در `grade-7-topics-part2.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-3-3-special-case.ts` *(سقف ≤ ۱۲۵ خط)*
  - صادرات `G7_3_3_SPECIAL_CASE` — چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع خط ۴۶۹ دقیقاً مطابق خطوط ۷۵۵–۷۶۲ سند بالادستی (**تفاوت عدد `one` با سایر اعداد در مفرد/جمع بودن اسم — تفاوت فارسی و انگلیسی**):
    - گام ۱ (قاعدهٔ فارسی / ذهنیت دانش‌آموز): در فارسی پس از هر عددی اسم مفرد می‌آید («یک دانش‌آموز»، «ده دختر»، «سه کتاب»).
    - گام ۲ (شرط قاعدهٔ انگلیسی): در انگلیسی فقط بعد از `one` اسم مفرد است (`one book, one student`) و بعد از همهٔ اعداد دیگر (`2` به بالا: `two, three, ten, twelve...`) اسم باید جمع (`-s`) باشد (`two boys, ten girls`).
    - گام ۳ (مثال‌های مقایسه‌ای — خالص LTR):
      - `one student / one book` ↔ `ten students / two boys`
      - `three books (NOT three book)` ↔ `twelve girls (NOT twelve girl)`
    - گام ۴ (تشخیص — `fill-blank` دقیقاً مطابق خط ۷۶۰ سند بالادستی با اولویت دستوری بر املایی): `I have three ___. (book)` ← `["books"]` (`book`، `a book`، `bookes` ← `g7-3-3-singular-after-plural-number`).
    - گام ۵ (راهنمای متمرکز): اشاره به عدد `three` (بیش از یک) ← افزودن `-s` جمع به پایان اسم (`books`).
    - گام ۶ (۲ تمرین تثبیت در بافت تازه):
      - `g7-3-3-sc1-c1` (`mcq` — دقیقاً مطابق خط ۷۶۲ سند بالادستی): `There is one ___ (teacher) and twelve ___ (girl) in the class.` ← `teacher / girls` (`teacher / girl`، `teachers / girls`، `teachers / girl` ← `g7-3-3-singular-after-plural-number`).
      - `g7-3-3-sc1-c2` (`fill-blank` — خط ۴۱ منبع درس ۳ با اولویت دستوری بر املایی): `Two ___ are in the classroom. (student)` ← `["students"]` (`student`، `studentes`، `a student` ← `g7-3-3-singular-after-plural-number`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-3-3-rules.ts` *(سقف ≤ ۱۴۵ خط)*
  - هر ۳ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای (بدون بک‌تیک خام در متن‌های فارسی):
    1. `g7-3-3-in-on-swap`
    2. `g7-3-3-lowercase-day-month`
    3. `g7-3-3-singular-after-plural-number`
  - تعریف `G7_3_3_REMEDIATION` (`triggerAfterConsecutive: 2` — دقیقاً مطابق خط ۷۷۴ سند بالادستی: کارت مقایسهٔ کوتاه `on + Day ↔ in + Month` به همراه یادآوری بزرگ‌نویسی و عدد+اسم):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری با `choiceEn` و `exampleEn` خالص LTR):**
      1. `۱. روزهای هفته (Saturday..Friday — با حرف بزرگ)`: `on + Day` | `on Monday / on Saturday`
      2. `۲. ماه‌های سال (میلادی و شمسی — با حرف بزرگ)`: `in + Month` | `in Bahman / in April`
      3. `۳. اسم پس از عدد (one مفرد، ۲ به بالا جمع)`: `one + N / 2+ + N-s` | `one book / two boys`
    - **`comparisonRows` (۳ ردیف تقابلی خالص LTR):**
      1. حرف اضافهٔ روز در برابر ماه: `on Monday / on Friday` ↔ `in Bahman / in Mehr (NOT in Monday)`
      2. بزرگ‌نویسی روز و ماه حتی وسط جمله: `on Saturday / in June` ↔ `NOT on saturday / NOT in june`
      3. تطابق عدد با مفرد/جمع اسم: `one student / ten girls` ↔ `NOT ten girl / NOT two boy`
    - **`reinforcementItemIds`:** `["g7-3-3-ref-1", "g7-3-3-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-3-3-items.ts` *(سقف ≤ ۱۷۵ خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با پوشش تست‌های منبع درس ۳ و تمرین‌های سند بالادستی:**
    1. `g7-3-3-q1` (`easy` · `mcq` · `textbook` — خط ۳۱ منبع): `We go to school ___ Saturday.` ← `on` (`in`، `at`، `of` ← `g7-3-3-in-on-swap`).
    2. `g7-3-3-q2` (`easy` · `mcq` · `textbook` — خط ۳۰ منبع): `My birthday is ___ Azar.` ← `in` (`on`، `at`، `of` ← `g7-3-3-in-on-swap`).
    3. `g7-3-3-q3` (`easy` · `mcq` · `textbook` — مثال خط ۴۷۵ منبع): `___ is your birthday? — It's in Bahman.` ← `When` (`Where`، `Who`، `What` ← `g7-3-3-in-on-swap`).
    4. `g7-3-3-q4` (`medium` · `mcq` · `supplementary` — **تلهٔ ۳گانهٔ `g7-3-3-in-on-swap` برای فعال‌سازی آسان کارت بازآموزی `on + Day ↔ in + Month`** + **کادر استدلال و اطمینان دقیق خط ۷۷۳ سند بالادستی با `reasoningQuestionFa` و `reasoningChoicesFa`:** «چرا برای Monday حرف اضافهٔ on و برای ماه‌ها in را انتخاب می‌کنیم؟»): کدام جمله از نظر حرف اضافهٔ زمان (`on / in`) کاملاً درست است؟ ← `We have English class on Monday.` (`We have English class in Monday.`، `My birthday is on April.`، `It's on Bahman.` ← `g7-3-3-in-on-swap`).
    5. `g7-3-3-q5` (`medium` · `fill-blank` · `supplementary` — متوسط دقیق خط ۷۶۵ سند بالادستی): `My birthday is ___ Mehr.` ← `["in"]` (`on`، `at`، `of` ← `g7-3-3-in-on-swap`).
    6. `g7-3-3-q6` (`medium` · `fill-blank` · `supplementary` — متوسط دقیق خط ۷۶۵ سند بالادستی): `We play football ___ Friday.` ← `["on"]` (`in`، `at`، `of` ← `g7-3-3-in-on-swap`).
    7. `g7-3-3-q7` (`hard` · `word-order` · `textbook` — مثال خط ۴۷۵ و دشوار دقیق خط ۷۶۶ سند بالادستی): مرتب‌سازی پرسش زمان تولد (`When is your birthday?`) ← `wordBank: ["birthday", "When", "your", "is", "?"]` ← `["When is your birthday?", "When is your birthday"]` (گارد `when is your birthday?` ← `g7-3-3-lowercase-day-month`).
    8. `g7-3-3-q8` (`hard` · `fill-blank` · `supplementary` · **`caseSensitive: true`** — بزرگ‌نویسی روز هفته وسط جمله + **کادر استدلال و اطمینان**): جمله را با املای درست روز «دوشنبه» کامل کن: `We have English class on ___. (دوشنبه)` ← `["Monday"]` (`monday` ← `g7-3-3-lowercase-day-month`؛ `in Monday`، `in monday` ← `g7-3-3-in-on-swap`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-3-3-extra-items.ts` *(سقف ≤ ۱۰۵ خط)*
  - **۲ تمرین تقویتی کوتاه (Reinforcement) پس از بازآموزی `on + Day ↔ in + Month`:**
    - `g7-3-3-ref-1` (`mcq` · `supplementary`): `We visit our friends ___ Friday.` ← `on` (`in`، `at`، `of` ← `g7-3-3-in-on-swap`).
    - `g7-3-3-ref-2` (`fill-blank` · `textbook` — خط ۴۷۶ منبع): `When is your birthday? — It's ___ Bahman.` ← `["in"]` (`on`، `at`، `of` ← `g7-3-3-in-on-swap`).
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳:**
    - `g7-3-3-tr-1` (`fill-blank` · `supplementary` · **`caseSensitive: true`** — بزرگ‌نویسی ماه وسط جمله): جمله را با املای درست ماه «ژوئن» کامل کن: `My brother's birthday is in ___. (ژوئن)` ← `["June"]` (`june` ← `g7-3-3-lowercase-day-month`؛ `on June`، `on june` ← `g7-3-3-in-on-swap`).
    - `g7-3-3-tr-2` (`mcq` · `textbook` — خط ۴۶۹ و مثال تکمیلی سند): کدام جمله از نظر هر سه نکتهٔ «حرف اضافهٔ زمان، بزرگ‌نویسی و جمع پس از عدد» کاملاً درست است؟ ← `There are seven days in a week, and our class is on Monday.` (`... on monday.` ← `g7-3-3-lowercase-day-month`؛ `... in Monday.` ← `g7-3-3-in-on-swap`؛ `There are seven day in a week...` ← `g7-3-3-singular-after-plural-number`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-3-3.ts` *(سقف ≤ ۱۲۵ خط)*
  - متادیتا (`bookId: "grade-7"`, `lessonId: "g7-3-3"`, `lessonNumber: 3`)، پیش‌نیازهای `g7-0-1` (بزرگ‌نویسی) و `g7-3-1` (اعداد).
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق خطوط ۷۲۴–۷۲۵ سند بالادستی):
    1. «قبل از Monday از حرف اضافهٔ in استفاده می‌کنیم یا on؟» ← `on (برای همهٔ روزهای هفته از on استفاده می‌کنیم)`.
    2. «بعد از عدد two کدام شکل درست است: two boy یا two boys؟» ← `two boys (بعد از همهٔ اعداد به‌جز one اسم جمع می‌گیرد)`.
  - **مثال‌های عینی منبع (`origin: "textbook"`) + ۳ مثال تکمیلی (`origin: "supplementary"`):**
    - `When is your birthday? — It's in Bahman.` — `textbook`
    - `Saturday, June, Mehr / in Aban` — `textbook`
    - `one book, one student / two boys, ten girls` — `textbook`
    - `We have English class on Monday.` / `My brother's birthday is in April.` / `There are seven days in a week.` — `supplementary`
  - **مسیر ابهام (`ambiguousFallbackFa`):** درخواست بررسی دو نشانه (۱. آیا واژهٔ زمانی «روز هفته» است تا `on` بگیرد یا «ماه» تا `in` بگیرد و با حرف بزرگ شروع شده؟ ۲. آیا عدد قبل از اسم بزرگ‌تر از یک است تا اسم `-s` جمع بگیرد؟) بدون برچسب‌گذاری غلط.
  - **پیکربندی تمرین بازیابی ۲بخشی (`retrievalPrompt` — دقیقاً مطابق خط ۷۷۵ سند بالادستی):**
    1. `g7-3-3-ret-class-day` (`g7-3-3-english-class-day-sentence`): پاسخ به سؤال دربارهٔ روز کلاس انگلیسی با `on + Day` و حرف بزرگ اول روز (مانند `We have English class on Monday.`).
    2. `g7-3-3-ret-birthday-month` (`g7-3-3-birthday-month-sentence`): پاسخ به سؤال دربارهٔ ماه تولد با `in + Month` و حرف بزرگ اول ماه میلادی یا شمسی (مانند `My birthday is in April.` یا `It's in Bahman.`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true }` (دقیقاً مطابق خط ۷۷۶ سند بالادستی؛ صف تمرین‌ها هر ۳ قالب `mcq`، `fill-blank` و `word-order` را پوشش می‌دهد).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-7-topics-part2.ts` *(سقف ≤ ۳۰ خط)*
  - افزودن ایمپورت `G7_3_3_TOPIC` و ثبت در `GRADE_7_PART2_TOPICS`.
- [x] **ویرایش ۱خطی:** `src/lib/grammar-practice/__tests__/g7-0-1.test.ts` تا `g7-3-2.test.ts` *(انتقال کلید ایزولاسیون مبحث ثبت‌نشده از `g7-3-3` به `g7-4-1`)*.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g7-3-3.test.ts` *(سقف ≤ ۱۸۵ خط)*
  - آزمون رجیستری `۴۱` مبحث و ایزولاسیون `g7-4-1` / `grade-8` / `collocations`، انطباق ص ۶۰–۶۴ و تست‌های منبع L3، **اولویت خطای دستوری بر خطای املایی** (`book` در گام ۴ و `student` در `sc1-c2` → `grammar-error` با کد `g7-3-3-singular-after-plural-number` نه `spelling-mistake`!)، **بررسی `caseSensitive: true`** (`monday` در `q8` و `june` در `tr-1` → `g7-3-3-lowercase-day-month`؛ `Monday` و `June` → `correct`)، هر ۳ کد خطا + مسیر ابهام امن (`"banana"` → `ambiguous`)، خلوص LTR و ۰ بک‌تیک خام، وجود `reasoningQuestionFa` و `reasoningChoicesFa`، نشست کامل شامل بازآموزی `on + Day ↔ in + Month`، چرخهٔ ۶مرحله‌ای `one vs 2+` (شامل گام ۵)، بازیابی ۲بخشی و سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] ۴ تست جامع `g7-3-3.test.ts` به همراه کل مجموعه تست‌های واحد (۴۱۰ / ۴۱۰) ۱۰۰٪ سبز شدند.
- [x] هیچ فایلی بیش از ۱۹۰ خط خام نداشت، `topics/grade-7-topics.ts` دست‌نخورده ماند (`۱۶ ≤ ۲۰`) و `src/data/grade-7/*`، `src/components/book/grammar/*` و فایل‌های هستهٔ موتور کاملاً دست‌نخورده ماندند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۲ (`2026-12-15`):**
> - **تعداد خطوط خام (`split("\n").length`):** `g7-3-3-special-case.ts` (`۹۳/۱۲۵`)، `g7-3-3-rules.ts` (`۱۰۷/۱۴۵`)، `g7-3-3-items.ts` (`۱۴۶/۱۷۵`)، `g7-3-3-extra-items.ts` (`۸۲/۱۰۵`)، `g7-3-3.ts` (`۱۲۱/۱۲۵`)، `grade-7-topics-part2.ts` (`۲۱/۳۰`)، `g7-3-3.test.ts` (`۱۶۹/۱۸۵`).
> - **ممیزی آموزشی و فنی:** پوشش کامل تست‌های منبع درس ۳ (`questions-lesson-3.ts` خطوط ۲۲، ۳۰، ۳۱ و ۴۱) و مثال‌های صفحات ۶۰–۶۴، اولویت قطعی خطای دستوری بر خطای املایی (`book` در گام ۴ و `student` در `sc1-c2` → `g7-3-3-singular-after-plural-number`)، بررسی `caseSensitive: true` (`monday` در `q8` و `june` در `tr-1` → `g7-3-3-lowercase-day-month`)، خلوص ۱۰۰٪ LTR در فرمول‌ها/مقایسه‌ها، `۰` بک‌تیک خام، وجود کادر استدلال/اطمینان در `q4` و `q8`، و ثبت رسمی چهل‌ودومین مبحث کل سیستم (`۱۳ / ۲۱` پایه هفتم) در `grade-7-topics-part2.ts`.

---

### قدم ۳: به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`Integration Guard`)

**هدف:** بدون هیچ تغییری در کامپوننت‌های UI و بدون دست‌کاری `grammar-studio-upgrade.test.ts`، به‌روزرسانی `grade-7-studio-guard.test.ts` برای قفل‌کردن ثبت `g7-0-1..g7-3-3` (`۱۲ / ۲۱` پایه هفتم و پوشش ۱۰۰٪ درس‌های ۰ تا ۳)، استقلال ذخیره‌سازی `practiceProgressByBook["grade-7"]["g7-3-3"]` از مباحث پیشین و سایر پایه‌ها و `completedByBook`، ایزولاسیون `grade-7:g7-4-1` و `grade-8:g8-0-1`، و کنترل خودکار سقف خطوط و خلوص TypeScript برای تمام فایل‌های `g7-3-3`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/__tests__/grade-7-studio-guard.test.ts` *(۱۴۶ خط ≤ ۱۷۵)*
  - تأیید ثبت `g7-0-1..g7-3-3` و `g7-4-2` و انتقال ایزولاسیون به `grade-7:g7-4-1`، `grade-7:g7-5-1`، `grade-8:g8-0-1` و `collocations:colloc-g-1`.
  - آزمون استقلال رکورد `practiceProgressByBook["grade-7"]["g7-3-3"]` از `g7-0-1..g7-3-2`، `g7-4-2`، پایه‌های دهم تا دوازدهم و `completedByBook["grade-7"]`.
  - افزودن تمام فایل‌های جدید `g7-3-3` به گارد خودکار سقف خطوط خام (`≤ cap && ≤ ۱۹۰`) و نبود ایمپورت `react` / `document` / `window`.

**معیار پذیرش قدم ۳:**
- [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`۴۱۰ / ۴۱۰`) با `۰` شکست (`duration_ms ≈ 37.5s`).
- [x] اجرای `eslint` روی تمام ۱۳ فایل جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار، بدون تغییر در UI و منابع کتاب.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۳ (`2026-12-15`):**
> - **گاردها و انتقال ایزولاسیون:** کلید مبحث ثبت‌نشدهٔ بعدی در ۱۲ فایل تست پیشین پایه هفتم (`g7-0-1.test.ts`..`g7-3-2.test.ts` و `g7-4-2.test.ts`) و نیز `grade-7-studio-guard.test.ts` (`۱۴۶/۱۷۵` خط) به `g7-4-1` منتقل و قفل شد.
> - **نتایج اجرا:** `npx tsx --test src/lib/grammar-studio-upgrade.test.ts src/lib/grammar-practice/__tests__/*.test.ts` ← **`۴۱۰ / ۴۱۰` پاس (`۰` شکست، `۰` ردشده)**؛ `npx eslint` روی تمام ۱۳ فایل ← **`۰` خطا و `۰` هشدار**؛ `src/lib/grammar-studio-upgrade.test.ts` دست‌نخورده (`۱۸۵` خط).

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری سومین و آخرین مبحث درس ۳ پایه هفتم (`grade-7:g7-3-3`) در مرورگر واقعی کرومیوم (دسکتاپ تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق بازآموزی `on + Day ↔ in + Month`، کادر استدلال/اطمینان، حساسیت به حروف بزرگ روی `monday → Monday` در `q8`، مرتب‌سازی `When is your birthday?`، چرخهٔ ۶مرحله‌ای `one vs 2+` (شامل خطای عمدی `book` در گام ۴ ← گام ۵ ← `books` و `sc1-c1 / sc1-c2`)، بازیابی ۲بخشی (`We have English class on Monday.` + `My birthday is in April.` با `6 / 6` چک سبز)، ماندگاری پیشرفت پس از بارگذاری مجدد (`تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-4-1`، سپس تیک‌زدن سند جامع و ثبت گزارش‌های ممیزی.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام تست‌های واحد (`۴۱۰ / ۴۱۰` پاس).
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های جدید و دست‌نخوردگی کامل `src/data/grade-7/*` و `src/components/book/grammar/*`.
  - [x] اجرای `eslint` با `۰` خطا و `۰` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (دسکتاپ `1440×900` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-7&view=grammar` ← تأیید ایزوله‌بودن کامل مبحث ثبت‌نشدهٔ `g7-4-1` (`0` پنل تمرین ساختاریافته روی `g7-4-1`).
  - [x] عبور کامل از جریان `[data-grammar-practice-panel="g7-3-3"]`: تشخیصی ۲سؤالی (`۲/۲`)، فعال‌سازی کارت بازآموزی `on + Day ↔ in + Month` پس از ۲ خطای پیاپی + تکمیل `ref-1` و `ref-2`، تأیید کادر استدلال/اطمینان روی `q4` و `q8`، خطای عمدی `monday` روی `q8` (تشخیص دستوری `حرف بزرگ`) و اصلاح به `Monday`، مرتب‌سازی `When is your birthday?` در `q7`، چرخهٔ ۶مرحله‌ای `one vs 2+` (خطای عمدی `book` ← گام ۵ راهنمای متمرکز ← اصلاح به `books` ← `teacher / girls` ← `students`)، بنر تکمیل و بازیابی ۲بخشی با `۶ / ۶` تیک سبز، و ماندگاری پس از بارگذاری مجدد (`تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن `g7-4-1`.
  - [x] بازبینی بصری ۵ اسکرین‌شات دسکتاپ روشن/تیره و موبایل `390×844`: خوانایی کامل فارسی RTL و انگلیسی خالص LTR، `0` بک‌تیک خام، `0px` سرریز افقی، `0` خطای کنسول و `0` خطای صفحه، و پاک‌سازی کامل `.qa-tmp`.
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `g7-3-3` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) (خط ۸۰) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر ۴ قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی و راستی‌آزمایی نهایی قدم ۴ (`2026-12-15`):**
> - **ممیزی زندهٔ Playwright Chromium روی `http://localhost:3000/?book=grade-7&view=grammar`:** هر ۱۱ چک سرتاسری با **`۰` خطای کنسول**، **`۰` خطای صفحه** و **`0px` سرریز افقی** (در دسکتاپ `1440×900` تم روشن و تیره و موبایل `390×844`) پاس شدند.
> - **بازبینی بصری ۵ اسکرین‌شات (سپس پاک‌سازی `.qa-tmp`):** تشخیصی `۲/۲`، کارت بازآموزی ۳شاخه‌ای و ۳ردیفهٔ خالص LTR، گام ۵ راهنمای متمرکز چرخهٔ `one vs 2+`، نمای تم تیرهٔ تکمیل + بازیابی ۲بخشی با **`۶/۶` چک سبز** و **`۰` بک‌تیک خام**، و نمای موبایل `390×844` همگی با کنتراست، چیدمان RTL/LTR و فاصله‌گذاری سالم تأیید شدند.
> - **وضعیت پوشش:** درس ۳ پایه هفتم (`g7-3-1`، `g7-3-2` و `g7-3-3`) به‌طور ۱۰۰٪ تکمیل شد (`۱۳ / ۲۱` مبحث پایه هفتم؛ `۴۲` مبحث ثبت‌شده در کل سیستم). مبحث ثبت‌نشدهٔ بعدی پایه هفتم **`g7-4-1`** (`a / an` و قواعد جمع بستن) است.
