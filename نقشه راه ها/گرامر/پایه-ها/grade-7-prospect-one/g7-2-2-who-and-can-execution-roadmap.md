# نقشهٔ راه اجرایی مبحث `[g7-2-2]` — کلمه پرسشی `Who` و فعل کمکی `Can` (`Who & Can`)

> **پایه / کتاب / درس:** پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۲ (صفحه ۵۴ جزوه — **هشتمین مبحث پایه هفتم `۸ / ۲۱`** و دومین مبحث درس ۲)  
> **شناسهٔ مبحث:** `g7-2-2` (کلید سراسری رجیستری: `grade-7:g7-2-2` — **سی‌وهفتمین مبحث ثبت‌شده در کل سیستم**)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۳ (`2026-12-13`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۱، ردیف `g7-2-2`، خط ۷۶)*  
> - [`../grade-7__g7-0-1_to_g7-8-1.md`](../grade-7__g7-0-1_to_g7-8-1.md) *(خطوط ۴۵۵ تا ۵۱۳)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** زیرساخت کامل پایه هفتم و زیربرل‌های پایدار بخش دوم (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts`، `topics/grade-7-topics-part2.ts`، `grade-7-studio-guard.test.ts`) + تکمیل کامل ۷ مبحث پیشین پایه هفتم (`g7-0-1..g7-2-1`) و موتور تمرین و UI یکپارچهٔ ۳۶ مبحث پیشین  
> **وضعیت اجرا:** تکمیل‌شده (`۴ / ۴` قدم تکمیل و ممیزی نهایی تأیید شد ✅)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی یا بک‌اند اضافه نمی‌شود؛ ارزیابی چندگزینه‌ای، جای‌خالی تک‌کلمه‌ای (بدون حساسیت به حروف بزرگ/کوچک و با **اولویت خطای دستوری بر خطای املایی** روی `can + V-s / V-ing / to V` و `What/Where/How` به‌جای `Who`)، مرتب‌سازی تبدیل جملهٔ خبری به سؤال با `Who`، تشخیص ۳ کد خطا و بررسی ساختاری بازیابی ۲بخشی به‌صورت خالص در TypeScript انجام می‌شوند.
2. **دست‌نخوردگی کامل منابع کتاب، وفاداری دقیق به محدودهٔ درسنامه و پوشش تست‌های منبع درس ۲:**
   - فایل‌های `src/data/grade-7/grammar.ts` (خطوط ۲۷۸ تا ۳۰۴)، `src/data/grade-7/questions-lesson-2.ts`، `src/data/grade-7/book-meta.ts` و `src/data/grade-7/quiz-seed.ts` به هیچ وجه تغییر داده نمی‌شوند.
   - **وضعیت کفایت منبع و برچسب‌گذاری صادقانه:** مبحث `g7-2-2` در صفحه ۵۴ جزوه دارای ۲ نکتهٔ مستقل (`Who = چه کسی` و `Can = توانستن`) و ۲ مثال عینی (`Hani is a doctor. → Who is a doctor?` و `Saro can play football.`) با `origin: "textbook"` است. ۳ مثال تکمیلی سند بالادستی (`Mrs. Karimi is our teacher. → Who is our teacher?`، `I can swim.`، `She can speak English.`) با `origin: "supplementary"` برچسب‌گذاری می‌شوند.
   - **وفاداری به محدودهٔ آموزشی درسنامه:** منبع در پایه هفتم فقط **شکل مثبت `can` (`Subject + can + V1`)** و **سؤال فاعلی `Who`** را تدریس کرده است؛ بنابراین آموزش ساختاری منفی `can't` و سؤالی بله/خیر `Can you...?` خارج از این مبحث نگه داشته شده و به پایه هشتم (`g8-3-2`) و دهم (`l4-g1`) موکول می‌شود (تست مکالمه‌ای خط ۳۰ درس ۲ `Can I help you?` صرفاً به‌عنوان تمرین انتقالی پاسخ مکالمه‌ای منبع استفاده می‌شود).
   - **پوشش کامل هر ۴ تست مرتبط با `g7-2-2` در درس ۲ (`src/data/grade-7/questions-lesson-2.ts`):**
     - خط ۲۰: `کدام پاسخ به سؤال «Who is that boy?» درست است؟` (`That's Erfan.`)
     - خط ۲۹: `Saro ________ play football very well.` (`can`)
     - خط ۳۰: `کدام پاسخ به سؤال «Can I help you?» درست است؟` (`Yes, please. I need my library card.` — تمرین انتقالی `tr-1`)
     - خط ۳۱: `________ is your new classmate? — Erfan.` (`Who`)
3. **بهره‌برداری صفر‌تغییر از UI، فایل‌های هسته و حتی سه فایل اصلی قفل‌شدهٔ پایه هفتم:**
   - هیچ تغییری در `src/components/book/grammar/*`، `types.ts`، `normalizer.ts`، `evaluator.ts`، `retrieval-target-types.ts`، `retrieval-dispatch.ts`، `registry.ts` و حتی سه فایل اصلی قفل‌شدهٔ پایه هفتم (`retrieval-target-types-grade-7.ts`، `retrieval-grade-7.ts`، `topics/grade-7-topics.ts`) اعمال نمی‌شود.
   - تمام ثبت‌های `g7-2-2` صرفاً در سه زیربرل `part2` (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts` و `topics/grade-7-topics-part2.ts`) انجام می‌شوند.
   - **قانون خلوص LTR و پاکیزگی RTL:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn`، `rightFormulaEn`، `generalEn` و `specialEn` صرفاً شامل عبارت‌های خالص انگلیسی/ASCII خواهند بود؛ هیچ بک‌تیک خام `` ` `` در متن‌های فارسی قرار نمی‌گیرد و هیچ جای‌خالی پیشرو (`___`) درون گیومهٔ فارسیِ RTL قرار داده نمی‌شود.
4. **پوشش کامل ۳ کد خطای اختصاصی سند بالادستی (با اولویت خطای دستوری بر خطای املایی) + مسیر پاسخ مبهم ایمن:**
   - `g7-2-2-who-vs-what`: استفاده از `What` (یا `Where / How`) برای پرسیدن نام/هویت شخص به‌جای `Who` وقتی پاسخ یک شخص (`Hani`، `Erfan`، `Mr. Lotfi`) است.
   - `g7-2-2-who-keeps-subject`: حذف نکردن فاعل در سؤال با `Who` (`Who Hani is a doctor?`، `Who Reza can draw well?`).
   - `g7-2-2-verb-inflected-after-can`: افزودن `-s`، `-ing` یا `to` (یا شکل گذشته) به فعل بعد از `can` (`Saro can plays`، `can to play`، `can playing`، `He can swims`، `Mina can rides`). با ثبت صریح این شکل‌ها در `itemErrorRules` تمرین‌های `fill-blank`، موتور `evaluator.ts` پیش از بررسی فاصلهٔ املایی Levenshtein آن را به‌عنوان خطای دستوری (`grammar-error`) تشخیص می‌دهد نه `spelling-mistake`.
   - هر ورودی متنی غیرقابل‌تطبیق، بدون برچسب‌گذاری غلط به مسیر امن `ambiguousFallbackFa` (درخواست بازبینی وجود فعل ساده بعد از `can` یا حذف فاعل بعد از `Who`) هدایت می‌شود.
5. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام) و انتقال گارد ایزولاسیون به `g7-2-3`:**
   - هیچ فایل جدید یا ویرایش‌شده‌ای نباید از `۱۹۰` خط خام عبور کند.
   - با ثبت رسمی `grade-7:g7-2-2` (دومین مبحث درس ۲ پایه هفتم)، کلید بررسی ایزولاسیون مبحث ثبت‌نشدهٔ بعدی در `g7-0-1.test.ts`..`g7-2-1.test.ts` و `grade-7-studio-guard.test.ts` از `g7-2-2` به `g7-2-3` (`عبارت آشنایی، Too، He/She و مالکیت 's`) منتقل می‌شود.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types-grade-7-part2.ts          (قدم ۱ — ویرایش کمینه: افزودن ۲ حالت هدف بازیابی g7-2-2-*؛ ≤ 30 خط)
    ├── who-and-can.ts                                   (قدم ۱ — ایجاد: ثابت‌های ۲ مثال ص ۵۴، تشخیص ۳ کد خطای g7-2-2 و تحلیلگر بازیابی ۲بخشی؛ ≤ 145 خط)
    ├── retrieval-who-and-can.ts                         (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی g7-2-2 [سؤال توانایی با Who + جملهٔ خبری توانایی با can]؛ ≤ 155 خط)
    ├── retrieval-grade-7-part2.ts                       (قدم ۱ — ویرایش کمینه: ثبت ["g7-2-2-", checkWhoAndCanRetrievalSentence]؛ ≤ 35 خط)
    ├── topics/
    │   ├── grade-7-topics-part2.ts                      (قدم ۲ — ویرایش کمینه: ثبت G7_2_2_TOPIC [۸ / ۲۱]؛ ≤ 30 خط)
    │   ├── g7-2-2-special-case.ts                       (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه — حذف فاعل با Who و بی‌تغییر ماندن can + V1 حتی برای سوم‌شخص مفرد؛ ≤ 125 خط)
    │   ├── g7-2-2-rules.ts                              (قدم ۲ — ایجاد: ۳ کد خطای g7-2-2 با نردبان ۳پله‌ای، فرمول Subject + can + V1 و بستهٔ بازآموزی با خلوص LTR؛ ≤ 145 خط)
    │   ├── g7-2-2-items.ts                              (قدم ۲ — ایجاد: ۸ تمرین اصلی مرحله‌بندی‌شده ساده/متوسط/دشوار در ۳ قالب [mcq, fill-blank, word-order] با پوشش تست‌های منبع L2؛ ≤ 175 خط)
    │   ├── g7-2-2-extra-items.ts                        (قدم ۲ — ایجاد: ۲ تمرین تقویتی کوتاه پس از بازآموزی can + V1 + ۲ تمرین انتقالی از جمله تست خط ۳۰ L2؛ ≤ 105 خط)
    │   └── g7-2-2.ts                                    (قدم ۲ — ایجاد: متادیتا، پیش‌نیازهای g7-0-3 و g7-1-2، تشخیصی ۲سؤالی، ۲ مثال منبع + ۳ تکمیلی، مسیر ابهام و بازیابی ۲بخشی؛ ≤ 125 خط)
    └── __tests__/
        ├── who-and-can-retrieval.test.ts                (قدم ۱ — ایجاد: تست ۲ مثال ص ۵۴، هر ۳ تشخیص‌گر خطا، بازیابی ۲بخشی از طریق دیسپچر grade-7 و سقف خطوط؛ ≤ 165 خط)
        ├── g7-0-1.test.ts .. g7-2-1.test.ts             (قدم ۲ — ویرایش ۱خطی: انتقال کلید ایزولاسیون از g7-2-2 به g7-2-3؛ هرکدام ≤ 185 خط)
        ├── g7-2-2.test.ts                               (قدم ۲ — ایجاد: تست رجیستری ۳۷ مبحث، انطباق ۲ مثال ص ۵۴ و تست‌های L2، اولویت دستوری بر املایی روی plays/playing/to play و rides، بازآموزی، چرخهٔ ۶مرحله‌ای، نشست کامل و سقف خطوط؛ ≤ 185 خط)
        └── grade-7-studio-guard.test.ts                 (قدم ۳ — ویرایش کمینه: ثبت g7-0-1..g7-2-2، انتقال ایزولاسیون به g7-2-3 و افزودن سقف خطوط کل فایل‌های g7-2-2؛ ≤ 175 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | تحلیلگر خالص `Who & Can` (`who-and-can.ts`)، بررسی‌کنندهٔ بازیابی ۲بخشی `g7-2-2` و ثبت در زیربرل‌های `part2` | Domain / Pure Logic | `who-and-can.ts`, `retrieval-who-and-can.ts`, ویرایش کمینهٔ `*-part2.ts` + تست واحد | تکمیل `g7-2-1` و زیربرل‌های `part2` | تکمیل‌شده ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `grade-7:g7-2-2` (پوشش تست‌های منبع L2 + اولویت دستوری بر املایی) و ثبت در `grade-7-topics-part2.ts` | Content / Data | `g7-2-2-special-case.ts`, `rules`, `items`, `extra-items`, `g7-2-2.ts`, ویرایش `grade-7-topics-part2.ts` + تست واحد | قدم ۱ | تکمیل‌شده ✅ |
| **قدم ۳** | به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`grade-7-studio-guard.test.ts`) بدون تغییر UI | Integration / Guard | `grade-7-studio-guard.test.ts` (استقلال `g7-0-1..g7-2-2`، ایزولاسیون `g7-2-3` و کنترل خطوط فایل‌های `g7-2-2`) + راستی‌آزمایی تمام تست‌ها | قدم ۱ و ۲ | تکمیل‌شده ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره، موبایل و ایزولاسیون `g7-2-3`) و تیک سند جامع | QA / Verification | ممیزی زندهٔ کرومیوم روی `/?book=grade-7&view=grammar` (`g7-2-2` و `g7-2-3`)، `0px` سرریز، `eslint`، و تیک ردیف `g7-2-2` در سند جامع | قدم ۳ | تکمیل‌شده ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** تحلیلگر `Who & Can`، بازیابی ۲بخشی `g7-2-2` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `grade-7:g7-2-2` و ثبت در `grade-7-topics-part2` (`Content & Registry`)
- [x] **قدم ۳:** به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: تحلیلگر `Who & Can`، بازیابی ۲بخشی `g7-2-2` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)

**هدف:** ساخت ماژول تحلیلگر خالص ۲ نکته و ۲ مثال صفحه ۵۴ (`who-and-can.ts`) با تشخیص دقیق هر ۳ کد خطای اختصاصی (`who-vs-what`، `who-keeps-subject` و `verb-inflected-after-can`)، پیاده‌سازی بررسی‌کنندهٔ آفلاین تمرین بازیابی ۲بخشی `g7-2-2` (`retrieval-who-and-can.ts`) و اتصال کمینه در زیربرل‌های `part2` بدون هیچ دست‌کاری در سه فایل قفل‌شدهٔ پایه هفتم و بدون وابستگی به React/DOM.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts` *(تأییدشده: `۱۱ / ۳۰` خط خام)*
  - افزودن ۲ حالت هدف بازیابی `g7-2-2` به `Grade7Part2RetrievalTargetTense`:
    `"g7-2-2-who-ability-question" | "g7-2-2-can-ability-statement"`.
- [x] **ایجاد:** `src/lib/grammar-practice/who-and-can.ts` *(تأییدشده: `۱۲۹ / ۱۴۵` خط خام)*
  - ثابت‌های خالص منبع:
    - `TEXTBOOK_WHO_CAN_EXAMPLES`: ۲ مثال عینی صفحه ۵۴ (`src/data/grade-7/grammar.ts` خطوط ۲۹۹–۳۰۰):
      1. `{ en: "Hani is a doctor. → Who is a doctor?", fa: "هانی پزشک است. → چه کسی پزشک است؟" }`
      2. `{ en: "Saro can play football.", fa: "سارو می‌تواند فوتبال بازی کند." }`
  - توابع تشخیص خالص برای هر ۳ کد خطا:
    - `detectWhoVsWhatPersonError(text)` (`g7-2-2-who-vs-what`: تشخیص `What/Where/How is/can ...` در بافت پرسش از شخص مانند `doctor / teacher / classmate / boy / friend / speak / play / draw`).
    - `detectWhoKeepsSubjectError(text)` (`g7-2-2-who-keeps-subject`: تشخیص تکرار فاعل انسان یا ضمیر فاعلی بلافاصله پس از `Who` پیش از فعل، مانند `Who Hani is ...`، `Who Reza can ...`، `Who he is ...`، `Who Mrs. Karimi is ...` با نرمال‌سازی نقطهٔ القاب `Mr./Mrs./Ms.` پیش از جداسازی جمله‌ها و بدون مثبت کاذب روی `Who is ...` / `Who can ...`).
    - `detectInflectedVerbAfterCan(text)` (`g7-2-2-verb-inflected-after-can`: تشخیص `can + to + verb`، `can + verb-ing` با استثنای افعال سادهٔ `sing / bring / ring`، `can + verb-s/es` و `can + is/are/am/does`).
  - تحلیلگرهای بازیابی ۲بخشی:
    - `analyzeWhoAbilityQuestion(text)`: بررسی ساخت یک سؤال با `Who` دربارهٔ توانایی در کلاس (`Who can <V1> ...?` مانند `Who can speak English?` یا `Who can play football?`): شروع با `Who` بدون فاعل تکراری، حضور `can + V1` سالم (نبود خطای پسوند/حرف اضافه پس از `can`)، و کامل بودن پرسش (حداقل ۴ واژه و علامت سؤال `?`).
    - `analyzeCanAbilityStatement(text)`: بررسی ساخت یک جملهٔ خبری بیان توانایی (`Subject + can + V1 ...` مانند `I can swim well.` یا `She can speak English.`): شروع با فاعل معتبر (ضمیر یا اسم شخص — نه `Who/What`)، حضور `can` با فعل سادهٔ سالم بدون `-s/-ing/to`، و کامل بودن جملهٔ خبری (حداقل ۳ واژه).
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-who-and-can.ts` *(تأییدشده: `۱۳۷ / ۱۵۵` خط خام)*
  - تابع خالص `checkWhoAndCanRetrievalSentence(sentence, lower, field, disclaimerFa)`:
    1. **`g7-2-2-who-ability-question` (ساخت سؤال با `Who` دربارهٔ توانایی در کلاس — دقیقاً مطابق سند بالادستی):**
       - چک ۱: شروع با `Who` و حذف کامل فاعل (نبود الگوی `Who Ali can...` یا `What can...`).
       - چک ۲: ساختار سالم `can + شکل سادهٔ فعل (V1)` بدون `-s`، `-ing` یا `to`.
       - چک ۳: کامل بودن جملهٔ پرسشی انگلیسی (حداقل ۴ واژه همراه با علامت سؤال `?`).
    2. **`g7-2-2-can-ability-statement` (نوشتن جملهٔ خبری بیان توانایی با `can + V1`):**
       - چک ۱: حضور فاعل معتبر (مانند `I / He / She / Saro / Ali`) به همراه فعل کمکی `can`.
       - چک ۲: شکل سادهٔ فعل اصلی (`V1`) پس از `can` (نبود `-s`، `-ing`، `to` یا `is/are`).
       - چک ۳: کامل بودن جملهٔ خبری انگلیسی (حداقل ۳ واژه و بدون ساختار سؤالی اشتباه).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-7-part2.ts` *(تأییدشده: `۱۶ / ۳۵` خط خام)*
  - ایمپورت `checkWhoAndCanRetrievalSentence` و افزودن `["g7-2-2-", checkWhoAndCanRetrievalSentence]`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/who-and-can-retrieval.test.ts` *(تأییدشده: `۱۳۲ / ۱۶۵` خط خام)*
  - آزمون تطابق عینی `TEXTBOOK_WHO_CAN_EXAMPLES` با `src/data/grade-7/grammar.ts` (خطوط ۲۹۹–۳۰۰)، هر ۳ تشخیص‌گر خطا بدون مثبت کاذب، هر ۲ محور بازیابی از طریق دیسپچر `grade-7` (مثال‌های سالم `Who can speak English?` و `She can speak English.`، خطاهای `Who Reza can speak English?`، `Who can speaks English?`، `Saro can to play football.`، ورودی خالی)، نبود بک‌تیک خام و کنترل سقف خطوط و نبود React/DOM.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین (`۳۶۲` تست) + تست جدید `who-and-can-retrieval.test.ts` (`۴` تست — جمع `۳۶۶ / ۳۶۶`) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی از سقف خود و `۱۹۰` خط عبور نکند، سه فایل قفل‌شدهٔ پایه هفتم دست‌نخورده بمانند و `eslint` با `۰` خطا عبور کند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۱ (تأییدشده ✅ — `2026-12-13`):**
> - **تعداد خطوط خام (`split("\n").length`):** `retrieval-target-types-grade-7-part2.ts` = `۱۱ / ۳۰`، `who-and-can.ts` = `۱۲۹ / ۱۴۵`، `retrieval-who-and-can.ts` = `۱۳۷ / ۱۵۵`، `retrieval-grade-7-part2.ts` = `۱۶ / ۳۵`، `who-and-can-retrieval.test.ts` = `۱۳۲ / ۱۶۵` (همگی `≤ ۱۹۰` خط و بدون هیچ ایمپورت React/DOM/window).
> - **نکتهٔ ممیزی رفع‌شده در همین فاز:** در `splitClauses()` داخل `who-and-can.ts`، نقطهٔ اختصاری القاب `Mr./Mrs./Ms.` پیش از جداسازی جمله‌ها نرمال‌سازی شد تا جملهٔ خطادار `"Who Mrs. Karimi is our teacher?"` شکسته نشود و به‌درستی با `detectWhoKeepsSubjectError` تشخیص داده شود؛ همچنین افعال سادهٔ `sing / bring / ring` از تشخیص `V-ing` مستثنی شدند تا `"I can sing well."` مثبت کاذب نداشته باشد.
> - **دست‌نخوردگی قفل‌ها:** سه فایل اصلی قفل‌شدهٔ پایه هفتم (`retrieval-target-types-grade-7.ts`، `retrieval-grade-7.ts`، `topics/grade-7-topics.ts`) و فایل‌های هسته کاملاً دست‌نخورده باقی ماندند.
> - **تست و لینتر:** `who-and-can-retrieval.test.ts` (`۴ / ۴` PASS) همراه کل مجموعه با `۰` خطا و `eslint` با `۰` خطا و `۰` هشدار تأیید شد.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `grade-7:g7-2-2` و ثبت در `grade-7-topics-part2` (`Content & Registry`)

**هدف:** تدوین کامل بستهٔ تمرینی مبحث `grade-7:g7-2-2` مطابق تمام بندهای سند بالادستی، صفحه ۵۴ جزوه و هر ۴ تست مرتبط در درس ۲ (`questions-lesson-2.ts` خطوط ۲۰، ۲۹، ۳۰ و ۳۱) — شامل تشخیصی ۲سؤالی، ۲ مثال عینی منبع + ۳ مثال تکمیلی، هر ۳ کد خطای اختصاصی با نردبان ۳پله‌ای و اولویت خطای دستوری بر خطای املایی، چرخهٔ ۶مرحله‌ای مورد ویژه (حذف فاعل با `Who` و بی‌تغییر ماندن `can + V1` حتی برای سوم‌شخص مفرد)، کارت بازآموزی فرمول `Subject + can + V1` با مقایسه‌های درست/غلط (با خلوص کامل LTR)، ۸ تمرین مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با پرسش استدلال و اطمینان، تمرین‌های تقویتی/انتقالی و بازیابی ۲بخشی — و ثبت در `grade-7-topics-part2.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-2-2-special-case.ts` *(تأییدشده: `۹۷ / ۱۲۵` خط خام)*
  - صادرات `G7_2_2_SPECIAL_CASE` — چرخهٔ ۶مرحله‌ای مورد ویژه دقیقاً مطابق سند بالادستی (**حذف فاعل با `Who` و بی‌تغییر ماندن `can + V1` حتی برای سوم‌شخص مفرد**):
    - گام ۱ (قاعدهٔ عمومی): در جملات دیگر انگلیسی ممکن است فعل برای `he/she` تغییر کند یا سؤال با جابه‌جایی فاعل و فعل ساخته شود.
    - گام ۲ (شرط ویژه): در سؤال فاعلی با `Who` فاعل را حذف کرده و فقط `Who` را جای آن می‌گذاریم (بدون جابه‌جایی و بدون تکرار فاعل)، و پس از فعل کمکی `can` حتی برای `He / She / Saro` فعل اصلی همیشه ساده (`V1`) می‌ماند و هیچ `-s`، `-ing` یا `to` نمی‌گیرد.
    - گام ۳ (مثال‌های مقایسه‌ای — خالص LTR):
      - `Saro can play football.` ↔ `NOT Saro can plays / NOT can to play`
      - `Hani is a doctor.` ↔ `Who is a doctor? (NOT Who Hani is a doctor?)`
    - گام ۴ (تشخیص — `mcq` دقیقاً مطابق سند بالادستی): انتخاب جملهٔ درست میان `He can swim.` / `He can swims.` / `He can to swim.` / `He can swimming.` ← پاسخ درست `He can swim.` (هر ۳ گزینهٔ غلط ← `g7-2-2-verb-inflected-after-can`).
    - گام ۵ (راهنمای متمرکز): اشاره به حضور `can` پیش از فعل ← حذف کامل `-s`، `-ing` یا `to` و حفظ شکل ساده (`swim`).
    - گام ۶ (۲ تمرین تثبیت در بافت تازه):
      - `g7-2-2-sc1-c1` (`fill-blank` دقیقاً مطابق سند بالادستی): `Mina can ___ a bike. (ride)` ← `["ride"]` (`rides` / `riding` / `to ride` / `rode` ← `g7-2-2-verb-inflected-after-can`).
      - `g7-2-2-sc1-c2` (`mcq` — حذف فاعل با `Who` روی مثال تکمیلی سند): تبدیل `Mrs. Karimi is our teacher.` به سؤال با `Who` ← `Who is our teacher?` (`Who Mrs. Karimi is our teacher?` و `Who is Mrs. Karimi our teacher?` ← `g7-2-2-who-keeps-subject`؛ `What is our teacher?` ← `g7-2-2-who-vs-what`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-2-2-rules.ts` *(تأییدشده: `۱۱۰ / ۱۴۵` خط خام)*
  - هر ۳ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای (بدون بک‌تیک خام در متن‌های فارسی):
    1. `g7-2-2-who-vs-what`
    2. `g7-2-2-who-keeps-subject`
    3. `g7-2-2-verb-inflected-after-can`
  - تعریف `G7_2_2_REMEDIATION` (`triggerAfterConsecutive: 2` — دقیقاً مطابق چرخهٔ بازآموزی سند بالادستی: **فرمول `Subject + can + V1` و الگوی `Who` با مقایسه‌های درست/غلط**):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری با `choiceEn` و `exampleEn` خالص LTR):**
      1. `۱. بیان توانایی برای همهٔ فاعل‌ها (I / He / She / Saro)`: `Subject + can + V1` | `Saro can play football.`
      2. `۲. پرسش دربارهٔ فاعلِ انسان (حذف کامل فاعل)`: `Who + is / can ... ?` | `Who is a doctor?`
      3. `۳. خط قرمز پس از can (بدون پسوند و بدون to)`: `NO -s / NO -ing / NO to` | `He can swim.`
    - **`comparisonRows` (۳ ردیف تقابلی خالص LTR):**
      1. سوم‌شخص مفرد با `can`: `Saro can play football.` ↔ `NOT Saro can plays / NOT can to play`
      2. حذف فاعل هنگام سؤال با `Who`: `Hani is a doctor. -> Who is a doctor?` ↔ `NOT Who Hani is a doctor?`
      3. تفاوت `Who` (شخص) با `What` (شیء/شغل): `Who is your teacher? - Mr. Lotfi.` ↔ `What is this? - It is a pen.`
    - **`reinforcementItemIds`:** `["g7-2-2-ref-1", "g7-2-2-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-2-2-items.ts` *(تأییدشده: `۱۷۲ / ۱۷۵` خط خام)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با پوشش کامل تست‌های منبع درس ۲ و تمرین‌های سند بالادستی:**
    1. `g7-2-2-q1` (`easy` · `mcq` · `textbook` — خط ۳۱ منبع): `___ is your new classmate? — Erfan.` ← `Who` (`What` / `Where` / `How` ← `g7-2-2-who-vs-what`).
    2. `g7-2-2-q2` (`easy` · `mcq` · `textbook` — خط ۲۹ منبع): `Saro ___ play football very well.` ← `can` (`is` / `are` / `does` ← `g7-2-2-verb-inflected-after-can`).
    3. `g7-2-2-q3` (`easy` · `mcq` · `textbook` — مثال خط ۳۰۰ منبع + **تلهٔ ۳گانهٔ `g7-2-2-verb-inflected-after-can` برای فعال‌سازی آسان کارت بازآموزی** + **پرسش استدلال و اطمینان با `reasoningQuestionFa` و `reasoningChoicesFa`:** «چرا در جملهٔ Saro can play به آخر play حرف s اضافه نکردیم؟»): `Saro can ___ football.` ← `play` (`plays`, `playing`, `to play` ← `g7-2-2-verb-inflected-after-can`).
    4. `g7-2-2-q4` (`medium` · `mcq` · `textbook` — خط ۲۰ منبع): کدام پاسخ به سؤال `Who is that boy?` درست است؟ ← `That's Erfan.` (`He is twelve.` / `Yes, he can.` / `It is Monday.` ← `g7-2-2-who-vs-what`).
    5. `g7-2-2-q5` (`medium` · `fill-blank` · `supplementary` — متوسط دقیق سند بالادستی): `___ is your English teacher? — Mr. Lotfi.` ← `["who"]` (`what` / `where` / `how` ← `g7-2-2-who-vs-what`).
    6. `g7-2-2-q6` (`medium` · `fill-blank` · `supplementary` — متوسط دقیق سند بالادستی + **اولویت خطای دستوری بر املایی**): `Ali can ___ football. (play)` ← `["play"]` (`plays` / `playing` / `to play` / `played` ← `g7-2-2-verb-inflected-after-can`).
    7. `g7-2-2-q7` (`hard` · `mcq` · `textbook` — مثال خط ۲۹۹ منبع + **پرسش استدلال و اطمینان با `reasoningQuestionFa` و `reasoningChoicesFa`**): تبدیل جملهٔ `Hani is a doctor.` به سؤال با `Who` ← `Who is a doctor?` (`Who Hani is a doctor?` و `Who is Hani a doctor?` ← `g7-2-2-who-keeps-subject`؛ `What is a doctor?` ← `g7-2-2-who-vs-what`).
    8. `g7-2-2-q8` (`hard` · `word-order` · `supplementary` — دشوار دقیق سند بالادستی: تبدیل `Reza can draw well.` به سؤال با `Who`): `wordBank: ["draw", "Who", "well", "can", "?"]` ← `["Who can draw well?", "Who can draw well"]` (گارد `Who Reza can draw well?` ← `g7-2-2-who-keeps-subject` و `Who can draws well?` ← `g7-2-2-verb-inflected-after-can`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-2-2-extra-items.ts` *(تأییدشده: `۹۶ / ۱۰۵` خط خام)*
  - **۲ تمرین تقویتی کوتاه (Reinforcement) پس از بازآموزی `can + V1`:**
    - `g7-2-2-ref-1` (`mcq` · `supplementary`): `She can ___ English well.` ← `speak` (`speaks`, `speaking`, `to speak` ← `g7-2-2-verb-inflected-after-can`).
    - `g7-2-2-ref-2` (`fill-blank` · `supplementary`): `I can ___ in the pool. (swim)` ← `["swim"]` (`swims`, `swimming`, `to swim` ← `g7-2-2-verb-inflected-after-can`).
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳:**
    - `g7-2-2-tr-1` (`mcq` · `textbook` — خط ۳۰ منبع): کدام پاسخ به سؤال `Can I help you?` درست است؟ ← `Yes, please. I need my library card.`
    - `g7-2-2-tr-2` (`mcq` · `supplementary`): انتخاب تنها جملهٔ کاملاً سالم از نظر `Who` و `can + V1` (`Who can speak English?` در برابر `Who Ali can speak English?`، `Who can speaks English?`، `What can speak English?`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-2-2.ts` *(تأییدشده: `۱۱۰ / ۱۲۵` خط خام)*
  - متادیتا (`bookId: "grade-7"`, `lessonId: "g7-2-2"`, `lessonNumber: 2`)، پیش‌نیازهای `g7-0-3` (ضمایر فاعلی و `What`) و `g7-1-2` (فعل `to be`).
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق سند بالادستی):
    1. «برای پرسیدن دربارهٔ شخص کدام کلمهٔ پرسشی درست است: Who یا What؟» ← `Who (چه کسی — برای پرسش دربارهٔ شخص)`.
    2. «در جملهٔ Hani is a doctor. فاعل جمله کدام کلمه است؟» ← `Hani (نام شخص در جایگاه فاعل)`.
  - **۲ مثال عینی منبع (`origin: "textbook"`) + ۳ مثال تکمیلی (`origin: "supplementary"`):**
    - `Hani is a doctor. → Who is a doctor?` / `Saro can play football.` — `textbook`
    - `Mrs. Karimi is our teacher. → Who is our teacher?` / `I can swim.` / `She can speak English.` — `supplementary`
  - **مسیر ابهام (`ambiguousFallbackFa`):** درخواست بازبینی دو نکته به ترتیب (۱. آیا بعد از `can` دقیقاً شکل سادهٔ فعل بدون `-s / -ing / to` آمده؟ ۲. آیا در سؤال با `Who` فاعل جمله حذف شده است؟) بدون برچسب‌گذاری غلط.
  - **پیکربندی تمرین بازیابی ۲بخشی (`retrievalPrompt`):**
    1. `g7-2-2-ret-who` (`g7-2-2-who-ability-question`): ساخت یک سؤال با `Who` دربارهٔ توانایی در کلاس (مانند `Who can speak English?`) با حذف فاعل و فعل ساده پس از `can`.
    2. `g7-2-2-ret-can` (`g7-2-2-can-ability-statement`): نوشتن یک جملهٔ خبری دربارهٔ توانایی خود یا یک دوست با ساختار `Subject + can + V1` (مانند `She can speak English.`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true }` (دقیقاً مطابق سند بالادستی؛ صف تمرین‌ها هر ۳ قالب `mcq`، `fill-blank` و `word-order` را پوشش می‌دهد).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-7-topics-part2.ts` *(تأییدشده: `۱۱ / ۳۰` خط خام)*
  - افزودن ایمپورت `G7_2_2_TOPIC` و ثبت در `GRADE_7_PART2_TOPICS`.
- [x] **ویرایش ۱خطی:** `src/lib/grammar-practice/__tests__/g7-0-1.test.ts` تا `g7-2-1.test.ts` *(انتقال کلید ایزولاسیون مبحث ثبت‌نشده از `g7-2-2` به `g7-2-3`؛ هر ۷ فایل بین `۱۵۵` تا `۱۸۲` خط `≤ ۱۸۵`)*.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g7-2-2.test.ts` *(تأییدشده: `۱۸۲ / ۱۸۵` خط خام)*
  - آزمون رجیستری `۳۷` مبحث و ایزولاسیون `g7-2-3` / `grade-8` / `collocations`، انطباق ۲ مثال ص ۵۴ و تست‌های منبع L2، **اولویت خطای دستوری بر خطای املایی** (`plays` / `playing` / `to play` روی `q6` و `rides` روی `sc1-c1` → `grammar-error` با کد `g7-2-2-verb-inflected-after-can` نه `spelling-mistake`!)، هر ۳ کد خطا + مسیر ابهام امن (`"banana"` → `ambiguous`)، خلوص LTR و ۰ بک‌تیک خام، نشست کامل شامل بازآموزی `can + V1`، چرخهٔ ۶مرحله‌ای مورد ویژه (شامل گام ۵)، بازیابی ۲بخشی و سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] تمام تست‌های واحد پیشین (`۳۶۶` تست) + تست جامع `g7-2-2.test.ts` (`۴` تست — جمع `۳۷۰ / ۳۷۰`) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشته باشد، `topics/grade-7-topics.ts` دست‌نخورده بماند (`۱۶ ≤ ۲۰`) و `src/data/grade-7/*`، `src/components/book/grammar/*` و فایل‌های هستهٔ موتور کاملاً دست‌نخورده بمانند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۲ (تأییدشده ✅ — `2026-12-13`):**
> - **تعداد خطوط خام:** `g7-2-2-special-case.ts` = `۹۷ / ۱۲۵`، `g7-2-2-rules.ts` = `۱۱۰ / ۱۴۵`، `g7-2-2-items.ts` = `۱۷۲ / ۱۷۵`، `g7-2-2-extra-items.ts` = `۹۶ / ۱۰۵`، `g7-2-2.ts` = `۱۱۰ / ۱۲۵`، `grade-7-topics-part2.ts` = `۱۱ / ۳۰`، `g7-2-2.test.ts` = `۱۸۲ / ۱۸۵` و هر ۷ فایل تست پیشین `g7-0-1..g7-2-1` بین `۱۵۵` تا `۱۸۲` خط (`≤ ۱۸۵`).
> - **نکتهٔ ممیزی اصلاح‌شده برای انطباق دقیق با UI:** در تمرین‌های `g7-2-2-q3` و `g7-2-2-q7` از فیلدهای `reasoningQuestionFa` و `reasoningChoicesFa` (مطابق قرارداد `feedback-and-reasoning.tsx`) استفاده شد تا کادر «بررسی اختیاری استدلال و اطمینان» در مرورگر زنده به‌درستی نمایش داده شود.
> - **راستی‌آزمایی اولویت خطای دستوری و ایزولاسیون:** کل مجموعهٔ تست‌ها (`۳۷۰ / ۳۷۰` PASS) سبز شد؛ `plays`/`playing`/`to play` روی `q6` و `rides` روی `sc1-c1` به‌عنوان `grammar-error` با کد `g7-2-2-verb-inflected-after-can` (نه `spelling-mistake`) تشخیص داده شدند و `g7-2-3` کاملاً ایزوله ماند.

---

### قدم ۳: به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`Integration Guard`)

**هدف:** بدون هیچ تغییری در کامپوننت‌های UI و بدون دست‌کاری `grammar-studio-upgrade.test.ts`، به‌روزرسانی `grade-7-studio-guard.test.ts` برای قفل‌کردن ثبت `g7-0-1..g7-2-2` (`۸ / ۲۱` پایه هفتم)، استقلال ذخیره‌سازی `practiceProgressByBook["grade-7"]["g7-2-2"]` از مباحث پیشین و سایر پایه‌ها و `completedByBook`، ایزولاسیون `grade-7:g7-2-3` و `grade-8:g8-0-1`، و کنترل خودکار سقف خطوط و خلوص TypeScript برای تمام فایل‌های `g7-2-2`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/__tests__/grade-7-studio-guard.test.ts` *(تأییدشده: `۱۴۰ / ۱۷۵` خط خام)*
  - تأیید ثبت `g7-0-1..g7-2-2` و انتقال ایزولاسیون به `grade-7:g7-2-3`، `grade-8:g8-0-1` و `collocations:colloc-g-1`.
  - آزمون استقلال رکورد `practiceProgressByBook["grade-7"]["g7-2-2"]` از `g7-0-1..g7-2-1`، پایه‌های دهم تا دوازدهم و `completedByBook["grade-7"]`.
  - افزودن تمام فایل‌های جدید `g7-2-2` به گارد خودکار سقف خطوط خام (`≤ cap && ≤ ۱۹۰`) و نبود ایمپورت `react` / `document` / `window`.

**معیار پذیرش قدم ۳:**
- [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`۳۷۰ / ۳۷۰`) با `۰` شکست.
- [x] اجرای `eslint` روی تمام فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار، بدون تغییر در UI و منابع کتاب.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۳ (تأییدشده ✅ — `2026-12-13`):**
> - **تعداد خطوط خام:** `grade-7-studio-guard.test.ts` = `۱۴۰ / ۱۷۵` خط؛ قفل `grammar-studio-upgrade.test.ts === ۱۸۵` حفظ شد و تمام فایل‌های جدید و زیربرل‌های `part2` تحت گارد خودکار خط و خلوص TypeScript قرار گرفتند.
> - **تست‌های یکپارچه و لینتر:** اجرای هم‌زمان `src/lib/grammar-studio-upgrade.test.ts` و تمام `src/lib/grammar-practice/__tests__/*.test.ts` با نتیجهٔ **`۳۷۰ / ۳۷۰` PASS (`۰` FAIL)** و `eslint` روی هر ۲۰ فایل ساخته‌شده/ویرایش‌شده با **`۰` خطا و `۰` هشدار** تأیید شد.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری دومین مبحث درس ۲ پایه هفتم (`grade-7:g7-2-2`) در مرورگر واقعی کرومیوم (دسکتاپ تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق بازآموزی فرمول `Subject + can + V1`، اولویت خطای دستوری بر املایی در جای‌خالی (`plays` به‌جای `play`)، چیدمان تبدیل به سؤال با `Who` (`Who can draw well?`)، چرخهٔ ۶مرحله‌ای مورد ویژه (شامل گام ۵)، بازیابی ۲بخشی (`Who can speak English?` + `She can speak English.`)، ماندگاری پیشرفت پس از بارگذاری مجدد (`تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-2-3`، سپس تیک‌زدن سند جامع و ثبت گزارش‌های ممیزی.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام تست‌های واحد در `src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts` (`۳۷۰ / ۳۷۰` PASS).
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های جدید و دست‌نخوردگی کامل `src/data/grade-7/*` و `src/components/book/grammar/*`.
  - [x] اجرای `eslint` و بررسی تایپ با `۰` خطا و `۰` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (دسکتاپ `1440×900` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-7&view=grammar` ← تأیید نمایش شمارندهٔ `تمرین: ۰/۲۱` و ایزوله‌بودن کامل مبحث ثبت‌نشدهٔ `g7-2-3` (`0` پنل تمرین ساختاریافته روی `g7-2-3`).
  - [x] انتخاب `g7-2-2` (`کلمه پرسشی Who و فعل کمکی Can`) و عبور کامل از جریان `[data-grammar-practice-panel="g7-2-2"]`:
    - بررسی تشخیصی ۲سؤالی آغازین (`Who` برای شخص و `Hani` به‌عنوان فاعل) ← ورود به تمرین‌ها.
    - حل `q1..q2` و ایجاد ۲ خطای پیاپی `g7-2-2-verb-inflected-after-can` روی `q3` (`plays` و `to play`) برای فعال‌سازی **کارت بازآموزی `Subject + can + V1`** ← تکمیل ۲ تمرین تقویتی (`ref-1` با `speak` و `ref-2` با `swim`) ← حل `q4` (`That's Erfan.`)، `q5` (`Who`)، `q6` (با آزمون خطای عمدی `plays` برای تأیید تشخیص دستوری و سپس `play`)، `q7` (`Who is a doctor?` + کادر استدلال/اطمینان) و `q8` (چیدمان `Who can draw well?`).
    - عبور از چرخهٔ ۶مرحله‌ای مورد ویژه (شامل خطای عمدی `He can swims.` در گام ۴ ← گام ۵ راهنمای متمرکز ← اصلاح به `He can swim.` ← تکمیل `sc1-c1` با `ride` و `sc1-c2` با `Who is our teacher?`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` و بررسی آفلاین بازیابی ۲بخشی (`6 / 6` چک سبز برای `Who can speak English?` و `She can speak English.`).
    - بارگذاری مجدد صفحه و تأیید ماندگاری `تمرین: ۱/۲۱` و برچسب `تسلط در تمرین` روی `g7-2-2` (مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-2-3`.
  - [x] بازبینی بصری اسکرین‌شات‌های دسکتاپ روشن/تیره و موبایل `390×844`: خوانایی کامل فارسی RTL و انگلیسی خالص LTR (بدون بک‌تیک خام)، `0px` سرریز افقی و `0` خطای کنسول/صفحه (و پاک‌سازی کامل اسکرین‌شات‌های موقت `.qa-tmp`).
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `g7-2-2` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) (خط ۷۶) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی و راستی‌آزمایی نهایی قدم ۴ (تأییدشده ✅ — `2026-12-13`):**
> - **ممیزی زندهٔ کرومیوم روی `http://127.0.0.1:3000/?book=grade-7&view=grammar`:**
>   - وضعیت آغازین: `تمرین: ۰/۲۱`، `مطالعه: ۰/۲۱`، و ایزولاسیون کامل `g7-2-3` (`0` پنل تمرین).
>   - چرخهٔ کامل `[data-grammar-practice-panel="g7-2-2"]`: تشخیصی ۲سؤالی (`Who`، `Hani`) ← `q1..q2` ← دو خطای پیاپی `plays` و `to play` روی `q3` و نمایش **کارت بازآموزی `Subject + can + V1` / `NO -s / NO -ing / NO to` / `Who + is / can ... ?`** ← تکمیل `ref-1` (`speak`) و `ref-2` (`swim`) ← `q4` (`That's Erfan.`) ← `q5` (`Who`) ← خطای عمدی `plays` در `q6` با تأیید پیام خطای دستوری (`grammar-error` نه خطای املایی) و سپس `play` ← `q7` (`Who is a doctor?`) به همراه **کادر «بررسی اختیاری استدلال و اطمینان»** ← `q8` مرتب‌سازی `Who can draw well?`.
>   - چرخهٔ ۶مرحله‌ای مورد ویژه: خطای عمدی `He can swims.` در گام ۴ ← فعال‌سازی گام ۵ (`راهنمای متمرکز روی شرط ویژه`) ← اصلاح `He can swim.` ← تکمیل `sc1-c1` (`ride`) و `sc1-c2` (`Who is our teacher?`).
>   - پایان و بازیابی ۲بخشی: نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` (`پاسخ‌های درست: ۹ تمرین · تنوع قالب‌ها: ۳ قالب · چرخهٔ مورد ویژه گذرانده شد`) و **`۶ / ۶` چک سبز** برای `Who can speak English?` و `She can speak English.`.
>   - ماندگاری پس از Reload: `تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`، برچسب `تسلط در تمرین` روی `g7-2-2` و ایزوله‌ماندن `g7-2-3` (`0` پنل تمرین).
> - **بازبینی بصری و بهداشت محیط:** ۴ اسکرین‌شات (دسکتاپ روشن بازآموزی، دسکتاپ روشن پایان، دسکتاپ تیره پایان، موبایل `390×844`) بررسی بصری شد؛ **`0` خطای کنسول**، **`0` خطای صفحه**، **`0` بک‌تیک خام** و **`0px` سرریز افقی** در هر سه حالت تأیید و پوشهٔ موقت `.qa-tmp` کاملاً پاک‌سازی شد.
> - **سند جامع:** ردیف `g7-2-2` (خط ۷۶) در `grammar-teaching-system-master-plan.md` تیک زده شد (`تمرین و بازخورد اضافه شد`).
