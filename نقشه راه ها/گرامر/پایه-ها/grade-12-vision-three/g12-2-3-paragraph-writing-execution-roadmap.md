# نقشهٔ راه اجرایی مبحث `[g12-2-3]` — پاراگراف‌نویسی: نگارش درس دوم و سوم (`Paragraph Writing`)

> **پایه / کتاب / درس:** پایه دوازدهم · `grade-12` (Vision Three — جزوهٔ جامع جمال احمدی و همکاران) · درس ۲ — **سومین و آخرین مبحث درس ۲ (`۳ / ۳`) و هفتمین و آخرین مبحث درسنامه‌ایِ پایه دوازدهم (`۷ / ۷` در `src/data/grade-12/grammar.ts`؛ `۷ / ۹` در سند جامع)**  
> **شناسهٔ مبحث:** `g12-2-3` (کلید سراسری رجیستری: `grade-12:g12-2-3` — **بیست‌وهفتمین مبحث ثبت‌شده در کل سیستم**)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۱ (`2026-12-11`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۶، ردیف `g12-2-3`، خط ۱۸۰ و بخش ۳.۲ محدودسازی به قالب‌های قابل‌سنجشِ آفلاین)*  
> - [`../grade-12__g12-1-1_to_g12-3-2.md`](../grade-12__g12-1-1_to_g12-3-2.md) *(خطوط ۸۱۸ تا ۹۲۲)*  
> **منبع اصلی:** `src/data/grade-12/grammar.ts` *(خطوط ۱۵۵۶ تا ۱۶۶۰: تعریف و ظاهر پاراگراف و `Indentation`، طول استاندارد، جدول ۳ جزء اصلی `Topic / Supporting / Concluding Sentence`، تفاوت `Topic Sentence` و `Thesis Statement`، سه نمونه پاراگراف چاپی `Tehran` / `Good Boss` / `Gold`، و ۳ ویژگی پاراگراف خوب: تمامیت `Completeness`، پیوستگی `Unity`، ارتباط معنایی `Coherence` با ۵ ابزار)*  
> **وضعیت اجرا:** تکمیل شد ✅

---

## ۰. قیدهای معماری، طراحی ۱۰۰٪ ساختاریافتهٔ آفلاین و حفاظت از اشکال‌های چاپی

1. **۱۰۰٪ آفلاین، ساختاریافته و قاعده‌محور + ماژول تحلیلگر خالص پاراگراف‌نویسی (`paragraph-writing.ts`):**
   - مطابق بخش ۳.۲ سند مرجع، بدون ارزیابی انشای آزادِ خطاپذیر، بدون تماس شبکه، بدون LLM و بدون تغییر در UI (`src/components/book/grammar/*`) یا فایل‌های داده (`src/data/grade-12/*`).
   - چون بانک تست `quiz-seed` منبع برای این مبحث `۰` تست دارد، تمامی تمرین‌ها بر پایهٔ ۳ پاراگراف رسمی منبع (`Tehran`, `Good Boss`, `Gold`) و با برچسب شفاف `origin: "supplementary"` طراحی می‌شوند.
   - ماژول خالص `src/lib/grammar-practice/paragraph-writing.ts` (`≤ ۱۵۵` خط) شامل `PARAGRAPH_PARTS_3`، `PARAGRAPH_QUALITIES_3`، `COHERENCE_TOOLS_5`، ۴ تابع تشخیص هر ۴ کد خطای سند بالادستی و اعتبارسنجی ۳ محور بازیابی آفلاین:
     - `detectNewInfoInConclusion(text)` (`g12-2-3-new-info-in-conclusion`)
     - `detectDetailOrBroadAsTopic(text)` (`g12-2-3-too-broad-or-detail-as-topic`)
     - `detectUnityViolation(text)` (`g12-2-3-unity-violation-missed`)
     - `detectCoherenceOrderError(text)` (`g12-2-3-coherence-order-error`)
     - `detectValidParagraphSentence(text, axis)` برای ۳ محور بازیابی (`g12-2-3-topic-sentence`، `g12-2-3-supporting-coherence`، `g12-2-3-concluding-sentence`).
2. **حفاظت صریح در برابر ۳ اشکال نگارشی ممیزی‌شده در منبع (بدون دست‌کاری `src/data/grade-12/grammar.ts`):**
   - **خط ۱۶۴۱ (`Gold a precious metal, is prized...`):** نبود ویرگول بازکنندهٔ بدل پس از `Gold`؛ در تمامی متون و تمرین‌های `g12-2-3` صورت استاندارد `Gold, a precious metal, is prized...` نوشته می‌شود و تست واحد نبود شکل معیوب را قفل می‌کند.
   - **خط ۱۶۲۷ (`problems of metropolitan can` و `in hurry`):** افتادگی `cities` پس از `metropolitan` و حرف تعریف `a` در `in a hurry`؛ هرگز در متون و تمرین‌های جدید تکرار نمی‌شوند و تست واحد نبود آن‌ها را قفل می‌کند.
3. **پوشش کامل دو چرخهٔ ۶مرحله‌ای استثناها و ویژگی‌های پاراگراف خوب:**
   - **مورد ویژه ۱ (`topic-pos-thesis`):** جایگاه متغیر `Topic Sentence` (اول / وسط به‌عنوان پیوند / آخر به‌عنوان نتیجه‌گیری در الگوی استقرایی، خط ۱۶۰۱)، تفاوت `Topic Sentence` (یک پاراگراف) با `Thesis Statement` (پایان مقدمهٔ مقالهٔ ۵پاراگرافی، خط ۱۶۲۱) و ممنوعیت مطلق اطلاعات جدید در `Concluding Sentence` (خط ۱۶۱۶).
   - **مورد ویژه ۲ (`unity-coherence`):** چتر پیوستگی (`Unity`: همسویی با ایدهٔ کنترل‌کننده، نه صرفاً تکرار موضوع کلان)، تمامیت (`Completeness`: شواهد عینی و طول متعادل)، و ۵ ابزار ارتباط معنایی (`Coherence`: تکرار کلیدواژه، ضمایر/مترادف/`the`، موازنه `parallelism`، ترتیب منطقی، کلمات ربط).
4. **سقف سخت خطوط (`≤ ۱۹۰` خط خام) و انتقال کلید ایزولاسیون به `grade-12:g12-3-1` (`Past Perfect`):**
   - با ثبت `g12-2-3`، هر **۷ مبحث درسنامه‌ایِ `src/data/grade-12/grammar.ts`** (`۷ / ۷`) فعال می‌شوند و کلید ثبت‌نشدهٔ ایزولاسیون در تست‌ها به ردیف بعدی سند جامع (`grade-12:g12-3-1`) منتقل می‌گردد.
   - فایل‌های مشترک `module-types.ts` (`93`)، `retrieval-dispatch.ts` (`42`)، `retrieval-checker.ts` (`159`)، `registry.ts` (`42`) و `grammar-studio-upgrade.test.ts` (`185`) دست‌نخورده می‌مانند.

---

## ۱. فهرست کامل فایل‌های ایجاد و ویرایش (قانون ۱)

```text
src/lib/grammar-practice/
├── retrieval-target-types.ts                                    (قدم ۱ — ویرایش ۱خطی: افزودن ۳ حالت g12-2-3-*؛ ≤ 36 خط)
├── paragraph-writing.ts                                         (قدم ۱ — ایجاد: تحلیلگر خالص ۳ جزء، ۳ ویژگی، ۵ ابزار انسجام، ۴ تشخیص خطا و ۳ محور بازیابی؛ ≤ 155 خط)
├── retrieval-paragraph-writing.ts                               (قدم ۱ — ایجاد: بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی g12-2-3 با ۹ چک ساختاری؛ ≤ 160 خط)
├── retrieval-grade-12.ts                                        (قدم ۱ — ویرایش ۲خطی: اتصال ["g12-2-3-", checkParagraphWritingRetrievalSentence]؛ ≤ 35 خط)
├── topics/
│   ├── grade-12-topics.ts                                       (قدم ۲ — ویرایش ۱خطی: ثبت G12_2_3_TOPIC؛ ≤ 15 خط)
│   ├── g12-2-3-special-case-topic-pos-thesis.ts                 (قدم ۲ — ایجاد: مورد ویژه ۱ — جایگاه متغیر Topic Sentence، تفاوت Thesis Statement و منع اطلاعات جدید؛ ≤ 145 خط)
│   ├── g12-2-3-special-case-unity-coherence.ts                  (قدم ۲ — ایجاد: مورد ویژه ۲ — چتر Unity، تمامیت Completeness و ۵ ابزار Coherence + موازنه؛ ≤ 145 خط)
│   ├── g12-2-3-rules.ts                                         (قدم ۲ — ایجاد: ۴ کد خطای g12-2-3 + بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR؛ ≤ 175 خط)
│   ├── g12-2-3-items-core.ts                                    (قدم ۲ — ایجاد: ۵ تمرین اصلی q1..q5 شامل Topic Sentence طلا، Indentation، Concluding، منع اطلاعات جدید تهران و First of all؛ ≤ 145 خط)
│   ├── g12-2-3-items-advanced.ts                                (قدم ۲ — ایجاد: ۵ تمرین اصلی q6..q10 شامل Odd-Sentence-Out طلا با ۳ تلهٔ Unity، پیوستگی تهران، All in all، موازنه/انسجام و مرتب‌سازی+استدلال Good Boss؛ ≤ 145 خط)
│   ├── g12-2-3-extra-items.ts                                   (قدم ۲ — ایجاد: ۲ تمرین تقویتی [Unity در Good Boss و منع اطلاعات جدید طلا] + ۲ تمرین انتقالی [Topic Sentence پایانی و ربط In addition]؛ ≤ 130 خط)
│   └── g12-2-3.ts                                               (قدم ۲ — ایجاد: تجمیع کامل مبحث، تشخیصی ۳سؤالی، مثال‌های ۳ پاراگراف منبع+تکمیلی، بازیابی ۳بخشی؛ ≤ 175 خط)
└── __tests__/
    ├── paragraph-writing-retrieval.test.ts                      (قدم ۱ — ایجاد: تست تحلیلگر، ۴ خطا، ۳ محور بازیابی و سقف خطوط؛ ≤ 165 خط)
    ├── g12-2-3.test.ts                                          (قدم ۲ — ایجاد: تست ۲۷ مبحث، ایزولاسیون g12-3-1، حفاظت ۳ خطای منبع، نشست کامل + بازآموزی + ۲ مورد ویژه + بازیابی؛ ≤ 185 خط)
    ├── v1-r1.test.ts .. g12-2-2.test.ts (۲۶ فایل)               (قدم ۲ — ویرایش کمینه: انتقال ایزولاسیون از grade-12:g12-2-3 به grade-12:g12-3-1)
    ├── grade-11-studio-guard.test.ts                            (قدم ۳ — ویرایش خط ۱۶: انتقال به grade-12:g12-3-1؛ ≤ 165 خط)
    └── grade-12-studio-guard.test.ts                            (قدم ۳ — ویرایش: ایزولاسیون هم‌زمان هر ۷ مبحث g12-1-1..g12-2-3 و گارد سقف خطوط کل فایل‌های g12-2-3؛ ≤ 165 خط)
```

---

## ۲. پیگیری قدم‌به‌قدم و گزارش‌های ممیزی

### قدم ۱: تحلیلگر خالص `paragraph-writing.ts`، بازیابی ۳بخشی `retrieval-paragraph-writing.ts` و اتصال در `retrieval-grade-12.ts`
- **وضعیت:** تکمیل شد ✅
- **نتیجهٔ ممیزی قدم ۱:**
  - تعداد خطوط واقعی فایل‌ها (تمامی زیر سقف سخت `۱۹۰`): `retrieval-target-types.ts` (`33 ≤ 36`)، `paragraph-writing.ts` (`110 ≤ 155`)، `retrieval-paragraph-writing.ts` (`137 ≤ 160`)، `retrieval-grade-12.ts` (`30 ≤ 35`) و `paragraph-writing-retrieval.test.ts` (`99 ≤ 165`).
  - هر ۴ تشخیص‌گر خطای پاراگراف‌نویسی (`new-info-in-conclusion`، `too-broad-or-detail-as-topic`، `unity-violation-missed`، `coherence-order-error`)، ثوابت ۳ جزء / ۳ ویژگی / ۵ ابزار انسجام و ۳ محور بازیابی آفلاین (`g12-2-3-topic-sentence`، `g12-2-3-supporting-coherence`، `g12-2-3-concluding-sentence` در مجموع ۹ چک ساختاری) تأیید شدند.
  - آزمون واحد `paragraph-writing-retrieval.test.ts`: **۴ / ۴ قبول**؛ ESLint روی تمامی فایل‌های قدم ۱ بدون خطا و هشدار.

---

### قدم ۲: ماژول‌های ۷گانهٔ محتوای `grade-12:g12-2-3`، ثبت در `grade-12-topics.ts` و انتقال ۲۶ تست پیشین به `grade-12:g12-3-1`
- **وضعیت:** تکمیل شد ✅
- **نتیجهٔ ممیزی قدم ۲:**
  - تعداد خطوط واقعی فایل‌ها (تمامی زیر سقف سخت `۱۹۰`): `grade-12-topics.ts` (`12 ≤ 15`)، `g12-2-3-special-case-topic-pos-thesis.ts` (`133 ≤ 145`)، `g12-2-3-special-case-unity-coherence.ts` (`130 ≤ 145`)، `g12-2-3-rules.ts` (`113 ≤ 175`)، `g12-2-3-items-core.ts` (`116 ≤ 145`)، `g12-2-3-items-advanced.ts` (`130 ≤ 145`)، `g12-2-3-extra-items.ts` (`103 ≤ 130`)، `g12-2-3.ts` (`102 ≤ 175`) و `g12-2-3.test.ts` (`152 ≤ 185`).
  - ثبت ۲۷ مبحث (پوشش ۱۰۰٪ تمام ۷ مبحث درسنامه‌ای `src/data/grade-12/grammar.ts`) و ایزولاسیون `grade-12:g12-3-1` تأیید شد؛ هر ۳ اشکال نگارشی منبع (`Gold a precious metal`، `problems of metropolitan can`، `in hurry`) قفل شدند؛ برچسب شفاف `origin: "supplementary"` روی تمامی تمرین‌های ساختاریافته، هر ۴ کد خطای بالادستی، معادل‌های معتبر ربط‌دهنده‌های انسجام، بازآموزی ۳شاخه‌ای با جدول ۴سطری خالص LTR، هر دو مورد ویژه و بازیابی ۳محوری در نشست کامل تأیید شدند.
  - آزمون واحد `g12-2-3.test.ts`: **۴ / ۴ قبول**؛ ایزولاسیون ۲۶ فایل تست پیشین به `grade-12:g12-3-1` منتقل شد؛ ESLint بدون خطا.

---

### قدم ۳: توسعهٔ گارد استور پایه دوازدهم (`grade-12-studio-guard.test.ts`) و انتقال خط ۱۶ گارد پایه یازدهم
- **وضعیت:** تکمیل شد ✅
- **نتیجهٔ ممیزی قدم ۳:**
  - تعداد خطوط واقعی: `grade-11-studio-guard.test.ts` (`136 ≤ 165`) و `grade-12-studio-guard.test.ts` (`123 ≤ 165`)؛ فایل‌های مشترک `module-types.ts` (`93`)، `retrieval-dispatch.ts` (`42`)، `retrieval-checker.ts` (`159`)، `registry.ts` (`42`) و `grammar-studio-upgrade.test.ts` (`185`) دست‌نخورده باقی ماندند.
  - ایزولاسیون هم‌زمان هر ۷ مبحث فعال پایه دوازدهم (`g12-1-1` تا `g12-2-3`)، عدم ثبت `grade-12:g12-3-1`، و گارد سقف خطوط و خلوص TypeScript برای کل ۱۱ فایل جدید `g12-2-3` تأیید شد.
  - اجرای کامل مجموعهٔ تست‌های واحد گرامر: **۲۸۸ / ۲۸۸ تست قبول (`۰` شکست)**؛ بررسی تایپ `tsc --noEmit` با کد خروج `۰` و ESLint روی کل ۱۶ فایل ایجاد/ویرایش‌شده بدون خطا.

---

### قدم ۴: ممیزی زندهٔ مرورگر کرومیوم (روشن/تیره/تب درس ۲/موبایل/ایزولاسیون کتاب ثبت‌نشده)، تیک سند جامع و تأیید نهایی
- **وضعیت:** تکمیل شد ✅
- **نتیجهٔ ممیزی قدم ۴:**
  - ممیزی زندهٔ Playwright Chromium در ۵ سناریو (ایزولاسیون کتاب ثبت‌نشدهٔ `grade-7`، دسکتاپ روشن `1280×800`، دسکتاپ تیره `1280×800`، تب گرامر درس ۲ `/?book=grade-12&view=chapter&lesson=2` و موبایل `390×844`) همراه با بازبینی چشمی ۵ اسکرین‌شات کامل:
    - ایزولاسیون کتاب ثبت‌نشدهٔ `grade-7`: `g7StageBar = 0`؛ فعال بودن تمرین تطبیقی در `g12-2-3`: `g1223StageBar = 1`.
    - فعال‌سازی بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR پس از ۲ خطای متوالی پیوستگی (`g12-2-3-unity-violation-missed`) روی `q6` (`remediationTriggered = true`).
    - تکمیل هر دو مورد ویژه (`topic-pos-thesis` همراه با بازیابی راهنمای گام ۵ و `unity-coherence`): `sc1Done = true`, `sc2Done = true`.
    - عبور از هر ۳ محور بازیابی آفلاین با هر ۹ تیک سبز (`retCount = 3`, `retrievalPassed = true`) و ماندگاری پیشرفت پس از بارگذاری مجدد و درون تب گرامر درس ۲ (`persistedBadge = true`: نشان «تسلط در تمرین»، دکمهٔ «مرور تمرین» و «تمرین: ۱ / ۷»).
    - سرریز افقی و سرریز بلوک‌های LTR در دسکتاپ روشن، دسکتاپ تیره و موبایل: `overflowX = 0`, `maxLtrOverflow = 0`؛ خطای کنسول/صفحه: `۰`.
  - ردیف `g12-2-3` در سند جامع `grammar-teaching-system-master-plan.md` (خط ۱۸۰) به `- [x]` و «تمرین و بازخورد اضافه شد (ساختاریافتهٔ تکمیلی)» به‌روزرسانی شد؛ پوشهٔ موقت اسکرین‌شات حذف و اجرای نهایی `288 / 288` تست واحد، `tsc --noEmit` و `eslint` مجدداً تأیید شد.
