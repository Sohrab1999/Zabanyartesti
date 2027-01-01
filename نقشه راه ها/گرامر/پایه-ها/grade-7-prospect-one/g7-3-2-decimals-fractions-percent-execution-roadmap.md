# نقشهٔ راه اجرایی مبحث `[g7-3-2]` — اعشار، کسر و درصد (`Decimals, Fractions & Percent`)

> **پایه / کتاب / درس:** پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۳ (صفحات ۶۱ و ۶۲ جزوه — **یازدهمین مبحث پایه هفتم `۱۱ / ۲۱`** و **دومین مبحث درس ۳**)  
> **شناسهٔ مبحث:** `g7-3-2` (کلید سراسری رجیستری: `grade-7:g7-3-2` — **چهلمین مبحث ثبت‌شده در کل سیستم**)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۴ (`2026-12-14`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۱، ردیف `g7-3-2`، خط ۷۹)*  
> - [`../grade-7__g7-0-1_to_g7-8-1.md`](../grade-7__g7-0-1_to_g7-8-1.md) *(خطوط ۶۵۳ تا ۷۱۳)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** زیرساخت کامل پایه هفتم و زیربرل‌های پایدار بخش دوم (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts`، `topics/grade-7-topics-part2.ts`، `grade-7-studio-guard.test.ts`) + تکمیل کامل ۱۰ مبحث پیشین پایه هفتم (`g7-0-1..g7-3-1` به‌ویژه پیش‌نیاز مستقیم `g7-3-1`) و موتور تمرین و UI یکپارچهٔ ۳۹ مبحث پیشین  
> **وضعیت اجرا:** تکمیل و راستی‌آزمایی‌شده (`۴ / ۴` قدم تکمیل‌شده — ۱۴۰۵/۰۹/۲۴)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی یا بک‌اند اضافه نمی‌شود؛ ارزیابی چندگزینه‌ای، جای‌خالی کلیدواژه‌ای/عبارتی (با **اولویت خطای دستوری بر خطای املایی** و **پذیرش دوگانهٔ شکل چاپی منبع و شکل معیار جمع** برای کسرهای با صورت بزرگ‌تر از ۱)، مرتب‌سازی خوانش درصد اعشاری، تشخیص ۳ کد خطا و بررسی ساختاری بازیابی ۳بخشی (اعشار، کسر و درصد) به‌صورت خالص در TypeScript انجام می‌شوند.
2. **دست‌نخوردگی کامل منابع کتاب، پذیرش دوگانهٔ کسرهای `3/4` و `5/6` و پوشش کامل جداول صفحات ۶۱ و ۶۲:**
   - فایل‌های `src/data/grade-7/grammar.ts` (خطوط ۳۷۶ تا ۴۱۹)، `src/data/grade-7/questions-lesson-3.ts`، `src/data/grade-7/book-meta.ts` و `src/data/grade-7/quiz-seed.ts` به هیچ وجه تغییر داده نمی‌شوند.
   - **وضعیت کفایت منبع و نکتهٔ معیار کسرها بدون دست‌کاری منبع:** در `src/data/grade-7/grammar.ts` (خطوط ۴۰۱–۴۰۲)، کسرهای `3/4` و `5/6` بدون `-s` جمع (`three fourth` و `five sixth`) چاپ شده‌اند، در حالی که در انگلیسی معیار وقتی صورت بزرگ‌تر از ۱ باشد مخرج `-s` می‌گیرد (`three fourths / three quarters` و `five sixths`). بدون هیچ تغییری در فایل منبع، در `acceptedAnswers` و تحلیلگر بازیابی **هر دو شکل** (صورت چاپی منبع و صورت استاندارد جمع) پذیرفته می‌شوند و شکل معیار با برچسب نکتهٔ تکمیلی معرفی می‌گردد.
   - **پوشش کامل هر ۳ بلوک منبع صفحات ۶۱ و ۶۲ (`src/data/grade-7/grammar.ts` خطوط ۳۹۲ تا ۴۱۵):**
     - اعشار: `0.05 = naught point zero five / point oh five` (همراه با مثال‌های تکمیلی `2.14 = two point one four` و `0.5 = zero/naught point five` و `1.08 = one point zero/oh eight`)
     - جدول کسرها: `1/3 = one third`، `3/4 = three fourth (three fourths / three quarters)`، `5/6 = five sixth (five sixths)`، `1/2 = one half`
     - جدول درصدها: `5% = five percent`، `25% = twenty-five percent`، `36.25% = thirty-six point two five percent`، `100% = one hundred percent`، `400% = four hundred percent` (به همراه مثال‌های تکمیلی `50%`، `75%` و `12.45%`)
3. **بهره‌برداری صفر‌تغییر از UI، فایل‌های هسته و حتی سه فایل اصلی قفل‌شدهٔ پایه هفتم:**
   - هیچ تغییری در `src/components/book/grammar/*`، `types.ts`، `normalizer.ts`، `evaluator.ts`، `retrieval-target-types.ts`، `retrieval-dispatch.ts`، `registry.ts` و سه فایل اصلی قفل‌شدهٔ پایه هفتم (`retrieval-target-types-grade-7.ts`، `retrieval-grade-7.ts`، `topics/grade-7-topics.ts`) اعمال نمی‌شود.
   - تمام ثبت‌های `g7-3-2` صرفاً در سه زیربرل `part2` (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts` و `topics/grade-7-topics-part2.ts`) انجام می‌شوند.
   - **قانون خلوص LTR، کادر استدلال/اطمینان و پاکیزگی RTL:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn`، `rightFormulaEn`، `generalEn` و `specialEn` صرفاً شامل عبارت‌های خالص انگلیسی/ASCII خواهند بود؛ برای نمایش کادر «بررسی اختیاری استدلال و اطمینان» دقیقاً از `reasoningQuestionFa` و `reasoningChoicesFa` (مطابق قرارداد `feedback-and-reasoning.tsx`) استفاده می‌شود؛ هیچ بک‌تیک خام `` ` `` در متن‌های فارسی قرار نمی‌گیرد و هیچ جای‌خالی پیشرو (`___`) درون گیومهٔ فارسیِ RTL قرار داده نمی‌شود.
4. **پوشش کامل ۳ کد خطای اختصاصی سند بالادستی (با اولویت خطای دستوری بر خطای املایی) + مسیر پاسخ مبهم ایمن:**
   - `g7-3-2-decimal-as-whole-number`: خواندن ارقام پس از ممیز (`point`) به‌صورت عدد دورقمی/کامل (`thirty-six point twenty-five`، `two point fourteen`، `zero point fifty`، `one point eighteen`).
   - `g7-3-2-fraction-both-cardinal`: خواندن مخرج کسر با عدد اصلی (`one three`، `three four`، `five six`، `one two`) یا به‌کار بردن `one second` به‌جای استثنای `one half` برای `1/2`.
   - `g7-3-2-percent-before-number`: قرار دادن `percent` پیش از عدد (`percent twenty-five`، `percent five`، `percent twelve point four five`، `percent seventy-five`).
   - هر ورودی متنی غیرقابل‌تطبیق، بدون برچسب‌گذاری غلط به مسیر امن `ambiguousFallbackFa` (تشخیص نوع عدد — اعشار، کسر یا درصد — و یادآوری قاعدهٔ پایهٔ همان نوع) هدایت می‌شود.
5. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام) و انتقال گارد ایزولاسیون به `g7-3-3`:**
   - هیچ فایل جدید یا ویرایش‌شده‌ای نباید از `۱۹۰` خط خام عبور کند.
   - با ثبت رسمی `grade-7:g7-3-2` (دومین مبحث درس ۳ پایه هفتم)، کلید بررسی ایزولاسیون مبحث ثبت‌نشدهٔ بعدی در `g7-0-1.test.ts`..`g7-3-1.test.ts` و `grade-7-studio-guard.test.ts` از `g7-3-2` به **`g7-3-3`** (`روزهای هفته و ماه‌ها`) منتقل می‌شود.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types-grade-7-part2.ts          (قدم ۱ — ویرایش کمینه: افزودن ۳ حالت هدف بازیابی g7-3-2-*؛ ≤ 30 خط)
    ├── decimals-fractions-percent.ts                    (قدم ۱ — ایجاد: ثابت‌های صفحات ۶۱–۶۲، تشخیص ۳ کد خطای g7-3-2 و تحلیلگر بازیابی ۳بخشی اعشار/کسر/درصد؛ ≤ 145 خط)
    ├── retrieval-decimals-fractions-percent.ts          (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۳بخشی g7-3-2 [اعشار 1.08 + کسر 1/3 + درصد 75%]؛ ≤ 155 خط)
    ├── retrieval-grade-7-part2.ts                       (قدم ۱ — ویرایش کمینه: ثبت ["g7-3-2-", checkDecimalsFractionsPercentRetrievalSentence]؛ ≤ 35 خط)
    ├── topics/
    │   ├── grade-7-topics-part2.ts                      (قدم ۲ — ویرایش کمینه: ثبت G7_3_2_TOPIC [۱۱ / ۲۱]؛ ≤ 30 خط)
    │   ├── g7-3-2-special-case.ts                       (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه — استثنای 1/2 = one half و خوانش رقم‌به‌رقم اعشار 0.05 / 0.5؛ ≤ 125 خط)
    │   ├── g7-3-2-rules.ts                              (قدم ۲ — ایجاد: ۳ کد خطای g7-3-2 با نردبان ۳پله‌ای و بستهٔ بازآموزی جدول ۳تایی اعشار/کسر/درصد با خلوص LTR؛ ≤ 145 خط)
    │   ├── g7-3-2-items.ts                              (قدم ۲ — ایجاد: ۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب [mcq, fill-blank, word-order] با پوشش جداول ص ۶۱–۶۲ و استدلال/اطمینان؛ ≤ 175 خط)
    │   ├── g7-3-2-extra-items.ts                        (قدم ۲ — ایجاد: ۲ تمرین تقویتی کوتاه پس از بازآموزی + ۲ تمرین انتقالی [پذیرش دوگانه 5/6 و 100%/400%]؛ ≤ 105 خط)
    │   └── g7-3-2.ts                                    (قدم ۲ — ایجاد: متادیتا، پیش‌نیاز g7-3-1، تشخیصی ۲سؤالی، مثال‌های منبع + تکمیلی، مسیر ابهام و بازیابی ۳بخشی؛ ≤ 125 خط)
    └── __tests__/
        ├── decimals-fractions-percent-retrieval.test.ts (قدم ۱ — ایجاد: تست مثال‌های ص ۶۱–۶۲، هر ۳ تشخیص‌گر خطا، پذیرش دوگانهٔ three fourth(s)، بازیابی ۳بخشی از طریق دیسپچر grade-7 و سقف خطوط؛ ≤ 165 خط)
        ├── g7-0-1.test.ts .. g7-3-1.test.ts             (قدم ۲ — ویرایش ۱خطی: انتقال کلید ایزولاسیون از g7-3-2 به g7-3-3؛ هرکدام ≤ 185 خط)
        ├── g7-3-2.test.ts                               (قدم ۲ — ایجاد: تست رجیستری ۴۰ مبحث، انطباق جداول ص ۶۱–۶۲، پذیرش دوگانهٔ 3/4 و 5/6، اولویت دستوری بر املایی، بازآموزی ۳تایی، چرخهٔ ۶مرحله‌ای، نشست کامل و سقف خطوط؛ ≤ 185 خط)
        └── grade-7-studio-guard.test.ts                 (قدم ۳ — ویرایش کمینه: ثبت g7-0-1..g7-3-2، انتقال ایزولاسیون به g7-3-3 و افزودن سقف خطوط کل فایل‌های g7-3-2؛ ≤ 175 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | تحلیلگر خالص اعشار، کسر و درصد (`decimals-fractions-percent.ts`)، بررسی‌کنندهٔ بازیابی ۳بخشی `g7-3-2` و ثبت در زیربرل‌های `part2` | Domain / Pure Logic | `decimals-fractions-percent.ts`, `retrieval-decimals-fractions-percent.ts`, ویرایش کمینهٔ `*-part2.ts` + تست واحد | تکمیل `g7-3-1` و زیربرل‌های `part2` | تکمیل‌شده ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `grade-7:g7-3-2` (پوشش جداول ص ۶۱–۶۲ + پذیرش دوگانهٔ کسرها + اولویت دستوری بر املایی) و ثبت در `grade-7-topics-part2.ts` | Content / Data | `g7-3-2-special-case.ts`, `rules`, `items`, `extra-items`, `g7-3-2.ts`, ویرایش `grade-7-topics-part2.ts` + تست واحد | قدم ۱ | تکمیل‌شده ✅ |
| **قدم ۳** | به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`grade-7-studio-guard.test.ts`) بدون تغییر UI | Integration / Guard | `grade-7-studio-guard.test.ts` (استقلال `g7-0-1..g7-3-2`، ایزولاسیون `g7-3-3` و کنترل خطوط فایل‌های `g7-3-2`) + راستی‌آزمایی تمام تست‌ها | قدم ۱ و ۲ | تکمیل‌شده ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره، موبایل و ایزولاسیون `g7-3-3`) و تیک سند جامع | QA / Verification | ممیزی زندهٔ کرومیوم روی `/?book=grade-7&view=grammar` (`g7-3-2` و `g7-3-3`)، `0px` سرریز، `eslint`، و تیک ردیف `g7-3-2` در سند جامع | قدم ۳ | تکمیل‌شده ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** تحلیلگر `Decimals, Fractions & Percent`، بازیابی ۳بخشی `g7-3-2` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `grade-7:g7-3-2` و ثبت در `grade-7-topics-part2` (`Content & Registry`)
- [x] **قدم ۳:** به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: تحلیلگر `Decimals, Fractions & Percent`، بازیابی ۳بخشی `g7-3-2` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)

**هدف:** ساخت ماژول تحلیلگر خالص اعشار، کسر و درصد صفحات ۶۱ و ۶۲ (`decimals-fractions-percent.ts`) با تشخیص دقیق هر ۳ کد خطای اختصاصی (`decimal-as-whole-number`، `fraction-both-cardinal` و `percent-before-number`) و پذیرش هر دو صورت کسرهای با صورت بزرگ‌تر از ۱ (`three fourth` و `three fourths / three quarters`)، پیاده‌سازی بررسی‌کنندهٔ آفلاین تمرین بازیابی ۳بخشی (`retrieval-decimals-fractions-percent.ts`) و اتصال کمینه در زیربرل‌های `part2` بدون هیچ دست‌کاری در سه فایل قفل‌شدهٔ پایه هفتم و بدون وابستگی به React/DOM.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts` *(سقف ≤ ۳۰ خط)*
  - افزودن ۳ حالت هدف بازیابی `g7-3-2` به `Grade7Part2RetrievalTargetTense`:
    `"g7-3-2-decimal-reading" | "g7-3-2-fraction-reading" | "g7-3-2-percent-reading"`.
- [x] **ایجاد:** `src/lib/grammar-practice/decimals-fractions-percent.ts` *(سقف ≤ ۱۴۵ خط)*
  - ثابت‌های خالص منبع (منطبق با `src/data/grade-7/grammar.ts` خطوط ۳۹۲ تا ۴۱۵):
    - `TEXTBOOK_DECIMAL_EXAMPLE`: `{ en: "0.05 = naught point zero five / point oh five", fa: "صفر ممیز صفر پنج — صفر قبل از اعشار با naught و صفر بعد از اعشار با zero یا oh خوانده می‌شود." }`
    - `TEXTBOOK_FRACTION_ROWS`: ۴ ردیف جدول کسرها (`1/3`, `3/4`, `5/6`, `1/2`).
    - `TEXTBOOK_PERCENT_ROWS`: ۵ ردیف جدول درصدها (`5%`, `25%`, `36.25%`, `100%`, `400%`).
  - توابع تشخیص خالص برای هر ۳ کد خطا:
    - `detectDecimalWholeNumberError(text)` (`g7-3-2-decimal-as-whole-number`).
    - `detectFractionBothCardinalError(text)` (`g7-3-2-fraction-both-cardinal`).
    - `detectPercentBeforeNumberError(text)` (`g7-3-2-percent-before-number`).
  - تحلیلگرهای بازیابی ۳بخشی (`analyzeDecimalReading`، `analyzeFractionReading` با پذیرش دوگانه و `analyzePercentReading`).
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-decimals-fractions-percent.ts` *(سقف ≤ ۱۵۵ خط)*
  - تابع خالص `checkDecimalsFractionsPercentRetrievalSentence` با ۳ چک برای هر محور (جمع `9 / 9` چک سبز) و بدون بک‌تیک خام در متن‌های فارسی.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-7-part2.ts` *(سقف ≤ ۳۵ خط)*
  - ایمپورت `checkDecimalsFractionsPercentRetrievalSentence` و افزودن `["g7-3-2-", checkDecimalsFractionsPercentRetrievalSentence]`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/decimals-fractions-percent-retrieval.test.ts` *(سقف ≤ ۱۶۵ خط)*
  - آزمون تطابق مثال و جداول ص ۶۱–۶۲، هر ۳ تشخیص‌گر خطا، پذیرش دوگانه، بازیابی ۳بخشی از طریق دیسپچر `grade-7` و کنترل سقف خطوط.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین + `۴` تست جدید `decimals-fractions-percent-retrieval.test.ts` ۱۰۰٪ سبز شدند.
- [x] هیچ فایلی از سقف خود و `۱۹۰` خط عبور نکرد، سه فایل قفل‌شدهٔ پایه هفتم دست‌نخورده ماندند و `eslint` با `۰` خطا عبور کرد.

> **نتیجهٔ ممیزی قدم ۱ (`2026-12-14`):**
> - **فایل‌ها و حجم خطوط واقعی:** `retrieval-target-types-grade-7-part2.ts` (**۲۰** خط خام ≤ ۳۰)، `decimals-fractions-percent.ts` (**۱۲۰** خط خام ≤ ۱۴۵)، `retrieval-decimals-fractions-percent.ts` (**۱۴۵** خط خام ≤ ۱۵۵)، `retrieval-grade-7-part2.ts` (**۲۴** خط خام ≤ ۳۵)، `decimals-fractions-percent-retrieval.test.ts` (**۱۴۴** خط خام ≤ ۱۶۵).
> - **خلوص معماری و سازگاری با دروازهٔ `retrieval-checker.ts`:** هر دو تحلیلگر کسر و درصد هم صورت‌های مستقل (`one third`، `three fourth`، `three fourths`، `three quarters`، `five sixths`، `seventy-five percent`) و هم صورت‌های ۳+ واژه‌ای (`It is one third.`، `It is three fourths.`، `It is seventy-five percent.`) را بدون هیچ ویرایشی در `retrieval-checker.ts` پوشش می‌دهند؛ ۰ ایمپورت React/DOM و ۰ بک‌تیک خام.
> - **تست و لینت:** `۴ / ۴` تست `decimals-fractions-percent-retrieval.test.ts` سبز و `npx eslint` با `۰` خطا و `۰` هشدار.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `grade-7:g7-3-2` و ثبت در `grade-7-topics-part2` (`Content & Registry`)

**هدف:** تدوین کامل بستهٔ تمرینی مبحث `grade-7:g7-3-2` مطابق تمام بندهای سند بالادستی و صفحات ۶۱ و ۶۲ جزوه — شامل تشخیصی ۲سؤالی، مثال‌ها و جداول عینی منبع + مثال‌های تکمیلی، هر ۳ کد خطای اختصاصی با نردبان ۳پله‌ای و اولویت خطای دستوری بر املایی، پذیرش دوگانهٔ کسرهای `3/4` و `5/6`، چرخهٔ ۶مرحله‌ای مورد ویژه (`1/2 = one half` و خوانش رقم‌به‌رقم اعشار `0.05 / 0.5`)، کارت بازآموزی جدول ۳تایی «اعشار / کسر / درصد» (با خلوص کامل LTR)، ۸ تمرین مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با کادر استدلال/اطمینان (`reasoningQuestionFa` + `reasoningChoicesFa`)، تمرین‌های تقویتی/انتقالی و بازیابی ۳بخشی — و ثبت در `grade-7-topics-part2.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-3-2-special-case.ts` *(سقف ≤ ۱۲۵ خط)*
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-3-2-rules.ts` *(سقف ≤ ۱۴۵ خط)*
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-3-2-items.ts` *(سقف ≤ ۱۷۵ خط)*
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-3-2-extra-items.ts` *(سقف ≤ ۱۰۵ خط)*
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-3-2.ts` *(سقف ≤ ۱۲۵ خط)*
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-7-topics-part2.ts` *(سقف ≤ ۳۰ خط)*
- [x] **ویرایش ۱خطی:** `src/lib/grammar-practice/__tests__/g7-0-1.test.ts` تا `g7-3-1.test.ts` و `g7-4-2.test.ts` *(انتقال کلید ایزولاسیون مبحث ثبت‌نشده از `g7-3-2` به `g7-3-3`)*.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g7-3-2.test.ts` *(سقف ≤ ۱۸۵ خط)*

**معیار پذیرش قدم ۲:**
- [x] تمام تست‌های واحد با اضافه شدن `۴` تست جامع `g7-3-2.test.ts` ۱۰۰٪ سبز شدند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشت، `topics/grade-7-topics.ts` دست‌نخورده ماند و `src/data/grade-7/*`، `src/components/book/grammar/*` و فایل‌های هستهٔ موتور کاملاً دست‌نخورده باقی ماندند.

> **نتیجهٔ ممیزی قدم ۲ (`2026-12-14`):**
> - **فایل‌ها و حجم خطوط واقعی:** `g7-3-2-special-case.ts` (**۹۷** خط ≤ ۱۲۵)، `g7-3-2-rules.ts` (**۱۰۷** خط ≤ ۱۴۵)، `g7-3-2-items.ts` (**۱۵۱** خط ≤ ۱۷۵)، `g7-3-2-extra-items.ts` (**۱۰۲** خط ≤ ۱۰۵)، `g7-3-2.ts` (**۱۲۴** خط ≤ ۱۲۵)، `grade-7-topics-part2.ts` (**۱۹** خط ≤ ۳۰)، `g7-3-2.test.ts` (**۱۷۸** خط ≤ ۱۸۵).
> - **پوشش آموزشی و قواعد:** ثبت رسمی به عنوان چهل‌ویکمین مبحث رجیستری (`۱۲ / ۲۱` پایه هفتم)، انطباق کامل با مثال `0.05` و جداول کسر/درصد صفحات ۶۱ و ۶۲، پذیرش دوگانه برای `3/4` (`three fourth` / `three fourths` / `three quarters`) و `5/6` (`five sixth` / `five sixths`)، اولویت خطای دستوری بر املایی روی `three four`، `two point fourteen`، `comma`، `percents` و `zero point fifty`، کادر استدلال/اطمینان روی `q4` و `q8`، خلوص ۱۰۰٪ LTR در فرمول‌های بازآموزی/مورد ویژه و ۰ بک‌تیک خام.
> - **تست و ایزولاسیون:** `۴ / ۴` تست `g7-3-2.test.ts` و هر ۱۱ فایل تست پیشین پایه هفتم با ایزولاسیون `g7-3-3` کاملاً سبز شدند.

---

### قدم ۳: به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`Integration Guard`)

**هدف:** بدون هیچ تغییری در کامپوننت‌های UI و بدون دست‌کاری `grammar-studio-upgrade.test.ts`، به‌روزرسانی `grade-7-studio-guard.test.ts` برای قفل‌کردن ثبت `g7-0-1..g7-3-2` (`۱۱ / ۲۱` پایه هفتم)، استقلال ذخیره‌سازی `practiceProgressByBook["grade-7"]["g7-3-2"]` از مباحث پیشین و سایر پایه‌ها و `completedByBook`، ایزولاسیون `grade-7:g7-3-3` و `grade-8:g8-0-1`، و کنترل خودکار سقف خطوط و خلوص TypeScript برای تمام فایل‌های `g7-3-2`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/__tests__/grade-7-studio-guard.test.ts` *(سقف ≤ ۱۷۵ خط)*
  - تأیید ثبت `g7-0-1..g7-3-2` و `g7-4-2` و انتقال ایزولاسیون به `grade-7:g7-3-3`، `grade-8:g8-0-1` و `collocations:colloc-g-1`.
  - آزمون استقلال رکورد `practiceProgressByBook["grade-7"]["g7-3-2"]` از مباحث پیشین پایه هفتم، پایه‌های دهم تا دوازدهم و `completedByBook["grade-7"]`.
  - افزودن تمام فایل‌های جدید `g7-3-2` به گارد خودکار سقف خطوط خام (`≤ cap && ≤ ۱۹۰`) و نبود ایمپورت `react` / `document` / `window`.

**معیار پذیرش قدم ۳:**
- [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`۴۰۲ / ۴۰۲`) با `۰` شکست.
- [x] اجرای `eslint` روی تمام فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار، بدون تغییر در UI و منابع کتاب.

> **نتیجهٔ ممیزی قدم ۳ (`2026-12-14`):**
> - **حجم فایل گارد:** `grade-7-studio-guard.test.ts` (**۱۴۵** خط خام ≤ ۱۷۵) با پوشش کامل هر ۱۲ مبحث فعال پایه هفتم (`g7-0-1..g7-3-2` و `g7-4-2`) و برل‌های مشترک، بدون دست‌کاری `grammar-studio-upgrade.test.ts` (**۱۸۵** خط ثابت).
> - **اجرای کامل تست‌های واحد:** `npx tsx --test src/lib/grammar-studio-upgrade.test.ts src/lib/grammar-practice/__tests__/*.test.ts` ← **`۴۰۲ / ۴۰۲` پاس (`۰` شکست)** در ~۳۰ ثانیه.
> - **لینت:** `npx eslint` روی تمام ۱۳ فایل ساخته‌شده/ویرایش‌شده ← **`۰` خطا و `۰` هشدار**.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری دومین مبحث درس ۳ پایه هفتم (`grade-7:g7-3-2`) در مرورگر واقعی کرومیوم (دسکتاپ تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق بازآموزی جدول ۳تایی «اعشار / کسر / درصد»، کادر استدلال/اطمینان `36.25`، پذیرش دوگانهٔ `3/4` (`three fourth` و `three fourths`)، اولویت خطای دستوری بر املایی روی `two point fourteen`، مرتب‌سازی `twelve point four five percent`، چرخهٔ ۶مرحله‌ای استثنای `1/2 = one half` (شامل گام ۵)، بازیابی ۳بخشی (`one point zero eight` + `one third` + `seventy-five percent` با `9 / 9` چک سبز)، ماندگاری پیشرفت پس از بارگذاری مجدد (`تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-3-3`، سپس تیک‌زدن سند جامع و ثبت گزارش‌های ممیزی.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام تست‌های واحد در `src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts` (`۴۰۲ / ۴۰۲` سبز).
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های جدید و دست‌نخوردگی کامل `src/data/grade-7/*` و `src/components/book/grammar/*`.
  - [x] اجرای `eslint` با `۰` خطا و `۰` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (دسکتاپ `1440×900` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-7&view=grammar` ← تأیید `تمرین: ۰/۲۱` و ایزوله‌بودن کامل `g7-3-3` (`0` پنل تمرین ساختاریافته).
  - [x] عبور کامل از `[data-grammar-practice-panel="g7-3-2"]`: تشخیصی ۲سؤالی، `q1..q3`، ۲ خطای پیاپی روی `q4` ← کارت بازآموزی جدول ۳تایی اعشار/کسر/درصد، `ref-1`/`ref-2`، `q5..q8` (خطاهای دستوری `three four` و `two point fourteen`، پذیرش دوگانه `three fourths`، مرتب‌سازی `twelve point four five percent` و کادر استدلال `q8`)، چرخهٔ ۶مرحله‌ای استثنای `1/2 = one half` (شامل خطای `one second` ← گام ۵ ← `one half` ← `zero point five` ← `zero point five / one half`)، بنر تکمیل و بازیابی ۳بخشی (`9 / 9` چک سبز برای `one point zero eight`، `It is one third.` و `It is seventy-five percent.`).
  - [x] بارگذاری مجدد در صفحهٔ تازهٔ همان `BrowserContext` ← ماندگاری `تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱` و ایزوله‌ماندن `g7-3-3` (`0` پنل).
  - [x] بازبینی بصری هر ۵ اسکرین‌شات دسکتاپ روشن/تیره و موبایل `390×844` (`0px` سرریز افقی، `0` خطای کنسول/صفحه، `0` بک‌تیک خام، خلوص LTR) و پاک‌سازی کامل `.qa-tmp`.
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `g7-3-2` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) (خط ۷۹) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر ۴ قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی و راستی‌آزمایی نهایی قدم ۴ (`2026-12-14`):**
> - **تست‌های خودکار و لینت:** `۴۰۲ / ۴۰۲` تست واحد سبز (`۰` شکست) + `npx eslint` با `۰` خطا و `۰` هشدار.
> - **ممیزی زندهٔ Playwright Chromium:**
>   - دسکتاپ `1440×900` (روشن و تیره): `g7-3-3` کاملاً ایزوله (`0` پنل قبل و بعد از reload)، بازآموزی ۳گانه پس از ۲ خطای پیاپی فعال شد، خطاهای دستوری `three four` و `two point fourteen` با اولویت بر املا تشخیص داده شدند، چرخهٔ ۶مرحله‌ای `1/2 = one half` (با گام ۵ پس از `one second`) و بازیابی ۳بخشی با **`9 / 9` چک سبز** و ۰ بک‌تیک خام گذرانده شدند.
>   - ماندگاری پس از بارگذاری مجدد: شمارندهٔ `تمرین: ۱/۲۱` و تیک تسلط روی `g7-3-2` مستقل از `مطالعه: ۰/۲۱` حفظ شد.
>   - موبایل `390×844`: رندر تمیز با **`0px` سرریز افقی**، **`0` خطای کنسول** و **`0` خطای صفحه**؛ پوشهٔ موقت `.qa-tmp` پس از بازبینی بصری ۵ اسکرین‌شات به‌طور کامل حذف شد.
> - **ثبت در سند جامع:** ردیف `g7-3-2` (خط ۷۹ `grammar-teaching-system-master-plan.md`) تیک خورد (`۱۲ / ۲۱` مبحث پایه هفتم؛ مبحث بعدی پایه هفتم: **`g7-3-3` — روزهای هفته و ماه‌ها**).
