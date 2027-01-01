# نقشهٔ راه اجرایی مبحث `[l1-g2]` — اسم، جمع بستن، معرف‌ها و ترتیب صفات — جمرساک (`Nouns, Plurals & Determiners`)

> **پایه / کتاب / درس:** پایه دهم · `vision-one` (Vision 1) · درس ۱ (`Saving Nature`) *(با پیوند تست‌های جمرساک در درس ۲)*  
> **شناسهٔ مبحث:** `l1-g2` (کلید سراسری رجیستری: `vision-one:l1-g2`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۵ (`2026-12-06`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md)  
> - [`../grade-10-vision-one__r1_to_l4-g3.md`](../grade-10-vision-one__r1_to_l4-g3.md) *(خطوط ۲۳۵ تا ۳۱۸)*  
> - [`../grammar-roadmap-grade-10-vision-one.md`](../grammar-roadmap-grade-10-vision-one.md) *(بخش ۲ — مبحث ۲)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** موتور تمرین، چندچرخهٔ مورد ویژه، استور و UI ساخته‌شده در [`./r1-present-simple-continuous-execution-roadmap.md`](./r1-present-simple-continuous-execution-roadmap.md) (`۶ / ۶`)، [`./r2-simple-past-execution-roadmap.md`](./r2-simple-past-execution-roadmap.md) (`۴ / ۴`) و [`./l1-g1-simple-future-execution-roadmap.md`](./l1-g1-simple-future-execution-roadmap.md) (`۴ / ۴`)  
> **وضعیت اجرا:** تکمیل‌شده ✅ (`۴ / ۴` قدم تکمیل‌شده)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
2. **دست‌نخوردگی کامل منابع کتاب:** فایل‌های `src/data/vision-one/grammar.ts` (خطوط ۱۲۲–۱۷۰)، `src/data/vision-one/book-meta.ts` و `src/data/vision-one/questions-grammar-lessons.ts` (خطوط ۹، ۱۱، ۱۳، ۱۹ درس ۱ و خطوط ۴۰–۴۶ درس ۲) به هیچ وجه تغییر داده نمی‌شوند.
3. **پوشش کامل دو ناهماهنگی ثبت‌شدهٔ منبع:**
   - **پیوند درس ۱ و درس ۲ در جمرساک:** بلوک آموزش جمرساک در `grammar.ts` زیر درس ۱ (`l1-g2`) است اما ۶ تست جمرساک در `questions-grammar-lessons.ts` (خطوط ۴۰–۴۶) در **درس ۲** قرار دارند؛ بنابراین بستهٔ تمرینی `vision-one:l1-g2` هر دو گروه تست منبع (۴ تست اسم/جمع/معرف درس ۱ + تست‌های کلیدی جمرساک درس ۲) را با برچسب `origin: "textbook"` پوشش می‌دهد و پیوند آن با درس ۲ (`l2-g1`) شفاف بیان می‌شود.
   - **جبران کمبود مثال منبع:** بلوک `examples` در `l1-g2` فقط **۱ مثال** (`I bought a nice big new blue Italian cotton shirt.`) دارد؛ بنابراین ۵ مثال تکمیلی پیشنهادی سند بالادستی با برچسب شفاف `origin: "supplementary"` اضافه می‌شوند تا هر ۴ زیرمهارت (جمع استثنا، `a/an` آوایی، بار اول/دوم `the` و جمرساک) مثال کامل داشته باشند.
4. **نگاشت دقیق خطای ترتیب صفات (جمرساک) به پیام «کدام صفت باید به اسم نزدیک‌تر باشد»:** هنگام خطا در تمرین‌های مرتب‌سازی کارتی جمرساک، یک تحلیل‌گر خالص و قطعی (`jamersak-order.ts`) دقیقاً تشخیص می‌دهد کدام جفت صفت جابه‌جا شده (یا آیا معرف وسط صفات رفته) و همان نکته را در پیام بازخورد نمایش می‌دهد.
5. **بهره‌برداری مستقیم از موتور ۲چرخه‌ای مورد ویژه + افزودن نوار بصری ج←م←ر←س←ا←ک در بازآموزی:** هر دو استثنای منبع‌دار (`a/an` آوایی و جمع‌های استثنای `roofs/beliefs/pianos/sheep/series/species`) روی زیرساخت آمادهٔ `specialCases` پیاده‌سازی می‌شوند و یک بخش اختیاری و سازگار با گذشته (`sequenceStrip`) برای نوار بصری **ج←م←ر←س←ا←ک** به کارت بازآموزی اضافه می‌شود تا `r1`، `r2` و `l1-g1` بدون هیچ تغییری کار کنند.
6. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام):** هیچ فایل جدید یا ویرایش‌شده‌ای نباید از `۱۹۰` خط خام عبور کند (حاشیهٔ امن زیر سقف `۲۰۰` خط).
7. **استقلال پیشرفت و مبحث ثبت‌نشدهٔ بعدی:** پیشرفت تمرین `vision-one:l1-g2` در `practiceProgressByBook["vision-one"]["l1-g2"]` مستقل از `r1`، `r2`، `l1-g1` و `completedByBook` ذخیره می‌شود، و مبحث ثبت‌نشدهٔ بعدی (`#grammar-l2-g1`) رفتار پیشین خود را بدون تغییر حفظ می‌کند.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
├── lib/grammar-practice/
│   ├── jamersak-order.ts                                (قدم ۱ — ایجاد: تحلیل‌گر خالص ترتیب صفات جمرساک و تشخیص جفتِ جابه‌جاشده + بررسی عبارت بازیابی)
│   ├── module-types.ts                                  (قدم ۱ — ویرایش کمینه: افزودن RemediationSequenceStrip و دو حالت RetrievalTargetTense جدید)
│   ├── types.ts                                         (قدم ۱ — ویرایش کمینه: افزودن detailFa?: string اختیاری در EvaluationResult)
│   ├── evaluator.ts                                     (قدم ۱ — ویرایش کمینه: پر کردن detailFa در خطای l1g2-adjective-order-jamersak روی word-order)
│   ├── session-engine.ts                                (قدم ۱ — ویرایش کمینه: الصاق detailFa به پیام راهنمای پلهٔ ۱ و ۲ با حفظ سقف ≤۱۹۰ خط)
│   ├── retrieval-nouns-determiners.ts                   (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین عبارت جمرساک ۳صفته و جملهٔ جمع استثنای منبع)
│   ├── retrieval-checker.ts                             (قدم ۱ — ویرایش کمینه: دیسپچ حالت‌های nouns-* به retrieval-nouns-determiners.ts)
│   ├── registry.ts                                      (قدم ۲ — ویرایش کمینه: ثبت V1_L1_G2_TOPIC با کلید vision-one:l1-g2)
│   ├── topics/
│   │   ├── v1-l1-g2-special-cases.ts                    (قدم ۲ — ایجاد: دو چرخهٔ ۶مرحله‌ای منبع — ۱) a/an آوایی و ۲) استثناهای جمع roofs/pianos/sheep)
│   │   ├── v1-l1-g2-rules.ts                            (قدم ۲ — ایجاد: ۴ کد خطای l1-g2، نردبان ۳پله‌ای، نوار بصری جمرساک و مقایسهٔ بازآموزی)
│   │   ├── v1-l1-g2-items.ts                            (قدم ۲ — ایجاد: ۸ تمرین اصلی ساده/متوسط/دشوار در ۳ قالب + استدلال و اطمینان)
│   │   ├── v1-l1-g2-extra-items.ts                      (قدم ۲ — ایجاد: ۲ تمرین تقویتی پس از بازآموزی + ۲ تمرین انتقالی پس از پلهٔ ۳)
│   │   └── v1-l1-g2.ts                                  (قدم ۲ — ایجاد: متادیتا، تشخیصی ۲سؤالی، مثال‌های منبع/تکمیلی، بازیابی ۲بخشی و صادرات)
│   └── __tests__/
│       ├── jamersak-and-nouns-retrieval.test.ts         (قدم ۱ — ایجاد: تست تحلیل‌گر جمرساک، detailFa در evaluator و بررسی‌کنندهٔ بازیابی l1-g2)
│       ├── v1-l1-g2.test.ts                             (قدم ۲ — ایجاد: تست جامع تمرین‌ها، ۴ کد خطا، هر دو استثنا، ۳ قالب و سقف ≤۱۹۰ خط)
│       ├── v1-r1.test.ts                                (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l1-g2 به l2-g1)
│       └── v1-r2.test.ts                                (قدم ۲ — ویرایش کمینه: تغییر آزمون مبحث ثبت‌نشده از l1-g2 به l2-g1)
│
├── lib/grammar-studio-upgrade.test.ts                   (قدم ۳ — ویرایش کمینه: افزودن فایل‌های l1-g2 به کنترل سقف خطوط و تست استقلال استور)
│
└── components/book/grammar/practice/
    └── remediation-card.tsx                             (قدم ۳ — ویرایش کمینه: رندر اختیاری نوار بصری ترتیبی sequenceStrip برای رمز جمرساک)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | تحلیل‌گر خالص جمرساک، نوار بازآموزی و بررسی‌کنندهٔ بازیابی اسم/جمع | Domain / Pure Logic | `jamersak-order.ts`, `retrieval-nouns-determiners.ts`، ویرایش کمینهٔ `module-types`, `types`, `evaluator`, `session-feedback`, `session-engine`, `retrieval-checker` + تست واحد | زیرساخت `r1/r2/l1-g1` | انجام شد ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `vision-one:l1-g2` و ثبت در رجیستری | Content / Data | `v1-l1-g2-special-cases.ts`, `rules`, `items`, `extra-items`, `v1-l1-g2.ts`, ثبت در `registry.ts` + تست واحد | قدم ۱ | انجام شد ✅ |
| **قدم ۳** | اتصال کمینهٔ UI برای نوار بصری ج←م←ر←س←ا←ک و تست استقلال استور | Presentation / UI | ویرایش کمینهٔ `remediation-card.tsx` و `grammar-studio-upgrade.test.ts` | قدم ۱ و ۲ | انجام شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ/موبایل/تیره) و بستن دروازه‌های کیفیت | QA / Verification | ممیزی زنده روی `#grammar-l1-g2` و `#grammar-l2-g1`، RTL/LTR، Lint/Build، تست‌ها و ثبت پوشش در سند جامع | قدم ۳ | انجام شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** تحلیل‌گر خالص جمرساک، نوار ترتیبی بازآموزی و بررسی‌کنندهٔ بازیابی اسم/جمع (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `vision-one:l1-g2` و ثبت در رجیستری (`Content & Registry`)
- [x] **قدم ۳:** اتصال کمینهٔ UI برای نوار بصری جمرساک و تست استقلال استور (`Minimal UI Wiring`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: تحلیل‌گر خالص جمرساک، نوار ترتیبی بازآموزی و بررسی‌کنندهٔ بازیابی اسم/جمع (`Domain Extensions`)

**هدف:** افزودن قابلیت‌های کاملاً قاعده‌محور، آفلاین و سازگار با گذشته برای (۱) تشخیص دقیق جابه‌جایی رده‌های صفات در رمز **جمرساک** و تولید بازخورد «کدام صفت باید به اسم نزدیک‌تر باشد»، (۲) داده‌ساختار نوار بصری ترتیبی (`sequenceStrip`) روی کارت بازآموزی، و (۳) بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشیِ عبارت اسمی جمرساک و جملهٔ جمع استثنای منبع — بدون عبور هیچ فایلی از سقف `۱۹۰` خط.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/jamersak-order.ts` *(سقف ≤ ۱۶۰ خط)*
  - نگاشت واژگان رده‌بندی‌شده در ۷ ردهٔ رسمی جمرساک (از چپ به راست در انگلیسی):
    `0: determiner (معرف)` ← `1: quality (کیفیت)` ← `2: size (اندازه)` ← `3: age (سن)` ← `4: color (رنگ)` ← `5: nationality (ملیت)` ← `6: material (جنس)` ← اسم.
  - تابع خالص `diagnoseJamersakMismatch(phrase: string): string | undefined`:
    - اگر معرف (`a, an, the, this, that, these, those, my, his, her, our, their, two, three...`) پس از یک صفت قرار گرفته باشد ← بازگرداندن پیام دقیق: «معرف (`...`) باید در ابتدای عبارت و پیش از همهٔ صفات بیاید.»
    - اگر دو صفتِ شناخته‌شده ترتیب معکوس داشته باشند (مثلاً `cotton` پیش از `Italian` یا `blue` پیش از `big`) ← بازگرداندن پیام دقیق: «در رمز جمرساک، صفت {ردهٔ نزدیک‌تر} (`{واژه۱}`) باید به اسم نزدیک‌تر از صفت {ردهٔ دورتر} (`{واژه۲}`) قرار گیرد.»
  - تابع خالص `analyzeJamersakPhrase(phrase: string)`:
    - بررسی وجود معرف در آغاز عبارت، استخراج رده‌های متمایز صفت (برای سنجش شرط «حداقل ۳ صفت از رده‌های مختلف جمرساک»)، بررسی ترتیب صعودی دقیق رده‌ها و وجود اسم در پایان عبارت.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/module-types.ts` *(سقف ≤ ۱۱۵ خط)*
  - تعریف تایپ‌های `RemediationSequenceStep` (`{ badgeFa: string; labelFa: string; exampleEn: string }`) و `RemediationSequenceStrip` (`{ titleFa: string; directionHintFa: string; steps: readonly RemediationSequenceStep[] }`).
  - افزودن فیلد اختیاری `sequenceStrip?: RemediationSequenceStrip` در `RemediationPack`.
  - گسترش `RetrievalTargetTense` با `"nouns-jamersak-phrase" | "nouns-exception-plural"`.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/types.ts` *(سقف ≤ ۱۲۰ خط)*
  - افزودن فیلد اختیاری `detailFa?: string` در `EvaluationResult`.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/evaluator.ts` *(سقف ≤ ۱۷۵ خط)*
  - در شاخهٔ خطای دستوریِ `word-order`، اگر `errorCode === "l1g2-adjective-order-jamersak"` بود، فراخوانی `diagnoseJamersakMismatch(cleanedRaw)` و افزودن نتیجه به `detailFa` در `EvaluationResult` (کاملاً بدون اثر روی سایر مباحث).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/session-engine.ts` و `src/lib/grammar-practice/session-feedback.ts` *(سقف ≤ ۱۹۰ خط)*
  - هنگام ساخت پیام راهنمای پلهٔ ۱ و پلهٔ ۲ برای `grammar-error`، اگر `evaluation.detailFa` مقدار داشت، الحاق کوتاه و تمیز آن به پیام راهنما (با تضمین حفظ سقف سخت `≤ ۱۹۰` خط).
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-nouns-determiners.ts` *(سقف ≤ ۱۶۵ خط)*
  - بررسی ساختاری آفلاین ۲ ورودی بازیابی مبحث `l1-g2`:
    1. `nouns-jamersak-phrase`: استفاده از `analyzeJamersakPhrase` برای بررسی (الف) وجود معرف در ابتدای عبارت، (ب) به کار بردن حداقل ۳ صفت از رده‌های مختلف جمرساک، و (ج) رعایت ترتیب دقیق جمرساک از چپ به راست بدون جابه‌جایی.
    2. `nouns-exception-plural`: بررسی (الف) حضور دست‌کم یکی از جمع‌های استثنا یا بی‌قاعدهٔ جدول منبع (`roofs, beliefs, pianos, sheep, series, species, men, children, mice, wives, knives`)، (ب) نبود شکل غلط تعمیم‌یافته (`sheeps, pianoes, rooves, beliefes, childs, mouses, wifes, knifes`)، و (ج) نبود حرف تعریف مفرد `a / an` بلافاصله پیش از اسم جمع (`a children / a pianos / a roofs`).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-checker.ts` *(سقف ≤ ۱۷۵ خط)*
  - دیسپچ `field.targetTense.startsWith("nouns-")` به `checkNounsDeterminersRetrievalSentence` بدون هیچ تغییری در رفتار `r1`، `r2` و `l1-g1`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/jamersak-and-nouns-retrieval.test.ts` *(سقف ≤ ۱۷۰ خط)*
  - تست `diagnoseJamersakMismatch` برای جابه‌جایی جنس/ملیت، رنگ/اندازه و قرارگیری معرف وسط صفات.
  - تست برگرداندن `detailFa` توسط `evaluatePracticeAnswer` در خطای مرتب‌سازی جمرساک و درج آن در پیام پلهٔ ۱/۲ نشست.
  - تست هر دو حالت بازیابی `nouns-jamersak-phrase` و `nouns-exception-plural` برای ورودی‌های درست و خطاهای هدف (`sheeps`, `pianoes`, جابه‌جایی `wooden old`, نداشتن معرف).

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین (`۸` فایل) و تست جدید `jamersak-and-nouns-retrieval.test.ts` ۱۰۰٪ سبز شوند.
- [x] تمام فایل‌های ایجاد/ویرایش‌شده `≤ ۱۹۰` خط خام باشند و `compile_applet` + `lint_applet` بدون خطا عبور کنند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۱ (`2026-12-06`):**
> - **تست‌های واحد:** `۴۶ / ۴۶` آزمون سبز (`npx --yes tsx --test src/lib/grammar-practice/__tests__/*.test.ts src/lib/grammar-studio-upgrade.test.ts` — شامل ۸ فایل تست پیشین، تست جدید `jamersak-and-nouns-retrieval.test.ts` و `grammar-studio-upgrade.test.ts`).
> - **کنترل سقف خطوط خام (`split("\n").length`):** `jamersak-order.ts` (`153 ≤ 160`)، `module-types.ts` (`102 ≤ 115`)، `types.ts` (`116 ≤ 120`)، `evaluator.ts` (`169 ≤ 175`)، `session-feedback.ts` (`142 ≤ 190`)، `session-engine.ts` (`186 ≤ 190`)، `retrieval-nouns-determiners.ts` (`146 ≤ 165`)، `retrieval-checker.ts` (`173 ≤ 175`)، `jamersak-and-nouns-retrieval.test.ts` (`161 ≤ 170`) — همه زیر سقف مصوب و بدون هیچ ایمپورت React/DOM.
> - **بیلد و لینت:** `compile_applet` موفق (`Build succeeded`) و `lint_applet` (`eslint .`) بدون خطا و هشدار.
> - **دست‌نخوردگی داده‌ها:** هیچ تغییری در `src/data/vision-one/*` و رفتار `r1`، `r2` و `l1-g1` ایجاد نشد.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `vision-one:l1-g2` و ثبت در رجیستری (`Content & Registry`)

**هدف:** تدوین کامل و دقیق محتوای آموزشی مبحث `vision-one:l1-g2` شامل ۴ کد خطای اختصاصی، نوار بصری بازآموزی ج←م←ر←س←ا←ک و مقایسهٔ `an hour / a unit`، هر ۲ چرخهٔ ۶مرحله‌ای استثنای منبع، ۸ تمرین درجه‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش تست‌های منبع درس ۱ و جمرساک درس ۲، تمرین‌های تقویتی/انتقالی و بازیابی ۲بخشی، و ثبت در `registry.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l1-g2-special-cases.ts` *(سقف ≤ ۱۸۵ خط)*
  - صادرات `V1_L1_G2_SPECIAL_CASES` شامل ۲ چرخهٔ ۶مرحله‌ای متوالی مطابق سند بالادستی:
    1. **استثنای ۱ (`v1-l1-g2-sc-phonetic-article` — خط ۱۴۷ منبع):** انتخاب `a / an` بر اساس **اولین صدای تلفظ‌شده** (`an hour` ↔ `a unit / a one-penny coin`):
       - گام ۱–۲: قاعدهٔ ظاهری حروف صدادار `a, e, i, o, u` ↔ شرط استثنای آوایی (ملاک اولین **آوا** است نه حرف نوشتاری!).
       - گام ۳ (`generalLabelFa: "تطابق ظاهری با حرف:"`، `specialLabelFa: "استثنای آوایی (تلفظ اول):"`):
         - `a house` ↔ `an hour` *(منبع — `h` خاموش و صدای `/aʊ/`)*
         - `an umbrella` ↔ `a unit` *(منبع — صدای `/j/`)*
         - `an orange` ↔ `a one-penny coin` *(منبع — صدای `/w/`)*
       - گام ۴ (تشخیص — `mcq` شامل دقیقاً ۴ ترکیب سند بالادستی): `Choose the correct articles: ___ hour / ___ unit / ___ umbrella / ___ one-penny coin` ← گزینهٔ درست `an / a / an / a` (دام‌های `a / an / an / an`, `an / an / an / a`, `a / a / an / an` ← `l1g2-a-an-by-letter-not-sound`).
       - گام ۵ (راهنمای متمرکز): تلفظ اول هر واژه را با صدای بلند بسنج: `hour` (`h` خاموش ← `an`)، `unit` (صدای `/j/` ← `a`)، `umbrella` (صدای `/ʌ/` ← `an`) و `one-penny` (صدای `/w/` ← `a`).
       - گام ۶ (۲ تمرین تثبیت در بافت تازه — `fill-blank` مطابق سند بالادستی):
         - `v1-l1-g2-sc1-c1`: `She studies at ___ (a / an) university in Shiraz.` ← `a` (`an` ← `l1g2-a-an-by-letter-not-sound`).
         - `v1-l1-g2-sc1-c2`: `Ali is ___ (a / an) honest student in our class.` ← `an` (`a` ← `l1g2-a-an-by-letter-not-sound`).
    2. **استثنای ۲ (`v1-l1-g2-sc-plural-exceptions` — خطوط ۱۳۶، ۱۳۹، ۱۴۱ منبع):** جمع‌های استثنای `roofs, beliefs, pianos` و مفرد/جمع یکسان `sheep, series, species`:
       - گام ۱–۲: قاعدهٔ عمومی `f → ves`، `صامت+o → es` و افزودن `-s` برای جمع ↔ شرط استثناهای جدول ۸گانهٔ منبع (`roofs / beliefs` و `pianos` فقط `-s`؛ `sheep / series / species` بدون تغییر).
       - گام ۳ (`generalLabelFa: "قاعدهٔ عمومی جدول:"`، `specialLabelFa: "استثنای جدول منبع:"`):
         - `knives` ↔ `roofs` *(منبع)*
         - `tomatoes` ↔ `pianos` *(منبع)*
         - `cows` ↔ `sheep` *(منبع)*
       - گام ۴ (تشخیص — `mcq` پوشش‌دهندهٔ دقیق ۶ واژهٔ سند `{knife, roof, tomato, piano, mouse, sheep}`): `Choose the exact plural forms for {knife, roof, tomato, piano, mouse, sheep}:` ← `knives, roofs, tomatoes, pianos, mice, sheep` (دام‌های حاوی `rooves`, `pianoes`, `sheeps`, `mouses` ← `l1g2-plural-f-o-y-rule`).
       - گام ۵ (راهنمای متمرکز): تفکیک باقاعده‌ها (`knives, tomatoes`) و بی‌قاعده (`mice`) از استثناهای جدول منبع (`roofs`, `pianos`, `sheep` بدون تغییر).
       - گام ۶ (۲ تمرین تثبیت در بافت تازه — `fill-blank`):
         - `v1-l1-g2-sc2-c1` (جملهٔ اصلاحی دقیق سند بالادستی): `Fix the mistake in "There are ten sheeps and two pianoes." → There are ___.` ← پذیرش `ten sheep and two pianos` و `10 sheep and 2 pianos` (خطایابی `ten sheeps and two pianoes`, `ten sheeps and two pianos`, `ten sheep and two pianoes` ← `l1g2-plural-f-o-y-rule`).
         - `v1-l1-g2-sc2-c2`: `Scientists protect many endangered ___ (species) and respect local ___ (belief) → Write the two plural words with /: ___` — یا برای پرهیز از ابهام کاراکتری، یک تک‌جای‌خالی بسیار شفاف: `All the old houses in this village have red ___ (roof).` ← `roofs` (خطایابی `rooves`, `roofes` ← `l1g2-plural-f-o-y-rule`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l1-g2-rules.ts` *(سقف ≤ ۱۵۵ خط)*
  - ۴ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای:
    1. `l1g2-a-an-by-letter-not-sound`: انتخاب `a/an` بر پایهٔ حرف نوشتاری به جای صدای اول (`a hour`, `an unit`, `an one-penny coin`, `an university`, `a honest`).
    2. `l1g2-plural-f-o-y-rule`: تعمیم غلط قوانین جمع (`wifes`, `knifes`, `rooves`, `pianoes`, `sheeps`, `childs`, `mouses`, `citys`, `boies`).
    3. `l1g2-adjective-order-jamersak`: جابه‌جایی ترتیب صفات جمرساک (`cotton Italian shirt`, `blue big new`, `wooden old`) یا قرار دادن معرف وسط صفات.
    4. `l1g2-article-first-vs-second-mention`: اشتباه در بار اول/دوم اسم (`a ... a ...`) یا گذاشتن `the` پیش از القاب و اسامی خاص (`the Mr. Del Piero`, `the Mexico`).
  - تعریف `V1_L1_G2_REMEDIATION` (`triggerAfterConsecutive: 2`):
    - **`sequenceStrip` (نوار بصری ج←م←ر←س←ا←ک):** ۷ گام مرتب از چپ به راستِ انگلیسی (`معرف: a` ← `کیفیت (ک): nice` ← `اندازه (ا): big` ← `سن (س): new` ← `رنگ (ر): blue` ← `ملیت (م): Italian` ← `جنس (ج): cotton` ← `اسم: shirt`) همراه با توضیح خواندن رمز از سمت اسم به عقب.
    - **`comparisonRows`:**
      1. `an hour / an honest man` (صدای صدادار) ↔ `a unit / a one-penny coin / a university` (صدای بی‌صدای `/j/` و `/w/`).
      2. `knives / tomatoes / cities` (قاعدهٔ عمومی) ↔ `roofs / beliefs / pianos / sheep / species` (استثناهای جدول منبع).
      3. اشارهٔ اول `a boy` (نکره) ↔ اشارهٔ دوم `The boy` (معرفه) و نبود حرف تعریف پیش از `Mr. Del Piero`.
    - `reinforcementItemIds`: `["v1-l1-g2-ref-1", "v1-l1-g2-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l1-g2-items.ts` *(سقف ≤ ۱۸۵ خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`):**
    1. `v1-l1-g2-q1` (`easy` · `mcq` · `textbook` درس ۱ خط ۹): `Our neighbor has a big family. He has four ___, ___ boy and three girls. ___ boy is 7 years old.` ← `children / a / The` (`children / a / A` ← `l1g2-article-first-vs-second-mention`، `child / the / A` و `child / the / The` ← `l1g2-plural-f-o-y-rule`).
    2. `v1-l1-g2-q2` (`easy` · `mcq` · `textbook` درس ۱ خط ۱۱): `Armin and Alireza have ___ Italian class together. ___ teacher is ___ Mr. Del Piero.` ← `an / Their / -` (`a / Their / the` و `a / His / -` ← `l1g2-a-an-by-letter-not-sound`، `an / His / the` ← `l1g2-article-first-vs-second-mention`).
    3. `v1-l1-g2-q3` (`easy` · `mcq` · `textbook` درس ۱ خط ۱۳): `___ shops aren't very expensive, because they're not in the center of ___ town.` ← `These / the` (`That / the` و `This / a` ← `l1g2-plural-f-o-y-rule`، `These / a` ← `l1g2-article-first-vs-second-mention`).
    4. `v1-l1-g2-q4` (`medium` · `fill-blank` · `supplementary` بر پایهٔ جدول خط ۱۳۵): `Put those sharp ___ (knife) on the table carefully.` ← `knives` (`knifes`, `knife`, `knifves` ← `l1g2-plural-f-o-y-rule`).
    5. `v1-l1-g2-q5` (`medium` · `fill-blank` · `supplementary` بر پایهٔ خط ۱۴۷): `We waited for ___ (a / an) hour before the bus arrived.` ← `an` (`a` ← `l1g2-a-an-by-letter-not-sound`) + **پرسش استدلال و اطمینان مطابق سند بالادستی:** «چرا برای `hour` گفتیم `an` اما برای `unit` می‌گوییم `a`؟ میزان اطمینانت چقدر است؟».
    6. `v1-l1-g2-q6` (`medium` · `fill-blank` · `supplementary` بر پایهٔ نکتهٔ خط ۱۵۲): `He saw ___ cat in the yard. ___ cat was white. (دو حرف تعریف را با / بنویس)` ← پذیرش `a / the`، `a / The`، `a, the`، `a - the` (خطایابی `a / a`، `the / a`، `the / the` ← `l1g2-article-first-vs-second-mention`).
    7. `v1-l1-g2-q7` (`hard` · `word-order` · `textbook` درس ۲ خط ۴۱): مرتب‌سازی جمرساک `a nice small black metal box` با بانک واژه `["metal", "a", "black", "box", "small", "nice"]` + نگاشت هر ترتیب اشتباه به `l1g2-adjective-order-jamersak` همراه با تشخیص دقیقِ «کدام صفت باید به اسم نزدیک‌تر باشد».
    8. `v1-l1-g2-q8` (`hard` · `word-order` · `textbook` درس ۱ خط ۱۶۴): مرتب‌سازی کامل مثال منبع `a nice big new blue Italian cotton shirt` با بانک واژه `["Italian", "a", "blue", "shirt", "new", "cotton", "big", "nice"]` + **پرسش استدلال و اطمینان مطابق سند بالادستی:** «در ترتیب صفات، چرا `cotton` دقیقاً کنار `shirt` قرار گرفت و کدام نشانه تو را راهنمایی کرد؟ میزان اطمینانت چقدر است؟».
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l1-g2-extra-items.ts` *(سقف ≤ ۱۱۵ خط)*
  - **۲ تمرین تقویتی (Reinforcement) پس از بازآموزی:**
    - `v1-l1-g2-ref-1` (`fill-blank` · `textbook` خط ۱۴۷): `This textbook has ___ (a / an) unit about saving nature.` ← `a` (`an` ← `l1g2-a-an-by-letter-not-sound`).
    - `v1-l1-g2-ref-2` (`word-order` · `textbook` درس ۲ خط ۴۲): مرتب‌سازی جمرساک `a beautiful old wooden house` با بانک واژه `["wooden", "a", "house", "old", "beautiful"]`.
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳:**
    - `v1-l1-g2-tr-1` (`mcq` · `textbook` درس ۲ خط ۴۰): `My brother has a ___ cat.` ← `pretty big brown Asian` (دام‌های `pretty big Asian brown`, `big pretty brown Asian`, `big brown pretty Asian` ← `l1g2-adjective-order-jamersak`).
    - `v1-l1-g2-tr-2` (`mcq` · `textbook` درس ۱ خط ۱۹): `Most of the professors who are going ___ us English at university are from ___ Mexico and ___ USA.` ← `to teach / - / the` (دام `to teach / - / an` ← `l1g2-a-an-by-letter-not-sound`، `teach / the / an` و `teach / a / the` ← `l1g2-article-first-vs-second-mention`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l1-g2.ts` *(سقف ≤ ۱۵۵ خط)*
  - متادیتای کامل (`bookId: "vision-one"`, `lessonId: "l1-g2"`, `lessonNumber: 1`) و پیش‌نیازها (`g9-1-3` حروف تعریف و `g9-1-4` جمع بستن و صفات).
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق سند بالادستی):
    1. کدام جفت ترکیب بر پایهٔ آوای آغازین درست است: `an hour / a unit` یا `a hour / an unit`؟ چرا؟
    2. شکل جمع درست `knife / roof / piano / sheep` و ترتیب درست در `a ___ ___ box` میان `wooden` و `small` کدام است؟
  - **۶ مثال با تفکیک شفاف `origin`:** ۱ مثال منبع (`I bought a nice big new blue Italian cotton shirt.`) + ۵ مثال تکمیلی برچسب‌دار مطابق سند بالادستی (`He saw a cat in the yard. The cat was white.`، `She has a nice small old wooden box.`، `There are five sheep on the farm.`، `He is an honest man.`، `She studies at a university.`).
  - **راهنمای ایمن مسیر ابهام (`ambiguousFallbackFa`):** چک‌لیست سه‌گانهٔ «تلفظ اول برای `a/an`»، «جدول استثناهای جمع (`roofs, beliefs, pianos, sheep, species, men, children, mice`)» و «خواندن رمز جمرساک از سمت اسم به عقب».
  - **پیکربندی تمرین بازیابی بعدی (`retrievalPrompt` — ۲ ورودی مطابق سند بالادستی):**
    1. `l1g2-ret-jamersak` (`nouns-jamersak-phrase`): نوشتن یک عبارت اسمی تازه شامل معرف + ۳ صفت از رده‌های مختلف جمرساک + اسم.
    2. `l1g2-ret-plural` (`nouns-exception-plural`): نوشتن یک جملهٔ انگلیسی با به کار بردن یکی از جمع‌های استثنای منبع (`roofs / beliefs / pianos / sheep / series / species / children / mice`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 5, minDistinctFormats: 3, requireSpecialCase: true }` (حداقل ۵ پاسخ درست از هر **۳ قالب** چندگزینه‌ای، جای‌خالی و مرتب‌سازی جمرساک + عبور از هر دو چرخهٔ استثنا).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/registry.ts` *(سقف ≤ ۵۰ خط)*
  - ایمپورت و ثبت `V1_L1_G2_TOPIC` با کلید `vision-one:l1-g2`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/v1-l1-g2.test.ts` *(سقف ≤ ۱۸۵ خط)* + ویرایش کمینهٔ `v1-r1.test.ts`، `v1-r2.test.ts` و `v1-l1-g1.test.ts` *(به‌روزرسانی مبحث ثبت‌نشده از `l1-g2` به `l2-g1`)*
  - آزمون رجیستری، کل تمرین‌های اصلی/تقویتی/انتقالی، هر ۴ کد خطا، بازخورد دقیق `detailFa` روی جابه‌جایی جمرساک، تفکیک لغزش املایی از خطای گرامری، فعال‌سازی بازآموزی با نوار ج←م←ر←س←ا←ک پس از ۲ خطای پیاپی، عبور متوالی از **هر دو** چرخهٔ استثنا (`a/an` آوایی و استثناهای جمع)، معیار پایان ۳قالبی (`minCorrect: 5`, `minDistinctFormats: 3`, هر دو استثنا)، تمرین بازیابی ۲بخشی و کنترل خودکار سقف `≤ ۱۹۰` خط.

**معیار پذیرش قدم ۲:**
- [x] تمام ۹ فایل تست واحد در `src/lib/grammar-practice/__tests__/*.test.ts` و `grammar-studio-upgrade.test.ts` ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشته باشد و `src/data/vision-one/*` دست‌نخورده بماند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۲ (`2026-12-06`):**
> - **تست‌های واحد:** `۵۱ / ۵۱` آزمون سبز (`npx --yes tsx --test src/lib/grammar-practice/__tests__/*.test.ts src/lib/grammar-studio-upgrade.test.ts` — شامل پوشش کامل `v1-l1-g2.test.ts` برای رجیستری، تفکیک `۱` مثال منبع و `۵` مثال تکمیلی، هر ۴ کد خطا و `detailFa` جمرساک، بازآموزی با `sequenceStrip`، عبور متوالی از هر ۲ چرخهٔ ۶مرحله‌ای استثنا، معیار ۳قالبی و بازیابی ۲بخشی).
> - **کنترل سقف خطوط خام (`split("\n").length`):** `v1-l1-g2-special-cases.ts` (`174 ≤ 185`)، `v1-l1-g2-rules.ts` (`101 ≤ 155`)، `v1-l1-g2-items.ts` (`156 ≤ 185`)، `v1-l1-g2-extra-items.ts` (`88 ≤ 115`)، `v1-l1-g2.ts` (`124 ≤ 155`)، `registry.ts` (`40 ≤ 50`)، `v1-l1-g2.test.ts` (`180 ≤ 185`) — همه زیر سقف مصوب و بدون هیچ ایمپورت React/DOM.
> - **ایزولاسیون داده‌ها:** مبحث ثبت‌نشده در `v1-r1.test.ts`، `v1-r2.test.ts` و `v1-l1-g1.test.ts` به `l2-g1` به‌روزرسانی شد و فایل‌های `src/data/vision-one/*` کاملاً دست‌نخورده باقی ماندند.

---

### قدم ۳: اتصال کمینهٔ UI برای نوار بصری ج←م←ر←س←ا←ک و تست استقلال استور (`Minimal UI Wiring`)

**هدف:** نمایش واکنش‌گرا و خوانای نوار بصری **ج←م←ر←س←ا←ک** در کارت بازآموزی برای `l1-g2` بدون هیچ تغییری در ظاهر `r1`، `r2` و `l1-g1`، همراه با پوشش کامل استقلال استور و سقف حجم فایل‌ها در تست جامع استودیو.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/components/book/grammar/practice/remediation-card.tsx` *(سقف ≤ ۱۴۵ خط؛ پس از ویرایش `135` خط)*
  - در صورت وجود `remediation.sequenceStrip`، نمایش یک کادر منظم با عنوان فارسی، راهنمای جهت خواندن رمز از سمت اسم و شبکه/نوار گام‌های ترتیبی (`badgeFa` + `labelFa` + مثال انگلیسی `dir="ltr"` با `font-en`)؛ برای `r1`، `r2` و `l1-g1` خروجی بدون تغییر باقی می‌ماند.
- [x] **ویرایش کمینه:** `src/lib/grammar-studio-upgrade.test.ts` *(سقف ≤ ۱۸۸ خط؛ پس از ویرایش `177` خط)*
  - افزودن `jamersak-order.ts`، `retrieval-nouns-determiners.ts` و همهٔ فایل‌های `v1-l1-g2-*` به کنترل خودکار سقف `≤ ۱۹۰` خط.
  - افزودن آزمون استقلال ثبت پیشرفت `vision-one:l1-g2` از `r1`، `r2`، `l1-g1` و `completedByBook`.

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد، بیلد (`compile_applet`) و لینت (`lint_applet`) بدون خطا عبور کنند.
- [x] تمام فایل‌های ویرایش‌شده زیر سقف `≤ ۱۹۰` خط بمانند و رفتار `r1`، `r2` و `l1-g1` بدون هیچ رگرسیونی حفظ شود.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۳ (`2026-12-06`):**
> - **کنترل سقف خطوط خام (`split("\n").length`):** `remediation-card.tsx` (`135 ≤ 145`) و `grammar-studio-upgrade.test.ts` (`177 ≤ 188`) — هر دو زیر سقف مصوب.
> - **تست، بیلد و لینت:** `۵۱ / ۵۱` آزمون واحد سبز، `compile_applet` موفق (`Build succeeded`) و `lint_applet` (`eslint .`) بدون هیچ خطا یا هشدار.
> - **ممیزی بصری هدفمند مرورگر (`playwright-cli`):** نوار بصری ۸خانه‌ای جمرساک (`sequenceStrip`) در کارت بازآموزی `#grammar-l1-g2` روی دسکتاپ (`1440×900`) و موبایل (`390×844`) با `0` خطای کنسول، چیدمان LTR تمیز (`a → nice → big → new → blue → Italian → cotton → shirt`) و سرریز افقی `0px` راستی‌آزمایی شد و یک جابه‌جایی جزئی جهت‌نمایی در تیتر مقایسهٔ `a/an` نیز اصلاح گردید.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری مبحث `vision-one:l1-g2` در مرورگر واقعی (دسکتاپ تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق بازخورد جمرساک، نوار بصری بازآموزی و هر دو چرخهٔ مورد ویژه، حفظ رفتار مستقل `#grammar-l2-g1`، تأیید بیلد/لینت و به‌روزرسانی سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام فایل‌های تست واحد در `src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`.
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های ایجاد/ویرایش‌شده در قدم‌های ۱ تا ۳ و دست‌نخوردگی کامل `src/data/vision-one/*`.
  - [x] اجرای هم‌زمان `compile_applet` و `lint_applet`.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=vision-one&view=grammar` ← باز کردن `#grammar-l1-g2` و تأیید حفظ رفتار طبیعی روی مبحث ثبت‌نشدهٔ `#grammar-l2-g1`.
  - [x] عبور کامل از جریان `l1-g2`:
    - بررسی تشخیصی ۲سؤالی آغازین (`an hour / a unit` و جمع/ترتیب صفت) ← ورود به تمرین‌ها.
    - آزمون نردبان خطا روی MCQهای منبع درس ۱ (`q1–q3`) و حل درست آن‌ها.
    - آزمون جای‌خالی‌های `q4–q6` (شامل تفکیک لغزش املایی از خطای گرامری روی `knivs` ← اصلاح به `knives`، `an` در `an hour` با کادر استدلال/اطمینان، و دوجای‌خالی اشارهٔ اول/دوم `a / The`).
    - آزمون ۲ خطای پیاپی روی ترتیب صفات جمرساک (در `q7` ← دریافت بازخورد دقیقِ «کدام صفت باید به اسم نزدیک‌تر باشد») ← نمایش **کارت بازآموزی با نوار بصری ج←م←ر←س←ا←ک** و جدول مقایسه ← حل ۲ تمرین تقویتی (`a` در `a unit` و مرتب‌سازی `a beautiful old wooden house`).
    - تکمیل `q7` و `q8` (`a nice big new blue Italian cotton shirt` همراه با کادر استدلال/اطمینان) و تحقق معیار ۳قالبی (`≥ ۵` پاسخ درست از ۳ قالب `mcq`، `fill-blank` و `word-order`).
    - عبور کامل از **هر دو چرخهٔ ۶مرحله‌ای مورد ویژه**:
      1. `چرخهٔ ۱ از ۲` (`a/an` آوایی: خطای عمدی در تشخیص ۴تایی ← گام ۵ ← انتخاب `an / a / an / a` ← تثبیت `a` در `university` و `an` در `honest student`).
      2. `چرخهٔ ۲ از ۲` (استثناهای جمع: خطای عمدی در تشخیص ۶تایی ← گام ۵ ← انتخاب `knives, roofs, tomatoes, pianos, mice, sheep` ← تثبیت `ten sheep and two pianos` و `roofs`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` همراه با یادآوری نبود تسلط دائمی.
    - تست تمرین بازیابی ۲بخشی (عبارت اسمی `a nice small old wooden box` + جملهٔ `There are five sheep on the farm.`) و مشاهدهٔ بازخورد ساختاری آفلاین.
    - ریلود کامل صفحه در تم تیره و تأیید ماندگاری `practiceProgressByBook["vision-one"]["l1-g2"].passed === true` در `vision_grammar_studio_v2`، نمایش `تمرین گذرانده شد` در هدر `#grammar-l1-g2` کاملاً مستقل از «مطالعه شد»، `r1`، `r2` و `l1-g1`.
  - [x] بررسی بصری اسکرین‌شات‌های دسکتاپ (روشن و تیره) و موبایل `390×844`: خوانایی فارسی RTL و انگلیسی LTR (به‌ویژه نوار بصری ج←م←ر←س←ا←ک در موبایل)، سرریز افقی `0px` و `0` خطا/هشدار در کنسول مرورگر.
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `l1-g2` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی نهایی و راستی‌آزمایی قدم ۴ (`2026-12-06`):**
> - **تست‌های خودکار و سقف خطوط:** `۵۱ / ۵۱` آزمون واحد سبز (`npx --yes tsx --test src/lib/grammar-practice/__tests__/*.test.ts src/lib/grammar-studio-upgrade.test.ts`)؛ تمام ۱۸ فایل ایجاد/ویرایش‌شده در قدم‌های ۱ تا ۳ بین `۴۰` تا `۱۸۶` خط خام (`≤ ۱۹۰`)؛ فایل‌های `src/data/vision-one/*` بدون هیچ تغییری حفظ شدند.
> - **بیلد و لینت هم‌زمان:** `compile_applet` (`Build succeeded`) و `lint_applet` (`eslint .`) هر دو بدون خطا و هشدار عبور کردند.
> - **ممیزی سرتاسری مرورگر زنده (`playwright-cli` / Chromium):**
>   - ایزولاسیون `#grammar-l2-g1` تأیید شد (`l2HasPractice === 0`).
>   - کل مسیر `#grammar-l1-g2` از ۲ پرسش تشخیصی ← `q1` (پله ۱ و تلاش مجدد) تا `q3` ← `q4` (تفکیک لغزش املایی `knivs` از خطای گرامری و اصلاح به `knives`) ← `q5` (کادر استدلال/اطمینان) ← `q6` (`a / The`) ← `q7` (۲ خطای پیاپی جمرساک با پیام دقیق `به اسم نزدیک‌تر` ← کارت بازآموزی با نوار بصری ۸خانه‌ای جمرساک ← `ref-1` و `ref-2`) ← `q8` (۷ بخش جمرساک + کادر استدلال) ← هر دو چرخهٔ ۶مرحله‌ای مورد ویژه (`چرخهٔ ۱ از ۲` و `چرخهٔ ۲ از ۲` با آزمون گام ۵ و تثبیت بافت تازه) ← بنر پایان با یادآوری نبود تسلط دائمی ← بازیابی ۲بخشی (`a nice small old wooden box` + `There are five sheep on the farm.` با عبور همهٔ چک‌های ساختاری) ← تغییر به تم تیره و ریلود کامل صفحه با ماندگاری `practiceProgressByBook["vision-one"]["l1-g2"].passed === true`، نمایش نشان `تمرین گذرانده شد` مستقل از `مطالعه شد` و سرریز افقی `0px` در دسکتاپ روشن/تیره (`1280×800`) و موبایل (`390×844`) و `0` خطا/هشدار در کنسول مرورگر با موفقیت تأیید شد.
> - **اسناد پوشش:** ردیف `l1-g2` در `grammar-teaching-system-master-plan.md` به `تمرین و بازخورد اضافه شد` تغییر یافت و این نقشهٔ راه با وضعیت `۴ / ۴` بسته شد.
