# نقشهٔ راه اجرایی مبحث `[l1-g1]` — آینده ساده (`Simple Future Tense — will / be going to`)

> **پایه / کتاب / درس:** پایه دهم · `vision-one` (Vision 1) · درس ۱ (`Saving Nature`)  
> **شناسهٔ مبحث:** `l1-g1` (کلید سراسری رجیستری: `vision-one:l1-g1`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۵ (`2026-12-06`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md)  
> - [`../grade-10-vision-one__r1_to_l4-g3.md`](../grade-10-vision-one__r1_to_l4-g3.md) *(خطوط ۱۵۲ تا ۲۳۳)*  
> - [`../grammar-roadmap-grade-10-vision-one.md`](../grammar-roadmap-grade-10-vision-one.md) *(بخش ۲ — مبحث ۱)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** موتور تمرین، استور و UI ساخته‌شده در [`./r1-present-simple-continuous-execution-roadmap.md`](./r1-present-simple-continuous-execution-roadmap.md) (`۶ / ۶`) و [`./r2-simple-past-execution-roadmap.md`](./r2-simple-past-execution-roadmap.md) (`۴ / ۴`)  
> **وضعیت اجرا:** تکمیل‌شده (`۴ / ۴` قدم تکمیل‌شده — تمام قدم‌ها، تست‌ها، ممیزی مرورگر زنده و دروازه‌های کیفیت تأیید شدند)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
2. **دست‌نخوردگی کامل منابع کتاب:** فایل‌های `src/data/vision-one/grammar.ts` (خطوط ۷۷–۱۲۰) و `src/data/vision-one/questions-grammar-lessons.ts` (خطوط ۷–۲۶) به هیچ وجه تغییر داده نمی‌شوند.
3. **تفکیک دقیق تست‌های درس ۱ (`l1-g1` در برابر `l1-g2`) و افزودن بازخورد فارسی:** از ۲۰ تست درس ۱ در `questions-grammar-lessons.ts`، **۱۶ تست** اختصاصاً متعلق به `l1-g1` (خطوط ۷، ۸، ۱۰، ۱۲، ۱۴–۱۸، ۲۰–۲۶) و **۴ تست** متعلق به `l1-g2` / ترکیبی اسم و حرف تعریف (خطوط ۹، ۱۱، ۱۳، ۱۹) هستند و تست‌های منبع فاقد `explanation` فارسی‌اند. با ثبت `vision-one:l1-g1` در `registry.ts`، پنل تمرین قاعده‌محور اختصاصی با نردبان بازخورد ۳پله‌ای جایگزین خودآزمایی عمومی درس ۱ در `#grammar-l1-g1` می‌شود، در حالی که مبحث ثبت‌نشدهٔ `#grammar-l1-g2` بدون تغییر رفتار قبلی باقی می‌ماند.
4. **پشتیبانی قابل‌تعمیم از «دو چرخهٔ مورد ویژه» و «نمودار تصمیم‌گیری ۳شاخه‌ای»:** مبحث `l1-g1` نخستین مبحث در مجموعه است که **دو استثنای مستقل منبع‌دار** (`Timetable` و `I know / I forgot`) و **نمودار ۳شاخه‌ای بازآموزی** (`حال ساده / be going to / will`) دارد. این دو قابلیت به‌صورت سازگار با گذشته (Backward-Compatible) به موتور مشترک اضافه می‌شوند تا `r1` و `r2` بدون هیچ تغییری کار کنند و تمام ۷۶ مبحث آینده نیز از آن بهره‌مند شوند.
5. **تفکیک شفاف مثال منبع از تکمیلی + پذیرش صورت‌های مخفف استاندارد:** تمامی مثال‌ها و تمرین‌ها دارای `origin: "textbook" | "supplementary"` هستند. در تمرین‌های جای‌خالی، هر دو صورت کامل و مخفف استاندارد (`'ll do / will do`، `'m going to buy / am going to buy`، `'s going to rain / is going to rain`، `won't come / will not come`) پذیرفته می‌شوند و لغزش املایی از خطای دستوری جدا می‌ماند.
6. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام):** هیچ فایل جدید یا ویرایش‌شده‌ای نباید از `۱۹۰` خط خام عبور کند (حاشیهٔ امن زیر سقف `۲۰۰` خط). برای حفظ این سقف، فایل‌های مرزی (`types.ts` و `session-special-case.ts`) به‌صورت تمیز و بدون شکستن ایمپورت‌ها ماژولار می‌شوند.
7. **استقلال پیشرفت و تمیزنویسی لایه‌ها:** پیشرفت تمرین `vision-one:l1-g1` در `practiceProgressByBook["vision-one"]["l1-g1"]` ذخیره می‌شود؛ کاملاً مستقل از `r1`، `r2` و دکمهٔ «مطالعه شد» (`completedByBook`).

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
├── lib/grammar-practice/
│   ├── module-types.ts                                  (قدم ۱ — ایجاد: تایپ‌های ماژولار مورد ویژه، نمودار بازآموزی ۳شاخه‌ای و بازیابی آینده)
│   ├── types.ts                                         (قدم ۱ — ویرایش کمینه: re-export از module-types + افزودن specialCases?: readonly SpecialCaseModule[])
│   ├── session-types.ts                                 (قدم ۱ — ویرایش کمینه: getTopicSpecialCases، getActiveSpecialCase و activeIndex/passedIds)
│   ├── session-special-case.ts                          (قدم ۱ — ویرایش کمینه: گذار خودکار بین چند چرخهٔ ۶مرحله‌ای پی‌درپی با حفظ سقف ≤۱۹۰ خط)
│   ├── session-engine.ts                                (قدم ۱ — ویرایش کمینه: ارجاع به getTopicSpecialCases در ورود به فاز مورد ویژه)
│   ├── retrieval-future-simple.ts                       (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین ۳ جملهٔ آینده: will / be going to / جدول زمانی)
│   ├── retrieval-checker.ts                             (قدم ۱ — ویرایش کمینه: دیسپچ حالت‌های future-* به retrieval-future-simple.ts)
│   ├── registry.ts                                      (قدم ۲ — ویرایش کمینه: ثبت V1_L1_G1_TOPIC با کلید vision-one:l1-g1)
│   ├── topics/
│   │   ├── v1-l1-g1-special-cases.ts                    (قدم ۲ — ایجاد: دو چرخهٔ ۶مرحله‌ای منبع — ۱) جدول زمانی Timetable و ۲) تقابل I know / I forgot)
│   │   ├── v1-l1-g1-rules.ts                            (قدم ۲ — ایجاد: ۵ کد خطای l1-g1، نردبان ۳پله‌ای، نمودار بازآموزی ۳شاخه‌ای)
│   │   ├── v1-l1-g1-items.ts                            (قدم ۲ — ایجاد: ۷ تمرین اصلی ساده/متوسط/دشوار در ۳ قالب + استدلال و اطمینان)
│   │   ├── v1-l1-g1-extra-items.ts                      (قدم ۲ — ایجاد: ۲ تمرین تقویتی پس از بازآموزی + ۲ تمرین انتقالی پس از پلهٔ ۳)
│   │   └── v1-l1-g1.ts                                  (قدم ۲ — ایجاد: متادیتا، تشخیصی ۲سؤالی، مثال‌های منبع/تکمیلی، بازیابی ۳جمله‌ای و صادرات)
│   └── __tests__/
│       ├── multi-special-and-future-retrieval.test.ts   (قدم ۱ — ایجاد: تست چرخهٔ چندگانهٔ مورد ویژه و بررسی‌کنندهٔ ۳جمله‌ای آینده)
│       ├── v1-l1-g1.test.ts                             (قدم ۲ — ایجاد: تست جامع تمرین‌ها، ۵ کد خطا، هر دو استثنا و سقف ≤۱۹۰ خط)
│       └── v1-r1.test.ts                                (قدم ۲ — ویرایش کمینه: تنظیم آزمون مبحث ثبت‌نشده از l1-g1 به l1-g2)
│
├── lib/grammar-studio-upgrade.test.ts                   (قدم ۳ — ویرایش کمینه: افزودن فایل‌های l1-g1 به کنترل سقف خطوط و تست استقلال استور)
│
└── components/book/grammar/practice/
    ├── remediation-card.tsx                             (قدم ۳ — ویرایش کمینه: رندر نمودار تصمیم‌گیری ۳شاخه‌ای اختیاری decisionBranches)
    ├── special-case-cycle.tsx                           (قدم ۳ — ویرایش کمینه: نمایش نشانگر «چرخهٔ ۱ از ۲» در هدر هنگام چندچرخه‌ای بودن)
    └── grammar-practice-panel.tsx                       (قدم ۳ — ویرایش کمینه: پاس دادن activeSpecialCase و cycleIndex/totalCycles به SpecialCaseCycle)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | تعمیم موتور به چند چرخهٔ مورد ویژه، نمودار ۳شاخه‌ای و بازیابی آینده | Domain / Pure Logic | `module-types.ts`, `retrieval-future-simple.ts`، به‌روزرسانی `types`, `session-*`, `retrieval-checker` + تست واحد | زیرساخت `r1/r2` | تکمیل‌شده |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `vision-one:l1-g1` و ثبت در رجیستری | Content / Data | `v1-l1-g1-special-cases.ts`, `rules`, `items`, `extra-items`, `v1-l1-g1.ts`, ثبت در `registry.ts` + تست واحد | قدم ۱ | تکمیل‌شده |
| **قدم ۳** | اتصال UI برای نمودار تصمیم‌گیری ۳شاخه‌ای و چند چرخهٔ مورد ویژه | Presentation / UI | به‌روزرسانی کمینهٔ `remediation-card.tsx`، `special-case-cycle.tsx`، `grammar-practice-panel.tsx` و `grammar-studio-upgrade.test.ts` | قدم ۱ و ۲ | تکمیل‌شده |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ/موبایل/تیره) و بستن دروازه‌های کیفیت | QA / Verification | ممیزی زنده روی `#grammar-l1-g1` و `#grammar-l1-g2`، RTL/LTR، Lint/Build، تست‌ها و ثبت پوشش در سند جامع | قدم ۳ | تکمیل‌شده |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** تعمیم موتور به چند چرخهٔ مورد ویژه، نمودار ۳شاخه‌ای و بررسی‌کنندهٔ بازیابی آینده (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `vision-one:l1-g1` و ثبت در رجیستری (`Content & Registry`)
- [x] **قدم ۳:** اتصال ویژگی‌های UI برای نمودار تصمیم‌گیری ۳شاخه‌ای و چرخهٔ چندگانهٔ مورد ویژه (`Minimal UI Wiring`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: تعمیم موتور به چند چرخهٔ مورد ویژه، نمودار ۳شاخه‌ای و بررسی‌کنندهٔ بازیابی آینده (`Domain Extensions`)

**هدف:** ارتقای تمیز و ۱۰۰٪ سازگار با گذشتهٔ موتور خالص گرامر برای پشتیبانی از (۱) بیش از یک چرخهٔ ۶مرحله‌ای مورد ویژه به‌صورت پشت‌سرهم، (۲) داده‌ساختار نمودار تصمیم‌گیری ۳شاخه‌ای در کارت بازآموزی، و (۳) بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۳جمله‌ای آینده ساده (`will` / `be going to` / حال سادهٔ جدول زمانی) بدون عبور هیچ فایلی از سقف `۱۹۰` خط.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/module-types.ts` *(سقف ≤ ۹۵ خط · محقق‌شده: `86` خط)*
  - انتقال تمیز تایپ‌های `SpecialCaseComparison`، `SpecialCaseModule`، `RemediationComparisonRow`، `RemediationReferenceAction`، `RemediationPack`، `RetrievalTargetTense`، `RetrievalPromptField`، `RetrievalPromptConfig` و `CompletionRule` از `types.ts` به این ماژول.
  - تعریف تایپ `RemediationDecisionBranch`:
    `{ conditionFa: string; choiceEn: string; cuesFa: string; exampleEn: string }` و افزودن `decisionBranches?: readonly RemediationDecisionBranch[]` روی `RemediationPack`.
  - گسترش `RetrievalTargetTense` با سه مقدار جدید:
    `"future-will" | "future-going-to" | "future-timetable"`.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/types.ts` *(سقف ≤ ۱۲۰ خط · محقق‌شده: `114` خط)*
  - `export * from "./module-types"` (حفظ ۱۰۰٪ سازگاری تمام ایمپورت‌های فعلی).
  - افزودن فیلد اختیاری `specialCases?: readonly SpecialCaseModule[]` در `GrammarPracticeTopic` در کنار `specialCase?: SpecialCaseModule`.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/session-types.ts` *(سقف ≤ ۱۸۵ خط · محقق‌شده: `173` خط)*
  - افزودن `activeIndex: number` و `passedIds: readonly string[]` در `SpecialCaseProgress`.
  - افزودن توابع خالص `getTopicSpecialCases(topic)` (برمی‌گرداند `topic.specialCases ?? (topic.specialCase ? [topic.specialCase] : [])`) و `getActiveSpecialCase(state, topic)`.
  - جست‌وجو در تمام چرخه‌های `getTopicSpecialCases(topic)` داخل `findPracticeItemById` و بررسی وجود مورد ویژه در `createInitialSessionState` و `checkCompletionCriteria`.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/session-special-case.ts` *(سقف ≤ ۱۸۵ خط · محقق‌شده: `180` خط)*
  - استفاده از `getActiveSpecialCase(state, topic)` و `getTopicSpecialCases(topic)`.
  - پس از تکمیل گام ۶ یک چرخه، افزودن شناسهٔ آن به `passedIds`: اگر چرخهٔ بعدی در آرایه موجود باشد، رفتن به `activeIndex + 1` و ریست کردن `step: 1`, `diagnosticAttempts: 0`, `consolidationIndex: 0`, `consolidationPassedIds: []`, `lastFeedback: null`؛ و تنها پس از عبور از **همهٔ چرخه‌ها** ثبت `passed: true` و گذار به `completed` یا `practice`.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/session-engine.ts` *(سقف ≤ ۱۹۰ خط · محقق‌شده: `189` خط)*
  - جایگزینی شرط `topic.specialCase` در `advancePracticeQueue` و `enterSpecialCasePhase` با `getTopicSpecialCases(topic).length > 0`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-future-simple.ts` *(سقف ≤ ۱۹۰ خط · محقق‌شده: `186` خط)*
  - بررسی ساختاری آفلاین ۳ جملهٔ تمرین بازیابی آینده:
    1. `future-will`: وجود `will / 'll / won't` + نبود صرف غلط پس از آن (`will to V`، `will V-s`، `will V-ing`، `will V-ed`) + بررسی نشانهٔ تصمیم لحظه‌ای/حدس یا قید آینده (`maybe / I think / I guess / next week / tomorrow / soon / probably / promise`).
    2. `future-going-to`: وجود `am/is/are / 'm/'s/'re + (not) + going to + V1` + شکار خطاهای `be going to` صرف‌نشده، حذف `am/is/are` پیش از `going to` و حذف `to` (`going buy`) + بررسی نشانهٔ قصد/آینده (`next week / tomorrow / tonight / going to`).
    3. `future-timetable`: وجود واژه یا فعل مرتبط با برنامهٔ زمان‌بندی‌شده (`train / flight / bus / movie / film / class / exam / plane` یا `leaves / begins / starts / opens / closes / arrives / finishes`) در زمان حال ساده و **نبود** `will` یا `going to` در جمله + قید ساعت یا آینده (`at 7:00 / at 9:30 / tomorrow / tonight / next week / on Monday`).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-checker.ts` *(سقف ≤ ۱۷۵ خط · محقق‌شده: `168` خط)*
  - دیسپچ `field.targetTense.startsWith("future-")` به `checkFutureSimpleRetrievalSentence` بدون هیچ تغییری در رفتار `r1` و `r2`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/multi-special-and-future-retrieval.test.ts` *(سقف ≤ ۱۶۵ خط · محقق‌شده: `161` خط)*
  - آزمون چرخهٔ دوگانهٔ مورد ویژه: تأیید انتقال خودکار از چرخهٔ ۱ به چرخهٔ ۲، نبود `passed: true` پیش از پایان چرخهٔ ۲، و سازگاری کامل با مباحث تک‌چرخه‌ای (`r1` و `r2`).
  - آزمون هر سه حالت بازیابی آینده (`future-will`، `future-going-to`، `future-timetable`) برای جمله‌های درست و خطاهای هدف (`will to go`، `be going to buy`، `going buy`، `The train will leave at 7:00`).

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های قبلی (`evaluator`, `session-engine`, `irregular-and-past-retrieval`, `v1-r1`, `v1-r2`, `grammar-studio-upgrade`) و تست جدید `multi-special-and-future-retrieval.test.ts` بدون خطا سبز شوند.
- [x] تمام فایل‌های ایجاد/ویرایش‌شده `≤ ۱۹۰` خط خام باشند و بیلد/لینت بدون خطا عبور کنند.

**نتیجهٔ ممیزی قدم ۱:**
> - **تاریخ و وضعیت:** `2026-12-06` — **تأیید شد**
> - **ممیزی حجم فایل‌ها (سقف سخت `≤ ۱۹۰` خط و بدون وابستگی به React/DOM):**
>   - `src/lib/grammar-practice/module-types.ts`: `86` خط
>   - `src/lib/grammar-practice/types.ts`: `114` خط
>   - `src/lib/grammar-practice/session-types.ts`: `173` خط
>   - `src/lib/grammar-practice/session-special-case.ts`: `180` خط
>   - `src/lib/grammar-practice/session-engine.ts`: `189` خط
>   - `src/lib/grammar-practice/retrieval-future-simple.ts`: `186` خط
>   - `src/lib/grammar-practice/retrieval-checker.ts`: `168` خط
>   - `src/lib/grammar-practice/__tests__/multi-special-and-future-retrieval.test.ts`: `161` خط
> - **نتایج تست، بیلد و لینت:**
>   - اجرای هم‌زمان ۷ فایل تست واحد (`evaluator`, `session-engine`, `irregular-and-past-retrieval`, `multi-special-and-future-retrieval`, `v1-r1`, `v1-r2`, `grammar-studio-upgrade`): **`36/36` تست موفق** (`0` شکست).
>   - `compile_applet` (بیلد) و `lint_applet` (`eslint .`): هر دو با `0` خطا و `0` هشدار.
>   - سازگاری کامل با `r1` و `r2` حفظ شد و هیچ تغییری در فایل‌های منبع کتاب (`src/data/vision-one/*`) ایجاد نشد.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `vision-one:l1-g1` و ثبت در رجیستری (`Content & Registry`)

**هدف:** تدوین کامل، منبع‌محور و دقیق محتوای آموزشی مبحث آینده ساده (`will / be going to`) شامل ۵ کد خطای اختصاصی، نمودار تصمیم‌گیری ۳شاخه‌ای بازآموزی، هر ۲ چرخهٔ ۶مرحله‌ای استثنای منبع (`Timetable` و `I know / I forgot`)، ۷ تمرین درجه‌بندی‌شده در ۳ قالب، تمرین‌های تقویتی/انتقالی و بازیابی ۳جمله‌ای، و ثبت در `registry.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l1-g1-special-cases.ts` *(سقف ≤ ۱۸۰ خط · محقق‌شده: `163` خط)*
  - صادرات آرایهٔ `V1_L1_G1_SPECIAL_CASES` شامل ۲ چرخهٔ ۶مرحله‌ای متوالی مطابق سند بالادستی:
    1. **استثنای ۱ (`v1-l1-g1-sc-timetable` — خط ۱۱۶ جزوه و تست‌های خطوط ۲۵–۲۶):** حال ساده برای جدول زمانی رسمی (پرواز، قطار، سینما، کلاس):
       - گام ۱–۲: قاعدهٔ عمومی `will / be going to` با `tomorrow / tonight` ↔ شرط ویژهٔ جدول زمانی رسمی (استفاده از **حال ساده** حتی همراه قید آینده).
       - گام ۳ (`generalLabelFa: "تصمیم یا برنامهٔ شخصی آینده:"`، `specialLabelFa: "جدول زمانی رسمی (حال ساده):"`):
         - `I will travel tomorrow.` ↔ `My flight leaves at 9:30 tomorrow.` *(منبع)*
         - `We are going to watch a film tonight.` ↔ `The movie begins at 8:00 tonight.` *(تکمیلی)*
       - گام ۴ (تشخیص): `The train ___ (leave) at 7:00 tomorrow morning.` ← پذیرش `leaves` (خطایابی `will leave` / `'ll leave` / `is going to leave` ← `l1g1-timetable-missed`).
       - گام ۵ (راهنمای متمرکز): توضیح ثابت بودن ساعت حرکت قطار طبق جدول زمانی رسمی و لزوم انتخاب حال ساده (`leaves`).
       - گام ۶ (۲ تمرین تثبیت در بافت تازه):
         - `v1-l1-g1-sc1-c1` (جای‌خالی، برگرفته از تست خط ۲۶): `I don't know what time the movie ___ (begin) tonight.` ← `begins` (`will begin / is beginning` ← `l1g1-timetable-missed`).
         - `v1-l1-g1-sc1-c2` (جای‌خالی پرسشی تک‌جای‌خالی، معادل شفاف `What time ___ the movie ___ (begin) tonight?`): `What time ___ the movie begin tonight?` ← `does` (`will` ← `l1g1-timetable-missed`).
    2. **استثنای ۲ (`v1-l1-g1-sc-iknow-iforgot` — خط ۱۰۱ جزوه و تست‌های خطوط ۱۷ و ۲۳):** تقابل کلیدواژه‌های `I know / have decided` (`be going to`) در برابر `I forgot / Maybe / Really?` (`will`):
       - گام ۱–۲: هر دو به آینده اشاره دارند ↔ کلید کنکوری منبع (`I know / have decided` ← قصد قبلی با `be going to`؛ `I forgot / Maybe / I'm not sure / Really?` ← تصمیم لحظه‌ای/حدس با `will`).
       - گام ۳ (`generalLabelFa: "تصمیم لحظه‌ای / حدس (will):"`، `specialLabelFa: "قصد و اطلاع قبلی (be going to):"`):
         - `A: Your room is messy. B: Oh, I forgot! I will clean it now.` ↔ `A: Your room is messy. B: Yes, I know. I'm going to clean it.` *(تکمیلی بر اساس نکتهٔ منبع)*
       - گام ۴ (تشخیص — MCQ برگرفته از تست خط ۲۳): `A: Did you send your homework for the teacher? B: Oh, I completely forgot! I ___ it after dinner.` ← `will send` (`am going to send` ← `l1g1-will-vs-going-to-confusion`).
       - گام ۵ (راهنمای متمرکز): اشارهٔ مستقیم به کلیدواژهٔ `I completely forgot` (فراموش کردن و تصمیم همان لحظه ← `will`).
       - گام ۶ (۲ تمرین تثبیت در بافت تازه):
         - `v1-l1-g1-sc2-c1` (جای‌خالی — مکالمهٔ خرید نان مطابق سند بالادستی): `A: There is no bread at home. B: Really? I didn't know. I ___ (buy) some now.` ← `will buy`, `'ll buy` (`am going to buy / 'm going to buy` ← `l1g1-will-vs-going-to-confusion`).
         - `v1-l1-g1-sc2-c2` (جای‌خالی — برگرفته از تست خط ۱۷): `A: The windows are really dirty. B: Yes, I know. I ___ (wash) them with my sister next Friday.` ← `am going to wash`, `'m going to wash` (`will wash / 'll wash` ← `l1g1-will-vs-going-to-confusion`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l1-g1-rules.ts` *(سقف ≤ ۱۴۵ خط · محقق‌شده: `102` خط)*
  - ۵ کد خطای دقیق با نردبان ۳پله‌ای:
    1. `l1g1-will-vs-going-to-confusion`: خلط `will` (تصمیم لحظه‌ای/حدس) با `be going to` (قصد قبلی/شاهد عینی).
    2. `l1g1-inflected-verb-after-will`: صرف فعل یا افزودن `to` بعد از `will` (`will protects`, `will buying`, `will to live`, `will lived`).
    3. `l1g1-missing-be-in-going-to`: نوشتن `be` صرف‌نشده یا حذف `am/is/are` پیش از `going to` (`be going to buy`, `going to read`).
    4. `l1g1-missing-to-after-going`: حذف `to` بین `going` و فعل ساده (`are going read`, `is going rain`).
    5. `l1g1-timetable-missed`: به‌کارگیری `will` یا `be going to` برای ساعت رسمی حرکت پرواز/قطار/فیلم به جای حال ساده.
  - تعریف `V1_L1_G1_REMEDIATION` (`triggerAfterConsecutive: 2`):
    - **نمودار تصمیم‌گیری ۳شاخه‌ای (`decisionBranches`):**
      1. ساعت رسمی پرواز/قطار/فیلم (جدول زمانی ثابت) ← `Simple Present` (`My flight leaves at 9:30 tomorrow.`)
      2. قصد قبلی، اقدام مقدماتی یا شاهد عینی (`I know / decided / dark clouds`) ← `am/is/are + going to + V1` (`It is going to rain.`)
      3. تصمیم لحظه‌ای، قول یا حدس شخصی (`I forgot / Maybe / I think / Really?`) ← `will + V1` (`I will do it soon.`)
    - ردیف مقایسهٔ ساختاری خطاهای پرتکرار (`will + V1` بدون `to/-s/-ing` در برابر `am/is/are + going to + V1` با صرف `be` و حفظ `to`).
    - `reinforcementItemIds`: ۲ تمرین تقویتی کوتاه.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l1-g1-items.ts` *(سقف ≤ ۱۸۵ خط · محقق‌شده: `145` خط)*
  - **۷ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`):**
    1. `v1-l1-g1-q1` (`easy` · `mcq` · `textbook` خط ۷): `When people keep the earth clean and safe, most kinds of animals will ___ longer in the future.` — گزینه‌ها: `live` (درست)، `living` (`l1g1-inflected-verb-after-will`)، `are going to live` (`l1g1-will-vs-going-to-confusion`)، `lived` (`l1g1-inflected-verb-after-will`).
    2. `v1-l1-g1-q2` (`easy` · `mcq` · `textbook` خط ۸): `Other students are going ___ their friends' reports and learn many things about nature.` — گزینه‌ها: `to read` (درست)، `read` (`l1g1-missing-to-after-going`)، `will read` (`l1g1-will-vs-going-to-confusion`)، `reading` (`l1g1-missing-to-after-going`).
    3. `v1-l1-g1-q3` (`easy` · `mcq` · `textbook` خط ۱۰): `Mr. Rahimi's little daughter broke his expensive laptop. He ___ a new one next month.` — گزینه‌ها: `is going to buy` (درست)، `be going to buy` (`l1g1-missing-be-in-going-to`)، `will buying` (`l1g1-inflected-verb-after-will`)، `bought` (`l1g1-will-vs-going-to-confusion`).
    4. `v1-l1-g1-q4` (`medium` · `fill-blank` · `textbook` خط ۱۱۱): `A: Did you mail that letter? B: Sorry, I completely forgot. I ___ (do) it soon.` — پذیرش `will do` و `'ll do` (خطایابی `am going to do / 'm going to do` ← `l1g1-will-vs-going-to-confusion`، `will to do / will doing / will does` ← `l1g1-inflected-verb-after-will`) + پرسش اختیاری استدلال و اطمینان.
    5. `v1-l1-g1-q5` (`medium` · `fill-blank` · `textbook` خط ۱۱۰): `There are a lot of dark clouds in the sky! It ___ (rain).` — پذیرش `is going to rain` و `'s going to rain` (خطایابی `will rain / 'll rain` ← `l1g1-will-vs-going-to-confusion`، `be going to rain / going to rain` ← `l1g1-missing-be-in-going-to`، `is going rain` ← `l1g1-missing-to-after-going`).
    6. `v1-l1-g1-q6` (`medium` · `fill-blank` · `supplementary`): `I'm not sure, maybe he ___ (not / come) to the party tonight.` — پذیرش `won't come` و `will not come` (خطایابی `isn't going to come / is not going to come` ← `l1g1-will-vs-going-to-confusion`، `won't comes / will not to come / won't coming` ← `l1g1-inflected-verb-after-will`).
    7. `v1-l1-g1-q7` (`hard` · `word-order` · `supplementary`): مرتب‌سازی پرسشی `Are they going to visit Yazd next month?` با بانک واژه `["visit", "Are", "going to", "next month", "they", "Yazd", "?"]` + **پرسش اختیاری استدلال و اطمینان مطابق سند بالادستی:** «چرا در این جمله `be going to` (یا `will` یا حال ساده) را انتخاب کردی و کدام نشانهٔ جمله تو را راهنمایی کرد؟ میزان اطمینانت چقدر است؟».
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l1-g1-extra-items.ts` *(سقف ≤ ۱۱۵ خط · محقق‌شده: `79` خط)*
  - **۲ تمرین تقویتی (Reinforcement) پس از بازآموزی:**
    - `v1-l1-g1-ref-1` (`fill-blank` · `textbook` خط ۱۵): `My parents have decided to have a great birthday party. They ___ (invite) my best friends next Wednesday.` ← `are going to invite` / `'re going to invite`.
    - `v1-l1-g1-ref-2` (`fill-blank` · `textbook` خط ۲۵): `My flight ___ (leave) at 9:30 tomorrow, so I need to get to the airport by 9:00.` ← `leaves`.
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳:**
    - `v1-l1-g1-tr-1` (`mcq` · `textbook` خط ۲۱): `The hard-working zookeepers in our city's zoo ___ the endangered animals more seriously.` ← `are going to protect` (دام مستقیم `will protects`).
    - `v1-l1-g1-tr-2` (`fill-blank` · `textbook` خط ۲۲): `A: I don't have any pens today. B: Really? Well, I ___ (lend) you some.` ← `will lend` / `'ll lend`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-l1-g1.ts` *(سقف ≤ ۱۵۰ خط · محقق‌شده: `136` خط)*
  - متادیتای کامل (`bookId: "vision-one"`, `lessonId: "l1-g1"`, `lessonNumber: 1`)، پیش‌نیاز `r1` (`am/is/are` و حال ساده).
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق سند بالادستی):
    1. در گفت‌وگوی «نامه را پست کردی؟ — اوه، کاملاً یادم رفت (`I completely forgot`)! الان انجامش می‌دهم»، کدام ساختار درست است: `will` یا `be going to`؟
    2. در جملهٔ `My flight ___ (leave) at 9:30 tomorrow.` با وجود `tomorrow` کدام زمان دقیق‌تر است؟
  - **۸ مثال با تفکیک شفاف `origin`:** ۵ مثال منبع (`He'll visit...`, `My parents are going to buy...`, `dark clouds ... It is going to rain.`, `Did you mail that letter? ... I will do it soon.`, `My flight leaves at 9:30 tomorrow.`) + ۳ مثال تکمیلی (`I think our team will win the match.`, `Look at the icy road! That car is going to slip.`, `The train leaves at 7:00 tomorrow morning.`).
  - **راهنمای ایمن مسیر ابهام (`ambiguousFallbackFa`):** درخواست تصمیم سه‌مرحله‌ای (۱. جدول زمانی رسمی؟ / ۲. برنامه و شاهد قبلی؟ / ۳. تصمیم لحظه‌ای و حدس؟) و سپس بررسی شکل سادهٔ فعل (`V1`) و حضور `am/is/are + going + to`.
  - **پیکربندی تمرین بازیابی بعدی (`retrievalPrompt` — ۳ جمله دربارهٔ هفتهٔ آینده):**
    1. `l1g1-ret-will` (`future-will`): یک تصمیم لحظه‌ای یا حدس شخصی (`will / 'll / won't + V1`).
    2. `l1g1-ret-going-to` (`future-going-to`): یک برنامهٔ قطعی ازپیش‌تعیین‌شده (`am/is/are + going to + V1`).
    3. `l1g1-ret-timetable` (`future-timetable`): یک ساعت رسمی حرکت قطار، پرواز، فیلم یا کلاس (زمان **حال ساده**).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true }` (با الزام عبور از **هر دو** چرخهٔ مورد ویژه).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/registry.ts` *(سقف ≤ ۴۵ خط · محقق‌شده: `37` خط)*
  - ایمپورت و ثبت `V1_L1_G1_TOPIC` با کلید `vision-one:l1-g1`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/v1-l1-g1.test.ts` *(سقف ≤ ۱۸۵ خط · محقق‌شده: `182` خط)* + ویرایش کمینهٔ `v1-r1.test.ts` (`161` خط) و `v1-r2.test.ts` (`180` خط) *(به‌روزرسانی مبحث ثبت‌نشده از `l1-g1` به `l1-g2`)*
  - آزمون رجیستری، کل تمرین‌های اصلی/تقویتی/انتقالی، هر ۵ کد خطا، پذیرش مخفف‌ها (`'ll do`, `'s going to rain`, `won't come`), تفکیک خطای املایی از گرامری، فعال‌سازی بازآموزی ۳شاخه‌ای پس از ۲ خطای پیاپی، عبور متوالی از **هر دو** چرخهٔ استثنا (`Timetable` و `I know / I forgot`)، معیار پایان (`minCorrect: 5`, `minDistinctFormats: 2`, هر دو استثنا)، تمرین بازیابی ۳جمله‌ای و کنترل خودکار سقف `≤ ۱۹۰` خط برای تمام فایل‌های `v1-l1-g1-*`.

**معیار پذیرش قدم ۲:**
- [x] تمام تست‌های واحد در `src/lib/grammar-practice/__tests__/*.test.ts` و `grammar-studio-upgrade.test.ts` ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشته باشد و `src/data/vision-one/*` دست‌نخورده بماند.

**نتیجهٔ ممیزی قدم ۲:**
> - **تاریخ و وضعیت:** `2026-12-06` — **تأیید شد**
> - **ممیزی حجم فایل‌ها (سقف سخت `≤ ۱۹۰` خط و بدون وابستگی به React/DOM):**
>   - `src/lib/grammar-practice/topics/v1-l1-g1-special-cases.ts`: `163` خط
>   - `src/lib/grammar-practice/topics/v1-l1-g1-rules.ts`: `102` خط
>   - `src/lib/grammar-practice/topics/v1-l1-g1-items.ts`: `145` خط
>   - `src/lib/grammar-practice/topics/v1-l1-g1-extra-items.ts`: `79` خط
>   - `src/lib/grammar-practice/topics/v1-l1-g1.ts`: `136` خط
>   - `src/lib/grammar-practice/registry.ts`: `37` خط
>   - `src/lib/grammar-practice/__tests__/v1-l1-g1.test.ts`: `182` خط
>   - `src/lib/grammar-practice/__tests__/v1-r1.test.ts`: `161` خط
>   - `src/lib/grammar-practice/__tests__/v1-r2.test.ts`: `180` خط
> - **نتایج تست، بیلد و لینت:**
>   - اجرای هم‌زمان ۸ فایل تست واحد (`evaluator`, `session-engine`, `irregular-and-past-retrieval`, `multi-special-and-future-retrieval`, `v1-r1`, `v1-r2`, `v1-l1-g1`, `grammar-studio-upgrade`): **`41/41` تست موفق** (`0` شکست).
>   - `compile_applet` (بیلد) و `lint_applet` (`eslint .`): هر دو با `0` خطا و `0` هشدار.
>   - کلید `vision-one:l1-g1` در رجیستری ثبت شد، مبحث ثبت‌نشدهٔ `l1-g2` دست‌نخورده باقی ماند و هیچ تغییری در فایل‌های منبع کتاب (`src/data/vision-one/*`) ایجاد نشد.

---

### قدم ۳: اتصال ویژگی‌های UI برای نمودار تصمیم‌گیری ۳شاخه‌ای و چند چرخهٔ مورد ویژه (`Minimal UI Wiring`)

**هدف:** نمایش خوانا و واکنش‌گرای دو قابلیت جدید در UI با کمترین تغییر و بدون هیچ رگرسیونی روی `r1` و `r2`: (۱) رندر نمودار تصمیم‌گیری ۳شاخه‌ای در کارت بازآموزی و (۲) رندر متوالی چند چرخهٔ مورد ویژه همراه با نشانگر `چرخهٔ ۱ از ۲` / `چرخهٔ ۲ از ۲`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/components/book/grammar/practice/remediation-card.tsx` *(سقف ≤ ۱۳۵ خط · محقق‌شده: `109` خط)*
  - اگر `remediation.decisionBranches?.length` وجود داشت، نمایش شبکهٔ ۳ستونهٔ تصمیم‌گیری (`grid-cols-1 gap-2 sm:grid-cols-3`) با شرایط فارسی، ساختار انگلیسی (`dir="ltr"` با `font-en`)، کلیدواژه‌ها و مثال کوتاه؛ برای `r1` و `r2` بدون هیچ تغییری در خروجی.
- [x] **ویرایش کمینه:** `src/components/book/grammar/practice/special-case-cycle.tsx` *(سقف ≤ ۱۸۰ خط · محقق‌شده: `171` خط)*
  - افزودن پراپ‌های اختیاری `cycleIndex?: number` و `totalCycles?: number`.
  - در صورت `totalCycles > 1`، نمایش نشانگر فشردهٔ `چرخهٔ {faNum(cycleIndex + 1)} از {faNum(totalCycles)}` در هدر کنار `گام {faNum(step)} از ۶`.
- [x] **ویرایش کمینه:** `src/components/book/grammar/practice/grammar-practice-panel.tsx` *(سقف ≤ ۱۸۸ خط · محقق‌شده: `179` خط)*
  - استفاده از `getTopicSpecialCases(topic)` و `getActiveSpecialCase(session, topic)` و پاس دادن `key={activeSpecialCase.id}`، `module={activeSpecialCase}`، `cycleIndex={session.specialCase.activeIndex}` و `totalCycles={specialCases.length}` به `SpecialCaseCycle`.
- [x] **ویرایش کمینه:** `src/lib/grammar-studio-upgrade.test.ts` *(سقف ≤ ۱۸۸ خط · محقق‌شده: `167` خط)*
  - افزودن فایل‌های جدید `l1-g1` به کنترل خودکار سقف `≤ ۱۹۰` خط و افزودن آزمون استقلال ثبت پیشرفت `vision-one:l1-g1` از `r1`، `r2` و `completedByBook`.

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد، بیلد (`compile_applet`) و لینت (`lint_applet`) بدون خطا عبور کنند.
- [x] تمام فایل‌های ویرایش‌شده زیر سقف `≤ ۱۹۰` خط بمانند و رفتار `r1` و `r2` بدون رگرسیون حفظ شود.

**نتیجهٔ ممیزی قدم ۳:**
> - **تاریخ و وضعیت:** `2026-12-06` — **تأیید شد**
> - **ممیزی حجم فایل‌ها (سقف سخت `≤ ۱۹۰` خط):**
>   - `src/components/book/grammar/practice/remediation-card.tsx`: `109` خط
>   - `src/components/book/grammar/practice/special-case-cycle.tsx`: `171` خط
>   - `src/components/book/grammar/practice/grammar-practice-panel.tsx`: `179` خط
>   - `src/lib/grammar-studio-upgrade.test.ts`: `167` خط
> - **نتایج تست، بیلد و لینت:**
>   - اجرای هم‌زمان ۸ فایل تست واحد (`evaluator`, `session-engine`, `irregular-and-past-retrieval`, `multi-special-and-future-retrieval`, `v1-r1`, `v1-r2`, `v1-l1-g1`, `grammar-studio-upgrade`): **`41/41` تست موفق** (`0` شکست).
>   - رفتار `r1` و `r2` بدون هیچ رگرسیونی حفظ شد (نمایش تک‌چرخه‌ای بدون برچسب `چرخهٔ ۱ از ۲` و نبود `decisionBranches`) و استقلال کامل پیشرفت `l1-g1` از `r1`، `r2` و `completedByBook` در استور تأیید شد.
>   - `compile_applet` (بیلد) و `lint_applet` (`eslint .`): هر دو با `0` خطا و `0` هشدار.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری مبحث `vision-one:l1-g1` در مرورگر واقعی (دسکتاپ تم روشن/تیره و موبایل `390px`)، اطمینان از کارکرد دقیق هر دو چرخهٔ مورد ویژه و نمودار ۳شاخه‌ای بازآموزی، حفظ رفتار مستقل `#grammar-l1-g2`، تأیید بیلد/لینت و به‌روزرسانی سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام فایل‌های تست واحد در `src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`.
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های ایجاد/ویرایش‌شده در قدم‌های ۱ تا ۳ و دست‌نخوردگی کامل `src/data/vision-one/*`.
  - [x] اجرای هم‌زمان `compile_applet` و `lint_applet`.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=vision-one&view=grammar` ← باز کردن `#grammar-l1-g1` و تأیید حفظ رفتار طبیعی روی مبحث ثبت‌نشدهٔ `#grammar-l1-g2`.
  - [x] عبور کامل از جریان `l1-g1`:
    - بررسی تشخیصی ۲سؤالی آغازین (`I completely forgot` و `My flight ... at 9:30 tomorrow`) ← ورود به تمرین‌ها.
    - آزمون نردبان خطا روی MCQها (`living` ← `l1g1-inflected-verb-after-will`، `read` ← `l1g1-missing-to-after-going`، `be going to buy` ← `l1g1-missing-be-in-going-to`) و حل درست آن‌ها.
    - آزمون تفکیک املا از خطای گرامری + ۲ خطای پیاپی روی خلط `will / be going to` ← نمایش **کارت بازآموزی با نمودار تصمیم‌گیری ۳شاخه‌ای** ← حل ۲ تمرین تقویتی (`'re going to invite` و `leaves`).
    - تکمیل `≥ ۵` تمرین درست از `≥ ۲` قالب (شامل پذیرش مخفف `'ll do` / `'s going to rain` / `won't come` و مرتب‌سازی `Are they going to visit Yazd next month?` همراه با کادر استدلال و اطمینان).
    - عبور کامل از **هر دو چرخهٔ ۶مرحله‌ای مورد ویژه**:
      1. `چرخهٔ ۱ از ۲` (جدول زمانی رسمی `Timetable`: خطای عمدی `will leave` ← گام ۵ ← اصلاح به `leaves` ← تثبیت `begins` و `does`).
      2. `چرخهٔ ۲ از ۲` (`I know` در برابر `I forgot`: خطای عمدی `am going to send` ← گام ۵ ← اصلاح به `will send` ← تثبیت `'ll buy` و `'m going to wash`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` همراه با یادآوری نبود تسلط دائمی.
    - تست تمرین بازیابی ۳جمله‌ای آینده (`will` + `be going to` + حال سادهٔ جدول زمانی) و مشاهدهٔ بازخورد ساختاری آفلاین.
    - ریلود کامل صفحه و تأیید ماندگاری `practiceProgressByBook["vision-one"]["l1-g1"].passed === true` در `vision_grammar_studio_v2`، نمایش `تمرین گذرانده شد` در هدر `#grammar-l1-g1` کاملاً مستقل از «مطالعه شد»، `r1` و `r2`.
  - [x] بررسی بصری اسکرین‌شات‌های دسکتاپ (روشن و تیره) و موبایل `390×844`: خوانایی فارسی RTL و انگلیسی LTR (به‌ویژه نمودار ۳شاخه‌ای در موبایل)، سرریز افقی `0px` و `0` خطا/هشدار در کنسول مرورگر.
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `l1-g1` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

**نتیجهٔ ممیزی قدم ۴ (ممیزی پایانی مبحث `vision-one:l1-g1`):**
> - **تاریخ و وضعیت:** `2026-12-06` — **تأیید نهایی شد**
> - **تست‌های خودکار و کنترل سقف خطوط (`≤ ۱۹۰` خط):**
>   - اجرای کامل هر ۸ فایل تست واحد (`evaluator`, `session-engine`, `irregular-and-past-retrieval`, `multi-special-and-future-retrieval`, `v1-r1`, `v1-r2`, `v1-l1-g1`, `grammar-studio-upgrade`): **`41/41` تست موفق** (`0` شکست).
>   - بیشینهٔ طول در میان تمام ۲۱ فایل ایجاد/ویرایش‌شده در قدم‌های ۱ تا ۳ برابر با **`189` خط** (`session-engine.ts`) و تمام فایل‌ها کاملاً زیر سقف `≤ ۱۹۰` خط باقی ماندند.
>   - فایل‌های منبع کتاب (`src/data/vision-one/grammar.ts` و `src/data/vision-one/questions-grammar-lessons.ts`) کاملاً دست‌نخورده باقی ماندند.
> - **ممیزی زندهٔ مرورگر Chromium (`http://localhost:3000/?book=vision-one&view=grammar`):**
>   - **استقلال مبحث ثبت‌نشده:** `#grammar-l1-g2` بدون رندر `GrammarPracticePanel` و با خودآزمایی پیشین بدون تغییر باقی ماند.
>   - **جریان کامل `#grammar-l1-g1`:** بررسی تشخیصی ۲سؤالی ← MCQهای `Q1`–`Q3` با نردبان بازخورد اختصاصی ← `Q4` با ۲ خطای پیاپی و رندر کارت بازآموزی با **نمودار تصمیم‌گیری ۳شاخه‌ای** ← ۲ تمرین تقویتی (`'re going to invite`، `leaves`) ← `Q5` با تفکیک لغزش املایی (`is goin to rain` ← «نکتهٔ املایی (نه خطای گرامری)») و پذیرش مخفف `'s going to rain` ← `Q6` (`won't come`) ← `Q7` مرتب‌سازی پرسشی (`Are they going to visit Yazd next month?`) همراه با کادر استدلال و اطمینان ← **چرخهٔ ۱ از ۲ (`Timetable`)** با خطای عمدی `will leave`، گام ۵، اصلاح به `leaves` و تثبیت `begins` و `does` ← گذار خودکار به **چرخهٔ ۲ از ۲ (`I know / I forgot`)** با خطای عمدی `am going to send`، گام ۵، اصلاح به `will send` و تثبیت `'ll buy` و `'m going to wash` ← بنر اتمام همراه با یادآوری نبود تسلط دائمی ← بررسی ساختاری آفلاین ۳ جملهٔ آینده (هر ۳ سبز).
>   - **ماندگاری و استقلال استور (پس از ریلود کامل در تم تیره):** در `vision_grammar_studio_v2` مقدار `practiceProgressByBook["vision-one"]["l1-g1"].passed === true` و `specialCasePassed === true` ذخیره شد، `r1`/`r2` دست‌نخورده ماندند، `l1-g1` وارد `completedByBook` نشد و هدر `#grammar-l1-g1` تنها نشان `تمرین گذرانده شد` را نشان داد.
>   - **ممیزی بصری و کنسول:** اسکرین‌شات‌های دسکتاپ تم روشن (`1280×800`)، تم تیره (`1280×800`) و موبایل (`390×844`) بدون هیچ اشکال بصری، کنتراست یا جهت‌دهی RTL/LTR بررسی شدند؛ سرریز افقی موبایل **`0px`** و کنسول مرورگر دارای **`0` خطا و `0` هشدار** بود.
> - **بیلد، لینت و سند جامع:**
>   - `compile_applet` (بیلد) و `lint_applet` (`eslint .`): هر دو با `0` خطا و `0` هشدار.
>   - ردیف `l1-g1` در `grammar-teaching-system-master-plan.md` تیک خورد و وضعیت آن به `تمرین و بازخورد اضافه شد` به‌روزرسانی شد.
