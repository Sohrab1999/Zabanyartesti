# نقشهٔ راه اجرایی مبحث `[r1]` — مرور حال ساده و حال استمراری (`Present Simple & Present Continuous`)

> **پایه / کتاب / درس:** پایه دهم · `vision-one` (Vision 1) · درس ۰ (مرور پایه ۷ تا ۹)  
> **شناسهٔ مبحث:** `r1` (کلید سراسری رجیستری: `vision-one:r1`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۵ (`2026-12-05`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md)  
> - [`../grade-10-vision-one__r1_to_l4-g3.md`](../grade-10-vision-one__r1_to_l4-g3.md) *(خطوط ۹ تا ۸۰)*  
> - [`../grammar-roadmap-grade-10-vision-one.md`](../grammar-roadmap-grade-10-vision-one.md) *(بخش ۱ — مبحث ۱)*  
> **وضعیت اجرا:** تکمیل‌شده (`۶ / ۶`) — تمام قدم‌ها، تست‌ها و دروازه‌های کیفیت با موفقیت بسته شدند

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
2. **دست‌نخوردگی کامل منابع کتاب:** فایل‌های `src/data/vision-one/grammar.ts` (خطوط ۸–۴۵) و `src/data/vision-one/questions-grammar-comprehensive.ts` به هیچ وجه تغییر داده نمی‌شوند.
3. **تفکیک شفاف منبع از تکمیلی:** تمام مثال‌ها و تمرین‌ها دارای فیلد `origin: "textbook" | "supplementary"` هستند تا مثال‌های خط ۳۹–۴۱ جزوه (`He plays football...`, `They are eating dinner right now.`, `Does she usually eat pizza for lunch?`) با برچسب روشن از مثال‌های تکمیلی جدا شوند.
4. **رفع نشت تست‌های `lesson: 0`:** در سیستم فعلی، `grammar-quiz-matcher.ts` ۱۰۰ تست جامع کنکوری (`lesson: 0`) را به اشتباه در پایان مبحث `r1` نمایش می‌دهد. با ثبت مبحث `vision-one:r1` در رجیستری تمرین قاعده‌محور، `GrammarMiniCheck` برای این مبحث پنل اختصاصی را رندر می‌کند و نشت کاملاً برطرف می‌شود (سایر مباحث تا زمان پیاده‌سازی بدون شکست به رفتار قبلی ادامه می‌دهند).
5. **پذیرش هر دو صورت `at the present` و `at present`:** با توجه به خط ۳۳ منبع (`at the present`) و صورت طبیعی‌تر (`at present`)، در تمامی تمرین‌ها و بررسی‌کننده‌ها هر دو صورت معتبر پذیرفته می‌شوند.
6. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام):** هیچ فایل کد، داده یا کامپوننتی نباید از `۱۹۰` خط خام عبور کند (حاشیهٔ امن زیر سقف `۲۰۰` خط تست `src/lib/grammar-studio-upgrade.test.ts`).
7. **تفکیک کامل لایه‌ها:**
   - **لایهٔ دامنه و موتور خالص (`src/lib/grammar-practice/`):** بدون وابستگی به React/DOM/localStorage؛ ۱۰۰٪ قابل‌تست با `node:test`.
   - **لایهٔ استور و پایداری (`src/components/book/grammar/`):** گسترش ایمن و سازگار با گذشته در `vision_grammar_studio_v2`.
   - **لایهٔ کامپوننت‌های اتمیک UI (`src/components/book/grammar/practice/`):** تفکیک کامل هر ویو/کارت از منطق ارزیابی.
8. **زیرساخت چندمبحثی (Vertical Slice قابل‌تعمیم):** زیرساخت ساخته‌شده در قدم‌های ۱، ۲ و ۴ به‌صورت عمومی طراحی می‌شود تا ۱۰ مبحث دیگر پایه دهم (`r2` تا `l4-g3`) و کل ۷۹ مبحث سایر پایه‌ها تنها با افزودن فایل دادهٔ مبحثی و ثبت در رجیستری فعال شوند.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
├── lib/grammar-practice/
│   ├── types.ts                       (قدم ۱ — تایپ‌های دامنه، تمرین، خطا، استثنا، استدلال و نشست)
│   ├── normalizer.ts                  (قدم ۱ — نرمال‌سازی متن، آپاستروف، فاصله، Levenshtein و تشخیص خطای املایی)
│   ├── evaluator.ts                   (قدم ۱ — موتور بررسی پاسخ برای MCQ، جای‌خالی، مرتب‌سازی + ambiguous-fallback)
│   ├── session-engine.ts              (قدم ۲ — ماشین حالت نشست: تشخیصی، تمرین، بازخورد ۳مرحله‌ای، بازآموزی، چرخهٔ استثنا، معیار پایان)
│   ├── retrieval-checker.ts           (قدم ۲ — بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی دو جمله‌ای)
│   ├── registry.ts                    (قدم ۳ — رجیستری کتاب+مبحث و lookup سریع بدون لود اضافه)
│   ├── topics/
│   │   ├── v1-r1-rules.ts             (قدم ۳ — تعریف ۶ کد خطای r1، راهنماهای ۳مرحله‌ای، کارت بازآموزی و چرخهٔ ۶مرحله‌ای قید تکرار)
│   │   ├── v1-r1-items.ts             (قدم ۳ — بانک تمرین‌های مرحله‌بندی‌شده ساده/متوسط/دشوار + پرسش‌های تشخیصی و انتقالی)
│   │   └── v1-r1.ts                   (قدم ۳ — تجمیع متادیتا، مثال‌های منبع/تکمیلی و صادرات نهایی مبحث vision-one:r1)
│   └── __tests__/
│       ├── evaluator.test.ts          (قدم ۱ — تست نرمال‌سازی، پذیرش مخفف، تفکیک املا از گرامر، ۶ خطا و ابهام)
│       ├── session-engine.test.ts     (قدم ۲ — تست چرخهٔ ۳مرحله‌ای، بازآموزی پس از ۲ خطا، چرخهٔ ۶مرحله‌ای، معیار پایان)
│       └── v1-r1.test.ts              (قدم ۳ — تست جامع تمام تمرین‌ها، ۶ کد خطا، پذیرش at present/at the present و سقف ≤۱۹۰ خط)
│
└── components/book/grammar/
    ├── grammar-state-model.ts         (قدم ۴ — ویرایش: افزودن practiceProgressByBook مجزا از completedByBook)
    ├── grammar-studio-store.ts        (قدم ۴ — ویرایش: اکشن‌های ذخیره/بازنشانی پیشرفت تمرین مبحث)
    ├── grammar-mini-check.tsx         (قدم ۵ — ویرایش کمینه: تشخیص وجود مبحث در registry و هدایت به GrammarPracticePanel)
    ├── grammar-topic-card.tsx         (قدم ۵ — ویرایش کمینه: نمایش نشان متمایز «تمرین گذرانده شد» کنار «مطالعه شد»)
    └── practice/
        ├── grammar-practice-panel.tsx (قدم ۵ — ارکستراتور سبک مراحل نشست و هدر وضعیت/نوار پیشرفت)
        ├── diagnostic-check-card.tsx  (قدم ۵ — کارت بررسی تشخیصی ۲سؤالی آغازین + ارجاع پیش‌نیازها)
        ├── practice-item-views.tsx    (قدم ۵ — رندر قالب‌های چندگزینه‌ای، جای‌خالی متنی و مرتب‌سازی واژه‌ها)
        ├── feedback-and-reasoning.tsx (قدم ۵ — بازخورد ۳مرحله‌ای + ثبت اختیاری استدلال و میزان اطمینان جدا از نمره)
        ├── special-case-cycle.tsx     (قدم ۵ — کارت ۶مرحله‌ای جایگاه قید تکرار کنار فعل اصلی و to be + hardly/never)
        ├── remediation-card.tsx       (قدم ۵ — کارت بازآموزی فشرده پس از ۲ خطای پیاپی + تمرین تقویتی)
        └── completion-retrieval.tsx   (قدم ۵ — نمای پایان تمرین، تفکیک از تسلط دائمی، و تمرین بازیابی دو جمله‌ای)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | مدل داده، نرمال‌ساز و موتور قاعده‌محور بررسی پاسخ | Domain / Pure Logic | `types.ts`, `normalizer.ts`, `evaluator.ts` + تست واحد | — | تکمیل‌شده |
| **قدم ۲** | ماشین حالت نشست تطبیقی، بازآموزی و بررسی بازیابی | Domain / Engine | `session-engine.ts` (+ ماژول‌های تفکیک‌شده)، `retrieval-checker.ts` + تست واحد | قدم ۱ | تکمیل‌شده |
| **قدم ۳** | بستهٔ دادهٔ اختصاصی مبحث `r1` و رجیستری | Content / Data | `v1-r1-rules.ts` (+ `v1-r1-special-case.ts`), `v1-r1-items.ts` (+ `v1-r1-extra-items.ts`), `v1-r1.ts`, `registry.ts` + تست واحد | قدم ۱ و ۲ | تکمیل‌شده |
| **قدم ۴** | گسترش ایمن استور پیشرفت تمرین (مجزا از مطالعه شد) | State / Persistence | `grammar-practice-progress.ts` + به‌روزرسانی `grammar-state-model.ts` و `grammar-studio-store.ts` + تست | قدم ۱ | تکمیل‌شده |
| **قدم ۵** | کامپوننت‌های اتمیک UI و اتصال به استودیو گرامر | Presentation / UI | ۹ کامپوننت اتمیک در `grammar/practice/` + اتصال در `grammar-mini-check.tsx` و `grammar-topic-card.tsx` | قدم ۲، ۳ و ۴ | تکمیل‌شده |
| **قدم ۶** | یکپارچه‌سازی نهایی، ممیزی مرورگر (دسکتاپ/موبایل) و بستن دروازه‌های کیفیت | QA / Verification | بررسی بصری زنده، RTL/LTR، دسترس‌پذیری، Lint/Build و ثبت وضعیت پوشش | قدم ۵ | تکمیل‌شده |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** مدل داده، نرمال‌ساز و موتور قاعده‌محور بررسی پاسخ (`Domain Core`)
- [x] **قدم ۲:** ماشین حالت نشست تطبیقی، بازآموزی و بررسی تمرین بازیابی (`Session Engine`)
- [x] **قدم ۳:** بستهٔ محتوای اختصاصی مبحث `r1` و رجیستری (`vision-one:r1`)
- [x] **قدم ۴:** گسترش ایمن استور پیشرفت تمرین در `vision_grammar_studio_v2`
- [x] **قدم ۵:** کامپوننت‌های اتمیک UI و اتصال به استودیو گرامر
- [x] **قدم ۶:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: مدل داده، نرمال‌ساز و موتور قاعده‌محور بررسی پاسخ (`Domain Core`)

**هدف:** ساخت هستهٔ خالص، بدون وابستگی به UI و قابل‌تعمیم به کل ۷۹ مبحث برای تعریف تمرین‌ها، نرمال‌سازی ورودی، پذیرش پاسخ‌های معادل، تشخیص خطای دستوری بر پایهٔ الگوهای اختصاصی، تفکیک خطای املایی با Levenshtein و مدیریت ایمن پاسخ‌های مبهم.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/types.ts` *(سقف ≤ ۱۸۰ خط · محقق‌شده: `158` خط)*
  - تعریف تایپ‌های مشترک:
    - `PracticeOrigin = "textbook" | "supplementary"`
    - `PracticeDifficulty = "easy" | "medium" | "hard"`
    - `PracticeFormat = "mcq" | "fill-blank" | "word-order"`
    - `ErrorHintLadder`: `{ hint1Fa: string; hint2Fa: string; finalAnswerFa: string; ruleSummaryFa: string }`
    - `GrammarErrorRule`: `{ code: string; titleFa: string; signalFa: string; hints: ErrorHintLadder; pattern?: RegExp; exactWrong?: readonly string[] }`
    - `PracticeItem`: شامل `id`, `difficulty`, `format`, `origin`, `promptEn`, `promptFa?`, `cueHighlight?`, `options?`, `wordBank?`, `acceptedAnswers`, `optionErrorMap?` (نگاشت مستقیم گزینهٔ غلط MCQ به `errorCode`), `itemErrorRules?` (الگوهای خطای متنی اختصاصی همان سؤال), `transferItemId?` (تمرین تازه پس از راهنمای نهایی), `reasoningQuestionFa?`, `reasoningChoicesFa?`, `fullSentenceEn`.
    - `SpecialCaseModule` (ساختار ۶مرحله‌ای استثنا/مورد ویژه) و `RemediationPack` (کارت بازآموزی فشرده + شناسهٔ تمرین‌های تقویتی).
    - `EvaluationResult`: `{ status: "correct" | "grammar-error" | "spelling-mistake" | "ambiguous"; matchedAnswer?: string; errorCode?: string; normalizedInput: string; distance?: number }`.
    - `GrammarPracticeTopic`: قرارداد کامل یک مبحث (`bookId`, `lessonId`, `lessonNumber`, `prerequisites`, `diagnosticItems`, `examples`, `errorTaxonomy`, `specialCase`, `remediation`, `items`, `transferItems`, `reinforcementItems`, `retrievalPrompt`, `completionRule`).
- [x] **ایجاد:** `src/lib/grammar-practice/normalizer.ts` *(سقف ≤ ۱۹۰ خط · محقق‌شده: `130` خط)*
  - نرمال‌سازی ورودی انگلیسی: یکسان‌سازی حروف کوچک، تبدیل تمام انواع آپاستروف (`’`, `` ` ``, `´` ← `'`)، حذف فاصله‌های اضافی، حذف نشانه‌گذاری انتهایی بی‌اثر در `fill-blank` (`.` / `?` / `!`) و حفظ نظم واژه‌ها در `word-order`.
  - پیاده‌سازی تابع خالص `levenshteinDistance(a, b)` و `isLikelySpellingMistake(normalizedInput, acceptedAnswers)`:
    - آستانه: برای پاسخ‌های تک‌واژه‌ای با طول `≤ 5` فاصله `≤ 1`؛ برای بلندتر فاصله `≤ 2` (و در پاسخ‌های چندواژه‌ای حداکثر ۱ تا ۲ نویسه اختلاف کل با حفظ تعداد واژه و `maxDist = 0` برای واژه‌های کارکردی کوتاه با طول `≤ 2`).
- [x] **ایجاد:** `src/lib/grammar-practice/evaluator.ts` *(سقف ≤ ۱۹۰ خط · محقق‌شده: `159` خط)*
  - ترتیب قطعی و غیرمبهم ارزیابی برای جلوگیری از برچسب‌گذاری نادرست:
    1. **بررسی پاسخ درست (`correct`):** تطابق دقیق `normalizedInput` با هر عضو `acceptedAnswers` (پس از نرمال‌سازی).
    2. **بررسی خطای دستوری اختصاصی (`grammar-error`):**
       - در `mcq`: خواندن مستقیم `optionErrorMap[selectedIndex]`.
       - در `fill-blank` و `word-order`: بررسی `itemErrorRules` و سپس قواعد سطح مبحث (`topicErrorRules`) **پیش از** چک املایی — به‌طوری که پاسخ‌هایی مثل `play` به‌جای `plays` یا `eats` به‌جای `eat` (با وجود Levenshtein = 1) هرگز خطای املایی تشخیص داده نشوند، بلکه دقیقاً `r1-missing-third-person-s` و `r1-double-inflection-with-does` بگیرند!
    3. **تفکیک خطای املایی (`spelling-mistake`):** اگر در هیچ خطای دستوری نیفتاد و نزدیک به یکی از `acceptedAnswers` بود (مثلاً `playys` یا `eeting`).
    4. **مسیر ایمن پاسخ مبهم (`ambiguous`):** اگر در هیچ دسته نبود، بدون حدس یا برچسب غلط، `status: "ambiguous"` برمی‌گرداند.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/evaluator.test.ts` *(سقف ≤ ۱۹۰ خط · محقق‌شده: `183` خط)*
  - تست‌های واحد برای تمام حالت‌های نرمال‌سازی، پذیرش شکل کامل/مخفف، اولویت تشخیص خطای گرامری بر املایی (`play` vs `plays` ← گرامری؛ `playz` ← املایی) و مسیر `ambiguous`.

**معیار پذیرش قدم ۱:**
- [x] اجرای موفق `npx --yes tsx --test src/lib/grammar-practice/__tests__/evaluator.test.ts`.
- [x] تمام فایل‌ها `≤ ۱۹۰` خط خام و بدون وابستگی به React/DOM.

**نتیجهٔ ممیزی قدم ۱:**
> - **تاریخ و وضعیت:** ۱۴۰۵/۰۹/۱۵ (`2026-12-05`) — **قبول کامل (`PASS`)**
> - **حجم فایل‌ها و تفکیک لایه‌ها:** همهٔ فایل‌ها زیر سقف `۱۹۰` خط خام و ۱۰۰٪ خالص (بدون ایمپورت `react`، `window`، `document` یا `localStorage`):
>   - `src/lib/grammar-practice/types.ts`: `158` خط
>   - `src/lib/grammar-practice/normalizer.ts`: `130` خط
>   - `src/lib/grammar-practice/evaluator.ts`: `159` خط
>   - `src/lib/grammar-practice/__tests__/evaluator.test.ts`: `183` خط
> - **نتایج تست و کیفیت:**
>   - `npx --yes tsx --test src/lib/grammar-practice/__tests__/evaluator.test.ts src/lib/grammar-studio-upgrade.test.ts`: `9/9` تست موفق (`5/5` در `evaluator.test.ts` + `4/4` در `grammar-studio-upgrade.test.ts`).
>   - `compile_applet` (بیلد پروژه) و `lint_applet` (`eslint .`): هر دو با `0` خطا و `0` هشدار.
> - **نکات زبان‌شناختی تثبیت‌شده در ممیزی:** در `isLikelySpellingMistake` برابری تعداد واژه و `maxDist = 0` برای واژه‌های کارکردی کوتاه (`len ≤ 2` مانند `is`/`am`/`do`) اعمال شد تا حذف فعل کمکی یا اشتباه واژهٔ کارکردی هرگز به خطای املایی تقلیل نیابد؛ همچنین اولویت ارزیابی (`acceptedAnswers` ← `itemErrorRules` ← `topicErrorRules` ← `spelling-mistake` ← `ambiguous`) با تست واحد تثبیت شد.
> - **دست‌نخوردگی منابع کتاب:** هیچ تغییری در `src/data/vision-one/grammar.ts` و `questions-grammar-comprehensive.ts` اعمال نشد.

---

### قدم ۲: ماشین حالت نشست تطبیقی، بازآموزی و بررسی تمرین بازیابی (`Session Engine`)

**هدف:** پیاده‌سازی منطق کامل جریان آموزشی یک مبحث به‌صورت توابع خالص (Pure Reducer/State Transitions) تا رفتارهایی مانند راهنمای ۳مرحله‌ای، فرصت اصلاح، ارائهٔ تمرین تازه پس از نمایش پاسخ، بازآموزی پس از ۲ خطای پیاپی، چرخهٔ ۶مرحله‌ای مورد ویژه، ثبت جداگانهٔ استدلال/اطمینان و معیار پایان به‌صورت قطعی تست شوند.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/session-engine.ts` *(سقف ≤ ۱۹۰ خط · محقق‌شده: `186` خط؛ به‌منظور رعایت سقف حجم و تفکیک مسئولیت‌ها به ماژول‌های اتمیک `session-types.ts` (`173` خط)، `session-feedback.ts` (`137` خط) و `session-special-case.ts` (`188` خط) شکسته و از طریق `session-engine.ts` صادر شد)*
  - مراحل نشست (`SessionPhase`):
    `"diagnostic" → "practice" → "remediation" (پویا) → "special-case" → "completed"`
  - منطق کلیدی ماشین حالت:
    - **تلاش ۱ اشتباه (خطای دستوری یا مبهم):** نمایش `hintLevel = 1`، اجازهٔ اصلاح مجدد روی همان تمرین (`canRetry = true`).
    - **تلاش ۲ اشتباه:** نمایش `hintLevel = 2` (اشاره به نشانهٔ کلیدی)، اجازهٔ اصلاح مجدد.
    - **تلاش ۳ اشتباه:** نمایش `hintLevel = 3` (پاسخ درست + توضیح کوتاه) و افزودن خودکار `transferItemId` (تمرین تازه با بافت متفاوت) به صف تمرین جاری برای سنجش یادگیری واقعی.
    - **خطای املایی (`spelling-mistake`):** نمایش راهنمای املایی بدون افزایش شمارندهٔ خطای دستوری و بدون قفل شدن سؤال.
    - **چرخهٔ بازآموزی (`remediation`):** ثبت آرایه/شمارندهٔ `consecutiveErrorByCode`؛ با رسیدن به `2` خطای پیاپی در یک `errorCode`، تغییر فاز به `"remediation"` با نمایش کارت مقایسهٔ فشرده و تزریق ۲ تمرین تقویتی (`reinforcementItems`) همان کد خطا.
    - **چرخهٔ ۶مرحله‌ای مورد ویژه (`special-case`):** ردیابی گام‌های ۱ تا ۶ (قاعدهٔ عمومی ← شرط ویژه ← مقایسه ← تمرین تشخیص ← راهنمایی خطا در صورت نیاز ← تمرین تثبیت در بافت تازه) و ثبت `specialCasePassed: boolean`.
    - **استدلال و اطمینان (`reasoningLogs`):** ثبت `{ itemId, selectedCueFa, confidence: "high" | "medium" | "low" }` کاملاً مجزا از محاسبهٔ صحت پاسخ و شرط پایان.
    - **ارزیابی معیار پایان (`checkCompletionCriteria`):**
      - `correctUniqueItems >= topic.completionRule.minCorrect` (پیش‌فرض ۴)
      - `distinctCorrectFormats.size >= topic.completionRule.minDistinctFormats` (پیش‌فرض ۲ قالب متفاوت)
      - `(!topic.specialCase || state.specialCasePassed === true)`
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-checker.ts` *(سقف ≤ ۱۹۰ خط · محقق‌شده: `186` خط)*
  - بررسی ساختاری آفلاین و کمکی (Rule-Based Guided Check) برای تمرین بازیابی دو جمله‌ایِ پایان مبحث `r1`:
    - جملهٔ ۱ (عادت با `on Fridays` / `every` / `each`): بررسی وجود قید تکرار/عادت، نبود خطای `does/doesn't + V-s` و نبود هم‌نشینی نامتناسب `am/is/are + V-ing` با قید عادت.
    - جملهٔ ۲ (لحظهٔ اکنون با `at the moment` / `right now` / `now` / `at present` / `at the present`): بررسی وجود قید زمان اکنون و الگوی `am/is/are + V-ing` (یا هشدار دوستانه در صورت حذف `to be`).
    - بازگرداندن چک‌لیست شفاف و محترمانه (همراه با یادآوری اینکه جمله‌سازی آزاد برای تثبیت شخصی است و معیار قفل‌کننده نیست).
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/session-engine.test.ts` *(سقف ≤ ۱۹۰ خط · محقق‌شده: `149` خط + فیکسچر مشترک `__tests__/session-fixture.ts` با `102` خط)*
  - سناریوهای تست: مسیر کامل پاسخ درست و عبور از معیار پایان، مسیر ۳ خطای پیاپی و تزریق تمرین انتقالی، فعال‌سازی بازآموزی پس از ۲ خطای پیاپی روی یک `errorCode`، عدم شمارش خطای املایی به پای خطای گرامری، استقلال ثبت استدلال/اطمینان از نمره، و تست `retrieval-checker.ts`.

**معیار پذیرش قدم ۲:**
- [x] اجرای موفق تست‌های `session-engine.test.ts`.
- [x] اثبات اینکه با ۳ پاسخ درست یا فقط ۱ قالب تمرینی، وضعیت `completed` فعال نمی‌شود و با ≥۴ پاسخ درست از ≥۲ قالب + عبور از چرخهٔ استثنا فعال می‌شود.

**نتیجهٔ ممیزی قدم ۲:**
> - **تاریخ و وضعیت:** ۱۴۰۵/۰۹/۱۵ (`2026-12-05`) — **قبول کامل (`PASS`)**
> - **حجم فایل‌ها و تفکیک لایه‌ها (همگی `≤ ۱۹۰` خط خام و بدون وابستگی به React/DOM/localStorage):**
>   - `src/lib/grammar-practice/session-types.ts`: `173` خط (مدل وضعیت، انتخابگرها و `checkCompletionCriteria`)
>   - `src/lib/grammar-practice/session-feedback.ts`: `137` خط (سازنده‌های بازخورد ۳مرحله‌ای، خطای املایی و منطق بازآموزی/تزریق صف)
>   - `src/lib/grammar-practice/session-special-case.ts`: `188` خط (چرخهٔ خالص ۶مرحله‌ای مورد ویژه)
>   - `src/lib/grammar-practice/session-engine.ts`: `186` خط (ارکستراتور خالص نشست و صادرات یکپارچه)
>   - `src/lib/grammar-practice/retrieval-checker.ts`: `186` خط (بررسی ساختاری آفلاین تمرین بازیابی دو جمله‌ای)
>   - `src/lib/grammar-practice/__tests__/session-fixture.ts`: `102` خط (دادهٔ آزمایشی قابل‌استفادهٔ مجدد)
>   - `src/lib/grammar-practice/__tests__/session-engine.test.ts`: `149` خط (تست واحد کامل سناریوهای قدم ۲ + ممیزی سقف خطوط)
> - **نتایج تست و کیفیت:**
>   - `npx --yes tsx --test src/lib/grammar-practice/__tests__/evaluator.test.ts src/lib/grammar-practice/__tests__/session-engine.test.ts src/lib/grammar-studio-upgrade.test.ts`: `14/14` تست موفق (`5/5` در `evaluator.test.ts` + `5/5` در `session-engine.test.ts` + `4/4` در `grammar-studio-upgrade.test.ts`).
>   - `compile_applet` (بیلد پروژه) و `lint_applet` (`eslint .`): هر دو با `0` خطا و `0` هشدار.
> - **نکات زبان‌شناختی و معماری تثبیت‌شده در ممیزی:**
>   - در `retrieval-checker.ts` الگوی تشخیص فعل‌های کوتاهِ `-ing` (`eating`, `doing`, `going`, `making`) با `[a-z]{2,}ing` و فهرست استثنای واژه‌های غیرفعلی (`morning`, `thing`, `bring`, `sing`, ...) اصلاح شد و هر دو صورت `at present` و `at the present` معتبر پذیرفته شدند.
>   - اثبات قطعی در تست واحد: با ۳ پاسخ درست یا ۴ پاسخ درست در فقط ۱ قالب، `isBasePracticeMet` و `isComplete` برابر `false` می‌ماند و تنها پس از ≥۴ پاسخ درست در ≥۲ قالب + عبور از چرخهٔ ۶مرحله‌ای استثنا فاز `completed` فعال می‌شود.
> - **دست‌نخوردگی منابع کتاب:** هیچ تغییری در `src/data/vision-one/grammar.ts` و `questions-grammar-comprehensive.ts` اعمال نشد.

---

### قدم ۳: بستهٔ محتوای اختصاصی مبحث `r1` و رجیستری (`vision-one:r1`)

**هدف:** تدوین کامل، دقیق و منبع‌محور داده‌های مبحث `r1` بر اساس خطوط ۸–۴۵ فایل `src/data/vision-one/grammar.ts` و نقشهٔ راه `grade-10-vision-one__r1_to_l4-g3.md`، شامل ۶ کد خطای اختصاصی، چرخهٔ ۶مرحله‌ای قید تکرار (`to be` در برابر فعل اصلی + `hardly/never`)، تمرین‌های ۳سطحی در ۳ قالب و ثبت در رجیستری.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-r1-rules.ts` *(سقف ≤ ۱۸۵ خط · محقق‌شده: `105` خط + ماژول مجزای مورد ویژه `v1-r1-special-case.ts` با `110` خط و صدور مجدد از `v1-r1-rules.ts`)*
  - تعریف کامل **۶ کد خطای اختصاصی `r1`** با راهنمای ۳مرحله‌ای و نشانهٔ تشخیص:
    1. `r1-tense-confusion` (استمراری برای عادت یا حال ساده برای اکنون)
    2. `r1-missing-third-person-s` (حذف `-s/-es` در سوم شخص مفرد مثبت)
    3. `r1-double-inflection-with-does` (نگه‌داشتن `-s` بعد از `does / doesn't`)
    4. `r1-missing-be-in-continuous` (حذف `am/is/are` قبل از `V-ing`)
    5. `r1-wrong-be-agreement` (عدم تطابق `am/is/are` با فاعل مانند `They is eating`)
    6. `r1-freq-adverb-order` (جایگاه غلط قید تکرار کنار `to be` یا فعل اصلی، و منفی مضاعف با `hardly/never`)
  - تعریف **پیام ایمن پاسخ مبهم** (`ambiguousFallbackFa`: بازبینی ۳ بخش «قید زمان، فاعل و فعل کمکی»).
  - تعریف **کارت بازآموزی فشرده** (`remediation`: مقایسهٔ `حال ساده: عادت + do/does + V1` ↔ `حال استمراری: اکنون + am/is/are + V-ing`).
  - تعریف **چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع (خط ۲۳)** در `v1-r1-special-case.ts`:
    - گام ۱ (قاعدهٔ عمومی): قیدهای `always, usually, often, sometimes, hardly, never` قبل از فعل اصلی.
    - گام ۲ (شرط ویژه): بعد از افعال کمکی / `to be` + معنای منفی `hardly/never` (بدون `don't/doesn't`).
    - گام ۳ (مثال مقایسه‌ای): `He usually walks to school.` ↔ `He is usually tired after school.` *(با برچسب `supplementary`)* و اشاره به `Does she usually eat pizza for lunch?` *(با برچسب `textbook`)*.
    - گام ۴ (تمرین تشخیص مرتب‌سازی): `is / always / on time / Sara / .` ← `Sara is always on time.` (تشخیص `r1-freq-adverb-order` برای `Sara always is on time.`).
    - گام ۵ (راهنمای متمرکز خطا): ارجاع دقیق به `is` از خانوادهٔ `to be`.
    - گام ۶ (تثبیت در بافت تازه — ۲ زیرتمرین):
      - مرتب‌سازی `absent / never / are / they / .` ← `They are never absent.`
      - تکمیل `Does she ___ pizza for lunch?` (`usually eat` در برابر `eats usually` / `usually eats`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-r1-items.ts` *(سقف ≤ ۱۹۰ خط · محقق‌شده: `188` خط + ماژول تمرین‌های انتقالی و تقویتی `v1-r1-extra-items.ts` با `101` خط)*
  - **بررسی تشخیصی آغازین (۲ پرسش):**
    - `r1-diag-1`: تطبیق قیدهای `each day / on Fridays` در برابر `right now / at the moment`.
    - `r1-diag-2`: انتخاب شکل صحیح در `Does she usually ___ pizza?` و جایگاه `usually` نسبت به `is`.
  - **تمرین‌های اصلی مرحله‌بندی‌شده (۶ تمرین در ۳ سطح و ۳ قالب):**
    - *ساده ۱ (MCQ — منبع جزوه):* `He ___ football in the park each day.` (`plays` / `is playing` / `play` / `playing`) با `optionErrorMap` به کدهای `r1-tense-confusion`, `r1-missing-third-person-s`, `r1-missing-be-in-continuous` + پرسش استدلال («کدام عبارت جمله زمان فعل را مشخص کرد؟»).
    - *ساده ۲ (MCQ — منبع جزوه):* `They ___ dinner right now.` (`are eating` / `eat` / `eating` / `is eating`) با نگاشت دقیق به `r1-tense-confusion`, `r1-missing-be-in-continuous`, `r1-wrong-be-agreement`.
    - *متوسط ۱ (Fill-blank — تکمیلی):* `She ___ (not / drink) coffee on Fridays.` ← پذیرش `doesn't drink` و `does not drink`؛ تشخیص `doesn't drinks` (`r1-double-inflection-with-does`), `don't drink` (`r1-missing-third-person-s`), `isn't drinking` (`r1-tense-confusion`).
    - *متوسط ۲ (Fill-blank — تکمیلی):* `Look! The bus ___ (come) at the moment.` ← پذیرش `is coming` و `'s coming`؛ تشخیص `comes` (`r1-tense-confusion`), `coming` (`r1-missing-be-in-continuous`), `are coming` (`r1-wrong-be-agreement`).
    - *متوسط ۳ (Fill-blank — تکمیلی با پذیرش هم‌زمان `at present / at the present`):* `Please be quiet! We ___ (work + در حال حاضر).` ← پذیرش `are working at present`, `are working at the present`, `'re working at present`, `'re working at the present`.
    - *دشوار ۱ (Word-order — منبع جزوه):* چیدن واژه‌های `Does / she / usually / eat / pizza / for lunch / ?` ← `Does she usually eat pizza for lunch?`.
  - **تمرین‌های انتقالی و تقویتی (`transferItems` و `reinforcementItems` در `v1-r1-extra-items.ts`):** ۳ تمرین انتقالی بافت تازه و ۲ تمرین تقویتی (`My brother ___ (study) English every evening.` و `Be quiet! The baby ___ (sleep) right now.`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-r1.ts` *(سقف ≤ ۱۱۰ خط · محقق‌شده: `99` خط)*
  - تجمیع متادیتا (`bookId: "vision-one"`, `lessonId: "r1"`, `lessonNumber: 0`), پیش‌نیازها (`g9-2-1`, `g9-3-1`, `g9-4-2`), فهرست متمایز مثال‌های منبع در برابر تکمیلی، تمرین بازیابی دو جمله‌ای (`on Fridays` و `at the moment`) و `completionRule: { minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true }`.
- [x] **ایجاد:** `src/lib/grammar-practice/registry.ts` *(سقف ≤ ۶۰ خط · محقق‌شده: `33` خط)*
  - `getGrammarPracticeTopic(bookId, lessonId)` با کلید `${bookId}:${lessonId}` و ثبت `vision-one:r1`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/v1-r1.test.ts` *(سقف ≤ ۱۸۵ خط · محقق‌شده: `161` خط)*
  - آزمون کامل پوشش هر ۶ کد خطای `r1` روی تمرین‌های واقعی، اعتبارسنجی `acceptedAnswers` (مخفف/کامل و `at present` / `at the present`)، تفکیک برچسب `textbook` vs `supplementary`، نبود نشت تست‌های `lesson: 0` و کنترل سقف `≤ ۱۹۰` خط همهٔ فایل‌های `src/lib/grammar-practice/`.

**معیار پذیرش قدم ۳:**
- [x] اجرای موفق `npx --yes tsx --test src/lib/grammar-practice/__tests__/v1-r1.test.ts`.
- [x] تمام ۳ مثال منبع جزوه با برچسب `textbook` و مثال‌های تکمیلی با برچسب `supplementary` موجود و تست‌شده باشند.

**نتیجهٔ ممیزی قدم ۳:**
> - **تاریخ و وضعیت:** ۱۴۰۵/۰۹/۱۵ (`2026-12-06`) — **قبول کامل (`PASS`)**
> - **حجم فایل‌ها و تفکیک لایه‌ها (تمام ۱۸ فایل زیر `src/lib/grammar-practice/` زیر سقف `≤ ۱۹۰` خط خام و بدون وابستگی به React/DOM/localStorage):**
>   - `src/lib/grammar-practice/topics/v1-r1-special-case.ts`: `110` خط (ماژول ۶مرحله‌ای قید تکرار کنار فعل اصلی و `to be` + `hardly/never`)
>   - `src/lib/grammar-practice/topics/v1-r1-rules.ts`: `105` خط (تاکسونومی ۶ خطای `r1`، پیام ایمن ابهام و بستهٔ بازآموزی)
>   - `src/lib/grammar-practice/topics/v1-r1-items.ts`: `188` خط (۲ پرسش تشخیصی + ۶ تمرین اصلی در ۳ سطح و ۳ قالب)
>   - `src/lib/grammar-practice/topics/v1-r1-extra-items.ts`: `101` خط (۳ تمرین انتقالی + ۲ تمرین تقویتی بازآموزی)
>   - `src/lib/grammar-practice/topics/v1-r1.ts`: `99` خط (تجمیع نهایی مبحث `vision-one:r1`، مثال‌های منبع/تکمیلی و تمرین بازیابی)
>   - `src/lib/grammar-practice/registry.ts`: `33` خط (رجیستری `Map`-محور چندمبحثی با کلید `${bookId}:${lessonId}`)
>   - `src/lib/grammar-practice/__tests__/v1-r1.test.ts`: `161` خط (تست واحد کامل ۶ کد خطا، هم‌ارزی پاسخ‌ها، تفکیک منبع، اجرای سراسری نشست و ممیزی کل دایرکتوری)
> - **نتایج تست و کیفیت:**
>   - `npx --yes tsx --test src/lib/grammar-practice/__tests__/evaluator.test.ts src/lib/grammar-practice/__tests__/session-engine.test.ts src/lib/grammar-practice/__tests__/v1-r1.test.ts src/lib/grammar-studio-upgrade.test.ts`: `19/19` تست موفق.
>   - `compile_applet` (بیلد پروژه) و `lint_applet` (`eslint .`): هر دو با `0` خطا و `0` هشدار.
> - **نکات زبان‌شناختی و منبع‌محور تثبیت‌شده در ممیزی:**
>   - هر ۳ مثال دقیق خطوط ۳۹–۴۱ جزوه (`src/data/vision-one/grammar.ts`) عیناً با برچسب `origin: "textbook"` ثبت و از ۳ مثال تکمیلی (`origin: "supplementary"`) جدا شدند.
>   - هر ۶ کد خطای `r1` روی تمرین‌های واقعی، هم‌ارزی مخفف/کامل و پذیرش هم‌زمان `at present` و `at the present` به‌طور خودکار تست و تأیید شدند.
>   - تمام ارجاعات `transferItemId` و `reinforcementItemIds` در مبحث معتبرند و هیچ تغییری در `src/data/vision-one/grammar.ts` و `questions-grammar-comprehensive.ts` اعمال نشد.

---

### قدم ۴: گسترش ایمن استور پیشرفت تمرین در `vision_grammar_studio_v2`

**هدف:** ثبت کم‌حجم و کتاب‌محور وضعیت تمرین هر مبحث در `localStorage` بدون ساخت بک‌اند، بدون ذخیرهٔ دادهٔ شخصی و با تفکیک کامل وضعیت **«تمرین این مبحث با موفقیت گذرانده شد»** از وضعیت **«مطالعه شد»** (`completedByBook`).

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش:** `src/components/book/grammar/grammar-state-model.ts` *(سقف ≤ ۱۹۰ خط · محقق‌شده: `187` خط با استخراج نرمال‌ساز تمرین به `grammar-practice-progress.ts`)*
  - تعریف تایپ سبک `GrammarTopicPracticeRecord`:
    ```ts
    export interface GrammarTopicPracticeRecord {
      passed: boolean;
      passedAt?: number;
      correctCount: number;
      formatsPassed: string[];
      specialCasePassed: boolean;
      lastErrorCodes: string[];
    }
    ```
  - افزودن فیلد اختیاری و سازگار با گذشته به `GrammarStudioState`:
    `practiceProgressByBook: Record<string, Record<string, GrammarTopicPracticeRecord>>`
  - اطمینان از اینکه `normalizeGrammarStudioState` برای کاربران قدیمی (که این کلید را در `localStorage` ندارند) به‌صورت امن `{}` برمی‌گرداند.
- [x] **ایجاد:** `src/components/book/grammar/grammar-practice-progress.ts` *(محقق‌شده: `122` خط)*
  - توابع خالص `normalizePracticeRecord`, `normalizePracticeProgressByBook`, `getPracticeRecordForLesson`, `upsertPracticeRecord`, `removePracticeRecord`.
- [x] **ویرایش:** `src/components/book/grammar/grammar-studio-store.ts` *(سقف ≤ ۱۶۰ خط · محقق‌شده: `151` خط)*
  - افزودن اکشن‌های `saveGrammarPracticeProgress(bookId, lessonId, record)` و `resetGrammarPracticeProgress(bookId, lessonId)`.
- [x] **ویرایش:** `src/lib/grammar-studio-upgrade.test.ts` *(سقف ≤ ۱۵۰ خط · محقق‌شده: `146` خط)*
  - افزودن تست سازگاری با گذشتهٔ `normalizeGrammarStudioState` و حفظ استقلال `completedByBook` از `practiceProgressByBook`، و افزودن فایل‌های جدید ماژول گرامر به چک خودکار سقف ۲۰۰ خط.

**معیار پذیرش قدم ۴:**
- [x] اجرای موفق `npx --yes tsx --test src/lib/grammar-studio-upgrade.test.ts`.
- [x] دادهٔ کاربران قدیمی در `vision_grammar_studio_v2` بدون هیچ خطا یا پاک‌شدن مهاجرت/خوانده شود.

**نتیجهٔ ممیزی قدم ۴:**
> - **تاریخ و وضعیت:** ۱۴۰۵/۰۹/۱۵ (`2026-12-06`) — **قبول کامل (`PASS`)**
> - **حجم فایل‌ها و تفکیک لایه‌ها (همگی زیر سقف `≤ ۱۹۰` خط خام):**
>   - `src/components/book/grammar/grammar-practice-progress.ts`: `122` خط (تایپ و نرمال‌ساز خالص پیشرفت تمرین بدون وابستگی به UI)
>   - `src/components/book/grammar/grammar-state-model.ts`: `187` خط (گسترش سازگار با گذشتهٔ `GrammarStudioState` و `normalizeGrammarStudioState`)
>   - `src/components/book/grammar/grammar-studio-store.ts`: `151` خط (افزودن `saveGrammarPracticeProgress` و `resetGrammarPracticeProgress` بدون تماس با `completedByBook`)
>   - `src/lib/grammar-studio-upgrade.test.ts`: `146` خط (تست سازگاری با گذشته، استقلال مطالعه از تمرین و ممیزی خطوط)
> - **نتایج تست و کیفیت:**
>   - `npx --yes tsx --test src/lib/grammar-practice/__tests__/evaluator.test.ts src/lib/grammar-practice/__tests__/session-engine.test.ts src/lib/grammar-practice/__tests__/v1-r1.test.ts src/lib/grammar-studio-upgrade.test.ts`: `20/20` تست موفق.
>   - `compile_applet` (بیلد پروژه) و `lint_applet` (`eslint .`): هر دو با `0` خطا و `0` هشدار.
> - **نکات معماری و پایداری تثبیت‌شده در ممیزی:**
>   - ورودی‌های قدیمی `vision_grammar_studio_v2` بدون کلید `practiceProgressByBook` بدون خطا و با مقدار پیش‌فرض `{}` نرمال‌سازی می‌شوند و هیچ دادهٔ قدیمی (`completedByBook`, `lastLessonByBook`, `masteredVerbs`, `weakVerbs`) پاک یا دستکاری نمی‌شود.
>   - وضعیت «تمرین گذرانده شد» (`practiceProgressByBook`) و «مطالعه شد» (`completedByBook`) به‌طور کامل از یکدیگر مستقل‌اند و تغییر یکی هیچ اثری روی دیگری ندارد.

---

### قدم ۵: کامپوننت‌های اتمیک UI و اتصال به استودیو گرامر

**هدف:** ساخت رابط کاربری روان، دسترس‌پذیر، سازگار با RTL/LTR و تم روشن/تاریک برای تجربهٔ کامل تمرین مبحث `r1`، و اتصال کم‌تداخل به `GrammarMiniCheck` و `GrammarTopicCard`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط برای هر فایل):**
- [x] **ایجاد:** `src/components/book/grammar/practice/diagnostic-check-card.tsx` *(سقف ≤ ۱۴۰ خط · محقق‌شده: `134` خط)*
  - نمایش ۲ پرسش تشخیصی آغازین + یادآوری مختصر پیش‌نیازها (`g9-2-1`, `g9-3-1`, `g9-4-2`) + دکمهٔ «شروع تمرین‌ها» (قابل‌عبور برای دانش‌آموزان آماده).
- [x] **ایجاد:** `src/components/book/grammar/practice/practice-item-views.tsx` *(سقف ≤ ۱۸۵ خط · محقق‌شده: `139` خط + کامپوننت اتمیک `word-order-builder.tsx` با `102` خط برای رعایت سقف حجم)*
  - رندر ۳ قالب قابل‌سنجش با `dir="ltr"` دقیق برای متن انگلیسی و `SpeakButton` پس از پاسخ درست:
    - **چندگزینه‌ای (`mcq`):** دکمه‌های لمسی با ارتفاع `min-h-11` و نشانگرهای آیکون+متن+رنگ.
    - **جای‌خالی متنی (`fill-blank`):** فیلد تایپ انگلیسی `dir="ltr"` با پشتیبانی از کلید `Enter` و نمایش نشانهٔ منبع (`مثال جزوه` / `تمرین تکمیلی`).
    - **مرتب‌سازی واژه‌ها (`word-order`):** چیدن واژه‌ها با کلیک/لمس در `word-order-builder.tsx` (افزودن/حذف تکی، دکمهٔ «پاک کردن» و قابلیت کیبورد بدون وابستگی به Drag-only).
- [x] **ایجاد:** `src/components/book/grammar/practice/feedback-and-reasoning.tsx` *(سقف ≤ ۱۵۵ خط · محقق‌شده: `135` خط + کامپوننت اتمیک `reasoning-check-box.tsx` با `95` خط برای رعایت سقف حجم)*
  - نمایش بازخورد فارسی محترمانه و تشویق‌کننده با آیکون+متن+رنگ (نه صرفاً رنگ):
    - پاسخ درست ← تأیید + دلیل یک‌خطی قاعده.
    - خطای دستوری ← پلهٔ راهنمای ۱، ۲ یا نهایی (با دکمهٔ «تلاش مجدد» در پله ۱ و ۲، و «تمرین تازه برای تثبیت» در پله ۳).
    - خطای املایی ← نشان متمایز «نکتهٔ املایی (نه خطای گرامری)».
    - پاسخ مبهم ← راهنمای ایمن ۳بخشی «قید زمان، فاعل و فعل کمکی».
  - نوار جمع‌وجور و اختیاری **«بررسی استدلال و اطمینان»** در `reasoning-check-box.tsx` با برچسب شفاف «ثبت برای خودارزیابی؛ تأثیری روی نمره ندارد».
- [x] **ایجاد:** `src/components/book/grammar/practice/special-case-cycle.tsx` *(سقف ≤ ۱۷۵ خط · محقق‌شده: `166` خط)*
  - اجرای بصری چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع (خط ۲۳): نمایش گام‌های ۱–۳ (قاعدهٔ عمومی، شرط `to be` / `hardly-never`، مثال مقایسه‌ای منبع در برابر تکمیلی)، سپس تمرین تشخیص مرتب‌سازی (`Sara is always on time.`)، راهنمای متمرکز در صورت خطا، و ۲ تمرین تثبیت بافت تازه (`They are never absent.` و `usually eat`).
- [x] **ایجاد:** `src/components/book/grammar/practice/remediation-card.tsx` *(سقف ≤ ۱۲۰ خط · محقق‌شده: `77` خط)*
  - کارت بازآموزی فشرده پس از ۲ خطای پیاپی در یک کد خطا: جدول مقایسهٔ ۲ستونه («حال ساده: عادت + `do/does + V1`» ↔ «حال استمراری: اکنون + `am/is/are + V-ing`») + اجرای ۲ تمرین تقویتی قبل از بازگشت به جریان اصلی.
- [x] **ایجاد:** `src/components/book/grammar/practice/completion-retrieval.tsx` *(سقف ≤ ۱۶۵ خط · محقق‌شده: `152` خط)*
  - نمای پایان تمرین با پیام دقیق **`تمرین این مبحث با موفقیت گذرانده شد`** + یادآوری روشنِ «این مرحله به معنای تسلط دائمی نیست؛ مرور بعدی به تثبیت کمک می‌کند».
  - بخش **تمرین بازیابی بعدی**: دو فیلد اختیاری نوشتن جملهٔ تازه دربارهٔ یک فرد (۱. عادت با `on Fridays` و ۲. کار همین لحظه با `at the moment`) متصل به `retrieval-checker.ts` + دکمهٔ «تکرار تمرین از ابتدا».
- [x] **ایجاد:** `src/components/book/grammar/practice/grammar-practice-panel.tsx` *(سقف ≤ ۱۸۵ خط · محقق‌شده: `183` خط)*
  - ارکستراتور سبک که وضعیت نشست (`session-engine.ts`) را مدیریت می‌کند، نوار پیشرفت مرحله‌ای (تشخیصی ← تمرین‌های درجه‌بندی‌شده ← چرخهٔ مورد ویژه ← پایان و بازیابی) را نشان می‌دهد و پیشرفت را در `grammar-studio-store.ts` ذخیره می‌کند.
- [x] **ویرایش کمینه:** `src/components/book/grammar/grammar-mini-check.tsx` *(سقف ≤ ۱۷۵ خط · محقق‌شده: `162` خط)*
  - بررسی `getGrammarPracticeTopic(bookId, lesson.id)`: اگر مبحث ثبت شده بود (مثل `vision-one:r1`)، رندر `<GrammarPracticePanel topic={topic} />` به‌جای بلوک ۳سؤالی قدیمی (و حفظ کامل نوار دکمه‌های پایین: «مطالعه شد»، «آزمون گرامر»، «افعال بی‌قاعده» و «تمرین در متن‌ها»).
- [x] **ویرایش کمینه:** `src/components/book/grammar/grammar-topic-card.tsx` *(سقف ≤ ۱۲۵ خط · محقق‌شده: `112` خط)*
  - نمایش نشانک کوچک و متمایز «تمرین گذرانده شد» (در صورت `practiceRecord?.passed`) در هدر آکاردئون، کاملاً جدا از نشانک «مطالعه شد».

**معیار پذیرش قدم ۵:**
- [x] کامپایل بدون خطای TypeScript و Lint.
- [x] عدم شکست یا تغییر رفتار در سایر مباحثی که هنوز به رجیستری اضافه نشده‌اند.
- [x] تمام فایل‌های ایجادشده و ویرایش‌شده `≤ ۱۹۰` خط خام.

**نتیجهٔ ممیزی قدم ۵:**
> - **تاریخ و وضعیت:** ۱۴۰۵/۰۹/۱۵ (`2026-12-06`) — **قبول کامل (`PASS`)**
> - **حجم فایل‌ها و تفکیک لایه‌ها (تمام ۱۱ فایل UI/اتصال زیر سقف `≤ ۱۸۵` خط خام):**
>   - `src/components/book/grammar/practice/diagnostic-check-card.tsx`: `134` خط
>   - `src/components/book/grammar/practice/word-order-builder.tsx`: `102` خط (استخراج اتمیک مرتب‌سازی واژه‌ها)
>   - `src/components/book/grammar/practice/practice-item-views.tsx`: `139` خط
>   - `src/components/book/grammar/practice/reasoning-check-box.tsx`: `95` خط (استخراج اتمیک خودارزیابی استدلال/اطمینان)
>   - `src/components/book/grammar/practice/feedback-and-reasoning.tsx`: `135` خط
>   - `src/components/book/grammar/practice/special-case-cycle.tsx`: `166` خط
>   - `src/components/book/grammar/practice/remediation-card.tsx`: `77` خط
>   - `src/components/book/grammar/practice/completion-retrieval.tsx`: `152` خط
>   - `src/components/book/grammar/practice/grammar-practice-panel.tsx`: `183` خط
>   - `src/components/book/grammar/grammar-mini-check.tsx`: `162` خط
>   - `src/components/book/grammar/grammar-topic-card.tsx`: `112` خط
> - **نتایج تست، بیلد، لینت و بررسی زنده در مرورگر:**
>   - `npx --yes tsx --test src/lib/grammar-practice/__tests__/*.test.ts src/lib/grammar-studio-upgrade.test.ts`: `20/20` تست موفق (شامل کنترل خودکار سقف خطوط تمام کامپوننت‌های جدید).
>   - `compile_applet` (بیلد پروژه) و `lint_applet` (`eslint .`): هر دو با `0` خطا و `0` هشدار.
>   - بررسی زنده در Chromium (`1440×900` و موبایل `390×844`): باز شدن `vision-one:r1` روی پنل جدید بدون نشت تست‌های `lesson: 0`، نمایش راهنمای پله ۱ روی پاسخ غلط (`play`)، تأیید پاسخ درست (`plays`) همراه با `SpeakButton` و کادر اختیاری استدلال/اطمینان، حفظ رفتار قبلی روی مبحث ثبت‌نشدهٔ `r2`، نبود سرریز افقی در موبایل (`0px`) و `0` خطا/هشدار در کنسول مرورگر.

---

### قدم ۶: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت

**هدف:** اطمینان عملی از عملکرد بی‌نقص مبحث `r1` در مرورگر واقعی روی دسکتاپ و موبایل، تم روشن و تاریک، بدون خطای کنسول یا شکستگی چیدمان، و به‌روزرسانی چک‌لیست پوشش.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل:**
  - [x] اجرای تمام تست‌های `src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`.
  - [x] بررسی سقف `≤ ۱۹۰` خط برای تمام فایل‌های جدید/ویرایش‌شده.
  - [x] اجرای هم‌زمان بیلد (`compile_applet`) و لینت (`lint_applet`).
- [x] **ممیزی زنده در مرورگر (دسکتاپ `1280×800` و موبایل `390×844`):**
  - [x] انتخاب کتاب `vision-one` ← ورود به تب «گرامر» ← باز کردن مبحث `r1`.
  - [x] تأیید اینکه هیچ‌کدام از ۱۰۰ تست جامع کنکوری `lesson: 0` در `r1` نشت نکرده‌اند.
  - [x] عبور کامل از جریان: بررسی تشخیصی ← پاسخ غلط و مشاهدهٔ راهنمای پله ۱ و ۲ ← خطای املایی vs خطای گرامری ← ۲ خطای پیاپی و ظاهر شدن کارت بازآموزی ← تکمیل تمرین‌ها در ≥۲ قالب (MCQ، جای‌خالی، مرتب‌سازی) ← عبور از چرخهٔ ۶مرحله‌ای قید تکرار ← ثبت وضعیت `تمرین این مبحث با موفقیت گذرانده شد` ← تست تمرین بازیابی دو جمله‌ای ← ریلود صفحه و تأیید ماندگاری وضعیت در `localStorage` مستقل از دکمهٔ «مطالعه شد».
  - [x] بررسی چیدمان RTL فارسی و LTR انگلیسی، خوانایی در تم تیره و روشن، نبود سرریز افقی در عرض `390px` و نبود خطای `console` / `pageerror`.
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `r1` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی در زیر همین بخش.

**نتیجهٔ ممیزی قدم ۶:**
> - **تاریخ و وضعیت:** `2026-12-06` — **تأیید نهایی شد (کل مبحث `vision-one:r1` تکمیل و بسته شد)**
> - **تست‌های خودکار:** اجرای `npx --yes tsx --test src/lib/grammar-practice/__tests__/evaluator.test.ts src/lib/grammar-practice/__tests__/session-engine.test.ts src/lib/grammar-practice/__tests__/v1-r1.test.ts src/lib/grammar-studio-upgrade.test.ts` با نتیجهٔ **`20/20` تست موفق** (`0` شکست).
> - **ممیزی سقف خطوط (تمام ۳۳ فایل ساخته‌شده/ویرایش‌شده در قدم‌های ۱ تا ۵):** بیشینهٔ حجم فایل در کل مجموعه **`188` خط خام** (پایین‌تر از سقف سخت `≤ 190` خط)؛ هیچ فایلی از مرز تعیین‌شده عبور نکرد و فایل‌های منبع `src/data/vision-one/grammar.ts` و `src/data/vision-one/questions-grammar-comprehensive.ts` کاملاً دست‌نخورده باقی ماندند.
> - **ممیزی زندهٔ سرتاسری در Chromium (`1280×800` تم روشن و تم تیره + موبایل `390×844`):**
>   - نبود نشت ۱۰۰ تست جامع `lesson: 0` در `#grammar-r1` تأیید شد.
>   - عبور کامل از بررسی تشخیصی ۲سؤالی، نردبان راهنمای پله ۱ و ۲ روی پاسخ غلط (`play` / `is playing`)، تفکیک نکتهٔ املایی (`doesn't drnk` ← `نکتهٔ املایی (نه خطای گرامری)`) از خطای گرامری (`doesn't drinks`)، فعال شدن کارت بازآموزی پس از ۲ خطای پیاپی و تزریق ۲ تمرین تقویتی (`studies` و `is sleeping`)، پذیرش `are working at the present`، حل تمرین مرتب‌سازی (`Does she usually eat pizza for lunch?`)، عبور کامل از چرخهٔ ۶مرحله‌ای قید تکرار (از جمله گام ۵ راهنمای متمرکز روی `Sara always is on time.` و بازگشت موفق + ۲ تمرین تثبیت `They are never absent.` و `usually eat`)، نمایش دقیق بنر `تمرین این مبحث با موفقیت گذرانده شد` با یادآوری نبود تسلط دائمی، و بررسی ساختاری آفلاین تمرین بازیابی دو جمله‌ای (`I play football on Fridays.` و `I am studying English at the present.`) با موفقیت تأیید شد.
>   - پس از ریلود کامل صفحه، ماندگاری در `vision_grammar_studio_v2` (`practiceProgressByBook["vision-one"].r1.passed === true`، `specialCasePassed === true`، ۳ قالب گذرانده‌شده) و نمایش برچسب `تمرین گذرانده شد` در هدر `#grammar-r1` کاملاً مستقل از `completedByBook` («مطالعه شد») تأیید شد.
>   - بررسی بصری اسکرین‌شات‌های تم روشن، تم تیره و موبایل `390×844`: خوانایی کامل فارسی RTL و انگلیسی LTR، سرریز افقی `0px` در موبایل، و `0` خطا و `0` هشدار در کنسول مرورگر (`playwright-cli console`).
> - **به‌روزرسانی سند جامع و دروازهٔ نهایی:** ردیف `r1` در `grammar-teaching-system-master-plan.md` تیک خورد (`تمرین و بازخورد اضافه شد`) و بیلد (`compile_applet`) و لینت (`lint_applet`) به‌صورت هم‌زمان بدون خطا و هشدار تأیید شدند.
