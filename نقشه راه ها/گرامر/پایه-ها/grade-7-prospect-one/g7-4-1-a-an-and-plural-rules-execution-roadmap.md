# نقشهٔ راه اجرایی مبحث `[g7-4-1]` — حرف تعریف نامعین `a/an` و قواعد جمع (`a / an & Plural Rules`)

> **پایه / کتاب / درس:** پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۴ (صفحه ۷۳ جزوه — **سیزدهمین مبحث پایه هفتم `۱۳ / ۲۱`** و **اولین مبحث درس ۴**)  
> **شناسهٔ مبحث:** `g7-4-1` (کلید سراسری رجیستری: `grade-7:g7-4-1` — **چهل‌ودومین مبحث ثبت‌شده در کل سیستم**)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۴ (`2026-12-14`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۱، ردیف `g7-4-1`، خط ۸۱)*  
> - [`../grade-7__g7-0-1_to_g7-8-1.md`](../grade-7__g7-0-1_to_g7-8-1.md) *(خطوط ۷۸۰ تا ۸۳۸)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** زیرساخت کامل پایه هفتم و زیربرل‌های پایدار بخش دوم (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts`، `topics/grade-7-topics-part2.ts`) + تکمیل کامل ۱۲ مبحث پیشین پایه هفتم (`g7-0-1..g7-3-3` — پوشش ۱۰۰٪ درس‌های ۰ تا ۳، به‌ویژه پیش‌نیازهای `g7-0-1` و `g7-1-2`) و موتور تمرین و UI یکپارچهٔ ۴۱ مبحث پیشین  
> **وضعیت اجرا:** تکمیل‌شده و ممیزی‌شده (`۴ / ۴` قدم تکمیل‌شده — ۱۴۰۵/۰۹/۲۴ / `2026-12-15`؛ ۴۳ مبحث ثبت‌شده در کل سیستم و ۱۴ / ۲۱ مبحث پایه هفتم با پوشش ۱۰۰٪ درس‌های ۰ تا ۴)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی یا بک‌اند اضافه نمی‌شود؛ ارزیابی چندگزینه‌ای، جای‌خالی تک‌واژه‌ای `a/an` و جمع `y → ies` (با **اولویت خطای دستوری بر خطای املایی** روی `familys / citys / babys`), مرتب‌سازی «صفت + اسم»، تشخیص ۳ کد خطا و بررسی ساختاری بازیابی ۳بخشی به‌صورت خالص در TypeScript انجام می‌شوند.
2. **دست‌نخوردگی کامل منابع کتاب، وفاداری به سطح حرف‌محور پایه هفتم و پوشش تست‌های منبع درس ۴:**
   - فایل‌های `src/data/grade-7/grammar.ts` (خطوط ۴۸۴ تا ۵۱۱)، `src/data/grade-7/questions-lesson-4.ts`، `src/data/grade-7/book-meta.ts` و `src/data/grade-7/quiz-seed.ts` به هیچ وجه تغییر داده نمی‌شوند.
   - **وفاداری به محدودهٔ آموزشی پایه هفتم (خطوط ۸۳۱ و ۸۳۷ سند بالادستی):** منبع پایه هفتم قاعدهٔ `a/an` را بر پایهٔ ۵ حرف صدادار (`a, e, i, o, u`) بیان کرده است؛ بنابراین واژه‌های دارای استثنای آوایی (`an hour`, `a university`, `a unit`) بی‌زمینه وارد تمرین پایه هفتم نمی‌شوند و به پایه دهم (`l1-g2`) واگذار می‌گردند.
   - **وضعیت کفایت منبع و پوشش هر ۳ تست مرتبط در درس ۴ (`src/data/grade-7/questions-lesson-4.ts`):**
     - مثال‌های منبع (`origin: "textbook"`): `An apple`، `An English teacher` و `family → families` (صفحه ۷۳).
     - خط ۳۶: `This is ________ apple.` (`an`)
     - خط ۳۷: `She is ________ English teacher.` (`an`)
     - خط ۳۹: `جمع کلمهٔ «family» کدام است؟` (`families`)
     - مثال‌های تکمیلی (`origin: "supplementary"`): `a book`، `an orange`، `a big apple`، `an old car`، `baby → babies` و مقایسهٔ `boy → boys` (صدادار پیش از `y`).
3. **بهره‌برداری صفر‌تغییر از UI، فایل‌های هسته و سه فایل اصلی قفل‌شدهٔ پایه هفتم + گارد تفکیک‌شدهٔ بخش دوم:**
   - هیچ تغییری در `src/components/book/grammar/*`، `types.ts`، `normalizer.ts`، `evaluator.ts`، `retrieval-target-types.ts`، `retrieval-dispatch.ts`، `registry.ts` و سه فایل اصلی قفل‌شدهٔ پایه هفتم (`retrieval-target-types-grade-7.ts`، `retrieval-grade-7.ts`، `topics/grade-7-topics.ts`) اعمال نمی‌شود.
   - ثبت‌های `g7-4-1` در سه زیربرل `part2` (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts` و `topics/grade-7-topics-part2.ts`) انجام می‌شوند.
   - برای جلوگیری از عبور `grade-7-studio-guard.test.ts` از سقف `۱۷۵` خط از آغاز درس ۴ تا درس ۸ (`g7-4-1..g7-8-1`)، فایل گارد مجزای **`grade-7-part2-studio-guard.test.ts`** (`≤ ۱۶۵` خط) ایجاد و `grade-7-studio-guard.test.ts` صرفاً با ویرایش ۱خطی انتقال ایزولاسیون (`g7-4-1 → g7-4-2`) قفل باقی می‌ماند.
   - **قانون خلوص LTR، کادر استدلال/اطمینان و پاکیزگی RTL:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn`، `rightFormulaEn`، `generalEn` و `specialEn` صرفاً شامل عبارت‌های خالص انگلیسی/ASCII خواهند بود؛ برای نمایش کادر «بررسی اختیاری استدلال و اطمینان» دقیقاً از `reasoningQuestionFa` و `reasoningChoicesFa` (مطابق قرارداد `feedback-and-reasoning.tsx`) استفاده می‌شود؛ هیچ بک‌تیک خام `` ` `` در متن‌های فارسی قرار نمی‌گیرد و هیچ جای‌خالی پیشرو (`___`) درون گیومهٔ فارسیِ RTL قرار داده نمی‌شود.
4. **پوشش کامل ۳ کد خطای اختصاصی سند بالادستی (با اولویت خطای دستوری بر خطای املایی) + مسیر پاسخ مبهم ایمن:**
   - `g7-4-1-a-an-checks-noun-not-adj`: انتخاب `a/an` بر اساس اسم به‌جای کلمه/صفت بلافاصله بعد از جای‌خالی (`a English teacher`، `an big apple`، `a old book`، `a orange bag`، `an green umbrella`).
   - `g7-4-1-y-not-changed-to-ies`: افزودن مستقیم `-s` یا `-es` پس از `صامت + y` (`familys`, `familyes`, `babys`, `babyes`, `citys`, `cityes`) یا تبدیل غلط `صدادار + y` به `ies` (`boies`). با ثبت صریح `familys / citys / babys` در `itemErrorRules` تمرین‌های `fill-blank`، موتور `evaluator.ts` پیش از بررسی Levenshtein آن را به‌عنوان `grammar-error` تشخیص می‌دهد نه `spelling-mistake`.
   - `g7-4-1-a-an-before-plural`: آوردن `a/an` پیش از اسم جمع (`an apples`، `a families`، `an orange bags`، `a books`).
   - هر ورودی متنی غیرقابل‌تطبیق، بدون برچسب‌گذاری غلط به مسیر امن `ambiguousFallbackFa` (بازبینی حرف اولِ کلمهٔ بلافاصله بعد از جای‌خالی یا حرف پیش از `y`) هدایت می‌شود.
5. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام) و انتقال گارد ایزولاسیون به `g7-4-2`:**
   - هیچ فایل جدید یا ویرایش‌شده‌ای نباید از `۱۹۰` خط خام عبور کند.
   - با ثبت رسمی `grade-7:g7-4-1` (اولین مبحث درس ۴ پایه هفتم)، کلید بررسی ایزولاسیون مبحث ثبت‌نشدهٔ بعدی در `g7-0-1.test.ts`..`g7-3-3.test.ts`، `grade-7-studio-guard.test.ts` و `grade-7-part2-studio-guard.test.ts` از `g7-4-1` به **`g7-4-2`** (`سؤالی کردن to be، پاسخ کوتاه و مالکیت 's`) منتقل می‌شود.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types-grade-7-part2.ts          (قدم ۱ — ویرایش کمینه: افزودن ۳ حالت هدف بازیابی g7-4-1-*؛ ≤ 30 خط)
    ├── a-an-plural-rules.ts                             (قدم ۱ — ایجاد: ثابت‌های ۳ مثال ص ۷۳، تشخیص ۳ کد خطای g7-4-1 و تحلیلگر بازیابی ۳بخشی؛ ≤ 145 خط)
    ├── retrieval-a-an-plural-rules.ts                   (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۳بخشی g7-4-1 [اسم صدادار + صفت‌واسم + جمع y→ies]؛ ≤ 155 خط)
    ├── retrieval-grade-7-part2.ts                       (قدم ۱ — ویرایش کمینه: ثبت ["g7-4-1-", checkAAnPluralRetrievalSentence]؛ ≤ 35 خط)
    ├── topics/
    │   ├── grade-7-topics-part2.ts                      (قدم ۲ — ویرایش کمینه: ثبت G7_4_1_TOPIC [۱۳ / ۲۱]؛ ≤ 30 خط)
    │   ├── g7-4-1-special-case.ts                       (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع خط ۴۹۴ — انتخاب a/an بر اساس صفت پیش از اسم؛ ≤ 125 خط)
    │   ├── g7-4-1-rules.ts                              (قدم ۲ — ایجاد: ۳ کد خطای g7-4-1 با نردبان ۳پله‌ای و بستهٔ بازآموزی a teacher ↔ an English teacher و an apple ↔ a red apple با خلوص LTR؛ ≤ 145 خط)
    │   ├── g7-4-1-items.ts                              (قدم ۲ — ایجاد: ۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب [mcq, fill-blank, word-order] با پوشش تست‌های منبع L4 و استدلال/اطمینان؛ ≤ 175 خط)
    │   ├── g7-4-1-extra-items.ts                        (قدم ۲ — ایجاد: ۲ تمرین تقویتی کوتاه پس از بازآموزی + ۲ تمرین انتقالی [baby→babies و مقایسهٔ babies/boys]؛ ≤ 105 خط)
    │   └── g7-4-1.ts                                    (قدم ۲ — ایجاد: متادیتا، پیش‌نیازهای g7-0-1 و g7-1-2، تشخیصی ۲سؤالی، ۳ مثال منبع + ۴ تکمیلی، مسیر ابهام و بازیابی ۳بخشی؛ ≤ 125 خط)
    └── __tests__/
        ├── a-an-plural-rules-retrieval.test.ts          (قدم ۱ — ایجاد: تست ۳ مثال ص ۷۳، هر ۳ تشخیص‌گر خطا، بازیابی ۳بخشی از طریق دیسپچر grade-7 و سقف خطوط؛ ≤ 165 خط)
        ├── g7-0-1.test.ts .. g7-3-3.test.ts             (قدم ۲ — ویرایش ۱خطی: انتقال کلید ایزولاسیون از g7-4-1 به g7-4-2؛ هرکدام ≤ 185 خط)
        ├── g7-4-1.test.ts                               (قدم ۲ — ایجاد: تست رجیستری ۴۲ مبحث، انطباق ص ۷۳ و تست‌های L4، اولویت دستوری بر املایی روی familys/citys/babys، بازآموزی، چرخهٔ ۶مرحله‌ای، نشست کامل و سقف خطوط؛ ≤ 185 خط)
        ├── grade-7-studio-guard.test.ts                 (قدم ۳ — ویرایش ۱خطی: انتقال کلید ایزولاسیون از g7-4-1 به g7-4-2؛ حفظ سقف ≤ 175 خط)
        └── grade-7-part2-studio-guard.test.ts           (قدم ۳ — ایجاد: گارد استور، ایزولاسیون g7-4-2/grade-8/collocations و کنترل سقف خطوط کل فایل‌های درس ۴ به بعد؛ ≤ 165 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | تحلیلگر خالص `a/an` و جمع `y → ies` (`a-an-plural-rules.ts`)، بررسی‌کنندهٔ بازیابی ۳بخشی `g7-4-1` و ثبت در زیربرل‌های `part2` | Domain / Pure Logic | `a-an-plural-rules.ts`, `retrieval-a-an-plural-rules.ts`, ویرایش کمینهٔ `*-part2.ts` + تست واحد | تکمیل `g7-3-3` و زیربرل‌های `part2` | تکمیل‌شده ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `grade-7:g7-4-1` (پوشش تست‌های منبع L4 + اولویت دستوری بر املایی روی `familys/citys/babys`) و ثبت در `grade-7-topics-part2.ts` | Content / Data | `g7-4-1-special-case.ts`, `rules`, `items`, `extra-items`, `g7-4-1.ts`, ویرایش `grade-7-topics-part2.ts` + تست واحد | قدم ۱ | تکمیل‌شده ✅ |
| **قدم ۳** | ایجاد گارد استور بخش دوم پایه هفتم (`grade-7-part2-studio-guard.test.ts`) و قفل نگه‌داشتن `grade-7-studio-guard.test.ts` بدون تغییر UI | Integration / Guard | `grade-7-part2-studio-guard.test.ts` (استقلال `g7-4-1`، ایزولاسیون `g7-5-1` و کنترل خطوط فایل‌های `g7-4-1`) + راستی‌آزمایی تمام تست‌ها | قدم ۱ و ۲ | تکمیل‌شده ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره، موبایل و ایزولاسیون `g7-5-1`) و تیک سند جامع | QA / Verification | ممیزی زندهٔ کرومیوم روی `/?book=grade-7&view=grammar` (`g7-4-1` و `g7-5-1`)، `0px` سرریز، `eslint`، و تیک ردیف `g7-4-1` در سند جامع | قدم ۳ | تکمیل‌شده ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** تحلیلگر `a / an & Plural Rules`، بازیابی ۳بخشی `g7-4-1` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `grade-7:g7-4-1` و ثبت در `grade-7-topics-part2` (`Content & Registry`)
- [x] **قدم ۳:** ایجاد گارد استور و سقف خطوط بخش دوم پایه هفتم (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: تحلیلگر `a / an & Plural Rules`، بازیابی ۳بخشی `g7-4-1` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)

**هدف:** ساخت ماژول تحلیلگر خالص صفحه ۷۳ (`a-an-plural-rules.ts`) با تشخیص دقیق هر ۳ کد خطای اختصاصی (`a-an-checks-noun-not-adj`، `y-not-changed-to-ies` و `a-an-before-plural`) در محدودهٔ حرف‌محور پایه هفتم، پیاده‌سازی بررسی‌کنندهٔ آفلاین تمرین بازیابی ۳بخشی (`retrieval-a-an-plural-rules.ts`) و اتصال کمینه در زیربرل‌های `part2` بدون هیچ دست‌کاری در سه فایل قفل‌شدهٔ پایه هفتم و بدون وابستگی به React/DOM.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts` *(۲۵ خط ≤ ۳۰)*
- [x] **ایجاد:** `src/lib/grammar-practice/a-an-plural-rules.ts` *(۱۴۰ خط ≤ ۱۴۵)*
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-a-an-plural-rules.ts` *(۱۱۵ خط ≤ ۱۵۵)*
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-7-part2.ts` *(۲۸ خط ≤ ۳۵)*
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/a-an-plural-rules-retrieval.test.ts` *(۱۴۴ خط ≤ ۱۶۵)*

**معیار پذیرش قدم ۱:**
- [x] ۴ تست جدید `a-an-plural-rules-retrieval.test.ts` به همراه کل مجموعه تست‌های واحد (۴۲۰ / ۴۲۰) ۱۰۰٪ سبز شدند.
- [x] تمام ۵ فایل قدم ۱ زیر سقف تعیین‌شده و زیر ۱۹۰ خط خام، بدون ایمپورت React/DOM، با دست‌نخوردگی کامل ۳ فایل قفل‌شدهٔ پایه هفتم و `۰` خطای `eslint`.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۱ (`2026-12-15`):**
> - **تعداد خطوط خام (`split("\n").length`):** `retrieval-target-types-grade-7-part2.ts` (`۲۵/۳۰`)، `a-an-plural-rules.ts` (`۱۴۰/۱۴۵`)، `retrieval-a-an-plural-rules.ts` (`۱۱۵/۱۵۵`)، `retrieval-grade-7-part2.ts` (`۲۸/۳۵`)، `a-an-plural-rules-retrieval.test.ts` (`۱۴۴/۱۶۵`).
> - **پوشش منطقی:** تطابق عینی `TEXTBOOK_A_AN_PLURAL_EXAMPLES` با خطوط ۵۰۵–۵۰۷ `src/data/grade-7/grammar.ts`، تشخیص دقیق هر ۳ کد خطا (بدون مثبت کاذب روی `boys / days / families`)، ارزیابی ۳محورهٔ بازیابی (`This is an orange.`، `an old car` / `a big apple`، `There are two families.` / `Iran has many cities.`) منطبق با شرط `wordCount >= 3` در `retrieval-checker.ts` با `۹/۹` چک ساختاری و `۰` بک‌تیک خام.
> - **کیفیت کد:** `eslint` با `۰` خطا و `۰` هشدار؛ `۰` تغییر در فایل‌های قفل‌شده و هستهٔ موتور.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `grade-7:g7-4-1` و ثبت در `grade-7-topics-part2` (`Content & Registry`)

**هدف:** تدوین کامل بستهٔ تمرینی مبحث `grade-7:g7-4-1` مطابق تمام بندهای سند بالادستی، صفحه ۷۳ جزوه و هر ۳ تست مرتبط در درس ۴ (`questions-lesson-4.ts` خطوط ۳۶، ۳۷ و ۳۹) — شامل تشخیصی ۲سؤالی، ۳ مثال عینی منبع + ۴ مثال تکمیلی، هر ۳ کد خطای اختصاصی با نردبان ۳پله‌ای و اولویت خطای دستوری بر املایی روی `familys / citys / babys`، چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع خط ۴۹۴ (انتخاب `a/an` بر اساس صفتِ پیش از اسم)، کارت بازآموزی جفت‌های `a teacher ↔ an English teacher` و `an apple ↔ a red apple` (با خلوص کامل LTR)، ۸ تمرین مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با کادر استدلال/اطمینان (`reasoningQuestionFa` + `reasoningChoicesFa`)، تمرین‌های تقویتی/انتقالی و بازیابی ۳بخشی — و ثبت در `grade-7-topics-part2.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-4-1-special-case.ts` *(سقف ≤ ۱۲۵ خط)*
  - صادرات `G7_4_1_SPECIAL_CASE` — چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع خط ۴۹۴ دقیقاً مطابق خطوط ۸۱۹–۸۲۶ سند بالادستی (**انتخاب `a/an` بر اساس صفتِ پیش از اسم: `an English teacher` در برابر `a teacher`**):
    - گام ۱ (قاعدهٔ عمومی): حرف تعریف `a/an` معمولاً بر اساس حرف اولِ خود اسم انتخاب می‌شود (`a teacher`، `an apple`).
    - گام ۲ (شرط ویژه): وقتی صفتی میان `a/an` و اسم قرار می‌گیرد، ملاک انتخاب `a/an` حرف اولِ **صفتِ بلافاصله بعد از جای‌خالی** است نه اسم آخر عبارت.
    - گام ۳ (مثال‌های مقایسه‌ای — خالص LTR):
      - `a teacher` ↔ `an English teacher`
      - `an apple` ↔ `a red apple`
    - گام ۴ (تشخیص — `mcq` دقیقاً مطابق خط ۸۲۴ سند بالادستی): انتخاب حرف تعریف درست برای `___ old book` (`an` / `a` / `two` / `an old books`) ← پاسخ درست `an` (`a` ← `g7-4-1-a-an-checks-noun-not-adj`؛ `two` و `an old books` ← `g7-4-1-a-an-before-plural`).
    - گام ۵ (راهنمای متمرکز): اشاره به کلمهٔ `old` بلافاصله بعد از جای‌خالی ← شروع با حرف صدادار `o` ← انتخاب `an` (`an old book`).
    - گام ۶ (۲ تمرین تثبیت در بافت تازه — دقیقاً مطابق خط ۸۲۶ سند بالادستی):
      - `g7-4-1-sc1-c1` (`fill-blank`): `It is ___ green umbrella.` ← `["a"]` (`an` ← `g7-4-1-a-an-checks-noun-not-adj`؛ `two`، `some` ← `g7-4-1-a-an-before-plural`).
      - `g7-4-1-sc1-c2` (`fill-blank`): `It is ___ umbrella.` ← `["an"]` (`a` ← `g7-4-1-a-an-checks-noun-not-adj`؛ `two`، `some` ← `g7-4-1-a-an-before-plural`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-4-1-rules.ts` *(سقف ≤ ۱۴۵ خط)*
  - هر ۳ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای (بدون بک‌تیک خام در متن‌های فارسی):
    1. `g7-4-1-a-an-checks-noun-not-adj`
    2. `g7-4-1-y-not-changed-to-ies`
    3. `g7-4-1-a-an-before-plural`
  - تعریف `G7_4_1_REMEDIATION` (`triggerAfterConsecutive: 2` — دقیقاً مطابق خط ۸۳۴ سند بالادستی: مرور جفت‌های `a teacher ↔ an English teacher` و `an apple ↔ a red apple` به همراه یادآوری `y → ies` و منع `a/an` قبل از جمع):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری با `choiceEn` و `exampleEn` خالص LTR):**
      1. `۱. همیشه به اولین کلمهٔ بلافاصله بعد از جای‌خالی نگاه کن`: `a/an checks next word` | `a teacher / an English teacher`
      2. `۲. جمع اسم‌های صامت + y (تبدیل y به ies)`: `consonant + y -> ies` | `family -> families / baby -> babies`
      3. `۳. خط قرمز جمع: هرگز a/an قبل از اسم جمع نمی‌آید`: `NO a/an + plural` | `apples / families (NOT an apples)`
    - **`comparisonRows` (۳ ردیف تقابلی خالص LTR):**
      1. تغییر `a` به `an` با آمدن صفت صدادار: `a teacher` ↔ `an English teacher (NOT a English teacher)`
      2. تغییر `an` به `a` با آمدن صفت بی‌صدا: `an apple` ↔ `a red apple (NOT an red apple)`
      3. صامت + `y` در برابر صدادار + `y`: `family -> families` ↔ `boy -> boys (NOT familys)`
    - **`reinforcementItemIds`:** `["g7-4-1-ref-1", "g7-4-1-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-4-1-items.ts` *(سقف ≤ ۱۷۵ خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با پوشش تست‌های منبع درس ۴ و تمرین‌های سند بالادستی:**
    1. `g7-4-1-q1` (`easy` · `mcq` · `textbook` — خط ۳۶ منبع): `This is ___ apple.` ← `an` (`a` ← `g7-4-1-a-an-checks-noun-not-adj`؛ `two` و `some` ← `g7-4-1-a-an-before-plural`).
    2. `g7-4-1-q2` (`easy` · `mcq` · `supplementary` — سادهٔ خط ۸۲۸ سند): کدام جفت با `a` و `an` کاملاً درست است؟ ← `a pen / an orange` (`an pen / a orange` و `a pen / a orange` ← `g7-4-1-a-an-checks-noun-not-adj`؛ `a pens / an oranges` ← `g7-4-1-a-an-before-plural`).
    3. `g7-4-1-q3` (`easy` · `mcq` · `textbook` — خط ۳۷ منبع + **کادر استدلال و اطمینان دقیق خط ۸۳۳ سند بالادستی با `reasoningQuestionFa` و `reasoningChoicesFa`:** «برای انتخاب a یا an در این جمله به اول کدام کلمه نگاه کردی؟»): `She is ___ English teacher.` ← `an` (`a` ← `g7-4-1-a-an-checks-noun-not-adj`؛ `one` و `two` ← `g7-4-1-a-an-before-plural`).
    4. `g7-4-1-q4` (`medium` · `mcq` · `supplementary` — **تلهٔ ۳گانهٔ `g7-4-1-a-an-checks-noun-not-adj` برای فعال‌سازی آسان کارت بازآموزی «صفت + اسم»**): کدام عبارت «صفت + اسم» از نظر `a / an` کاملاً درست است؟ ← `a big apple` (`an big apple`، `a English teacher`، `a old car` ← `g7-4-1-a-an-checks-noun-not-adj`).
    5. `g7-4-1-q5` (`medium` · `fill-blank` · `textbook` — خط ۳۹ منبع و متوسط خط ۸۲۹ سند + **اولویت خطای دستوری بر املایی روی `familys / familyes`**): `There are two ___ in the park. (family)` ← `["families"]` (`familys`، `familyes`، `family` ← `g7-4-1-y-not-changed-to-ies`؛ `a families`، `a family` ← `g7-4-1-a-an-before-plural`).
    6. `g7-4-1-q6` (`medium` · `fill-blank` · `supplementary` — متوسط خط ۸۲۹ سند + **اولویت خطای دستوری بر املایی روی `citys / cityes`**): `Iran has many big ___. (city)` ← `["cities"]` (`citys`، `cityes`، `city` ← `g7-4-1-y-not-changed-to-ies`).
    7. `g7-4-1-q7` (`hard` · `word-order` · `supplementary` — دشوار خط ۸۳۰ سند: ساخت عبارت صحیح `an orange bag`): مرتب‌سازی `She has an orange bag.` ← `wordBank: ["orange", "has", "an", "She", "bag."]` ← `["She has an orange bag.", "She has an orange bag"]` (گارد `She has a orange bag.` ← `g7-4-1-a-an-checks-noun-not-adj`).
    8. `g7-4-1-q8` (`hard` · `mcq` · `supplementary` — دشوار دقیق خط ۸۳۰ سند: اصلاح جفت خطای `a orange bag` و `two family` + **کادر استدلال و اطمینان**): شکل اصلاح‌شدهٔ دو عبارت نادرست `a orange bag` و `two family` کدام است؟ ← `an orange bag / two families` (`a orange bag / two families` ← `g7-4-1-a-an-checks-noun-not-adj`؛ `an orange bag / two familys` ← `g7-4-1-y-not-changed-to-ies`؛ `an orange bags / a two families` ← `g7-4-1-a-an-before-plural`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-4-1-extra-items.ts` *(سقف ≤ ۱۰۵ خط)*
  - **۲ تمرین تقویتی کوتاه (Reinforcement) پس از بازآموزی «صفت + اسم»:**
    - `g7-4-1-ref-1` (`mcq` · `supplementary`): `My grandfather has ___ old car.` ← `an` (`a` ← `g7-4-1-a-an-checks-noun-not-adj`؛ `two` و `an old cars` ← `g7-4-1-a-an-before-plural`).
    - `g7-4-1-ref-2` (`fill-blank` · `supplementary`): `That is ___ big apple.` ← `["a"]` (`an` ← `g7-4-1-a-an-checks-noun-not-adj`؛ `two` ← `g7-4-1-a-an-before-plural`).
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳:**
    - `g7-4-1-tr-1` (`fill-blank` · `supplementary` — اولویت `babys` → `g7-4-1-y-not-changed-to-ies`): `The two ___ are sleeping. (baby)` ← `["babies"]` (`babys`، `babyes`، `baby` ← `g7-4-1-y-not-changed-to-ies`).
    - `g7-4-1-tr-2` (`mcq` · `supplementary` — مقایسهٔ `صامت + y` در برابر `صدادار + y` و منع `a/an` قبل از جمع): کدام جفت جمع از نظر قاعدهٔ `y` کاملاً درست است؟ ← `babies / boys` (`babys / boys` و `babies / boies` ← `g7-4-1-y-not-changed-to-ies`؛ `a babies / a boys` ← `g7-4-1-a-an-before-plural`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-4-1.ts` *(سقف ≤ ۱۲۵ خط)*
  - متادیتا (`bookId: "grade-7"`, `lessonId: "g7-4-1"`, `lessonNumber: 4`)، پیش‌نیازهای `g7-0-1` (۵ حرف صدادار `a, e, i, o, u`) و `g7-1-2` (جمع با `-s/-es`).
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق خطوط ۷۸۹–۷۹۰ سند بالادستی):
    1. «واژهٔ apple با حرف صدادار شروع می‌شود یا حرف بی‌صدا؟» ← `حرف صدادار (a — پس قبل از آن an می‌آید)`.
    2. «در عبارت ___ English teacher کدام کلمه دقیقاً بلافاصله بعد از جای‌خالی قرار دارد؟» ← `English (صفتِ قبل از اسم — که با E صدادار شروع می‌شود)`.
  - **۳ مثال عینی منبع (`origin: "textbook"`) + ۴ مثال تکمیلی (`origin: "supplementary"`):**
    - `An apple` / `An English teacher` / `family → families` — `textbook`
    - `a book / an orange` / `a big apple / an old car` / `baby → babies` / `boy → boys` — `supplementary`
  - **مسیر ابهام (`ambiguousFallbackFa`):** درخواست بررسی دو نشانه (۱. حرف اولِ کلمه‌ای که دقیقاً بعد از `a/an` آمده صدادار است یا بی‌صدا و آیا اسم مفرد است؟ ۲. در جمع بستن، حرف قبل از `y` بی‌صداست تا `ies` بگیرد یا صدادار است؟) بدون برچسب‌گذاری غلط.
  - **پیکربندی تمرین بازیابی ۳بخشی (`retrievalPrompt` — دقیقاً مطابق خط ۸۳۵ سند بالادستی):**
    1. `g7-4-1-ret-vowel-noun` (`g7-4-1-vowel-noun-article`): ساخت یک عبارت تازه با `an` پیش از اسم مفردِ شروع‌شده با حرف صدادار (مانند `an orange` یا `an umbrella`).
    2. `g7-4-1-ret-adj-noun` (`g7-4-1-adj-noun-article`): ساخت یک عبارت تازهٔ «`a/an` + صفت + اسم مفرد» (مانند `an old car` یا `a big apple`).
    3. `g7-4-1-ret-y-plural` (`g7-4-1-consonant-y-plural`): نوشتن شکل جمع یک اسم مختوم به `صامت + y` (مانند `two families` یا `cities`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true }` (دقیقاً مطابق خط ۸۳۶ سند بالادستی؛ صف تمرین‌ها هر ۳ قالب `mcq`، `fill-blank` و `word-order` را پوشش می‌دهد).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-7-topics-part2.ts` *(سقف ≤ ۳۰ خط)*
  - افزودن ایمپورت `G7_4_1_TOPIC` و ثبت در `GRADE_7_PART2_TOPICS`.
- [x] **ویرایش ۱خطی:** `src/lib/grammar-practice/__tests__/g7-0-1.test.ts` تا `g7-3-3.test.ts` *(انتقال کلید ایزولاسیون مبحث ثبت‌نشده از `g7-4-1` به `g7-4-2`)*.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g7-4-1.test.ts` *(سقف ≤ ۱۸۵ خط)*
  - آزمون رجیستری `۴۲` مبحث و ایزولاسیون `g7-4-2` / `grade-8` / `collocations`، انطباق صفحه ۷۳ و تست‌های منبع L4، **اولویت خطای دستوری بر خطای املایی** (`familys` روی `q5`، `citys` روی `q6` و `babys` روی `tr-1` → `grammar-error` با کد `g7-4-1-y-not-changed-to-ies` نه `spelling-mistake`!)، هر ۳ کد خطا + مسیر ابهام امن (`"banana"` → `ambiguous`)، خلوص LTR و ۰ بک‌تیک خام، وجود `reasoningQuestionFa` و `reasoningChoicesFa`، نشست کامل شامل بازآموزی «صفت + اسم»، چرخهٔ ۶مرحله‌ای `old book / green umbrella / umbrella` (شامل گام ۵)، بازیابی ۳بخشی (`9 / 9` چک سبز) و سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] ۴ تست جامع `g7-4-1.test.ts` به همراه کل مجموعه تست‌های واحد (۴۲۰ / ۴۲۰) ۱۰۰٪ سبز شدند.
- [x] هیچ فایلی بیش از ۱۹۰ خط خام نداشت، `topics/grade-7-topics.ts` دست‌نخورده ماند (`۱۶ ≤ ۲۰`) و `src/data/grade-7/*`، `src/components/book/grammar/*` و فایل‌های هستهٔ موتور کاملاً دست‌نخورده ماندند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۲ (`2026-12-15`):**
> - **تعداد خطوط خام (`split("\n").length`):** `g7-4-1-special-case.ts` (`۸۷/۱۲۵`)، `g7-4-1-rules.ts` (`۱۰۷/۱۴۵`)، `g7-4-1-items.ts` (`۱۶۹/۱۷۵`)، `g7-4-1-extra-items.ts` (`۸۰/۱۰۵`)، `g7-4-1.ts` (`۹۹/۱۲۵`)، `grade-7-topics-part2.ts` (`۲۳/۳۰`)، `g7-4-1.test.ts` (`۱۶۹/۱۸۵`).
> - **ممیزی آموزشی و فنی:** پوشش کامل هر ۳ تست منبع درس ۴ (`questions-lesson-4.ts` خطوط ۳۶، ۳۷ و ۳۹) و ۳ مثال عینی صفحه ۷۳ در محدودهٔ حرف‌محور پایه هفتم، اولویت قطعی خطای دستوری بر خطای املایی روی `familys / citys / babys` (`g7-4-1-y-not-changed-to-ies`)، خلوص ۱۰۰٪ LTR در فرمول‌ها/مقایسه‌ها، `۰` بک‌تیک خام، وجود کادر استدلال/اطمینان روی `q3` و `q8`، و ثبت رسمی چهل‌وسومین مبحث کل سیستم (`۱۴ / ۲۱` پایه هفتم؛ پوشش ۱۰۰٪ درس‌های ۰ تا ۴) در `grade-7-topics-part2.ts`.

---

### قدم ۳: ایجاد گارد استور و سقف خطوط بخش دوم پایه هفتم (`Integration Guard`)

**هدف:** بدون هیچ تغییری در کامپوننت‌های UI و بدون دست‌کاری `grammar-studio-upgrade.test.ts`، ایجاد گارد تفکیک‌شدهٔ **`grade-7-part2-studio-guard.test.ts`** برای درس ۴ تا ۸ پایه هفتم (`g7-4-1..g7-8-1`) و ویرایش ۱خطی انتقال کلید ایزولاسیون به `g7-4-2` در `grade-7-studio-guard.test.ts` (با حفظ قفل سقف `≤ ۱۷۵` خط) جهت تضمین استقلال ذخیره‌سازی `practiceProgressByBook["grade-7"]["g7-4-1"]`، ایزولاسیون `grade-7:g7-4-2` و `grade-8:g8-0-1`، و کنترل خودکار سقف خطوط و خلوص TypeScript برای تمام فایل‌های `g7-4-1`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/__tests__/grade-7-studio-guard.test.ts` *(۱۴۵ خط ≤ ۱۷۵؛ انتقال ایزولاسیون به `g7-5-1` با توجه به تکمیل پیشین `g7-4-2`)*
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/grade-7-part2-studio-guard.test.ts` *(۱۰۵ خط ≤ ۱۶۵)*
  - تأیید ثبت `g7-4-1` و `g7-4-2` و ایزولاسیون `grade-7:g7-5-1`، `grade-7:g7-5-2`، `grade-8:g8-0-1` و `collocations:colloc-g-1`.
  - آزمون استقلال رکورد `practiceProgressByBook["grade-7"]["g7-4-1"]` از `g7-0-1..g7-3-3`، `g7-4-2`، پایه‌های دهم تا دوازدهم و `completedByBook["grade-7"]`.
  - کنترل خودکار سقف خطوط خام (`≤ cap && ≤ ۱۹۰`) و نبود ایمپورت `react` / `document` / `window` برای تمام فایل‌های `g7-4-1` و زیربرل‌های `part2`.

**معیار پذیرش قدم ۳:**
- [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`۴۲۰ / ۴۲۰`) با `۰` شکست (`duration_ms ≈ 31.2s`).
- [x] اجرای `eslint` روی تمام ۱۴ فایل جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار، بدون تغییر در UI و منابع کتاب.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۳ (`2026-12-15`):**
> - **گاردها و انتقال ایزولاسیون:** چون `g7-4-2` پیش‌تر ثبت شده بود، کلید مبحث ثبت‌نشدهٔ بعدی در ۱۳ فایل تست پیشین پایه هفتم (`g7-0-1.test.ts`..`g7-3-3.test.ts` و `g7-4-2.test.ts`)، `grade-7-studio-guard.test.ts` (`۱۴۵/۱۷۵` خط) و گارد تفکیک‌شدهٔ جدید `grade-7-part2-studio-guard.test.ts` (`۱۰۵/۱۶۵` خط) به **`g7-5-1`** منتقل و قفل شد.
> - **نتایج اجرا:** `npx tsx --test src/lib/grammar-studio-upgrade.test.ts src/lib/grammar-practice/__tests__/*.test.ts` ← **`۴۲۰ / ۴۲۰` پاس (`۰` شکست، `۰` ردشده)**؛ `npx eslint` روی تمام ۱۴ فایل ← **`۰` خطا و `۰` هشدار**؛ `src/lib/grammar-studio-upgrade.test.ts` دست‌نخورده (`۱۸۵` خط).

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری اولین مبحث درس ۴ پایه هفتم (`grade-7:g7-4-1`) در مرورگر واقعی کرومیوم (دسکتاپ تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق بازآموزی «صفت + اسم» (`a teacher ↔ an English teacher` و `an apple ↔ a red apple`)، کادر استدلال/اطمینان روی `q3` و `q8`، اولویت خطای دستوری بر املایی روی `familys` در `q5` و `citys` در `q6`، مرتب‌سازی `She has an orange bag.`، چرخهٔ ۶مرحله‌ای `old book / green umbrella / umbrella` (شامل گام ۵)، بازیابی ۳بخشی (`an orange` + `an old car` + `two families` با `9 / 9` چک سبز)، ماندگاری پیشرفت پس از بارگذاری مجدد (`تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-4-2`، سپس تیک‌زدن سند جامع و ثبت گزارش‌های ممیزی.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام تست‌های واحد (`۴۲۰ / ۴۲۰` پاس).
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های جدید و دست‌نخوردگی کامل `src/data/grade-7/*` و `src/components/book/grammar/*`.
  - [x] اجرای `eslint` با `۰` خطا و `۰` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (دسکتاپ `1440×900` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-7&view=grammar` ← تأیید ایزوله‌بودن کامل مبحث ثبت‌نشدهٔ `g7-5-1` (`0` پنل تمرین ساختاریافته روی `g7-5-1`).
  - [x] عبور کامل از جریان `[data-grammar-practice-panel="g7-4-1"]`: تشخیصی ۲سؤالی (`۲/۲`)، حل `q1..q3` (تأیید کادر استدلال/اطمینان روی `q3`)، فعال‌سازی کارت بازآموزی «صفت + اسم» پس از ۲ خطای پیاپی روی `q4` + تکمیل `ref-1` (`an`) و `ref-2` (`a`)، خطای عمدی `familys` روی `q5` (تشخیص دستوری نه املایی) و اصلاح به `families`، حل `q6` (`cities`)، چیدمان `q7` (`She has an orange bag.`) و `q8` (با کادر استدلال/اطمینان)، چرخهٔ ۶مرحله‌ای `old book / green umbrella / umbrella` (خطای عمدی `a` ← گام ۵ راهنمای متمرکز ← اصلاح به `an` ← `a` ← `an`)، بنر تکمیل و بازیابی ۳بخشی (`This is an orange.`، `an old car` و `There are two families.` با `۹ / ۹` تیک سبز)، و ماندگاری پس از بارگذاری مجدد (`تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن `g7-5-1`.
  - [x] بازبینی بصری ۵ اسکرین‌شات دسکتاپ روشن/تیره و موبایل `390×844`: اصلاح جای‌خالی پیشرو در گیومهٔ RTL پرسش تشخیصی ۲ برای خوانایی کامل bidi، تأیید `0` بک‌تیک خام، `0px` سرریز افقی، `0` خطای کنسول و `0` خطای صفحه، و پاک‌سازی کامل `.qa-tmp`.
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `g7-4-1` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) (خط ۸۱) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر ۴ قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی و راستی‌آزمایی نهایی قدم ۴ (`2026-12-15`):**
> - **ممیزی زندهٔ Playwright Chromium روی `http://localhost:3000/?book=grade-7&view=grammar`:** هر ۱۱ چک سرتاسری با **`۰` خطای کنسول**، **`۰` خطای صفحه** و **`0px` سرریز افقی** (در دسکتاپ `1440×900` تم روشن و تیره و موبایل `390×844`) پاس شدند.
> - **بازبینی بصری ۵ اسکرین‌شات (سپس پاک‌سازی `.qa-tmp`):** یک نکتهٔ جزئی bidi در `g7-4-1-diag-2` (قرارگیری `___` داخل گیومهٔ فارسی RTL) از روی اسکرین‌شات شناسایی و اصلاح شد؛ کارت بازآموزی ۳شاخه‌ای خالص LTR، گام ۵ راهنمای متمرکز چرخهٔ صفت پیش از اسم، نمای تم تیرهٔ تکمیل + بازیابی ۳بخشی با **`۹/۹` چک سبز** و **`۰` بک‌تیک خام**، و نمای موبایل `390×844` همگی سالم تأیید شدند.
> - **وضعیت پوشش:** درس ۴ پایه هفتم (`g7-4-1` و `g7-4-2`) به‌طور ۱۰۰٪ تکمیل شد (`۱۴ / ۲۱` مبحث پایه هفتم — پوشش ۱۰۰٪ درس‌های ۰ تا ۴؛ `۴۳` مبحث ثبت‌شده در کل سیستم). مبحث ثبت‌نشدهٔ بعدی پایه هفتم **`g7-5-1`** (`Always-Plural Pair Items` — اشیای دوقسمتی همیشه جمع) است.
