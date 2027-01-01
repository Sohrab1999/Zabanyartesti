# نقشهٔ راه اجرایی مبحث `[g7-3-1]` — اعداد اصلی و ترتیبی (`Cardinal & Ordinal Numbers`)

> **پایه / کتاب / درس:** پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۳ (صفحات ۶۰ و ۶۱ جزوه — **دهمین مبحث پایه هفتم `۱۰ / ۲۱`** و **اولین مبحث درس ۳**)  
> **شناسهٔ مبحث:** `g7-3-1` (کلید سراسری رجیستری: `grade-7:g7-3-1` — **سی‌ونهمین مبحث ثبت‌شده در کل سیستم**)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۴ (`2026-12-14`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۱، ردیف `g7-3-1`، خط ۷۸)*  
> - [`../grade-7__g7-0-1_to_g7-8-1.md`](../grade-7__g7-0-1_to_g7-8-1.md) *(خطوط ۵۸۵ تا ۶۵۲)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** زیرساخت کامل پایه هفتم و زیربرل‌های پایدار بخش دوم (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts`، `topics/grade-7-topics-part2.ts`، `grade-7-studio-guard.test.ts`) + تکمیل کامل ۹ مبحث پیشین پایه هفتم (`g7-0-1..g7-2-3` — پوشش ۱۰۰٪ درس‌های ۰، ۱ و ۲) و موتور تمرین و UI یکپارچهٔ ۳۸ مبحث پیشین  
> **وضعیت اجرا:** تکمیل‌شده و ممیزی‌شده در مرورگر زنده (`۴ / ۴` قدم تکمیل‌شده — ۱۴۰۵/۰۹/۲۴ / `2026-12-14`)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی یا بک‌اند اضافه نمی‌شود؛ ارزیابی چندگزینه‌ای، جای‌خالی حروفی با `acceptedAnswers` دقیق (با **اولویت خطای دستوری بر خطای املایی** روی `fourty`، `fiveth/twelveth/threeth/twoth`، `twenty and three` و `twenty three` بدون خط‌تیره)، مرتب‌سازی جملهٔ تاریخ، تشخیص ۴ کد خطا و بررسی ساختاری بازیابی ۲بخشی تاریخ و رتبه به‌صورت خالص در TypeScript انجام می‌شوند.
2. **دست‌نخوردگی کامل منابع کتاب، رفع زبانی نکتهٔ خط ۳۵۷ بدون تغییر منبع و پوشش تست‌های منبع درس ۳:**
   - فایل‌های `src/data/grade-7/grammar.ts` (خطوط ۳۴۲ تا ۳۷۴)، `src/data/grade-7/questions-lesson-3.ts`، `src/data/grade-7/book-meta.ts` و `src/data/grade-7/quiz-seed.ts` به هیچ وجه تغییر داده نمی‌شوند.
   - **اصلاح تعبیر آموزشی بدون دست‌کاری منبع:** در خط ۳۵۷ جزوه عبارت «به صورت مجذور ده» به‌جای «مضرب ده» آمده است؛ فایل منبع دست‌نخورده می‌ماند و در تمام توضیحات، راهنمایی‌ها و کارت بازآموزیِ سیستم تمرین از تعبیر دقیق و سادهٔ «ده‌تایی‌ها (`twenty, thirty, forty...`)» استفاده می‌شود.
   - **وضعیت کفایت منبع و برچسب‌گذاری صادقانه:** مبحث `g7-3-1` در صفحات ۶۰ و ۶۱ جزوه دارای ۱ متن توضیحی، ۲ نکته و ۳ مثال عینی (`21 = twenty-one`، `22 = twenty-two`، `23 = twenty-three` به همراه `first, second, third` و پسوند `-th`) با `origin: "textbook"` است. مثال‌های تکمیلی سند بالادستی (`1st = first`, `2nd = second`, `3rd = third`, `5th = fifth`, `12th = twelfth`, `21st = twenty-first`, `40 = forty`) با `origin: "supplementary"` برچسب‌گذاری می‌شوند.
   - **پوشش تست‌های مرتبط با `g7-3-1` در درس ۳ (`src/data/grade-7/questions-lesson-3.ts`):**
     - خط ۱۱ و ۱۲: پسوند `-teen` در `Nineteen` و `Sixteen` (تمایز `-teen` از `-ty`)
     - خط ۱۴: `«۴۱» به حروف انگلیسی کدام است؟` (`forty-one`)
     - خط ۱۵: `«۲۰» به حروف انگلیسی کدام است؟` (`twenty`)
     - خط ۳۸: `«سوم» به انگلیسی کدام است؟` (`third`)
     - خط ۳۹: `در کدام جمله از عدد ترتیبی (ordinal) استفاده شده است؟` (`My birthday is on the third of May.`)
3. **بهره‌برداری صفر‌تغییر از UI، فایل‌های هسته و حتی سه فایل اصلی قفل‌شدهٔ پایه هفتم:**
   - هیچ تغییری در `src/components/book/grammar/*`، `types.ts`، `normalizer.ts`، `evaluator.ts`، `retrieval-target-types.ts`، `retrieval-dispatch.ts`، `registry.ts` و سه فایل اصلی قفل‌شدهٔ پایه هفتم (`retrieval-target-types-grade-7.ts`، `retrieval-grade-7.ts`، `topics/grade-7-topics.ts`) اعمال نمی‌شود.
   - تمام ثبت‌های `g7-3-1` صرفاً در سه زیربرل `part2` (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts` و `topics/grade-7-topics-part2.ts`) انجام می‌شوند.
   - **قانون خلوص LTR، کادر استدلال/اطمینان و پاکیزگی RTL:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn`، `rightFormulaEn`، `generalEn` و `specialEn` صرفاً شامل عبارت‌های خالص انگلیسی/ASCII خواهند بود؛ برای نمایش کادر «بررسی اختیاری استدلال و اطمینان» دقیقاً از `reasoningQuestionFa` و `reasoningChoicesFa` (مطابق قرارداد `feedback-and-reasoning.tsx`) استفاده می‌شود؛ هیچ بک‌تیک خام `` ` `` در متن‌های فارسی قرار نمی‌گیرد و هیچ جای‌خالی پیشرو (`___`) درون گیومهٔ فارسیِ RTL قرار داده نمی‌شود.
4. **پوشش کامل ۴ کد خطای اختصاصی سند بالادستی (با اولویت خطای دستوری بر خطای املایی) + مسیر پاسخ مبهم ایمن:**
   - `g7-3-1-cardinal-vs-ordinal`: استفاده از عدد اصلی به‌جای ترتیبی در رتبه/تاریخ (`the one day`، `the three student`، `thirty-three` به‌جای `thirty-third`) یا بالعکس.
   - `g7-3-1-and-in-two-digit`: افزودن `and` بین دهگان و یکان (`twenty and one`، `twenty and three`، `forty and one`) یا حذف خط‌تیره با فاصلهٔ خالی (`twenty three`، `twenty first` ← تذکر نگارشی خط‌تیره مطابق سند).
   - `g7-3-1-regularized-ordinal`: ساختن شکل‌های قیاسی غلط (`oneth`, `twoth`, `threeth`, `fiveth`, `twelveth`, `twenty-twoth`, `thirty-threeth`) یا ترتیبی‌کردن دهگان (`twentieth-first`, `twentieth-two`, `thirtieth-third`).
   - `g7-3-1-teen-ty-confusion`: جابه‌جایی `-teen` و `-ty` (`fourteen/forty`, `fifteen/fifty`, `thirteen/thirty`, `twenteen`) یا نوشتن `fourty` / `fourty-one` (ثبت صریح در `itemErrorRules` تا پیش از Levenshtein به‌عنوان `grammar-error` تشخیص داده شود نه `spelling-mistake`).
   - هر ورودی متنی غیرقابل‌تطبیق، بدون برچسب‌گذاری غلط به مسیر امن `ambiguousFallbackFa` (تشخیص اصلی یا ترتیبی بودن عدد و سپس بررسی جداگانهٔ دهگان و یکان) هدایت می‌شود.
5. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام) و انتقال گارد ایزولاسیون به `g7-3-2`:**
   - هیچ فایل جدید یا ویرایش‌شده‌ای نباید از `۱۹۰` خط خام عبور کند.
   - با ثبت رسمی `grade-7:g7-3-1` (اولین مبحث درس ۳ پایه هفتم)، کلید بررسی ایزولاسیون مبحث ثبت‌نشدهٔ بعدی در `g7-0-1.test.ts`..`g7-2-3.test.ts` و `grade-7-studio-guard.test.ts` از `g7-3-1` به **`g7-3-2`** (`اعشار، کسر و درصد`) منتقل می‌شود.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types-grade-7-part2.ts          (قدم ۱ — ویرایش کمینه: افزودن ۲ حالت هدف بازیابی g7-3-1-*؛ ≤ 30 خط)
    ├── cardinal-ordinal-numbers.ts                      (قدم ۱ — ایجاد: ثابت‌های ۳ مثال ص ۶۱، تشخیص ۴ کد خطای g7-3-1 و تحلیلگر بازیابی ۲بخشی تاریخ/رتبه؛ ≤ 145 خط)
    ├── retrieval-cardinal-ordinal-numbers.ts            (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی g7-3-1 [تاریخ مرکب + عبارت رتبه]؛ ≤ 155 خط)
    ├── retrieval-grade-7-part2.ts                       (قدم ۱ — ویرایش کمینه: ثبت ["g7-3-1-", checkCardinalOrdinalRetrievalSentence]؛ ≤ 35 خط)
    ├── topics/
    │   ├── grade-7-topics-part2.ts                      (قدم ۲ — ویرایش کمینه: ثبت G7_3_1_TOPIC [۱۰ / ۲۱]؛ ≤ 30 خط)
    │   ├── g7-3-1-special-case.ts                       (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای استثنای منبع خط ۳۷۱ — first/second/third در 21st/22nd/23rd در برابر 11th/12th/13th؛ ≤ 125 خط)
    │   ├── g7-3-1-rules.ts                              (قدم ۲ — ایجاد: ۴ کد خطای g7-3-1 با نردبان ۳پله‌ای و بستهٔ بازآموزی جدول 1st–12th و 21st–23rd با خلوص LTR؛ ≤ 155 خط)
    │   ├── g7-3-1-items.ts                              (قدم ۲ — ایجاد: ۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب [mcq, fill-blank, word-order] با پوشش تست‌های منبع L3 و استدلال/اطمینان؛ ≤ 175 خط)
    │   ├── g7-3-1-extra-items.ts                        (قدم ۲ — ایجاد: ۲ تمرین تقویتی کوتاه پس از بازآموزی [twelfth, twenty-first] + ۲ تمرین انتقالی [forty و تست خط ۳۹ L3]؛ ≤ 105 خط)
    │   └── g7-3-1.ts                                    (قدم ۲ — ایجاد: متادیتا، پیش‌نیاز g7-0-1، تشخیصی ۲سؤالی، ۳ مثال منبع + ۴ تکمیلی، مسیر ابهام و بازیابی ۲بخشی؛ ≤ 125 خط)
    └── __tests__/
        ├── cardinal-ordinal-numbers-retrieval.test.ts   (قدم ۱ — ایجاد: تست ۳ مثال ص ۶۱، هر ۴ تشخیص‌گر خطا، بازیابی ۲بخشی از طریق دیسپچر grade-7 و سقف خطوط؛ ≤ 165 خط)
        ├── g7-0-1.test.ts .. g7-2-3.test.ts             (قدم ۲ — ویرایش ۱خطی: انتقال کلید ایزولاسیون از g7-3-1 به g7-3-2؛ هرکدام ≤ 185 خط)
        ├── g7-3-1.test.ts                               (قدم ۲ — ایجاد: تست رجیستری ۳۹ مبحث، انطباق ص ۶۱ و تست‌های L3، اولویت دستوری بر املایی روی fourty/threeth/twenty three، بازآموزی، چرخهٔ ۶مرحله‌ای، نشست کامل و سقف خطوط؛ ≤ 185 خط)
        └── grade-7-studio-guard.test.ts                 (قدم ۳ — ویرایش کمینه: ثبت g7-0-1..g7-3-1، انتقال ایزولاسیون به g7-3-2 و افزودن سقف خطوط کل فایل‌های g7-3-1؛ ≤ 175 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | تحلیلگر خالص اعداد اصلی و ترتیبی (`cardinal-ordinal-numbers.ts`)، بررسی‌کنندهٔ بازیابی ۲بخشی `g7-3-1` و ثبت در زیربرل‌های `part2` | Domain / Pure Logic | `cardinal-ordinal-numbers.ts`, `retrieval-cardinal-ordinal-numbers.ts`, ویرایش کمینهٔ `*-part2.ts` + تست واحد | تکمیل `g7-2-3` و زیربرل‌های `part2` | تکمیل و ممیزی شد ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `grade-7:g7-3-1` (پوشش تست‌های منبع L3 + اولویت دستوری بر املایی روی `fourty / threeth / twenty three`) و ثبت در `grade-7-topics-part2.ts` | Content / Data | `g7-3-1-special-case.ts`, `rules`, `items`, `extra-items`, `g7-3-1.ts`, ویرایش `grade-7-topics-part2.ts` + تست واحد | قدم ۱ | تکمیل و ممیزی شد ✅ |
| **قدم ۳** | به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`grade-7-studio-guard.test.ts`) بدون تغییر UI | Integration / Guard | `grade-7-studio-guard.test.ts` (استقلال `g7-0-1..g7-3-1`، ایزولاسیون `g7-3-2` و کنترل خطوط فایل‌های `g7-3-1`) + راستی‌آزمایی تمام تست‌ها | قدم ۱ و ۲ | تکمیل و ممیزی شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره، موبایل و ایزولاسیون `g7-3-2`) و تیک سند جامع | QA / Verification | ممیزی زندهٔ کرومیوم روی `/?book=grade-7&view=grammar` (`g7-3-1` و `g7-3-2`)، `0px` سرریز، `eslint`، و تیک ردیف `g7-3-1` در سند جامع | قدم ۳ | تکمیل و ممیزی شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** تحلیلگر `Cardinal & Ordinal Numbers`، بازیابی ۲بخشی `g7-3-1` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `grade-7:g7-3-1` و ثبت در `grade-7-topics-part2` (`Content & Registry`)
- [x] **قدم ۳:** به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: تحلیلگر `Cardinal & Ordinal Numbers`، بازیابی ۲بخشی `g7-3-1` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)

**هدف:** ساخت ماژول تحلیلگر خالص اعداد اصلی و ترتیبی صفحات ۶۰ و ۶۱ (`cardinal-ordinal-numbers.ts`) با تشخیص دقیق هر ۴ کد خطای اختصاصی (`cardinal-vs-ordinal`، `and-in-two-digit`، `regularized-ordinal` و `teen-ty-confusion`)، پیاده‌سازی بررسی‌کنندهٔ آفلاین تمرین بازیابی ۲بخشی تاریخ مرکب و رتبه (`retrieval-cardinal-ordinal-numbers.ts`) و اتصال کمینه در زیربرل‌های `part2` بدون هیچ دست‌کاری در سه فایل قفل‌شدهٔ پایه هفتم و بدون وابستگی به React/DOM.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts` *(۱۷ خط `split` / ۱۶ خط `wc -l` ≤ ۳۰)*
  - افزودن ۲ حالت هدف بازیابی `g7-3-1` به `Grade7Part2RetrievalTargetTense`:
    `"g7-3-1-compound-ordinal-date" | "g7-3-1-rank-ordinal-phrase"`.
- [x] **ایجاد:** `src/lib/grammar-practice/cardinal-ordinal-numbers.ts` *(۱۴۲ خط `split` / ۱۴۱ خط `wc -l` ≤ ۱۴۵)*
  - ثابت‌های خالص منبع (منطبق با `src/data/grade-7/grammar.ts` خطوط ۳۶۳–۳۶۵):
    - `TEXTBOOK_TWO_DIGIT_EXAMPLES`:
      1. `{ en: "21 = twenty-one", fa: "بیست و یک" }`
      2. `{ en: "22 = twenty-two", fa: "بیست و دو" }`
      3. `{ en: "23 = twenty-three", fa: "بیست و سه" }`
  - توابع تشخیص خالص برای هر ۴ کد خطا:
    - `detectCardinalInOrdinalContextError(text)` (`g7-3-1-cardinal-vs-ordinal`)
    - `detectAndOrMissingHyphenTwoDigitError(text)` (`g7-3-1-and-in-two-digit`)
    - `detectRegularizedOrdinalError(text)` (`g7-3-1-regularized-ordinal`)
    - `detectTeenTyConfusionError(text)` (`g7-3-1-teen-ty-confusion`)
  - تحلیلگرهای بازیابی ۲بخشی: `analyzeCompoundOrdinalDatePhrase` و `analyzeRankOrdinalPhrase`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-cardinal-ordinal-numbers.ts` *(۱۴۴ خط `split` / ۱۴۳ خط `wc -l` ≤ ۱۵۵)*
  - تابع خالص `checkCardinalOrdinalRetrievalSentence` با ۳ چک برای هر محور (`g7-3-1-compound-ordinal-date` و `g7-3-1-rank-ordinal-phrase`).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-7-part2.ts` *(۲۲ خط `split` / ۲۱ خط `wc -l` ≤ ۳۵)*
  - ایمپورت `checkCardinalOrdinalRetrievalSentence` و افزودن `["g7-3-1-", checkCardinalOrdinalRetrievalSentence]`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/cardinal-ordinal-numbers-retrieval.test.ts` *(۱۳۵ خط `split` / ۱۳۴ خط `wc -l` ≤ ۱۶۵)*

**معیار پذیرش قدم ۱:**
- [x] تمام ۴ تست واحد `cardinal-ordinal-numbers-retrieval.test.ts` در کنار کل مجموعهٔ تست‌ها (`۳۹۴ / ۳۹۴`) ۱۰۰٪ سبز شدند.
- [x] هیچ فایلی از سقف خود و `۱۹۰` خط عبور نکرد، سه فایل قفل‌شدهٔ پایه هفتم دست‌نخورده ماندند (`retrieval-target-types-grade-7.ts: 17`, `retrieval-grade-7.ts: 32`) و `eslint` با `۰` خطا و `۰` هشدار عبور کرد.

> **نتیجهٔ ممیزی قدم ۱ (`2026-12-14`):**  
> - **تطابق عینی منبع و ۴ تشخیص‌گر خطا:** `TEXTBOOK_TWO_DIGIT_EXAMPLES` دقیقاً با خطوط ۳۶۳–۳۶۵ `src/data/grade-7/grammar.ts` تطبیق داده شد؛ هر ۴ تابع تشخیص خطا (`cardinal-vs-ordinal`، `and-in-two-digit`، `regularized-ordinal` و `teen-ty-confusion`) روی تمام موارد مثبت و منفی بدون مثبت کاذب سبز شدند.  
> - **بازیابی ۲بخشی آفلاین:** مسیر دیسپچر `grade-7` ← `retrieval-grade-7-part2.ts` هر دو محور تاریخ مرکب (`the thirty-first day`, `the twenty-first of May` — ۳/۳ چک سبز) و رتبه پایه (`the fifth student`, `the twelfth page` — ۳/۳ چک سبز) را با `۰` بک‌تیک خام راستی‌آزمایی کرد.  
> - **سقف خطوط و خلوص TypeScript:** `retrieval-target-types-grade-7-part2.ts` (`16`), `cardinal-ordinal-numbers.ts` (`141`), `retrieval-cardinal-ordinal-numbers.ts` (`143`), `retrieval-grade-7-part2.ts` (`21`), `cardinal-ordinal-numbers-retrieval.test.ts` (`134`)؛ صفر ایمپورت React/DOM؛ `eslint`: `0` خطا / `0` هشدار.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `grade-7:g7-3-1` و ثبت در `grade-7-topics-part2` (`Content & Registry`)

**هدف:** تدوین کامل بستهٔ تمرینی مبحث `grade-7:g7-3-1` مطابق تمام بندهای سند بالادستی، صفحات ۶۰ و ۶۱ جزوه و تست‌های مرتبط در درس ۳ (`questions-lesson-3.ts` خطوط ۱۱، ۱۲، ۱۴، ۱۵، ۳۸ و ۳۹) — شامل تشخیصی ۲سؤالی، ۳ مثال عینی منبع + ۴ مثال تکمیلی، هر ۴ کد خطای اختصاصی با نردبان ۳پله‌ای و اولویت خطای دستوری بر املایی (روی `fourty`، `threeth/fiveth/twelveth` و `twenty three` بدون خط‌تیره)، چرخهٔ ۶مرحله‌ای استثنای منبع خط ۳۷۱ (`first, second, third` در `21st, 22nd, 23rd` در برابر `11th, 12th, 13th`)، کارت بازآموزی جدول `1st–12th` و الگوی `21st–23rd` (با خلوص کامل LTR)، ۸ تمرین مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با کادر استدلال/اطمینان (`reasoningQuestionFa` + `reasoningChoicesFa`)، تمرین‌های تقویتی/انتقالی و بازیابی ۲بخشی — و ثبت در `grade-7-topics-part2.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-3-1-special-case.ts` *(۱۰۷ خط `split` / ۱۰۶ خط `wc -l` ≤ ۱۲۵)* — چرخهٔ ۶مرحله‌ای استثنای منبع خط ۳۷۱ (`first, second, third` در `21st, 22nd, 23rd` در برابر `11th, 12th, 13th`) شامل `diagnosticItem` (`22nd`)، `focusedHintFa` و ۲ تمرین تثبیت (`33rd` و جفت `12th / 31st`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-3-1-rules.ts` *(۱۲۳ خط `split` / ۱۲۲ خط `wc -l` ≤ ۱۵۵)* — ۴ کد خطا با نردبان ۳پله‌ای، تعبیر دقیق «ده‌تایی‌ها» به‌جای خطای واژگانی خط ۳۵۷ منبع و بستهٔ بازآموزی `1st–12th` و `21st–23rd` با خلوص کامل LTR.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-3-1-items.ts` *(۱۳۶ خط `split` / ۱۳۵ خط `wc -l` ≤ ۱۷۵)* — ۸ تمرین اصلی در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش تست‌های منبع درس ۳، اولویت خطای دستوری بر املایی و کادر استدلال/اطمینان روی `q7`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-3-1-extra-items.ts` *(۸۰ خط `split` / ۷۹ خط `wc -l` ≤ ۱۰۵)* — ۲ تمرین تقویتی (`ref-1: twelfth`، `ref-2: twenty-first`) + ۲ تمرین انتقالی (`tr-1: forty` با اولویت `fourty`، `tr-2`: تست خط ۳۹ درس ۳ با کادر استدلال/اطمینان).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-3-1.ts` *(۱۱۷ خط `split` / ۱۱۶ خط `wc -l` ≤ ۱۲۵)* — متادیتا، پیش‌نیاز `g7-0-1`، تشخیصی ۲سؤالی، ۳ مثال عینی منبع + ۴ تکمیلی، مسیر ابهام امن و بازیابی ۲بخشی.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-7-topics-part2.ts` *(۱۷ خط `split` / ۱۶ خط `wc -l` ≤ ۳۰)* — ثبت `G7_3_1_TOPIC` (مجموع ۴۰ مبحث در رجیستری و ۱۱ / ۲۱ پایه هفتم با احتساب `g7-4-2`).
- [x] **ویرایش ۱خطی:** `src/lib/grammar-practice/__tests__/g7-0-1.test.ts` تا `g7-2-3.test.ts` و `g7-4-2.test.ts` — انتقال کلید ایزولاسیون مبحث ثبت‌نشده از `g7-3-1` به `g7-3-2`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g7-3-1.test.ts` *(۱۷۷ خط `split` / ۱۷۶ خط `wc -l` ≤ ۱۸۵)* — آزمون کامل رجیستری (`40` مبحث)، تطابق منبع و تست‌های درس ۳، اولویت خطای دستوری بر املایی، خلوص LTR و `۰` بک‌تیک خام، کادر استدلال/اطمینان، نشست کامل و سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] تمام ۴ تست جامع `g7-3-1.test.ts` در کنار کل مجموعه (`۳۹۴ / ۳۹۴`) ۱۰۰٪ سبز شدند.
- [x] تمام فایل‌ها زیر سقف `۱۹۰` خط قرار گرفتند، `topics/grade-7-topics.ts` دست‌نخورده ماند (`۱۵` خط `wc -l` / `۱۶` خط `split` ≤ ۲۰) و `src/data/grade-7/*`، `src/components/book/grammar/*` و فایل‌های هسته کاملاً دست‌نخورده ماندند.

> **نتیجهٔ ممیزی قدم ۲ (`2026-12-14`):**  
> - **پوشش منبع و کیفیت زبانی:** ۳ مثال عینی ص ۶۱ (`textbook`) + ۴ مثال تکمیلی (`supplementary`)، پوشش ۶ تست مرتبط درس ۳، حذف کامل عبارت «مجذور ده» به سود تعبیر دقیق «ده‌تایی‌ها» بدون دست‌کاری منبع، `۰` بک‌تیک خام و خلوص ۱۰۰٪ LTR در تمام فرمول‌های بازآموزی و مقایسه.  
> - **اولویت خطای دستوری بر املایی:** `twenty and three` و `twenty three` (`g7-3-1-and-in-two-digit`)، `threeth` و `thirty-threeth` و `twentieth-first` (`g7-3-1-regularized-ordinal`)، `fourty` (`g7-3-1-teen-ty-confusion` نه `spelling-mistake`) و `thirty-three` (`g7-3-1-cardinal-vs-ordinal`) پیش از Levenshtein تشخیص داده شدند؛ ورودی نامرتبط `"banana"` به مسیر امن `ambiguous` رفت.  
> - **نشست کامل و خطوط:** عبور کامل از تشخیصی ۲سؤالی ← بازآموزی جدول `1st–12th` و `21st–23rd` ← ۲ تمرین تقویتی ← تمام ۳ قالب (`mcq`, `fill-blank`, `word-order`) ← چرخهٔ ۶مرحله‌ای استثنای `21st/22nd/23rd` (شامل گام ۵) ← بازیابی ۲بخشی؛ تمام فایل‌ها زیر سقف اختصاصی (`79..176` خط `wc -l`) و `eslint`: `0` خطا.

---

### قدم ۳: به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`Integration Guard`)

**هدف:** بدون هیچ تغییری در کامپوننت‌های UI و بدون دست‌کاری `grammar-studio-upgrade.test.ts`، به‌روزرسانی `grade-7-studio-guard.test.ts` برای قفل‌کردن ثبت `g7-0-1..g7-3-1` (`۱۰ / ۲۱` پایه هفتم)، استقلال ذخیره‌سازی `practiceProgressByBook["grade-7"]["g7-3-1"]` از مباحث پیشین و سایر پایه‌ها و `completedByBook`، ایزولاسیون `grade-7:g7-3-2` و `grade-8:g8-0-1`، و کنترل خودکار سقف خطوط و خلوص TypeScript برای تمام فایل‌های `g7-3-1`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/__tests__/grade-7-studio-guard.test.ts` *(۱۵۸ خط `split` / ۱۵۷ خط `wc -l` ≤ ۱۷۵)*
  - تأیید ثبت `g7-0-1..g7-3-1` و `g7-4-2` (`۱۱ / ۲۱` پایه هفتم) و انتقال ایزولاسیون به `grade-7:g7-3-2`، `grade-8:g8-0-1` و `collocations:colloc-g-1`.
  - آزمون استقلال رکورد `practiceProgressByBook["grade-7"]["g7-3-1"]` از `g7-0-1..g7-2-3`، `g7-4-2`، پایه‌های دهم تا دوازدهم و `completedByBook["grade-7"]`.
  - افزودن تمام فایل‌های جدید `g7-3-1` به گارد خودکار سقف خطوط خام (`≤ cap && ≤ ۱۹۰`) و نبود ایمپورت `react` / `document` / `window`.

**معیار پذیرش قدم ۳:**
- [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`۳۹۴ / ۳۹۴`) با `۰` شکست.
- [x] اجرای `eslint` روی تمام فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار، بدون تغییر در UI و منابع کتاب.

> **نتیجهٔ ممیزی قدم ۳ (`2026-12-14`):**  
> - **اجرای کل تست‌های واحد:** `npx tsx --test src/lib/grammar-studio-upgrade.test.ts src/lib/grammar-practice/__tests__/*.test.ts` ← **`۳۹۴ / ۳۹۴` موفق (`0` شکست)**؛ `src/lib/grammar-studio-upgrade.test.ts` دقیقاً دست‌نخورده (`۱۸۵` خط).  
> - **ایزولاسیون و سقف خطوط:** استقلال استور `g7-3-1`، ایزولاسیون `g7-3-2`، سقف خطوط تمام فایل‌های پایه هفتم و خلوص TypeScript (صفر React/DOM) تأیید شد؛ `grade-7-studio-guard.test.ts` برابر `۱۵۷` خط `wc -l` (`≤ ۱۷۵`) و `eslint`: `0` خطا / `0` هشدار.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری اولین مبحث درس ۳ پایه هفتم (`grade-7:g7-3-1`) در مرورگر واقعی کرومیوم (دسکتاپ تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق بازآموزی جدول `1st–12th` و `21st–23rd`، اولویت خطای دستوری بر املایی در جای‌خالی (`twenty three` بدون خط‌تیره و `threeth` به‌جای `third`)، کادر استدلال/اطمینان، مرتب‌سازی `My birthday is on the third of May.`، چرخهٔ ۶مرحله‌ای استثنای `21st/22nd/23rd` (شامل گام ۵)، بازیابی ۲بخشی تاریخ و رتبه (`the thirty-first day` + `the fifth student`)، ماندگاری پیشرفت پس از بارگذاری مجدد (`تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-3-2`، سپس تیک‌زدن سند جامع و ثبت گزارش‌های ممیزی.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام تست‌های واحد در `src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts` (`۳۹۴ / ۳۹۴` سبز).
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های جدید و دست‌نخوردگی کامل `src/data/grade-7/*` و `src/components/book/grammar/*`.
  - [x] اجرای `eslint` با `۰` خطا و `۰` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (دسکتاپ `1440×900` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-7&view=grammar` ← تأیید نمایش شمارنده‌های `مطالعه: ۰/۲۱` و `تمرین: ۰/۲۱` و ایزوله‌بودن کامل `g7-3-2` (`0` پنل تمرین ساختاریافته روی `g7-3-2`).
  - [x] انتخاب `g7-3-1` (`اعداد اصلی و ترتیبی`) و عبور کامل از جریان `[data-grammar-practice-panel="g7-3-1"]`:
    - بررسی تشخیصی ۲سؤالی آغازین (`three` و `twenty-one`) ← ورود به تمرین‌ها.
    - حل `q1..q3` و ایجاد ۲ خطای پیاپی روی `q4` (`fiveth` و `fifthth`) ← فعال‌سازی **کارت بازآموزی جدول `1st–12th` و `21st–23rd`** ← تکمیل `ref-1` (`twelfth`) و `ref-2` (`twenty-first`) ← حل `q4` (`fifth`) ← آزمون خطای عمدی `twenty three` روی `q5` (بازخورد خطای دستوری خط‌تیره/`and`) و سپس `twenty-three` ← آزمون خطای عمدی `threeth` روی `q6` (بازخورد خطای دستوری بی‌قاعده‌ها) و سپس `third` ← حل `q7` (`two / second` + کادر «بررسی اختیاری استدلال و اطمینان») و `q8` (چیدمان `My birthday is on the third of May.`).
    - عبور از چرخهٔ ۶مرحله‌ای استثنای `21st/22nd/23rd` (خطای عمدی `twenty-twoth` ← گام ۵ راهنمای متمرکز ← اصلاح به `twenty-second` ← تکمیل `sc1-c1` با `thirty-third` و `sc1-c2` با `twelfth / thirty-first`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` و بررسی آفلاین بازیابی ۲بخشی (**`6 / 6`** چک سبز برای `the thirty-first day` و `the fifth student`).
    - بررسی ماندگاری در برگهٔ تازهٔ مرورگر با اشتراک `localStorage`: تأیید `تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`، تیک دوگانه روی `اعداد اصلی و ترتیبی` و ایزوله‌ماندن کامل `g7-3-2`.
  - [x] بازبینی بصری ۵ اسکرین‌شات دسکتاپ روشن/تیره (`1440×900`) و موبایل (`390×844`): خوانایی کامل فارسی RTL و انگلیسی خالص LTR (بدون بک‌تیک خام)، `0px` سرریز افقی و `0` خطای کنسول/صفحه + پاک‌سازی کامل پوشهٔ موقت `.qa-tmp`.
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `g7-3-1` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) (خط ۷۸) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی نهایی قدم ۴ (`2026-12-14`):**  
> - **آزمون زندهٔ Playwright Chromium:** اجرای سرتاسری روی `http://localhost:3000/?book=grade-7&view=grammar` در دسکتاپ روشن (`1440×900`)، دسکتاپ تیره (`1440×900`) و موبایل (`390×844`) با **`0` خطای کنسول**، **`0` خطای صفحه**، **`0px` سرریز افقی** و **`0` بک‌تیک خام**.  
> - **نتایج کلیدی تعاملی:** ایزولاسیون کامل `g7-3-2` (`0` پنل پیش و پس از تکمیل `g7-3-1`)؛ فعال‌سازی کارت بازآموزی `1st–12th` و `21st–23rd` با فرمول‌های خالص LTR؛ اولویت خطای دستوری بر املایی در جای‌خالی روی `twenty three` و `threeth`؛ نمایش کادر «بررسی اختیاری استدلال و اطمینان» روی `q7`؛ تکمیل چیدمان `My birthday is on the third of May.`؛ عبور کامل از گام‌های ۱ تا ۶ مورد ویژه (شامل گام ۵)؛ **`6 / 6`** چک سبز بازیابی ۲بخشی (`the thirty-first day` + `the fifth student`)؛ و ماندگاری `تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`.  
> - **اسناد و پاک‌سازی:** ردیف `g7-3-1` در `grammar-teaching-system-master-plan.md` تیک خورد، تمام گزارش‌های ممیزی قدم‌های ۱ تا ۴ ثبت شدند و پوشهٔ موقت `.qa-tmp` حذف شد. مبحث ثبت‌نشدهٔ بعدی پایه هفتم **`g7-3-2`** (`اعشار، کسر و درصد`) است.
