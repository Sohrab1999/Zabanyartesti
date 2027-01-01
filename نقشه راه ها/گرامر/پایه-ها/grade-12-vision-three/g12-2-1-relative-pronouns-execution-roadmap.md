# نقشهٔ راه اجرایی مبحث `[g12-2-1]` — ضمایر موصولی (`Relative Pronouns & Clauses`)

> **پایه / کتاب / درس:** پایه دوازدهم · `grade-12` (Vision Three — جزوهٔ جامع جمال احمدی و همکاران) · درس ۲ — **نخستین مبحث درس ۲ پایه دوازدهم (`۱ / ۳` درس ۲)، پنجمین مبحث پایه دوازدهم (`۵ / ۹` در سند جامع؛ `۵ / ۷` در `grammar.ts`)**  
> **شناسهٔ مبحث:** `g12-2-1` (کلید سراسری رجیستری: `grade-12:g12-2-1` — **بیست‌وپنجمین مبحث ثبت‌شده در کل سیستم**)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۱ (`2026-12-11`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۶، ردیف `g12-2-1`، خط ۱۷۸)*  
> - [`../grade-12__g12-1-1_to_g12-3-2.md`](../grade-12__g12-1-1_to_g12-3-2.md) *(خطوط ۵۴۰ تا ۶۸۰)*  
> **منبع اصلی:** `src/data/grade-12/grammar.ts` *(خطوط ۱۰۵۷ تا ۱۳۹۰: ۷ ضمیر، ۹ نکتهٔ کنکوری، ۴ حالت حذف ضمیر و قانون کاما)* + ۱۰ تست رسمی درس ۲ (`src/data/grade-12/questions-lesson-2.ts` خطوط ۴۳–۵۲) + ۲ تست امتحان نهایی ۱۴۰۱ (`src/data/grade-12/questions-comprehensive.ts` خطوط ۲۹ و ۴۰)  
> **وضعیت اجرا:** تکمیل شد ✅

---

## ۰. قیدهای معماری، پوشش منبع و حفاظت از اشکال‌های چاپی

1. **۱۰۰٪ آفلاین و قاعده‌محور + ماژول تحلیلگر خالص ضمایر موصولی (`relative-pronouns.ts`):**
   - بدون تماس شبکه، بدون LLM و بدون تغییر در UI (`src/components/book/grammar/*`) یا فایل‌های داده (`src/data/grade-12/*`).
   - ماژول خالص `src/lib/grammar-practice/relative-pronouns.ts` (`≤ ۱۵۵` خط) شامل `RELATIVE_PRONOUNS_7`، `QUANTIFIER_PREP_PATTERNS_6`، `THAT_TRIGGER_CUES` و ۶ تابع خالص تشخیص هر ۶ کد خطای سند بالادستی + اعتبارسنجی ۳ محور بازیابی آفلاین:
     - `detectResumptivePronoun(text)` (`g12-2-1-resumptive-pronoun`)
     - `detectPrepWithWhoOrThat(text)` (`g12-2-1-prep-with-who-or-that`)
     - `detectThatAfterComma(text)` (`g12-2-1-that-after-comma`)
     - `detectWhoForPossession(text)` (`g12-2-1-who-vs-whose-possession`)
     - `detectWhereWithVerbOrPrep(text)` (`g12-2-1-where-with-verb-or-prep`)
     - `detectReducedActivePassiveSwap(text)` (`g12-2-1-reduced-active-passive-swap`)
     - `detectValidRelativeClauseSentence(text, axis)` برای ۳ محور بازیابی (`g12-2-1-core-possession`، `g12-2-1-prep-comma-what`، `g12-2-1-where-reduced`).
2. **حفاظت صریح در برابر ۳ اشکال چاپی ممیزی‌شده در منبع (بدون دست‌کاری `src/data/grade-12/grammar.ts`):**
   - **خط ۱۱۶۲ (`Italy is the country where / in which I want to visit.`):** فعل `visit` متعدی است و `in` نمی‌گیرد؛ این جمله هرگز در بانک تمرین نمی‌آید و تست واحد نبود آن را قفل می‌کند.
   - **خط ۱۲۹۳ (`Everywhere that I go remember his gentle face.`):** فاعل `I` پیش از `remember` در چاپ جزوه جا افتاده؛ هرگز صورت ناقص تکرار نمی‌شود.
   - **خطوط ۱۰۹۱ و ۱۱۰۵ (`talked to, was` و `at university, was`):** ویرگول تکی جداکنندهٔ فاعل از فعل در نگارش استاندارد نادرست است؛ در تمام متون جدید `g12-2-1` نقطه‌گذاری استاندارد رعایت می‌شود.
3. **پوشش ۶ تست رسمی درس ۲ و امتحانات نهایی ۱۴۰۱:**
   - استفادهٔ عینی از `QUESTIONS_LESSON_2` خطوط `L50` (`who` فاعلی)، `L48` (`which` فاعلی)، `L46` (`with whom` بعد از حرف اضافه)، `L47` (`My sister, whom ...` بعد از کاما) و هر ۲ تست امتحان نهایی `QUESTIONS_COMPREHENSIVE` خطوط `L29` (خرداد ۱۴۰۱) و `L40` (شهریور ۱۴۰۱).
4. **قواعد پذیرش معادل‌های معتبر:**
   - در جای‌خالی آزادِ مفعولیِ انسان بدون حرف اضافه و کاما (`q7`)، هر سه پاسخ `whom`، `who` و `that` صحیح پذیرفته می‌شوند و اولویت تستی منبع (`whom > who > that`) در توضیح یادآوری می‌شود.
   - در `tr-2` (`Stratford is the town ___ Shakespeare was born.`) هر دو پاسخ `where` و `in which` پذیرفته می‌شوند.
5. **سقف سخت خطوط (`≤ ۱۹۰` خط خام) و انتقال ایزولاسیون به `grade-12:g12-2-2` (`Conditional Sentences`):**
   - فایل‌های مشترک `module-types.ts` (`93`)، `retrieval-dispatch.ts` (`42`)، `retrieval-checker.ts` (`159`)، `registry.ts` (`42`) و `grammar-studio-upgrade.test.ts` (`185`) دست‌نخورده می‌مانند.

---

## ۱. فهرست کامل فایل‌های ایجاد و ویرایش (قانون ۱)

```text
src/lib/grammar-practice/
├── retrieval-target-types.ts                                    (قدم ۱ — ویرایش ۱خطی: افزودن ۳ حالت g12-2-1-*؛ ۳۱ ≤ 35 خط)
├── relative-pronouns.ts                                         (قدم ۱ — ایجاد: تحلیلگر خالص ۷ ضمیر + ۶ تشخیص خطا + اعتبارسنجی ۳ محور بازیابی؛ ۱۲۱ ≤ 155 خط)
├── retrieval-relative-pronouns.ts                               (قدم ۱ — ایجاد: بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی g12-2-1 با ۹ چک ساختاری؛ ۱۴۷ ≤ 160 خط)
├── retrieval-grade-12.ts                                        (قدم ۱ — ویرایش ۲خطی: اتصال ["g12-2-1-", checkRelativePronounsRetrievalSentence]؛ ۲۶ ≤ 35 خط)
├── topics/
│   ├── grade-12-topics.ts                                       (قدم ۲ — ویرایش ۱خطی: ثبت G12_2_1_TOPIC؛ ۱۰ ≤ 15 خط)
│   ├── g12-2-1-special-case-prep-comma-what.ts                  (قدم ۲ — ایجاد: مورد ویژه ۱ — دو دیوار ممنوعهٔ that [حرف اضافه و کاما]، what، of whom/which و superlative+that؛ ۱۱۸ ≤ 145 خط)
│   ├── g12-2-1-special-case-where-reduced-clauses.ts            (قدم ۲ — ایجاد: مورد ویژه ۲ — تفکیک where از which و ۴ حالت حذف/کاهش جمله‌واره [V-ing در برابر P.P.]؛ ۱۱۸ ≤ 145 خط)
│   ├── g12-2-1-rules.ts                                         (قدم ۲ — ایجاد: ۶ کد خطای g12-2-1 + بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR؛ ۱۳۷ ≤ 175 خط)
│   ├── g12-2-1-items-core.ts                                    (قدم ۲ — ایجاد: ۵ تمرین اصلی q1..q5 شامل L50, L48, L46، خرداد ۱۴۰۱ L29 و whose خط ۱۱۹۵؛ ۹۷ ≤ 145 خط)
│   ├── g12-2-1-items-advanced.ts                                (قدم ۲ — ایجاد: ۵ تمرین اصلی q6..q10 شامل حذف ضمیر تکراری، مفعولی چندپاسخی، what، خطایابی و مرتب‌سازی+استدلال؛ ۱۱۱ ≤ 145 خط)
│   ├── g12-2-1-extra-items.ts                                   (قدم ۲ — ایجاد: ۲ تمرین تقویتی [خط ۱۲۲۲ و L47] + ۲ تمرین انتقالی [شهریور ۱۴۰۱ L40 و where/in which خط ۱۱۶۴]؛ ۸۶ ≤ 130 خط)
│   └── g12-2-1.ts                                               (قدم ۲ — ایجاد: تجمیع کامل مبحث، تشخیصی ۳سؤالی، مثال‌های منبع+تکمیلی، بازیابی ۳بخشی؛ ۱۱۴ ≤ 175 خط)
└── __tests__/
    ├── relative-pronouns-retrieval.test.ts                      (قدم ۱ — ایجاد: تست تحلیلگر، ۶ خطا، ۳ محور بازیابی و سقف خطوط؛ ۱۲۲ ≤ 165 خط)
    ├── g12-2-1.test.ts                                          (قدم ۲ — ایجاد: تست ۲۵ مبحث، ایزولاسیون g12-2-2، حفاظت ۳ خطای منبع، ۶ تست رسمی، نشست کامل؛ ۱۷۳ ≤ 185 خط)
    ├── v1-r1.test.ts .. g12-1-4.test.ts (۲۴ فایل)               (قدم ۲ — ویرایش کمینه: انتقال ایزولاسیون از grade-12:g12-2-1 به grade-12:g12-2-2)
    ├── grade-11-studio-guard.test.ts                            (قدم ۳ — ویرایش خط ۱۶: انتقال به grade-12:g12-2-2؛ ۱۳۶ ≤ 165 خط)
    └── grade-12-studio-guard.test.ts                            (قدم ۳ — ویرایش: ایزولاسیون هم‌زمان g12-1-1..g12-2-1 و گارد سقف خطوط کل فایل‌های g12-2-1؛ ۱۱۹ ≤ 165 خط)
```

---

## ۲. پیگیری قدم‌به‌قدم و گزارش‌های ممیزی

### قدم ۱: تحلیلگر خالص `relative-pronouns.ts`، بازیابی ۳بخشی `retrieval-relative-pronouns.ts` و اتصال در `retrieval-grade-12.ts`
- **وضعیت:** تکمیل شد ✅
- **نتیجهٔ ممیزی قدم ۱:**
  - `npx tsx --test src/lib/grammar-practice/__tests__/relative-pronouns-retrieval.test.ts`: **۴/۴ قبول (`0` شکست)**؛ هر ۶ کد خطا (`resumptive-pronoun`، `prep-with-who-or-that`، `that-after-comma`، `who-vs-whose-possession`، `where-with-verb-or-prep` شامل گارد `visit` خط ۱۱۶۲، و `reduced-active-passive-swap`) بدون خطای مثبت کاذب (از جمله `on that car accident`) تأیید شدند.
  - دو اصلاح دقیق در ممیزی اول روی `relative-pronouns.ts` انجام و قفل شد: `[A-Za-z]+` در `REDUCED_SWAP_PATTERNS` برای `talked to Richard` و گروه‌بندی فاصلهٔ مفعول `(?:(?:me|you|him|her|us|them)\s+)?` در `WHAT_NO_ANTECEDENT_RE` برای `tell you what`.
  - `eslint`: `0` خطا/هشدار؛ حجم خطوط: `retrieval-target-types.ts` (`31 ≤ 35`)، `relative-pronouns.ts` (`121 ≤ 155`)، `retrieval-relative-pronouns.ts` (`147 ≤ 160`)، `retrieval-grade-12.ts` (`26 ≤ 35`)، `relative-pronouns-retrieval.test.ts` (`122 ≤ 165`) — ۱۰۰٪ Pure TS بدون React/DOM.

---

### قدم ۲: ماژول‌های ۷گانهٔ محتوای `grade-12:g12-2-1`، ثبت در `grade-12-topics.ts` و انتقال ۲۴ تست پیشین به `grade-12:g12-2-2`
- **وضعیت:** تکمیل شد ✅
- **نتیجهٔ ممیزی قدم ۲:**
  - `npx tsx --test src/lib/grammar-practice/__tests__/g12-2-1.test.ts`: **۴/۴ قبول (`0` شکست)**؛ ثبت ۲۵ مبحث (`g12-1-1..g12-2-1` در پایه دوازدهم) و ایزولاسیون کامل `grade-12:g12-2-2` (`Conditional Sentences`) تأیید شد.
  - تطبیق عینی هر ۶ تست رسمی (`QUESTIONS_LESSON_2` خطوط `L50/L48/L46/L47` + `QUESTIONS_COMPREHENSIVE` خرداد ۱۴۰۱ `L29` و شهریور ۱۴۰۱ `L40`)، حفاظت صریح در برابر هر ۳ اشکال چاپی منبع (خطوط ۱۱۶۲، ۱۲۹۳، ۱۰۹۱/۱۱۰۵)، پذیرش معادل‌های معتبر (`whom/who/that` در `q7` و `where/in which` در `tr-2`)، خلوص LTR در تمام کارت‌های بازآموزی و هر دو مورد ویژه، و نشست کامل آموزشی با بازآموزی + هر دو چرخهٔ ۶مرحله‌ای + بازیابی ۳محوره تأیید شدند.
  - حجم خطوط: `grade-12-topics.ts` (`10 ≤ 15`)، `g12-2-1-special-case-prep-comma-what.ts` (`118 ≤ 145`)، `g12-2-1-special-case-where-reduced-clauses.ts` (`118 ≤ 145`)، `g12-2-1-rules.ts` (`137 ≤ 175`)، `g12-2-1-items-core.ts` (`97 ≤ 145`)، `g12-2-1-items-advanced.ts` (`111 ≤ 145`)، `g12-2-1-extra-items.ts` (`86 ≤ 130`)، `g12-2-1.ts` (`114 ≤ 175`)، `g12-2-1.test.ts` (`173 ≤ 185`).

---

### قدم ۳: توسعهٔ گارد استور پایه دوازدهم (`grade-12-studio-guard.test.ts`) و انتقال خط ۱۶ گارد پایه یازدهم
- **وضعیت:** تکمیل شد ✅
- **نتیجهٔ ممیزی قدم ۳:**
  - انتقال کلید ایزولاسیون به `grade-12:g12-2-2` در ۲۴ فایل تست پیشین، `grade-11-studio-guard.test.ts` (`136 ≤ 165`) و `grade-12-studio-guard.test.ts` (`119 ≤ 165`) همراه با گارد هم‌زمان `g12-1-1..g12-2-1` و گارد سقف خطوط و Pure TS برای هر ۱۱ فایل جدید `g12-2-1`.
  - اجرای کامل تست‌های پروژه (`npx tsx --test src/lib/grammar-studio-upgrade.test.ts src/lib/grammar-practice/__tests__/*.test.ts`): **۲۷۲ / ۲۷۲ قبول (`0` شکست)**؛ `tsc --noEmit`: `0` خطا؛ `eslint`: `0` خطا/هشدار؛ `grammar-studio-upgrade.test.ts` دست‌نخورده (`185` خط) و بدون هیچ تغییر در `src/components/book/grammar/*` یا `src/data/grade-12/*`.

---

### قدم ۴: ممیزی زندهٔ مرورگر کرومیوم (روشن/تیره/تب درس ۲/موبایل)، تیک سند جامع و تأیید نهایی
- **وضعیت:** تکمیل شد ✅
- **نتیجهٔ ممیزی قدم ۴ (Playwright Chromium E2E + بازبینی چشمی اسکرین‌شات‌ها):**
  - **ایزولاسیون زنده:** روی `/?book=grade-12&view=grammar` مبحث ثبت‌نشدهٔ `g12-2-2` (`Conditional Sentences`) فاقد نوار تمرین تطبیقی (`stageBar: 0`) و مبحث `g12-2-1` (`Relative Pronouns`) فعال (`stageBar: 1`) بود.
  - **جریان کامل تعاملی دسکتاپ روشن (`1280×800`):** تشخیصی ۳سؤالی ← تمرین‌های `q1..q5` ← تحریک بازآموزی ۳شاخه‌ای + جدول ۴سطری خالص LTR با ۲ خطای `g12-2-1-resumptive-pronoun` روی `q6` (`remediationTriggered: true`) ← ۲ تمرین تقویتی (`ref-1..2`) ← `q6..q10` (شامل مرتب‌سازی+استدلال `two of whom`) ← مورد ویژه ۱ (`prep-comma-what` با مسیر خطا ← گام ۵ راهنما ← تثبیت، `sc1Done: true`) ← مورد ویژه ۲ (`where-reduced`، `sc2Done: true`) ← بازیابی ۳محوره (`retCount: 3`, `retrievalPassed: true`) ← ماندگاری پس از بارگذاری مجدد صفحه (`persistedBadge: true`، نشان `تمرین: ۱ / ۷` و تیک دوتایی کنار ضمایر موصولی).
  - **دسکتاپ تیره (`1280×800`)، تب گرامر درس ۲ (`/?book=grade-12&view=chapter&lesson=2` با `chStageBar: 1`) و موبایل (`390×844`):** `overflowX: 0px`، `maxLtrOverflow: 0px`، `0` خطای کنسول/صفحه و بازبینی چشمی اسکرین‌شات‌ها بدون شکستگی یا هم‌پوشانی تأیید شد.
  - ردیف `g12-2-1` در `نقشه راه ها/گرامر/grammar-teaching-system-master-plan.md` (خط ۱۷۸) تیک `[x]` خورد و به وضعیت «تمرین و بازخورد اضافه شد» ارتقا یافت.

