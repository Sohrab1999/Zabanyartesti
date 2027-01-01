# نقشهٔ راه اجرایی مبحث `[l3-g2]` — ضمایر انعکاسی و تأکیدی (`Reflexive & Emphatic Pronouns`)

> **پایه / کتاب / درس:** پایه دهم · `vision-one` (Vision 1) · درس ۳ (`The Value of Knowledge`)  
> **شناسهٔ مبحث:** `l3-g2` (کلید سراسری رجیستری: `vision-one:l3-g2`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۵ (`2026-12-06`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md)  
> - [`../grade-10-vision-one__r1_to_l4-g3.md`](../grade-10-vision-one__r1_to_l4-g3.md) *(خطوط ۴۸۵ تا ۵۶۶)*  
> - [`../grammar-roadmap-grade-10-vision-one.md`](../grammar-roadmap-grade-10-vision-one.md) *(بخش ۲ — مبحث ۵)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** موتور تمرین، نمودار تصمیم‌گیری ۳شاخه‌ای بازآموزی، چندچرخهٔ مورد ویژه، استور و UI ساخته‌شده در [`./r1-present-simple-continuous-execution-roadmap.md`](./r1-present-simple-continuous-execution-roadmap.md) (`۶ / ۶`)، [`./r2-simple-past-execution-roadmap.md`](./r2-simple-past-execution-roadmap.md) (`۴ / ۴`)، [`./l1-g1-simple-future-execution-roadmap.md`](./l1-g1-simple-future-execution-roadmap.md) (`۴ / ۴`)، [`./l1-g2-nouns-plurals-determiners-execution-roadmap.md`](./l1-g2-nouns-plurals-determiners-execution-roadmap.md) (`۴ / ۴`)، [`./l2-g1-adjectives-comparative-superlative-execution-roadmap.md`](./l2-g1-adjectives-comparative-superlative-execution-roadmap.md) (`۴ / ۴`) و [`./l3-g1-past-continuous-execution-roadmap.md`](./l3-g1-past-continuous-execution-roadmap.md) (`۴ / ۴`)  
> **وضعیت اجرا:** تکمیل‌شده (`۴ / ۴` قدم تکمیل‌شده ✅)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
2. **دست‌نخوردگی کامل منابع کتاب:** فایل‌های `src/data/vision-one/grammar.ts` (خطوط ۲۵۷–۲۸۱)، `src/data/vision-one/book-meta.ts` و `src/data/vision-one/questions-grammar-lessons.ts` (درس ۳، خطوط ۶۳–۶۸) به هیچ وجه تغییر داده نمی‌شوند.
3. **مدیریت شفاف ۳ نکتهٔ ثبت‌شده در منبع درس ۳ (`l3-g2`):**
   - **مرز دقیق تست‌های درس ۳ در `questions-grammar-lessons.ts`:** از ۲۰ تست درس ۳، دقیقاً **۶ تست (خطوط ۶۳–۶۸)** متعلق به `l3-g2` هستند (`Let's ... ourselves`، `Sara and Mina ... by themselves`، `Maryam and I ... ourselves`، `Pari's father ... himself`، `my little brother ... by himself` و `you and your classmates ... by yourselves`). خطوط ۵۱–۶۲ متعلق به `l3-g1` و خطوط ۶۹–۷۰ متعلق به `l3-g3` هستند و وارد بستهٔ `v1-l3-g2` نمی‌شوند.
   - **نبود بلوک `examples` مستقل در `grammar.ts`:** در `grammar.ts` خطوط ۲۵۷–۲۸۱ فقط ۱ جدول ۸ ضمیر (`myself..themselves`) و ۱ بلوک `note` (خط ۲۷۸) وجود دارد که ۳ جملهٔ مثال درون آن قرار گرفته‌اند (`They themselves cleaned the room.`، `I saw myself in the mirror.` و `They divided the money among them.`). در بستهٔ محتوا این ۳ جمله دقیقاً با `origin: "textbook"` ثبت می‌شوند و ۴ مثال تکمیلی سند بالادستی (پوشش‌دهندهٔ `Let's ... ourselves`، `by herself`، خطاب جمع `Boys, ... yourselves` و `each other`) با برچسب شفاف `origin: "supplementary"` جدا می‌شوند.
   - **دقت آموزشی در نکتهٔ ۵ منبع (`among them` در برابر `behind him / beside her`):** جملهٔ `They divided the money among them.` عیناً طبق نص صریح نکتهٔ ۵ منبع (خط ۲۷۸) در مثال‌های منبع و مقایسهٔ آموزشی آموزش داده می‌شود، و در تمرین‌های سنجش/تثبیت از مثال‌های کاملاً غیرمناقشه‌برانگیز مکانی (`behind him` و `beside her`) نیز استفاده می‌شود تا هیچ ابهام زبانی برای دانش‌آموز پیش نیاید.
4. **بهره‌برداری بدون تغییر از زیرساخت UI موجود (Zero UI Churn) + انضباط خالص LTR:**
   - هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع (۱. `Let's` همیشه با `ourselves`، و ۲. ضمیر مفعولی بعد از حرف اضافهٔ مکان + تقابل `themselves` با `each other`) مستقیماً روی موتور آمادهٔ `specialCases` و `SpecialCaseCycle` اجرا می‌شوند.
   - کارت بازآموزی (`RemediationCard`) از پیش هر دو بخش `decisionBranches` (۳ شاخهٔ تصمیم: فاعل مرکب/ملکی، `Let's` و خطاب مفرد/جمع، و حرف اضافهٔ مکان در برابر `each other`) و `comparisonRows` (جدول ۸ ضمیر استاندارد مفرد `-self` / جمع `-selves`، نگاشت فاعل‌های مرکب/ملکی `Pari's father = he → himself` و `Maryam and I = we → ourselves`، و تقابل نقش انعکاسی/تأکیدی با مکان و `each other`) را پشتیبانی می‌کند؛ بنابراین هیچ تغییری در کامپوننت‌های UI لازم نیست.
   - **قانون خلوص LTR:** تمام فیلدهای `choiceEn`، `leftFormulaEn` و `rightFormulaEn` در `v1-l3-g2-rules.ts` باید فقط شامل فرمول‌های خالص انگلیسی/ASCII (بدون کاراکتر فارسی درون کادر `dir="ltr"`) باشند تا هیچ تداخل نمایشی RTL/LTR ایجاد نشود.
5. **پوشش کامل ۵ کد خطای اختصاصی + تشخیص صریح صورت‌های جعلی + تفکیک خطای املایی:**
   - تمام ۵ کد خطای سند بالادستی در `v1-l3-g2-rules.ts` با نردبان ۳پله‌ای پیاده‌سازی می‌شوند.
   - صورت‌های غیراستاندارد (`hisself`, `theirselves`, `ourself`, `meself`, `herselfs`, `himselfs`, `myselves`, `themself`) صریحاً به کد `l3g2-nonstandard-form` نگاشت می‌شوند تا با لغزش املایی معمولی اشتباه گرفته نشوند؛ در عوض لغزش‌های املایی واقعی (مانند `ourselvs` یا `themsleves` یا `himslef`) در مسیر جداگانهٔ `spelling-mistake` قرار می‌گیرند.
   - پاسخ‌های معادل طبیعی (مانند پذیرش `each other` و `one another` در جای‌خالی عمل متقابل، و پذیرش با/بدون نقطهٔ انتهایی در مرتب‌سازی) پذیرفته می‌شوند.
6. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام):** هیچ فایل جدید یا ویرایش‌شده‌ای نباید از `۱۹۰` خط خام (`content.split("\n").length`) عبور کند (حاشیهٔ امن زیر سقف `۲۰۰` خط).
7. **استقلال پیشرفت و مبحث ثبت‌نشدهٔ بعدی:** پیشرفت تمرین `vision-one:l3-g2` در `practiceProgressByBook["vision-one"]["l3-g2"]` مستقل از `r1`، `r2`، `l1-g1`، `l1-g2`، `l2-g1`، `l3-g1` و `completedByBook` ذخیره می‌شود، و مبحث ثبت‌نشدهٔ بعدی (`#grammar-l3-g3`) رفتار پیشین خود را بدون تغییر حفظ می‌کند.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
├── lib/grammar-practice/
│   ├── module-types.ts                                  (قدم ۱ — ویرایش کمینه: افزودن ۲ حالت reflexive-* در RetrievalTargetTense)
│   ├── retrieval-reflexive.ts                           (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲جمله‌ای by + ضمیر انعکاسی و Let's ... ourselves)
│   ├── retrieval-checker.ts                             (قدم ۱ — ویرایش کمینه: دیسپچ حالت‌های reflexive-* به retrieval-reflexive.ts)
│   ├── registry.ts                                      (قدم ۲ — ویرایش کمینه: ثبت V1_L3_G2_TOPIC با کلید vision-one:l3-g2)
│   ├── topics/
│   │   ├── v1-l3-g2-special-cases.ts                    (قدم ۲ — ایجاد: ۲ چرخهٔ ۶مرحله‌ای منبع — ۱) Let's → ourselves و ۲) حرف اضافهٔ مکان + each other)
│   │   ├── v1-l3-g2-rules.ts                            (قدم ۲ — ایجاد: ۵ کد خطای l3-g2، نردبان ۳پله‌ای، نمودار ۳شاخه‌ای و جدول بازآموزی ۸ ضمیر)
│   │   ├── v1-l3-g2-items.ts                            (قدم ۲ — ایجاد: ۸ تمرین اصلی ساده/متوسط/دشوار در ۳ قالب + استدلال و اطمینان + نقش انعکاسی/تأکیدی)
│   │   ├── v1-l3-g2-extra-items.ts                      (قدم ۲ — ایجاد: ۲ تمرین تقویتی پس از بازآموزی + ۲ تمرین انتقالی پس از پلهٔ ۳)
│   │   └── v1-l3-g2.ts                                  (قدم ۲ — ایجاد: متادیتا، تشخیصی ۲سؤالی، ۳ مثال note منبع + ۴ تکمیلی، بازیابی ۲جمله‌ای)
│   └── __tests__/
│       ├── reflexive-retrieval.test.ts                  (قدم ۱ — ایجاد: تست بررسی‌کنندهٔ بازیابی ۲جمله‌ای l3-g2 و کنترل سقف ≤۱۹۰ خط)
│       ├── v1-l3-g2.test.ts                             (قدم ۲ — ایجاد: تست جامع تمرین‌ها، ۵ کد خطا، صورت‌های جعلی، هر ۲ استثنا، ۳ قالب و سقف ≤۱۹۰ خط)
│       ├── v1-r1.test.ts                                (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l3-g2 به l3-g3)
│       ├── v1-r2.test.ts                                (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l3-g2 به l3-g3)
│       ├── v1-l1-g1.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l3-g2 به l3-g3)
│       ├── v1-l1-g2.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l3-g2 به l3-g3)
│       ├── v1-l2-g1.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l3-g2 به l3-g3)
│       └── v1-l3-g1.test.ts                             (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l3-g2 به l3-g3)
│
└── lib/grammar-studio-upgrade.test.ts                   (قدم ۳ — ویرایش کمینه: افزودن فایل‌های l3-g2 به کنترل سقف خطوط و تست استقلال استور)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۲جمله‌ای ضمایر انعکاسی (`by-self / lets-ourselves`) | Domain / Pure Logic | `retrieval-reflexive.ts`، ویرایش کمینهٔ `module-types.ts` و `retrieval-checker.ts` + تست واحد | زیرساخت `r1..l3-g1` | انجام شد ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `vision-one:l3-g2` و ثبت در رجیستری | Content / Data | `v1-l3-g2-special-cases.ts`, `rules`, `items`, `extra-items`, `v1-l3-g2.ts`, ثبت در `registry.ts` + تست واحد | قدم ۱ | انجام شد ✅ |
| **قدم ۳** | همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (بدون تغییر UI) | Integration / Guard | ویرایش کمینهٔ `grammar-studio-upgrade.test.ts` (و بررسی نبود رگرسیون در UI) | قدم ۱ و ۲ | انجام شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره و موبایل) و بستن دروازه‌های کیفیت | QA / Verification | ممیزی زنده روی `#grammar-l3-g2` و `#grammar-l3-g3`، RTL/LTR، Lint/Build، تست‌ها و ثبت پوشش در سند جامع | قدم ۳ | انجام شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۲جمله‌ای ضمایر انعکاسی (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `vision-one:l3-g2` و ثبت در رجیستری (`Content & Registry`)
- [x] **قدم ۳:** همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۲جمله‌ای ضمایر انعکاسی (`Domain Extensions`)

**هدف:** افزودن بررسی‌کنندهٔ کاملاً قاعده‌محور، آفلاین و سازگار با گذشته برای تمرین بازیابی ۲جمله‌ای مبحث `vision-one:l3-g2` (جملهٔ ۱: یک جملهٔ کامل با ساختار `by + ضمیر انعکاسی استاندارد` به معنای «به‌تنهایی» و تطابق فاعل با ضمیر، جملهٔ ۲: یک جمله با `Let's ... ourselves` و نبود صورت‌های جعلی مانند `ourself / hisself / theirselves`) بدون هیچ وابستگی به React/DOM یا تغییر در رفتار مباحث پیشین (`r1` تا `l3-g1`).

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/module-types.ts` *(سقف ≤ ۱۱۵ خط؛ کنونی `109` خط)*
  - گسترش `RetrievalTargetTense` با دو مقدار جدید:
    `"reflexive-by-self" | "reflexive-lets-ourselves"`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-reflexive.ts` *(سقف ≤ ۱۷۵ خط؛ کنونی `132` خط)*
  - تابع خالص `checkReflexiveRetrievalSentence(sentence, lower, field, disclaimerFa)`:
    1. **ثابت‌ها و چک‌های مشترک ساختاری:**
       - فهرست ۸ ضمیر استاندارد (`myself, yourself, himself, herself, itself, ourselves, yourselves, themselves`).
       - تشخیص صریح صورت‌های غیراستاندارد (`hisself`, `theirselves`, `ourself`, `meself`, `herselfs`, `himselfs`, `myselves`, `themself`) با راهنمای دقیق فارسی.
       - تشخیص تطابق فاعل‌های واضح با ضمیر انعکاسی (مثلاً `i → myself`، `he → himself`، `she → herself`، `it → itself`، `we / ... and i → ourselves`، `they → themselves`، `you → yourself/yourselves`).
    2. **`reflexive-by-self` (جمله با `by + ضمیر انعکاسی` به معنای «به‌تنهایی»):**
       - چک ۱: وجود الگوی کامل `by + <ضمیر انعکاسی استاندارد>` (مانند `by myself`, `by herself`, `by themselves`) و یادآوری دقیق اگر فقط ضمیر انعکاسی بدون `by` یا فقط `by + ضمیر مفعولی` (`by him / by me`) آمده باشد.
       - چک ۲: تطابق فاعل آغاز جمله با ضمیر انعکاسی به‌کاررفته (تشخیص ناسازگاری‌های واضح مانند `She ... by himself` یا `We ... by myself` یا `Maryam and I ... by myself`).
       - چک ۳: نبود صورت غیراستاندارد (`hisself`, `theirselves`, `ourself`, `meself`) و داشتن حداقل یک جملهٔ کاملِ دارای فعل (حداقل ۴ واژه).
    3. **`reflexive-lets-ourselves` (جمله با `Let's ... ourselves`):**
       - چک ۱: شروع جمله با `Let's` (یا `Let us` با پذیرش هر دو آپاستروف استاندارد و تایپوگرافی `’`).
       - چک ۲: وجود دقیق ضمیر `ourselves` (و هشدار آموزشی مشخص در صورت نوشتن `myself`، `yourselves`، `themselves` یا صورت جعلی `ourself`).
       - چک ۳: وجود فعل ساده پس از `Let's` (حداقل ۴ واژه) و نبود صورت‌های غیراستاندارد.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-checker.ts` *(سقف ≤ ۱۸۵ خط؛ کنونی `173` خط)*
  - دیسپچ `field.targetTense.startsWith("reflexive-")` به `checkReflexiveRetrievalSentence` بدون هیچ تغییری در منطق `r1` تا `l3-g1`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/reflexive-retrieval.test.ts` *(سقف ≤ ۱۵۰ خط؛ کنونی `127` خط)*
  - آزمون هر ۲ حالت بازیابی برای جملات درست (`She made this cake by herself.`، `Maryam and I cleaned the room by ourselves.`، `Let's clean the room ourselves.`، `Let's paint the walls by ourselves.`) و خطاهای هدف (`hisself / theirselves / ourself`، حذف `by` در جملهٔ اول، ناسازگاری `She made this cake by himself.`، نوشتن `Let's clean the room myself.` یا `Let's clean the room ourself.`) + کنترل سقف `≤ ۱۹۰` خط و نبود ایمپورت React/DOM در فایل‌های غیرتستی.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین و تست جدید `reflexive-retrieval.test.ts` ۱۰۰٪ سبز شوند.
- [x] تمام فایل‌های ایجاد/ویرایش‌شده `≤ ۱۹۰` خط خام و بدون ایمپورت React/DOM باشند، و `compile_applet` + `lint_applet` بدون خطا عبور کنند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۱ (`2026-12-06`):**  
> - **تست‌های واحد:** `۸۰ / ۸۰` آزمون در تمام `۱۴` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`) ۱۰۰٪ سبز (`۶` تست جدید در `reflexive-retrieval.test.ts` شامل حالت‌های درست و خطاهای هدف `by + reflexive` و `Let's ... ourselves`، صورت‌های جعلی، فاعل‌های مرکب/ملکی و عدم رگرسیون روی مباحث پیشین).  
> - **کنترل سقف خطوط خام (`split("\n").length`) و جداسازی لایه‌ها (بدون React/DOM):**  
>   - `src/lib/grammar-practice/module-types.ts`: `۱۰۹` خط *(≤ ۱۱۵)*  
>   - `src/lib/grammar-practice/retrieval-reflexive.ts`: `۱۳۲` خط *(≤ ۱۷۵)*  
>   - `src/lib/grammar-practice/retrieval-checker.ts`: `۱۷۳` خط *(≤ ۱۸۵)*  
>   - `src/lib/grammar-practice/__tests__/reflexive-retrieval.test.ts`: `۱۲۷` خط *(≤ ۱۵۰)*  
> - **بیلد و لینت:** `compile_applet` موفق و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار.  
> - **عدم رگرسیون و دست‌نخوردگی منابع:** هیچ تغییری در `src/data/vision-one/*` و `src/components/book/grammar/*` داده نشد و منطق بازیابی مباحث `r1` تا `l3-g1` بدون تغییر حفظ شد.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `vision-one:l3-g2` و ثبت در رجیستری (`Content & Registry`)

**هدف:** تدوین کامل محتوای آموزشی مبحث `vision-one:l3-g2` شامل هر ۵ کد خطای اختصاصی با نردبان ۳پله‌ای، نمودار تصمیم‌گیری ۳شاخه‌ای و جدول بازآموزی ۸ ضمیر استاندارد + فاعل‌های مرکب/ملکی (با فرمول‌های خالص LTR)، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع، ۸ تمرین درجه‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش کامل هر ۶ تست واقعی درس ۳ (خطوط ۶۳–۶۸) و نقش انعکاسی/تأکیدی، تمرین‌های تقویتی/انتقالی و بازیابی ۲جمله‌ای، و ثبت در `registry.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l3-g2-special-cases.ts` *(سقف ≤ ۱۸۵ خط؛ کنونی `179` خط)*
  - صادرات `V1_L3_G2_SPECIAL_CASES` شامل ۲ چرخهٔ ۶مرحله‌ای متوالی مطابق سند بالادستی:
    1. **مورد ویژهٔ ۱ (`v1-l3-g2-sc-lets-ourselves` — نکتهٔ ۲ خط ۲۷۸ و تست خط ۶۳):** `Let's` همیشه با `ourselves`:
       - گام ۱–۲: قاعدهٔ عمومی (ضمیر انعکاسی/تأکیدی با فاعل جمله مطابقت دارد) ↔ شرط ویژهٔ منبع (`Let's` مخفف `Let us` است؛ پس در جملاتی که با `Let's` شروع می‌شوند همواره از `ourselves` استفاده می‌کنیم، نه `myself` یا `yourselves` یا `ourself`).
       - گام ۳ (`generalLabelFa: "جملهٔ امری خطاب به تو / شما:"`، `specialLabelFa: "جملهٔ پیشنهادی با Let's (= Let us):"`):
         - `Clean the room yourself!` ↔ `Let's clean the room ourselves.` *(مقایسهٔ کلیدی سند بالادستی)*
         - `Boys, please do the homework yourselves.` ↔ `Let's clean all the building ourselves.` *(تکمیلی + تست خط ۶۳ منبع)*
       - گام ۴ (تشخیص — `mcq` دقیق سند بالادستی): `Let's fix the bicycle ___.` ← گزینهٔ درست `ourselves` (دام `ourself` ← `l3g2-nonstandard-form`، دام `yourselves` ← `l3g2-singular-vs-plural-you`، دام `themselves` ← `l3g2-subject-pronoun-mismatch`).
       - گام ۵ (راهنمای متمرکز): `Let's = Let us` (ما = جمع اول شخص) ← ضمیر متناظر همیشه `ourselves` با پسوند `-selves` است.
       - گام ۶ (۲ تمرین تثبیت در بافت تازه — `fill-blank` مطابق سند بالادستی):
         - `v1-l3-g2-sc1-c1`: `Boys, enjoy ___ at the party!` ← `yourselves` (`yourself` ← `l3g2-singular-vs-plural-you`، `themselves` / `ourselves` ← `l3g2-subject-pronoun-mismatch`، `your self` / `yourselvs` ← تفکیک املایی یا نگاشت دقیق).
         - `v1-l3-g2-sc1-c2`: `Let's enjoy ___ on this weekend trip!` ← `ourselves` (`ourself` ← `l3g2-nonstandard-form`، `myself` / `yourselves` / `themselves` ← `l3g2-subject-pronoun-mismatch`).
    2. **مورد ویژهٔ ۲ (`v1-l3-g2-sc-place-and-each-other` — نکته‌های ۵ و ۷ خط ۲۷۸):** ضمیر مفعولی بعد از حرف اضافهٔ مکان (`among them`, `behind him`, `beside her`) + تقابل `themselves` با `each other / one another`:
       - گام ۱–۲: قاعدهٔ عمومی (وقتی فاعل و مفعول یک نفر/گروه باشند از ضمیر انعکاسی استفاده می‌کنیم) ↔ شرط استثنای منبع (پس از حروف اضافهٔ مکان مانند `among, behind, beside, near` از **ضمیر مفعولی** استفاده می‌کنیم نه انعکاسی؛ و وقتی عمل **متقابل** بین دو یا چند نفر باشد به معنای «همدیگر»، از `each other / one another` استفاده می‌کنیم نه `themselves`).
       - گام ۳ (`generalLabelFa: "بازگشتی به خود (انعکاسی):"`، `specialLabelFa: "حرف اضافهٔ مکان (مفعولی) / متقابل (همدیگر):"`):
         - `I saw myself in the mirror.` ↔ `They divided the money among them.` *(منبع — خط ۲۷۸)*
         - `They blamed themselves.` ↔ `They blamed each other.` *(مقایسهٔ کلیدی سند بالادستی)*
         - `He looked at himself in the mirror.` ↔ `He saw a shadow behind him.` *(تکمیلی غیرمناقشه‌برانگیز مکانی)*
       - گام ۴ (تشخیص — `mcq` دقیق سند بالادستی): `He saw a shadow behind ___.` ← گزینهٔ درست `him` (دام `himself` ← `l3g2-reflexive-after-place-prep`، دام `hisself` ← `l3g2-nonstandard-form`، دام `each other` ← `l3g2-reflexive-vs-each-other`).
       - گام ۵ (راهنمای متمرکز): `behind` یک حرف اضافهٔ مکان است؛ طبق نکتهٔ ۵ منبع پس از حروف اضافهٔ مکان ضمیر مفعولی (`him`) می‌آید نه انعکاسی (`himself`).
       - گام ۶ (۲ تمرین تثبیت در بافت تازه — `fill-blank` مطابق سند بالادستی):
         - `v1-l3-g2-sc2-c1`: `Sara and Mina looked at ___ (themselves / each other) and smiled.` ← پذیرش `each other` و `one another` (`themselves` / `herself` ← `l3g2-reflexive-vs-each-other`، `theirselves` ← `l3g2-nonstandard-form`).
         - `v1-l3-g2-sc2-c2`: `She put the bag beside ___ (her / herself).` ← `her` (`herself` ← `l3g2-reflexive-after-place-prep`، `herselfs` ← `l3g2-nonstandard-form`، `each other` ← `l3g2-reflexive-vs-each-other`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l3-g2-rules.ts` *(سقف ≤ ۱۷۵ خط؛ کنونی `115` خط)*
  - هر ۵ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای:
    1. `l3g2-nonstandard-form`: نوشتن صورت‌های غیراستاندارد (`hisself`, `theirselves`, `ourself`, `meself`, `herselfs`, `himselfs`, `myselves`, `themself`).
    2. `l3g2-subject-pronoun-mismatch`: عدم تطابق با فاعل مرکب یا ملکی (`Maryam and I → myself` به‌جای `ourselves`؛ `Pari's father → herself` به‌جای `himself`؛ `Sara and Mina → herself` به‌جای `themselves`).
    3. `l3g2-singular-vs-plural-you`: اشتباه میان `yourself` (مفرد) و `yourselves` (جمع) در خطاب جمع (`Boys`, `you and your classmates`) یا مفرد.
    4. `l3g2-reflexive-after-place-prep`: آوردن ضمیر انعکاسی پس از حرف اضافهٔ مکان (`among, behind, beside, near`) به‌جای ضمیر مفعولی (`him, her, them`).
    5. `l3g2-reflexive-vs-each-other`: خلط «خودشان» (`themselves`) با عمل متقابل «همدیگر» (`each other / one another`).
  - تعریف `V1_L3_G2_REMEDIATION` (`triggerAfterConsecutive: 2`):
    - **`decisionBranches` (۳ شاخهٔ تصمیم — همهٔ `choiceEn` خالص LTR بدون کاراکتر فارسی):**
      1. `۱. فاعل مرکب یا ملکی (ابتدا به ضمیر ساده تبدیل کن)`: `Pari's father (= he) -> himself | Maryam and I (= we) -> ourselves` — نشانه: هستهٔ کل فاعل، نه اسم اولِ مالکیت یا فقط `I` — مثال: `Maryam and I washed all the dishes ourselves.`
      2. `۲. جمله با Let's یا خطاب مفرد/جمع`: `Let's -> ourselves | 1 person -> yourself | 2+ -> yourselves` — نشانه: `Let's (= Let us)` یا مخاطب جمع (`Boys / you and your classmates`) — مثال: `Let's clean all the building ourselves.`
      3. `۳. حرف اضافهٔ مکان در برابر عمل متقابل`: `behind / beside / among + him/her/them | mutual -> each other` — نشانه: مکان = مفعولی؛ «همدیگر» = `each other` — مثال: `They divided the money among them.`
    - **`comparisonRows` (۳ ردیف مقایسه‌ای با فرمول‌های خالص LTR):**
      1. جدول ۸ ضمیر استاندارد (مفرد `-self` در برابر جمع `-selves` و منع صورت‌های جعلی): `myself / yourself / himself / herself / itself` ↔ `ourselves / yourselves / themselves (NO hisself / theirselves / ourself)`.
      2. نقش انعکاسی (حذف‌ناشدنی) در برابر نقش تأکیدی (حذف‌پذیر) و `by + ضمیر`: `I saw myself in the mirror.` ↔ `They themselves cleaned the room. / She made it by herself.`.
      3. بازگشتی (`themselves`) در برابر حرف اضافهٔ مکان (`them`) و متقابل (`each other`): `They looked at themselves in the mirror.` ↔ `among them / behind him | Ali and Reza help each other.`.
    - **`reinforcementItemIds`:** `["v1-l3-g2-ref-1", "v1-l3-g2-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l3-g2-items.ts` *(سقف ≤ ۱۸۵ خط؛ کنونی `179` خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش همهٔ ۶ تست واقعی درس ۳ (خطوط ۶۳–۶۸):**
    1. `v1-l3-g2-q1` (`easy` · `mcq` · `textbook` درس ۳ خط ۶۷): `Every morning my little brother washes his face and brushes his teeth by ___.` ← `himself` (`herself` و `myself` ← `l3g2-subject-pronoun-mismatch`، `yourself` ← `l3g2-singular-vs-plural-you`).
    2. `v1-l3-g2-q2` (`easy` · `mcq` · `textbook` درس ۳ خط ۶۴): `Sara and Mina made the house tidy by ___.` ← `themselves` (`herself` و `ourselves` ← `l3g2-subject-pronoun-mismatch`، `yourselves` ← `l3g2-singular-vs-plural-you`).
    3. `v1-l3-g2-q3` (`easy` · `mcq` · `textbook` درس ۳ خط ۶۳): `Let's clean all the building ___. It's important to help each other.` ← `ourselves` (`by myself` و `themselves` ← `l3g2-subject-pronoun-mismatch`، `yourselves` ← `l3g2-singular-vs-plural-you`).
    4. `v1-l3-g2-q4` (`medium` · `fill-blank` · `textbook` درس ۳ خط ۶۵): `Maryam and I washed all the dishes ___ last night.` ← `ourselves` (`ourself` ← `l3g2-nonstandard-form`، `myself` / `herself` / `themselves` ← `l3g2-subject-pronoun-mismatch`؛ لغزش املایی مانند `ourselvs` ← `spelling-mistake`).
    5. `v1-l3-g2-q5` (`medium` · `fill-blank` · `textbook` درس ۳ خط ۶۶): `Pari's father is going to repair his car ___ next week.` ← `himself` (`hisself` / `himselfs` ← `l3g2-nonstandard-form`، `herself` / `myself` / `ourselves` ← `l3g2-subject-pronoun-mismatch`؛ لغزش املایی `himslef` ← `spelling-mistake`) + **پرسش استدلال و اطمینان دقیق سند بالادستی:** «چرا در جملهٔ `Pari's father is going to repair his car himself next week.` ضمیر `himself` را انتخاب کردی نه `herself`؟ میزان اطمینانت چقدر است؟».
    6. `v1-l3-g2-q6` (`medium` · `fill-blank` · `textbook` درس ۳ خط ۶۸): `If you and your classmates can't do this exercise by ___, ask the teacher for help.` ← `yourselves` (`yourself` ← `l3g2-singular-vs-plural-you`، `theirselves` / `ourself` ← `l3g2-nonstandard-form`، `themselves` / `ourselves` ← `l3g2-subject-pronoun-mismatch`).
    7. `v1-l3-g2-q7` (`hard` · `mcq` · `supplementary` — تشخیص دقیق نقش **انعکاسیِ حذف‌ناشدنی** در برابر **تأکیدیِ حذف‌پذیر** طبق خلاصه و نکات ۱ و ۴ خط ۲۷۸ منبع): `در کدام جمله ضمیر انعکاسی «حذف‌ناشدنی» (مفعول فعل) است؟` با گزینه‌ها: `I saw myself in the mirror.` (درست — مثال خط ۲۷۸ منبع)، `They themselves cleaned the room.` (تأکیدی — مثال خط ۲۷۸ منبع)، `Pari's father repaired the car himself.` (تأکیدی)، `She made this cake by herself.` (عبارت قیدی «به‌تنهایی»).
    8. `v1-l3-g2-q8` (`hard` · `word-order` · `textbook` بر پایهٔ مثال خط ۲۷۸ منبع): مرتب‌سازی `They themselves cleaned the room.` با بانک واژه `["cleaned", "They", "room.", "themselves", "the"]` (پذیرش با و بدون نقطهٔ انتهایی) + **پرسش استدلال و اطمینان:** «آیا اگر `themselves` را از جملهٔ `They themselves cleaned the room.` حذف کنیم، جمله هنوز از نظر دستوری درست می‌ماند؟ چرا؟ میزان اطمینانت چقدر است؟».
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l3-g2-extra-items.ts` *(سقف ≤ ۱۱۰ خط؛ کنونی `86` خط)*
  - **۲ تمرین تقویتی (Reinforcement) پس از بازآموزی:**
    - `v1-l3-g2-ref-1` (`mcq` · `supplementary` — تثبیت صورت استاندارد در برابر صورت جعلی و فاعل ملکی): `Ali's mother baked this delicious bread ___.` ← `herself` (`himself` ← `l3g2-subject-pronoun-mismatch`، `hisself` ← `l3g2-nonstandard-form`، `themselves` ← `l3g2-subject-pronoun-mismatch`).
    - `v1-l3-g2-ref-2` (`fill-blank` · `supplementary` — تثبیت فاعل مرکب + صورت جعلی `theirselves`): `Reza and Amir painted the classroom by ___.` ← `themselves` (`theirselves` / `themself` ← `l3g2-nonstandard-form`، `himself` / `ourselves` ← `l3g2-subject-pronoun-mismatch`).
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳:**
    - `v1-l3-g2-tr-1` (`mcq` · `textbook` بر پایهٔ نکتهٔ ۵ خط ۲۷۸ منبع): `They divided the money among ___.` ← `them` (`themselves` ← `l3g2-reflexive-after-place-prep`، `theirselves` ← `l3g2-nonstandard-form`، `each other` ← `l3g2-reflexive-vs-each-other`).
    - `v1-l3-g2-tr-2` (`mcq` · `supplementary` بر پایهٔ نکتهٔ ۷ خط ۲۷۸ منبع): `Ali and Reza are close friends; they always help ___.` ← `each other` (`themselves` ← `l3g2-reflexive-vs-each-other`، `theirselves` ← `l3g2-nonstandard-form`، `himself` ← `l3g2-subject-pronoun-mismatch`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l3-g2.ts` *(سقف ≤ ۱۵۰ خط؛ کنونی `129` خط)*
  - متادیتای کامل (`bookId: "vision-one"`, `lessonId: "l3-g2"`, `lessonNumber: 3`) و پیش‌نیازها (`g9-1-1` ضمایر فاعلی، `g9-6-1` ضمایر مفعولی).
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق سند بالادستی):
    1. برای فاعل‌های مرکب و ملکی `Maryam and I` و `Pari's father` کدام ضمیر فاعلی و کدام ضمیر انعکاسی متناظر است؟
    2. در جملهٔ `Let's clean the room ___.` چرا همیشه `ourselves` می‌آید؟
  - **۷ مثال با تفکیک شفاف `origin`:**
    - ۳ مثال دقیق منبع (برگرفته از متن `note` خط ۲۷۸، با توضیح شفاف نبود بلوک `examples` مستقل در `grammar.ts` — `origin: "textbook"`):
      - `They themselves cleaned the room.`
      - `I saw myself in the mirror.`
      - `They divided the money among them.`
    - ۴ مثال تکمیلی سند بالادستی (`origin: "supplementary"` — پوشش `Let's`، `by + ضمیر`، خطاب جمع و `each other`):
      - `Let's paint the room ourselves.`
      - `She made this cake by herself.`
      - `Boys, please do the homework yourselves.`
      - `Ali and Reza help each other.`
  - **راهنمای ایمن مسیر ابهام (`ambiguousFallbackFa`):** چک‌لیست ۳مرحله‌ای سند بالادستی: (۱) ابتدا کل فاعل جمله را به یک ضمیر فاعلی ساده (`I, you, he, she, it, we, they`) تبدیل کن (مثلاً `Pari's father = he` و `Maryam and I = we`)؛ (۲) مطمئن شو از صورت جعلی مثل `hisself / theirselves / ourself` استفاده نکرده‌ای؛ (۳) بررسی کن آیا حرف اضافهٔ مکان (`among, behind, beside, near` ← ضمیر مفعولی) یا معنای «همدیگر» (`each other`) در جمله وجود دارد یا نه.
  - **پیکربندی تمرین بازیابی بعدی (`retrievalPrompt` — ۲ جمله دقیقاً مطابق سند بالادستی):**
    1. `l3g2-ret-by-self` (`reflexive-by-self`): جملهٔ اول با ساختار `by + ضمیر انعکاسی` به معنای «به‌تنهایی» (مثلاً `She made this cake by herself.`).
    2. `l3g2-ret-lets` (`reflexive-lets-ourselves`): جملهٔ دوم با `Let's ... ourselves` (مثلاً `Let's paint the room ourselves.`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 5, minDistinctFormats: 3, requireSpecialCase: true }` (حداقل ۵ پاسخ درست از هر ۳ قالب `mcq`، `fill-blank` و `word-order` — فراتر از حداقل ۴ پاسخ و ۲ قالبِ سند بالادستی — به‌همراه عبور موفق از هر ۲ چرخهٔ مورد ویژه).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/registry.ts` *(سقف ≤ ۵۵ خط؛ کنونی `46` خط)*
  - ایمپورت و ثبت `V1_L3_G2_TOPIC` با کلید `vision-one:l3-g2`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/v1-l3-g2.test.ts` *(سقف ≤ ۱۸۵ خط؛ کنونی `178` خط)* + ویرایش کمینهٔ `v1-r1.test.ts`، `v1-r2.test.ts`، `v1-l1-g1.test.ts`، `v1-l1-g2.test.ts`، `v1-l2-g1.test.ts` و `v1-l3-g1.test.ts` *(به‌روزرسانی مبحث ثبت‌نشده از `l3-g2` به `l3-g3`)*
  - آزمون رجیستری، تطابق دقیق ۳ مثال منبعِ `note` خط ۲۷۸ و تفکیک ۴ مثال تکمیلی، هر ۵ کد خطا (از جمله تشخیص صریح صورت‌های جعلی `hisself / theirselves / ourself` به‌عنوان `l3g2-nonstandard-form` نه املایی)، پذیرش پاسخ‌های معادل (`each other / one another`، مرتب‌سازی با/بدون نقطه)، تفکیک لغزش املایی (`ourselvs` ← `spelling-mistake`)، فعال‌سازی بازآموزی ۳شاخه‌ای پس از ۲ خطای پیاپی، خلوص LTR تمام فرمول‌های بازآموزی، عبور متوالی از **هر ۲ چرخهٔ مورد ویژه** (اطمینان از `isComplete === false` پس از چرخهٔ اول)، معیار پایان ۳قالبی، تمرین بازیابی ۲جمله‌ای و کنترل خودکار سقف `≤ ۱۹۰` خط.

**معیار پذیرش قدم ۲:**
- [x] تمام ۱۵ فایل تست واحد در `src/lib/grammar-practice/__tests__/*.test.ts` و `grammar-studio-upgrade.test.ts` ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشته باشد و `src/data/vision-one/*` دست‌نخورده بماند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۲ (`2026-12-06`):**  
> - **تست‌های واحد:** `۸۵ / ۸۵` آزمون در تمام `۱۵` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`) ۱۰۰٪ سبز (`۵` تست جامع جدید در `v1-l3-g2.test.ts` شامل رجیستری و ایزوله‌بودن `l3-g3`، تطابق عین‌به‌عین ۳ مثال `note` خط ۲۷۸ منبع + ۴ مثال تکمیلی، هر ۵ کد خطا و تشخیص صریح صورت‌های جعلی `ourself / hisself / theirselves` جدا از `spelling-mistake`، پذیرش معادل‌های `each other / one another`، بازآموزی ۳شاخه‌ای با فرمول‌های خالص LTR، عبور از هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه و `isComplete === false` پس از چرخهٔ اول، تکمیل ۳قالبی و بازیابی ۲جمله‌ای).  
> - **کنترل سقف خطوط خام (`split("\n").length`) و جداسازی لایه‌ها (بدون React/DOM):**  
>   - `src/lib/grammar-practice/topics/v1-l3-g2-special-cases.ts`: `۱۷۹` خط *(≤ ۱۸۵)*  
>   - `src/lib/grammar-practice/topics/v1-l3-g2-rules.ts`: `۱۱۵` خط *(≤ ۱۷۵)*  
>   - `src/lib/grammar-practice/topics/v1-l3-g2-items.ts`: `۱۷۹` خط *(≤ ۱۸۵)*  
>   - `src/lib/grammar-practice/topics/v1-l3-g2-extra-items.ts`: `۸۶` خط *(≤ ۱۱۰)*  
>   - `src/lib/grammar-practice/topics/v1-l3-g2.ts`: `۱۲۹` خط *(≤ ۱۵۰)*  
>   - `src/lib/grammar-practice/registry.ts`: `۴۶` خط *(≤ ۵۵)*  
>   - `src/lib/grammar-practice/__tests__/v1-l3-g2.test.ts`: `۱۷۸` خط *(≤ ۱۸۵)*  
> - **بیلد و لینت:** `compile_applet` موفق و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار.  
> - **عدم رگرسیون و دست‌نخوردگی منابع:** هیچ تغییری در `src/data/vision-one/*` و `src/components/book/grammar/*` داده نشد و تمام تست‌های مباحث پیشین (`r1` تا `l3-g1`) با مبحث ثبت‌نشدهٔ `l3-g3` همگام‌سازی و تأیید شدند.

---

### قدم ۳: همگام‌سازی تست استقلال استور و دروازهٔ سقف خطوط استودیو گرامر (`Integration Guard`)

**هدف:** بدون نیاز به هیچ تغییر اضافی در لایهٔ UI (چون `RemediationCard`، `SpecialCaseCycle` و `GrammarPracticePanel` تمام نیازهای `l3-g2` را از پیش پشتیبانی می‌کنند)، تضمین استقلال ذخیره‌سازی پیشرفت `vision-one:l3-g2` در `vision_grammar_studio_v2` و افزودن تمام فایل‌های جدید `l3-g2` به دروازهٔ خودکار کنترل سقف خطوط استودیو گرامر.

**فایل‌های ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-studio-upgrade.test.ts` *(سقف ≤ ۱۹۰ خط؛ کنونی `176` خط — با افزودن ردیف `l3-g2` در آرایهٔ فشردهٔ `extraTopics` و افزودن مسیرهای `l3-g2` در آرایهٔ سقف خطوط، همچنان زیر سقف `≤ ۱۹۰` خط باقی می‌ماند)*
  - افزودن `retrieval-reflexive.ts` و همهٔ ۵ فایل `v1-l3-g2*.ts` به کنترل خودکار سقف `≤ ۱۹۰` خط.
  - افزودن آزمون استقلال ثبت پیشرفت `vision-one:l3-g2` از `r1`، `r2`، `l1-g1`، `l1-g2`، `l2-g1`، `l3-g1` و `completedByBook` (و حفظ آن هنگام حذف `r1` یا تغییر وضعیت «مطالعه شد»).

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد، بیلد (`compile_applet`) و لینت (`lint_applet`) بدون خطا عبور کنند.
- [x] `grammar-studio-upgrade.test.ts` زیر سقف `≤ ۱۹۰` خط باقی بماند و هیچ کامپوننت UI تغییر نکند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۳ (`2026-12-07`):**  
> - **تست‌های واحد:** `۸۵ / ۸۵` آزمون در تمام `۱۵` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`) ۱۰۰٪ سبز (`fail: 0`).  
> - **استقلال استور (`vision_grammar_studio_v2`):** تأیید خودکار استقلال `practiceProgressByBook["vision-one"]["l3-g2"].passed === true` از `r1`، `r2`، `l1-g1`، `l1-g2`، `l2-g1`، `l3-g1` و `completedByBook["vision-one"]` (و حفظ رکورد `l3-g2` پس از حذف `r1` و تغییر وضعیت «مطالعه شد»).  
> - **کنترل سقف خطوط خام (`split("\n").length`):** `src/lib/grammar-studio-upgrade.test.ts` دقیقاً `۱۷۶` خط *(≤ ۱۹۰)*؛ همچنین تمام ۶ فایل جدید `l3-g2` (`retrieval-reflexive.ts` و پنج فایل `topics/v1-l3-g2*.ts`) به دروازهٔ خودکار `≤ ۱۹۰` خط اضافه و تأیید شدند.  
> - **عدم تغییر UI و منابع:** هیچ کامپوننتی در `src/components/book/grammar/*` و هیچ فایلی در `src/data/vision-one/*` تغییر داده نشد.  
> - **بیلد و لینت:** `compile_applet` موفق و `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری مبحث `vision-one:l3-g2` در مرورگر واقعی (دسکتاپ تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق هر ۵ کد خطا (از جمله صورت‌های جعلی `hisself / ourself / theirselves`)، بازآموزی ۳شاخه‌ای و جدول ۸ ضمیر، هر ۲ چرخهٔ مورد ویژه (`Let's → ourselves` و حرف اضافهٔ مکان + `each other`)، بازیابی ۲جمله‌ای و حفظ رفتار مستقل `#grammar-l3-g3`، تأیید بیلد/لینت و به‌روزرسانی سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام فایل‌های تست واحد در `src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`.
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های ایجاد/ویرایش‌شده در قدم‌های ۱ تا ۳ و دست‌نخوردگی کامل `src/data/vision-one/*` و `src/components/book/grammar/*`.
  - [x] اجرای هم‌زمان `compile_applet` و `lint_applet`.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=vision-one&view=grammar` ← باز کردن `#grammar-l3-g2` و تأیید حفظ رفتار طبیعی روی مبحث ثبت‌نشدهٔ `#grammar-l3-g3`.
  - [x] عبور کامل از جریان `l3-g2`:
    - بررسی تشخیصی ۲سؤالی آغازین (`Maryam and I → we / ourselves` و `Pari's father → he / himself`؛ و دلیل `Let's → ourselves`) ← ورود به تمرین‌ها.
    - آزمون نردبان خطا روی MCQهای منبع درس ۳ (`q1–q3`) و حل درست آن‌ها (`himself`, `themselves`, `ourselves`).
    - آزمون جای‌خالی‌های `q4–q6` (شامل تفکیک لغزش املایی روی `ourselvs` ← اصلاح به `ourselves`، خطای صورت جعلی `hisself` در `q5` و ۲ خطای پیاپی برای فعال‌سازی **کارت بازآموزی ۳شاخه‌ای و جدول ۸ ضمیر** ← حل `ref-1` (`herself`) و `ref-2` (`themselves`) ← حل `q5` (`himself`) همراه با کادر استدلال/اطمینان و حل `q6` (`yourselves`)).
    - تکمیل `q7` (تشخیص نقش انعکاسیِ حذف‌ناشدنی `I saw myself in the mirror.`) و `q8` (مرتب‌سازی `They themselves cleaned the room.` + کادر استدلال/اطمینان) و تحقق معیار ۳قالبی (`≥ ۵` پاسخ درست از ۳ قالب `mcq`، `fill-blank` و `word-order`).
    - عبور کامل از **هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه**:
      1. `چرخهٔ ۱ از ۲` (`Let's → ourselves`: خطای عمدی `ourself` در تشخیص ← گام ۵ ← انتخاب `ourselves` ← تثبیت `yourselves` و `ourselves`).
      2. `چرخهٔ ۲ از ۲` (حرف اضافهٔ مکان و `each other`: خطای عمدی `himself` در `behind ___` ← گام ۵ ← انتخاب `him` ← تثبیت `each other` و `her`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` همراه با یادآوری نبود تسلط دائمی.
    - تست تمرین بازیابی ۲جمله‌ای (`She made this cake by herself.` و `Let's paint the room ourselves.`) و مشاهدهٔ بازخورد ساختاری آفلاین بدون خطا.
    - ریلود کامل صفحه در تم تیره و تأیید ماندگاری `practiceProgressByBook["vision-one"]["l3-g2"].passed === true` در `vision_grammar_studio_v2`، نمایش `تمرین گذرانده شد` در هدر `#grammar-l3-g2` کاملاً مستقل از «مطالعه شد»، `r1`، `r2`، `l1-g1`، `l1-g2`، `l2-g1` و `l3-g1`.
  - [x] بررسی بصری اسکرین‌شات‌های دسکتاپ (روشن و تیره) و موبایل `390×844`: خوانایی فارسی RTL و انگلیسی خالص LTR (بدون تداخل bidi)، سرریز افقی `0px` و `0` خطا/هشدار در کنسول مرورگر.
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `l3-g2` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی و راستی‌آزمایی نهایی قدم ۴ (`2026-12-07`):**  
> - **ممیزی زندهٔ مرورگر Chromium (دسکتاپ `1280×800` روشن/تیره + موبایل `390×844`):**  
>   - مبحث ثبت‌نشدهٔ `#grammar-l3-g3` کاملاً ایزوله بود (`0` پنل تمرین ساختاریافته) و رفتار پیشین خود را حفظ کرد.  
>   - جریان کامل `#grammar-l3-g2` از ابتدا تا پایان بدون خطا طی شد: تشخیصی ۲سؤالی ← `q1–q3` (به‌همراه آزمون نردبان خطا) ← `q4` (تفکیک صریح لغزش املایی `ourselvs` با پیام «نکتهٔ املایی (نه خطای گرامری)» و سپس `ourselves`) ← `q5` (۲ خطای پیاپی صورت جعلی `hisself` و باز شدن **کارت بازآموزی ۳شاخه‌ای و جدول ۸ ضمیر استاندارد** با فرمول‌های خالص LTR و `overflow: 0px`) ← `ref-1` (`herself`) و `ref-2` (`themselves`) ← `q5` (`himself` + کادر استدلال/اطمینان) و `q6` (`yourselves`) ← `q7` (`I saw myself in the mirror.`) و `q8` (`They themselves cleaned the room.` + کادر استدلال/اطمینان) ← **چرخهٔ ۱ از ۲ مورد ویژه** (`Let's → ourselves`: خطای عمدی `ourself` ← گام ۵ ← `ourselves` ← تثبیت `yourselves` و `ourselves`) ← **چرخهٔ ۲ از ۲ مورد ویژه** (حرف اضافهٔ مکان و `each other`: خطای عمدی `himself` ← گام ۵ ← `him` ← تثبیت `each other` و `her`) ← بنر تکمیل و یادآوری نبود تسلط دائمی ← بررسی ساختاری آفلاین ۲جمله‌ای بازیابی (`She made this cake by herself.` و `Let's paint the room ourselves.`).  
>   - پس از ریلود کامل صفحه در **تم تیره (`1280×800`)**، کلید `vision_grammar_studio_v2` مقدار `practiceProgressByBook["vision-one"]["l3-g2"].passed === true` را مستقل از `completedByBook["vision-one"]` حفظ کرد و هدر `#grammar-l3-g2` نشان `تمرین گذرانده شد` را بدون تیک «مطالعه شد» نمایش داد (`darkOverflow: 0px`).  
>   - بازبینی بصری اسکرین‌شات‌های دسکتاپ روشن/تیره و موبایل `390×844` (`mobileOverflow: 0px`): چیدمان RTL/LTR کاملاً خوانا، کنتراست مناسب در هر دو تم، بدون هم‌پوشانی یا بریدگی متن، و `۰` خطا / `۰` هشدار در کنسول و `۰` خطای صفحه (`pageerror`).  
> - **تست‌های خودکار، بیلد و لینت نهایی:** `۸۵ / ۸۵` تست واحد سبز (`fail: 0`)، `compile_applet` موفق، `lint_applet` (`eslint .`) با `۰` خطا و `۰` هشدار، و ردیف `l3-g2` در سند جامع با وضعیت `تمرین و بازخورد اضافه شد` تیک خورد.
