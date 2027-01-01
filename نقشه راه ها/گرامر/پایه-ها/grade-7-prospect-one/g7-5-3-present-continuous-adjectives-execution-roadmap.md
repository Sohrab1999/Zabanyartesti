# نقشهٔ راه اجرایی مبحث `[g7-5-3]` — زمان حال استمراری و صفت (`Present Continuous & Adjectives`)

> **پایه / کتاب / درس:** پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۵ (صفحات ۸۱ تا ۸۳ جزوه — **هفدهمین مبحث پایه هفتم `۱۷ / ۲۱`** و **سومین و آخرین مبحث درس ۵**)  
> **شناسهٔ مبحث:** `g7-5-3` (کلید سراسری رجیستری: `grade-7:g7-5-3`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۴ (`2026-12-14`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۱، ردیف `g7-5-3`، خط ۸۵)*  
> - [`../grade-7__g7-0-1_to_g7-8-1.md`](../grade-7__g7-0-1_to_g7-8-1.md) *(خطوط ۱۰۳۸ تا ۱۱۰۸)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** زیرساخت کامل پایه هفتم و زیربرل‌های پایدار بخش دوم (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts`، `topics/grade-7-topics-part2.ts`) + پیش‌نیازهای آموزشی `g7-1-2` (`am/is/are`)، `g7-4-1` (`a/an` قبل از صفت + اسم) و `g7-5-1` (نام پوشاک) و موتور تمرین و UI یکپارچهٔ سیستم  
> **وضعیت اجرا:** تدوین‌شده و آمادهٔ شروع قدم ۱ (`۰ / ۴` قدم تکمیل‌شده)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی یا بک‌اند اضافه نمی‌شود؛ ارزیابی چندگزینه‌ای، جای‌خالی زمان حال استمراری (`is wearing`) و صفت رنگ/ظاهر (`red`, `brown`, `young` با **اولویت خطای دستوری بر خطای املایی** روی `wearing / is wear / wear / wears / reds / browns / youngs / shirt red / scarf brown / a young`)، مرتب‌سازی جملهٔ کامل منبع (`She is wearing a brown scarf now.`)، تشخیص ۴ کد خطا و بررسی ساختاری بازیابی ۲بخشی (توصیف لباسی که کسی همین الان پوشیده + توصیف قد/سن او با `to be`) به‌صورت خالص در TypeScript انجام می‌شوند.
2. **دست‌نخوردگی کامل منابع کتاب، شفاف‌سازی مرز املای `-ing` و پوشش کامل تست‌های منبع درس ۵:**
   - فایل‌های `src/data/grade-7/grammar.ts` (خطوط ۶۱۸ تا ۶۷۲)، `src/data/grade-7/questions-lesson-5.ts`، `src/data/grade-7/book-meta.ts` و `src/data/grade-7/quiz-seed.ts` به هیچ وجه تغییر داده نمی‌شوند.
   - **شفاف‌سازی مرز محتوایی منبع (خط ۱۱۰۶ سند بالادستی):**
     - قواعد املایی افزودن `-ing` (مانند حذف `-e` پایانی یا دو برابر شدن صامت پایانی) در متن `g7-5-3` نیامده‌اند؛ بنابراین تمام تمرین‌های این مبحث منحصراً روی افعال باقاعدهٔ بدون تغییر املایی (`wear, read, play, work, watch`) متمرکز می‌شوند.
     - شمارش «۴ / ۵ مثال» در اسناد بالادستی شامل ۳ جملهٔ کامل منبع (`She is wearing a brown scarf now.`، `You have a blue car.`، `They are short.`) به‌اضافهٔ فهرست ۷ رنگ (`Yellow / Green / Pink / Blue / Red / Grey / Brown`) در بلوک `examples` است.
   - **وضعیت کفایت منبع و پوشش تست‌های مرتبط درس ۵ (`src/data/grade-7/questions-lesson-5.ts`):**
     - خط ۳۴ منبع درس ۵ (`حال استمراری`): `I ________ a brown scarf now.` (`am wearing` در برابر `is wearing`, `are wearing`, `wears`)
     - خط ۳۵ منبع درس ۵ (`حال استمراری`): `They ________ football now.` (`are playing` در برابر `is playing`, `am playing`, `plays`)
     - خط ۴۰ منبع درس ۵ (`صفت قبل از اسم`): `You have a ________ car.` (`blue` در برابر `car blue`, `blues`, `bluecar`)
     - خطوط ۲۲ تا ۲۵ منبع درس ۵ (تأییدی واژگان رنگ‌ها): `yellow`، `blue`، `black`، `brown`.
     - فرمول و جدول منبع (`origin: "textbook"` — خطوط ۶۳۱–۶۴۹): `Subject + am/is/are + Verb-ing + Object + Adverb of Manner + Place + Time` و جدول `is` (مفرد/سوم شخص) / `am` (اول شخص مفرد) / `are` (جمع و سایر ضمایر) + صفات ظاهری `old, young, short, tall` (خط ۶۶۰).
     - مثال‌های تکمیلی (`origin: "supplementary"`): `I am reading a book now.`، `They are playing football.`، `He is wearing a green shirt.`، `He is a tall boy.`، `She is young.`.
3. **بهره‌برداری صفر‌تغییر از UI، فایل‌های هسته و سه بشکهٔ قفل‌شدهٔ پایه هفتم:**
   - هیچ تغییری در `src/components/book/grammar/*`، `types.ts`، `normalizer.ts`، `evaluator.ts`، `retrieval-target-types.ts`، `retrieval-dispatch.ts`، `registry.ts`، `src/lib/grammar-studio-upgrade.test.ts` و سه بشکهٔ قفل‌شدهٔ پایه هفتم (`retrieval-target-types-grade-7.ts`، `retrieval-grade-7.ts`، `topics/grade-7-topics.ts`) اعمال نمی‌شود.
   - ثبت‌های `g7-5-3` در سه زیربرل `part2` (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts` و `topics/grade-7-topics-part2.ts`) انجام می‌شوند.
   - **قانون خلوص LTR، کادر استدلال/اطمینان و پاکیزگی RTL:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn`، `rightFormulaEn`، `generalEn` و `specialEn` صرفاً شامل عبارت‌های خالص انگلیسی/ASCII خواهند بود؛ برای نمایش کادر «بررسی اختیاری استدلال و اطمینان» دقیقاً از `reasoningQuestionFa` و `reasoningChoicesFa` (مطابق قرارداد `feedback-and-reasoning.tsx`) روی `q3` و `q8` استفاده می‌شود؛ هیچ بک‌تیک خام `` ` `` در متن‌های فارسی قرار نمی‌گیرد و هیچ جای‌خالی پیشرو (`___`) درون گیومهٔ فارسیِ RTL قرار داده نمی‌شود.
4. **پوشش کامل ۴ کد خطای اختصاصی سند بالادستی (با اولویت خطای دستوری بر خطای املایی) + مسیر پاسخ مبهم ایمن:**
   - `g7-5-3-missing-to-be`: حذف `am/is/are` پیش از فعل `-ing` (`She wearing a brown scarf now.`, `Ali wearing...`) یا انتخاب نادرست فعل کمکی `to be` برای فاعل (`I is wearing`, `They is playing`).
   - `g7-5-3-missing-ing`: فراموش کردن `-ing` پس از `am/is/are` یا به‌کاربردن فعل ساده/سوم‌شخص در زمان حال استمراری (`She is wear a scarf now.`, `Ali is wear`, `They are play`, `wears`, `plays`).
   - `g7-5-3-adjective-after-noun`: آوردن صفت یا رنگ پس از اسم به تقلید از فارسی یا چسباندن آن‌ها (`a car blue`, `a scarf brown`, `shirt red`, `bluecar`, `girl young`).
   - `g7-5-3-pluralizing-adjective`: جمع بستن صفت یا رنگ کنار اسم جمع یا پس از `to be` (`blues cars`, `They are shorts.`, `blues`, `reds`, `browns`, `youngs`, `talls`).
   - با ثبت صریح خطاهای متداول در `itemErrorRules` تمرین‌های `fill-blank`، موتور `evaluator.ts` پیش از Levenshtein آن‌ها را به‌عنوان `grammar-error` تشخیص می‌دهد نه `spelling-mistake`.
   - هر ورودی متنی غیرقابل‌تطبیق، بدون برچسب‌گذاری غلط به مسیر امن `ambiguousFallbackFa` (چک‌لیست سه‌گانه: ۱. `am/is/are` مناسب فاعل، ۲. `-ing` روی فعل اصلی، ۳. صفت قبل از اسم و بدون `-s` جمع) هدایت می‌شود.
5. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام) و انتقال گارد ایزولاسیون به `g7-6-1`:**
   - هیچ فایل جدید یا ویرایش‌شده‌ای نباید از سقف خود و `۱۹۰` خط خام عبور کند.
   - با ثبت رسمی `grade-7:g7-5-3` (آخرین مبحث درس ۵ پایه هفتم)، کلید بررسی ایزولاسیون مبحث ثبت‌نشدهٔ بعدی در گاردهای استور به **`g7-6-1`** (`سؤال با Where و What — Where & What Questions`، اولین مبحث درس ۶) تنظیم و استقلال کامل از `grade-8` و `collocations` تضمین می‌شود.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types-grade-7-part2.ts                (قدم ۱ — ویرایش کمینه: افزودن ۲ حالت هدف بازیابی g7-5-3-*؛ ≤ 35 خط)
    ├── present-continuous-adjectives.ts                       (قدم ۱ — ایجاد: ثابت‌های ص ۸۱–۸۳، ۴ تشخیص‌گر خطای g7-5-3 و تحلیلگر بازیابی ۲بخشی؛ ≤ 155 خط)
    ├── retrieval-present-continuous-adjectives.ts             (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی g7-5-3 [لباس در حال پوشیدن + قد/سن با to be]؛ ≤ 160 خط)
    ├── retrieval-grade-7-part2.ts                             (قدم ۱ — ویرایش کمینه: ثبت ["g7-5-3-", checkPresentContinuousAdjectivesRetrievalSentence]؛ ≤ 40 خط)
    ├── topics/
    │   ├── grade-7-topics-part2.ts                            (قدم ۲ — ویرایش کمینه: ثبت G7_5_3_TOPIC؛ ≤ 35 خط)
    │   ├── g7-5-3-special-case.ts                             (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای کاربرد دوگانهٔ صفت [با a/an پیش از اسم در برابر بدون a/an پس از to be]؛ ≤ 130 خط)
    │   ├── g7-5-3-rules.ts                                    (قدم ۲ — ایجاد: ۴ کد خطای g7-5-3 با نردبان ۳پله‌ای + بازآموزی الگوی [Subject] + [am/is/are] + [Verb-ing] + [a + color + noun] با خلوص LTR؛ ≤ 155 خط)
    │   ├── g7-5-3-items.ts                                    (قدم ۲ — ایجاد: ۸ تمرین مرحله‌بندی‌شده در ۳ قالب با پوشش ۳ تست منبع L5، افعال بدون تغییر املایی، اولویت دستوری و کادر استدلال/اطمینان؛ ≤ 180 خط)
    │   ├── g7-5-3-extra-items.ts                              (قدم ۲ — ایجاد: ۲ تمرین تقویتی کوتاه پس از بازآموزی + ۲ تمرین انتقالی [They are short و We are watching a red car now]؛ ≤ 110 خط)
    │   └── g7-5-3.ts                                          (قدم ۲ — ایجاد: متادیتا، پیش‌نیازهای g7-1-2/g7-4-1/g7-5-1، تشخیصی ۲سؤالی، مثال‌های منبع + تکمیلی، مسیر ابهام و بازیابی ۲بخشی؛ ≤ 135 خط)
    └── __tests__/
        ├── present-continuous-adjectives-retrieval.test.ts    (قدم ۱ — ایجاد: تست تطابق ثابت‌های ص ۸۱–۸۳، هر ۴ تشخیص‌گر خطا، بازیابی ۲بخشی و سقف خطوط؛ ≤ 170 خط)
        ├── g7-5-3.test.ts                                     (قدم ۲ — ایجاد: تست رجیستری، انطباق ص ۸۱–۸۳ و ۳ تست L5، مرز افعال بی‌تغییر املایی، اولویت دستوری بر املایی، بازآموزی، چرخهٔ ۶مرحله‌ای، نشست کامل و سقف خطوط؛ ≤ 185 خط)
        └── grade-7-studio-guard.test.ts / grade-7-part2-studio-guard.test.ts (قدم ۳ — ثبت گارد استور، ایزولاسیون g7-6-1/grade-8/collocations و کنترل سقف خطوط کل فایل‌های g7-5-3؛ ≤ 175 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | تحلیلگر خالص حال استمراری و صفت (`present-continuous-adjectives.ts`)، بررسی‌کنندهٔ بازیابی ۲بخشی و ثبت در زیربرل‌های `part2` | Domain / Pure Logic | `present-continuous-adjectives.ts`, `retrieval-present-continuous-adjectives.ts`, ویرایش کمینهٔ `*-part2.ts` + تست واحد | زیربرل‌های `part2` | در انتظار ⏳ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `grade-7:g7-5-3` (پوشش ۳ تست منبع L5 + افعال بدون تغییر املایی + ۴ کد خطا + مورد ویژهٔ صفت با/بدون اسم) و ثبت در `grade-7-topics-part2.ts` | Content / Data | `g7-5-3-special-case.ts`, `rules`, `items`, `extra-items`, `g7-5-3.ts`, ویرایش `grade-7-topics-part2.ts` + تست واحد | قدم ۱ | در انتظار ⏳ |
| **قدم ۳** | گارد استور، ایزولاسیون `g7-6-1` و کنترل سقف خطوط فایل‌های `g7-5-3` بدون تغییر UI | Integration / Guard | به‌روزرسانی گارد استور پایه هفتم (استقلال `g7-5-3`، ایزولاسیون `g7-6-1`/`grade-8`/`collocations` و کنترل خطوط) + راستی‌آزمایی تمام تست‌ها | قدم ۱ و ۲ | در انتظار ⏳ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره، موبایل `390×844` و ایزولاسیون `g7-6-1`) و تیک سند جامع | QA / Verification | ممیزی زندهٔ کرومیوم روی `/?book=grade-7&view=grammar` (`g7-5-3` و `g7-6-1`)، `6/6` تیک بازیابی، `0px` سرریز، `eslint` `0` خطا و تیک ردیف `g7-5-3` در سند جامع | قدم ۳ | در انتظار ⏳ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [ ] **قدم ۱:** تحلیلگر `Present Continuous & Adjectives`، بازیابی ۲بخشی `g7-5-3` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)
- [ ] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `grade-7:g7-5-3` و ثبت در `grade-7-topics-part2` (`Content & Registry`)
- [ ] **قدم ۳:** گارد استور، ایزولاسیون `g7-6-1` و سقف خطوط (`Integration Guard`)
- [ ] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: تحلیلگر `Present Continuous & Adjectives`، بازیابی ۲بخشی `g7-5-3` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)

**هدف:** ساخت ماژول تحلیلگر خالص صفحات ۸۱ تا ۸۳ (`present-continuous-adjectives.ts`) با ثابت‌های دقیق منبع (جدول `am/is/are`، ۷ رنگ منبع، ۴ صفت ظاهری و ۵ فعل بدون تغییر املایی) و تشخیص هر ۴ کد خطای اختصاصی (`missing-to-be`، `missing-ing`، `adjective-after-noun` و `pluralizing-adjective`) بدون مثبت کاذب، پیاده‌سازی بررسی‌کنندهٔ آفلاین تمرین بازیابی ۲بخشی توصیف لباس در حال پوشیدن و توصیف قد/سن با `to be` (`retrieval-present-continuous-adjectives.ts`) و اتصال کمینه در زیربرل‌های `part2` بدون هیچ دست‌کاری در سه بشکهٔ قفل‌شده و بدون وابستگی به React/DOM.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts` *(سقف ≤ ۳۵ خط)*
  - افزودن ۲ حالت هدف بازیابی `g7-5-3` به `Grade7Part2RetrievalTargetTense`:
    `"g7-5-3-wearing-now-description" | "g7-5-3-appearance-to-be-description"`.
- [x] **ایجاد:** `src/lib/grammar-practice/present-continuous-adjectives.ts` *(سقف ≤ ۱۵۵ خط)*
  - ثابت‌های خالص منبع (منطبق عینی با `src/data/grade-7/grammar.ts` خطوط ۶۴۴–۶۶۸):
    - `TEXTBOOK_G7_5_3_COLORS`: `["yellow", "green", "pink", "blue", "red", "grey", "brown"]` (و فهرست کمکی رنگ‌های پذیرفته‌شده در بازیابی شامل `gray, black, white, orange, purple`).
    - `TEXTBOOK_G7_5_3_APPEARANCE_ADJECTIVES`: `["old", "young", "short", "tall"]`.
    - `TEXTBOOK_G7_5_3_REGULAR_ING_VERBS`: `["wear", "read", "play", "work", "watch"]` *(مرز سخت افعال بدون تغییر املایی در پایه هفتم)*.
    - `TEXTBOOK_G7_5_3_BE_TABLE`: نگاشت `is` (`برای اسم مفرد و ضمایر سوم شخص`)، `am` (`برای اول شخص مفرد`) و `are` (`برای اسم‌های جمع و سایر ضمایر`).
  - توابع تشخیص خالص برای هر ۴ کد خطا (بدون مثبت کاذب روی جمله‌های سالم):
    - `detectMissingToBeBeforeIngError(text)` (`g7-5-3-missing-to-be`: تشخیص حضور فعل `-ing` پس از فاعل بدون `am/is/are` مانند `She wearing a brown scarf now.`, `They playing football now.` یا ناهماهنگی آشکار `I is wearing` / `They is playing`).
    - `detectMissingIngAfterToBeError(text)` (`g7-5-3-missing-ing`: تشخیص هم‌نشینی `am/is/are` با فعل سادهٔ `wear/read/play/work/watch` مانند `She is wear a scarf now.`, `They are play football.`).
    - `detectAdjectiveAfterNounError(text)` (`g7-5-3-adjective-after-noun`: تشخیص قرارگرفتن صفت/رنگ پس از اسم پوشاک یا شیء/انسان مانند `a car blue`, `a scarf brown`, `a shirt red`, `a boy tall`, `a girl young`).
    - `detectPluralizedAdjectiveError(text)` (`g7-5-3-pluralizing-adjective`: تشخیص افزودن `-s` به رنگ‌ها یا صفات ظاهری مانند `blues cars`, `They are shorts.`, `reds shirts`, `He is talls.`, `youngs`, `olds`؛ بدون مثبت کاذب روی واژه‌های عادیِ اسمی).
  - تحلیلگرهای بازیابی ۲بخشی (دقیقاً مطابق خط ۱۱۰۴ سند بالادستی):
    - `analyzeWearingNowSentence(text)`: بررسی (۱) حضور فاعل معتبر و تطابق دقیق `am/is/are` (بدون حذف یا خطای تطابق `to be`)، (۲) حضور `wearing` (با `-ing` نه `wear` ساده) و (۳) حضور رنگ/صفت **پیش از** اسم پوشاک (بدون جمع‌زدن صفت و بدون ترتیب «اسم + رنگ»، مانند `He is wearing a green shirt now.` یا `She is wearing black shoes now.`).
    - `analyzeAppearanceToBeSentence(text)`: بررسی (۱) حضور فاعل معتبر و تطابق دقیق `am/is/are`، (۲) حضور صفت ظاهر/سن (`old / young / short / tall` بدون `-s` جمع) و (۳) ساختار درست بدون `a/an` هنگام نبود اسم (`He is tall.` / `She is young.` / `They are short.`) یا با `a/an + صفت + اسم` (`He is a tall boy.`) و رد ساختار نادرست `He is a tall.`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-present-continuous-adjectives.ts` *(سقف ≤ ۱۶۰ خط)*
  - تابع خالص `checkPresentContinuousAdjectivesRetrievalSentence(sentence, lower, field, disclaimerFa)`:
    1. **`g7-5-3-wearing-now-description` (توصیف لباسی که کسی همین الان پوشیده مانند `He is wearing a green shirt now.` یا `She is wearing a blue scarf now.`):**
       - چک ۱: فاعل معتبر و فعل کمکی هماهنگ `am/is/are` (بدون حذف `to be`).
       - چک ۲: حضور شکل صحیح حال استمراری `wearing` (با پسوند `-ing` نه `wear`).
       - چک ۳: قرارگیری صفت رنگ پیش از نام پوشاک بدون جمع‌زدن صفت (و نبود ترتیب فارسی «اسم + رنگ»).
    2. **`g7-5-3-appearance-to-be-description` (توصیف قد یا سن با `to be` مانند `He is tall.`، `She is young.`، `They are short.` یا `He is a tall boy.`):**
       - چک ۱: فاعل معتبر و فعل کمکی هماهنگ `am/is/are`.
       - چک ۲: به‌کارگیری یکی از صفات قد/سن (`tall / short / young / old`) بدون `-s` جمع.
       - چک ۳: رعایت قانون `a/an` (نبود `a/an` وقتی اسمی پس از صفت نیامده، یا حضور اسم پس از `a/an + صفت`).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-7-part2.ts` *(سقف ≤ ۴۰ خط)*
  - ایمپورت `checkPresentContinuousAdjectivesRetrievalSentence` و افزودن `["g7-5-3-", checkPresentContinuousAdjectivesRetrievalSentence]`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/present-continuous-adjectives-retrieval.test.ts` *(سقف ≤ ۱۷۰ خط)*
  - آزمون تطابق عینی `TEXTBOOK_G7_5_3_COLORS`، `TEXTBOOK_G7_5_3_APPEARANCE_ADJECTIVES` و `TEXTBOOK_G7_5_3_BE_TABLE` با `src/data/grade-7/grammar.ts` (خطوط ۶۴۴–۶۶۸)، هر ۴ تشخیص‌گر خطا بدون مثبت کاذب، هر ۲ محور بازیابی از طریق دیسپچر `grade-7` (`He is wearing a green shirt now.` + `She is young.` و `He is a tall boy.` در برابر `He wearing a green shirt.`, `He is wear a green shirt.`, `He is wearing a shirt green.`, `He is a tall.`, `They are shorts.` و ورودی خالی)، نبود بک‌تیک خام و کنترل سقف خطوط و نبود React/DOM.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین + تست جدید `present-continuous-adjectives-retrieval.test.ts` (`۴` تست) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی از سقف خود و `۱۹۰` خط عبور نکند، سه بشکهٔ قفل‌شدهٔ پایه هفتم دست‌نخورده بمانند و `eslint` با `۰` خطا عبور کند.

> **نتیجهٔ ممیزی قدم ۱ (انجام و تأیید شد):** هر ۵ فایل قدم ۱ ساخته/ویرایش شدند و با سقف خطوط خام منطبق‌اند: `retrieval-target-types-grade-7-part2.ts` (`29/35`)، `retrieval-grade-7-part2.ts` (`32/40`)، `present-continuous-adjectives.ts` (`128/155`)، `retrieval-present-continuous-adjectives.ts` (`118/160`)، و `present-continuous-adjectives-retrieval.test.ts` (`157/170`). هر سه بشکهٔ قفل‌شدهٔ پایه هفتم دست‌نخورده ماندند (`18/20`، `33/35`، `16/20`). هر ۴ تست واحد قدم ۱ سبز شدند، `eslint` با `۰` خطا/هشدار عبور کرد و هیچ بک‌تیک خام یا وابستگی به React/DOM وجود ندارد.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `grade-7:g7-5-3` و ثبت در `grade-7-topics-part2` (`Content & Registry`)

**هدف:** تدوین کامل بستهٔ تمرینی مبحث `grade-7:g7-5-3` مطابق تمام بندهای سند بالادستی (خطوط ۱۰۳۸–۱۱۰۸)، صفحات ۸۱ تا ۸۳ جزوه و ۳ تست منبع درس ۵ (`questions-lesson-5.ts` خطوط ۳۴، ۳۵ و ۴۰) — شامل تشخیصی ۲سؤالی، مثال‌های منبع + تکمیلی با رعایت سخت‌گیرانهٔ افعال بدون تغییر املایی (`wear, read, play, work, watch`)، هر ۴ کد خطای اختصاصی با نردبان ۳پله‌ای و اولویت خطای دستوری بر املایی، چرخهٔ ۶مرحله‌ای مورد ویژهٔ کاربرد دوگانهٔ صفت (با `a/an` پیش از اسم در برابر بدون `a/an` پس از `to be`)، کارت بازآموزی الگوی `[Subject] + [am/is/are] + [Verb-ing] + [a + color + noun]` (با خلوص کامل LTR)، ۸ تمرین مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با کادر استدلال/اطمینان (`reasoningQuestionFa` + `reasoningChoicesFa` روی `q3` و `q8`)، تمرین‌های تقویتی/انتقالی و بازیابی ۲بخشی — و ثبت در `grade-7-topics-part2.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-5-3-special-case.ts` *(سقف ≤ ۱۳۰ خط)*
  - صادرات `G7_5_3_SPECIAL_CASE` (`id: "g7-5-3-sc-adj-before-noun-vs-after-to-be"`) — چرخهٔ ۶مرحله‌ای مورد ویژه دقیقاً مطابق خطوط ۱۰۸۹–۱۰۹۵ سند بالادستی (**منبع‌دار — خطوط ۶۶۰ و ۶۶۷ جزوه: کاربرد دوگانهٔ صفت پیش از اسم با `a/an` در برابر پس از `to be` بدون `a/an`**):
    - گام ۱ (قاعدهٔ عمومی): صفت‌ها (رنگ‌ها و صفات ظاهری `old, young, short, tall`) در انگلیسی پیش از اسم می‌آیند و با اسم مفرد شمارش‌پذیر `a/an` می‌گیرند (`a blue car`, `a short boy`).
    - گام ۲ (شرط ویژه): وقتی صفت به‌تنهایی بعد از فعل `to be` می‌آید و هیچ اسمی پس از آن نیست، دیگر `a/an` نمی‌گیرد (`They are short.`, `He is tall.`).
    - گام ۳ (مثال‌های مقایسه‌ای — خالص LTR):
      - `He is a short boy.` ↔ `He is short.`
      - `She is a young girl.` ↔ `They are short.`
    - گام ۴ (تشخیص — `mcq` دقیقاً مطابق خط ۱۰۹۳ سند بالادستی): انتخاب جملهٔ کاملاً درست میان `He is a tall.`، `He is tall.`، `He is talls.` و `He is a boy tall.` ← `He is tall.` (`He is a tall.` و `He is a boy tall.` ← `g7-5-3-adjective-after-noun`؛ `He is talls.` ← `g7-5-3-pluralizing-adjective`).
    - گام ۵ (راهنمای متمرکز): پرسش کلیدی «آیا بعد از tall اسمی آمده است؟» ← وقتی اسم نداریم `a` نمی‌آید و صفت نیز هرگز `-s` جمع نمی‌گیرد.
    - گام ۶ (۲ تمرین تثبیت در بافت تازه — دقیقاً مطابق خط ۱۰۹۵ سند بالادستی: `She is a ___ girl.` و `She is ___.` با صفت `young`):
      - `g7-5-3-sc1-c1` (`fill-blank`): `She is a ___ girl. (جوان — young)` ← `["young"]` (`youngs` ← `g7-5-3-pluralizing-adjective`؛ `girl young` ← `g7-5-3-adjective-after-noun`).
      - `g7-5-3-sc1-c2` (`fill-blank`): `She is ___. (جوان — صفت به‌تنهایی بعد از to be، بدون اسم؛ از young استفاده کن)` ← `["young"]` (`youngs` ← `g7-5-3-pluralizing-adjective`؛ `a young`, `a youngs` ← `g7-5-3-adjective-after-noun`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-5-3-rules.ts` *(سقف ≤ ۱۵۵ خط)*
  - هر ۴ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای (بدون بک‌تیک خام در متن‌های فارسی):
    1. `g7-5-3-missing-to-be`
    2. `g7-5-3-missing-ing`
    3. `g7-5-3-adjective-after-noun`
    4. `g7-5-3-pluralizing-adjective`
  - تعریف `G7_5_3_REMEDIATION` (`triggerAfterConsecutive: 2` — دقیقاً مطابق خط ۱۱۰۳ سند بالادستی: الگوی ساختاری `[Subject] + [am/is/are] + [Verb-ing] + [a + color + noun]`):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری خالص LTR):**
      1. `۱. ساخت زمان حال استمراری (فاعل + فعل کمکی + فعل ingدار)`: `[Subject] + [am/is/are] + [Verb-ing]` | `She is wearing a brown scarf now.`
      2. `۲. جایگاه صفت و رنگ پیش از اسم (برعکس فارسی)`: `[a/an] + [color / adjective] + [noun]` | `You have a blue car.`
      3. `۳. صفت بدون -s جمع و کاربرد تنها پس از to be`: `[Subject] + [am/is/are] + [adjective]` | `They are short. (NOT shorts / NOT a short)`
    - **`comparisonRows` (۳ ردیف تقابلی خالص LTR):**
      1. الزام حضور هم‌زمان `to be` و `-ing`: `She is wearing a scarf now.` ↔ `NOT She wearing... / NOT She is wear...`
      2. ترتیب «صفت + اسم» برعکس فارسی: `a blue car / a brown scarf` ↔ `NOT a car blue / NOT a scarf brown`
      3. جمع نگرفتن صفت و حذف `a` بدون اسم: `They are short. / blue cars` ↔ `NOT They are shorts. / NOT He is a tall.`
    - **`reinforcementItemIds`:** `["g7-5-3-ref-1", "g7-5-3-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-5-3-items.ts` *(سقف ≤ ۱۸۰ خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با پوشش هر ۳ تست مستقیم درس ۵، افعال بدون تغییر املایی، اولویت خطای دستوری بر املایی و کادر استدلال/اطمینان:**
    1. `g7-5-3-q1` (`easy` · `mcq` · `textbook` — خط ۳۴ منبع درس ۵): `I ___ a brown scarf now.` ← `am wearing` (`is wearing` و `are wearing` ← `g7-5-3-missing-to-be`؛ `wears` ← `g7-5-3-missing-ing`).
    2. `g7-5-3-q2` (`easy` · `mcq` · `textbook` — خط ۳۵ منبع درس ۵): `They ___ football now.` ← `are playing` (`is playing` و `am playing` ← `g7-5-3-missing-to-be`؛ `plays` ← `g7-5-3-missing-ing`).
    3. `g7-5-3-q3` (`easy` · `mcq` · `textbook` — خط ۴۰ منبع درس ۵ + **کادر استدلال و اطمینان با `reasoningQuestionFa` و `reasoningChoicesFa`**): `You have a ___ car.` ← `blue` (`car blue` و `bluecar` ← `g7-5-3-adjective-after-noun`؛ `blues` ← `g7-5-3-pluralizing-adjective`).
    4. `g7-5-3-q4` (`medium` · `mcq` · `supplementary` — **تلهٔ ۳گانهٔ `g7-5-3-missing-to-be` برای فعال‌سازی کارت بازآموزی**): `She ___ a green shirt now.` ← `is wearing` (`wearing`، `are wearing` و `am wearing` ← `g7-5-3-missing-to-be`).
    5. `g7-5-3-q5` (`medium` · `fill-blank` · `supplementary` — متوسط دقیق خط ۱۰۹۸ بخش اول + **اولویت خطای دستوری بر املایی روی `wearing`, `is wear`, `wears`**): `Ali ___ a red shirt now. (wear — زمان حال استمراری)` ← `["is wearing"]` (`wearing`، `am wearing`، `are wearing` ← `g7-5-3-missing-to-be`؛ `is wear`، `wear`، `wears` ← `g7-5-3-missing-ing`).
    6. `g7-5-3-q6` (`medium` · `fill-blank` · `supplementary` — متوسط دقیق خط ۱۰۹۸ بخش دوم + **اولویت خطای دستوری بر املایی روی `reds`, `shirt red`**): `Ali is wearing a ___ shirt now. (قرمز — رنگ)` ← `["red"]` (`reds` ← `g7-5-3-pluralizing-adjective`؛ `shirt red`، `redshirt` ← `g7-5-3-adjective-after-noun`).
    7. `g7-5-3-q7` (`hard` · `word-order` · `textbook` — دشوار دقیق خط ۱۰۹۹ روی مثال اصلی جزوه): `wordBank: ["now.", "scarf", "wearing", "is", "a", "brown", "She"]` ← `["She is wearing a brown scarf now.", "She is wearing a brown scarf now"]`.
    8. `g7-5-3-q8` (`hard` · `mcq` · `supplementary` — ترکیبی حال استمراری + جایگاه صفت + **کادر استدلال و اطمینان دقیق خط ۱۱۰۲ سند: «چرا در جملهٔ She is wearing a brown scarf now. هم is داریم هم wearing و چرا brown قبل از scarf آمده؟»**): کدام جمله از نظر حال استمراری و جایگاه صفت کاملاً درست است؟ ← `He is reading a yellow book now.` (`He reading a yellow book now.` ← `g7-5-3-missing-to-be`؛ `He is read a yellow book now.` ← `g7-5-3-missing-ing`؛ `He is reading a book yellow now.` ← `g7-5-3-adjective-after-noun`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-5-3-extra-items.ts` *(سقف ≤ ۱۱۰ خط)*
  - **۲ تمرین تقویتی کوتاه (Reinforcement) پس از بازآموزی:**
    - `g7-5-3-ref-1` (`mcq` · `supplementary`): `I ___ a book now.` ← `am reading` (`reading` و `is reading` ← `g7-5-3-missing-to-be`؛ `am read` ← `g7-5-3-missing-ing`).
    - `g7-5-3-ref-2` (`fill-blank` · `supplementary` — اولویت خطای دستوری روی `browns` / `scarf brown`): `She is wearing a ___ scarf now. (قهوه‌ای — رنگ)` ← `["brown"]` (`browns` ← `g7-5-3-pluralizing-adjective`؛ `scarf brown`، `brownscarf` ← `g7-5-3-adjective-after-noun`).
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳:**
    - `g7-5-3-tr-1` (`mcq` · `textbook` — تثبیت مثال منبع `They are short.` و جمع نگرفتن صفت): `They are ___.` ← `short` (`shorts` ← `g7-5-3-pluralizing-adjective`؛ `a short` و `a shorts` ← `g7-5-3-adjective-after-noun`).
    - `g7-5-3-tr-2` (`mcq` · `supplementary` — فعل بدون تغییر املایی `watch` + رنگ): `We ___ a red car now.` ← `are watching` (`watching` و `is watching` ← `g7-5-3-missing-to-be`؛ `are watch` ← `g7-5-3-missing-ing`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-5-3.ts` *(سقف ≤ ۱۳۵ خط)*
  - متادیتا (`bookId: "grade-7"`, `lessonId: "g7-5-3"`, `lessonNumber: 5`)، پیش‌نیازهای `g7-1-2` (`am/is/are`)، `g7-4-1` (`a/an` قبل از صفت + اسم) و `g7-5-1` (نام پوشاک).
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق خطوط ۱۰۴۷–۱۰۴۸ سند بالادستی):
    1. «در عبارت فارسی «یک ماشین آبی»، آیا در انگلیسی اول رنگ می‌آید یا اسم ماشین؟» ← `اول رنگ (صفت) و سپس اسم: a blue car`.
    2. «برای ضمیر She کدام فعل to be (am / is / are) را انتخاب می‌کنیم؟» ← `is (برای اسم مفرد و ضمایر سوم شخص مفرد)`.
  - **مثال‌های منبع (`origin: "textbook"` — پوشش کامل ۳ جمله و ۷ رنگ صفحات ۸۱–۸۳) + مثال‌های تکمیلی (`origin: "supplementary"`):**
    - `She is wearing a brown scarf now.` / `You have a blue car.` / `They are short.` / `Yellow / Green / Pink / Blue / Red / Grey / Brown` — `textbook`
    - `I am reading a book now.` / `He is wearing a green shirt.` / `He is a tall boy.` / `She is young.` — `supplementary`
  - **مسیر ابهام (`ambiguousFallbackFa`):** چک‌لیست سه‌گانهٔ خط ۱۱۰۱ سند (۱. انتخاب درست `am/is/are` متناسب با فاعل، ۲. افزودن `-ing` به فعل اصلی، ۳. قرار دادن صفت/رنگ قبل از اسم و بدون `-s` جمع) بدون برچسب‌گذاری غلط.
  - **پیکربندی تمرین بازیابی ۲بخشی (`retrievalPrompt` — دقیقاً مطابق خط ۱۱۰۴ سند بالادستی):**
    1. `g7-5-3-ret-wearing` (`g7-5-3-wearing-now-description`): نوشتن یک جملهٔ حال استمراری دربارهٔ لباسی که کسی همین الان پوشیده است با رنگ قبل از اسم (مانند `He is wearing a green shirt now.` یا `She is wearing a blue scarf now.`).
    2. `g7-5-3-ret-appearance` (`g7-5-3-appearance-to-be-description`): نوشتن یک جمله دربارهٔ قد یا سن او با `to be` و صفت (`tall / short / young / old`) بدون `a/an` در نبود اسم (مانند `He is tall.` یا `She is young.`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true }` (دقیقاً مطابق خط ۱۱۰۵ سند بالادستی: حداقل ۵ پاسخ درست در ۲ محور حال استمراری + جایگاه صفت و عبور از مورد ویژه؛ صف ۸ تمرین هر ۳ قالب `mcq`، `fill-blank` و `word-order` را پوشش می‌دهد).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-7-topics-part2.ts` *(سقف ≤ ۳۵ خط)*
  - افزودن ایمپورت `G7_5_3_TOPIC` و ثبت در `GRADE_7_PART2_TOPICS`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g7-5-3.test.ts` *(سقف ≤ ۱۸۵ خط)*
  - آزمون رجیستری و ایزولاسیون `g7-6-1` / `grade-8` / `collocations`، انطباق ص ۸۱–۸۳ و ۳ تست منبع L5، اطمینان از استفادهٔ انحصاری از افعال بدون تغییر املایی (`wear, read, play, work, watch`)، **اولویت خطای دستوری بر خطای املایی** (`wearing` و `is wear` روی `q5`، `reds` و `shirt red` روی `q6`، `browns` روی `ref-2`، `youngs` و `a young` روی `sc1-c1/sc1-c2` → `grammar-error` نه `spelling-mistake`!)، هر ۴ کد خطا + مسیر ابهام امن (`"banana"` → `ambiguous`)، خلوص LTR و `۰` بک‌تیک خام، وجود `reasoningQuestionFa` و `reasoningChoicesFa` روی `q3` و `q8`، نشست کامل (تشخیصی، بازآموزی الگوی حال استمراری + صفت، چرخهٔ ۶مرحله‌ای کاربرد دوگانهٔ صفت با گام ۵، بازیابی ۲بخشی با `۶ / ۶` چک) و کنترل سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] تمام تست‌های واحد پیشین + تست جامع `g7-5-3.test.ts` (`۴` تست) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از سقف خود و `۱۹۰` خط خام نداشته باشد، `topics/grade-7-topics.ts` دست‌نخورده بماند و `src/data/grade-7/*`، `src/components/book/grammar/*` و فایل‌های هستهٔ موتور کاملاً دست‌نخورده بمانند.

> **نتیجهٔ ممیزی قدم ۲ (انجام و تأیید شد):** کل بستهٔ محتوای `grade-7:g7-5-3` ساخته و در `grade-7-topics-part2.ts` (`27/35`) ثبت شد (مجموع مباحث ثبت‌شده: `۴۵` مبحث؛ `۱۶` از `۲۱` مبحث پایه هفتم). سقف خطوط تمام فایل‌ها رعایت شد: `g7-5-3-special-case.ts` (`93/130`)، `g7-5-3-rules.ts` (`123/155`)، `g7-5-3-items.ts` (`167/180`)، `g7-5-3-extra-items.ts` (`83/110`)، `g7-5-3.ts` (`128/135`)، و `g7-5-3.test.ts` (`174/185`). هر ۴ تست `g7-5-3.test.ts` شامل اولویت خطای دستوری بر املایی، مرز افعال بدون تغییر املایی، خلوص LTR و چرخهٔ کامل نشست ۱۰۰٪ سبز شدند و `src/data/grade-7/*`، `src/components/book/grammar/*` و بشکهٔ قفل‌شدهٔ `grade-7-topics.ts` دست‌نخورده ماندند.

---

### قدم ۳: گارد استور، ایزولاسیون `g7-6-1` و سقف خطوط (`Integration Guard`)

**هدف:** بدون هیچ تغییری در کامپوننت‌های UI و بدون دست‌کاری `grammar-studio-upgrade.test.ts`، ثبت گارد استور برای `grade-7:g7-5-3` (در `grade-7-part2-studio-guard.test.ts` با سقف `≤ ۱۶۵` خط یا `grade-7-studio-guard.test.ts` در صورت جا داشتن زیر `۱۷۵` خط) جهت تضمین استقلال ذخیره‌سازی `practiceProgressByBook["grade-7"]["g7-5-3"]` از مباحث پیشین و `completedByBook`، انتقال کلید ایزولاسیون به **`grade-7:g7-6-1`** همراه با `grade-8:g8-0-1` و `collocations:colloc-g-1`، و کنترل خودکار سقف خطوط و خلوص TypeScript برای تمام فایل‌های `g7-5-3`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش / ایجاد گارد استور بخش دوم:** `src/lib/grammar-practice/__tests__/grade-7-studio-guard.test.ts` *(حفظ سقف ≤ ۱۷۵ خط)* و در صورت عبور از سقف، تفکیک به `src/lib/grammar-practice/__tests__/grade-7-part2-studio-guard.test.ts` *(سقف ≤ ۱۶۵ خط)*
  - تأیید ثبت `g7-5-3` و ایزولاسیون `grade-7:g7-6-1`، `grade-8:g8-0-1` و `collocations:colloc-g-1`.
  - آزمون استقلال رکورد `practiceProgressByBook["grade-7"]["g7-5-3"]` از سایر مباحث و `completedByBook["grade-7"]`.
  - کنترل خودکار سقف خطوط خام (`≤ cap && ≤ ۱۹۰`) و نبود ایمپورت `react` / `document` / `window` برای تمام فایل‌های `g7-5-3` و زیربرل‌های `part2`.

**معیار پذیرش قدم ۳:**
- [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts`) با `۰` شکست.
- [x] اجرای `eslint` روی تمام فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار، بدون تغییر در UI و منابع کتاب.

> **نتیجهٔ ممیزی قدم ۳ (انجام و تأیید شد):** گارد استور `grade-7-part2-studio-guard.test.ts` (`125/165` خط) به‌روزرسانی شد تا ثبت `g7-5-3`، ایزولاسیون هم‌زمان `g7-5-2`، `g7-6-1`، `grade-8:g8-0-1` و `collocations:colloc-g-1`، استقلال کامل رکورد `practiceProgressByBook["grade-7"]["g7-5-3"]` از `completedByBook` و سقف خطوط/خلوص TypeScript تمام فایل‌های `g7-5-3` را تضمین کند. اجرای یکپارچهٔ تمام تست‌های واحد با نتیجهٔ `۴۳۶ / ۴۳۶` (`۰` شکست) و `eslint` روی کل ۱۳ فایل جدید/ویرایش‌شده با `۰` خطا و `۰` هشدار عبور کرد.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری سومین و آخرین مبحث درس ۵ پایه هفتم (`grade-7:g7-5-3`) در مرورگر واقعی کرومیوم (دسکتاپ `1440×900` تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق کارت بازآموزی الگوی `[Subject] + [am/is/are] + [Verb-ing] + [a + color + noun]`، کادر استدلال/اطمینان روی `q3` و `q8`، اولویت خطای دستوری بر املایی در جای‌خالی (`wearing` و `is wear` روی `q5`، `reds` روی `q6`، `browns` روی `ref-2` و `youngs`/`a young` روی `sc1-c1/sc1-c2`)، چیدمان `She is wearing a brown scarf now.` روی `q7`، چرخهٔ ۶مرحله‌ای کاربرد دوگانهٔ صفت با/بدون `a/an` (شامل گام ۵)، بازیابی ۲بخشی توصیف لباس در حال پوشیدن و قد/سن با `to be` (`۶ / ۶` چک سبز)، ماندگاری پیشرفت پس از Reload (`تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-6-1`، سپس تیک‌زدن سند جامع و ثبت گزارش‌های ممیزی.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام تست‌های واحد در `src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts`.
  - [x] تأیید سقف `≤ cap && ≤ ۱۹۰` خط خام برای تمام فایل‌های جدید/ویرایش‌شده و دست‌نخوردگی کامل `src/data/grade-7/*` و `src/components/book/grammar/*`.
  - [x] اجرای `eslint` روی تمام فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (دسکتاپ `1440×900` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-7&view=grammar` ← تأیید نمایش شمارنده‌های آغازین و ایزوله‌بودن کامل مبحث ثبت‌نشدهٔ `g7-6-1` (`0` پنل تمرین ساختاریافته روی `g7-6-1`).
  - [x] انتخاب `g7-5-3` (`زمان حال استمراری و صفت`) و عبور کامل از جریان `[data-grammar-practice-panel="g7-5-3"]`:
    - بررسی تشخیصی ۲سؤالی آغازین (`اول رنگ (صفت) و سپس اسم: a blue car` و `is`) ← ورود به تمرین‌ها.
    - حل `q1` (`am wearing`)، `q2` (`are playing`) و `q3` (`blue` + تأیید نمایش کادر «بررسی اختیاری استدلال و اطمینان») ← ایجاد ۲ خطای پیاپی `g7-5-3-missing-to-be` روی `q4` برای فعال‌سازی **کارت بازآموزی الگوی حال استمراری + صفت** ← تکمیل `ref-1` (`am reading`) و `ref-2` (آزمون خطای عمدی `browns` به‌عنوان خطای دستوری، سپس `brown`) ← حل `q5` (آزمون `wearing` و `is wear`، سپس `is wearing`)، `q6` (آزمون `reds`، سپس `red`)، `q7` (چیدمان `She is wearing a brown scarf now.`) و `q8` (`He is reading a yellow book now.` + کادر استدلال/اطمینان).
    - عبور از چرخهٔ ۶مرحله‌ای مورد ویژهٔ کاربرد دوگانهٔ صفت (خطای عمدی `He is a tall.` در گام ۴ ← گام ۵ راهنمای متمرکز ← اصلاح `He is tall.` ← تکمیل `sc1-c1` با `young` و `sc1-c2` با آزمون `a young` و سپس `young`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` و بررسی آفلاین بازیابی ۲بخشی (`۶ / ۶` چک سبز برای `He is wearing a green shirt now.` و `She is young.`).
    - بارگذاری مجدد صفحه و تأیید ماندگاری `تمرین: ۱/۲۱` و برچسب `تسلط کامل با تمرین` روی `g7-5-3` (مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-6-1`.
  - [x] بازبینی بصری اسکرین‌شات‌های دسکتاپ روشن/تیره و موبایل `390×844`: خوانایی کامل فارسی RTL و انگلیسی خالص LTR (بدون بک‌تیک خام)، `0px` سرریز افقی و `0` خطای کنسول/صفحه (و پاک‌سازی کامل `.qa-tmp`).
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `g7-5-3` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) (خط ۸۵) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی نهایی قدم ۴ (انجام و تأیید شد):** آزمون زنده در مرورگر Chromium روی `/?book=grade-7&view=grammar` با `۰` خطای کنسول/صفحه و `0px` سرریز افقی در دسکتاپ روشن/تیره (`1440×900`) و موبایل (`390×844`) تکمیل شد. همچنین حین ممیزی زنده، خطای `ChunkLoadError` ناشی از `turbopackLazyDynamicImports: true` سمت کلاینت (به‌دلیل غیرفعال‌بودن HMR) شناسایی و با حذف پرچم سمت کلاینت در `next.config.ts` (با حفظ `turbopackLazyDynamicImportsSSR: true`) به‌صورت ریشه‌ای برطرف شد. تمام مراحل جریان `g7-5-3` (ایزولاسیون `g7-5-2` و `g7-6-1`، تشخیصی ۲سؤالی، کادر استدلال روی `q3` و `q8`، بازآموزی الگوی حال استمراری + صفت، اولویت دستوری روی `browns`/`wearing`/`is wear`/`reds`/`a young`، چیدمان `q7`، چرخهٔ ۶مرحله‌ای مورد ویژه شامل گام ۵، بازیابی ۲بخشی با `۶ / ۶` چک سبز، ماندگاری `تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱` و برچسب `تسلط کامل با تمرین`) با بازبینی بصری اسکرین‌شات‌ها تأیید، `.qa-tmp` پاک‌سازی و ردیف `g7-5-3` در سند جامع تیک زده شد.
