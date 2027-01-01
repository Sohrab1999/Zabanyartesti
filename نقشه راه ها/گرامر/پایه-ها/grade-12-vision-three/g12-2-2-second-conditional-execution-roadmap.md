# نقشهٔ راه اجرایی مبحث `[g12-2-2]` — جملات شرطی نوع دوم و مرور انواع شرطی (`Second Conditional & Conditionals Review`)

> **پایه / کتاب / درس:** پایه دوازدهم · `grade-12` (Vision Three — جزوهٔ جامع جمال احمدی و همکاران) · درس ۲ — **دومین مبحث درس ۲ پایه دوازدهم (`۲ / ۳` درس ۲)، ششمین مبحث پایه دوازدهم (`۶ / ۹` در سند جامع؛ `۶ / ۷` در `grammar.ts`)**  
> **شناسهٔ مبحث:** `g12-2-2` (کلید سراسری رجیستری: `grade-12:g12-2-2` — **بیست‌وششمین مبحث ثبت‌شده در کل سیستم**)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۱ (`2026-12-11`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۶، ردیف `g12-2-2`، خط ۱۷۹)*  
> - [`../grade-12__g12-1-1_to_g12-3-2.md`](../grade-12__g12-1-1_to_g12-3-2.md) *(خطوط ۶۸۳ تا ۸۱۵)*  
> **منبع اصلی:** `src/data/grade-12/grammar.ts` *(خطوط ۱۳۹۳ تا ۱۵۵۳: مرور شرطی نوع ۱، درسنامهٔ اصلی شرطی نوع ۲ + `were` و حذف `if`، شرطی نوع ۳ + حذف `if` بدون `Hadn't`، شرطی نوع ۰، تگ روی جواب شرط، `unless` با فعل مثبت و ۱۲ ادات شرط)* + ۱۰ تست رسمی درس ۲ (`src/data/grade-12/questions-lesson-2.ts` خطوط ۵۵–۶۴)  
> **وضعیت اجرا:** تکمیل شد ✅

---

## ۰. قیدهای معماری، پوشش منبع و حفاظت از اشکال‌های چاپی

1. **۱۰۰٪ آفلاین و قاعده‌محور + ماژول تحلیلگر خالص جملات شرطی (`second-conditional.ts`):**
   - بدون تماس شبکه، بدون LLM و بدون تغییر در UI (`src/components/book/grammar/*`) یا فایل‌های داده (`src/data/grade-12/*`).
   - ماژول خالص `src/lib/grammar-practice/second-conditional.ts` (`≤ ۱۵۵` خط) شامل `CONDITIONAL_TYPES_4`، `SECOND_CONDITIONAL_MODALS`، `ALTERNATIVE_CONDITIONALS_12` و ۶ تابع خالص تشخیص هر ۶ کد خطای سند بالادستی + اعتبارسنجی ۳ محور بازیابی آفلاین:
     - `detectWouldOrWillInIfClause(text)` (`g12-2-2-would-in-if-clause`)
     - `detectHadSingleConfusedWithType3(text)` (`g12-2-2-had-single-confused-with-type3`)
     - `detectUnlessDoubleNegative(text)` (`g12-2-2-unless-double-negative`)
     - `detectMixedType1Type2Mismatch(text)` (`g12-2-2-mixed-type1-type2-mismatch`)
     - `detectHadntInversion(text)` (`g12-2-2-hadnt-inversion`)
     - `detectTagOnIfClause(text)` (`g12-2-2-tag-on-if-clause`)
     - `detectValidConditionalSentence(text, axis)` برای ۳ محور بازیابی (`g12-2-2-second-were`، `g12-2-2-inversion-type3`، `g12-2-2-unless-tag-alt`).
2. **حفاظت صریح در برابر ۲ اشکال چاپی ممیزی‌شده در منبع (بدون دست‌کاری `src/data/grade-12/grammar.ts`):**
   - **خطوط ۱۴۱۵ و ۱۴۱۶ (`خوایه` به‌جای `خواهی`):** غلط تایپی OCR هرگز در متون `g12-2-2` تکرار نمی‌شود و تست واحد نبود آن را قفل می‌کند.
   - **خط ۱۵۲۱ (`I would have found a better job, if I had studied...`):** ویرگول اضافی پیش از `if` در میانهٔ جمله با قاعدهٔ خودِ خط ۱۴۰۳ ناسازگار است؛ همواره به‌شکل استاندارد بدون ویرگول پیش از `if` نوشته می‌شود.
3. **پوشش ۶ تست عینی و رسمی درس ۲ (`QUESTIONS_LESSON_2` خطوط ۵۵–۶۴):**
   - استفادهٔ عینی از `L56` (`If they were here, I would borrow...`)، `L58` (`If I bought... would you be...`)، `L60` (`If I had enough apples, I could bake...` — تلهٔ `had` تکی)، `L61` (`didn't go` منفی نوع ۲)، `L64` (`asked / say` با مخفف `I'd`)، و `L62` (`were / would`) و `L63` (`is / will play` تفکیک نوع ۱ از نوع ۲).
4. **قواعد پذیرش معادل‌های معتبر:**
   - در تمرین باز `If I ___ you, I would tell my parents.` (`q4`) معیار آزمون `were` است و در یادآوری `ambiguousFallbackFa` توضیح داده می‌شود که `was` در گفتار غیررسمی دیده می‌شود اما در امتحانات و وارونگی (`Were I rich`) فقط `were` استاندارد است.
   - در تمرین `would / could / might` باز، هر سه فعل ناقص معتبر (`would`, `could`, `might`) و مخفف‌های استاندارد پذیرفته می‌شوند.
5. **سقف سخت خطوط (`≤ ۱۹۰` خط خام) و انتقال ایزولاسیون به `grade-12:g12-2-3` (`Paragraph Writing`):**
   - فایل‌های مشترک `module-types.ts` (`93`)، `retrieval-dispatch.ts` (`42`)، `retrieval-checker.ts` (`159`)، `registry.ts` (`42`) و `grammar-studio-upgrade.test.ts` (`185`) دست‌نخورده می‌مانند.

---

## ۱. فهرست کامل فایل‌های ایجاد و ویرایش (قانون ۱)

```text
src/lib/grammar-practice/
├── retrieval-target-types.ts                                    (قدم ۱ — ویرایش ۱خطی: افزودن ۳ حالت g12-2-2-*؛ ≤ 35 خط)
├── second-conditional.ts                                        (قدم ۱ — ایجاد: تحلیلگر خالص ۴ نوع شرطی + ۶ تشخیص خطا + اعتبارسنجی ۳ محور بازیابی؛ ≤ 155 خط)
├── retrieval-second-conditional.ts                              (قدم ۱ — ایجاد: بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی g12-2-2 با ۹ چک ساختاری؛ ≤ 160 خط)
├── retrieval-grade-12.ts                                        (قدم ۱ — ویرایش ۲خطی: اتصال ["g12-2-2-", checkSecondConditionalRetrievalSentence]؛ ≤ 35 خط)
├── topics/
│   ├── grade-12-topics.ts                                       (قدم ۲ — ویرایش ۱خطی: ثبت G12_2_2_TOPIC؛ ≤ 15 خط)
│   ├── g12-2-2-special-case-were-had-inversion.ts               (قدم ۲ — ایجاد: مورد ویژه ۱ — were برای همهٔ فاعل‌ها، حذف if با Were و Had، ممنوعیت Hadn't؛ ≤ 145 خط)
│   ├── g12-2-2-special-case-unless-tag-had-trap.ts              (قدم ۲ — ایجاد: مورد ویژه ۲ — تلهٔ had تکی vs had+P.P.، فعل مثبت پس از unless و تگ روی جواب شرط؛ ≤ 145 خط)
│   ├── g12-2-2-rules.ts                                         (قدم ۲ — ایجاد: ۶ کد خطای g12-2-2 + بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR؛ ≤ 175 خط)
│   ├── g12-2-2-items-core.ts                                    (قدم ۲ — ایجاد: ۵ تمرین اصلی q1..q5 شامل L56, L58, L60, were و L61؛ ≤ 145 خط)
│   ├── g12-2-2-items-advanced.ts                                (قدم ۲ — ایجاد: ۵ تمرین اصلی q6..q10 شامل تلهٔ had تکی با ۳ تلهٔ هم‌کد، unless، تگ شرطی، خطایابی جامع و مرتب‌سازی+استدلال Had...not؛ ≤ 145 خط)
│   ├── g12-2-2-extra-items.ts                                   (قدم ۲ — ایجاد: ۲ تمرین تقویتی [تقابل had/had+P.P. و L64] + ۲ تمرین انتقالی [L62 و L63]؛ ≤ 130 خط)
│   └── g12-2-2.ts                                               (قدم ۲ — ایجاد: تجمیع کامل مبحث، تشخیصی ۳سؤالی، مثال‌های منبع+تکمیلی، بازیابی ۳بخشی؛ ≤ 175 خط)
└── __tests__/
    ├── second-conditional-retrieval.test.ts                     (قدم ۱ — ایجاد: تست تحلیلگر، ۶ خطا، ۳ محور بازیابی و سقف خطوط؛ ≤ 165 خط)
    ├── g12-2-2.test.ts                                          (قدم ۲ — ایجاد: تست ۲۶ مبحث، ایزولاسیون g12-2-3، حفاظت ۲ خطای منبع، ۶ تست رسمی، نشست کامل؛ ≤ 185 خط)
    ├── v1-r1.test.ts .. g12-2-1.test.ts (۲۵ فایل)               (قدم ۲ — ویرایش کمینه: انتقال ایزولاسیون از grade-12:g12-2-2 به grade-12:g12-2-3)
    ├── grade-11-studio-guard.test.ts                            (قدم ۳ — ویرایش خط ۱۶: انتقال به grade-12:g12-2-3؛ ≤ 165 خط)
    └── grade-12-studio-guard.test.ts                            (قدم ۳ — ویرایش: ایزولاسیون هم‌زمان g12-1-1..g12-2-2 و گارد سقف خطوط کل فایل‌های g12-2-2؛ ≤ 165 خط)
```

---

## ۲. پیگیری قدم‌به‌قدم و گزارش‌های ممیزی

### قدم ۱: تحلیلگر خالص `second-conditional.ts`، بازیابی ۳بخشی `retrieval-second-conditional.ts` و اتصال در `retrieval-grade-12.ts`
- **وضعیت:** تکمیل شد ✅
- **نتیجهٔ ممیزی قدم ۱:**
  - تعداد خطوط واقعی فایل‌ها (تمامی زیر سقف سخت `۱۹۰`): `retrieval-target-types.ts` (`32 ≤ 35`)، `second-conditional.ts` (`108 ≤ 155`)، `retrieval-second-conditional.ts` (`148 ≤ 160`)، `retrieval-grade-12.ts` (`28 ≤ 35`) و `second-conditional-retrieval.test.ts` (`114 ≤ 165`).
  - هر ۶ تشخیص‌گر خطای شرطی (`would/will` در شرط، تلهٔ `had` تکی، نفی مضاعف `unless`، ناهم‌ترازی نوع ۱ و ۲، `Hadn't` در وارونگی نوع ۳، و تگ روی بند `if`) و ۳ محور بازیابی آفلاین (`g12-2-2-second-were`، `g12-2-2-inversion-type3`، `g12-2-2-unless-tag-alt` در مجموع ۹ چک ساختاری) به همراه فیکس فاعل تک‌حرفی (`If I were you`) تأیید شدند.
  - آزمون واحد `second-conditional-retrieval.test.ts`: **۴ / ۴ قبول**؛ ESLint روی تمامی فایل‌های قدم ۱ بدون خطا و هشدار.

---

### قدم ۲: ماژول‌های ۷گانهٔ محتوای `grade-12:g12-2-2`، ثبت در `grade-12-topics.ts` و انتقال ۲۵ تست پیشین به `grade-12:g12-2-3`
- **وضعیت:** تکمیل شد ✅
- **نتیجهٔ ممیزی قدم ۲:**
  - تعداد خطوط واقعی فایل‌ها (تمامی زیر سقف سخت `۱۹۰`): `grade-12-topics.ts` (`11 ≤ 15`)، `g12-2-2-special-case-were-had-inversion.ts` (`124 ≤ 145`)، `g12-2-2-special-case-unless-tag-had-trap.ts` (`119 ≤ 145`)، `g12-2-2-rules.ts` (`137 ≤ 175`)، `g12-2-2-items-core.ts` (`97 ≤ 145`)، `g12-2-2-items-advanced.ts` (`111 ≤ 145`)، `g12-2-2-extra-items.ts` (`89 ≤ 130`)، `g12-2-2.ts` (`117 ≤ 175`) و `g12-2-2.test.ts` (`168 ≤ 185`).
  - ۲۶ مبحث ثبت‌شده در رجیستری تأیید شد؛ هر ۲ اشکال چاپی منبع (`خوایه` و ویرگول اضافی `job, if I had`) توسط تست واحد قفل شدند؛ هر ۷ تست عینی درس ۲ (`L56`, `L58`, `L60`, `L61`, `L62`, `L63`, `L64`) منطبق با منبع، هر ۶ کد خطای بالادستی، بازآموزی ۳شاخه‌ای با جدول ۴سطری خالص LTR، هر دو مورد ویژه و بازیابی ۳محوری در نشست کامل تأیید شدند.
  - آزمون واحد `g12-2-2.test.ts`: **۴ / ۴ قبول**؛ ایزولاسیون ۲۵ فایل تست پیشین به `grade-12:g12-2-3` منتقل شد؛ ESLint بدون خطا.

---

### قدم ۳: توسعهٔ گارد استور پایه دوازدهم (`grade-12-studio-guard.test.ts`) و انتقال خط ۱۶ گارد پایه یازدهم
- **وضعیت:** تکمیل شد ✅
- **نتیجهٔ ممیزی قدم ۳:**
  - تعداد خطوط واقعی: `grade-11-studio-guard.test.ts` (`136 ≤ 165`) و `grade-12-studio-guard.test.ts` (`123 ≤ 165`)؛ فایل‌های مشترک `module-types.ts` (`93`)، `retrieval-dispatch.ts` (`42`)، `retrieval-checker.ts` (`159`)، `registry.ts` (`42`) و `grammar-studio-upgrade.test.ts` (`185`) دست‌نخورده باقی ماندند.
  - ایزولاسیون هم‌زمان هر ۶ مبحث فعال پایه دوازدهم (`g12-1-1` تا `g12-2-2`)، عدم ثبت `grade-12:g12-2-3`، و گارد سقف خطوط و خلوص TypeScript برای کل ۱۱ فایل جدید `g12-2-2` تأیید شد.
  - اجرای کامل مجموعهٔ تست‌های واحد گرامر: **۲۸۰ / ۲۸۰ تست قبول (`۰` شکست)**؛ بررسی تایپ `tsc --noEmit` با کد خروج `۰` و ESLint روی کل ۱۶ فایل ایجاد/ویرایش‌شده بدون خطا.

---

### قدم ۴: ممیزی زندهٔ مرورگر کرومیوم (روشن/تیره/تب درس ۲/موبایل)، تیک سند جامع و تأیید نهایی
- **وضعیت:** تکمیل شد ✅
- **نتیجهٔ ممیزی قدم ۴:**
  - ممیزی زندهٔ Playwright Chromium در ۴ سناریو (دسکتاپ روشن `1280×800`، دسکتاپ تیره `1280×800`، تب گرامر درس ۲ `/?book=grade-12&view=chapter&lesson=2` و موبایل `390×844`) و بازبینی چشمی ۵ اسکرین‌شات کامل:
    - ایزولاسیون مبحث ثبت‌نشدهٔ `g12-2-3`: `g1223StageBar = 0`؛ فعال بودن نوار مراحل در `g12-2-2` و تب درس ۲: `g1222StageBar = 1` و `chStageBar = 1`.
    - فعال‌سازی بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR پس از ۲ خطای متوالی تلهٔ `had` تکی (`remediationTriggered = true`).
    - تکمیل هر دو مورد ویژه (`were-had-inversion` همراه با بازیابی راهنمای گام ۵ و `unless-tag-had-trap`): `sc1Done = true`, `sc2Done = true`.
    - عبور از هر ۳ محور بازیابی آفلاین (`retCount = 3`, `retrievalPassed = true`) و ماندگاری پیشرفت پس از بارگذاری مجدد صفحه (`persistedBadge = true`: نشان «تسلط در تمرین» و «تمرین: ۱ / ۷»).
    - سرریز افقی و سرریز بلوک‌های LTR در هر سه حالت دسکتاپ روشن، دسکتاپ تیره و موبایل: `overflowX = 0`, `maxLtrOverflow = 0`؛ خطای کنسول/صفحه: `۰`.
  - ردیف `g12-2-2` در سند جامع `grammar-teaching-system-master-plan.md` (خط ۱۷۹) به `- [x]` و «تمرین و بازخورد اضافه شد» به‌روزرسانی شد؛ پوشهٔ موقت اسکرین‌شات حذف و اجرای نهایی `280 / 280` تست واحد، `tsc --noEmit` و `eslint` مجدداً تأیید شد.
