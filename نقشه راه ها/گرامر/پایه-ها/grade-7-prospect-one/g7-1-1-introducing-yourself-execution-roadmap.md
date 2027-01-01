# نقشهٔ راه اجرایی مبحث `[g7-1-1]` — معرفی خود (`Introducing Yourself`)

> **پایه / کتاب / درس:** پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۱ (صفحات ۴۹ و ۵۰ جزوه — **چهارمین مبحث پایه هفتم `۴ / ۲۱`** و نخستین مبحث درس ۱)  
> **شناسهٔ مبحث:** `g7-1-1` (کلید سراسری رجیستری: `grade-7:g7-1-1` — **سی‌وسومین مبحث ثبت‌شده در کل سیستم**)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۲ (`2026-12-12`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۱، ردیف `g7-1-1`، خط ۷۲)*  
> - [`../grade-7__g7-0-1_to_g7-8-1.md`](../grade-7__g7-0-1_to_g7-8-1.md) *(خطوط ۲۰۶ تا ۲۶۶)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** زیرساخت کامل پایه هفتم (`retrieval-target-types-grade-7.ts`، `retrieval-grade-7.ts`، `topics/grade-7-topics.ts`، `grade-7-studio-guard.test.ts`) + تکمیل کامل درس ۰ پایه هفتم (`g7-0-1..g7-0-3`) و موتور تمرین و UI یکپارچهٔ ۳۲ مبحث پیشین  
> **وضعیت اجرا:** تکمیل و ممیزی نهایی شد ✅ (`۴ / ۴` قدم تکمیل و تأیید شدند)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی یا بک‌اند اضافه نمی‌شود؛ ارزیابی جای‌خالی‌ها، پذیرش هم‌زمان شکل کامل و مخفف (`What is` / `What's` و `I am` / `I'm`)، تشخیص خطاهای ۳گانه و بررسی بازیابی ۲بخشی به‌صورت خالص در TypeScript انجام می‌شوند.
2. **دست‌نخوردگی کامل منابع کتاب و ارجاع دقیق به ۶ تست منبع درس ۱ (`questions-lesson-1.ts`):**
   - فایل‌های `src/data/grade-7/grammar.ts` (خطوط ۱۵۱ تا ۱۷۷)، `src/data/grade-7/questions-lesson-1.ts`، `src/data/grade-7/book-meta.ts` و `src/data/grade-7/quiz-seed.ts` به هیچ وجه تغییر داده نمی‌شوند.
   - **تفکیک دقیق ۶ تست اختصاصی `g7-1-1` از ۱۹ تست درس ۱ (`src/data/grade-7/questions-lesson-1.ts`):**
     - خط ۱۸: تشخیص `first name` در `I am Hassan Lotfi.` (`Hassan`)
     - خط ۱۹: تشخیص `last name` در `I am Hassan Lotfi.` (`Lotfi`)
     - خط ۲۰: پاسخ دقیق به `What is your first name?` (`My first name is Ali.`)
     - خط ۲۱: پاسخ دقیق به `What is your last name?` (`My last name is Lotfi.`)
     - خط ۲۳: جای‌خالی فعل `is` در `What ________ your last name?` (`is`)
     - خط ۲۷: شکل مخفف درست `What is` (`What's`)
   - هر ۲ مثال رسمی بلوک `examples` (`What is your first name?` و `What is your last name?`) به‌همراه جمله‌های صریح بلوک متن/نکته (`I am Hassan Lotfi.`، `What is your name?`، `What's your name?`) با `origin: "textbook"` و مثال‌های تکمیلی سند بالادستی (`My first name is Reza and my last name is Karimi.`، `What's your family name? — It's Ahmadi.`) با `origin: "supplementary"` برچسب‌گذاری می‌شوند.
3. **بهره‌برداری صفر‌تغییر از UI و فایل‌های هسته (`Zero UI & Core Engine Churn`):**
   - هیچ تغییری در `src/components/book/grammar/*`، `types.ts`، `normalizer.ts`، `evaluator.ts`، `retrieval-target-types.ts`، `retrieval-dispatch.ts` و `registry.ts` اعمال نمی‌شود؛ اتصال `g7-1-1` تنها از طریق قلاب‌های پایه هفتم (`retrieval-target-types-grade-7.ts`، `retrieval-grade-7.ts`، `topics/grade-7-topics.ts`) صورت می‌گیرد.
   - جای‌خالی‌های مکالمه‌ای (`is` / `'s`، `My`، `last`، `first`) بدون حساسیت به بزرگ/کوچک بودن حروف (`caseSensitive` غیرفعال) ارزیابی می‌شوند تا دانش‌آموز پایه هفتم برای حروف بزرگ/کوچک در وسط مکالمه جریمه نشود.
   - **قانون خلوص LTR و پاکیزگی RTL:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn`، `rightFormulaEn`، `generalEn` و `specialEn` صرفاً شامل عبارت‌های خالص انگلیسی/ASCII خواهند بود؛ هیچ بک‌تیک خام `` ` `` در متن‌های فارسی قرار نمی‌گیرد و هیچ جای‌خالی پیشرو (`___`) درون گیومهٔ فارسیِ RTL باعث برهم‌خوردن جهت جمله نمی‌شود.
4. **پوشش کامل ۳ کد خطای اختصاصی سند بالادستی + مسیر پاسخ مبهم ایمن:**
   - `g7-1-1-first-last-swap`: جابه‌جا کردن `first name` (نام کوچک) و `last name / family name / surname` (نام خانوادگی).
   - `g7-1-1-your-my-no-shift`: تکرار `Your` در پاسخ به‌جای تبدیل به `My` (مانند `Your name is Ali` در پاسخ به `What's your name?`).
   - `g7-1-1-missing-verb-is`: حذف فعل `is` / `'s` در سؤال (مانند `What your name?`) یا غلط نوشتن آپاستروف `Whats` / `Whats'`.
   - هر ورودی خارج از پاسخ درست و خطاهای شناخته‌شده، بدون برچسب‌گذاری غلط به مسیر امن `ambiguousFallbackFa` (بررسی وجود فعل `is/'s`، تناسب `first/last` و تبدیل `your → my`) هدایت می‌شود.
5. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام) و انتقال گارد ایزولاسیون به `g7-1-2`:**
   - هیچ فایل جدید یا ویرایش‌شده‌ای نباید از `۱۹۰` خط خام عبور کند و تمام فایل‌های پایه هفتم زیر سقف‌های اختصاصی خود می‌مانند.
   - با ثبت رسمی `grade-7:g7-1-1`، بررسی ایزولاسیون مبحث ثبت‌نشدهٔ بعدی در `g7-0-1.test.ts`، `g7-0-2.test.ts`، `g7-0-3.test.ts` و `grade-7-studio-guard.test.ts` از `g7-1-1` به `g7-1-2` (`فعل to be`) منتقل می‌شود و `grade-8:g8-0-1` و `collocations:colloc-g-1` همچنان ایزوله می‌مانند.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types-grade-7.ts                (قدم ۱ — ویرایش ۲خطی: افزودن ۲ حالت g7-1-1-*؛ ≤ 22 خط)
    ├── introducing-yourself.ts                          (قدم ۱ — ایجاد: ثابت‌های منبع Hassan Lotfi، مترادف‌های last/family/surname، تشخیص ۳ کد خطا و تحلیلگر بازیابی ۲بخشی؛ ≤ 145 خط)
    ├── retrieval-introducing-yourself.ts                (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی g7-1-1 [کارت معرفی همکلاسی جدید + مکالمهٔ پرسش و پاسخ نام/فامیل]؛ ≤ 155 خط)
    ├── retrieval-grade-7.ts                             (قدم ۱ — ویرایش ۲خطی: ثبت ["g7-1-1-", checkIntroducingYourselfRetrievalSentence]؛ ≤ 35 خط)
    ├── topics/
    │   ├── grade-7-topics.ts                            (قدم ۲ — ویرایش ۲خطی: افزودن G7_1_1_TOPIC [۴ / ۲۱ پایه هفتم]؛ ≤ 18 خط)
    │   ├── g7-1-1-special-case.ts                       (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه — مترادف‌های last name / family name / surname و شکل مخفف What's؛ ≤ 125 خط)
    │   ├── g7-1-1-rules.ts                              (قدم ۲ — ایجاد: ۳ کد خطای g7-1-1 با نردبان ۳پله‌ای، نمودار ۳شاخه‌ای و الگوی دوخطی بازآموزی What's your ...? ↔ My ... is ...؛ ≤ 145 خط)
    │   ├── g7-1-1-items.ts                              (قدم ۲ — ایجاد: ۸ تمرین اصلی مرحله‌بندی‌شده ساده/متوسط/دشوار در ۳ قالب [mcq, fill-blank, word-order] با استدلال/اطمینان و پوشش ۶ تست منبع؛ ≤ 175 خط)
    │   ├── g7-1-1-extra-items.ts                        (قدم ۲ — ایجاد: ۲ تمرین تقویتی پس از بازآموزی مکالمه + ۲ تمرین انتقالی؛ ≤ 105 خط)
    │   └── g7-1-1.ts                                    (قدم ۲ — ایجاد: متادیتا، پیش‌نیازهای g7-0-1 و g7-0-3، تشخیصی ۲سؤالی، مثال‌های منبع + تکمیلی، مسیر ابهام و بازیابی ۲بخشی؛ ≤ 125 خط)
    └── __tests__/
        ├── introducing-yourself-retrieval.test.ts       (قدم ۱ — ایجاد: تست ثابت‌های منبع، ۳ تشخیص‌گر خطا، پذیرش What is/What's و I am/I'm، بازیابی ۲بخشی و سقف خطوط؛ ≤ 165 خط)
        ├── g7-0-1.test.ts / g7-0-2.test.ts / g7-0-3.test.ts (قدم ۲ — ویرایش ۱خطی: انتقال کلید ایزولاسیون از g7-1-1 به g7-1-2؛ هرکدام ≤ 185 خط)
        ├── g7-1-1.test.ts                               (قدم ۲ — ایجاد: تست رجیستری ۳۳ مبحث، انطباق منبع و ۶ تست L1، هر ۳ کد خطا، بازآموزی، چرخهٔ ۶مرحله‌ای What's/surname، نشست کامل و سقف خطوط؛ ≤ 185 خط)
        └── grade-7-studio-guard.test.ts                 (قدم ۳ — ویرایش کمینه: ثبت g7-0-1..g7-1-1، انتقال ایزولاسیون به g7-1-2 و افزودن سقف خطوط کل فایل‌های g7-1-1؛ ≤ 150 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | تحلیلگر خالص معرفی خود (`introducing-yourself.ts`) و بررسی‌کنندهٔ بازیابی ۲بخشی `g7-1-1` + اتصال در دیسپچر `grade-7` | Domain / Pure Logic | `introducing-yourself.ts`, `retrieval-introducing-yourself.ts`, ویرایش `retrieval-target-types-grade-7.ts` و `retrieval-grade-7.ts` + تست واحد | زیرساخت پایه هفتم (`g7-0-1..3`) | انجام شد ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `grade-7:g7-1-1` (با پوشش ۶ تست منبع L1) و ثبت در `grade-7-topics.ts` | Content / Data | `g7-1-1-special-case.ts`, `rules`, `items`, `extra-items`, `g7-1-1.ts`, ثبت در `grade-7-topics.ts` + تست واحد | قدم ۱ | انجام شد ✅ |
| **قدم ۳** | به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`grade-7-studio-guard.test.ts`) بدون تغییر UI | Integration / Guard | `grade-7-studio-guard.test.ts` (استقلال `g7-0-1..g7-1-1`، ایزولاسیون `g7-1-2` و کنترل خطوط) + راستی‌آزمایی تمام تست‌های قبلی | قدم ۱ و ۲ | انجام شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره، موبایل و ایزولاسیون `g7-1-2`) و تیک سند جامع | QA / Verification | ممیزی زندهٔ کرومیوم روی `/?book=grade-7&view=grammar` (`g7-1-1` و `g7-1-2`)، `0px` سرریز، `tsc`/`eslint`، و تیک ردیف `g7-1-1` در سند جامع | قدم ۳ | انجام شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** تحلیلگر معرفی خود و بازیابی ۲بخشی `g7-1-1` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `grade-7:g7-1-1` و ثبت در `grade-7-topics.ts` (`Content & Registry`)
- [x] **قدم ۳:** به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: تحلیلگر معرفی خود و بازیابی ۲بخشی `g7-1-1` (`Domain Extensions`)

**هدف:** ساخت ماژول تحلیلگر خالص الگوهای معرفی خود، مترادف‌های نام خانوادگی (`last name / family name / surname`)، پذیرش هم‌زمان `What is` / `What's` و `I am` / `I'm` (`introducing-yourself.ts`)، پیاده‌سازی بررسی‌کنندهٔ آفلاین تمرین بازیابی ۲بخشی `g7-1-1` (`retrieval-introducing-yourself.ts`) و اتصال ۲خطی آن به `retrieval-target-types-grade-7.ts` و `retrieval-grade-7.ts` بدون دست‌زدن به هیچ‌یک از فایل‌های هسته و بدون وابستگی به React/DOM.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-target-types-grade-7.ts` *(سقف ≤ ۲۲ خط؛ پس از اجرا `15` خط)*
  - افزودن ۲ حالت هدف بازیابی `g7-1-1`:
    `"g7-1-1-classmate-intro-card" | "g7-1-1-name-dialogue"`.
- [x] **ایجاد:** `src/lib/grammar-practice/introducing-yourself.ts` *(سقف ≤ ۱۴۵ خط؛ پس از اجرا `135` خط)*
  - ثابت‌های خالص منبع (صفحه ۴۹ جزوه):
    - `TEXTBOOK_INTRO_EXAMPLE`: `{ fullSentenceEn: "I am Hassan Lotfi.", firstName: "Hassan", lastName: "Lotfi" }`.
    - `LAST_NAME_SYNONYMS`: `["last name", "family name", "surname"]`.
    - `TEXTBOOK_NAME_QUESTIONS`: `["What is your name?", "What's your name?", "What is your first name?", "What is your last name?"]`.
  - توابع تشخیص خالص:
    - `detectMissingVerbIsInWhat(text)` (`g7-1-1-missing-verb-is`: تشخیص `What your name?` یا `Whats` / `Whats'` / `What'is` بدون فعل درست `is`/`'s`).
    - `detectYourMyNoShift(text)` (`g7-1-1-your-my-no-shift`: تشخیص پاسخ معرفی خود با `Your (first/last) name is ...` به‌جای `My ...`).
    - `detectFirstLastSwapHint(text)` (`g7-1-1-first-last-swap`: بررسی جابه‌جایی مشهود مثل `first name is Lotfi` یا `last name is Hassan`).
    - `analyzeClassmateIntroCard(text)`: بررسی کارت معرفی همکلاسی جدید با تفکیک دقیق `First name` و `Last name / Family name / Surname` و استفاده از ساختار درست معرفی (`My first name is ... and my last name is ...` یا `First name: ..., Last name: ...` با `I am / I'm`).
    - `analyzeNameDialogue(text)`: بررسی مکالمهٔ ۲خطی شامل پرسش درست با `What is / What's your (first/last/family) name?` (با فعل `is/'s`) و پاسخ درست با `My ... is ...` یا `I am / I'm ...` (با تبدیل صحیح `your → my`).
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-introducing-yourself.ts` *(سقف ≤ ۱۵۵ خط؛ پس از اجرا `139` خط)*
  - تابع خالص `checkIntroducingYourselfRetrievalSentence(sentence, lower, field, disclaimerFa)`:
    1. **`g7-1-1-classmate-intro-card` (تکمیل کارت معرفی یک همکلاسی جدید با تفکیک دقیق `First name` و `Last name` — دقیقاً مطابق سند بالادستی):**
       - چک ۱: تفکیک روشن `first name` (نام کوچک) همراه با نام مناسب.
       - چک ۲: تفکیک روشن `last name / family name / surname` (نام خانوادگی) همراه با فامیل متفاوت از نام کوچک.
       - چک ۳: سلامت ساختار جملهٔ معرفی (بدون حذف فعل `is/am` و بدون خطای `Your` به‌جای `My` یا جابه‌جایی `Hassan/Lotfi`).
    2. **`g7-1-1-name-dialogue` (مکالمهٔ کوتاه پرسش و پاسخ نام یا فامیل):**
       - چک ۱: پرسش درست با `What is` یا `What's` همراه با `your (first/last/family) name` (تشخیص دقیق خطای حذف `is` یا `Whats` بدون آپاستروف).
       - چک ۲: پاسخ با تبدیل درست `your → my` (`My (first/last) name is ...`) یا `I am / I'm ...` / `It's ...` (تشخیص خطای تکرار `Your` در پاسخ).
       - چک ۳: کامل بودن هر دو سوی مکالمه (حداقل ۶ واژه).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-7.ts` *(سقف ≤ ۳۵ خط؛ پس از اجرا `30` خط)*
  - افزودن ایمپورت `checkIntroducingYourselfRetrievalSentence` و ردیف `["g7-1-1-", checkIntroducingYourselfRetrievalSentence]`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/introducing-yourself-retrieval.test.ts` *(سقف ≤ ۱۶۵ خط؛ پس از اجرا `153` خط)*
  - آزمون تطابق ثابت‌های منبع صفحه ۴۹، ۳ تشخیص‌گر خطا، پذیرش `What is / What's` و `I am / I'm`، هر ۲ محور بازیابی (موارد درست، حذف `is`، تکرار `Your`، پاسخ خالی) و کنترل سقف خطوط و نبود ایمپورت React/DOM.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین (`۳۳۰` تست) + تست جدید `introducing-yourself-retrieval.test.ts` (`۴` تست — جمع `۳۳۴ / ۳۳۴`) ۱۰۰٪ سبز شوند.
- [x] فایل‌های مشترک زیر سقف‌های قفل‌شده بمانند (`retrieval-target-types-grade-7.ts ≤ ۲۲`، `retrieval-grade-7.ts ≤ ۳۵`) و `tsc --noEmit` + `eslint` با `۰` خطا عبور کنند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۱ (`2026-12-12`):**  
> - **تست‌های واحد:** `۳۳۴ / ۳۳۴` آزمون در تمام فایل‌های تست (`src/lib/grammar-studio-upgrade.test.ts` + تمام `src/lib/grammar-practice/__tests__/*.test.ts`) ۱۰۰٪ سبز (`fail: 0`)؛ شامل ۴ آزمون جدید در `introducing-yourself-retrieval.test.ts` (تطابق ثابت‌های منبع صفحه ۴۹، هر ۳ تشخیص‌گر خطا، پذیرش هم‌زمان `What is / What's` و `I am / I'm`، هر ۲ محور بازیابی از مسیر دیسپچر `grade-7` و نبود بک‌تیک خام در پیام‌های فارسی).  
> - **کنترل سقف خطوط خام (`split("\n").length`) و خلوص لایهٔ Domain (بدون React/DOM):**  
>   - `src/lib/grammar-practice/retrieval-target-types-grade-7.ts`: `۱۵` خط *(≤ ۲۲)*  
>   - `src/lib/grammar-practice/introducing-yourself.ts`: `۱۳۵` خط *(≤ ۱۴۵)*  
>   - `src/lib/grammar-practice/retrieval-introducing-yourself.ts`: `۱۳۹` خط *(≤ ۱۵۵)*  
>   - `src/lib/grammar-practice/retrieval-grade-7.ts`: `۳۰` خط *(≤ ۳۵)*  
>   - `src/lib/grammar-practice/__tests__/introducing-yourself-retrieval.test.ts`: `۱۵۳` خط *(≤ ۱۶۵)*  
> - **تایپ‌چک و لینت:** `tsc --noEmit` با کد خروج `۰` و `eslint` روی هر ۵ فایل قدم ۱ با `۰` خطا و `۰` هشدار عبور کرد؛ هیچ تغییری در هستهٔ موتور، `src/data/grade-7/*` و `src/components/book/grammar/*` اعمال نشد.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `grade-7:g7-1-1` و ثبت در `grade-7-topics.ts` (`Content & Registry`)

**هدف:** تدوین کامل بستهٔ تمرینی مبحث `grade-7:g7-1-1` مطابق تمام بندهای سند بالادستی و ۶ تست منبع درس ۱ (`questions-lesson-1.ts` خطوط ۱۸–۲۱، ۲۳ و ۲۷) — شامل تشخیصی ۲سؤالی، مثال‌های منبع + تکمیلی، هر ۳ کد خطای اختصاصی با نردبان ۳پله‌ای، چرخهٔ ۶مرحله‌ای مورد ویژه (`تعدد معادل‌های نام خانوادگی و شکل مخفف What's`)، کارت بازآموزی با الگوی دوخطی مکالمه (`What's your ...? ↔ My ... is ...`) با خلوص کامل LTR، ۸ تمرین مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با پرسش استدلال و اطمینان، تمرین‌های تقویتی/انتقالی و بازیابی ۲بخشی — و ثبت در `grade-7-topics.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-1-1-special-case.ts` *(سقف ≤ ۱۲۵ خط؛ پس از اجرا `102` خط)*
  - صادرات `G7_1_1_SPECIAL_CASE` — چرخهٔ ۶مرحله‌ای مورد ویژه دقیقاً مطابق سند بالادستی (**تعدد معادل‌های نام خانوادگی و شکل مخفف `What's`**):
    - گام ۱ (قاعدهٔ عمومی): برای پرسیدن نام کامل از `What is your name?` استفاده می‌کنیم.
    - گام ۲ (شرط کاربرد): هنگام پرسیدن فقط نام خانوادگی، هر سه عبارت `last name`، `family name` و `surname` معتبرند و `What's` شکل مخفف دقیق `What is` است (با آپاستروف پیش از `s`؛ نه `Whats` یا `Whats'`).
    - گام ۳ (مثال‌های مقایسه‌ای — `generalLabelFa: "پرسش نام کوچک یا کامل (First name / Full name):"`، `specialLabelFa: "پرسش نام خانوادگی با مخفف What's و مترادف‌ها:"`):
      - `What is your first name? — Hassan.` ↔ `What's your last name? — Lotfi.` *(مثال منبع ص ۴۹)*
      - `What is your family name? — Ahmadi.` ↔ `What's your surname? — Karimi.` *(تثبیت هر ۳ مترادف)*
    - گام ۴ (تشخیص — `mcq` دقیقاً مطابق سند بالادستی): «اگر پاسخ طرف مقابل فقط نام خانوادگی «Ahmadi» باشد، کدام سؤال دقیقاً مناسب است؟» ← گزینه‌ها `["What is your first name?", "What's your family name?", "What your last name?", "What is my last name?"]`؛ پاسخ درست `What's your family name?` (دام‌ها ← `g7-1-1-first-last-swap`، `g7-1-1-missing-verb-is`، `g7-1-1-your-my-no-shift`).
    - گام ۵ (راهنمای متمرکز): «پاسخ «احمدی» فقط نام خانوادگی است، پس باید سؤالی را انتخاب کنی که هم فعل `is/'s` داشته باشد و هم شامل `last name` یا مترادف آن (`family name` / `surname`) باشد.»
    - گام ۶ (۲ تمرین تثبیت در بافت تازه دقیقاً همسو با سند بالادستی):
      - `g7-1-1-sc1-c1` (`mcq`): «برای پاسخی که فقط نام کوچک «Maryam» است، کدام سؤال کاملاً درست است؟» ← `What's your first name?` (دام‌ها: `What's your last name?` ← `first-last-swap`، `What your first name?` ← `missing-verb-is`، `Whats' your first name?` ← `missing-verb-is`).
      - `g7-1-1-sc1-c2` (`fill-blank` بدون حساسیت حروف): `___ your surname? — It's Ahmadi.` ← پذیرش هم‌زمان `["what's", "what is"]` (نگاشت `what` / `whats` / `whats'` ← `g7-1-1-missing-verb-is`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-1-1-rules.ts` *(سقف ≤ ۱۴۵ خط؛ پس از اجرا `114` خط)*
  - هر ۳ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای (بدون بک‌تیک خام در متن‌های فارسی):
    1. `g7-1-1-first-last-swap`
    2. `g7-1-1-your-my-no-shift`
    3. `g7-1-1-missing-verb-is`
  - تعریف `G7_1_1_REMEDIATION` (`triggerAfterConsecutive: 2` — دقیقاً مطابق چرخهٔ بازآموزی سند بالادستی: **الگوی دوخطی مکالمه `What's your ...? ↔ My ... is ...`**):
    - **`decisionBranches` (۳ شاخهٔ تصمیم با `choiceEn` خالص LTR):**
      1. `۱. پرسش نام کامل، نام کوچک یا فامیل (همیشه با is یا 's)`: `What is / What's your ...?`
      2. `۲. تبدیل your به My در پاسخ معرفی خود`: `My (first/last) name is ... | I am / I'm ...`
      3. `۳. تفکیک نام کوچک از سه مترادف نام خانوادگی`: `first name vs last / family name / surname`
    - **`comparisonRows` (۴ ردیف دوخطی مکالمه با فرمول‌های خالص LTR):**
      1. پرسش نام کامل ↔ پاسخ معرفی کامل: `What's your name?` ↔ `I am Hassan Lotfi. / My name is Hassan Lotfi.`
      2. پرسش نام کوچک ↔ پاسخ نام کوچک: `What is your first name?` ↔ `My first name is Hassan.`
      3. پرسش نام خانوادگی ↔ پاسخ نام خانوادگی: `What's your last name?` ↔ `My last name is Lotfi.`
      4. سه مترادف نام خانوادگی + گارد حذف `is`: `What is = What's (NOT What your)` ↔ `last name = family name = surname`
    - **`reinforcementItemIds`:** `["g7-1-1-ref-1", "g7-1-1-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-1-1-items.ts` *(سقف ≤ ۱۷۵ خط؛ پس از اجرا `158` خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با پوشش کامل ۶ تست منبع درس ۱:**
    1. `g7-1-1-q1` (`easy` · `mcq` · `textbook` — منطبق با تست خط ۱۸ و ۱۹ `questions-lesson-1.ts`): تفکیک `Hassan` (`first name`) و `Lotfi` (`last name`) در جملهٔ منبع `I am Hassan Lotfi.`.
    2. `g7-1-1-q2` (`easy` · `mcq` · `textbook` — منطبق با تست خط ۲۷ `questions-lesson-1.ts`): انتخاب شکل مخفف درست `What is` ← `What's` (دام‌های منبع `Whats'`, `What'is`, `Whats` ← `g7-1-1-missing-verb-is`).
    3. `g7-1-1-q3` (`easy` · `mcq` · `textbook` — منطبق با تست خط ۲۰ `questions-lesson-1.ts`): انتخاب پاسخ درست به `What is your first name?` ← `My first name is Ali.` (دام‌ها: `My last name is Ahmadi.` ← `first-last-swap`، `Your first name is Ali.` ← `your-my-no-shift`، `What first name is Ali.` ← `missing-verb-is`).
    4. `g7-1-1-q4` (`medium` · `mcq` · `textbook` — **تلهٔ ۳گانهٔ `g7-1-1-your-my-no-shift` / مکالمه برای فعال‌سازی آسان کارت بازآموزی** + **پرسش استدلال و اطمینان سند بالادستی:** «چرا در این سؤال از `last name` و در پاسخ از `My` استفاده کردی؟»): مکالمهٔ منطبق با خط ۲۱ منبع (`A: What's your last name? — B: ___`) ← `My last name is Lotfi.` (۳ دام شامل تکرار `Your` ← `g7-1-1-your-my-no-shift`).
    5. `g7-1-1-q5` (`medium` · `fill-blank` · `textbook` — منطبق با خط ۲۳ منبع و تمرین متوسط سند بالادستی): `A: What ___ your last name?` ← پذیرش `["is", "'s"]` (نگاشت `are`, `am`, `your`, `name`, `s` ← `g7-1-1-missing-verb-is`).
    6. `g7-1-1-q6` (`medium` · `fill-blank` · `supplementary` — بخش دوم مکالمهٔ سند بالادستی): `A: What is your last name? — B: ___ last name is Alavi.` ← `["my"]` (نگاشت `your` ← `g7-1-1-your-my-no-shift`، `i` ← `g7-1-1-your-my-no-shift`).
    7. `g7-1-1-q7` (`hard` · `mcq` · `supplementary` + **پرسش استدلال و اطمینان**): انتخاب مکالمهٔ کاملاً سالم از میان ۴ مکالمه (تشخیص هم‌زمان نبود `is`، جابه‌جایی `first/last` و تکرار `Your`) ← `A: What's your family name? — B: My family name is Karimi.`.
    8. `g7-1-1-q8` (`hard` · `word-order` · `supplementary` — دقیقاً مطابق سطح دشوار سند بالادستی): مرتب‌سازی `["name", "your", "What's", "first", "?"]` ← `["What's your first name?", "What's your first name", "What is your first name?", "What is your first name"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-1-1-extra-items.ts` *(سقف ≤ ۱۰۵ خط؛ پس از اجرا `96` خط)*
  - **۲ تمرین تقویتی (Reinforcement) پس از بازآموزی مکالمه:**
    - `g7-1-1-ref-1` (`mcq` · `textbook`): انتخاب جملهٔ بدون خطای حذف `is` و با تبدیل درست `your → my`: `A: What is your name? — B: I am Hassan Lotfi.`.
    - `g7-1-1-ref-2` (`fill-blank` · `supplementary`): `A: What's your first name? — B: ___ first name is Reza.` ← `["my"]` (`your` ← `g7-1-1-your-my-no-shift`).
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳:**
    - `g7-1-1-tr-1` (`mcq` · `supplementary`): تطبیق `Reza Karimi` با جملهٔ `My first name is Reza and my last name is Karimi.`.
    - `g7-1-1-tr-2` (`mcq` · `textbook`): «کدام سه عبارت انگلیسی هر سه به معنی «نام خانوادگی» هستند؟» ← `last name / family name / surname`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-1-1.ts` *(سقف ≤ ۱۲۵ خط؛ پس از اجرا `120` خط)*
  - متادیتا (`bookId: "grade-7"`, `lessonId: "g7-1-1"`, `lessonNumber: 1`)، پیش‌نیازهای `g7-0-1` و `g7-0-3`.
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق سند بالادستی):
    1. «در نام Hassan Lotfi کدام بخش first name (نام کوچک) و کدام بخش last name (نام خانوادگی) است؟» ← `Hassan نام کوچک و Lotfi نام خانوادگی است`.
    2. «شکل مخفف درست عبارت What is کدام است؟» ← `What's`.
  - **مثال‌های منبع (`origin: "textbook"`) + مثال‌های تکمیلی (`origin: "supplementary"`):**
    - `What is your first name?` / `What is your last name?` (۲ مثال دقیق بلوک `examples` ص ۴۹) + `I am Hassan Lotfi.` / `What is your name? / What's your name?` (از بلوک متن/نکته ص ۴۹)
    - `My first name is Reza and my last name is Karimi.` / `What's your family name? — It's Ahmadi.` (`supplementary`)
  - **مسیر ابهام (`ambiguousFallbackFa`):** راهنمای امن بدون برچسب‌گذاری غلط برای بررسی وجود فعل `is/'s`، تفکیک `first/last` و تبدیل `your → my`.
  - **پیکربندی تمرین بازیابی ۲بخشی (`retrievalPrompt`):**
    1. `g7-1-1-ret-card` (`g7-1-1-classmate-intro-card`): تکمیل کارت معرفی یک همکلاسی جدید با تفکیک دقیق `First name` و `Last name`.
    2. `g7-1-1-ret-dialogue` (`g7-1-1-name-dialogue`): نوشتن مکالمهٔ کوتاه پرسش نام یا فامیل با `What is / What's your ...?` و پاسخ با `My ... is ...` یا `I am / I'm ...`.
  - **معیار پایان (`completionRule`):** `{ minCorrect: 5, minDistinctFormats: 3, requireSpecialCase: true }`.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-7-topics.ts` *(سقف ≤ ۱۸ خط؛ پس از اجرا `15` خط)*
  - افزودن ایمپورت `G7_1_1_TOPIC` و ثبت `[G7_0_1_TOPIC, G7_0_2_TOPIC, G7_0_3_TOPIC, G7_1_1_TOPIC]`.
- [x] **ویرایش ۱خطی:** `src/lib/grammar-practice/__tests__/g7-0-1.test.ts` (`164` خط)، `g7-0-2.test.ts` (`155` خط)، `g7-0-3.test.ts` (`160` خط) و هم‌ترازی ۱خطی ایزولاسیون در `grade-7-studio-guard.test.ts` (`108` خط) *(انتقال کلید ایزولاسیون ثبت‌نشده از `g7-1-1` به `g7-1-2`)*.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g7-1-1.test.ts` *(سقف ≤ ۱۸۵ خط؛ پس از اجرا `176` خط)*
  - آزمون رجیستری `۳۳` مبحث و ایزولاسیون `g7-1-2` / `grade-8` / `collocations`، انطباق مثال‌های ص ۴۹ و پوشش ۶ تست منبع L1، هر ۳ کد خطا + پذیرش `is/'s` و `What is/What's`، خلوص LTR و ۰ بک‌تیک خام، نشست کامل شامل بازآموزی مکالمه، چرخهٔ ۶مرحله‌ای `What's/surname` (شامل گام ۵)، بازیابی ۲بخشی و سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] تمام تست‌های واحد پیشین (`۳۳۴` تست) + تست جامع `g7-1-1.test.ts` (`۴` تست — جمع `۳۳۸ / ۳۳۸`) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشته باشد و `src/data/grade-7/*`، `src/components/book/grammar/*` و فایل‌های هستهٔ موتور کاملاً دست‌نخورده بمانند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۲ (`2026-12-12`):**  
> - **تست‌های واحد:** `۳۳۸ / ۳۳۸` آزمون در تمام فایل‌های تست (`src/lib/grammar-studio-upgrade.test.ts` + تمام `src/lib/grammar-practice/__tests__/*.test.ts`) ۱۰۰٪ سبز (`fail: 0`)؛ شامل ۴ آزمون جامع جدید در `g7-1-1.test.ts` (ثبت `۳۳` مبحث در رجیستری و ایزولاسیون `g7-1-2` / `grade-8` / `collocations`، انطباق دقیق مثال‌های ص ۴۹ و پوشش ۶ تست منبع درس ۱، ارزیاب هر ۳ کد خطا + پذیرش `is/'s` و `What's/What is` + مسیر ابهام امن، و نشست کامل از تشخیصی ۲سؤالی تا بازآموزی مکالمه با خلوص کامل LTR، چرخهٔ ۶مرحله‌ای `What's/surname` شامل گام ۵ و بازیابی ۲بخشی).  
> - **کنترل سقف خطوط خام (`split("\n").length`) و خلوص لایهٔ Content/Data (بدون React/DOM و با `۰` بک‌تیک خام):**  
>   - `src/lib/grammar-practice/topics/g7-1-1-special-case.ts`: `۱۰۲` خط *(≤ ۱۲۵)*  
>   - `src/lib/grammar-practice/topics/g7-1-1-rules.ts`: `۱۱۴` خط *(≤ ۱۴۵)*  
>   - `src/lib/grammar-practice/topics/g7-1-1-items.ts`: `۱۵۸` خط *(≤ ۱۷۵)*  
>   - `src/lib/grammar-practice/topics/g7-1-1-extra-items.ts`: `۹۶` خط *(≤ ۱۰۵)*  
>   - `src/lib/grammar-practice/topics/g7-1-1.ts`: `۱۲۰` خط *(≤ ۱۲۵)*  
>   - `src/lib/grammar-practice/topics/grade-7-topics.ts`: `۱۵` خط *(≤ ۱۸)*  
>   - `src/lib/grammar-practice/__tests__/g7-1-1.test.ts`: `۱۷۶` خط *(≤ ۱۸۵)*  
>   - هم‌ترازی ۱خطی ایزولاسیون (`g7-1-1 → g7-1-2`): `g7-0-1.test.ts` (`۱۶۴` خط)، `g7-0-2.test.ts` (`۱۵۵` خط)، `g7-0-3.test.ts` (`۱۶۰` خط)، `grade-7-studio-guard.test.ts` (`۱۰۸` خط).  
> - **تایپ‌چک و لینت:** `tsc --noEmit` با کد خروج `۰` و `eslint` روی تمام فایل‌های ایجاد و ویرایش‌شدهٔ قدم ۲ با `۰` خطا و `۰` هشدار عبور کرد؛ هیچ تغییری در `src/data/grade-7/*`، `src/components/book/grammar/*` و فایل‌های هستهٔ موتور اعمال نشد.

---

### قدم ۳: به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`Integration Guard`)

**هدف:** بدون هیچ تغییری در کامپوننت‌های UI و بدون دست‌کاری `grammar-studio-upgrade.test.ts`، به‌روزرسانی `grade-7-studio-guard.test.ts` برای قفل‌کردن ثبت `g7-0-1..g7-1-1`، استقلال ذخیره‌سازی `practiceProgressByBook["grade-7"]["g7-1-1"]` از مباحث درس ۰ و سایر پایه‌ها و `completedByBook`، ایزولاسیون `grade-7:g7-1-2` و `grade-8:g8-0-1`، و کنترل خودکار سقف خطوط و خلوص TypeScript برای تمام فایل‌های پایه هفتم.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/__tests__/grade-7-studio-guard.test.ts` *(سقف ≤ ۱۵۰ خط؛ پس از اجرا `117` خط)*
  - تأیید ثبت `g7-0-1..g7-1-1` و انتقال ایزولاسیون به `grade-7:g7-1-2`، `grade-8:g8-0-1` و `collocations:colloc-g-1`.
  - آزمون استقلال رکورد `practiceProgressByBook["grade-7"]["g7-1-1"]` از `g7-0-1..g7-0-3`، پایه‌های دهم تا دوازدهم و `completedByBook["grade-7"]`.
  - افزودن تمام فایل‌های جدید `g7-1-1` به گارد خودکار سقف خطوط خام (`≤ cap && ≤ ۱۹۰`) و نبود ایمپورت `react` / `document` / `window`.

**معیار پذیرش قدم ۳:**
- [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`۳۳۸ / ۳۳۸`) با `۰` شکست.
- [x] اجرای `tsc --noEmit` و `eslint` روی تمام فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار، بدون تغییر در UI و منابع کتاب.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۳ (`2026-12-13`):**  
> - **تست‌های واحد:** `۳۳۸ / ۳۳۸` آزمون در `src/lib/grammar-studio-upgrade.test.ts` و تمام `src/lib/grammar-practice/__tests__/*.test.ts` با `۰` شکست (`fail: 0`) عبور کردند.  
> - **گارد ایزولاسیون و سقف خطوط:** فایل `src/lib/grammar-practice/__tests__/grade-7-studio-guard.test.ts` با `۱۱۷` خط (`≤ ۱۵۰`) ثبت `g7-0-1..g7-1-1`، ایزولاسیون `grade-7:g7-1-2` / `grade-8:g8-0-1` / `collocations:colloc-g-1`، استقلال کامل `practiceProgressByBook["grade-7"]["g7-1-1"]` از مباحث درس ۰ و سایر پایه‌ها و `completedByBook`، دست‌نخوردگی `grammar-studio-upgrade.test.ts` (`۱۸۵` خط)، و سقف خطوط و نبود React/DOM تمام فایل‌های پایه هفتم را به‌صورت خودکار قفل کرد.  
> - **تایپ‌چک و لینت:** `tsc --noEmit` (کد خروج `۰`) و `eslint` روی کل ۱۶ فایل ایجاد و ویرایش‌شدهٔ `g7-1-1` با `۰` خطا و `۰` هشدار تأیید شدند.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری نخستین مبحث درس ۱ پایه هفتم (`grade-7:g7-1-1`) در مرورگر واقعی کرومیوم (دسکتاپ تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق بازآموزی دوخطی مکالمه (`What's your ...? ↔ My ... is ...`)، پذیرش هم‌زمان `is/'s` و `What is/What's` در جای‌خالی، چیدمان `What's your first name?`، چرخهٔ ۶مرحله‌ای `last/family name/surname` و `What's` (شامل گام ۵)، بازیابی ۲بخشی، ماندگاری پیشرفت پس از بارگذاری مجدد (`تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-1-2`، سپس تیک‌زدن سند جامع و ثبت گزارش‌های ممیزی.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام تست‌های واحد در `src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts`.
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های جدید و دست‌نخوردگی کامل `src/data/grade-7/*` و `src/components/book/grammar/*`.
  - [x] اجرای `tsc --noEmit` و `eslint` با `۰` خطا و `۰` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (دسکتاپ `1440×900` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-7&view=grammar` ← تأیید نمایش شمارندهٔ `تمرین: ۰/۲۱` و ایزوله‌بودن کامل مبحث ثبت‌نشدهٔ `g7-1-2` (`0` پنل تمرین ساختاریافته روی `g7-1-2`).
  - [x] انتخاب `g7-1-1` (معرفی خود) و عبور کامل از جریان `#grammar-practice-g7-1-1`:
    - بررسی تشخیصی ۲سؤالی آغازین (`Hassan/Lotfi` و `What's`) ← ورود به تمرین‌ها.
    - حل `q1..q3` و ایجاد ۲ خطای پیاپی `g7-1-1-your-my-no-shift` روی `q4` برای فعال‌سازی **کارت بازآموزی الگوی دوخطی مکالمه** ← تکمیل ۲ تمرین تقویتی (`ref-1` و `ref-2`) ← حل `q5` (`'s`)، `q6` (`MY` بدون حساسیت حروف)، `q7` (+ کادر استدلال/اطمینان) و `q8` (چیدمان `What's your first name?`).
    - عبور از چرخهٔ ۶مرحله‌ای مورد ویژهٔ مترادف‌های نام خانوادگی و `What's` (شامل خطای عمدی در گام ۴ ← گام ۵ راهنمای متمرکز ← اصلاح به `What's your family name?` ← تکمیل `sc1-c1` و `sc1-c2` با `What is`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` و بررسی آفلاین بازیابی ۲بخشی (کارت معرفی همکلاسی جدید + مکالمهٔ پرسش و پاسخ نام/فامیل).
    - بارگذاری مجدد صفحه و تأیید ماندگاری `تمرین: ۱/۲۱` و برچسب `تسلط در تمرین` روی `g7-1-1` (مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-1-2`.
  - [x] بازبینی بصری اسکرین‌شات‌های دسکتاپ روشن/تیره و موبایل `390×844`: خوانایی کامل فارسی RTL و انگلیسی خالص LTR (بدون بک‌تیک خام)، `0px` سرریز افقی و `0` خطای کنسول/صفحه.
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `g7-1-1` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) (خط ۷۲) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی و راستی‌آزمایی نهایی قدم ۴ (`2026-12-13`):**  
> - **تست‌ها، تایپ‌چک و لینت نهایی:** `۳۳۸ / ۳۳۸` تست واحد (`fail: 0`)، `tsc --noEmit` (کد خروج `۰`) و `eslint` روی تمام فایل‌های `g7-1-1` (`۰` خطا / `۰` هشدار) تأیید شدند؛ تمام فایل‌ها زیر سقف‌های اختصاصی و `≤ ۱۹۰` خط خام و کاملاً مستقل از React/DOM باقی ماندند و `src/data/grade-7/*` و `src/components/book/grammar/*` کاملاً دست‌نخورده ماندند.  
> - **ممیزی مرورگر زندهٔ Chromium (`http://127.0.0.1:3000/?book=grade-7&view=grammar`):**  
>   - پیش از شروع و پس از بارگذاری مجدد: `۰` پنل تمرین روی `g7-1-2` (ایزولاسیون کامل) و شمارنده‌های آغازین `تمرین: ۰/۲۱` و `مطالعه: ۰/۲۱`.  
>   - عبور سرتاسری از `#grammar-practice-g7-1-1`: تشخیصی ۲سؤالی ← `q1..q3` ← فعال‌سازی کارت بازآموزی مکالمه پس از ۲ خطای `g7-1-1-your-my-no-shift` روی `q4` ← ۲ تقویتی (`ref-1`, `ref-2`) ← `q5` (`'s`)، `q6` (`MY`)، `q7` (+ کادر استدلال و اطمینان)، `q8` (`What's your first name?`) ← چرخهٔ ۶مرحله‌ای مورد ویژه شامل گام ۵ (`راهنمای متمرکز روی شرط ویژه`) و `sc1-c2` (`What is`) ← بنر موفقیت ← قبولی هر ۶ چک در بازیابی ۲بخشی.  
>   - ماندگاری پس از بارگذاری مجدد: `تمرین: ۱/۲۱` و برچسب `تسلط در تمرین` روی `g7-1-1` با حفظ استقلال `مطالعه: ۰/۲۱`.  
>   - بازبینی بصری دسکتاپ روشن/تیره (`1440×900`) و موبایل (`390×844`): `0px` سرریز افقی در هر سه حالت، `0` خطای کنسول، `0` خطای صفحه، `0` بک‌تیک خام، خلوص کامل LTR در کارت بازآموزی و پاکیزگی کامل پس از حذف اسکرین‌شات‌های موقت.  
> - **بستن پوشش:** ردیف `g7-1-1` در `grammar-teaching-system-master-plan.md` (خط ۷۲) به `- [x]` و وضعیت `تمرین و بازخورد اضافه شد` به‌روزرسانی شد.
