# نقشهٔ راه اجرایی مبحث `[g7-6-1]` — سؤال با `Where` و `What` (`Where & What Questions`)

> **پایه / کتاب / درس:** پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۶ (صفحه ۸۹ جزوه — **هجدهمین مبحث پایه هفتم `۱۸ / ۲۱`** و **تنها مبحث گرامری درس ۶**)  
> **شناسهٔ مبحث:** `g7-6-1` (کلید سراسری رجیستری: `grade-7:g7-6-1`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۴ (`2026-12-14`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۱، ردیف `g7-6-1`، خط ۸۶)*  
> - [`../grade-7__g7-0-1_to_g7-8-1.md`](../grade-7__g7-0-1_to_g7-8-1.md) *(خطوط ۱۱۱۰ تا ۱۱۷۹)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** زیرساخت کامل پایه هفتم و زیربرل‌های پایدار بخش دوم (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts`، `topics/grade-7-topics-part2.ts`) + پیش‌نیازهای آموزشی `g7-4-2` (سؤالی کردن `to be`)، `g7-5-2` (سؤالی کردن حال ساده با `do/does`) و `g7-5-3` (حال استمراری) و موتور تمرین و UI یکپارچهٔ سیستم  
> **وضعیت اجرا:** تدوین‌شده و آمادهٔ شروع قدم ۱ (`۰ / ۴` قدم تکمیل‌شده)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی یا بک‌اند اضافه نمی‌شود؛ ارزیابی چندگزینه‌ای، جای‌خالی تبدیل جمله‌های خبری به پرسش با `Where` (هم با `to be` و هم با `do/does` با **اولویت خطای دستوری بر خطای املایی** روی حفظ مکان `in Karaj / in Tehran / in the kitchen / in Yazd / on the desk`، حذف `do/does` مانند `Where they live?`، نبود وارونگی مانند `Where Samira is?` و جابه‌جایی `What/Where`)، مرتب‌سازی پرسش حال استمراری (`What are they doing?`)، بازشناسی آوایی/متنی نکتهٔ تلفظ `/w/` در `working`، تشخیص ۴ کد خطا و بررسی ساختاری بازیابی ۲بخشی (یک پرسش مکان با `Where` بدون ذکر مکان + یک پرسش فعالیت با `What ... doing?`) به‌صورت خالص در TypeScript انجام می‌شوند.
2. **دست‌نخوردگی کامل منابع کتاب، شفاف‌سازی «نکتهٔ تکمیلی» برای `Where + does` و پوشش تست‌های منبع درس ۶:**
   - فایل‌های `src/data/grade-7/grammar.ts` (خطوط ۶۷۶ تا ۷۲۲)، `src/data/grade-7/questions-lesson-6.ts`، `src/data/grade-7/book-meta.ts` و `src/data/grade-7/quiz-seed.ts` به هیچ وجه تغییر داده نمی‌شوند.
   - **شفاف‌سازی کمبود منبع (خط ۱۱۷۸ سند بالادستی):** در `src/data/grade-7/grammar.ts` برای ساختار `Where + does` (سوم شخص مفرد با فعل اصلی) مثالی نیامده و فقط `Where do they live?` ذکر شده است؛ بنابراین هرجا از `Where does Mina live?` یا `Where does she live?` استفاده می‌شود با برچسب شفاف **«نکتهٔ تکمیلی»** عرضه می‌گردد و تمرکز اصلی روی الگوهای صریح منبع باقی می‌ماند.
   - **وضعیت کفایت منبع و پوشش تست‌های مرتبط درس ۶ (`src/data/grade-7/questions-lesson-6.ts`):**
     - خط ۱۱ منبع درس ۶: `________ is he? B: He's in the living room.` (`Where` در برابر `What`, `Who`, `When`)
     - خط ۱۲ منبع درس ۶: `________ is she doing? B: She is watching TV.` (`What` در برابر `Where`, `Who`, `When`)
     - خط ۱۰ منبع درس ۶: `A: What are you ________? B: I am washing the dishes.` (`doing` در برابر `do`, `does`, `did`)
     - خط ۲۷ منبع درس ۶: `Where ________ they? — They are in the garage.` (`are` در برابر `is`, `am`, `do`)
     - خط ۳۵ منبع درس ۶: `What ________ she doing?` (`is` در برابر `are`, `am`, `do`)
     - محتوای صریح صفحه ۸۹ (`origin: "textbook"` — خطوط ۶۹۲–۷۱۹): دو تبدیل `They live in Tehran. → Where do they live?` و `Samira is in Karaj. → Where is Samira?`، جدول `what` (`چه، چه چیز، چه‌کاره`) در برابر `where` (`کجا، چه مکانی`)، ۵ پرسش پرکاربرد درس ششم (`Where are you?`, `Where is he / she / it?`, `Where are they?`, `What are they doing?`, `What is he/she doing?`) و نکتهٔ تلفظ `/w/` روی `working` (`He's working.`).
     - مثال‌های تکمیلی (`origin: "supplementary"`): `Ali is in the kitchen. → Where is Ali?`، `She lives in Shiraz. → Where does she live?` (نکتهٔ تکمیلی)، `What is she doing? — She is reading a book.`.
3. **بهره‌برداری صفر‌تغییر از UI، فایل‌های هسته و سه بشکهٔ قفل‌شدهٔ پایه هفتم:**
   - هیچ تغییری در `src/components/book/grammar/*`، `types.ts`، `normalizer.ts`، `evaluator.ts`، `retrieval-target-types.ts`، `retrieval-dispatch.ts`، `registry.ts`، `src/lib/grammar-studio-upgrade.test.ts` و سه بشکهٔ قفل‌شدهٔ پایه هفتم (`retrieval-target-types-grade-7.ts`، `retrieval-grade-7.ts`، `topics/grade-7-topics.ts`) اعمال نمی‌شود.
   - ثبت‌های `g7-6-1` در سه زیربرل `part2` (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts` و `topics/grade-7-topics-part2.ts`) انجام می‌شوند.
   - **قانون خلوص LTR، کادر استدلال/اطمینان و پاکیزگی RTL:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn`، `rightFormulaEn`، `generalEn` و `specialEn` صرفاً شامل عبارت‌های خالص انگلیسی/ASCII خواهند بود؛ برای نمایش کادر «بررسی اختیاری استدلال و اطمینان» دقیقاً از `reasoningQuestionFa` و `reasoningChoicesFa` (مطابق قرارداد `feedback-and-reasoning.tsx`) روی `q3` و `q8` استفاده می‌شود؛ هیچ بک‌تیک خام `` ` `` در متن‌های فارسی قرار نمی‌گیرد و هیچ جای‌خالی پیشرو (`___`) درون گیومهٔ فارسیِ RTL قرار داده نمی‌شود.
4. **پوشش کامل ۴ کد خطای اختصاصی سند بالادستی (با اولویت خطای دستوری بر خطای املایی) + مسیر پاسخ مبهم ایمن:**
   - `g7-6-1-keeping-place-in-question`: نگه داشتن قید مکان پاسخ (`in/at/on + مکان`) درون جملهٔ سؤالی با `Where` (`Where is Samira in Karaj?`, `Where do they live in Tehran?`, `Where is Ali in the kitchen?`, `Where does Mina live in Yazd?`, `Where are the books on the desk?`).
   - `g7-6-1-what-vs-where-confusion`: جابه‌جایی `What` و `Where` ناسازگار با نوع پاسخ یا ساختار (`What is he? — He's in the living room.`, `Where is she doing?`, `Where are they doing?`).
   - `g7-6-1-missing-do-does`: حذف فعل کمکی `do/does` (یا آوردن فعل کمکی نادرست) در سؤال حال ساده با فعل اصلی (`Where they live?`, `Where live they?`, `Where Mina lives?`, `Where are they live?`, `Where do Mina live?`, `Where does Mina lives?`).
   - `g7-6-1-wrong-word-order`: رعایت نکردن وارونگی فعل کمکی و فاعل بعد از `Where/What` (`Where Samira is?`, `Where Ali is?`, `Where the books are?`, `What they are doing?`, `What he is doing?`).
   - با ثبت صریح خطاهای متداول در `itemErrorRules` تمرین‌های `fill-blank`، موتور `evaluator.ts` پیش از Levenshtein آن‌ها را به‌عنوان `grammar-error` تشخیص می‌دهد نه `spelling-mistake`.
   - هر ورودی متنی غیرقابل‌تطبیق، بدون برچسب‌گذاری غلط به مسیر امن `ambiguousFallbackFa` (سه پرسش کنترلی خط ۱۱۷۳: ۱. `Where` یا `What`؟ ۲. آیا فعل کمکی قبل از فاعل آمده؟ ۳. آیا مکانِ پاسخ را حذف کرده‌ای؟) هدایت می‌شود.
5. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام) و انتقال گارد ایزولاسیون به `g7-7-1`:**
   - هیچ فایل جدید یا ویرایش‌شده‌ای نباید از سقف خود و `۱۹۰` خط خام عبور کند.
   - با ثبت رسمی `grade-7:g7-6-1` (تنها مبحث درس ۶ پایه هفتم)، کلید بررسی ایزولاسیون مبحث ثبت‌نشدهٔ بعدی در گاردهای استور به **`g7-7-1`** (`بیان ساعت — Telling the Time`، اولین مبحث درس ۷) تنظیم و استقلال کامل از `grade-8` و `collocations` تضمین می‌شود.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types-grade-7-part2.ts                (قدم ۱ — ویرایش کمینه: افزودن ۲ حالت هدف بازیابی g7-6-1-*؛ ≤ 35 خط)
    ├── where-and-what-questions.ts                            (قدم ۱ — ایجاد: ثابت‌های ص ۸۹، ۴ تشخیص‌گر خطای g7-6-1 و تحلیلگر بازیابی ۲بخشی؛ ≤ 155 خط)
    ├── retrieval-where-and-what-questions.ts                  (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی g7-6-1 [پرسش مکان Where + پرسش فعالیت What ... doing?]؛ ≤ 160 خط)
    ├── retrieval-grade-7-part2.ts                             (قدم ۱ — ویرایش کمینه: ثبت ["g7-6-1-", checkWhereAndWhatQuestionsRetrievalSentence]؛ ≤ 40 خط)
    ├── topics/
    │   ├── grade-7-topics-part2.ts                            (قدم ۲ — ویرایش کمینه: ثبت G7_6_1_TOPIC؛ ≤ 35 خط)
    │   ├── g7-6-1-special-case.ts                             (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای دو الگوی سؤالی‌سازی با Where [to be در برابر فعل اصلی با do/does]؛ ≤ 135 خط)
    │   ├── g7-6-1-rules.ts                                    (قدم ۲ — ایجاد: ۴ کد خطای g7-6-1 با نردبان ۳پله‌ای + بازآموزی دو مثال منبع با حذف مکان و برجسته‌سازی do با خلوص LTR؛ ≤ 155 خط)
    │   ├── g7-6-1-items.ts                                    (قدم ۲ — ایجاد: ۸ تمرین مرحله‌بندی‌شده در ۳ قالب با پوشش تست‌های منبع L6، نکتهٔ تلفظ /w/، اولویت دستوری و کادر استدلال/اطمینان؛ ≤ 180 خط)
    │   ├── g7-6-1-extra-items.ts                              (قدم ۲ — ایجاد: ۲ تمرین تقویتی کوتاه پس از بازآموزی + ۲ تمرین انتقالی [تست‌های خطوط ۱۰ و ۳۵ درس ۶]؛ ≤ 115 خط)
    │   └── g7-6-1.ts                                          (قدم ۲ — ایجاد: متادیتا، پیش‌نیازهای g7-4-2/g7-5-2/g7-5-3، تشخیصی ۲سؤالی، مثال‌های منبع + تکمیلی، مسیر ابهام و بازیابی ۲بخشی؛ ≤ 135 خط)
    └── __tests__/
        ├── where-and-what-questions-retrieval.test.ts         (قدم ۱ — ایجاد: تست تطابق ثابت‌های ص ۸۹، هر ۴ تشخیص‌گر خطا، بازیابی ۲بخشی و سقف خطوط؛ ≤ 170 خط)
        ├── g7-6-1.test.ts                                     (قدم ۲ — ایجاد: تست رجیستری، انطباق ص ۸۹ و تست‌های L6، تلفظ /w/، اولویت دستوری بر املایی، بازآموزی، چرخهٔ ۶مرحله‌ای، نشست کامل و سقف خطوط؛ ≤ 185 خط)
        └── grade-7-studio-guard.test.ts / grade-7-part2-studio-guard.test.ts (قدم ۳ — ثبت گارد استور، ایزولاسیون g7-7-1/grade-8/collocations و کنترل سقف خطوط کل فایل‌های g7-6-1؛ ≤ 175 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | تحلیلگر خالص پرسش‌های `Where` و `What` (`where-and-what-questions.ts`)، بررسی‌کنندهٔ بازیابی ۲بخشی و ثبت در زیربرل‌های `part2` | Domain / Pure Logic | `where-and-what-questions.ts`, `retrieval-where-and-what-questions.ts`, ویرایش کمینهٔ `*-part2.ts` + تست واحد | زیربرل‌های `part2` | انجام شد ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `grade-7:g7-6-1` (پوشش تست‌های منبع L6 + تلفظ `/w/` + ۴ کد خطا + دو الگوی `Where` با `to be` و `do/does`) و ثبت در `grade-7-topics-part2.ts` | Content / Data | `g7-6-1-special-case.ts`, `rules`, `items`, `extra-items`, `g7-6-1.ts`, ویرایش `grade-7-topics-part2.ts` + تست واحد | قدم ۱ | انجام شد ✅ |
| **قدم ۳** | گارد استور، ایزولاسیون `g7-7-1` و کنترل سقف خطوط فایل‌های `g7-6-1` بدون تغییر UI | Integration / Guard | به‌روزرسانی گارد استور پایه هفتم (استقلال `g7-6-1`، ایزولاسیون `g7-7-1`/`grade-8`/`collocations` و کنترل خطوط) + راستی‌آزمایی تمام تست‌ها | قدم ۱ و ۲ | انجام شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره، موبایل `390×844` و ایزولاسیون `g7-7-1`) و تیک سند جامع | QA / Verification | ممیزی زندهٔ کرومیوم روی `/?book=grade-7&view=grammar` (`g7-6-1` و `g7-7-1`)، `6/6` تیک بازیابی، `0px` سرریز، `eslint` `0` خطا و تیک ردیف `g7-6-1` در سند جامع | قدم ۳ | انجام شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** تحلیلگر `Where & What Questions`، بازیابی ۲بخشی `g7-6-1` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `grade-7:g7-6-1` و ثبت در `grade-7-topics-part2` (`Content & Registry`)
- [x] **قدم ۳:** گارد استور، ایزولاسیون `g7-7-1` و سقف خطوط (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: تحلیلگر `Where & What Questions`، بازیابی ۲بخشی `g7-6-1` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)

**هدف:** ساخت ماژول تحلیلگر خالص صفحه ۸۹ (`where-and-what-questions.ts`) با ثابت‌های دقیق منبع (۲ تبدیل جمله به `Where`، جدول مقایسهٔ `what/where`، ۵ پرسش پرکاربرد درس ۶ و واژهٔ تلفظ `/w/` یعنی `working`) و تشخیص هر ۴ کد خطای اختصاصی (`keeping-place-in-question`، `what-vs-where-confusion`، `missing-do-does` و `wrong-word-order`) بدون مثبت کاذب، پیاده‌سازی بررسی‌کنندهٔ آفلاین تمرین بازیابی ۲بخشی (یک پرسش مکان با `Where` و یک پرسش فعالیت با `What ... doing?`) (`retrieval-where-and-what-questions.ts`) و اتصال کمینه در زیربرل‌های `part2` بدون هیچ دست‌کاری در سه بشکهٔ قفل‌شده و بدون وابستگی به React/DOM.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts` *(سقف ≤ ۳۵ خط)*
  - افزودن ۲ حالت هدف بازیابی `g7-6-1` به `Grade7Part2RetrievalTargetTense`:
    `"g7-6-1-where-location-question" | "g7-6-1-what-doing-activity-question"`.
- [x] **ایجاد:** `src/lib/grammar-practice/where-and-what-questions.ts` *(سقف ≤ ۱۵۵ خط)*
  - ثابت‌های خالص منبع (منطبق عینی با `src/data/grade-7/grammar.ts` خطوط ۶۹۲–۷۱۹):
    - `TEXTBOOK_G7_6_1_TRANSFORMATIONS`:
      1. `{ statement: "They live in Tehran.", question: "Where do they live?" }`
      2. `{ statement: "Samira is in Karaj.", question: "Where is Samira?" }`
    - `TEXTBOOK_G7_6_1_WH_TABLE`:
      1. `{ wh: "what", meaningFa: "چه، چه چیز، چه‌کاره" }`
      2. `{ wh: "where", meaningFa: "کجا، چه مکانی" }`
    - `TEXTBOOK_G7_6_1_COMMON_QUESTIONS`: `["Where are you?", "Where is he / she / it?", "Where are they?", "What are they doing?", "What is he/she doing?"]`.
    - `TEXTBOOK_G7_6_1_PRONUNCIATION_SAMPLE`: `{ word: "working", sentence: "He's working.", phoneme: "/w/" }`.
  - توابع تشخیص خالص برای هر ۴ کد خطا (بدون مثبت کاذب روی پرسش‌های سالم):
    - `detectKeptPlaceInWhereQuestionError(text)` (`g7-6-1-keeping-place-in-question`: تشخیص وجود قید مکانِ پاسخ با حروف اضافهٔ `in / at / on` داخل پرسش `Where` مانند `Where is Samira in Karaj?`, `Where do they live in Tehran?`, `Where is Ali in the kitchen?`, `Where are the books on the desk?`).
    - `detectWhatVsWhereConfusionError(text)` (`g7-6-1-what-vs-where-confusion`: تشخیص به‌کارگیری `Where` در پرسش فعالیت `... doing?` مانند `Where are they doing?`, `Where is she doing?` یا `What` در پرسش مکانِ صریح `What do they live?`).
    - `detectMissingDoDoesInWhereQuestionError(text)` (`g7-6-1-missing-do-does`: تشخیص نبود `do/does` بین `Where` و فاعل در حضور فعل اصلی `live/work/study/play` مانند `Where they live?`, `Where Mina lives?` یا آوردن فعل `-s`دار پس از `does` مانند `Where does Mina lives?` یا اشتباه `Where are they live?`).
    - `detectWrongWhWordOrderError(text)` (`g7-6-1-wrong-word-order`: تشخیص نیامدن فعل کمکی پیش از فاعل پس از `Where/What` مانند `Where Samira is?`, `Where Ali is?`, `Where the books are?`, `What they are doing?`, `What she is doing?`).
  - تحلیلگرهای بازیابی ۲بخشی (دقیقاً مطابق خط ۱۱۷۶ سند بالادستی):
    - `analyzeWhereLocationQuestion(text)`: بررسی (۱) آغاز با `Where` و ساختار پرسشی (`?` در پایان یا الگوی پرسش کامل)، (۲) وارونگی صحیح فعل کمکی قبل از فاعل (`Where + am/is/are + subject` یا `Where + do/does + subject + base verb` بدون حذف `do/does` و بدون ترتیب اشتباه)، (۳) حذف کامل قید مکان از داخل سؤال (نبود `in/at/on + مکان`).
    - `analyzeWhatDoingQuestion(text)`: بررسی (۱) آغاز با `What` (نه `Where`)، (۲) وارونگی صحیح `am/is/are + فاعل هماهنگ` (`What is he/she/Ali doing?` یا `What are you/they doing?`)، (۳) حضور `doing` در پایان پرسش فعالیت و علامت سؤال.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-where-and-what-questions.ts` *(سقف ≤ ۱۶۰ خط)*
  - تابع خالص `checkWhereAndWhatQuestionsRetrievalSentence(sentence, lower, field, disclaimerFa)`:
    1. **`g7-6-1-where-location-question` (پرسش مکان با `Where` مانند `Where is Ali?`، `Where are they?` یا `Where do they live?`):**
       - چک ۱: آغاز با کلمهٔ پرسشی درست `Where` و قالب پرسشی.
       - چک ۲: قرارگیری فعل کمکی مناسب (`am/is/are` یا `do/does`) پیش از فاعل (بدون حذف `do/does` و بدون وارونگی غلط).
       - چک ۳: حذف کامل عبارت مکان پاسخ از داخل جملهٔ پرسشی (نبود `in/at/on + مکان`).
    2. **`g7-6-1-what-doing-activity-question` (پرسش فعالیت با `What ... doing?` مانند `What is she doing?` یا `What are they doing?`):**
       - چک ۱: آغاز با کلمهٔ پرسشی درست `What` (نه `Where`).
       - چک ۲: وارونگی درست فعل `am/is/are` پیش از فاعل و هماهنگی شمار با فاعل.
       - چک ۳: حضور `doing` برای پرسش از کارِ در حال انجام.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-7-part2.ts` *(سقف ≤ ۴۰ خط)*
  - ایمپورت `checkWhereAndWhatQuestionsRetrievalSentence` و افزودن `["g7-6-1-", checkWhereAndWhatQuestionsRetrievalSentence]`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/where-and-what-questions-retrieval.test.ts` *(سقف ≤ ۱۷۰ خط)*
  - آزمون تطابق عینی ثابت‌های صفحه ۸۹ (`TEXTBOOK_G7_6_1_*`) با `src/data/grade-7/grammar.ts` (خطوط ۶۹۲–۷۱۹)، هر ۴ تشخیص‌گر خطا بدون مثبت کاذب، هر ۲ محور بازیابی از طریق دیسپچر `grade-7` (`Where is Ali?`، `Where do they live?` + `What is she doing?`، `What are they doing?` در برابر `Where is Ali in the kitchen?`, `Where they live?`, `Where Ali is?`, `Where are they doing?`, `What they are doing?` و ورودی خالی)، نبود بک‌تیک خام و کنترل سقف خطوط و نبود React/DOM.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین + تست جدید `where-and-what-questions-retrieval.test.ts` (`۴` تست) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی از سقف خود و `۱۹۰` خط عبور نکند، سه بشکهٔ قفل‌شدهٔ پایه هفتم دست‌نخورده بمانند و `eslint` با `۰` خطا عبور کند.

> **گزارش ممیزی و راستی‌آزمایی قدم ۱ (انجام شد ✅):**
> - فایل‌های دامنه ایجاد و به زیربرل‌های `part2` متصل شدند: `where-and-what-questions.ts` (`130 <= 155` خط)، `retrieval-where-and-what-questions.ts` (`114 <= 160` خط)، `retrieval-target-types-grade-7-part2.ts` (`14 <= 35` خط)، `retrieval-grade-7-part2.ts` (`34 <= 40` خط) و `where-and-what-questions-retrieval.test.ts` (`146 <= 170` خط).
> - هر ۴ تست واحد جدید (تطابق ثابت‌های ص ۸۹ با `src/data/grade-7/grammar.ts`، هر ۴ تشخیص‌گر خطا بدون مثبت کاذب، بازیابی ۲بخشی بدون بک‌تیک خام و ایزولاسیون خالص TS) ۱۰۰٪ سبز شدند و سه بشکهٔ قفل‌شده (`18 <= 20`, `33 <= 35`, `16 <= 20`) دست‌نخورده باقی ماندند. `eslint`: `0` خطا و `0` هشدار.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `grade-7:g7-6-1` و ثبت در `grade-7-topics-part2` (`Content & Registry`)

**هدف:** تدوین کامل بستهٔ تمرینی مبحث `grade-7:g7-6-1` مطابق تمام بندهای سند بالادستی (خطوط ۱۱۱۰–۱۱۷۹)، صفحه ۸۹ جزوه و تست‌های منبع درس ۶ (`questions-lesson-6.ts` خطوط ۱۰، ۱۱، ۱۲، ۲۷ و ۳۵) — شامل تشخیصی ۲سؤالی، مثال‌های منبع + تکمیلی (با برچسب شفاف «نکتهٔ تکمیلی» برای `Where + does`)، هر ۴ کد خطای اختصاصی با نردبان ۳پله‌ای و اولویت خطای دستوری بر املایی، چرخهٔ ۶مرحله‌ای مورد ویژهٔ دو الگوی سؤالی‌سازی با `Where` (`to be` در برابر فعل اصلی با `do/does`)، کارت بازآموزی خط‌کشی دو مثال منبع (`in Karaj` حذف‌شده و `do` برجسته‌شده با خلوص کامل LTR)، ۸ تمرین مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با بازشناسی آوایی/متنی `/w/` روی `working` و کادر استدلال/اطمینان (`reasoningQuestionFa` + `reasoningChoicesFa` روی `q3` و `q8`)، تمرین‌های تقویتی/انتقالی و بازیابی ۲بخشی — و ثبت در `grade-7-topics-part2.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-6-1-special-case.ts` *(سقف ≤ ۱۳۵ خط)*
  - صادرات `G7_6_1_SPECIAL_CASE` (`id: "g7-6-1-sc-where-to-be-vs-do-does"`) — چرخهٔ ۶مرحله‌ای مورد ویژه دقیقاً مطابق خطوط ۱۱۶۱–۱۱۶۷ سند بالادستی (**منبع‌دار — خطوط ۶۹۲–۶۹۳ جزوه: دو الگوی متفاوت سؤالی‌سازی با `Where` با `to be` در برابر فعل اصلی با `do/does`**):
    - گام ۱ (قاعدهٔ عمومی): در سؤال با `Where` ابتدا عبارت مکانِ پاسخ حذف می‌شود و سپس فعل کمکی دقیقاً پیش از فاعل می‌آید.
    - گام ۲ (شرط ویژه): اگر جمله فعل `am/is/are` داشته باشد خودش به قبل از فاعل منتقل می‌شود (`Where is Samira?`)؛ اما اگر فعل اصلی غیر از `to be` باشد (`live`)، باید فعل کمکی `do/does` اضافه کنیم و فعل اصلی را ساده بیاوریم (`Where do they live?` / نکتهٔ تکمیلی: `Where does Mina live?`).
    - گام ۳ (مثال‌های مقایسه‌ای — خالص LTR):
      - `Samira is in Karaj. -> Where is Samira?` ↔ `They live in Tehran. -> Where do they live?`
      - `The books are on the desk. -> Where are the books?` ↔ `Mina lives in Yazd. -> Where does Mina live?`
    - گام ۴ (تشخیص — `mcq` دقیقاً مطابق خط ۱۱۶۵ سند بالادستی برای `Reza is in the park.` و `They live in Rasht.`): انتخاب جفت پرسش کاملاً درست با `Where` ← `Where is Reza? / Where do they live?` (در برابر `Where is Reza in the park? / Where do they live in Rasht?` ← `g7-6-1-keeping-place-in-question`؛ `Where is Reza? / Where they live?` ← `g7-6-1-missing-do-does`؛ `Where Reza is? / Where they do live?` ← `g7-6-1-wrong-word-order`).
    - گام ۵ (راهنمای متمرکز): در جملهٔ اول فعل `is` داریم پس جابه‌جا می‌شود (`Where is Reza?`)؛ در جملهٔ دوم فعل اصلی `live` داریم پس نیاز به `do` هست (`Where do they live?`) و مکانِ هر دو جمله (`in the park` و `in Rasht`) حذف می‌شود.
    - گام ۶ (۲ تمرین تثبیت در بافت تازه — دقیقاً مطابق خط ۱۱۶۷ سند بالادستی: `Mina lives in Yazd.` و `The books are on the desk.`):
      - `g7-6-1-sc1-c1` (`fill-blank`): `Mina lives in Yazd. → ___ (نکتهٔ تکمیلی: سؤال با Where و does بدون ذکر مکان)` ← `["Where does Mina live?", "Where does Mina live"]` (`Where Mina lives?`, `Where does Mina lives?`, `Where do Mina live?`, `Where is Mina live?` ← `g7-6-1-missing-do-does`؛ `Where does Mina live in Yazd?`, `Where does Mina live in Yazd` ← `g7-6-1-keeping-place-in-question`).
      - `g7-6-1-sc1-c2` (`fill-blank`): `The books are on the desk. → ___ (سؤال با Where بدون ذکر مکان)` ← `["Where are the books?", "Where are the books"]` (`Where the books are?`, `Where the books are` ← `g7-6-1-wrong-word-order`؛ `Where are the books on the desk?`, `Where are the books on the desk` ← `g7-6-1-keeping-place-in-question`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-6-1-rules.ts` *(سقف ≤ ۱۵۵ خط)*
  - هر ۴ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای (بدون بک‌تیک خام در متن‌های فارسی):
    1. `g7-6-1-keeping-place-in-question`
    2. `g7-6-1-what-vs-where-confusion`
    3. `g7-6-1-missing-do-does`
    4. `g7-6-1-wrong-word-order`
  - تعریف `G7_6_1_REMEDIATION` (`triggerAfterConsecutive: 2` — دقیقاً مطابق خط ۱۱۷۵ سند بالادستی: دو مثال منبع کنار هم با حذف مکان `in Karaj / in Tehran` و برجسته‌سازی `do`):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری خالص LTR):**
      1. `۱. پرسش مکان با فعل to be (حذف مکان + جابه‌جایی is/are)`: `Where + am/is/are + Subject?` | `Samira is in Karaj. -> Where is Samira?`
      2. `۲. پرسش مکان با فعل اصلی (حذف مکان + افزودن do/does)`: `Where + do/does + Subject + Base Verb?` | `They live in Tehran. -> Where do they live?`
      3. `۳. پرسش دربارهٔ فعالیت در حال انجام (What نه Where)`: `What + am/is/are + Subject + doing?` | `What are they doing? / What is he doing?`
    - **`comparisonRows` (۳ ردیف تقابلی خالص LTR):**
      1. حذف کامل قید مکان از سؤال: `Where is Samira?` ↔ `NOT Where is Samira in Karaj?`
      2. افزودن `do` پیش از فاعل با فعل اصلی `live`: `Where do they live?` ↔ `NOT Where they live?`
      3. تمایز `What / Where` و وارونگی فعل کمکی: `What are they doing?` ↔ `NOT Where are they doing? / NOT What they are doing?`
    - **`reinforcementItemIds`:** `["g7-6-1-ref-1", "g7-6-1-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-6-1-items.ts` *(سقف ≤ ۱۸۰ خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با پوشش تست‌های منبع درس ۶، نکتهٔ تلفظ `/w/` روی `working`، اولویت خطای دستوری بر املایی و کادر استدلال/اطمینان:**
    1. `g7-6-1-q1` (`easy` · `mcq` · `textbook` — خط ۱۱ منبع درس ۶): `A: ___ is he? B: He's in the living room.` ← `Where` (`What`، `Who`، `When` ← `g7-6-1-what-vs-where-confusion`).
    2. `g7-6-1-q2` (`easy` · `mcq` · `textbook` — خط ۱۲ منبع درس ۶): `A: ___ is she doing? B: She is watching TV.` ← `What` (`Where`، `Who`، `When` ← `g7-6-1-what-vs-where-confusion`).
    3. `g7-6-1-q3` (`easy` · `mcq` · `textbook` — خط ۲۷ منبع درس ۶ + **کادر استدلال و اطمینان دقیق خط ۱۱۷۴ با `reasoningQuestionFa` و `reasoningChoicesFa`:** «چرا در Where do they live? از do استفاده کردیم اما در Where is Samira? نه؟»): `Where ___ they? — They are in the garage.` ← `are` (`do` ← `g7-6-1-missing-do-does`؛ `is` و `am` ← `g7-6-1-wrong-word-order`).
    4. `g7-6-1-q4` (`medium` · `mcq` · `textbook` — **تلهٔ ۳گانهٔ `g7-6-1-keeping-place-in-question` برای فعال‌سازی کارت بازآموزی** روی مثال منبع `Samira is in Karaj.`): کدام سؤال برای جملهٔ `Samira is in Karaj.` کاملاً درست است؟ ← `Where is Samira?` (`Where is Samira in Karaj?`، `Where Samira is in Karaj?` و `Where in Karaj is Samira?` ← `g7-6-1-keeping-place-in-question`).
    5. `g7-6-1-q5` (`medium` · `fill-blank` · `supplementary` — متوسط خط ۱۱۶۹ با `to be` + **اولویت خطای دستوری بر املایی روی حفظ مکان و نبود وارونگی**): `Ali is in the kitchen. → ___ (سؤال با Where بدون ذکر مکان)` ← `["Where is Ali?", "Where is Ali"]` (`Where is Ali in the kitchen?`, `Where is Ali in the kitchen` ← `g7-6-1-keeping-place-in-question`؛ `Where Ali is?`, `Where Ali is` ← `g7-6-1-wrong-word-order`؛ `What is Ali?` ← `g7-6-1-what-vs-where-confusion`).
    6. `g7-6-1-q6` (`medium` · `fill-blank` · `textbook` — متوسط خط ۱۱۶۹ روی مثال اصلی جزوه `They live in Tehran.` با `do` + **اولویت خطای دستوری بر املایی روی `Where they live?` و `Where do they live in Tehran?`**): `They live in Tehran. → ___ (سؤال با Where و فعل کمکی مناسب)` ← `["Where do they live?", "Where do they live"]` (`Where they live?`, `Where they live`, `Where are they live?`, `Where live they?` ← `g7-6-1-missing-do-does`؛ `Where do they live in Tehran?`, `Where do they live in Tehran` ← `g7-6-1-keeping-place-in-question`؛ `Where they do live?` ← `g7-6-1-wrong-word-order`).
    7. `g7-6-1-q7` (`hard` · `word-order` · `textbook` — دشوار خط ۱۱۷۰ روی پرسش پرکاربرد منبع): `wordBank: ["doing?", "are", "What", "they"]` ← `["What are they doing?", "What are they doing"]`.
    8. `g7-6-1-q8` (`hard` · `mcq` · `textbook` — **پوشش نکتهٔ تلفظ `/w/` منبع خط ۷۱۹ و ۱۱۷۲ روی `working` + تمایز پرسش `What is he doing?` + کادر استدلال و اطمینان**): در پاسخ `He's working.` کدام توضیح دربارهٔ صدای آغازین `w` در `working` و پرسش مناسب آن درست است؟ ← `صدای /w/ با لب‌های گرد (نه /v/) — What is he doing?` (در برابر `صدای /v/ فارسی — Where is he doing?` ← `g7-6-1-what-vs-where-confusion`؛ `صدای /w/ با لب‌های گرد — What he is doing?` ← `g7-6-1-wrong-word-order`؛ `صدای /v/ فارسی — Where is he working in the office?` ← `g7-6-1-keeping-place-in-question`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-6-1-extra-items.ts` *(سقف ≤ ۱۱۵ خط)*
  - **۲ تمرین تقویتی کوتاه (Reinforcement) پس از بازآموزی دو مثال منبع:**
    - `g7-6-1-ref-1` (`word-order` · `textbook` — دشوار خط ۱۱۷۰ بخش دوم روی مثال منبع `Where do they live?`): `wordBank: ["live?", "Where", "they", "do"]` ← `["Where do they live?", "Where do they live"]`.
    - `g7-6-1-ref-2` (`fill-blank` · `textbook` — اولویت خطای دستوری روی `Where is Samira in Karaj?` و `Where Samira is?`): `Samira is in Karaj. → ___ (سؤال با Where بدون ذکر مکان)` ← `["Where is Samira?", "Where is Samira"]` (`Where is Samira in Karaj?`, `Where is Samira in Karaj` ← `g7-6-1-keeping-place-in-question`؛ `Where Samira is?`, `Where Samira is` ← `g7-6-1-wrong-word-order`؛ `What is Samira?` ← `g7-6-1-what-vs-where-confusion`).
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳ (تست‌های مستقیم درس ۶):**
    - `g7-6-1-tr-1` (`mcq` · `textbook` — خط ۱۰ منبع درس ۶): `A: What are you ___? B: I am washing the dishes.` ← `doing` (`do`، `does`، `did` ← `g7-6-1-wrong-word-order`).
    - `g7-6-1-tr-2` (`mcq` · `textbook` — خط ۳۵ منبع درس ۶): `A: What ___ she doing? B: She is reading a book.` ← `is` (`do` ← `g7-6-1-missing-do-does`؛ `are` و `am` ← `g7-6-1-wrong-word-order`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-6-1.ts` *(سقف ≤ ۱۳۵ خط)*
  - متادیتا (`bookId: "grade-7"`, `lessonId: "g7-6-1"`, `lessonNumber: 6`)، پیش‌نیازهای `g7-4-2` (سؤالی کردن `to be`)، `g7-5-2` (سؤالی کردن حال ساده با `do/does`) و `g7-5-3` (حال استمراری).
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق خطوط ۱۱۱۷–۱۱۱۸ سند بالادستی):
    1. «اگر پاسخ جمله in Karaj باشد، کلمهٔ پرسشی مناسب What است یا Where؟» ← `Where (برای پرسش دربارهٔ مکان)`.
    2. «در جملهٔ They live in Tehran. اگر بخواهیم با Where سؤال بسازیم، عبارت in Tehran در سؤال باقی می‌ماند یا حذف می‌شود؟» ← `حذف می‌شود: Where do they live?`.
  - **مثال‌های منبع (`origin: "textbook"` — پوشش کامل تبدیل‌ها، ۵ پرسش پرکاربرد و نکتهٔ `/w/` صفحه ۸۹) + مثال‌های تکمیلی (`origin: "supplementary"` با برچسب شفاف «نکتهٔ تکمیلی» برای `does`):**
    - `They live in Tehran. -> Where do they live?` / `Samira is in Karaj. -> Where is Samira?` / `Where are you? / Where is he / she / it? / Where are they?` / `What are they doing? / What is he/she doing?` / `He's working.` — `textbook`
    - `Ali is in the kitchen. -> Where is Ali?` / `She lives in Shiraz. -> Where does she live? (نکتهٔ تکمیلی)` / `What is she doing? — She is reading a book.` — `supplementary`
  - **مسیر ابهام (`ambiguousFallbackFa`):** سه پرسش کنترلی خط ۱۱۷۳ سند (۱. `Where` برای مکان یا `What` برای کار/چیز؟ ۲. آیا فعل کمکی `am/is/are` یا `do/does` پیش از فاعل آمده؟ ۳. آیا عبارت مکانِ پاسخ را از سؤال حذف کرده‌ای؟) بدون برچسب‌گذاری غلط.
  - **پیکربندی تمرین بازیابی ۲بخشی (`retrievalPrompt` — دقیقاً مطابق خط ۱۱۷۶ سند بالادستی):**
    1. `g7-6-1-ret-where` (`g7-6-1-where-location-question`): نوشتن یک پرسش مکان با `Where` (با `to be` یا `do/does`) بدون ذکر مکانِ پاسخ داخل سؤال (مانند `Where is Ali?` یا `Where do they live?`).
    2. `g7-6-1-ret-what-doing` (`g7-6-1-what-doing-activity-question`): نوشتن یک پرسش فعالیت با `What ... doing?` دربارهٔ کاری که کسی در حال انجام آن است (مانند `What is she doing?` یا `What are they doing?`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true }` (دقیقاً مطابق خط ۱۱۷۷ سند بالادستی: حداقل ۵ پاسخ درست شامل هر دو الگوی `to be` و `do/does` و تمایز `What/Where`؛ صف تمرین‌ها هر ۳ قالب `mcq`، `fill-blank` و `word-order` را پوشش می‌دهد).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-7-topics-part2.ts` *(سقف ≤ ۳۵ خط)*
  - افزودن ایمپورت `G7_6_1_TOPIC` و ثبت در `GRADE_7_PART2_TOPICS`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g7-6-1.test.ts` *(سقف ≤ ۱۸۵ خط)*
  - آزمون رجیستری و ایزولاسیون `g7-7-1` / `grade-8` / `collocations`، انطباق ص ۸۹ و تست‌های منبع L6، پوشش نکتهٔ تلفظ `/w/` روی `working`، **اولویت خطای دستوری بر خطای املایی** (`Where is Ali in the kitchen?` و `Where Ali is?` روی `q5`، `Where they live?` و `Where do they live in Tehran?` روی `q6`، `Where is Samira in Karaj?` روی `ref-2`، `Where Mina lives?` و `Where the books are?` روی `sc1-c1/sc1-c2` → `grammar-error` نه `spelling-mistake`!)، هر ۴ کد خطا + مسیر ابهام امن (`"banana"` → `ambiguous`)، خلوص LTR و `۰` بک‌تیک خام، وجود `reasoningQuestionFa` و `reasoningChoicesFa` روی `q3` و `q8`، نشست کامل (تشخیصی، بازآموزی دو مثال منبع، چرخهٔ ۶مرحله‌ای دو الگوی `Where` با گام ۵، بازیابی ۲بخشی با `۶ / ۶` چک) و کنترل سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] تمام تست‌های واحد پیشین + تست جامع `g7-6-1.test.ts` (`۴` تست) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از سقف خود و `۱۹۰` خط خام نداشته باشد، `topics/grade-7-topics.ts` دست‌نخورده بماند و `src/data/grade-7/*`، `src/components/book/grammar/*` و فایل‌های هستهٔ موتور کاملاً دست‌نخورده بمانند.

> **گزارش ممیزی و راستی‌آزمایی قدم ۲ (انجام شد ✅):**
> - بستهٔ کامل محتوای `grade-7:g7-6-1` ساخته و در `grade-7-topics-part2.ts` (`29 <= 35` خط) ثبت شد (مجموع ۴۶ مبحث فعال در رجیستری): `g7-6-1-special-case.ts` (`114 <= 135`)، `g7-6-1-rules.ts` (`123 <= 155`)، `g7-6-1-items.ts` (`173 <= 180`)، `g7-6-1-extra-items.ts` (`83 <= 115`)، `g7-6-1.ts` (`128 <= 135`) و `g7-6-1.test.ts` (`166 <= 185`).
> - هر ۴ تست جامع `g7-6-1.test.ts` سبز شدند: ایزولاسیون `g7-5-2` و `g7-7-1`، اولویت خطای دستوری بر املایی روی هر ۵ جای‌خالی، هر ۴ کد خطا و مسیر ابهام امن (`"banana"` → `ambiguous`)، خلوص کامل LTR با `0` بک‌تیک خام، برچسب شفاف «نکتهٔ تکمیلی» برای `Where + does`، کادر استدلال روی `q3` و `q8`، نکتهٔ تلفظ `/w/` روی `working` و عبور کامل از چرخهٔ `session-engine` و `6/6` بازیابی ۲بخشی.

---

### قدم ۳: گارد استور، ایزولاسیون `g7-7-1` و سقف خطوط (`Integration Guard`)

**هدف:** بدون هیچ تغییری در کامپوننت‌های UI و بدون دست‌کاری `grammar-studio-upgrade.test.ts`، ثبت گارد استور برای `grade-7:g7-6-1` (در `grade-7-part2-studio-guard.test.ts` با سقف `≤ ۱۶۵` خط یا `grade-7-studio-guard.test.ts` در صورت جا داشتن زیر `۱۷۵` خط) جهت تضمین استقلال ذخیره‌سازی `practiceProgressByBook["grade-7"]["g7-6-1"]` از مباحث پیشین و `completedByBook`، انتقال کلید ایزولاسیون به **`grade-7:g7-7-1`** همراه با `grade-8:g8-0-1` و `collocations:colloc-g-1`، و کنترل خودکار سقف خطوط و خلوص TypeScript برای تمام فایل‌های `g7-6-1`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش / ایجاد گارد استور بخش دوم:** `src/lib/grammar-practice/__tests__/grade-7-studio-guard.test.ts` *(حفظ سقف ≤ ۱۷۵ خط)* و در صورت عبور از سقف، تفکیک به `src/lib/grammar-practice/__tests__/grade-7-part2-studio-guard.test.ts` *(سقف ≤ ۱۶۵ خط)*
  - تأیید ثبت `g7-6-1` و ایزولاسیون `grade-7:g7-7-1`، `grade-8:g8-0-1` و `collocations:colloc-g-1`.
  - آزمون استقلال رکورد `practiceProgressByBook["grade-7"]["g7-6-1"]` از سایر مباحث و `completedByBook["grade-7"]`.
  - کنترل خودکار سقف خطوط خام (`≤ cap && ≤ ۱۹۰`) و نبود ایمپورت `react` / `document` / `window` برای تمام فایل‌های `g7-6-1` و زیربرل‌های `part2`.

**معیار پذیرش قدم ۳:**
- [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts`) با `۰` شکست.
- [x] اجرای `eslint` روی تمام فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار، بدون تغییر در UI و منابع کتاب.

> **گزارش ممیزی و راستی‌آزمایی قدم ۳ (انجام شد ✅):**
> - فایل‌های `grade-7-part2-studio-guard.test.ts` (`134 <= 165` خط) و `g7-5-3.test.ts` (`174 <= 190` خط) برای پوشش `g7-6-1` و انتقال کلید ایزولاسیون به `g7-7-1` (در کنار `g7-5-2`، `grade-8:g8-0-1` و `collocations:colloc-g-1`) به‌روزرسانی شدند.
> - مجموعهٔ کامل تست‌های واحد اجرا شد: **`444 / 444` سبز (`0` شکست، `0` پرش)**؛ اجرای `eslint` روی تمام ۱۴ فایل جدید و ویرایش‌شده با **`0` خطا و `0` هشدار** عبور کرد؛ `src/data/grade-7/*`، `src/components/book/grammar/*`، هستهٔ موتور، `grammar-studio-upgrade.test.ts` و هر ۳ بشکهٔ قفل‌شده کاملاً دست‌نخورده ماندند.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری مبحث درس ۶ پایه هفتم (`grade-7:g7-6-1`) در مرورگر واقعی کرومیوم (دسکتاپ `1440×900` تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق کارت بازآموزی حذف مکان و برجسته‌سازی `do`، کادر استدلال/اطمینان روی `q3` و `q8`، اولویت خطای دستوری بر املایی در جای‌خالی (`Where is Ali in the kitchen?` روی `q5`، `Where they live?` روی `q6`، `Where is Samira in Karaj?` روی `ref-2` و `Where Mina lives?`/`Where the books are?` روی `sc1-c1/sc1-c2`)، چیدمان `What are they doing?` روی `q7` و `Where do they live?` روی `ref-1`، نکتهٔ تلفظ `/w/` روی `q8`، چرخهٔ ۶مرحله‌ای دو الگوی `Where` (شامل گام ۵)، بازیابی ۲بخشی (`۶ / ۶` چک سبز)، ماندگاری پیشرفت پس از Reload (`تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-7-1`، سپس تیک‌زدن سند جامع و ثبت گزارش‌های ممیزی.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام تست‌های واحد در `src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts`.
  - [x] تأیید سقف `≤ cap && ≤ ۱۹۰` خط خام برای تمام فایل‌های جدید/ویرایش‌شده و دست‌نخوردگی کامل `src/data/grade-7/*` و `src/components/book/grammar/*`.
  - [x] اجرای `eslint` روی تمام فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (دسکتاپ `1440×900` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-7&view=grammar` ← تأیید نمایش شمارنده‌های آغازین و ایزوله‌بودن کامل مبحث ثبت‌نشدهٔ `g7-7-1` (`0` پنل تمرین ساختاریافته روی `g7-7-1`).
  - [x] انتخاب `g7-6-1` (`سوال با Where و What`) و عبور کامل از جریان `[data-grammar-practice-panel="g7-6-1"]`:
    - بررسی تشخیصی ۲سؤالی آغازین (`Where` و `حذف می‌شود: Where do they live?`) ← ورود به تمرین‌ها.
    - حل `q1` (`Where`)، `q2` (`What`) و `q3` (`are` + تأیید نمایش کادر «بررسی اختیاری استدلال و اطمینان») ← ایجاد ۲ خطای پیاپی `g7-6-1-keeping-place-in-question` روی `q4` برای فعال‌سازی **کارت بازآموزی حذف مکان و افزودن `do`** ← تکمیل `ref-1` (چیدمان `Where do they live?`) و `ref-2` (آزمون خطای عمدی `Where is Samira in Karaj?` به‌عنوان خطای دستوری، سپس `Where is Samira?`) ← حل `q5` (آزمون `Where Ali is?`، سپس `Where is Ali?`)، `q6` (آزمون `Where they live?`، سپس `Where do they live?`)، `q7` (چیدمان `What are they doing?`) و `q8` (نکتهٔ تلفظ `/w/` + `What is he doing?` + کادر استدلال/اطمینان).
    - عبور از چرخهٔ ۶مرحله‌ای مورد ویژهٔ دو الگوی `Where` (خطای عمدی در گام ۴ ← گام ۵ راهنمای متمرکز ← اصلاح `Where is Reza? / Where do they live?` ← تکمیل `sc1-c1` با آزمون `Where Mina lives?` و سپس `Where does Mina live?` و `sc1-c2` با `Where are the books?`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` و بررسی آفلاین بازیابی ۲بخشی (`۶ / ۶` چک سبز برای `Where is Ali?` و `What is she doing?`).
    - بارگذاری مجدد صفحه و تأیید ماندگاری `تمرین: ۱/۲۱` و برچسب `تسلط کامل با تمرین` روی `g7-6-1` (مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-7-1`.
  - [x] بازبینی بصری اسکرین‌شات‌های دسکتاپ روشن/تیره و موبایل `390×844`: خوانایی کامل فارسی RTL و انگلیسی خالص LTR (بدون بک‌تیک خام)، `0px` سرریز افقی و `0` خطای کنسول/صفحه (و پاک‌سازی کامل `.qa-tmp`).
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `g7-6-1` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) (خط ۸۶) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **گزارش ممیزی و راستی‌آزمایی نهایی قدم ۴ (انجام شد ✅):**
> - **ممیزی زندهٔ مرورگر Chromium (`http://localhost:3000/?book=grade-7&view=grammar` — `HTTP 200`):** ایزولاسیون کامل `g7-7-1` و `g7-5-2` (`0` پنل تمرین)، عبور سرتاسری از تشخیصی ۲سؤالی، کادر اختیاری استدلال/اطمینان روی `q3` و `q8`، فعال‌سازی کارت بازآموزی پس از ۲ خطای پیاپی حذف مکان روی `q4`، تکمیل چیدمان `ref-1`/`q7` و جای‌خالی‌های `ref-2`/`q5`/`q6`/`sc1-c1`/`sc1-c2` با اولویت خطای دستوری، چرخهٔ ۶مرحله‌ای مورد ویژه شامل گام ۵ راهنمای متمرکز، بنر تکمیل (`۹` پاسخ درست · `۳` قالب)، و ارزیابی آفلاین بازیابی ۲بخشی با **`6/6` چک سبز** و **`0` بک‌تیک خام**.
> - **ماندگاری و بصری:** پس از بارگذاری مجدد صفحه، شمارنده‌های `تمرین: ۱/۲۱` و `مطالعه: ۰/۲۱`، نشان `تسلط کامل با تمرین` روی `g7-6-1` و ایزولاسیون `g7-7-1` (`0` پنل) پایدار ماندند. بازبینی بصری ۵ اسکرین‌شات دسکتاپ روشن/تیره (`1440×900`) و موبایل (`390×844`) با **`0px` سرریز افقی**، **`0` خطای کنسول** و **`0` خطای صفحه** تأیید و پوشهٔ موقت `.qa-tmp` کاملاً پاک‌سازی شد. ردیف `g7-6-1` در سند جامع تیک خورد.
