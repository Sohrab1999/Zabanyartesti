# نقشهٔ راه اجرایی مبحث `[r2]` — مرور گذشته ساده (`Simple Past Tense`)

> **پایه / کتاب / درس:** پایه دهم · `vision-one` (Vision 1) · درس ۰ (مرور پایه ۷ تا ۹)  
> **شناسهٔ مبحث:** `r2` (کلید سراسری رجیستری: `vision-one:r2`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۵ (`2026-12-06`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md)  
> - [`../grade-10-vision-one__r1_to_l4-g3.md`](../grade-10-vision-one__r1_to_l4-g3.md) *(خطوط ۸۳ تا ۱۵۰)*  
> - [`../grammar-roadmap-grade-10-vision-one.md`](../grammar-roadmap-grade-10-vision-one.md) *(بخش ۱ — مبحث ۲)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** زیرساخت کامل موتور تمرین، استور و UI ساخته‌شده در [`./r1-present-simple-continuous-execution-roadmap.md`](./r1-present-simple-continuous-execution-roadmap.md) (`۶ / ۶` تکمیل‌شده)  
> **وضعیت اجرا:** تکمیل‌شده (`۴ / ۴`) — تمام قدم‌ها، تست‌ها، ممیزی مرورگر و دروازه‌های کیفیت با موفقیت بسته شدند

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
2. **دست‌نخوردگی کامل منابع کتاب:** فایل‌های `src/data/vision-one/grammar.ts` (خطوط ۴۷–۷۴)، `src/data/vision-one/irregular-verbs.ts` (۸۹ فعل بی‌قاعده، صفحات ۲۲۸–۲۳۰) و `src/data/vision-one/questions-grammar-comprehensive.ts` به هیچ وجه تغییر داده نمی‌شوند.
3. **اتصال زنده به جدول ۸۹ فعل بی‌قاعدهٔ کتاب:** تشخیص خطای `r2-regularized-irregular` (مانند `eated`, `drinked`, `goed`, `buyed`) و بررسی استفاده از ۳ فعل بی‌قاعده در تمرین بازیابی پایان مبحث، به‌صورت مستقیم از روی `IRREGULAR_VERBS` در `src/data/vision-one/irregular-verbs.ts` انجام می‌شود (بدون لیست‌سازی تکراری و با پرهیز از خطای مثبت کاذب روی `showed` و گونه‌های استاندارد `burned / dreamed / learned`).
4. **رفع کامل نشت تست‌های `lesson: 0`:** به‌محض ثبت `vision-one:r2` در `src/lib/grammar-practice/registry.ts`، کامپوننت `GrammarMiniCheck` به‌طور خودکار پنل اختصاصی تمرین قاعده‌محور را رندر می‌کند و نشت ۱۰۰ تست جامع کنکوری (`lesson: 0`) برای `r2` نیز کاملاً متوقف می‌شود (بدون تغییر رفتار سایر مباحث ثبت‌نشده).
5. **تفکیک شفاف منبع از تکمیلی + توضیح نکتهٔ `some` در مثال سوم منبع:** تمام مثال‌ها و تمرین‌ها دارای فیلد `origin: "textbook" | "supplementary"` هستند. برای مثال سوم منبع (`Did she drink some milk last night?`) یادداشت روشن آموزشی (`noteFa`) ثبت می‌شود تا حضور `some` در جملهٔ سؤالی (نقل عین جزوه / انتظار پاسخ مثبت) بدون ایجاد سردرگمی با قاعدهٔ `any` در `g9-1-3` تبیین شود.
6. **بهره‌برداری حداکثری از زیرساخت `r1` بدون شکست سازگاری:** فایل‌های `normalizer.ts`، `evaluator.ts`، `session-engine.ts`، `grammar-state-model.ts`، `grammar-studio-store.ts`، `grammar-mini-check.tsx` و `grammar-topic-card.tsx` بدون بازنویسی استفاده می‌شوند و تنها افزونه‌های کوچک و قابل‌تعمیم (`irregular-verb-detector.ts`، `retrieval-past-simple.ts` و پشتیبانی اختیاری `referenceAction` / برچسب مقایسه در UI) اضافه می‌گردند.
7. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام):** هیچ فایل جدید یا ویرایش‌شده‌ای نباید از `۱۹۰` خط خام عبور کند (حاشیهٔ امن زیر سقف `۲۰۰` خط).
8. **استقلال پیشرفت و تمیزنویسی لایه‌ها:** پیشرفت تمرین `vision-one:r2` در `practiceProgressByBook["vision-one"].r2` ذخیره می‌شود؛ کاملاً مستقل از `r1` و کاملاً مستقل از دکمهٔ «مطالعه شد» (`completedByBook`).

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
├── lib/grammar-practice/
│   ├── types.ts                                      (قدم ۱ — ویرایش کمینه: گسترش RetrievalTargetTense + برچسب اختیاری مقایسه + referenceAction)
│   ├── irregular-verb-detector.ts                    (قدم ۱ — ایجاد: موتور خالص تشخیص regularized-irregular و did+V2 از روی ۸۹ فعل کتاب)
│   ├── retrieval-past-simple.ts                      (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۳ جمله‌ای گذشته ساده)
│   ├── retrieval-checker.ts                          (قدم ۱ — ویرایش کمینه: دیسپچ تمیز حالت‌های گذشته ساده به retrieval-past-simple.ts)
│   ├── registry.ts                                   (قدم ۲ — ویرایش کمینه: ثبت V1_R2_TOPIC با کلید vision-one:r2)
│   ├── topics/
│   │   ├── v1-r2-special-case.ts                     (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای استقلال was/were در برابر did/didn't + V1)
│   │   ├── v1-r2-rules.ts                            (قدم ۲ — ایجاد: ۵ کد خطای r2، نردبان ۳پله‌ای، کارت بازآموزی + لینک جدول افعال بی‌قاعده)
│   │   ├── v1-r2-items.ts                            (قدم ۲ — ایجاد: ۶ تمرین اصلی ساده/متوسط/دشوار در ۳ قالب + استدلال و اطمینان)
│   │   ├── v1-r2-extra-items.ts                      (قدم ۲ — ایجاد: تمرین‌های تقویتی پس از بازآموزی + تمرین‌های انتقالی پس از پلهٔ ۳)
│   │   └── v1-r2.ts                                  (قدم ۲ — ایجاد: متادیتا، تشخیصی ۲سؤالی، مثال‌های منبع/تکمیلی، بازیابی ۳جمله‌ای و صادرات نهایی)
│   └── __tests__/
│       ├── irregular-and-past-retrieval.test.ts      (قدم ۱ — ایجاد: تست ۸۹ فعل بی‌قاعده، regularized/did+V2 و بازیابی ۳جمله‌ای)
│       └── v1-r2.test.ts                             (قدم ۲ — ایجاد: تست جامع کل تمرین‌ها، ۵ کد خطا، چرخهٔ was/were و سقف ≤۱۹۰ خط)
│
├── lib/grammar-studio-upgrade.test.ts                (قدم ۳ — ویرایش کمینه: افزودن فایل‌های r2 به کنترل خودکار سقف خطوط و رجیستری)
│
└── components/book/grammar/practice/
    ├── remediation-card.tsx                          (قدم ۳ — ویرایش کمینه: رندر دکمهٔ اختیاری «مرور جدول افعال بی‌قاعده» با requestView("verbs"))
    └── special-case-cycle.tsx                        (قدم ۳ — ویرایش کمینه: خواندن برچسب‌های اختیاری generalLabelFa / specialLabelFa در گام ۳)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | موتور تشخیص افعال بی‌قاعده و بررسی‌کنندهٔ بازیابی گذشته ساده | Domain / Pure Logic | `irregular-verb-detector.ts`, `retrieval-past-simple.ts`, به‌روزرسانی `types.ts` و `retrieval-checker.ts` + تست واحد | زیرساخت `r1` | تکمیل‌شده |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `vision-one:r2` و ثبت در رجیستری | Content / Data | `v1-r2-special-case.ts`, `v1-r2-rules.ts`, `v1-r2-items.ts`, `v1-r2-extra-items.ts`, `v1-r2.ts`, ثبت در `registry.ts` + تست واحد | قدم ۱ | تکمیل‌شده |
| **قدم ۳** | اتصال ویژگی‌های اختیاری UI برای بازآموزی و چرخهٔ مورد ویژه | Presentation / UI | به‌روزرسانی کمینهٔ `remediation-card.tsx`، `special-case-cycle.tsx` و `grammar-studio-upgrade.test.ts` | قدم ۱ و ۲ | تکمیل‌شده |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ/موبایل/تیره) و بستن دروازه‌های کیفیت | QA / Verification | ممیزی زنده روی `#grammar-r2`، RTL/LTR، Lint/Build، تست‌ها و ثبت پوشش در سند جامع | قدم ۳ | تکمیل‌شده |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** موتور تشخیص افعال بی‌قاعده و بررسی‌کنندهٔ بازیابی گذشته ساده (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `vision-one:r2` و ثبت در رجیستری (`Content & Registry`)
- [x] **قدم ۳:** اتصال ویژگی‌های اختیاری UI برای بازآموزی و چرخهٔ مورد ویژه (`Minimal UI Wiring`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: موتور تشخیص افعال بی‌قاعده و بررسی‌کنندهٔ بازیابی گذشته ساده (`Domain Extensions`)

**هدف:** ساخت ابزار خالص و ۱۰۰٪ آفلاین برای تشخیص دقیق افعال بی‌قاعدهٔ باقاعده‌شده (`eated`, `drinked`, `goed`, `buyed`) و ترکیب غلط `did/didn't + V2` با تکیه مستقیم بر جدول ۸۹ فعل `src/data/vision-one/irregular-verbs.ts`، همراه با گسترش ساختاریافتهٔ بررسی‌کنندهٔ تمرین بازیابی برای ۳ جملهٔ گذشته ساده (مثبت، منفی، سؤالی) بدون شکستن `r1` و بدون عبور هیچ فایلی از سقف `۱۹۰` خط.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/types.ts` *(سقف ≤ ۱۸۰ خط · محقق‌شده: `173` خط)*
  - تعریف تایپ `RetrievalTargetTense`:
    `"present-simple" | "present-continuous" | "past-simple-affirmative" | "past-simple-negative" | "past-simple-question"`.
  - افزودن فیلدهای اختیاری و سازگار با گذشته:
    - روی `SpecialCaseModule`: `generalLabelFa?: string` و `specialLabelFa?: string` (برای تیتر ستون‌های گام ۳).
    - روی `RemediationPack`: `referenceAction?: { labelFa: string; viewId: "verbs" }`.
- [x] **ایجاد:** `src/lib/grammar-practice/irregular-verb-detector.ts` *(سقف ≤ ۱۳۰ خط · محقق‌شده: `128` خط)*
  - خواندن مستقیم `IRREGULAR_VERBS` از `src/data/vision-one/irregular-verbs.ts`.
  - تولید دقیق مجموعهٔ صورت‌های غلط باقاعده‌شده (`REGULARIZED_IRREGULAR_SET` و `REGULARIZED_IRREGULAR_PATTERN`) شامل `base + ed`، `base + d` (برای افعال مختوم به `e` مانند `maked/taked/waked/writed/drived/rided/comed/gived`) و دوحرفی رایج (`runned/swimmed/sitted/getted/cutted/putted/hitted/shuted/stoped` و نیز صورت‌های `wented/dranked/ated/boughted`).
  - مستثنا کردن صورت‌های استاندارد/باقاعده در انگلیسی واقعی (`showed`, `burned`, `dreamed`, `learned`, `hung/hanged`) برای جلوگیری از خطای مثبت کاذب.
  - ساخت `DID_WITH_V2_PATTERN` برای تشخیص ترکیب `did / didn't / did not + V2` (هم برای افعال بی‌قاعده مانند `did drank / didn't went / did ate` و هم افعال `-ed` مانند `didn't played / did watched`).
  - صادرات توابع خالص: `findRegularizedIrregulars(text)`، `hasDidWithPastVerb(text)`، `findIrregularPastVerbsUsed(text)` و `findIrregularBaseVerbsUsed(text)`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-past-simple.ts` *(سقف ≤ ۱۵۵ خط · محقق‌شده: `151` خط)*
  - بررسی ساختاری ۳ نوع جمله برای تمرین بازیابی `r2`:
    1. `past-simple-affirmative`: وجود حداقل یک شکل دوم فعل بی‌قاعده (`V2` از جدول ۸۹ فعل)، نبود خطای `regularized-irregular` و نبود تضاد زمانی واضح (یا وجود قید گذشته به‌عنوان پیشنهاد تکمیلی).
    2. `past-simple-negative`: وجود `didn't / did not` + نبود صرف گذشته بعد از `didn't` (`didn't + V2` یا `didn't + -ed`) + استفاده از یک فعل بی‌قاعده به شکل ساده (`V1`) و نبود `didn't was/were`.
    3. `past-simple-question`: شروع با `Did` (یا کلمهٔ پرسشی + `did`) + نبود `V2` بعد از `did` + استفاده از فعل بی‌قاعده به شکل ساده (`V1`) و نبود `Did + Adj/was/were`.
  - حفظ لحن محترمانه، کمکی و غیرقفل‌کننده با همان `disclaimerFa` شفاف.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-checker.ts` *(سقف ≤ ۱۸۵ خط · محقق‌شده: `164` خط)*
  - دیسپچ تمیز برای سه حالت جدید `past-simple-*` به `checkPastSimpleRetrievalSentence` در `retrieval-past-simple.ts` بدون تغییر رفتار `present-simple` و `present-continuous` در `r1`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/irregular-and-past-retrieval.test.ts` *(سقف ≤ ۱۶۰ خط · محقق‌شده: `111` خط)*
  - آزمون پوشش جدول ۸۹ فعل: تشخیص `eated / drinked / goed / buyed / writed / taked / wented` بدون خطای مثبت کاذب روی `showed / played / watched / learned`.
  - آزمون تشخیص `Did she drank`, `He didn't went`, `They didn't played` و نبود خطا روی `Did she drink`, `He didn't go`.
  - آزمون هر ۳ نوع جملهٔ بازیابی `r2` (مثبت درست/غلط، منفی درست/با `didn't went`، سؤالی درست/با `Did she drank`).

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های قبلی (`evaluator`, `session-engine`, `v1-r1`, `grammar-studio-upgrade`) و تست جدید `irregular-and-past-retrieval.test.ts` بدون خطا سبز شوند.
- [x] تمام فایل‌های ایجاد/ویرایش‌شده `≤ ۱۹۰` خط خام باشند.

**نتیجهٔ ممیزی قدم ۱:**
> - **تاریخ و وضعیت:** `2026-12-06` — **تأیید شد**
> - **ممیزی حجم فایل‌ها (سقف سخت `≤ ۱۹۰` خط و بدون وابستگی به React/DOM):**
>   - `src/lib/grammar-practice/types.ts`: `173` خط
>   - `src/lib/grammar-practice/irregular-verb-detector.ts`: `128` خط
>   - `src/lib/grammar-practice/retrieval-past-simple.ts`: `151` خط
>   - `src/lib/grammar-practice/retrieval-checker.ts`: `164` خط
>   - `src/lib/grammar-practice/__tests__/irregular-and-past-retrieval.test.ts`: `111` خط
> - **نتایج تست، بیلد و لینت:**
>   - `npx --yes tsx --test src/lib/grammar-practice/__tests__/evaluator.test.ts src/lib/grammar-practice/__tests__/session-engine.test.ts src/lib/grammar-practice/__tests__/v1-r1.test.ts src/lib/grammar-practice/__tests__/irregular-and-past-retrieval.test.ts src/lib/grammar-studio-upgrade.test.ts`: **`25/25` تست موفق** (`0` شکست).
>   - `compile_applet` (بیلد) و `lint_applet` (`eslint .`): هر دو با `0` خطا و `0` هشدار.
>   - تمام فایل‌های منبع کتاب (`src/data/vision-one/*`) دست‌نخورده باقی ماندند و رفتار مبحث `r1` بدون کوچک‌ترین تغییر حفظ شد.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `vision-one:r2` و ثبت در رجیستری (`Content & Registry`)

**هدف:** تدوین کامل، دقیق و منبع‌محور محتوای آموزشی، خطایابی ۵گانه، چرخهٔ ۶مرحله‌ای استثنای `was/were` در برابر `did`، تمرین‌های درجه‌بندی‌شده در ۳ قالب، بازآموزی و تمرین بازیابی ۳جمله‌ای برای `vision-one:r2` و ثبت آن در `registry.ts` جهت رفع کامل نشت تست‌های `lesson: 0`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-r2-special-case.ts` *(سقف ≤ ۱۲۰ خط · محقق‌شده: `99` خط)*
  - **مورد ویژهٔ منبع (خط ۶۲ جزوه):** استقلال `was / were` در منفی و سؤالی در برابر `did / didn't + V1`:
    1. **قاعدهٔ عمومی:** برای منفی و سؤالی گذشته ساده در جملات دارای فعل کار از `did / didn't + V1` استفاده می‌شود.
    2. **شرط ویژه:** اگر فعل جمله `was` یا `were` باشد (در حضور صفت، اسم یا مکان)، خود `was / were` منفی (`wasn't / weren't`) و سؤالی (`Was / Were + S ...?`) می‌شود و هرگز `did` اضافه نمی‌شود.
    3. **مثال‌های مقایسه‌ای** با `generalLabelFa: "با فعل اصلی (did / didn't):"` و `specialLabelFa: "با فعل to be (was / were):"`:
       - `Did she drink milk?` ↔ `Was she at home?` *(برگرفته از مثال جزوه + مقایسه)*
       - `They didn't play.` ↔ `They weren't ready.` *(مثال مقایسه‌ای تکمیلی)*
    4. **تمرین تشخیص (گام ۴):** جای‌خالی تشخیص `___ you tired last night?` ← پذیرش `Were` (با خطایابی اختصاصی `Did` ← `r2-did-with-be` و `Was` ← `r2-was-were-agreement` و `Are` ← `r2-present-instead-of-past`).
    5. **راهنمای متمرکز (گام ۵):** «در جملهٔ `___ you tired last night?` کلمهٔ `tired` صفت است (فعل کار نیست)؛ بنابراین به جای `Did` از `Were` استفاده می‌کنیم. در مقابل، در `___ you sleep well last night?` چون `sleep` فعل اصلی است از `Did` استفاده می‌شود.»
    6. **تمرین‌های تثبیت در بافت تازه (گام ۶ — ۲ تمرین):**
       - `v1-r2-sc-c1` (جای‌خالی): منفی کردن `The movie was interesting yesterday.` ← `The movie ___ interesting yesterday.` (پذیرش `wasn't` و `was not`).
       - `v1-r2-sc-c2` (جای‌خالی): منفی کردن `We ate dinner at home.` ← `We ___ dinner at home.` (پذیرش `didn't eat` و `did not eat`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-r2-rules.ts` *(سقف ≤ ۱۳۵ خط · محقق‌شده: `105` خط)*
  - تعریف ۵ کد خطای دقیق با نردبان ۳پله‌ای (اشارهٔ کوتاه ← اشاره به نشانهٔ جمله ← پاسخ درست + قاعدهٔ فشرده):
    1. `r2-past-after-did`: آوردن `V2` یا `-ed` پس از `did / didn't` (متصل به `DID_WITH_V2_PATTERN`).
    2. `r2-regularized-irregular`: افزودن `-ed` به افعال بی‌قاعده (`eated`, `drinked`, `goed`, `buyed`) (متصل به `REGULARIZED_IRREGULAR_PATTERN` از جدول ۸۹ فعل کتاب).
    3. `r2-did-with-be`: آوردن `did / didn't` کنار `was/were` یا پیش از صفت/مکان (`Did you tired`, `didn't was`).
    4. `r2-was-were-agreement`: عدم تطابق `was` و `were` با فاعل (`You was`, `She were`, `They was`).
    5. `r2-present-instead-of-past`: استفاده از زمان حال ساده (`play/eat/go/do/does/is/are`) در حضور قید گذشته (`yesterday / last / ago`).
  - تعریف `V1_R2_REMEDIATION` (`triggerAfterConsecutive: 2`):
    - عنوان: `بازآموزی سریع: تقابل Did + V1 در برابر Was / Were و افعال بی‌قاعده`
    - جدول مقایسهٔ فشرده: `Did + S + V1? / S + didn't + V1` در برابر `Was/Were + S + Adj/Place? / wasn't / weren't` + یادآوری افعال بی‌قاعده (`eat→ate`, `drink→drank`, `go→went`, `buy→bought`).
    - `referenceAction: { labelFa: "مرور جدول افعال بی‌قاعده (۸۹ فعل)", viewId: "verbs" }`.
    - `reinforcementItemIds`: ۲ تمرین تقویتی کوتاه.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-r2-items.ts` *(سقف ≤ ۱۸۵ خط · محقق‌شده: `148` خط)*
  - **۶ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب متنوع** (`mcq`, `fill-blank`, `word-order`):
    1. `v1-r2-q1` (`easy` · `mcq` · `textbook`): `I ___ football in the park yesterday.` — گزینه‌ها: `played` (درست), `play` (`r2-present-instead-of-past`), `was play` (`r2-did-with-be`), `did played` (`r2-past-after-did`).
    2. `v1-r2-q2` (`easy` · `mcq` · `textbook`): `We ___ a good dinner at this restaurant last night.` — گزینه‌ها: `ate` (درست), `eated` (`r2-regularized-irregular`), `eat` (`r2-present-instead-of-past`), `did ate` (`r2-past-after-did`).
    3. `v1-r2-q3` (`medium` · `fill-blank` · `supplementary`): `He ___ (not / go) to school two days ago.` — پذیرش: `didn't go`, `did not go` (خطایابی اختصاصی `didn't went` ← `r2-past-after-did`، `didn't goed` / `goed` ← `r2-regularized-irregular`، `doesn't go` ← `r2-present-instead-of-past`).
    4. `v1-r2-q4` (`medium` · `fill-blank` · `textbook`): `___ she ___ (drink) some milk last night?` *(یا `Did she ___ (drink) some milk last night?`)* — تمرکز دقیق روی ساختار `Did ... drink` (پذیرش `drink` پس از `Did she ___` یا `Did she drink` در جای‌خالی دوگانه؛ انتخاب شکل تک‌جای‌خالی شفاف `Did she ___ (drink) some milk last night?` ← پذیرش `drink` با خطایابی `drank` ← `r2-past-after-did` و `drinked` ← `r2-regularized-irregular` و یادداشت شفاف برای `some` در مثال کتاب).
    5. `v1-r2-q5` (`medium` · `fill-blank` · `supplementary`): `The movie ___ (not / be) interesting 3 months ago.` — پذیرش: `wasn't`, `was not` (خطایابی `didn't be` / `didn't was` ← `r2-did-with-be`، `weren't` / `were not` ← `r2-was-were-agreement`، `isn't` ← `r2-present-instead-of-past`) + پرسش اختیاری استدلال و اطمینان.
    6. `v1-r2-q6` (`hard` · `word-order` · `supplementary`): مرتب‌سازی پرسشی تقابلی `Were you tired last night?` با بانک واژه `["tired", "Were", "last night", "you", "?"]` + **پرسش اختیاری استدلال و اطمینان مطابق سند منبع:** «چرا در جملهٔ `Were you tired last night?` از `Did` استفاده نکردی اما در `Did she drink milk?` استفاده کردی؟ میزان اطمینانت چقدر است؟».
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-r2-extra-items.ts` *(سقف ≤ ۱۱۰ خط · محقق‌شده: `83` خط)*
  - **۲ تمرین تقویتی (Reinforcement) پس از بازآموزی:**
    - `v1-r2-ref-1` (`fill-blank`): `___ you sleep well last night?` ← پذیرش `Did` (تقابل مستقیم با `Were you tired?`؛ خطایابی `Were` ← `r2-did-with-be`، `Do` ← `r2-present-instead-of-past`).
    - `v1-r2-ref-2` (`fill-blank`): `My sister ___ (buy) a new bag yesterday.` ← پذیرش `bought` (شکار دقیق خطای `buyed` ← `r2-regularized-irregular` و `buy/buys` ← `r2-present-instead-of-past`).
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳ (اگر دانش‌آموز در پلهٔ ۳ پاسخ را ببیند):**
    - `v1-r2-tr-1` (`fill-blank`): `They ___ (not / see) Ali yesterday.` ← پذیرش `didn't see`, `did not see`.
    - `v1-r2-tr-2` (`mcq`): `___ they at home yesterday?` ← گزینه‌ها `Were` (درست), `Did`, `Was`, `Are`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/v1-r2.ts` *(سقف ≤ ۱۹۰ خط · محقق‌شده: `130` خط)*
  - متادیتای کامل (`bookId: "vision-one"`, `lessonId: "r2"`, `lessonNumber: 0`).
  - پیش‌نیازها: `g9-5-1` (گذشته ساده پایه نهم) و `r1` (منطق فعل کمکی و ساده شدن فعل).
  - بررسی تشخیصی ۲سؤالی آغازین (دقیقاً مطابق سند منبع):
    1. نشانه‌های زمانی `yesterday`, `last night`, `3 months ago` به چه زمانی اشاره دارند؟
    2. شکل گذشتهٔ `eat` و `drink` چیست و بعد از `Did she ___` کدام شکل `drink` می‌آید؟
  - ۶ مثال با تفکیک شفاف `origin`:
    - ۳ مثال منبع (`origin: "textbook"`): `I played football in the park yesterday.`، `We ate a good dinner at this restaurant last night.`، `Did she drink some milk last night?` (با `noteFa` توضیح‌دهندهٔ دلیل حضور `some` در جملهٔ سؤالی کتاب بدون تناقض با قاعدهٔ `any` در `g9-1-3`).
    - ۳ مثال تکمیلی (`origin: "supplementary"`): `He didn't go to school two days ago.`، `Were they at home yesterday?`، `The movie wasn't interesting last night.`.
  - راهنمای ایمن مسیر پاسخ مبهم (`ambiguousFallbackFa`):
    «لطفاً این ۳ نکته را در پاسختان بررسی کنید: (۱) آیا قید زمان گذشته (`yesterday / last / ago`) در جمله هست؟ (۲) فعل جمله، فعلِ کار است (`V2` یا `did/didn't + V1`) یا فعل بودن (`was/were`)؟ (۳) اگر فعل کار است، باقاعده (`-ed`) است یا بی‌قاعده؟»
  - پیکربندی تمرین بازیابی بعدی (`retrievalPrompt` — ۳ فیلد با ۳ فعل بی‌قاعدهٔ کتاب):
    1. `r2-ret-aff` (`past-simple-affirmative`): جملهٔ ۱ — مثبت با یک فعل بی‌قاعده (مثلاً `ate / went / bought`).
    2. `r2-ret-neg` (`past-simple-negative`): جملهٔ ۲ — منفی با `didn't + V1` (فعل بی‌قاعدهٔ ساده).
    3. `r2-ret-q` (`past-simple-question`): جملهٔ ۳ — سؤالی با `Did + S + V1?` (فعل بی‌قاعدهٔ ساده).
  - معیار پایان (`completionRule`): `{ minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true }`.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/registry.ts` *(سقف ≤ ۴۰ خط · محقق‌شده: `35` خط)*
  - ایمپورت و ثبت `V1_R2_TOPIC` در `TOPIC_REGISTRY` با کلید `vision-one:r2`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/v1-r2.test.ts` *(سقف ≤ ۱۹۰ خط · محقق‌شده: `180` خط)* + به‌روزرسانی تست رجیستری در `v1-r1.test.ts` (`161` خط)
  - تست رجیستری (`getGrammarPracticeTopic("vision-one", "r2")`).
  - تست تمام تمرین‌های اصلی، تقویتی، انتقالی و چرخهٔ مورد ویژه برای پاسخ‌های درست (کامل و مخفف)، هر ۵ کد خطا (`eated/buyed/didn't went/Did you tired/You was/play yesterday`)، تفکیک املا از گرامر، مسیر ابهام، بازآموزی پس از ۲ خطای پیاپی، چرخهٔ ۶مرحله‌ای `was/were`، تمرین بازیابی ۳جمله‌ای و کنترل خودکار سقف `≤ ۱۹۰` خط برای تمام فایل‌های `v1-r2-*`.

**معیار پذیرش قدم ۲:**
- [x] `npx --yes tsx --test src/lib/grammar-practice/__tests__/*.test.ts` با ۱۰۰٪ موفقیت اجرا شود.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشته باشد و `src/data/vision-one/*` دست‌نخورده بماند.

**نتیجهٔ ممیزی قدم ۲:**
> - **تاریخ و وضعیت:** `2026-12-06` — **تأیید شد**
> - **ممیزی حجم فایل‌ها (سقف سخت `≤ ۱۹۰` خط و بدون وابستگی به React/DOM):**
>   - `src/lib/grammar-practice/topics/v1-r2-special-case.ts`: `99` خط
>   - `src/lib/grammar-practice/topics/v1-r2-rules.ts`: `105` خط
>   - `src/lib/grammar-practice/topics/v1-r2-items.ts`: `148` خط
>   - `src/lib/grammar-practice/topics/v1-r2-extra-items.ts`: `83` خط
>   - `src/lib/grammar-practice/topics/v1-r2.ts`: `130` خط
>   - `src/lib/grammar-practice/registry.ts`: `35` خط
>   - `src/lib/grammar-practice/__tests__/v1-r2.test.ts`: `180` خط
>   - `src/lib/grammar-practice/__tests__/v1-r1.test.ts`: `161` خط (تنظیم آزمون مبحث ثبت‌نشده از `r2` به `l1-g1`)
> - **نتایج تست، بیلد و لینت:**
>   - `npx --yes tsx --test src/lib/grammar-practice/__tests__/evaluator.test.ts src/lib/grammar-practice/__tests__/session-engine.test.ts src/lib/grammar-practice/__tests__/irregular-and-past-retrieval.test.ts src/lib/grammar-practice/__tests__/v1-r1.test.ts src/lib/grammar-practice/__tests__/v1-r2.test.ts src/lib/grammar-studio-upgrade.test.ts`: **`30/30` تست موفق** (`0` شکست).
>   - `compile_applet` (بیلد) و `lint_applet` (`eslint .`): هر دو با `0` خطا و `0` هشدار.
>   - کلید `vision-one:r2` در رجیستری ثبت شد (توقف خودکار نشت تست‌های `lesson: 0`) و تمام فایل‌های منبع کتاب (`src/data/vision-one/*`) کاملاً دست‌نخورده باقی ماندند.

---

### قدم ۳: اتصال ویژگی‌های اختیاری UI برای بازآموزی و چرخهٔ مورد ویژه (`Minimal UI Wiring`)

**هدف:** فعال کردن دو قابلیت ظریف و قابل‌تعمیم در کامپوننت‌های موجود بدون ایجاد هیچ پیچیدگی اضافه و با حفظ کامل سازگاری با `r1`: (۱) نمایش دکمهٔ فرعی «مرور جدول افعال بی‌قاعده» داخل کارت بازآموزی وقتی `remediation.referenceAction` تعریف شده باشد، و (۲) خواندن برچسب‌های مقایسهٔ دلخواه در گام ۳ چرخهٔ مورد ویژه.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/components/book/grammar/practice/remediation-card.tsx` *(سقف ≤ ۹۵ خط · محقق‌شده: `92` خط)*
  - اگر `remediation.referenceAction?.viewId === "verbs"` وجود داشت، دکمهٔ فرعی `variant="outline"` با آیکون `Repeat` و متن `remediation.referenceAction.labelFa` کنار دکمهٔ «شروع ۲ تمرین تقویتی» نمایش داده شود و روی کلیک آن `requestView("verbs")` فراخوانی شود (برای `r1` بدون تغییر باقی می‌ماند).
- [x] **ویرایش کمینه:** `src/components/book/grammar/practice/special-case-cycle.tsx` *(سقف ≤ ۱۷۵ خط · محقق‌شده: `166` خط)*
  - جایگزینی متن ثابت `"کنار فعل اصلی:"` و `"کنار فعل to be:"` در گام ۳ با `module.generalLabelFa ?? "کنار فعل اصلی:"` و `module.specialLabelFa ?? "کنار فعل to be:"`.
- [x] **ویرایش کمینه:** `src/lib/grammar-studio-upgrade.test.ts` *(سقف ≤ ۱۷۵ خط · محقق‌شده: `174` خط)*
  - افزودن مسیرهای فایل‌های جدید `r2` به آزمون خودکار سقف خطوط (`≤ ۱۹۰` خط) و افزودن آزمون استقلال ثبت پیشرفت `vision-one:r2` از `vision-one:r1` و `completedByBook`.

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد از جمله `src/lib/grammar-studio-upgrade.test.ts` سبز باشند.
- [x] تمام فایل‌های ویرایش‌شده زیر سقف `≤ ۱۹۰` خط بمانند و رفتار `r1` بدون کوچک‌ترین رگرسیون حفظ شود.

**نتیجهٔ ممیزی قدم ۳:**
> - **تاریخ و وضعیت:** `2026-12-06` — **تأیید شد**
> - **ممیزی حجم فایل‌ها (سقف سخت `≤ ۱۹۰` خط):**
>   - `src/components/book/grammar/practice/remediation-card.tsx`: `92` خط
>   - `src/components/book/grammar/practice/special-case-cycle.tsx`: `166` خط
>   - `src/lib/grammar-studio-upgrade.test.ts`: `174` خط
> - **نتایج تست، بیلد و لینت:**
>   - `npx --yes tsx --test src/lib/grammar-practice/__tests__/evaluator.test.ts src/lib/grammar-practice/__tests__/session-engine.test.ts src/lib/grammar-practice/__tests__/irregular-and-past-retrieval.test.ts src/lib/grammar-practice/__tests__/v1-r1.test.ts src/lib/grammar-practice/__tests__/v1-r2.test.ts src/lib/grammar-studio-upgrade.test.ts`: **`30/30` تست موفق** (`0` شکست؛ شامل آزمون استقلال پیشرفت `r2` از `r1` و `completedByBook` و کنترل خودکار سقف `≤ ۱۹۰` خط).
>   - `compile_applet` (بیلد) و `lint_applet` (`eslint .`): هر دو با `0` خطا و `0` هشدار.
>   - رفتار مبحث `r1` کاملاً دست‌نخورده و سازگار با گذشته باقی ماند.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی عملی و سرتاسری مبحث `vision-one:r2` در مرورگر واقعی (دسکتاپ تم روشن/تیره و موبایل `390px`)، اطمینان از نبود نشت تست‌های `lesson: 0` در هر دو مبحث `r1` و `r2`، تأیید بیلد/لینت، و به‌روزرسانی جدول پوشش سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام تست‌های `src/lib/grammar-practice/__tests__/*.test.ts` و `src/lib/grammar-studio-upgrade.test.ts`.
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های ساخته‌شده/ویرایش‌شده در قدم‌های ۱ تا ۳ و دست‌نخوردگی کامل `src/data/vision-one/*`.
  - [x] اجرای هم‌زمان بیلد (`compile_applet`) و لینت (`lint_applet`).
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=vision-one&view=grammar` ← باز کردن `#grammar-r2`.
  - [x] تأیید نبود نشت ۱۰۰ تست جامع کنکوری `lesson: 0` در `#grammar-r2` (و حفظ رفتار طبیعی روی مبحث ثبت‌نشدهٔ `l1-g1`).
  - [x] عبور کامل از جریان `r2`:
    - بررسی تشخیصی ۲سؤالی آغازین ← ورود به تمرین‌ها.
    - پاسخ غلط `eated` در MCQ (`r2-regularized-irregular`) و مشاهدهٔ راهنمای پله ۱ و ۲ ← پاسخ درست `ate`.
    - خطای املایی vs خطای گرامری (`didn't went` ← `r2-past-after-did`) ← ۲ خطای پیاپی و نمایش کارت بازآموزی با دکمهٔ «مرور جدول افعال بی‌قاعده» ← ۲ تمرین تقویتی (`Did` و `bought` با تست رد شدن `buyed`).
    - تکمیل ≥۲ قالب (`mcq`، `fill-blank` با پذیرش `didn't go / did not go` و `wasn't / was not`، و `word-order` جملهٔ `Were you tired last night?` همراه با کادر استدلال و اطمینان).
    - عبور از چرخهٔ ۶مرحله‌ای استثنای `was/were` در برابر `did` (شامل خطای عمدی `Did` در `___ you tired last night?` برای مشاهدهٔ گام ۵ و سپس پاسخ درست `Were` + دو تمرین تثبیت `wasn't` و `didn't eat`).
    - نمایش دقیق بنر `تمرین این مبحث با موفقیت گذرانده شد` + یادآوری نبود تسلط دائمی.
    - تست تمرین بازیابی ۳ جمله‌ای با ۳ فعل بی‌قاعده (یک مثبت، یک منفی، یک سؤالی) و مشاهدهٔ بازخورد ساختاری آفلاین.
    - ریلود کامل صفحه و تأیید ماندگاری `practiceProgressByBook["vision-one"].r2.passed === true` در `vision_grammar_studio_v2`، نمایش `تمرین گذرانده شد` در هدر `#grammar-r2` کاملاً مستقل از «مطالعه شد» و مستقل از `r1`.
  - [x] بررسی بصری اسکرین‌شات‌های دسکتاپ (روشن و تیره) و موبایل `390×844`: خوانایی فارسی RTL و انگلیسی LTR، سرریز افقی `0px` در موبایل و `0` خطا/هشدار در کنسول مرورگر (`playwright-cli console`).
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `r2` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر همین بخش.

**نتیجهٔ ممیزی قدم ۴:**
> - **تاریخ و وضعیت:** `2026-12-06` — **تأیید نهایی شد (کل مبحث `vision-one:r2` تکمیل و بسته شد)**
> - **تست‌های خودکار کامل:** اجرای هم‌زمان ۶ فایل تست واحد (`evaluator`, `session-engine`, `irregular-and-past-retrieval`, `v1-r1`, `v1-r2`, `grammar-studio-upgrade`) با نتیجهٔ **`30/30` تست موفق** (`0` شکست).
> - **ممیزی سقف خطوط (تمام ۱۶ فایل ایجاد/ویرایش‌شده در قدم‌های ۱ تا ۳):** بیشینهٔ حجم فایل **`180` خط خام** (پایین‌تر از سقف سخت `≤ 190` خط) و تمام فایل‌های منبع کتاب (`src/data/vision-one/grammar.ts`، `irregular-verbs.ts` و `questions-grammar-comprehensive.ts`) کاملاً دست‌نخورده باقی ماندند.
> - **ممیزی زندهٔ سرتاسری در Chromium (`1280×800` تم روشن و تم تیره + موبایل `390×844`):**
>   - تأیید نبود نشت ۱۰۰ تست جامع کنکوری `lesson: 0` در `#grammar-r2` و حفظ رفتار عادی روی مبحث ثبت‌نشدهٔ `#grammar-l1-g1`.
>   - عبور کامل از بررسی تشخیصی ۲سؤالی ← MCQ باقاعده و بی‌قاعده (تست راهنمای پله ۱ و ۲ روی `eated` ← `r2-regularized-irregular` و `eat`) ← تفکیک املا (`didnt go`) از خطای گرامری (`didn't went` / `did not went`) ← فعال شدن کارت بازآموزی همراه با دکمهٔ «مرور جدول افعال بی‌قاعده (۸۹ فعل)» ← حل ۲ تمرین تقویتی (`Did` و رد شدن `buyed` ← پاسخ درست `bought`) ← پذیرش `did not go` و `was not` و حل مرتب‌سازی `Were you tired last night?` با نمایش کادر استدلال و اطمینان ← عبور از چرخهٔ ۶مرحله‌ای `was/were` در برابر `did` (با برچسب‌های سفارشی `با فعل اصلی (did / didn't):` و `با فعل to be (was / were):` در گام ۳، خطای عمدی `Did` ← گام ۵ ← اصلاح به `Were` ← دو تمرین تثبیت `wasn't` و `didn't eat`) ← بنر دقیق `تمرین این مبحث با موفقیت گذرانده شد` با یادآوری نبود تسلط دائمی ← بررسی ساختاری آفلاین تمرین بازیابی ۳ جمله‌ای (`We ate a good dinner at home yesterday.`, `He didn't go to school two days ago.`, `Did you buy a new book last week?`).
>   - پس از ریلود کامل صفحه، ماندگاری `practiceProgressByBook["vision-one"].r2.passed === true` (`specialCasePassed === true`، ۳ قالب گذرانده‌شده) در `vision_grammar_studio_v2`، نمایش `تمرین گذرانده شد` در هدر `#grammar-r2` کاملاً مستقل از «مطالعه شد» و مستقل از `#grammar-r1` تأیید شد.
>   - ممیزی بصری ۴ اسکرین‌شات (تم روشن، تم تیره و موبایل `390×844`): خوانایی کامل RTL/LTR، کنتراست تمیز، سرریز افقی `0px` در موبایل، و `0` خطا / `0` هشدار در کنسول مرورگر (`playwright-cli console`).
> - **به‌روزرسانی سند جامع و دروازهٔ نهایی:** ردیف `r2` در `grammar-teaching-system-master-plan.md` تیک خورد (`تمرین و بازخورد اضافه شد`) و بیلد (`compile_applet`) و لینت (`lint_applet`) به‌صورت هم‌زمان بدون خطا و هشدار تأیید شدند.
