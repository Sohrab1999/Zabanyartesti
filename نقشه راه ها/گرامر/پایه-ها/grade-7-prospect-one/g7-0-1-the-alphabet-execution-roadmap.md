# نقشهٔ راه اجرایی مبحث `[g7-0-1]` — الفبای انگلیسی (`The Alphabet`)

> **پایه / کتاب / درس:** پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۰ (`مرور شروع`، صفحات ۵ تا ۸ جزوه — **نخستین مبحث پایه هفتم `۱ / ۲۱`**)  
> **شناسهٔ مبحث:** `g7-0-1` (کلید سراسری رجیستری: `grade-7:g7-0-1` — **سی‌امین مبحث ثبت‌شده در کل سیستم**)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۲ (`2026-12-12`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۱، ردیف `g7-0-1`، خط ۶۹ و بخش ۳.۲ شفاف‌سازی محتوای تکمیلی)*  
> - [`../grade-7__g7-0-1_to_g7-8-1.md`](../grade-7__g7-0-1_to_g7-8-1.md) *(خطوط ۹ تا ۷۶)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** موتور تمرین، نمودار تصمیم‌گیری ۳شاخه‌ای بازآموزی، چرخهٔ ۶مرحله‌ای مورد ویژه، استور مستقل `vision_grammar_studio_v2` و UI یکپارچهٔ تکمیل‌شده در کل ۲۹ مبحث پایه‌های دهم تا دوازدهم (`vision-one` `۱۱/۱۱`، `grade-11` `۹/۹` و `grade-12` `۹/۹`)  
> **وضعیت اجرا:** تکمیل و ممیزی شد (`۴ / ۴` قدم ✅ — نخستین مبحث پایه هفتم `۱ / ۲۱` و سی‌امین مبحث کل سیستم)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
2. **دست‌نخوردگی کامل منابع کتاب:** فایل‌های `src/data/grade-7/grammar.ts` (خطوط ۱۰ تا ۴۴)، `src/data/grade-7/book-meta.ts` و `src/data/grade-7/quiz-seed.ts` به هیچ وجه تغییر داده نمی‌شوند.
3. **شفافیت کامل دربارهٔ وضعیت منبع درس ۰ (`۰` تست منبع در `quiz-seed.ts`):**
   - درسنامهٔ `g7-0-1` در `src/data/grade-7/grammar.ts` (صفحات ۵ تا ۸ جزوه) دارای ۳ بلوک آموزشی (۲۶ حرف بزرگ/کوچک، جهت نوشتار چپ‌به‌راست و بالا‌به‌پایین روی کاغذ چهارخطی، ۵ حرف صدادار `a, e, i, o, u`) و **۴ مثال رسمی بزرگ‌نویسی** است (`How are you?`، `Ali / Hassan`، `Iran / Khorasan / Asia`، `Persian / Mehr`).
   - در `src/data/grade-7/quiz-seed.ts` هیچ سؤالی برای درس ۰ وجود ندارد (۹۹ سؤال گرامری پایه هفتم از درس ۱ تا ۸ هستند). بنابراین تمام مثال‌های رسمی منبع با `origin: "textbook"` و تمرین‌ها و مثال‌های تکمیلی (`My name is Sara.`، `We live in Shiraz.`، `I speak English.`) به‌صورت شفاف با `origin: "supplementary"` برچسب‌گذاری می‌شوند.
4. **بهره‌برداری بدون تغییر از لایهٔ UI (`Zero UI Churn`) + ارتقای کمینه و سازگارِ `caseSensitive` در موتور ارزیابی:**
   - هیچ تغییری در کامپوننت‌های UI (`src/components/book/grammar/*`) اعمال نمی‌شود؛ سنجش بزرگ‌نویسی، جفت حروف بزرگ/کوچک و ۵ حرف صدادار روی همان ۳ قالب استاندارد و مطمئن موتور (`mcq`, `fill-blank`, `word-order`) اجرا می‌شود تا از خطای تایپ آزاد دانش‌آموزان تازه‌کار پایه هفتم جلوگیری گردد.
   - **ضرورت کلیدی `caseSensitive`:** موتور `normalizer.ts` و `evaluator.ts` در حال حاضر تمام ورودی‌ها را `toLowerCase()` می‌کند؛ بنابراین در تمرین‌های بزرگ‌نویسی (مثل انتخاب `Iran` در برابر `iran` یا اصلاح `my teacher is hassan from asia.`)، افزودن ویژگی اختیاری `caseSensitive?: boolean` روی `PracticeItem` (با مقدار پیش‌فرض `false` برای سازگاری ۱۰۰٪ با هر ۲۹ مبحث قبلی) الزامی است تا مقایسهٔ پاسخ درست و قواعد خطا با حساسیت دقیق به بزرگ/کوچک بودن حروف انجام شود.
   - **قانون خلوص LTR:** تمام فیلدهای `choiceEn`، `leftFormulaEn` و `rightFormulaEn` در `g7-0-1-rules.ts` باید فقط شامل عبارت‌ها و فرمول‌های خالص انگلیسی/ASCII (بدون کاراکتر فارسی درون کادر `dir="ltr"` و بدون بک‌تیک خام در متن‌های فارسی) باشند.
5. **پوشش کامل ۴ کد خطای اختصاصی سند بالادستی + تفکیک دقیق خطای بزرگ‌نویسی از خطای املایی:**
   - هر ۴ کد خطای سند بالادستی در `g7-0-1-rules.ts` با نردبان ۳پله‌ای پیاده‌سازی می‌شوند:
     1. `g7-0-1-missing-capital-start` (کوچک نوشتن حرف اول جمله مانند `how are you?` یا `my teacher...`)
     2. `g7-0-1-lowercase-proper-noun` (کوچک نوشتن نام شخص، کشور، شهر، قاره، زبان یا ماه مانند `iran`, `persian`, `mehr`, `ali`, `hassan`, `asia`, `tehran`, `mashhad`)
     3. `g7-0-1-vowel-consonant-confusion` (جابه‌جا کردن حروف صدادار و صامت مانند حذف `u` یا افزودن `y` به فهرست ۵گانهٔ `a, e, i, o, u`)
     4. `g7-0-1-case-pair-confusion` (اشتباه گرفتن جفت حروف مشابه مثل `b/d`، `p/q` یا `I/l`)
   - در تمرین‌های `caseSensitive: true`، نوشتن `iran` به‌جای `Iran` یا `how are you?` به‌جای `How are you?` باید دقیقاً به کد خطای بزرگ‌نویسی (`g7-0-1-lowercase-proper-noun` یا `g7-0-1-missing-capital-start`) برود و **هرگز** به اشتباه `correct` یا صرفاً `spelling-mistake` برچسب نخورد.
6. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام) و معماری مقیاس‌پذیر برای ۲۱ مبحث پایه هفتم:**
   - هیچ فایل جدید یا ویرایش‌شده‌ای نباید از `۱۹۰` خط خام عبور کند.
   - برای رعایت سقف‌های قفل‌شدهٔ تست‌های پیشین روی فایل‌های مشترک (`retrieval-target-types.ts ≤ ۳۵` خط، `retrieval-dispatch.ts ≤ ۴۵` خط، `evaluator.ts ≤ ۱۷۵` خط):
     - هدف‌های بازیابی پایه هفتم در فایل ماژولار `retrieval-target-types-grade-7.ts` تعریف و با یک خط ایمپورت/اتحاد به `retrieval-target-types.ts` متصل می‌شوند (سقف `≤ ۳۵` خط حفظ می‌شود).
     - یک دیسپچر اختصاصی `retrieval-grade-7.ts` با پیشوند `"g7-"` در `retrieval-dispatch.ts` ثبت می‌شود (`۴۴ ≤ ۴۵` خط) تا ۲۰ مبحث بعدی پایه هفتم دیگر نیازی به ویرایش `retrieval-dispatch.ts` نداشته باشند.
     - فهرست مباحث پایه هفتم در `topics/grade-7-topics.ts` تجمیع و یک‌بار به `registry.ts` اضافه می‌شود.
7. **استقلال کامل پیشرفت و ایزولاسیون مباحث ثبت‌نشده:**
   - پیشرفت `grade-7:g7-0-1` در `practiceProgressByBook["grade-7"]["g7-0-1"]` کاملاً مستقل از پایه‌های دهم تا دوازدهم (`vision-one`, `grade-11`, `grade-12`) و `completedByBook` ذخیره می‌شود.
   - مبحث ثبت‌نشدهٔ بعدی در پایه هفتم (`grade-7:g7-0-2` — حروف ترکیبی) و همچنین `grade-8:g8-0-1` و `collocations:colloc-g-1` بدون پنل تمرین باقی می‌مانند و رفتار پیشین خود را حفظ می‌کنند.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── types.ts                                         (قدم ۱ — ویرایش ۱خطی: افزودن caseSensitive?: boolean به PracticeItem؛ ≤ 120 خط)
    ├── normalizer.ts                                    (قدم ۱ — ویرایش کمینه: پشتیبانی پارامتر اختیاری caseSensitive = false در normalizePracticeInput و isLikelySpellingMistake؛ ≤ 140 خط)
    ├── evaluator.ts                                     (قدم ۱ — ویرایش کمینه: پاس‌دادن item.caseSensitive در مقایسهٔ MCQ / fill-blank / word-order و قواعد خطا؛ ≤ 175 خط)
    ├── retrieval-target-types-grade-7.ts                (قدم ۱ — ایجاد: اتحاد هدف‌های بازیابی پایه هفتم با ۲ حالت g7-0-1-*؛ ≤ 20 خط)
    ├── retrieval-target-types.ts                        (قدم ۱ — ویرایش ۲خطی: اتصال Grade7RetrievalTargetTense بدون عبور از سقف ≤ 35 خط)
    ├── alphabet-capitalization.ts                       (قدم ۱ — ایجاد: تحلیلگر خالص الفبای ۲۶حرفی، ۵ صدادار، ۴ دسته اسامی خاص منبع و تشخیص‌گرهای بزرگ‌نویسی؛ ≤ 145 خط)
    ├── retrieval-alphabet.ts                            (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی g7-0-1 [اصلاح sara was born in mehr in mashhad. + جملهٔ کوتاه با نام خاص]؛ ≤ 155 خط)
    ├── retrieval-grade-7.ts                             (قدم ۱ — ایجاد: دیسپچر پیشوندی بازیابی‌های پایه هفتم ["g7-0-1-"]؛ ≤ 30 خط)
    ├── retrieval-dispatch.ts                            (قدم ۱ — ویرایش ۲خطی: ثبت ["g7-", checkGrade7RetrievalSentence]؛ ≤ 45 خط)
    ├── registry.ts                                      (قدم ۲ — ویرایش ۲خطی: ثبت GRADE_7_TOPICS در رجیستری سراسری؛ ≤ 46 خط)
    ├── topics/
    │   ├── grade-7-topics.ts                            (قدم ۲ — ایجاد: تجمیع مباحث پایه هفتم — فعلاً [G7_0_1_TOPIC]؛ ۱ / ۲۱ پایه هفتم؛ ≤ 16 خط)
    │   ├── g7-0-1-special-case.ts                       (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه — بزرگ‌نویسی اسامی خاص حتی در میانهٔ جمله؛ ≤ 125 خط)
    │   ├── g7-0-1-rules.ts                              (قدم ۲ — ایجاد: ۴ کد خطای g7-0-1 با نردبان ۳پله‌ای، نمودار ۳شاخه‌ای و جدول ۴ دستهٔ اسامی خاص منبع؛ ≤ 145 خط)
    │   ├── g7-0-1-items.ts                              (قدم ۲ — ایجاد: ۸ تمرین اصلی مرحله‌بندی‌شده ساده/متوسط/دشوار در ۳ قالب با caseSensitive و استدلال/اطمینان؛ ≤ 175 خط)
    │   ├── g7-0-1-extra-items.ts                        (قدم ۲ — ایجاد: ۲ تمرین تقویتی فوری پس از بازآموزی + ۲ تمرین انتقالی پس از پلهٔ ۳؛ ≤ 105 خط)
    │   └── g7-0-1.ts                                    (قدم ۲ — ایجاد: متادیتا، تشخیصی ۲سؤالی منبع، ۴ مثال منبع + ۳ تکمیلی، مسیر ابهام و بازیابی ۲بخشی؛ ≤ 120 خط)
    └── __tests__/
        ├── alphabet-retrieval.test.ts                   (قدم ۱ — ایجاد: تست caseSensitive در evaluator/normalizer، تحلیلگر الفبا، بازیابی ۲بخشی g7-0-1 و سقف خطوط؛ ≤ 165 خط)
        ├── g7-0-1.test.ts                               (قدم ۲ — ایجاد: تست رجیستری ۳۰ مبحث، تطابق ۴ مثال منبع، هر ۴ کد خطا با حساسیت حروف، بازآموزی ۴دسته‌ای، چرخهٔ ۶مرحله‌ای، نشست کامل و سقف خطوط؛ ≤ 185 خط)
        └── grade-7-studio-guard.test.ts                 (قدم ۳ — ایجاد: گارد استقلال استور vision_grammar_studio_v2 برای grade-7:g7-0-1، ایزولاسیون g7-0-2 و grade-8:g8-0-1 و سقف خطوط کل فایل‌های پایه هفتم؛ ≤ 145 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | پشتیبانی `caseSensitive` در موتور ارزیابی + تحلیلگر الفبا و بررسی‌کنندهٔ بازیابی `g7-0-1` + دیسپچر `grade-7` | Domain / Pure Logic | `types.ts`, `normalizer.ts`, `evaluator.ts`, `alphabet-capitalization.ts`, `retrieval-alphabet.ts`, `retrieval-grade-7.ts`, `retrieval-target-types-grade-7.ts` + تست واحد | زیرساخت دهم تا دوازدهم | انجام شد ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `grade-7:g7-0-1` و ثبت `GRADE_7_TOPICS` در رجیستری | Content / Data | `g7-0-1-special-case.ts`, `rules`, `items`, `extra-items`, `g7-0-1.ts`, `grade-7-topics.ts`, ثبت در `registry.ts` + تست واحد | قدم ۱ | انجام شد ✅ |
| **قدم ۳** | ایجاد گارد استور و سقف خطوط پایه هفتم (`grade-7-studio-guard.test.ts`) بدون تغییر UI | Integration / Guard | `grade-7-studio-guard.test.ts` (استقلال `grade-7:g7-0-1`، ایزولاسیون `g7-0-2` و کنترل خطوط) + راستی‌آزمایی تمام تست‌های قبلی | قدم ۱ و ۲ | انجام شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره، موبایل و ایزولاسیون `g7-0-2`) و تیک سند جامع | QA / Verification | ممیزی زندهٔ کرومیوم روی `/?book=grade-7&view=grammar` (`g7-0-1` و `g7-0-2`)، `0px` سرریز، `tsc`/`eslint`، و تیک ردیف `g7-0-1` در سند جامع | قدم ۳ | انجام شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** پشتیبانی `caseSensitive` + تحلیلگر الفبا و بازیابی ۲بخشی `g7-0-1` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `grade-7:g7-0-1` و ثبت در رجیستری (`Content & Registry`)
- [x] **قدم ۳:** ایجاد گارد استور و سقف خطوط پایه هفتم (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: پشتیبانی `caseSensitive` + تحلیلگر الفبا و بازیابی ۲بخشی `g7-0-1` (`Domain Extensions`)

**هدف:** افزودن پشتیبانی سازگار با گذشته از ارزیابی حساس به بزرگی و کوچکی حروف (`caseSensitive?: boolean`) برای تمرین‌های بزرگ‌نویسی پایه هفتم، ایجاد ماژول تحلیلگر خالص الفبا و بزرگ‌نویسی (`alphabet-capitalization.ts`)، ساخت بررسی‌کنندهٔ آفلاین تمرین بازیابی ۲بخشی `g7-0-1` (`retrieval-alphabet.ts`) و ایجاد قلاب مقیاس‌پذیر پایه هفتم (`retrieval-target-types-grade-7.ts` و `retrieval-grade-7.ts`) بدون عبور از سقف قفل‌شدهٔ فایل‌های مشترک و بدون هیچ وابستگی به React/DOM.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/types.ts` *(سقف ≤ ۱۲۰ خط؛ پس از اجرا `118` خط)*
  - افزودن فیلد اختیاری `caseSensitive?: boolean;` به `PracticeItem` (پیش‌فرض غیرفعال برای حفظ رفتار ۱۰۰٪ یکسان در ۲۹ مبحث قبلی).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/normalizer.ts` *(سقف ≤ ۱۴۰ خط؛ پس از اجرا `135` خط)*
  - افزودن پارامتر اختیاری `caseSensitive = false` به `normalizePracticeInput(raw, format, caseSensitive)` (در حالت `true` حروف `toLowerCase()` نمی‌شوند اما آپاستروف، فاصله‌ها و نشانه‌گذاری انتهایی در `fill-blank`/`word-order` همچنان نرمال می‌شوند).
  - پاس‌دادن `caseSensitive = false` به `isLikelySpellingMistake` تا در حالت حساس به حروف، صرفاً تفاوت بزرگ/کوچک بودن حرف با `acceptedAnswers` به‌غلط لغزش املایی تلقی نشود (بلکه پیش از آن به کد خطای بزرگ‌نویسی برود).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/evaluator.ts` *(سقف قفل‌شده `≤ ۱۷۵` خط؛ پس از اجرا `153` خط)*
  - استفاده از `const cs = Boolean(item.caseSensitive);` در `evaluateMcqAnswer` و `evaluatePracticeAnswer` و پاس‌دادن `cs` به `normalizePracticeInput`، `findMatchingAccepted` و `matchesRule` (و بررسی دقیق `pattern` روی متن حفظ‌کنندهٔ حروف بزرگ/کوچک `cleanedRaw`).
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-target-types-grade-7.ts` *(سقف ≤ ۲۰ خط؛ پس از اجرا `9` خط)*
  - صادرات `Grade7RetrievalTargetTense` شامل دو حالت آغازین:
    `"g7-0-1-fix-proper-sentence" | "g7-0-1-capital-sentence"`.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-target-types.ts` *(سقف قفل‌شده `≤ ۳۵` خط؛ پس از اجرا `34` خط)*
  - ایمپورت و الحاق `| Grade7RetrievalTargetTense` در `RetrievalTargetTense` (حجم نهایی `≤ ۳۴` خط).
- [x] **ایجاد:** `src/lib/grammar-practice/alphabet-capitalization.ts` *(سقف ≤ ۱۴۵ خط؛ پس از اجرا `129` خط)*
  - ثابت‌های خالص منبع: `ENGLISH_VOWELS = ["a", "e", "i", "o", "u"]`، فهرست اسامی خاص ۴ دستهٔ منبع و پایه هفتم (`PROPER_NOUN_LEXICON`: اشخاص `Ali, Hassan, Sara, Reza, Mina, Ahmad, Erfan`؛ مکان‌ها `Iran, Khorasan, Asia, Tehran, Shiraz, Mashhad`؛ زبان‌ها `Persian, English`؛ ماه‌ها `Mehr, Aban, Azar`).
  - توابع تشخیص خطای خالص (حساس به حروف):
    - `detectMissingCapitalStart(text)` (`g7-0-1-missing-capital-start`) — تشخیص شروع جمله با حرف کوچک انگلیسی (`/^[a-z]/`).
    - `detectLowercaseProperNoun(text)` (`g7-0-1-lowercase-proper-noun`) — یافتن هر اسم خاص از ۴ دستهٔ منبع که با حرف کوچک نوشته شده باشد (مثل `iran`, `persian`, `mehr`, `mashhad`, `sara`, `hassan`, `asia`, `ali`).
    - `detectValidAlphabetRetrievalSentence(text, axis)` — بررسی ساختاری برای دو محور بازیابی `g7-0-1`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-alphabet.ts` *(سقف ≤ ۱۵۵ خط؛ پس از اجرا `137` خط)*
  - تابع خالص `checkAlphabetRetrievalSentence(sentence, lower, field, disclaimerFa)`:
    1. **`g7-0-1-fix-proper-sentence` (اصلاح دقیق جملهٔ بازیابی سند بالادستی `sara was born in mehr in mashhad.`):**
       - چک ۱: شروع جمله با حرف بزرگ (`Sara` نه `sara`).
       - چک ۲: بزرگ‌نویسی دقیق هر دو اسم خاص میانهٔ جمله — نام ماه (`Mehr`) و نام شهر (`Mashhad`).
       - چک ۳: حفظ حروف کوچک برای واژه‌های غیرخاص (`was`, `born`, `in`) و کامل بودن ساختار جمله (`Sara was born in Mehr in Mashhad.`).
    2. **`g7-0-1-capital-sentence` (نوشتن یک جملهٔ کوتاه انگلیسی با رعایت هم‌زمان حرف بزرگ ابتدا و حداقل یک اسم خاص از ۴ دستهٔ منبع):**
       - چک ۱: شروع جمله با حرف بزرگ انگلیسی (`A–Z`).
       - چک ۲: وجود حداقل یک اسم خاصِ درست‌بزرگ‌نویسی‌شده (نام شخص، کشور/شهر/قاره، زبان یا ماه) و نبود اسم خاصِ کوچک‌نوشته‌شده.
       - چک ۳: جملهٔ کوتاه و کامل انگلیسی (حداقل ۳ واژه، بدون خطای ALL CAPS بی‌دلیل).
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-grade-7.ts` *(سقف ≤ ۳۰ خط؛ پس از اجرا `24` خط)*
  - دیسپچر پیشوندی `checkGrade7RetrievalSentence` با جدول `[["g7-0-1-", checkAlphabetRetrievalSentence]]`.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-dispatch.ts` *(سقف قفل‌شده `≤ ۴۵` خط؛ پس از اجرا `44` خط)*
  - افزودن ایمپورت `checkGrade7RetrievalSentence` و ردیف `["g7-", checkGrade7RetrievalSentence]` (`۴۴ ≤ ۴۵` خط).
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/alphabet-retrieval.test.ts` *(سقف ≤ ۱۶۵ خط؛ پس از اجرا `163` خط)*
  - آزمون رفتار `caseSensitive: true` در `evaluator.ts` و `normalizer.ts` (رد `iran` در برابر `Iran` و ارجاع به `g7-0-1-lowercase-proper-noun`، رد `how are you?` در برابر `How are you?`، و حفظ رفتار `caseSensitive: false` برای مباحث قبلی).
  - آزمون هر ۲ محور بازیابی (`Sara was born in Mehr in Mashhad.`، `My name is Ali from Iran.` در برابر خطاهای `sara was born in mehr in mashhad.`، `Sara was born in mehr in Mashhad.` و `my name is ali.`) + کنترل سقف خطوط و نبود ایمپورت React/DOM.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین (`۳۰۴` تست) و تست جدید `alphabet-retrieval.test.ts` (`۴` تست — جمع `۳۰۸ / ۳۰۸`) ۱۰۰٪ سبز شوند.
- [x] فایل‌های مشترک زیر سقف‌های قفل‌شده بمانند (`retrieval-target-types.ts ≤ ۳۵`، `retrieval-dispatch.ts ≤ ۴۵`، `evaluator.ts ≤ ۱۷۵`) و `tsc --noEmit` + `eslint` با ۰ خطا عبور کنند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۱ (`2026-12-12`):**  
> - **تست‌های واحد:** `۳۰۸ / ۳۰۸` آزمون در تمام فایل‌های تست (`src/lib/grammar-studio-upgrade.test.ts` + تمام `src/lib/grammar-practice/__tests__/*.test.ts`) ۱۰۰٪ سبز (`fail: 0`)؛ شامل ۴ آزمون جامع جدید در `alphabet-retrieval.test.ts` (حساسیت حروف `caseSensitive` در MCQ و جای‌خالی، تفکیک خطای بزرگ‌نویسی از `spelling-mistake`، حفظ سازگاری پیش‌فرض با ۲۹ مبحث قبلی، تحلیلگر الفبا و هر دو محور بازیابی `g7-0-1`).  
> - **کنترل سقف خطوط خام (`split("\n").length`) و خلوص لایهٔ Domain (بدون React/DOM):**  
>   - `src/lib/grammar-practice/types.ts`: `۱۱۸` خط *(≤ ۱۲۰)*  
>   - `src/lib/grammar-practice/normalizer.ts`: `۱۳۵` خط *(≤ ۱۴۰)*  
>   - `src/lib/grammar-practice/evaluator.ts`: `۱۵۳` خط *(≤ ۱۷۵)*  
>   - `src/lib/grammar-practice/retrieval-target-types-grade-7.ts`: `۹` خط *(≤ ۲۰)*  
>   - `src/lib/grammar-practice/retrieval-target-types.ts`: `۳۴` خط *(≤ ۳۵)*  
>   - `src/lib/grammar-practice/alphabet-capitalization.ts`: `۱۲۹` خط *(≤ ۱۴۵)*  
>   - `src/lib/grammar-practice/retrieval-alphabet.ts`: `۱۳۷` خط *(≤ ۱۵۵)*  
>   - `src/lib/grammar-practice/retrieval-grade-7.ts`: `۲۴` خط *(≤ ۳۰)*  
>   - `src/lib/grammar-practice/retrieval-dispatch.ts`: `۴۴` خط *(≤ ۴۵)*  
>   - `src/lib/grammar-practice/__tests__/alphabet-retrieval.test.ts`: `۱۶۳` خط *(≤ ۱۶۵)*  
> - **تایپ‌چک و لینت:** `tsc --noEmit` با کد خروج `۰` و `eslint` روی تمام ۱۰ فایل قدم ۱ با `۰` خطا و `۰` هشدار عبور کرد؛ هیچ تغییری در `src/data/grade-7/*` و `src/components/book/grammar/*` اعمال نشد.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `grade-7:g7-0-1` و ثبت در رجیستری (`Content & Registry`)

**هدف:** تدوین کامل بستهٔ تمرینی مبحث `grade-7:g7-0-1` مطابق تمام بندهای سند بالادستی — شامل ۴ مثال رسمی منبع + ۳ مثال تکمیلی، تشخیصی ۲سؤالی، هر ۴ کد خطای اختصاصی با نردبان ۳پله‌ای، چرخهٔ ۶مرحله‌ای مورد ویژه (بزرگ‌نویسی اسامی خاص در میانهٔ جمله)، کارت بازآموزی با نمودار ۳شاخه‌ای و جدول ۴ دستهٔ اسامی خاص منبع (`انسان / مکان / زبان / ماه`) با خلوص کامل LTR، ۸ تمرین درجه‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با حساسیت دقیق به حروف بزرگ/کوچک و پرسش استدلال و اطمینان، تمرین‌های تقویتی/انتقالی و بازیابی ۲بخشی — و ثبت در `grade-7-topics.ts` و `registry.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-0-1-special-case.ts` *(سقف ≤ ۱۲۵ خط؛ پس از اجرا `98` خط)*
  - صادرات `G7_0_1_SPECIAL_CASE` — چرخهٔ ۶مرحله‌ای مورد ویژه دقیقاً مطابق سند بالادستی (**بزرگ‌نویسی اسامی خاص حتی در میانهٔ جمله**):
    - گام ۱ (قاعدهٔ عمومی): در وسط جمله حروف انگلیسی با شکل کوچک (`Small Letters`) نوشته می‌شوند.
    - گام ۲ (شرط کاربرد): اگر واژه نام شخص، شهر، کشور، قاره، زبان یا ماه باشد، حتی در میانه یا انتهای جمله باید با حرف بزرگ (`Capital Letter`) شروع شود.
    - گام ۳ (مثال‌های مقایسه‌ای — `generalLabelFa: "اسم عام در میانهٔ جمله (کوچک):"`، `specialLabelFa: "اسم خاص در میانهٔ جمله (بزرگ):"`):
      - `He is a boy.` ↔ `He is Ali from Iran.` *(مقایسهٔ کلیدی سند بالادستی — برگرفته از اسامی منبع `Ali` و `Iran`)*
      - `We study a language every month.` ↔ `We speak Persian in Mehr.` *(تثبیت دستهٔ زبان و ماه منبع `Persian` و `Mehr`)*
    - گام ۴ (تشخیص — `mcq` با `caseSensitive: true` دقیقاً مطابق سند بالادستی): `I live in ___.` ← گزینه‌ها `["Iran", "iran"]`؛ گزینهٔ درست `Iran` (دام `iran` ← `g7-0-1-lowercase-proper-noun`).
    - گام ۵ (راهنمای متمرکز): «این واژه نام یک کشور است؛ نام کشورها، شهرها، قاره‌ها، انسان‌ها، زبان‌ها و ماه‌ها حتی در وسط جمله با حرف بزرگ شروع می‌شوند.»
    - گام ۶ (۲ تمرین تثبیت در بافت تازه با `caseSensitive: true`):
      - `g7-0-1-sc1-c1` (`mcq` دقیق سند بالادستی): `She speaks ___ in ___.` ← گزینهٔ درست `Persian / Tehran` (دام‌های `persian / tehran`، `Persian / tehran`، `persian / Tehran` ← `g7-0-1-lowercase-proper-noun`).
      - `g7-0-1-sc1-c2` (`fill-blank` تک‌واژه‌ای با `caseSensitive: true` برای جلوگیری از خطای تایپ آزاد): `My birthday is in ___. (mehr)` ← `Mehr` (`mehr` ← `g7-0-1-lowercase-proper-noun`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-0-1-rules.ts` *(سقف ≤ ۱۴۵ خط؛ پس از اجرا `112` خط)*
  - هر ۴ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای (بدون بک‌تیک خام در متن‌های فارسی):
    1. `g7-0-1-missing-capital-start`: کوچک نوشتن حرف اول جمله (`how are you?` / `my teacher...`).
    2. `g7-0-1-lowercase-proper-noun`: کوچک نوشتن نام شخص، کشور، شهر، قاره، زبان یا ماه (`iran`, `persian`, `mehr`, `hassan`, `asia`, `ali`).
    3. `g7-0-1-vowel-consonant-confusion`: جابه‌جا کردن حروف صدادار و صامت (حذف `u` یا افزودن `y` به فهرست ۵گانهٔ `a, e, i, o, u`).
    4. `g7-0-1-case-pair-confusion`: اشتباه گرفتن جفت حروف مشابه مثل `b/d`، `p/q` یا `I/l`.
  - تعریف `G7_0_1_REMEDIATION` (`triggerAfterConsecutive: 2`):
    - **`decisionBranches` (۳ شاخهٔ تصمیم با `choiceEn` خالص LTR):**
      1. `۱. ابتدای هر جمله (حرف اول همیشه بزرگ)`: `Start of sentence -> Capital (How are you?)`
      2. `۲. چهار دستهٔ اسامی خاص منبع (حتی در وسط جمله)`: `Person | Place | Language | Month -> Capital`
      3. `۳. ۵ حرف صدادار و جفت‌های پرتکرار`: `Vowels: a, e, i, o, u | Pairs: B-b, D-d, P-p, Q-q`
    - **`comparisonRows` (جدول ۴ دستهٔ اسامی خاص منبع — دقیقاً مطابق بخش بازآموزی سند بالادستی، فرمول‌های خالص LTR):**
      1. دستهٔ ۱ — نام انسان‌ها: `Ali / Hassan / Sara` ↔ `NOT: ali / hassan / sara`
      2. دستهٔ ۲ — مکان جغرافیایی (کشور، شهر، قاره): `Iran / Khorasan / Asia` ↔ `NOT: iran / khorasan / asia`
      3. دستهٔ ۳ — نام زبان‌ها: `Persian / English` ↔ `NOT: persian / english`
      4. دستهٔ ۴ — نام ماه‌ها و ابتدای جمله: `Mehr | How are you?` ↔ `NOT: mehr | how are you?`
    - **`reinforcementItemIds`:** `["g7-0-1-ref-1", "g7-0-1-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-0-1-items.ts` *(سقف ≤ ۱۷۵ خط؛ پس از اجرا `145` خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با `caseSensitive: true` در تمرین‌های بزرگ‌نویسی و جفت حروف:**
    1. `g7-0-1-q1` (`easy` · `mcq` · `textbook` — ۵ حرف صدادار منبع): «فهرست دقیق ۵ حرف صدادار (vowels) در الفبای انگلیسی کدام است؟» ← `a, e, i, o, u` (دام‌های `a, e, i, o, y`، `a, e, i, u, b` و `a, i, o, u, m` ← `g7-0-1-vowel-consonant-confusion`).
    2. `g7-0-1-q2` (`easy` · `mcq` · `supplementary` · `caseSensitive: true` — جفت حروف مشابه `b/d` و `p/q`): «جفت دقیق شکل کوچک حروف بزرگ `B, D, P, Q` به ترتیب کدام است؟» ← `b, d, p, q` (دام‌های `d, b, q, p`، `b, d, q, p` و `d, b, p, q` ← `g7-0-1-case-pair-confusion`).
    3. `g7-0-1-q3` (`easy` · `mcq` · `supplementary` · `caseSensitive: true` — جفت `I/l` و حروف بزرگ/کوچک): «شکل بزرگِ حرف کوچک `l` و شکل کوچکِ حرف بزرگ `I` به ترتیب کدام جفت است؟» ← `L / i` (دام‌های `I / l`، `i / L` و `l / I` ← `g7-0-1-case-pair-confusion`).
    4. `g7-0-1-q4` (`easy` · `mcq` · `textbook` · `caseSensitive: true` — مثال اول منبع `How are you?`): «در کدام گزینه قاعدهٔ بزرگ‌نویسی حرف اول جمله به‌درستی رعایت شده است؟» ← `How are you?` (دام‌های `how are you?`، `how Are you?` و `how are You?` ← `g7-0-1-missing-capital-start`).
    5. `g7-0-1-q5` (`medium` · `mcq` · `supplementary` · `caseSensitive: true` — جملهٔ کلیدی سند بالادستی): «کدام جمله هر دو قاعدهٔ بزرگ‌نویسی (ابتدای جمله + نام شخص و کشور) را کاملاً رعایت کرده است؟» ← `My friend Ali lives in Iran.` (دام‌های `my friend Ali lives in Iran.` ← `g7-0-1-missing-capital-start`؛ `My friend ali lives in Iran.` و `My friend Ali lives in iran.` ← `g7-0-1-lowercase-proper-noun`) + **پرسش استدلال و اطمینان سند بالادستی:** «چرا واژهٔ `Ali` و `Iran` را با حرف بزرگ انتخاب کردی؟ (ابتدای جمله بود یا نام خاص؟)».
    6. `g7-0-1-q6` (`medium` · `mcq` · `textbook` · `caseSensitive: true` — تلهٔ ۳گانهٔ `g7-0-1-lowercase-proper-noun` برای فعال‌سازی آسان بازآموزی ۴دسته‌ای): «کدام گزینه تمام اسامی خاص منبع (شهر/استان، زبان و ماه) را با حرف بزرگ نوشته است؟» ← `Khorasan, Persian, Mehr` (هر ۳ گزینهٔ غلط `khorasan, Persian, Mehr`، `Khorasan, persian, Mehr` و `Khorasan, Persian, mehr` ← `g7-0-1-lowercase-proper-noun`).
    7. `g7-0-1-q7` (`hard` · `fill-blank` · `supplementary` · `caseSensitive: true` — اصلاح ساختاریافتهٔ تک‌کلمه‌ایِ کم‌خطا برای دانش‌آموز هفتم): `___ name is Sara and I speak ___.` (یا دو واژه با کاما/اسلش یا تک‌واژهٔ هدف `We live in ___ and speak Persian. (shiraz)` ← `Shiraz` با نگاشت `shiraz` ← `g7-0-1-lowercase-proper-noun` و `SHIRAZ` ← `g7-0-1-case-pair-confusion`).
    8. `g7-0-1-q8` (`hard` · `word-order` · `supplementary` · `caseSensitive: true` — جملهٔ ۵کلمه‌ای کلیدی سند بالادستی `my teacher is hassan from asia.`): مرتب‌سازی و ساخت جملهٔ اصلاح‌شده با قطعات `["My", "teacher is", "Hassan", "from", "Asia."]` ← `My teacher is Hassan from Asia.` + **پرسش استدلال و اطمینان سند بالادستی:** «چرا در جملهٔ `My teacher is Hassan from Asia.` سه کلمهٔ `My`، `Hassan` و `Asia` با حرف بزرگ آغاز شده‌اند؟».
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-0-1-extra-items.ts` *(سقف ≤ ۱۰۵ خط؛ پس از اجرا `100` خط)*
  - **۲ تمرین تقویتی (Reinforcement) پس از بازآموزی با `caseSensitive: true`:**
    - `g7-0-1-ref-1` (`mcq` · `textbook` — تثبیت نام شخص و قاره): «کدام گزینه نام شخص و قاره را طبق جزوه با حرف بزرگ نوشته است؟» ← `Hassan lives in Asia.` (`hassan lives in Asia.` ← `g7-0-1-missing-capital-start`، `Hassan lives in asia.` ← `g7-0-1-lowercase-proper-noun`).
    - `g7-0-1-ref-2` (`fill-blank` تک‌کلمه‌ای · `supplementary` — تثبیت نام زبان): `I speak ___. (english)` ← `English` (`english` ← `g7-0-1-lowercase-proper-noun`).
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳ با `caseSensitive: true`:**
    - `g7-0-1-tr-1` (`mcq` · `supplementary` — بافت تازهٔ نام شهر و ماه): «کدام جمله تمام قواعد بزرگ‌نویسی را رعایت کرده است؟» ← `Sara lives in Shiraz and was born in Mehr.` (`sara lives...` ← `g7-0-1-missing-capital-start`، `...in shiraz...` و `...in mehr.` ← `g7-0-1-lowercase-proper-noun`).
    - `g7-0-1-tr-2` (`mcq` · `supplementary` — تشخیص دقیق ۵ حرف صدادار در بافت تازه): «در کلمهٔ `education` چند حرف صدادار متفاوت از فهرست `a, e, i, o, u` وجود دارد؟» ← `هر ۵ حرف صدادار (a, e, i, o, u)` (دام‌ها ← `g7-0-1-vowel-consonant-confusion`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-0-1.ts` *(سقف ≤ ۱۲۰ خط؛ پس از اجرا `120` خط)*
  - متادیتا (`bookId: "grade-7"`, `lessonId: "g7-0-1"`, `lessonNumber: 0`)، پیش‌نیازها (آشنایی مقدماتی با جهت نوشتار چپ‌به‌راست خط لاتین — سطح ورود پایه هفتم).
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق سند بالادستی):
    1. «از میان `a, b, e, m, o` کدام‌ها حرف صدادار (vowel) هستند؟» ← `a, e, o`.
    2. «در جملهٔ `ali is from iran.` کدام دو حرف باید بزرگ نوشته شوند؟» ← `A در Ali و I در Iran`.
  - **۷ مثال با تفکیک شفاف `origin`:**
    - ۴ مثال دقیق منبع (`src/data/grade-7/grammar.ts` خطوط ۳۷–۴۰ — `origin: "textbook"`):
      - `How are you?`
      - `Ali / Hassan`
      - `Iran / Khorasan / Asia`
      - `Persian / Mehr`
    - ۳ مثال تکمیلی سند بالادستی (`origin: "supplementary"`):
      - `My name is Sara.`
      - `We live in Shiraz.`
      - `I speak English.`
  - **مسیر ابهام (`ambiguousFallbackFa`):** راهنمای ایمن سند بالادستی بدون برچسب‌گذاری غلط — دعوت از دانش‌آموز به بررسی دو مرحله‌ای: (۱) اولین حرف جمله، (۲) اسامی خاص داخل جمله (شخص، مکان، زبان، ماه)، همراه با یادآوری شفاف نبود تست منبع برای درس ۰ در `quiz-seed.ts`.
  - **پیکربندی تمرین بازیابی ۲بخشی (`retrievalPrompt`):**
    1. `g7-0-1-ret-fix` (`g7-0-1-fix-proper-sentence`): اصلاح دقیق جملهٔ بازیابی سند بالادستی `sara was born in mehr in mashhad.` با رعایت حرف بزرگ ابتدا، نام ماه و نام شهر.
    2. `g7-0-1-ret-own` (`g7-0-1-capital-sentence`): نوشتن یک جملهٔ کوتاه انگلیسی (مانند `My name is Ali from Iran.` یا `I speak Persian.`) با حرف بزرگ ابتدا و حداقل یک اسم خاص.
  - **معیار پایان (`completionRule`):** `{ minCorrect: 5, minDistinctFormats: 3, requireSpecialCase: true }` (فراتر از حداقل ۴ پاسخ از ۲ قالبِ سند بالادستی + عبور الزامی از چرخهٔ مورد ویژه، همراه با یادآوری صریح اینکه گذراندن تمرین معادل تسلط دائمی بر نگارش نیست).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/grade-7-topics.ts` *(سقف ≤ ۱۶ خط؛ پس از اجرا `7` خط)*
  - تجمیع `GRADE_7_TOPICS: readonly GrammarPracticeTopic[] = [G7_0_1_TOPIC];`.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/registry.ts` *(سقف ≤ ۵۰ خط؛ پس از اجرا `44` خط)*
  - ایمپورت و اضافه کردن `...GRADE_7_TOPICS` به آرایهٔ `TOPICS`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g7-0-1.test.ts` *(سقف ≤ ۱۸۵ خط؛ پس از اجرا `164` خط)*
  - آزمون رجیستری `۳۰` مبحث (`grade-7:g7-0-1` ثبت شده، و `grade-7:g7-0-2`، `grade-8:g8-0-1` و `collocations:colloc-g-1` همچنان ایزوله).
  - تطابق عینی هر ۴ مثال منبع (`grammar.ts` خطوط ۳۷–۴۰) با `origin: "textbook"` و تفکیک ۳ مثال `supplementary`.
  - آزمون حساسیت حروف (`caseSensitive: true`) و هر ۴ کد خطای سند بالادستی (اطمینان از اینکه `iran` یا `how are you?` هرگز `correct` نمی‌شود).
  - آزمون فعال‌سازی بازآموزی ۴دسته‌ای، خلوص کامل LTR در تمام فرمول‌ها و نبود بک‌تیک خام در متن‌های فارسی، عبور کامل از چرخهٔ ۶مرحله‌ای مورد ویژه (شامل گام ۵)، تکمیل ۳قالبی، بازیابی ۲بخشی و کنترل سقف `≤ ۱۹۰` خط.

**معیار پذیرش قدم ۲:**
- [x] تمام تست‌های واحد (`۳۰۸` تست پیشین + `۴` تست جدید `g7-0-1.test.ts` — جمع `۳۱۲ / ۳۱۲`) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشته باشد و `src/data/grade-7/*` و `src/components/book/grammar/*` کاملاً دست‌نخورده بمانند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۲ (`2026-12-12`):**  
> - **تست‌های واحد:** `۳۱۲ / ۳۱۲` آزمون در تمام فایل‌های تست (`src/lib/grammar-studio-upgrade.test.ts` + تمام `src/lib/grammar-practice/__tests__/*.test.ts`) ۱۰۰٪ سبز (`fail: 0`)؛ شامل ۴ آزمون جامع جدید در `g7-0-1.test.ts` (رجیستری `۳۰` مبحث و ایزولاسیون `g7-0-2`/`grade-8`/`collocations`، تطابق عینی هر ۴ مثال منبع `grammar.ts` و تفکیک ۳ مثال تکمیلی، ارزیابی `caseSensitive` روی هر ۴ کد خطا با وضعیت دقیق `grammar-error`، عبور کامل از نشست شامل تشخیصی ۲سؤالی، بازآموزی ۴دسته‌ای با فرمول‌های خالص LTR، ۲ تمرین تقویتی، چرخهٔ ۶مرحله‌ای مورد ویژه همراه با گام ۵، تکمیل ۳قالبی و بازیابی ۲بخشی).  
> - **کنترل سقف خطوط خام (`split("\n").length`) و خلوص لایهٔ Content/Data (بدون React/DOM و بدون بک‌تیک خام در متن فارسی):**  
>   - `src/lib/grammar-practice/topics/g7-0-1-special-case.ts`: `۹۸` خط *(≤ ۱۲۵)*  
>   - `src/lib/grammar-practice/topics/g7-0-1-rules.ts`: `۱۱۲` خط *(≤ ۱۴۵)*  
>   - `src/lib/grammar-practice/topics/g7-0-1-items.ts`: `۱۴۵` خط *(≤ ۱۷۵)*  
>   - `src/lib/grammar-practice/topics/g7-0-1-extra-items.ts`: `۱۰۰` خط *(≤ ۱۰۵)*  
>   - `src/lib/grammar-practice/topics/g7-0-1.ts`: `۱۲۰` خط *(≤ ۱۲۰)*  
>   - `src/lib/grammar-practice/topics/grade-7-topics.ts`: `۷` خط *(≤ ۱۶)*  
>   - `src/lib/grammar-practice/registry.ts`: `۴۴` خط *(≤ ۵۰)*  
>   - `src/lib/grammar-practice/__tests__/g7-0-1.test.ts`: `۱۶۴` خط *(≤ ۱۸۵)*  
> - **تایپ‌چک و لینت:** `tsc --noEmit` با کد خروج `۰` و `eslint` روی تمام ۸ فایل قدم ۲ با `۰` خطا و `۰` هشدار عبور کرد؛ هیچ تغییری در `src/data/grade-7/*` و `src/components/book/grammar/*` اعمال نشد.

---

### قدم ۳: ایجاد گارد استور و سقف خطوط پایه هفتم (`Integration Guard`)

**هدف:** بدون هیچ تغییری در کامپوننت‌های UI و بدون دست‌کاری `grammar-studio-upgrade.test.ts`، ایجاد فایل گارد اختصاصی پایه هفتم (`grade-7-studio-guard.test.ts`) برای قفل‌کردن استقلال ذخیره‌سازی پیشرفت `grade-7:g7-0-1` در `vision_grammar_studio_v2` از پایه‌های دهم تا دوازدهم و `completedByBook`، ایزولاسیون `grade-7:g7-0-2` و `grade-8:g8-0-1`، و کنترل خودکار سقف خطوط و خلوص TypeScript برای کل فایل‌های جدید پایه هفتم.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/grade-7-studio-guard.test.ts` *(سقف ≤ ۱۴۵ خط؛ پس از اجرا `100` خط)*
  - تأیید ثبت `grade-7:g7-0-1` و ایزوله‌بودن کامل `grade-7:g7-0-2`، `grade-8:g8-0-1` و `collocations:colloc-g-1`.
  - آزمون استقلال رکورد `practiceProgressByBook["grade-7"]["g7-0-1"]` از `vision-one`، `grade-11`، `grade-12` و `completedByBook["grade-7"]` (با `normalizeGrammarStudioState` و حفظ رکورد پس از تغییر وضعیت «مطالعه شد» یا پاک‌کردن پیشرفت کتاب دیگر).
  - گارد خودکار سقف خطوط خام (`≤ ۱۹۰` و سقف‌های اختصاصی هر فایل) و نبود ایمپورت `react` / `document` / `window` برای تمام فایل‌های ایجاد و ویرایش‌شده در قدم‌های ۱ و ۲.

**معیار پذیرش قدم ۳:**
- [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`grammar-studio-upgrade.test.ts` + تمام تست‌های `src/lib/grammar-practice/__tests__/*.test.ts`) با `۰` شکست (`۳۱۴ / ۳۱۴` سبز).
- [x] اجرای `tsc --noEmit` و `eslint` روی تمام فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار، بدون تغییر در UI و منابع کتاب.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۳ (`2026-12-12`):**  
> - **تست‌های واحد:** `۳۱۴ / ۳۱۴` آزمون در تمام فایل‌های تست (`grammar-studio-upgrade.test.ts` + تمام تست‌های `src/lib/grammar-practice/__tests__/*.test.ts`) ۱۰۰٪ سبز (`fail: 0`)؛ شامل ۲ آزمون گارد جدید در `grade-7-studio-guard.test.ts` (ایزولاسیون `grade-7:g7-0-2`، `grade-8:g8-0-1` و `collocations:colloc-g-1`، استقلال کامل رکورد `practiceProgressByBook["grade-7"]["g7-0-1"]` از `vision-one`/`grade-11`/`grade-12` و `completedByBook["grade-7"]`، و کنترل خودکار سقف خطوط و خلوص TypeScript روی کل ۱۹ فایل قدم‌های ۱ تا ۳ و حفظ دست‌نخوردگی `grammar-studio-upgrade.test.ts` در `۱۸۵` خط).  
> - **سقف حجم فایل:** `src/lib/grammar-practice/__tests__/grade-7-studio-guard.test.ts`: `۱۰۰` خط *(≤ ۱۴۵)* و تمام ۱۸ فایل قدم‌های ۱ و ۲ زیر سقف‌های قفل‌شده (`≤ ۱۹۰`).  
> - **تایپ‌چک و لینت:** `tsc --noEmit` با کد خروج `۰` و `eslint` روی کل ۱۹ فایل جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار عبور کرد؛ هیچ تغییری در `src/data/grade-7/*` و `src/components/book/grammar/*` اعمال نشد.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری نخستین مبحث پایه هفتم (`grade-7:g7-0-1`) در مرورگر واقعی کرومیوم (دسکتاپ تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق `caseSensitive` در تعامل واقعی کاربر، بازآموزی ۴دسته‌ای اسامی خاص، چرخهٔ ۶مرحله‌ای مورد ویژه، بازیابی ۲بخشی، ماندگاری پیشرفت پس از بارگذاری مجدد (`تمرین: ۱/۲۱`) و ایزوله‌ماندن کامل `g7-0-2`، سپس تیک‌زدن سند جامع و ثبت کامل گزارش‌های ممیزی.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام تست‌های واحد در `src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts` (`۳۱۴ / ۳۱۴` سبز).
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های جدید و سقف‌های قفل‌شدهٔ فایل‌های مشترک، و دست‌نخوردگی کامل `src/data/grade-7/*` و `src/components/book/grammar/*`.
  - [x] اجرای `tsc --noEmit` و `eslint` با `۰` خطا و `۰` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (دسکتاپ `1440×900` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-7&view=grammar` ← تأیید نمایش شمارندهٔ `تمرین: ۰/۲۱` در سایدبار و ایزوله‌بودن کامل مبحث ثبت‌نشدهٔ `g7-0-2` (`0` پنل تمرین ساختاریافته روی `g7-0-2`).
  - [x] عبور کامل از جریان `g7-0-1` (`#grammar-practice-g7-0-1`):
    - بررسی تشخیصی ۲سؤالی آغازین (`a, e, o` و `A / I`) ← ورود به تمرین‌ها.
    - حل `q1..q5` (شامل بررسی حساسیت حروف بزرگ/کوچک و کادر استدلال/اطمینان روی `q5`).
    - ایجاد ۲ خطای پیاپی `g7-0-1-lowercase-proper-noun` روی `q6` برای فعال‌سازی **کارت بازآموزی ۴ دستهٔ اسامی خاص منبع** ← تکمیل ۲ تمرین تقویتی (`ref-1`, `ref-2`) ← بازگشت و حل درست `q6`، `q7` (`Shiraz`) و `q8` (مرتب‌سازی `My teacher is Hassan from Asia.` + کادر استدلال/اطمینان).
    - عبور از چرخهٔ ۶مرحله‌ای مورد ویژه (شامل خطای عمدی `iran` در گام ۴ ← نمایش گام ۵ راهنمای متمرکز ← اصلاح به `Iran` ← تکمیل هر ۲ تمرین تثبیت `Persian / Tehran` و `Mehr`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` و بررسی آفلاین بازیابی ۲بخشی (`Sara was born in Mehr in Mashhad.` و `My name is Ali from Iran.`).
    - بارگذاری مجدد صفحه و تأیید ماندگاری `تمرین: ۱/۲۱` و برچسب `تسلط در تمرین` روی `g7-0-1` (مستقل از «مطالعه شد» و سایر پایه‌ها).
  - [x] بازبینی بصری اسکرین‌شات‌های دسکتاپ روشن/تیره و موبایل `390×844`: خوانایی کامل فارسی RTL و انگلیسی خالص LTR (بدون تداخل bidi یا بک‌تیک خام)، `0px` سرریز افقی و `0` خطای کنسول/صفحه.
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `g7-0-1` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) (خط ۶۹) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد (مبتنی بر درسنامهٔ منبع + تمرین‌های تکمیلی)`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی و راستی‌آزمایی نهایی قدم ۴ (`2026-12-12`):**  
> - **آزمون‌های خودکار و کیفیت کد:** `۳۱۴ / ۳۱۴` تست واحد ۱۰۰٪ سبز، `tsc --noEmit` با کد خروج `۰`، `eslint` با `۰` خطا و `۰` هشدار، و کنترل کامل سقف خطوط و خلوص TypeScript در تمام ۱۹ فایل جدید/ویرایش‌شده بدون تغییر در UI یا منابع `grade-7`.  
> - **ممیزی زندهٔ مرورگر Chromium روی `/?book=grade-7&view=grammar`:**  
>   - **وضعیت اولیه و ایزولاسیون:** شمارندهٔ `تمرین: ۰/۲۱` و `مطالعه: ۰/۲۱` در سایدبار تأیید شد؛ در مبحث ثبت‌نشدهٔ `g7-0-2` (حروف ترکیبی) دقیقاً `0` پنل تمرین ساختاریافته (`[data-grammar-practice-panel]`) رندر شد.  
>   - **تعامل کامل `g7-0-1` و `caseSensitive` زنده:** عبور از تشخیصی ۲سؤالی؛ رد دقیق ورودی حروف کوچک `how are you?` در `q4` و `shiraz` در `q7` (بدون پذیرش اشتباه) و پذیرش دقیق `How are you?` و `Shiraz`؛ نمایش و پاسخ به کادر استدلال/اطمینان روی `q5` و `q8` (`My teacher is Hassan from Asia.`).  
>   - **بازآموزی ۴دسته‌ای و چرخهٔ ۶مرحله‌ای مورد ویژه:** با ۲ خطای پیاپی `g7-0-1-lowercase-proper-noun` روی `q6`، کارت بازآموزی «جدول ۴ دستهٔ اسامی خاص منبع و قاعدهٔ بزرگ‌نویسی» با ۳ شاخهٔ تصمیم و ۴ ردیف مقایسهٔ خالص LTR (بدون بک‌تیک خام) نمایش داده شد و پس از تکمیل ۲ تمرین تقویتی (`ref-1`, `ref-2`)، چرخهٔ ۶مرحله‌ای مورد ویژه شامل خطای عمدی `iran` ← گام ۵ «راهنمای متمرکز روی شرط ویژه» ← اصلاح به `Iran` ← تثبیت `Persian / Tehran` و `Mehr` با موفقیت تکمیل شد.  
>   - **بنر پایان، بازیابی ۲بخشی و ماندگاری پس از بارگذاری مجدد:** بنر `تمرین این مبحث با موفقیت گذرانده شد` همراه با تیک سبز تمام چک‌های بازیابی ۲بخشی (`Sara was born in Mehr in Mashhad.` و `My name is Ali from Iran.`) نمایش داده شد؛ پس از `reload` شمارندهٔ `تمرین: ۱/۲۱`، برچسب `تسلط در تمرین` و رکورد `vision_grammar_studio_v2.practiceProgressByBook["grade-7"]["g7-0-1"].passed === true` با استقلال کامل از `completedByBook["grade-7"]` (`[]`) حفظ شد.  
>   - **بازبینی بصری و واکنش‌گرایی:** در دسکتاپ تم روشن (`1440×900`)، دسکتاپ تم تیره (`1440×900`) و موبایل (`390×844`) سرریز افقی دقیقاً `0px`، خطای کنسول `0` و خطای صفحه `0` ثبت شد؛ خوانایی فارسی RTL و فرمول‌های انگلیسی LTR در هر دو تم روشن و تیره تأیید شد.  
> - **به‌روزرسانی سند جامع:** ردیف `g7-0-1` در `نقشه راه ها/گرامر/grammar-teaching-system-master-plan.md` تیک خورد (`- [x]`) و وضعیت پوشش آن به `تمرین و بازخورد اضافه شد (مبتنی بر درسنامهٔ منبع + تمرین‌های تکمیلی)` تغییر یافت.
