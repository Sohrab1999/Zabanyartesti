# نقشهٔ راه اجرایی مبحث `[g12-3-1]` — زمان گذشتهٔ کامل و مرور زمان‌ها (`Past Perfect & Tense Review`)

> **پایه / کتاب / درس:** پایه دوازدهم · `grade-12` (Vision Three — جزوهٔ جامع جمال احمدی و همکاران) · درس ۳ (`Renewable Energy`) — **نخستین مبحث درس ۳ (`۱ / ۲` درس ۳) و هشتمین مبحث پایه دوازدهم (`۸ / ۹` در سند جامع)**  
> **شناسهٔ مبحث:** `g12-3-1` (کلید سراسری رجیستری: `grade-12:g12-3-1` — **بیست‌وهشتمین مبحث ثبت‌شده در کل سیستم**)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۱ (`2026-12-11`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۶، ردیف `g12-3-1`، خط ۱۸۱ و بخش ۳.۲ شفاف‌سازی محتوای تکمیلی)*  
> - [`../grade-12__g12-1-1_to_g12-3-2.md`](../grade-12__g12-1-1_to_g12-3-2.md) *(خطوط ۹۲۵ تا ۱۰۵۵)*  
> **منابع اصلی موجود و شکاف درسنامهٔ درس ۳:**  
> - `src/data/grade-12/book-meta.ts` *(خطوط ۶۵–۶۷: ثبت رسمی «زمان گذشته کامل (`Past Perfect`) و مشخصه‌های آن» و «مرور زمان‌ها» در درس ۳)*  
> - `src/data/grade-12/grammar.ts` *(بلوک ۷ از `g12-1-1`، خطوط ۲۶۸–۲۸۴: یادآوری تعریف گذشتهٔ کامل، سؤالی/منفی با `had`، ۸ نشانهٔ `when, before, after, because, since, by the time, as soon as, until`، فرمول مجهول `had been + P.P.` و ۱ جفت مثال معلوم/مجهول — **درسنامهٔ مستقل `lesson: 3` در `GRAMMAR_LESSON_LIST` هنوز درج نشده است!**)*  
> - `src/data/grade-12/questions-lesson-3.ts` *(خطوط ۴۳–۵۲: ۱۰ تست رسمی «مرور زمان‌ها — بخش اول» ص ۱۴۲ به همراه ۳ توضیح چاپی در خطوط ۴۷، ۴۸، ۵۰ + خطوط ۶۲ و ۶۴: ۲ تست کنکوری مجهول گذشتهٔ کامل ص ۱۵۰)*  
> - `src/data/grade-12/questions-comprehensive.ts` *(خط ۴۳: ۱ تست رسمی امتحان نهایی شهریور ۱۴۰۱ با کلید `hadn't played`)*  
> **وضعیت اجرا:** تکمیل شد ✅ *(۲۸ از ۴۰ مبحث رجیستری · ۸ از ۹ مبحث پایه دوازدهم)*

---

## ۰. قیدهای معماری، تکمیل ماژولار درسنامهٔ درس ۳ و حفاظت از اشکال‌های منبع

1. **رفع شکاف درسنامهٔ درس ۳ به‌شکل ماژولار و شفاف (بدون تورم `grammar.ts` و بدون تغییر UI):**
   - از آنجا که `src/data/grade-12/grammar.ts` تاکنون ۰ درسنامه با `lesson: 3` داشته است، برای آنکه `g12-3-1` هم در استودیو گرامر (`/?book=grade-12&view=grammar`) و هم در تب گرامر فصل ۳ (`/?book=grade-12&view=chapter&lesson=3`) به‌طور واقعی نمایش داده شود، یک فایل ماژولار مستقل `src/data/grade-12/grammar-lesson-3-past-perfect.ts` (`≤ ۱۴۵` خط) ساخته و با یک ویرایش ۲خطی به `GRAMMAR_LESSON_LIST` در `src/data/grade-12/grammar.ts` اضافه می‌شود.
   - تمامی بخش‌های موجود در منبع (بلوک ۷ `g12-1-1` + ۳ نکتهٔ چاپی خطوط ۴۷، ۴۸، ۵۰ + مثال‌های رسمی) با ارجاع دقیق منبع و تمامی بخش‌های جبرانی (خط زمان ۲نقطه‌ای، جدول `Before/By the time` در برابر `After/Because` و جدول مرور ۴ زمان) با برچسب شفاف **«تکمیلی (نیازمند بازبینی با جزوهٔ چاپی ص ۱۳۷–۱۴۰)»** تفکیک می‌شوند.
   - هیچ تغییری در کامپوننت‌های UI (`src/components/book/grammar/*`) اعمال نمی‌شود.
2. **۱۰۰٪ آفلاین و قاعده‌محور + ماژول تحلیلگر خالص گذشتهٔ کامل و مرور زمان‌ها (`past-perfect-tense-review.ts`):**
   - ماژول خالص `src/lib/grammar-practice/past-perfect-tense-review.ts` (`≤ ۱۵۵` خط) شامل `PAST_PERFECT_CUES_8`، `BEFORE_BY_THE_TIME_CUES`، `AFTER_BECAUSE_CUES`، ۴ تابع تشخیص هر ۴ کد خطای سند بالادستی و اعتبارسنجی ۳ محور بازیابی آفلاین:
     - `detectReversedBeforeAfter(text)` (`g12-3-1-reversed-before-after`) — جابه‌جایی زمان دو سوی `before / by the time` و `after`
     - `detectPresentPerfectInPastContext(text)` (`g12-3-1-present-perfect-instead`) — استفاده از `have/has + P.P.` در بافت گذشته (`were upset`, `arrived`, `before they left`)
     - `detectHadWithoutPastContext(text)` (`g12-3-1-had-without-past-context`) — استفادهٔ بی‌مورد از `had + P.P.` در بافت حال (`Would you like...?`, `have won ... since`)
     - `detectPastPerfectPassiveError(text)` (`g12-3-1-active-vs-passive`) — حذف `been` در مجهول گذشتهٔ کامل (`tickets had sold`) یا جابه‌جایی غلط `Why had been + Subject`
     - `detectValidPastPerfectSentence(text, axis)` برای ۳ محور بازیابی (`g12-3-1-before-after-order`، `g12-3-1-passive-question`، `g12-3-1-tense-contrast-since-while`).
3. **حفاظت صریح در برابر ۲ مورد ممیزی‌شده در منبع (بدون دست‌کاری `questions-lesson-3.ts`):**
   - **تست خط ۴۵ (`My elder sister felt a little better after my mother ___ her the medicine.` با کلید `had taken`):** به علت اشکال معنایی چاپی (`had taken` به‌جای `had given`)، این تست هرگز وارد بانک تمرین `g12-3-1` نمی‌شود و تست واحد نبود رشتهٔ `her the medicine` را قفل می‌کند.
   - **تست خط ۴۹ (`...I ________ a sandwich.` بدون گیومهٔ پایانی):** در تمرین رسمی با حفظ متن دقیق تست منبع (یا نرمال‌سازی گیومه در تست واحد) استفاده می‌شود و توضیح شفاف بافت حال (`Would you like...?`) درج می‌گردد.
4. **پوشش عینی ۹ تست رسمی درس ۳ و امتحان نهایی شهریور ۱۴۰۱ (همراه با تمرین‌های سادهٔ تکمیلی):**
   - استفادهٔ عینی از `QUESTIONS_LESSON_3`: خط `L51` (`By the time you called me, I had written...`)، خط `L47` (`They were upset because I had not gone...`)، خط `L62` (`By the time I arrived..., They had been sold`)، خط `L64` (`Why had the doctor been called before I was told?`)، خط `L52` (`have won ... since they lost`)، خط `L50` (`While he was reading..., his dog was lying...`)، خط `L49` (`Would you like...? have just eaten`)، خط `L43` (`wanted / have called`) و `QUESTIONS_COMPREHENSIVE` خط `L43` (شهریور ۱۴۰۱: `Zahra hadn't played chess before, so I showed her what to do.`).
   - تمرین‌های سطح سادهٔ تکمیلی (`origin: "supplementary"`) برای ساخت درک خط زمانِ `After + had + P.P.` / `Before + V2` و تمرین بازنویسی/مرتب‌سازی+استدلال (`Why had the doctor been called before I was told?`).
5. **سقف سخت خطوط (`≤ ۱۹۰` خط خام) و انتقال کلید ایزولاسیون به `grade-12:g12-3-2` (`Modals Passive & Proverbs`):**
   - فایل‌های مشترک `module-types.ts` (`93`)، `retrieval-dispatch.ts` (`42`)، `retrieval-checker.ts` (`159`)، `registry.ts` (`42`) و `grammar-studio-upgrade.test.ts` (`185`) دست‌نخورده می‌مانند.

---

## ۱. فهرست کامل فایل‌های ایجاد و ویرایش (قانون ۱)

```text
src/data/grade-12/
├── grammar-lesson-3-past-perfect.ts                             (قدم ۰ — ایجاد: درسنامهٔ ماژولار درس ۳ g12-3-1 با تفکیک شفاف منبع و تکمیلی؛ ≤ 145 خط)
└── grammar.ts                                                   (قدم ۰ — ویرایش ۲خطی: ایمپورت و افزودن G12_3_1_GRAMMAR_LESSON به GRAMMAR_LESSON_LIST)

src/lib/grammar-practice/
├── retrieval-target-types.ts                                    (قدم ۱ — ویرایش ۱خطی: افزودن ۳ حالت g12-3-1-*؛ ≤ 37 خط)
├── past-perfect-tense-review.ts                                 (قدم ۱ — ایجاد: تحلیلگر خالص ۸ نشانه، ۴ تشخیص خطای گذشتهٔ کامل/مرور زمان‌ها و ۳ محور بازیابی؛ ≤ 155 خط)
├── retrieval-past-perfect.ts                                    (قدم ۱ — ایجاد: بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی g12-3-1 با ۹ چک ساختاری؛ ≤ 160 خط)
├── retrieval-grade-12.ts                                        (قدم ۱ — ویرایش ۲خطی: اتصال ["g12-3-1-", checkPastPerfectRetrievalSentence]؛ ≤ 36 خط)
├── topics/
│   ├── grade-12-topics.ts                                       (قدم ۲ — ویرایش ۱خطی: ثبت G12_3_1_TOPIC؛ ≤ 15 خط)
│   ├── g12-3-1-special-case-since-while.ts                      (قدم ۲ — ایجاد: مورد ویژه ۱ — دوگانگی since زمانی [حال کامل + V2] در برابر since/because علّی [گذشته + had P.P.] و while هم‌زمان؛ ≤ 145 خط)
│   ├── g12-3-1-special-case-passive-question.ts                 (قدم ۲ — ایجاد: مورد ویژه ۲ — مجهول گذشتهٔ کامل had been + P.P. و جایگاه فقط had پیش از فاعل در سؤالی؛ ≤ 145 خط)
│   ├── g12-3-1-rules.ts                                         (قدم ۲ — ایجاد: ۴ کد خطای g12-3-1 + بازآموزی ۳شاخه‌ای خط زمان و جدول ۴سطری خالص LTR؛ ≤ 175 خط)
│   ├── g12-3-1-items-core.ts                                    (قدم ۲ — ایجاد: ۵ تمرین اصلی q1..q5 شامل خط زمان سادهٔ تکمیلی + L51، L47، شهریور ۱۴۰۱ و L43؛ ≤ 145 خط)
│   ├── g12-3-1-items-advanced.ts                                (قدم ۲ — ایجاد: ۵ تمرین اصلی q6..q10 شامل تلهٔ before/after با ۳ تلهٔ هم‌کد، L52 since، L62 مجهول، L49/L50 مرور زمان‌ها و مرتب‌سازی+استدلال L64؛ ≤ 145 خط)
│   ├── g12-3-1-extra-items.ts                                   (قدم ۲ — ایجاد: ۲ تمرین تقویتی دوطرفهٔ خط زمان before/after + ۲ تمرین انتقالی [L50 while هم‌زمان و L44/L46 آینده]؛ ≤ 130 خط)
│   └── g12-3-1.ts                                               (قدم ۲ — ایجاد: تجمیع کامل مبحث، تشخیصی ۳سؤالی، مثال‌های منبع+تکمیلی، بازیابی ۳بخشی؛ ≤ 175 خط)
└── __tests__/
    ├── past-perfect-retrieval.test.ts                           (قدم ۱ — ایجاد: تست تحلیلگر، ۴ خطا، ۳ محور بازیابی و سقف خطوط؛ ≤ 165 خط)
    ├── g12-3-1.test.ts                                          (قدم ۲ — ایجاد: تست ۲۸ مبحث، ایزولاسیون g12-3-2، حفاظت خطای L45، تطبیق ۹ تست رسمی، نشست کامل؛ ≤ 185 خط)
    ├── v1-r1.test.ts .. g12-2-3.test.ts (۲۷ فایل)               (قدم ۲ — ویرایش کمینه: انتقال ایزولاسیون از grade-12:g12-3-1 به grade-12:g12-3-2)
    ├── grade-11-studio-guard.test.ts                            (قدم ۳ — ویرایش خط ۱۶: انتقال به grade-12:g12-3-2؛ ≤ 165 خط)
    └── grade-12-studio-guard.test.ts                            (قدم ۳ — ویرایش: ایزولاسیون هم‌زمان ۸ مبحث g12-1-1..g12-3-1 و گارد سقف خطوط کل فایل‌های g12-3-1؛ ≤ 170 خط)
```

---

## ۲. پیگیری قدم‌به‌قدم و برنامهٔ ممیزی

### قدم ۰: افزودن درسنامهٔ ماژولار درس ۳ (`grammar-lesson-3-past-perfect.ts`) و اتصال ۲خطی در `grammar.ts`
- **وضعیت:** تکمیل شد ✅
- **هدف و معیار پذیرش:** درج درسنامهٔ `g12-3-1` (`lesson: 3`) با تفکیک شفاف «موجود در منبع» (بلوک ۷ `g12-1-1` + نکات چاپی ص ۱۴۲) و «بسط تکمیلی» (خط زمان ۲نقطه‌ای و جدول مقایسهٔ زمان‌ها) در سقف `≤ ۱۴۵` خط بدون شکست هیچ تست پیشینی.
- **نتیجهٔ ممیزی قدم ۰:**
  - فایل `src/data/grade-12/grammar-lesson-3-past-perfect.ts` در **`124` خط** (`≤ 145`) ایجاد و با ویرایش ۲خطی در `src/data/grade-12/grammar.ts` به `GRAMMAR_LESSON_LIST` متصل شد.
  - بلوک ۷ منبع (`g12-1-1`)، ۷ مثال رسمی منبع و جدول مرور زمان‌های ص ۱۴۲ همراه با یادداشت شفافیت بخش‌های تکمیلی و حذف تست خط ۴۵ (`had taken her the medicine`) درج شد.
  - در ممیزی دیداری قدم ۴، توکن‌های فرمول به قالب خالص LTR (`Subject + had + P.P. | Object + had + been + P.P. | Wh- + had + Object + been + P.P.?`) و نگارش `summary` برای خوانایی بی‌نقص bidi صیقل داده شد.

---

### قدم ۱: تحلیلگر خالص `past-perfect-tense-review.ts`، بازیابی ۳بخشی `retrieval-past-perfect.ts` و اتصال در `retrieval-grade-12.ts`
- **وضعیت:** تکمیل شد ✅
- **هدف و معیار پذیرش:** پیاده‌سازی ۴ تشخیص‌گر خطای سند بالادستی + اعتبارسنجی ۳ محور بازیابی (`before/after`, `had been + P.P. / Why had...`, `since / while / tense contrast`) با ۹ چک ساختاری و قبولی ۴/۴ تست واحد و ۰ خطای ESLint.
- **نتیجهٔ ممیزی قدم ۱:**
  - سقف خطوط تأیید شد: `retrieval-target-types.ts` (`34 ≤ 37`)، `past-perfect-tense-review.ts` (`77 ≤ 155`)، `retrieval-past-perfect.ts` (`135 ≤ 160`)، `retrieval-grade-12.ts` (`32 ≤ 36`)، `past-perfect-retrieval.test.ts` (`99 ≤ 165`).
  - هر ۴ تشخیص‌گر خطا (`detectReversedBeforeAfter`, `detectPresentPerfectInPastContext`, `detectHadWithoutPastContext`, `detectPastPerfectPassiveError`) و هر ۹ چک ساختاری ۳ محور بازیابی در `past-perfect-retrieval.test.ts` با موفقیت `4/4` پاس شدند؛ `tsc --noEmit` و `eslint` با `0` خطا.

---

### قدم ۲: ماژول‌های ۷گانهٔ محتوای `grade-12:g12-3-1`، ثبت در `grade-12-topics.ts` و انتقال ۲۷ تست پیشین به `grade-12:g12-3-2`
- **وضعیت:** تکمیل شد ✅
- **هدف و معیار پذیرش:** پوشش ۹ تست عینی درس ۳ و شهریور ۱۴۰۱، حذف و قفل خطای چاپی `L45` (`had taken her the medicine`)، ۲ چرخهٔ ۶مرحله‌ای (`since/while` و `passive-question`)، بازآموزی ۳شاخه‌ای خط زمان + جدول ۴سطری خالص LTR، و قبولی کامل نشست آموزشی در `g12-3-1.test.ts`.
- **نتیجهٔ ممیزی قدم ۲:**
  - سقف خطوط تمام ۸ فایل تأیید شد: `grade-12-topics.ts` (`13 ≤ 15`)، `g12-3-1-special-case-since-while.ts` (`116 ≤ 145`)، `g12-3-1-special-case-passive-question.ts` (`116 ≤ 145`)، `g12-3-1-rules.ts` (`113 ≤ 175`)، `g12-3-1-items-core.ts` (`98 ≤ 145`)، `g12-3-1-items-advanced.ts` (`113 ≤ 145`)، `g12-3-1-extra-items.ts` (`80 ≤ 130`)، `g12-3-1.ts` (`108 ≤ 175`)، `g12-3-1.test.ts` (`173 ≤ 185`).
  - تطابق عینی **۱۱ تست واقعی منبع** (`۱۰` تست از `QUESTIONS_LESSON_3` + `۱` تست شهریور ۱۴۰۱ از `QUESTIONS_COMPREHENSIVE`) و حذف کامل رشتهٔ خطادار `her the medicine` (خط ۴۵) با تست خودکار قفل شد.
  - سنتینل مبحث ثبت‌نشده در هر ۲۷ تست مبحث پیشین به `grade-12:g12-3-2` منتقل شد و تعداد کل مباحث رجیستری به **۲۸** رسید.

---

### قدم ۳: توسعهٔ گارد استور پایه دوازدهم (`grade-12-studio-guard.test.ts`) و انتقال خط ۱۶ گارد پایه یازدهم
- **وضعیت:** تکمیل شد ✅
- **هدف و معیار پذیرش:** ایزولاسیون هم‌زمان هر ۸ مبحث فعال پایه دوازدهم (`g12-1-1` تا `g12-3-1`)، عدم ثبت `grade-12:g12-3-2`، گارد سقف خطوط و خلوص TypeScript برای کل ۱۲ فایل جدید (شامل `grammar-lesson-3-past-perfect.ts`)، و قبولی ۱۰۰٪ کل تست‌های واحد + `tsc --noEmit` + `eslint`.
- **نتیجهٔ ممیزی قدم ۳:**
  - `grade-11-studio-guard.test.ts` (`136 ≤ 165` خط) به `grade-12:g12-3-2` منتقل شد و `grade-12-studio-guard.test.ts` (`122 ≤ 170` خط) ایزولاسیون هم‌زمان هر ۸ مبحث پایه دوازدهم و گارد سقف خطوط/خلوص کل ۱۲ فایل جدید را پوشش داد.
  - کل مجموعهٔ تست واحد: **`296 / 296` PASS (`0` fail)**؛ `tsc --noEmit` با کد `0`؛ `eslint` روی تمام فایل‌های ایجاد و ویرایش‌شده با `0` خطا و `0` هشدار.

---

### قدم ۴: ممیزی زندهٔ مرورگر کرومیوم (روشن/تیره/تب درس ۳/موبایل/ایزولاسیون `grade-7`)، تیک سند جامع و تأیید نهایی
- **وضعیت:** تکمیل شد ✅
- **هدف و معیار پذیرش:** تأیید زندهٔ نمایش درسنامه و تمرین `g12-3-1` هم در استودیو گرامر (`/?book=grade-12&view=grammar`) و هم در تب گرامر درس ۳ (`/?book=grade-12&view=chapter&lesson=3`)، فعال‌سازی بازآموزی خط زمان، تکمیل هر دو مورد ویژه (همراه با گام ۵ راهنما)، عبور از ۳ محور بازیابی، ماندگاری پس از بارگذاری مجدد (`تمرین: ۱ / ۸`)، `0px` سرریز افقی و LTR در دسکتاپ روشن/تیره و موبایل، و تیک ردیف `g12-3-1` در `grammar-teaching-system-master-plan.md`.
- **نتیجهٔ ممیزی قدم ۴:**
  - **ممیزی زندهٔ کرومیوم (Playwright — ۵ سناریو + بازبینی دیداری اسکرین‌شات‌ها):**
    1. **ایزولاسیون کتاب ثبت‌نشده (`grade-7`):** `g7StageBar: 0` (هیچ دکمه/نوار تمرین روی پایه هفتم رندر نشد).
    2. **دسکتاپ روشن (`1280×800`) — مسیر کامل آموزشی:** تشخیصی ۳سؤالی ← `q1..q5` ← فعال‌سازی بازآموزی خط زمان روی `q6` با ۲ خطای هم‌کد (`remVisible: true`) ← ۲ تمرین تقویتی + `q6..q10` (شامل مرتب‌سازی+استدلال `Why had the doctor been called...?`) ← مورد ویژه ۱ با آزمایش گام ۵ بازیابی از خطا (`step5Visible: true`) ← مورد ویژه ۲ ← بازیابی آفلاین ۳محوره (`retCount: 3`, `retrievalPassed: true`) ← بارگذاری مجدد با ماندگاری کامل (`masteredVisible: true`, نمایش `تمرین: ۱ / ۸` در سایدبار).
    3. **دسکتاپ تیره (`1280×800`):** کنتراست، خوانایی، چیپ‌های فرمول و چیدمان کاملاً سالم (`overflowX: 0, maxLtrOverflow: 0`).
    4. **تب گرامر فصل ۳ (`/?book=grade-12&view=chapter&lesson=3`):** درسنامهٔ `g12-3-1` و دکمهٔ «شروع تمرین هدفمند» در تب گرامر درس `Renewable Energy` فعال و بی‌نقص (`ch3HasTopic: true`, `overflowX: 0, maxLtrOverflow: 0`).
    5. **موبایل روشن (`390×844`):** کشوی موبایل و صفحهٔ درسنامه بدون سرریز (`mobileHasTopic: true`, `overflowX: 0, maxLtrOverflow: 0`)، و **`errors: []`** (۰ خطای کنسول و ۰ `pageerror`).
  - ردیف `g12-3-1` در `grammar-teaching-system-master-plan.md` (خط ۱۸۱) با `- [x]` تیک خورد و اسکرین‌شات‌های موقت پاک‌سازی شدند.
