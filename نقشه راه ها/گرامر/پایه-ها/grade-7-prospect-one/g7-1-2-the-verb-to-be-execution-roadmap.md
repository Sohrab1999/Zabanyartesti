# نقشهٔ راه اجرایی مبحث `[g7-1-2]` — فعل `to be` (`The Verb To Be`)

> **پایه / کتاب / درس:** پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۱ (صفحات ۴۸ و ۴۹ جزوه — **پنجمین مبحث پایه هفتم `۵ / ۲۱`** و دومین مبحث درس ۱)  
> **شناسهٔ مبحث:** `g7-1-2` (کلید سراسری رجیستری: `grade-7:g7-1-2` — **سی‌وچهارمین مبحث ثبت‌شده در کل سیستم**)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۳ (`2026-12-13`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۱، ردیف `g7-1-2`، خط ۷۳)*  
> - [`../grade-7__g7-0-1_to_g7-8-1.md`](../grade-7__g7-0-1_to_g7-8-1.md) *(خطوط ۲۶۷ تا ۳۳۳)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** زیرساخت کامل پایه هفتم (`retrieval-target-types-grade-7.ts`، `retrieval-grade-7.ts`، `topics/grade-7-topics.ts`، `grade-7-studio-guard.test.ts`) + تکمیل کامل ۴ مبحث پیشین پایه هفتم (`g7-0-1..g7-1-1`) و موتور تمرین و UI یکپارچهٔ ۳۳ مبحث پیشین  
> **وضعیت اجرا:** تکمیل شد ✅ (`۴ / ۴` قدم تکمیل‌شده و ممیزی نهایی تأیید شد)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی یا بک‌اند اضافه نمی‌شود؛ ارزیابی جای‌خالی‌ها، پذیرش هم‌زمان شکل کامل و مخفف (`am/'m`, `is/'s`, `are/'re`, `It is/It's`, `You are/You're`)، گارد اختصاصی خطای نگارشی `Its` در برابر `It's`، تشخیص خطاهای ۴گانه و بررسی بازیابی ۲بخشی به‌صورت خالص در TypeScript انجام می‌شوند.
2. **دست‌نخوردگی کامل منابع کتاب، ارجاع دقیق به ۴ تست منبع درس ۱ (`questions-lesson-1.ts`) و مدیریت مرز مبحث:**
   - فایل‌های `src/data/grade-7/grammar.ts` (خطوط ۱۷۹ تا ۲۲۲)، `src/data/grade-7/questions-lesson-1.ts`، `src/data/grade-7/book-meta.ts` و `src/data/grade-7/quiz-seed.ts` به هیچ وجه تغییر داده نمی‌شوند.
   - **تفکیک دقیق ۴ تست اختصاصی `g7-1-2` از ۱۹ تست درس ۱ (`src/data/grade-7/questions-lesson-1.ts`):**
     - خط ۲۴: `I ________ a student.` (`am`)
     - خط ۲۵: `She ________ my English teacher.` (`is`)
     - خط ۲۶: `We ________ in the classroom.` (`are`)
     - خط ۲۸: `مخفف درست «They are» کدام است؟` (`They're` در برابر دام‌های `Thier`, `They is`, `Them're`)
   - هر ۴ مثال عینی بلوک `examples` صفحه ۴۸ (`Tell me your name.`، `Let's talk to him.`، `My name is Hassan.`، `many friends`) به‌همراه جفت‌های جدول صرف صفحه ۴۹ (`I am / I'm` تا `They are / They're`) با `origin: "textbook"` و مثال‌های تکمیلی سند بالادستی (`She is a student.`، `They're in the classroom.`، `We have many books.`) با `origin: "supplementary"` برچسب‌گذاری می‌شوند.
   - **توازن و مرز آموزشی:** تمرکز اصلی تمرین‌ها روی صرف `to be` (`am / is / are` + مخفف‌ها + گارد غلط چاپی `Its` خط ۲۰۴ منبع) است و ۶ قاعدهٔ جایگاه کلمات صفحه ۴۸ (`Tell me`، `talk to him`، `many friends`) صرفاً در سطح آشنایی پایه سنجیده می‌شوند تا هیچ تداخلی با مبحث جامع ضمایر مفعولی پایه نهم (`g9-6-1`) ایجاد نشود.
3. **بهره‌برداری صفر‌تغییر از UI و فایل‌های هسته (`Zero UI & Core Engine Churn`):**
   - هیچ تغییری در `src/components/book/grammar/*`، `types.ts`، `normalizer.ts`، `evaluator.ts`، `retrieval-target-types.ts`، `retrieval-dispatch.ts` و `registry.ts` اعمال نمی‌شود؛ اتصال `g7-1-2` تنها از طریق قلاب‌های پایه هفتم (`retrieval-target-types-grade-7.ts`، `retrieval-grade-7.ts`، `topics/grade-7-topics.ts`) صورت می‌گیرد.
   - جای‌خالی‌های `to be` (`am/'m`، `is/'s`، `are/'re`، `You are/You're`، `It is/It's`) بدون حساسیت به بزرگ/کوچک بودن حروف (`caseSensitive` غیرفعال) ارزیابی می‌شوند، اما `Its` بدون آپاستروف از طریق `itemErrorRules` پیش از فاصلهٔ املایی دقیقاً به کد خطای `g7-1-2-its-vs-it-is` نگاشت می‌شود (هرگز صرفاً لغزش املایی تلقی نمی‌شود).
   - **قانون خلوص LTR و پاکیزگی RTL:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn`، `rightFormulaEn`، `generalEn` و `specialEn` صرفاً شامل عبارت‌های خالص انگلیسی/ASCII خواهند بود؛ هیچ بک‌تیک خام `` ` `` در متن‌های فارسی قرار نمی‌گیرد و هیچ جای‌خالی پیشرو (`___`) درون گیومهٔ فارسیِ RTL قرار داده نمی‌شود.
4. **پوشش کامل ۴ کد خطای اختصاصی سند بالادستی + مسیر پاسخ مبهم ایمن:**
   - `g7-1-2-be-agreement`: عدم تطابق `am/is/are` با فاعل (`She are`, `They is`, `I is`, `You is`).
   - `g7-1-2-its-vs-it-is`: نوشتن `Its` بدون آپاستروف به‌جای مخفف `It's` (تذکر صریح خط ۲۰۴ جزوه).
   - `g7-1-2-subject-pronoun-after-verb-prep`: آوردن ضمیر فاعلی بعد از فعل یا حرف اضافه (`Tell I`, `talk to he`).
   - `g7-1-2-singular-after-many`: آوردن اسم مفرد بعد از `many` (`many friend`).
   - هر ورودی خارج از پاسخ درست و خطاهای شناخته‌شده، بدون برچسب‌گذاری غلط به مسیر امن `ambiguousFallbackFa` (یافتن فاعل جمله و تطبیق با جدول سه‌گانهٔ `I → am / He, She, It → is / You, We, They → are`) هدایت می‌شود.
5. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام) و انتقال گارد ایزولاسیون به `g7-1-3`:**
   - هیچ فایل جدید یا ویرایش‌شده‌ای نباید از `۱۹۰` خط خام عبور کند و تمام فایل‌های پایه هفتم زیر سقف‌های اختصاصی خود می‌مانند.
   - با ثبت رسمی `grade-7:g7-1-2`، بررسی ایزولاسیون مبحث ثبت‌نشدهٔ بعدی در `g7-0-1.test.ts`، `g7-0-2.test.ts`، `g7-0-3.test.ts`، `g7-1-1.test.ts` و `grade-7-studio-guard.test.ts` از `g7-1-2` به `g7-1-3` (`القاب احترام — Titles of Respect`) منتقل می‌شود (همراه با هم‌ترازی سقف `grade-7-topics.ts` به `≤ ۲۰` خط در تست‌های قدیمی درس ۰).

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types-grade-7.ts                (قدم ۱ — ویرایش ۲خطی: افزودن ۲ حالت g7-1-2-*؛ ≤ 22 خط)
    ├── verb-to-be.ts                                    (قدم ۱ — ایجاد: ثابت‌های جدول صرف ۸ردیفه + ۴ مثال ص ۴۸، تشخیص ۴ کد خطا و تحلیلگر بازیابی ۲بخشی؛ ≤ 145 خط)
    ├── retrieval-verb-to-be.ts                          (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی g7-1-2 [معرفی ۳جمله‌ای I / My sister / We + کاربرد مخفف و قواعد ص ۴۸]؛ ≤ 155 خط)
    ├── retrieval-grade-7.ts                             (قدم ۱ — ویرایش ۲خطی: ثبت ["g7-1-2-", checkVerbToBeRetrievalSentence]؛ ≤ 35 خط)
    ├── topics/
    │   ├── grade-7-topics.ts                            (قدم ۲ — ویرایش ۲خطی: افزودن G7_1_2_TOPIC [۵ / ۲۱ پایه هفتم]؛ ≤ 20 خط)
    │   ├── g7-1-2-special-case.ts                       (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه — نگارش دقیق It's در برابر Its و جمع‌بودن You با are حتی برای یک نفر؛ ≤ 125 خط)
    │   ├── g7-1-2-rules.ts                              (قدم ۲ — ایجاد: ۴ کد خطای g7-1-2 با نردبان ۳پله‌ای، نمودار سه‌ستونهٔ am/is/are و بستهٔ بازآموزی مفرد/جمع + مخفف‌ها؛ ≤ 155 خط)
    │   ├── g7-1-2-items.ts                              (قدم ۲ — ایجاد: ۸ تمرین اصلی مرحله‌بندی‌شده ساده/متوسط/دشوار در ۳ قالب [mcq, fill-blank, word-order] با استدلال/اطمینان و پوشش ۴ تست منبع L1؛ ≤ 175 خط)
    │   ├── g7-1-2-extra-items.ts                        (قدم ۲ — ایجاد: ۲ تمرین تقویتی کوتاه پس از بازآموزی am/is/are + ۲ تمرین انتقالی؛ ≤ 105 خط)
    │   └── g7-1-2.ts                                    (قدم ۲ — ایجاد: متادیتا، پیش‌نیاز g7-0-3، تشخیصی ۲سؤالی، ۴ مثال منبع + تکمیلی، مسیر ابهام و بازیابی ۲بخشی؛ ≤ 125 خط)
    └── __tests__/
        ├── verb-to-be-retrieval.test.ts                 (قدم ۱ — ایجاد: تست جدول ۸ردیفه و ۴ مثال ص ۴۸، هر ۴ تشخیص‌گر خطا، گارد Its/It's، بازیابی ۲بخشی و سقف خطوط؛ ≤ 165 خط)
        ├── g7-0-1.test.ts .. g7-1-1.test.ts             (قدم ۲ — ویرایش کمینه: انتقال کلید ایزولاسیون از g7-1-2 به g7-1-3 و سقف grade-7-topics.ts ≤ 20؛ هرکدام ≤ 185 خط)
        ├── g7-1-2.test.ts                               (قدم ۲ — ایجاد: تست رجیستری ۳۴ مبحث، انطباق منبع و ۴ تست L1، هر ۴ کد خطا، بازآموزی سه‌ستونه، چرخهٔ ۶مرحله‌ای You are/It's، نشست کامل و سقف خطوط؛ ≤ 185 خط)
        └── grade-7-studio-guard.test.ts                 (قدم ۳ — ویرایش کمینه: ثبت g7-0-1..g7-1-2، انتقال ایزولاسیون به g7-1-3 و افزودن سقف خطوط کل فایل‌های g7-1-2؛ ≤ 150 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | تحلیلگر خالص فعل `to be` (`verb-to-be.ts`) و بررسی‌کنندهٔ بازیابی ۲بخشی `g7-1-2` + اتصال در دیسپچر `grade-7` | Domain / Pure Logic | `verb-to-be.ts`, `retrieval-verb-to-be.ts`, ویرایش `retrieval-target-types-grade-7.ts` و `retrieval-grade-7.ts` + تست واحد | زیرساخت پایه هفتم (`g7-0-1..g7-1-1`) | انجام شد ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `grade-7:g7-1-2` (با پوشش ۴ تست منبع L1 و گارد `Its/It's`) و ثبت در `grade-7-topics.ts` | Content / Data | `g7-1-2-special-case.ts`, `rules`, `items`, `extra-items`, `g7-1-2.ts`, ثبت در `grade-7-topics.ts` + تست واحد | قدم ۱ | انجام شد ✅ |
| **قدم ۳** | به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`grade-7-studio-guard.test.ts`) بدون تغییر UI | Integration / Guard | `grade-7-studio-guard.test.ts` (استقلال `g7-0-1..g7-1-2`، ایزولاسیون `g7-1-3` و کنترل خطوط) + راستی‌آزمایی تمام تست‌های قبلی | قدم ۱ و ۲ | انجام شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره، موبایل و ایزولاسیون `g7-1-3`) و تیک سند جامع | QA / Verification | ممیزی زندهٔ کرومیوم روی `/?book=grade-7&view=grammar` (`g7-1-2` و `g7-1-3`)، `0px` سرریز، `tsc`/`eslint`، و تیک ردیف `g7-1-2` در سند جامع | قدم ۳ | انجام شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** تحلیلگر فعل `to be` و بازیابی ۲بخشی `g7-1-2` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `grade-7:g7-1-2` و ثبت در `grade-7-topics.ts` (`Content & Registry`)
- [x] **قدم ۳:** به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: تحلیلگر فعل `to be` و بازیابی ۲بخشی `g7-1-2` (`Domain Extensions`)

**هدف:** ساخت ماژول تحلیلگر خالص جدول صرف ۸ردیفهٔ `to be`، مخفف‌ها، گارد غلط چاپی `Its` (خط ۲۰۴ منبع) و قواعد پایهٔ صفحه ۴۸ (`verb-to-be.ts`)، پیاده‌سازی بررسی‌کنندهٔ آفلاین تمرین بازیابی ۲بخشی `g7-1-2` (`retrieval-verb-to-be.ts`) و اتصال ۲خطی آن به `retrieval-target-types-grade-7.ts` و `retrieval-grade-7.ts` بدون دست‌زدن به هیچ‌یک از فایل‌های هسته و بدون وابستگی به React/DOM.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-target-types-grade-7.ts` *(۱۷ خط خام / سقف ≤ ۲۲ خط)*
  - افزودن ۲ حالت هدف بازیابی `g7-1-2`:
    `"g7-1-2-three-sentence-intro" | "g7-1-2-contraction-and-position"`.
- [x] **ایجاد:** `src/lib/grammar-practice/verb-to-be.ts` *(۱۳۷ خط خام / سقف ≤ ۱۴۵ خط)*
  - ثابت‌های خالص منبع (صفحات ۴۸ و ۴۹ جزوه):
    - `TEXTBOOK_TO_BE_ROWS`: جدول دقیق ۸ردیفه از `I am / I'm` تا `They are / They're` (شامل هر دو ردیف `You are / You're` مفرد و جمع).
    - `TEXTBOOK_PAGE48_EXAMPLES`: ۴ مثال عینی بلوک `examples` (`Tell me your name.`، `Let's talk to him.`، `My name is Hassan.`، `many friends`).
  - توابع تشخیص خالص برای هر ۴ کد خطا:
    - `detectBeAgreementError(text)` (`g7-1-2-be-agreement`: تشخیص `I is/are`, `He/She/It/My sister am/are`, `You/We/They is/am`).
    - `detectItsMissingApostrophe(text)` (`g7-1-2-its-vs-it-is`: تشخیص کاربرد `Its a/an/my/the/very/good/...` در نقش «آن هست» به‌جای `It's`).
    - `detectSubjectPronounAfterVerbOrPrep(text)` (`g7-1-2-subject-pronoun-after-verb-prep`: تشخیص `tell I/he/she/we/they` یا `talk to I/he/she/we/they`).
    - `detectSingularAfterMany(text)` (`g7-1-2-singular-after-many`: تشخیص اسم مفرد بدون `-s/-es` پس از `many` مانند `many friend`, `many book`, `many student`, `many pen`).
  - تحلیلگرهای بازیابی ۲بخشی:
    - `analyzeThreeSentenceIntro(text)`: بررسی معرفی ۳جمله‌ای تازه با حضور فاعل‌های `I` (`am / 'm`)، `My sister` (`is / 's`) و `We` (`are / 're`) بدون خطای تطابق `be-agreement` و بدون کوچک‌نویسی ضمیر `i`.
    - `analyzeContractionAndPosition(text)`: بررسی استفادهٔ درست از حداقل یک مخفف معتبر `to be` (`I'm / You're / He's / She's / It's / We're / They're` بدون خطای `Its` به‌جای `It's`) به‌همراه یکی از قواعد صفحه ۴۸ (`many + اسم جمع` یا الگوی مفعولی `Tell me / talk to him / her / us / them`).
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-verb-to-be.ts` *(۱۴۹ خط خام / سقف ≤ ۱۵۵ خط)*
  - تابع خالص `checkVerbToBeRetrievalSentence(sentence, lower, field, disclaimerFa)`:
    1. **`g7-1-2-three-sentence-intro` (معرفی ۳جمله‌ای تازه با فاعل‌های `I`، `My sister` و `We` — دقیقاً مطابق سند بالادستی):**
       - چک ۱: حضور جملهٔ اول‌شخص با `I am` یا `I'm` (با ضمیر بزرگ `I`).
       - چک ۲: حضور جملهٔ مفرد غایب با `My sister is` یا `My sister's` (بدون `My sister are/am`).
       - چک ۳: حضور جملهٔ جمع با `We are` یا `We're` و سلامت کلی تطابق `am/is/are` در متن.
    2. **`g7-1-2-contraction-and-position` (کاربرد مخفف دقیق `to be` + یکی از قواعد جایگاه صفحه ۴۸):**
       - چک ۱: وجود حداقل یک مخفف صحیح `to be` با آپاستروف دقیق (`It's / They're / She's / ...`) و نبود خطای `Its` به‌جای `It's`.
       - چک ۲: کاربرد صحیح حداقل یکی از قواعد صفحه ۴۸ (`many + اسم جمع` مانند `many books/friends` یا ضمیر مفعولی بعد از فعل/حرف اضافه مانند `Tell me` / `talk to him`) بدون خطای `singular-after-many` یا `subject-pronoun-after-verb-prep`.
       - چک ۳: کامل بودن جمله و رعایت تطابق `am/is/are` (حداقل ۵ واژه).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-7.ts` *(۳۲ خط خام / سقف ≤ ۳۵ خط)*
  - افزودن ایمپورت `checkVerbToBeRetrievalSentence` و ردیف `["g7-1-2-", checkVerbToBeRetrievalSentence]`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/verb-to-be-retrieval.test.ts` *(۱۴۲ خط خام / سقف ≤ ۱۶۵ خط)*
  - آزمون تطابق جدول ۸ردیفه و ۴ مثال ص ۴۸ با `src/data/grade-7/grammar.ts`، هر ۴ تشخیص‌گر خطا، گارد دقیق `Its` در برابر `It's`، هر ۲ محور بازیابی از طریق دیسپچر `grade-7` (موارد درست، خطای تطابق، `Its a pen`، `many friend`، `talk to he`، ورودی خالی)، نبود بک‌تیک خام و کنترل سقف خطوط و نبود React/DOM.
- [x] **هم‌ترازی کمینه در ۲ تست قدیمی درس ۰:** به‌روزرسانی سقف قلاب‌های مشترک `retrieval-target-types-grade-7.ts` (`۲۰ → ۲۲`) و `retrieval-grade-7.ts` (`۳۰ → ۳۵`) در `src/lib/grammar-practice/__tests__/alphabet-retrieval.test.ts` *(۱۶۳ خط)* و `src/lib/grammar-practice/__tests__/letter-combinations-retrieval.test.ts` *(۱۴۴ خط)* برای هم‌سویی کامل با سقف قفل‌شدهٔ نقشهٔ راه.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین (`۳۳۸` تست) + تست جدید `verb-to-be-retrieval.test.ts` (`۴` تست — جمع `۳۴۲ / ۳۴۲`) ۱۰۰٪ سبز شوند.
- [x] فایل‌های مشترک زیر سقف‌های قفل‌شده بمانند (`retrieval-target-types-grade-7.ts ≤ ۲۲`، `retrieval-grade-7.ts ≤ ۳۵`) و `tsc --noEmit` + `eslint` با `۰` خطا عبور کنند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۱ (`2026-12-13`):**
> - **تست‌های واحد (`tsx --test`):** کل مجموعهٔ تست‌های گرامر با **`۳۴۲ / ۳۴۲` PASS (`۰` FAIL)** عبور کرد (شامل تمام ۳۳۸ تست پیشین + ۴ تست جدید `verb-to-be-retrieval.test.ts` برای انطباق دقیق جدول ۸ردیفه و ۴ مثال ص ۴۸ با `src/data/grade-7/grammar.ts`، هر ۴ تشخیص‌گر خطا، گارد دقیق `Its` در برابر `It's`، بازیابی ۲محوری از مسیر `retrieval-grade-7.ts`، نبود بک‌تیک خام در پیام‌های فارسی، و خلوص TypeScript بدون React/DOM).
> - **کنترل نوع و لینت:** `tsc --noEmit` با کد خروج `۰` و `eslint` روی هر ۷ فایل ساخته‌شده/ویرایش‌شده با **`۰` خطا و `۰` هشدار** تأیید شدند.
> - **ممیزی حجم فایل‌ها (تعداد خطوط خام واقعی):**
>   - `src/lib/grammar-practice/retrieval-target-types-grade-7.ts`: `۱۷` خط *(≤ ۲۲ ✅)*
>   - `src/lib/grammar-practice/verb-to-be.ts`: `۱۳۷` خط *(≤ ۱۴۵ ✅)*
>   - `src/lib/grammar-practice/retrieval-verb-to-be.ts`: `۱۴۹` خط *(≤ ۱۵۵ ✅)*
>   - `src/lib/grammar-practice/retrieval-grade-7.ts`: `۳۲` خط *(≤ ۳۵ ✅)*
>   - `src/lib/grammar-practice/__tests__/verb-to-be-retrieval.test.ts`: `۱۴۲` خط *(≤ ۱۶۵ ✅)*
>   - `src/lib/grammar-practice/__tests__/alphabet-retrieval.test.ts`: `۱۶۳` خط *(≤ ۱۶۵ ✅)*
>   - `src/lib/grammar-practice/__tests__/letter-combinations-retrieval.test.ts`: `۱۴۴` خط *(≤ ۱۶۵ ✅)*
> - **تفکیک لایه‌ها و Zero Churn:** هیچ تغییری در فایل‌های UI (`src/components/book/grammar/*`)، فایل‌های هستهٔ موتور (`types.ts`, `normalizer.ts`, `evaluator.ts`, `retrieval-target-types.ts`, `retrieval-dispatch.ts`, `registry.ts`)، تست رگرسیون `grammar-studio-upgrade.test.ts` و منابع کتاب (`src/data/grade-7/*`) ایجاد نشد. قدم ۱ آمادهٔ ارجاع برای اجرای قدم ۲ است.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `grade-7:g7-1-2` و ثبت در `grade-7-topics.ts` (`Content & Registry`)

**هدف:** تدوین کامل بستهٔ تمرینی مبحث `grade-7:g7-1-2` مطابق تمام بندهای سند بالادستی، جدول صرف صفحه ۴۹، ۶ قاعدهٔ صفحه ۴۸ و ۴ تست منبع درس ۱ (`questions-lesson-1.ts` خطوط ۲۴–۲۶ و ۲۸) — شامل تشخیصی ۲سؤالی، مثال‌های منبع + تکمیلی، هر ۴ کد خطای اختصاصی با نردبان ۳پله‌ای، چرخهٔ ۶مرحله‌ای مورد ویژه (`It's` در برابر `Its` و `You + are` حتی برای یک نفر)، کارت بازآموزی سه‌ستونهٔ `am / is / are` (با خلوص کامل LTR)، ۸ تمرین مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با پرسش استدلال و اطمینان، تمرین‌های تقویتی/انتقالی و بازیابی ۲بخشی — و ثبت در `grade-7-topics.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-1-2-special-case.ts` *(۱۰۳ خط خام / سقف ≤ ۱۲۵ خط)*
  - صادرات `G7_1_2_SPECIAL_CASE` — چرخهٔ ۶مرحله‌ای مورد ویژه دقیقاً مطابق سند بالادستی و تذکر خط ۲۰۴ منبع (**نگارش دقیق `It's` در برابر `Its` و جمع‌بودن `You` با `are` حتی برای یک نفر**):
    - گام ۱ (قاعدهٔ عمومی): فاعل‌های مفرد با `is` می‌آیند و مخفف‌ها با حذف حرف اول فعل و گذاشتن آپاستروف ساخته می‌شوند.
    - گام ۲ (شرط ویژه): ضمیر `You` حتی وقتی خطاب به یک نفر («تو») است همیشه با `are` می‌آید؛ همچنین مخفف `It is` الزاماً دارای آپاستروف (`It's`) است و نوشتن `Its` بدون آپاستروف غلط است (اصلاح چاپ جزوه در خط ۲۰۴).
    - گام ۳ (مثال‌های مقایسه‌ای — `generalLabelFa: "الگوی عادی مفرد (He / It):"`، `specialLabelFa: "شرط ویژه (You مفرد با are و آپاستروف It's):"`):
      - `He is my friend. -> He's my friend.` ↔ `You are my friend. -> You're my friend.`
      - `It is a pen. -> It's a pen.` ↔ `It's my book. (NOT Its my book.)`
    - گام ۴ (تشخیص — `mcq` دقیقاً مطابق سند بالادستی): «کدام جفت جمله هر دو از نظر فعل `You` و آپاستروف `It's` کاملاً درست هستند؟» ← گزینه‌ها `["You is my friend. / Its a pen.", "You are my friend. / Its a pen.", "You is my friend. / It's a pen.", "You are my friend. / It's a pen."]`؛ پاسخ درست گزینهٔ ۴ (دام‌ها ← `g7-1-2-be-agreement` و `g7-1-2-its-vs-it-is`).
    - گام ۵ (راهنمای متمرکز): «یادت باشد ضمیر `You` حتی برای یک نفر همیشه `are` می‌گیرد (`You are`) و مخفف `It is` حتماً باید آپاستروف داشته باشد (`It's` نه `Its`).»
    - گام ۶ (۲ تمرین تثبیت در بافت تازه دقیقاً مطابق سند بالادستی):
      - `g7-1-2-sc1-c1` (`fill-blank` بدون حساسیت حروف): `___ a good student, Ali.` ← پذیرش هم‌زمان `["you are", "you're"]` (نگاشت `you is` / `you am` / `your` ← `g7-1-2-be-agreement`).
      - `g7-1-2-sc1-c2` (`fill-blank` بدون حساسیت حروف): `___ my book.` ← پذیرش هم‌زمان `["it is", "it's"]` (نگاشت `its` ← `g7-1-2-its-vs-it-is` پیش از چک املایی، و `it are` / `it am` ← `g7-1-2-be-agreement`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-1-2-rules.ts` *(۱۳۱ خط خام / سقف ≤ ۱۵۵ خط)*
  - هر ۴ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای (بدون بک‌تیک خام در متن‌های فارسی):
    1. `g7-1-2-be-agreement`
    2. `g7-1-2-its-vs-it-is`
    3. `g7-1-2-subject-pronoun-after-verb-prep`
    4. `g7-1-2-singular-after-many`
  - تعریف `G7_1_2_REMEDIATION` (`triggerAfterConsecutive: 2` — دقیقاً مطابق چرخهٔ بازآموزی سند بالادستی: **جدول سه‌ستونهٔ `am / is / are` با دسته‌بندی مفرد و جمع + مخفف‌ها**):
    - **`decisionBranches` (۳ ستون تصمیم با `choiceEn` خالص LTR):**
      1. `۱. اول‌شخص مفرد (من — همیشه با حرف بزرگ I)`: `I + am -> I'm`
      2. `۲. سوم‌شخص مفرد (او / آن / اسم مفرد)`: `He / She / It + is -> He's / She's / It's`
      3. `۳. جمع و مخاطب (تو / شما / ما / آن‌ها / اسم جمع)`: `You / We / They + are -> You're / We're / They're`
    - **`comparisonRows` (۴ ردیف مقایسهٔ مفرد/جمع و مخفف‌ها با فرمول‌های خالص LTR):**
      1. اول‌شخص مفرد ↔ مخفف دقیق: `I am a student.` ↔ `I'm a student.`
      2. سوم‌شخص مفرد + گارد `It's`: `He / She / It is ...` ↔ `He's / She's / It's (NOT Its)`
      3. مخاطب `You` (مفرد و جمع) و ضمایر جمع: `You / We / They are ...` ↔ `You're / We're / They're`
      4. قواعد پایهٔ صفحه ۴۸ (مفعولی و `many`): `Tell me | talk to him` ↔ `many friends | many books`
    - **`reinforcementItemIds`:** `["g7-1-2-ref-1", "g7-1-2-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-1-2-items.ts` *(۱۵۲ خط خام / سقف ≤ ۱۷۵ خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با پوشش کامل ۴ تست منبع درس ۱ و قواعد پایهٔ صفحه ۴۸:**
    1. `g7-1-2-q1` (`easy` · `mcq` · `textbook` — منطبق با تست خط ۲۴ `questions-lesson-1.ts`): `I ___ a student.` ← `am` (دام‌ها `is`, `are`, `be` ← `g7-1-2-be-agreement`).
    2. `g7-1-2-q2` (`easy` · `mcq` · `textbook` — منطبق با تست خط ۲۶ `questions-lesson-1.ts`): `We ___ in the classroom.` ← `are` (دام‌ها `is`, `am`, `be` ← `g7-1-2-be-agreement`).
    3. `g7-1-2-q3` (`easy` · `mcq` · `textbook` — منطبق با تست خط ۲۸ `questions-lesson-1.ts`): مخفف درست `They are` ← `They're` (دام‌های منبع `They is`, `Thier`, `Them're` ← `g7-1-2-be-agreement`).
    4. `g7-1-2-q4` (`medium` · `mcq` · `supplementary` — **تلهٔ ۳گانهٔ `g7-1-2-be-agreement` برای فعال‌سازی آسان کارت بازآموزی سه‌ستونه** + **پرسش استدلال و اطمینان سند بالادستی:** «کدام کلمه در جمله به تو نشان داد که am، is یا are را انتخاب کنی؟»): انتخاب جملهٔ دارای تطابق درست `to be` از میان ۴ گزینه (`She is a student and they are friends.` در برابر ۳ دام خطای تطابق `She are`, `They is`, `I is`).
    5. `g7-1-2-q5` (`medium` · `fill-blank` · `textbook` — منطبق با تست خط ۲۵ منبع و تمرین متوسط سند بالادستی): `She ___ my English teacher.` ← پذیرش `["is", "'s"]` (نگاشت `are`, `am`, `be` ← `g7-1-2-be-agreement`).
    6. `g7-1-2-q6` (`medium` · `fill-blank` · `textbook` — تمرین متوسط سند بالادستی): `I ___ a student.` ← پذیرش `["am", "'m"]` (نگاشت `is`, `are`, `be` ← `g7-1-2-be-agreement`).
    7. `g7-1-2-q7` (`hard` · `mcq` · `textbook` — آشنایی پایه با قواعد جایگاه صفحه ۴۸ + **پرسش استدلال و اطمینان**): انتخاب تنها گزینهٔ سالم در قواعد صفحه ۴۸ ← `Tell me your name. I have many friends.` (دام‌ها: `Tell I your name.` ← `g7-1-2-subject-pronoun-after-verb-prep`، `I have many friend.` ← `g7-1-2-singular-after-many`، `Its my book.` ← `g7-1-2-its-vs-it-is`).
    8. `g7-1-2-q8` (`hard` · `word-order` · `textbook` — مرتب‌سازی مثال عینی صفحه ۴۸): `wordBank: ["to", "him", "talk", "Let's", "."]` ← `["Let's talk to him.", "Let's talk to him"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-1-2-extra-items.ts` *(۸۱ خط خام / سقف ≤ ۱۰۵ خط)*
  - **۲ تمرین تقویتی کوتاه (Reinforcement) پس از بازآموزی `am / is / are`:**
    - `g7-1-2-ref-1` (`mcq` · `supplementary`): `Ali ___ my classmate.` ← `is` (دام‌ها `am`, `are`, `be` ← `g7-1-2-be-agreement`).
    - `g7-1-2-ref-2` (`fill-blank` · `supplementary`): `They ___ in the classroom.` ← `["are", "'re"]` (`is`, `am` ← `g7-1-2-be-agreement`).
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳:**
    - `g7-1-2-tr-1` (`mcq` · `supplementary`): تکمیل جمله با قاعدهٔ `many`: `We have many ___.` ← `books` (دام‌ها `book` ← `g7-1-2-singular-after-many`، `a book` ← `g7-1-2-singular-after-many`).
    - `g7-1-2-tr-2` (`mcq` · `textbook`): تکمیل جمله با ضمیر مفعولی پس از حرف اضافه (صفحه ۴۸): `Let's talk to ___.` ← `him` (دام‌ها `he`, `she`, `they` ← `g7-1-2-subject-pronoun-after-verb-prep`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-1-2.ts` *(۱۲۲ خط خام / سقف ≤ ۱۲۵ خط)*
  - متادیتا (`bookId: "grade-7"`, `lessonId: "g7-1-2"`, `lessonNumber: 1`)، پیش‌نیاز `g7-0-3` (ضمایر فاعلی مفرد و جمع).
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق سند بالادستی):
    1. «کدام فعل (am / is / are) برای He و کدام برای They درست است؟» ← `He -> is و They -> are`.
    2. «مخفف I am چگونه نوشته می‌شود؟» ← `I'm`.
  - **۴ مثال عینی منبع (`origin: "textbook"`) + ۳ مثال تکمیلی (`origin: "supplementary"`):**
    - `Tell me your name.` / `Let's talk to him.` / `My name is Hassan.` / `many friends` (۴ مثال دقیق بلوک `examples` صفحه ۴۸)
    - `She is a student.` / `They're in the classroom.` / `We have many books.` (`supplementary`)
  - **مسیر ابهام (`ambiguousFallbackFa`):** راهنمای امن بدون برچسب‌گذاری غلط برای یافتن فاعل جمله و تطبیق با جدول `I → am / He, She, It → is / You, We, They → are`.
  - **پیکربندی تمرین بازیابی ۲بخشی (`retrievalPrompt`):**
    1. `g7-1-2-ret-intro` (`g7-1-2-three-sentence-intro`): تکمیل یک معرفی ۳جمله‌ای تازه با فاعل‌های `I`، `My sister` و `We`.
    2. `g7-1-2-ret-pos` (`g7-1-2-contraction-and-position`): نوشتن جملهٔ کوتاه با یک مخفف دقیق `to be` (مانند `It's` یا `They're`) + یکی از قواعد صفحه ۴۸ (`many + اسم جمع` یا `Tell me / talk to him`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 5, minDistinctFormats: 3, requireSpecialCase: true }`.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-7-topics.ts` *(۱۷ خط خام / سقف ≤ ۲۰ خط)*
  - افزودن ایمپورت `G7_1_2_TOPIC` و ثبت `[G7_0_1_TOPIC, G7_0_2_TOPIC, G7_0_3_TOPIC, G7_1_1_TOPIC, G7_1_2_TOPIC]`.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/__tests__/g7-0-1.test.ts` *(۱۶۴ خط)*، `g7-0-2.test.ts` *(۱۵۵ خط)*، `g7-0-3.test.ts` *(۱۶۰ خط)* و `g7-1-1.test.ts` *(۱۷۶ خط)* *(انتقال کلید ایزولاسیون از `g7-1-2` به `g7-1-3` و هم‌ترازی سقف `grade-7-topics.ts` به `۲۰` خط)*.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g7-1-2.test.ts` *(۱۷۹ خط خام / سقف ≤ ۱۸۵ خط)*
  - آزمون رجیستری `۳۴` مبحث و ایزولاسیون `g7-1-3` / `grade-8` / `collocations`، انطباق ۴ مثال ص ۴۸ و جدول ۸ردیفه و پوشش ۴ تست منبع L1، هر ۴ کد خطا + پذیرش `is/'s`، `am/'m`، `You are/You're`، `It is/It's` و تشخیص دقیق `Its` به `g7-1-2-its-vs-it-is` (نه typo)، خلوص LTR و ۰ بک‌تیک خام، نشست کامل شامل بازآموزی سه‌ستونه، چرخهٔ ۶مرحله‌ای `You are / It's` (شامل گام ۵)، بازیابی ۲بخشی و سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] تمام تست‌های واحد پیشین (`۳۴۲` تست) + تست جامع `g7-1-2.test.ts` (`۴` تست — جمع `۳۴۶ / ۳۴۶`) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشته باشد و `src/data/grade-7/*`، `src/components/book/grammar/*` و فایل‌های هستهٔ موتور کاملاً دست‌نخورده بمانند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۲ (`2026-12-13`):**
> - **رجیستری و انطباق منبع:** مبحث `grade-7:g7-1-2` به‌عنوان سی‌وچهارمین مبحث سراسری (`۵ / ۲۱` پایه هفتم) در `grade-7-topics.ts` ثبت شد؛ هر ۴ مثال عینی صفحه ۴۸، جدول ۸ردیفهٔ صفحه ۴۹ و تمام ۴ تست منبع درس ۱ (`questions-lesson-1.ts` خطوط ۲۴–۲۶ و ۲۸) به‌طور کامل پوشش داده شدند و `۰` بک‌تیک خام در متن‌های فارسی وجود دارد.
> - **ارزیاب، گارد `Its` و نشست کامل:** هر ۴ کد خطا (`be-agreement`, `its-vs-it-is`, `subject-pronoun-after-verb-prep`, `singular-after-many`)، پذیرش هم‌زمان شکل کامل و مخفف (`is/'s`, `am/'m`, `are/'re`, `You are/You're`, `It is/It's`)، تشخیص قطعی `Its` به‌عنوان `g7-1-2-its-vs-it-is` پیش از چک املایی، خلوص LTR در کارت بازآموزی سه‌ستونه و چرخهٔ ۶مرحله‌ای (شامل گام ۵) و بازیابی ۲بخشی در `g7-1-2.test.ts` تأیید شدند.
> - **ممیزی حجم فایل‌های قدم ۲ (تعداد خطوط خام واقعی):**
>   - `src/lib/grammar-practice/topics/g7-1-2-special-case.ts`: `۱۰۳` خط *(≤ ۱۲۵ ✅)*
>   - `src/lib/grammar-practice/topics/g7-1-2-rules.ts`: `۱۳۱` خط *(≤ ۱۵۵ ✅)*
>   - `src/lib/grammar-practice/topics/g7-1-2-items.ts`: `۱۵۲` خط *(≤ ۱۷۵ ✅)*
>   - `src/lib/grammar-practice/topics/g7-1-2-extra-items.ts`: `۸۱` خط *(≤ ۱۰۵ ✅)*
>   - `src/lib/grammar-practice/topics/g7-1-2.ts`: `۱۲۲` خط *(≤ ۱۲۵ ✅)*
>   - `src/lib/grammar-practice/topics/grade-7-topics.ts`: `۱۷` خط *(≤ ۲۰ ✅)*
>   - `src/lib/grammar-practice/__tests__/g7-1-2.test.ts`: `۱۷۹` خط *(≤ ۱۸۵ ✅)*
> - **تست‌ها، تایپ و لینت:** کل مجموعهٔ تست‌های واحد **`۳۴۶ / ۳۴۶` PASS (`۰` FAIL)**، `tsc --noEmit` با کد خروج `۰` و `eslint` با `۰` خطا/هشدار تأیید شدند.

---

### قدم ۳: به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`Integration Guard`)

**هدف:** بدون هیچ تغییری در کامپوننت‌های UI و بدون دست‌کاری `grammar-studio-upgrade.test.ts`، به‌روزرسانی `grade-7-studio-guard.test.ts` برای قفل‌کردن ثبت `g7-0-1..g7-1-2`، استقلال ذخیره‌سازی `practiceProgressByBook["grade-7"]["g7-1-2"]` از مباحث پیشین و سایر پایه‌ها و `completedByBook`، ایزولاسیون `grade-7:g7-1-3` و `grade-8:g8-0-1`، و کنترل خودکار سقف خطوط و خلوص TypeScript برای تمام فایل‌های پایه هفتم.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/__tests__/grade-7-studio-guard.test.ts` *(۱۲۲ خط خام / سقف ≤ ۱۵۰ خط)*
  - تأیید ثبت `g7-0-1..g7-1-2` و انتقال ایزولاسیون به `grade-7:g7-1-3`، `grade-8:g8-0-1` و `collocations:colloc-g-1`.
  - آزمون استقلال رکورد `practiceProgressByBook["grade-7"]["g7-1-2"]` از `g7-0-1..g7-1-1`، پایه‌های دهم تا دوازدهم و `completedByBook["grade-7"]`.
  - افزودن تمام فایل‌های جدید `g7-1-2` به گارد خودکار سقف خطوط خام (`≤ cap && ≤ ۱۹۰`) و نبود ایمپورت `react` / `document` / `window`.

**معیار پذیرش قدم ۳:**
- [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`۳۴۶ / ۳۴۶`) با `۰` شکست.
- [x] اجرای `tsc --noEmit` و `eslint` روی تمام فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار، بدون تغییر در UI و منابع کتاب.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۳ (`2026-12-13`):**
> - **گارد یکپارچگی پایه هفتم (`grade-7-studio-guard.test.ts` — `۱۲۲` خط ≤ ۱۵۰ ✅):** ثبت `g7-0-1..g7-1-2`، ایزولاسیون کامل `grade-7:g7-1-3` / `grade-8:g8-0-1` / `collocations:colloc-g-1`، استقلال `practiceProgressByBook["grade-7"]["g7-1-2"]` از مباحث پیشین پایه هفتم، پایه‌های دهم تا دوازدهم و `completedByBook["grade-7"]`، سقف خطوط تمام فایل‌های پایه هفتم (از جمله تمام فایل‌های `g7-1-2`)، خلوص TypeScript بدون React/DOM و دست‌نخوردگی `grammar-studio-upgrade.test.ts` (`۱۸۵` خط) به‌طور کامل قفل و تأیید شدند.
> - **دروازه‌های کیفیت:** اجرای کل مجموعهٔ تست‌ها **`۳۴۶ / ۳۴۶` PASS (`۰` FAIL)**، `tsc --noEmit` با کد خروج `۰` و `eslint` روی تمام ۱۲ فایل ساخته‌شده/ویرایش‌شده با **`۰` خطا و `۰` هشدار** بدون هیچ تغییری در UI، موتور هسته یا منابع کتاب (`src/data/grade-7/*`) تأیید شدند. قدم‌های ۲ و ۳ آمادهٔ ارجاع برای اجرای قدم ۴ (ممیزی مرورگر زنده) هستند.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری دومین مبحث درس ۱ پایه هفتم (`grade-7:g7-1-2`) در مرورگر واقعی کرومیوم (دسکتاپ تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق بازآموزی سه‌ستونهٔ `am / is / are`، پذیرش هم‌زمان `is/'s` و `am/'m` در جای‌خالی، چیدمان `Let's talk to him.`، چرخهٔ ۶مرحله‌ای `You are` و `It's` (شامل گام ۵ و خطای عمدی `Its` ← `g7-1-2-its-vs-it-is`)، بازیابی ۲بخشی (`I` / `My sister` / `We` + مخفف و قواعد ص ۴۸)، ماندگاری پیشرفت پس از بارگذاری مجدد (`تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-1-3`، سپس تیک‌زدن سند جامع و ثبت گزارش‌های ممیزی.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام تست‌های واحد در `src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts`.
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های جدید و دست‌نخوردگی کامل `src/data/grade-7/*` و `src/components/book/grammar/*`.
  - [x] اجرای `tsc --noEmit` و `eslint` با `۰` خطا و `۰` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (دسکتاپ `1440×900` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-7&view=grammar` ← تأیید نمایش شمارندهٔ `تمرین: ۰/۲۱` و ایزوله‌بودن کامل مبحث ثبت‌نشدهٔ `g7-1-3` (`0` پنل تمرین ساختاریافته روی `g7-1-3`).
  - [x] انتخاب `g7-1-2` (فعل `to be`) و عبور کامل از جریان `#grammar-practice-g7-1-2`:
    - بررسی تشخیصی ۲سؤالی آغازین (`He -> is / They -> are` و `I'm`) ← ورود به تمرین‌ها.
    - حل `q1..q3` و ایجاد ۲ خطای پیاپی `g7-1-2-be-agreement` روی `q4` برای فعال‌سازی **کارت بازآموزی جدول سه‌ستونهٔ `am / is / are`** ← تکمیل ۲ تمرین تقویتی (`ref-1` و `ref-2`) ← حل `q5` (`'s` یا `is`)، `q6` (`'m` یا `am`)، `q7` (+ کادر استدلال/اطمینان) و `q8` (چیدمان `Let's talk to him.`).
    - عبور از چرخهٔ ۶مرحله‌ای مورد ویژهٔ `You are` و `It's` (شامل خطای عمدی در گام ۴ ← گام ۵ راهنمای متمرکز ← اصلاح به `You are my friend. / It's a pen.` ← تکمیل `sc1-c1` با `You're` و `sc1-c2` با آزمودن `Its` ← راهنمای `g7-1-2-its-vs-it-is` و اصلاح به `It's`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` و بررسی آفلاین بازیابی ۲بخشی (معرفی ۳جمله‌ای با `I` / `My sister` / `We` + کاربرد مخفف و قواعد ص ۴۸).
    - بارگذاری مجدد صفحه و تأیید ماندگاری `تمرین: ۱/۲۱` و برچسب `تسلط در تمرین` روی `g7-1-2` (مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-1-3`.
  - [x] بازبینی بصری اسکرین‌شات‌های دسکتاپ روشن/تیره و موبایل `390×844`: خوانایی کامل فارسی RTL و انگلیسی خالص LTR (بدون بک‌تیک خام)، `0px` سرریز افقی و `0` خطای کنسول/صفحه.
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `g7-1-2` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) (خط ۷۳) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی و راستی‌آزمایی نهایی قدم ۴ (`2026-12-13`):**
> - **دروازه‌های ایستا و خودکار:** اجرای کامل تمام تست‌های واحد با **`۳۴۶ / ۳۴۶` PASS (`۰` FAIL)**، `tsc --noEmit` با کد خروج `۰` و `eslint` روی تمام فایل‌های `g7-1-2` و پایه هفتم با **`۰` خطا و `۰` هشدار** تأیید شدند؛ تمام فایل‌ها زیر سقف‌های قفل‌شده (`≤ ۱۹۰` خط) و فایل‌های `src/data/grade-7/*`، `src/components/book/grammar/*` و `grammar-studio-upgrade.test.ts` کاملاً دست‌نخورده باقی ماندند.
> - **ممیزی زندهٔ مرورگر Chromium روی `/?book=grade-7&view=grammar`:**
>   - وضعیت آغازین `تمرین: ۰/۲۱` و `مطالعه: ۰/۲۱` تأیید شد و با انتخاب `g7-1-3` (`القاب احترام`) تعداد پنل تمرین ساختاریافته (`[data-grammar-practice-panel]`) برابر با `۰` بود (ایزولاسیون کامل پیش و پس از بارگذاری مجدد).
>   - روی `g7-1-2` جریان کامل از تشخیصی ۲سؤالی (`He -> is و They -> are` و `I'm`)، تمرین‌های `q1..q3`، فعال‌سازی **کارت بازآموزی جدول سه‌ستونهٔ `am / is / are`** با ۲ خطای پیاپی `be-agreement` روی `q4`، عبور از `ref-1`، `ref-2` (`'re`)، `q5` (`'s`)، `q6` (`'m`)، `q7` (+ کادر استدلال) و `q8` (چیدمان `Let's talk to him.`)، چرخهٔ ۶مرحله‌ای `You are` و `It's` (شامل گام ۵ راهنمای متمرکز و آزمودن عمدی `Its` ← نگاشت دقیق به `g7-1-2-its-vs-it-is` و نه نکتهٔ املایی ← اصلاح به `It's`)، بنر پایان `تمرین این مبحث با موفقیت گذرانده شد` و بررسی بازیابی ۲بخشی با **`۶ / ۶` چک سبز و `۰` خطا** با موفقیت گذرانده شد.
>   - پس از بارگذاری مجدد صفحه، ماندگاری `تمرین: ۱/۲۱` و نشان `تسلط در تمرین` روی `g7-1-2` (کاملاً مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن `g7-1-3` تأیید شدند.
> - **بازبینی بصری و ریسپانسیو:** اسکرین‌شات‌های دسکتاپ `1440×900` (کارت بازآموزی روشن، صفحهٔ پایان/بازیابی روشن و نمای تم تیره) و موبایل `390×844` بررسی شدند؛ خوانایی فارسی RTL و فرمول‌های خالص LTR بدون بک‌تیک خام، **`0px` سرریز افقی** در هر سه نما و **`۰` خطای کنسول و صفحه** تأیید و اسکرین‌شات‌های موقت پاک‌سازی شدند.
> - **ثبت پوشش سراسری:** ردیف `g7-1-2` در خط ۷۳ سند جامع `grammar-teaching-system-master-plan.md` تیک خورد (`تمرین و بازخورد اضافه شد`). مبحث `grade-7:g7-1-2` به‌طور کامل (`۴ / ۴` قدم) بسته شد.
