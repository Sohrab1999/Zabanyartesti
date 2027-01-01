# نقشهٔ راه اجرایی مبحث `[g7-5-1]` — اشیای دوقسمتی همیشه جمع (`Always-Plural Pair Items`)

> **پایه / کتاب / درس:** پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۵ (صفحه ۸۲ جزوه — **پانزدهمین مبحث پایه هفتم `۱۵ / ۲۱`** و **اولین مبحث درس ۵**)  
> **شناسهٔ مبحث:** `g7-5-1` (کلید سراسری رجیستری: `grade-7:g7-5-1`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۴ (`2026-12-14`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۱، ردیف `g7-5-1`، خط ۸۳)*  
> - [`../grade-7__g7-0-1_to_g7-8-1.md`](../grade-7__g7-0-1_to_g7-8-1.md) *(خطوط ۹۰۹ تا ۹۶۷)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** زیرساخت کامل پایه هفتم و زیربرل‌های پایدار بخش دوم (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts`، `topics/grade-7-topics-part2.ts`) + پیش‌نیازهای آموزشی `g7-1-2` (`is/are`)، `g7-2-1` (`this/these`, `that/those`) و `g7-4-1` (نبود `a/an` قبل از اسم جمع) و موتور تمرین و UI یکپارچهٔ سیستم  
> **وضعیت اجرا:** تکمیل‌شده و ممیزی‌شده در تمام لایه‌ها و مرورگر زنده (`۴ / ۴` قدم تکمیل‌شده — `2026-12-15`)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی یا بک‌اند اضافه نمی‌شود؛ ارزیابی چندگزینه‌ای، جای‌خالی تطابق صفت اشاره و فعل جمع (`These` / `are`) و شکل همیشه جمع پوشاک (`glasses`, `trousers`, `shoes`, `gloves` با **اولویت خطای دستوری بر خطای املایی** روی `glasse / glass / trouser / pant / shoe / shoeses / glove / gloveses / a glasses / a pants / is / this`), مرتب‌سازی جملهٔ توصیفی پوشاک، تشخیص ۳ کد خطا و بررسی ساختاری بازیابی ۲بخشی (`gloves` و `sandals` با رنگ و فعل `are`) به‌صورت خالص در TypeScript انجام می‌شوند.
2. **دست‌نخوردگی کامل منابع کتاب، شفاف‌سازی «نکتهٔ تکمیلی» برای `a pair of` و پوشش تست‌های منبع درس ۵:**
   - فایل‌های `src/data/grade-7/grammar.ts` (خطوط ۵۵۳ تا ۵۷۹)، `src/data/grade-7/questions-lesson-5.ts`، `src/data/grade-7/book-meta.ts` و `src/data/grade-7/quiz-seed.ts` به هیچ وجه تغییر داده نمی‌شوند.
   - **شفاف‌سازی کمبود منبع (خط ۹۶۷ سند بالادستی):** در `src/data/grade-7/grammar.ts` فقط فهرست ۷ واژه آمده و هیچ جملهٔ کاملی در بلوک مثال نوشته نشده است؛ همچنین ساختار `a pair of` از ماتریس پوشش (خط ۸۳) افزوده شده و در فایل `grade-7/grammar.ts` صریحاً نیامده است؛ بنابراین هرجا به `a pair of` ارجاع می‌شود باید با برچسب شفاف **«نکتهٔ تکمیلی»** عرضه شود.
   - **وضعیت کفایت منبع و پوشش تست‌های مرتبط درس ۵ (`src/data/grade-7/questions-lesson-5.ts`):**
     - فهرست ۷ واژهٔ منبع (`origin: "textbook"` — صفحه ۸۲، خطوط ۵۶۹–۵۷۵): `shoes`، `sandals`، `socks`، `gloves`، `glasses`، `pants`، `trousers`.
     - خط ۳۷ منبع درس ۵: `My ________ are new.` (`shoes` در برابر `shoe`, `shoeses`, `a shoe`)
     - خط ۳۸ منبع درس ۵: `It is cold. Wear your ________.` (`gloves` در برابر `glove`, `gloveses`, `a glove`)
     - خط ۲۷ منبع درس ۵ (تأییدی واژگان): `«کفش» به انگلیسی کدام است؟` (`shoes` — همیشه جمع به کار می‌رود)
     - مثال‌های جمله‌ای تکمیلی (`origin: "supplementary"`): `His glasses are black.`، `These trousers are blue.`، `She is wearing white socks.`، `I need a pair of shoes.`، `Those sandals are brown.`.
3. **بهره‌برداری صفر‌تغییر از UI، فایل‌های هسته و سه بشکهٔ قفل‌شدهٔ پایه هفتم:**
   - هیچ تغییری در `src/components/book/grammar/*`، `types.ts`، `normalizer.ts`، `evaluator.ts`، `retrieval-target-types.ts`، `retrieval-dispatch.ts`، `registry.ts`، `src/lib/grammar-studio-upgrade.test.ts` و سه بشکهٔ قفل‌شدهٔ پایه هفتم (`retrieval-target-types-grade-7.ts`، `retrieval-grade-7.ts`، `topics/grade-7-topics.ts`) اعمال نمی‌شود.
   - ثبت‌های `g7-5-1` در سه زیربرل `part2` (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts` و `topics/grade-7-topics-part2.ts`) انجام می‌شوند.
   - **قانون خلوص LTR، کادر استدلال/اطمینان و پاکیزگی RTL:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn`، `rightFormulaEn`، `generalEn` و `specialEn` صرفاً شامل عبارت‌های خالص انگلیسی/ASCII خواهند بود؛ برای نمایش کادر «بررسی اختیاری استدلال و اطمینان» دقیقاً از `reasoningQuestionFa` و `reasoningChoicesFa` (مطابق قرارداد `feedback-and-reasoning.tsx`) روی `q3` و `q8` استفاده می‌شود؛ هیچ بک‌تیک خام `` ` `` در متن‌های فارسی قرار نمی‌گیرد و هیچ جای‌خالی پیشرو (`___`) درون گیومهٔ فارسیِ RTL قرار داده نمی‌شود.
4. **پوشش کامل ۳ کد خطای اختصاصی سند بالادستی (با اولویت خطای دستوری بر خطای املایی) + مسیر پاسخ مبهم ایمن:**
   - `g7-5-1-singular-verb-with-pair-item`: به‌کاربردن فعل مفرد `is` یا صفت اشارهٔ مفرد `this / that` برای یکی از ۷ واژهٔ دوقسمتی به تقلید از فارسی (`My trousers is black.`, `His glasses is on the desk.`, `This glasses`, `That shoes`, `This black pants`).
   - `g7-5-1-a-before-pair-item`: آوردن `a / an` بلافاصله پیش از پوشاک دوقسمتی بدون `pair of` (`a glasses`, `a pants`, `a trousers`, `a shoes`, `a shoe`, `a glove`, `a socks`, `a sandals`). *(تذکر مهم: `a glass` به معنی «یک لیوان» و `a pair of shoes` سالم‌اند و نباید به‌عنوان خطا برچسب بخورند!)*
   - `g7-5-1-dropped-s`: حذف `-s` پایانی یا ساخت جمع غلط `-ses` برای اشیای دوقسمتی (`blue pant`, `my glasse`, `black trouser`, `new shoe`, `your glove`, `white sock`, `brown sandal`, `shoeses`, `gloveses`). با ثبت صریح این شکل‌ها در `itemErrorRules` تمرین‌های `fill-blank`، موتور `evaluator.ts` پیش از Levenshtein آن‌ها را به‌عنوان `grammar-error` تشخیص می‌دهد نه `spelling-mistake`.
   - هر ورودی متنی غیرقابل‌تطبیق، بدون برچسب‌گذاری غلط به مسیر امن `ambiguousFallbackFa` (بازبینی دوقسمتی بودن شیء، حفظ `-s` پایانی، حذف `a/an` و تطابق با `are / these / those`) هدایت می‌شود.
5. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام) و انتقال گارد ایزولاسیون به `g7-5-2`:**
   - هیچ فایل جدید یا ویرایش‌شده‌ای نباید از سقف خود و `۱۹۰` خط خام عبور کند.
   - با ثبت رسمی `grade-7:g7-5-1` (اولین مبحث درس ۵ پایه هفتم)، کلید بررسی ایزولاسیون مبحث ثبت‌نشدهٔ بعدی در گاردهای استور به **`g7-5-2`** (`زمان حال ساده — Present Simple`) تنظیم و استقلال کامل از `grade-8` و `collocations` تضمین می‌شود.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types-grade-7-part2.ts          (قدم ۱ — ویرایش کمینه: افزودن ۲ حالت هدف بازیابی g7-5-1-*؛ ≤ 35 خط)
    ├── always-plural-pair-items.ts                      (قدم ۱ — ایجاد: ثابت ۷ واژهٔ ص ۸۲، ۳ تشخیص‌گر خطای g7-5-1 بدون مثبت کاذب روی a glass/a pair of و تحلیلگر بازیابی ۲بخشی؛ ≤ 145 خط)
    ├── retrieval-always-plural-pair-items.ts            (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی g7-5-1 [توصیف gloves و sandals با رنگ و are]؛ ≤ 155 خط)
    ├── retrieval-grade-7-part2.ts                       (قدم ۱ — ویرایش کمینه: ثبت ["g7-5-1-", checkAlwaysPluralPairItemsRetrievalSentence]؛ ≤ 40 خط)
    ├── topics/
    │   ├── grade-7-topics-part2.ts                      (قدم ۲ — ویرایش کمینه: ثبت G7_5_1_TOPIC؛ ≤ 35 خط)
    │   ├── g7-5-1-special-case.ts                       (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای رفتار جمع پوشاک دوقسمتی در برابر واحد مفرد a pair of [نکتهٔ تکمیلی]؛ ≤ 125 خط)
    │   ├── g7-5-1-rules.ts                              (قدم ۲ — ایجاد: ۳ کد خطای g7-5-1 با نردبان ۳پله‌ای + بازآموزی فهرست ۷ واژه کنار always plural + are/these/those با خلوص LTR؛ ≤ 145 خط)
    │   ├── g7-5-1-items.ts                              (قدم ۲ — ایجاد: ۸ تمرین مرحله‌بندی‌شده در ۳ قالب با پوشش هر ۷ واژه، ۲ تست منبع L5، اولویت دستوری و کادر استدلال/اطمینان؛ ≤ 175 خط)
    │   ├── g7-5-1-extra-items.ts                        (قدم ۲ — ایجاد: ۲ تمرین تقویتی کوتاه پس از بازآموزی + ۲ تمرین انتقالی [socks/sandals و تمایز a glass در برابر glasses]؛ ≤ 105 خط)
    │   └── g7-5-1.ts                                    (قدم ۲ — ایجاد: متادیتا، پیش‌نیازهای g7-1-2/g7-2-1/g7-4-1، تشخیصی ۲سؤالی، ۷ واژهٔ منبع + ۴ مثال تکمیلی، مسیر ابهام و بازیابی ۲بخشی؛ ≤ 125 خط)
    └── __tests__/
        ├── always-plural-pair-items-retrieval.test.ts   (قدم ۱ — ایجاد: تست تطابق ۷ واژهٔ ص ۸۲، هر ۳ تشخیص‌گر خطا [با a glass و a pair of سالم]، بازیابی ۲بخشی و سقف خطوط؛ ≤ 165 خط)
        ├── g7-5-1.test.ts                               (قدم ۲ — ایجاد: تست رجیستری، انطباق ص ۸۲ و تست‌های L5، اولویت دستوری بر املایی روی glasse/trouser/shoe/glove، بازآموزی، چرخهٔ ۶مرحله‌ای، نشست کامل و سقف خطوط؛ ≤ 185 خط)
        └── grade-7-studio-guard.test.ts / grade-7-part2-studio-guard.test.ts (قدم ۳ — ثبت گارد استور، ایزولاسیون g7-5-2/grade-8/collocations و کنترل سقف خطوط کل فایل‌های g7-5-1؛ ≤ 175 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | تحلیلگر خالص اشیای دوقسمتی همیشه جمع (`always-plural-pair-items.ts`)، بررسی‌کنندهٔ بازیابی ۲بخشی و ثبت در زیربرل‌های `part2` | Domain / Pure Logic | `always-plural-pair-items.ts`, `retrieval-always-plural-pair-items.ts`, ویرایش کمینهٔ `*-part2.ts` + تست واحد | زیربرل‌های `part2` | تکمیل و ممیزی شد ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `grade-7:g7-5-1` (پوشش هر ۷ واژه و ۲ تست منبع L5 + نکتهٔ تکمیلی `a pair of` + اولویت دستوری بر املایی) و ثبت در `grade-7-topics-part2.ts` | Content / Data | `g7-5-1-special-case.ts`, `rules`, `items`, `extra-items`, `g7-5-1.ts`, ویرایش `grade-7-topics-part2.ts` + تست واحد | قدم ۱ | تکمیل و ممیزی شد ✅ |
| **قدم ۳** | گارد استور، ایزولاسیون `g7-5-2` و کنترل سقف خطوط فایل‌های `g7-5-1` بدون تغییر UI | Integration / Guard | به‌روزرسانی گارد استور پایه هفتم (استقلال `g7-5-1`، ایزولاسیون `g7-5-2`/`grade-8`/`collocations` و کنترل خطوط) + راستی‌آزمایی تمام تست‌ها | قدم ۱ و ۲ | تکمیل و ممیزی شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره، موبایل `390×844` و ایزولاسیون `g7-5-2`) و تیک سند جامع | QA / Verification | ممیزی زندهٔ کرومیوم روی `/?book=grade-7&view=grammar` (`g7-5-1` و `g7-5-2`)، `6/6` تیک بازیابی، `0px` سرریز، `eslint` `0` خطا و تیک ردیف `g7-5-1` در سند جامع | قدم ۳ | تکمیل و ممیزی شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** تحلیلگر `Always-Plural Pair Items`، بازیابی ۲بخشی `g7-5-1` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `grade-7:g7-5-1` و ثبت در `grade-7-topics-part2` (`Content & Registry`)
- [x] **قدم ۳:** گارد استور، ایزولاسیون `g7-5-2` و سقف خطوط (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: تحلیلگر `Always-Plural Pair Items`، بازیابی ۲بخشی `g7-5-1` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)

**هدف:** ساخت ماژول تحلیلگر خالص صفحه ۸۲ (`always-plural-pair-items.ts`) با فهرست دقیق ۷ واژهٔ منبع و تشخیص هر ۳ کد خطای اختصاصی (`singular-verb-with-pair-item`، `a-before-pair-item` و `dropped-s`) بدون مثبت کاذب روی `a pair of ...` و `a glass` (لیوان)، پیاده‌سازی بررسی‌کنندهٔ آفلاین تمرین بازیابی ۲بخشی توصیف `gloves` و `sandals` با رنگ و `are` (`retrieval-always-plural-pair-items.ts`) و اتصال کمینه در زیربرل‌های `part2` بدون هیچ دست‌کاری در سه بشکهٔ قفل‌شده و بدون وابستگی به React/DOM.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts` *(سقف ≤ ۳۵ خط)*
  - افزودن ۲ حالت هدف بازیابی `g7-5-1` به `Grade7Part2RetrievalTargetTense`:
    `"g7-5-1-pair-item-gloves-description" | "g7-5-1-pair-item-sandals-description"`.
- [x] **ایجاد:** `src/lib/grammar-practice/always-plural-pair-items.ts` *(سقف ≤ ۱۴۵ خط)*
  - ثابت خالص منبع (منطبق عینی با `src/data/grade-7/grammar.ts` خطوط ۵۶۹–۵۷۵):
    - `TEXTBOOK_G7_5_1_PAIR_ITEMS`:
      1. `{ en: "shoes", fa: "کفش‌ها" }`
      2. `{ en: "sandals", fa: "صندل‌ها" }`
      3. `{ en: "socks", fa: "جوراب‌ها" }`
      4. `{ en: "gloves", fa: "دستکش‌ها" }`
      5. `{ en: "glasses", fa: "عینک" }`
      6. `{ en: "pants", fa: "شلوار" }`
      7. `{ en: "trousers", fa: "شلوار" }`
  - فهرست رنگ‌های پایه هفتم برای بازیابی (`black, blue, brown, white, red, green, yellow, gray, grey, orange, pink, purple`) جهت بررسی توصیف رنگی پوشاک.
  - توابع تشخیص خالص برای هر ۳ کد خطا (با ایمنی کامل در برابر `a pair of + <item>` و `a glass` به‌معنای لیوان):
    - `detectSingularVerbOrDetWithPairItemError(text)` (`g7-5-1-singular-verb-with-pair-item`: تشخیص هم‌نشینی یکی از ۷ واژه با `is / isn't / was` — مگر وقتی هستهٔ عبارت `a pair of` باشد — یا صفت اشارهٔ مفرد `this / that` پیش از آن مانند `My trousers is black.`, `This glasses`, `That shoes`).
    - `detectABeforePairItemError(text)` (`g7-5-1-a-before-pair-item`: تشخیص `a / an` بلافاصله پیش از ۷ واژهٔ جمع یا شکل مفرد پوشاک مانند `a glasses`, `a pants`, `a trousers`, `a shoes`, `a shoe`, `a glove`, `a socks`, `a sandals`؛ بدون مثبت کاذب روی `a pair of shoes` و `a glass of water`).
    - `detectDroppedSOnPairItemError(text)` (`g7-5-1-dropped-s`: تشخیص شکل بدون `-s` یا جمع غلط `-ses` در بافت پوشاک مانند `blue pant`, `my glasse`, `new trouser`, `shoeses`, `gloveses`, `your glove`, `my shoe`).
  - تحلیلگرهای بازیابی ۲بخشی (دقیقاً مطابق خط ۹۶۵ سند بالادستی: توصیف دو مورد از پوشاک یک تصویر تازه یعنی `gloves` و `sandals` با رنگ و فعل `are`):
    - `analyzePairItemDescription(text, targetItem: "gloves" | "sandals")`: بررسی (۱) حضور دقیق واژهٔ هدف به شکل جمع (`gloves` / `sandals`) بدون حذف `-s` و بدون `a/an`، (۲) کاربرد یک صفت رنگ معتبر (مانند `black, blue, brown, white, red, green, yellow, gray, orange, pink`) و (۳) کاربرد فعل جمع `are` بدون خطای `is / this / that`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-always-plural-pair-items.ts` *(سقف ≤ ۱۵۵ خط)*
  - تابع خالص `checkAlwaysPluralPairItemsRetrievalSentence(sentence, lower, field, disclaimerFa)`:
    1. **`g7-5-1-pair-item-gloves-description` (توصیف `gloves` با رنگ و فعل `are` مانند `My gloves are brown.` یا `These black gloves are warm.`):**
       - چک ۱: حضور شکل جمع دقیق `gloves` (بدون `glove` / `gloveses` و بدون `a gloves`).
       - چک ۲: به‌کارگیری یک رنگ انگلیسی معتبر در توصیف (مانند `black / brown / blue / white / red`).
       - چک ۳: کاربرد فعل جمع `are` و هماهنگی صفت اشاره (`these/those` در صورت استفاده — نه `is / this / that`).
    2. **`g7-5-1-pair-item-sandals-description` (توصیف `sandals` با رنگ و فعل `are` مانند `Her sandals are white.` یا `Those blue sandals are nice.`):**
       - چک ۱: حضور شکل جمع دقیق `sandals` (بدون `sandal` و بدون `a sandals`).
       - چک ۲: به‌کارگیری یک رنگ انگلیسی معتبر در توصیف.
       - چک ۳: کاربرد فعل جمع `are` و نبود فعل/صفت اشارهٔ مفرد (`is / this / that`).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-7-part2.ts` *(سقف ≤ ۴۰ خط)*
  - ایمپورت `checkAlwaysPluralPairItemsRetrievalSentence` و افزودن `["g7-5-1-", checkAlwaysPluralPairItemsRetrievalSentence]`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/always-plural-pair-items-retrieval.test.ts` *(سقف ≤ ۱۶۵ خط)*
  - آزمون تطابق عینی هر ۷ واژهٔ `TEXTBOOK_G7_5_1_PAIR_ITEMS` با `src/data/grade-7/grammar.ts` (خطوط ۵۶۹–۵۷۵)، هر ۳ تشخیص‌گر خطا بدون مثبت کاذب (شامل سالم‌بودن `A pair of shoes is new.` و `a glass of water`)، هر ۲ محور بازیابی از طریق دیسپچر `grade-7` (`My gloves are brown.` + `These blue sandals are nice.` در برابر `My glove is brown.`، `A gloves are black.`، `This sandals is blue.`، جمله‌های بدون رنگ و ورودی خالی)، نبود بک‌تیک خام و کنترل سقف خطوط و نبود React/DOM.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین + تست جدید `always-plural-pair-items-retrieval.test.ts` (`۴` تست) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی از سقف خود و `۱۹۰` خط عبور نکند، سه بشکهٔ قفل‌شدهٔ پایه هفتم دست‌نخورده بمانند و `eslint` با `۰` خطا عبور کند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۱ (`2026-12-15`):**
> - **تعداد خطوط خام (`split("\n").length`):** `retrieval-target-types-grade-7-part2.ts` (`۲۷/۳۵`)، `always-plural-pair-items.ts` (`۱۳۳/۱۴۵`)، `retrieval-always-plural-pair-items.ts` (`۸۱/۱۵۵`)، `retrieval-grade-7-part2.ts` (`۳۰/۴۰`)، `always-plural-pair-items-retrieval.test.ts` (`۱۴۰/۱۶۵`).
> - **پوشش منطقی:** تطابق عینی هر ۷ واژهٔ `TEXTBOOK_G7_5_1_PAIR_ITEMS` با خطوط ۵۶۹–۵۷۵ `src/data/grade-7/grammar.ts`، تشخیص دقیق هر ۳ کد خطای `g7-5-1` بدون مثبت کاذب روی `A pair of shoes is new.` و `a glass of water`، و ارزیابی ۲محورهٔ بازیابی (`My gloves are brown.` و `Those blue sandals are nice.`) با `۶/۶` چک ساختاری و `۰` بک‌تیک خام.
> - **کیفیت کد:** `۴/۴` تست واحد سبز، `eslint` با `۰` خطا و `۰` هشدار، و دست‌نخوردگی کامل ۳ بشکهٔ قفل‌شدهٔ پایه هفتم.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `grade-7:g7-5-1` و ثبت در `grade-7-topics-part2` (`Content & Registry`)

**هدف:** تدوین کامل بستهٔ تمرینی مبحث `grade-7:g7-5-1` مطابق تمام بندهای سند بالادستی (خطوط ۹۰۹–۹۶۷)، صفحه ۸۲ جزوه و تست‌های منبع درس ۵ (`questions-lesson-5.ts` خطوط ۳۷ و ۳۸) — شامل تشخیصی ۲سؤالی، ۷ واژهٔ منبع + ۴ مثال جمله‌ای تکمیلی، هر ۳ کد خطای اختصاصی با نردبان ۳پله‌ای و اولویت خطای دستوری بر املایی، چرخهٔ ۶مرحله‌ای مورد ویژهٔ رفتار جمع پوشاک در برابر واحد مفرد `a pair of` (با برچسب شفاف «نکتهٔ تکمیلی»)، کارت بازآموزی فهرست ۷ واژه کنار `always plural + are / these / those` (با خلوص کامل LTR)، ۸ تمرین مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با پوشش هر ۷ واژه و کادر استدلال/اطمینان (`reasoningQuestionFa` + `reasoningChoicesFa` روی `q3` و `q8`)، تمرین‌های تقویتی/انتقالی و بازیابی ۲بخشی — و ثبت در `grade-7-topics-part2.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-5-1-special-case.ts` *(سقف ≤ ۱۲۵ خط)*
  - صادرات `G7_5_1_SPECIAL_CASE` (`id: "g7-5-1-sc-pair-items-vs-a-pair-of"`) — چرخهٔ ۶مرحله‌ای مورد ویژه دقیقاً مطابق خطوط ۹۵۰–۹۵۶ سند بالادستی (**نکتهٔ تکمیلی: رفتار جمع پوشاک دوقسمتی در برابر واحد مفرد `a pair of`**):
    - گام ۱ (قاعدهٔ عمومی): هر ۷ پوشاک دوقسمتی منبع (`shoes, sandals, socks, gloves, glasses, pants, trousers`) همیشه جمع‌اند و با فعل `are`، صفت اشارهٔ `these/those` و بدون `a` می‌آیند.
    - گام ۲ (شرط ویژه — نکتهٔ تکمیلی): وقتی عبارت `a pair of` («یک جفت») پیش از این واژه‌ها بیاید، خود پوشاک همچنان با `-s` جمع می‌ماند اما هستهٔ کل عبارت `a pair` (مفرد) می‌شود (`a pair of shoes`, `A pair of trousers is...`).
    - گام ۳ (مثال‌های مقایسه‌ای — خالص LTR):
      - `These shoes are nice.` ↔ `I have a pair of black shoes.`
      - `My trousers are new.` ↔ `A pair of trousers is on the bed.`
    - گام ۴ (تشخیص — `mcq` دقیقاً مطابق خط ۹۵۴ سند بالادستی): انتخاب جملهٔ کاملاً درست میان `He has a trousers.`، `He has a pair of trousers.`، `His trousers is new.` و `He has blue trouser.` ← `He has a pair of trousers.` (`He has a trousers.` ← `g7-5-1-a-before-pair-item`؛ `His trousers is new.` ← `g7-5-1-singular-verb-with-pair-item`؛ `He has blue trouser.` ← `g7-5-1-dropped-s`).
    - گام ۵ (راهنمای متمرکز): اشاره به همیشه جمع بودن `trousers` ← رد `a trousers`، `is` و `trouser` ← انتخاب واحد شمارش `a pair of trousers`.
    - گام ۶ (۲ تمرین تثبیت در بافت تازه — دقیقاً مطابق خط ۹۵۶ سند بالادستی: `My ___ (glasses) ___ (be) on the table.`):
      - `g7-5-1-sc1-c1` (`fill-blank`): `My ___ are on the table. (عینک — glasses)` ← `["glasses"]` (`glasse`, `glass`, `glassess` ← `g7-5-1-dropped-s`؛ `a glasses`, `a glass` ← `g7-5-1-a-before-pair-item`).
      - `g7-5-1-sc1-c2` (`fill-blank`): `My glasses ___ on the table. (is / are)` ← `["are"]` (`is`, `am` ← `g7-5-1-singular-verb-with-pair-item`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-5-1-rules.ts` *(سقف ≤ ۱۴۵ خط)*
  - هر ۳ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای (بدون بک‌تیک خام در متن‌های فارسی):
    1. `g7-5-1-singular-verb-with-pair-item`
    2. `g7-5-1-a-before-pair-item`
    3. `g7-5-1-dropped-s`
  - تعریف `G7_5_1_REMEDIATION` (`triggerAfterConsecutive: 2` — دقیقاً مطابق خط ۹۶۴ سند بالادستی: مرور فهرست ۷ واژهٔ منبع کنار برچسب `always plural + are / these / those` + نکتهٔ تکمیلی `a pair of`):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری خالص LTR):**
      1. `۱. فهرست ۷ پوشاک دوقسمتی همیشه جمع (با فعل are و these/those)`: `always plural + are / these / those` | `shoes, sandals, socks, gloves, glasses, pants, trousers`
      2. `۲. خط قرمز a/an: هرگز a قبل از پوشاک دوقسمتی نمی‌آید`: `NO a/an + pair item` | `My glasses are black. (NOT a glasses)`
      3. `۳. نکتهٔ تکمیلی: بیان «یک جفت» با واحد مفرد a pair of`: `a pair of + plural noun` | `I have a pair of black shoes.`
    - **`comparisonRows` (۳ ردیف تقابلی خالص LTR):**
      1. تطابق فعل و صفت اشاره با اسم همیشه جمع: `These trousers are blue.` ↔ `NOT This trousers is blue.`
      2. حفظ `-s` جمع و نبود `a` پیش از پوشاک دوقسمتی: `My glasses are new.` ↔ `NOT My glasse is new. / NOT a glasses`
      3. نکتهٔ تکمیلی `a pair of` و تمایز معنایی `glass / glasses`: `a pair of shoes / a glass of water` ↔ `NOT a shoes / NOT a glasses`
    - **`reinforcementItemIds`:** `["g7-5-1-ref-1", "g7-5-1-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-5-1-items.ts` *(سقف ≤ ۱۷۵ خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با پوشش کامل هر ۷ واژهٔ منبع، ۲ تست مستقیم درس ۵، اولویت خطای دستوری بر املایی و کادر استدلال/اطمینان:**
    1. `g7-5-1-q1` (`easy` · `mcq` · `textbook` — خط ۳۷ منبع درس ۵): `My ___ are new.` ← `shoes` (`shoe` و `shoeses` ← `g7-5-1-dropped-s`؛ `a shoe` ← `g7-5-1-a-before-pair-item`).
    2. `g7-5-1-q2` (`easy` · `mcq` · `textbook` — خط ۳۸ منبع درس ۵): `It is cold. Wear your ___.` ← `gloves` (`glove` و `gloveses` ← `g7-5-1-dropped-s`؛ `a glove` ← `g7-5-1-a-before-pair-item`).
    3. `g7-5-1-q3` (`easy` · `mcq` · `supplementary` — سادهٔ خط ۹۵۸ سند + **تلهٔ ۳گانهٔ `g7-5-1-singular-verb-with-pair-item` برای فعال‌سازی کارت بازآموزی** + **کادر استدلال و اطمینان دقیق خط ۹۶۳ سند با `reasoningQuestionFa` و `reasoningChoicesFa`:** «چرا با اینکه در فارسی می‌گوییم «عینک من روی میز است»، در انگلیسی are به‌کار می‌بریم؟»): `My glasses ___ on the desk.` ← `are` (`is`, `am`, `isn't` ← `g7-5-1-singular-verb-with-pair-item`).
    4. `g7-5-1-q4` (`medium` · `mcq` · `supplementary` — پوشش `trousers` و `sandals` در دام ترجمهٔ فارسی): کدام جمله از نظر تطابق صفت اشاره و فعل کاملاً درست است؟ ← `These trousers are blue.` (`This trousers is blue.` و `That trousers is blue.` ← `g7-5-1-singular-verb-with-pair-item`؛ `This is a trousers.` ← `g7-5-1-a-before-pair-item`).
    5. `g7-5-1-q5` (`medium` · `fill-blank` · `supplementary` — متوسط دقیق خط ۹۵۹ سند بخش اول): `___ black pants are clean. (This / These)` ← `["These"]` (`This`, `That`, `A` ← `g7-5-1-singular-verb-with-pair-item` / `g7-5-1-a-before-pair-item`).
    6. `g7-5-1-q6` (`medium` · `fill-blank` · `supplementary` — متوسط دقیق خط ۹۵۹ سند بخش دوم + **اولویت خطای دستوری بر املایی روی `is` و `trouser / pant`**): `These black pants ___ clean. (is / are)` ← `["are"]` (`is`, `am`, `was` ← `g7-5-1-singular-verb-with-pair-item`).
    7. `g7-5-1-q7` (`hard` · `word-order` · `supplementary` — پوشش `socks` در قالب مرتب‌سازی): `wordBank: ["white", "are", "socks", "These", "."]` ← `["These white socks are clean." → یا ساده و مستقیم: "These socks are white.", "These socks are white"]` با `wordBank: ["white", "are", "socks", "These", "."]` (گارد `These white socks is.` یا ترتیب نادرست).
    8. `g7-5-1-q8` (`hard` · `mcq` · `supplementary` — دشوار دقیق خط ۹۶۰ سند: **تشخیص جملهٔ غلط در میان ۴ جملهٔ ترکیبی شامل `a glass` [لیوان] در برابر `glasses` [عینک] و نکتهٔ تکمیلی `a pair of shoes`** + **کادر استدلال و اطمینان**): کدام‌یک از ۴ جملهٔ زیر **غلط** است؟ ← `He is wearing a blue glasses.` (در برابر ۳ جملهٔ سالم: `There is a glass of water on the desk.`، `I need a pair of black shoes.` و `Those brown sandals are new.`؛ انتخاب هر جملهٔ سالم ← توضیح تفاوت `a glass` / `a pair of shoes` و خطای `a blue glasses`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-5-1-extra-items.ts` *(سقف ≤ ۱۰۵ خط)*
  - **۲ تمرین تقویتی کوتاه (Reinforcement) پس از بازآموزی فهرست ۷گانه:**
    - `g7-5-1-ref-1` (`mcq` · `supplementary`): `Those sandals ___ brown.` ← `are` (`is` ← `g7-5-1-singular-verb-with-pair-item`؛ `a` ← `g7-5-1-a-before-pair-item`؛ `sandal` ← `g7-5-1-dropped-s`).
    - `g7-5-1-ref-2` (`fill-blank` · `supplementary` — اولویت خطای دستوری روی `trouser` / `a trousers`): `His ___ are black. (شلوار — trousers)` ← `["trousers"]` (`trouser`, `trouserses` ← `g7-5-1-dropped-s`؛ `a trousers`, `a trouser` ← `g7-5-1-a-before-pair-item`).
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳:**
    - `g7-5-1-tr-1` (`mcq` · `supplementary`): `She is wearing white ___.` ← `socks` (`sock` ← `g7-5-1-dropped-s`؛ `a socks` و `a sock` ← `g7-5-1-a-before-pair-item`).
    - `g7-5-1-tr-2` (`mcq` · `supplementary` — نکتهٔ تکمیلی `a pair of`): کدام عبارت برای «یک جفت کفش» درست است؟ ← `a pair of shoes` (`a shoes` ← `g7-5-1-a-before-pair-item`؛ `a pair of shoe` ← `g7-5-1-dropped-s`؛ `shoes is` ← `g7-5-1-singular-verb-with-pair-item`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-5-1.ts` *(سقف ≤ ۱۲۵ خط)*
  - متادیتا (`bookId: "grade-7"`, `lessonId: "g7-5-1"`, `lessonNumber: 5`)، پیش‌نیازهای `g7-1-2` (`is/are`)، `g7-2-1` (`this/these`, `that/those`) و `g7-4-1` (نبود `a/an` پیش از جمع).
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق خطوط ۹۱۷–۹۱۸ سند بالادستی):
    1. «در فارسی می‌گوییم «یک عینک» یا «شلوار من آبی است»؛ آیا glasses و trousers در انگلیسی مفردند یا جمع؟» ← `جمع (همیشه با -s و فعل جمع می‌آیند)`.
    2. «برای اسم جمع در انگلیسی از is استفاده می‌کنیم یا are؟» ← `are (فعل جمع برای اسم‌های دوقسمتی)`.
  - **مثال‌های منبع (`origin: "textbook"` — پوشش کامل هر ۷ واژهٔ ص ۸۲) + مثال‌های جمله‌ای تکمیلی (`origin: "supplementary"` با برچسب شفاف برای `a pair of`):**
    - `shoes / sandals / socks / gloves` — `textbook`
    - `glasses / pants / trousers` — `textbook`
    - `His glasses are black.` / `These trousers are blue.` / `She is wearing white socks.` / `I need a pair of shoes. (نکتهٔ تکمیلی)` — `supplementary`
  - **مسیر ابهام (`ambiguousFallbackFa`):** درخواست بررسی ۳ نشانه (۱. آیا شیء دوقسمتی است و `-s` پایانی را حفظ کرده؟ ۲. آیا `a/an` پیش از آن نیامده مگر با `a pair of`؟ ۳. آیا فعل جمع `are` و صفت اشارهٔ `these/those` به‌کار رفته است؟) بدون برچسب‌گذاری غلط.
  - **پیکربندی تمرین بازیابی ۲بخشی (`retrievalPrompt` — دقیقاً مطابق خط ۹۶۵ سند بالادستی):**
    1. `g7-5-1-ret-gloves` (`g7-5-1-pair-item-gloves-description`): توصیف دستکش‌ها (`gloves`) با یک رنگ و فعل جمع `are` (مانند `My gloves are brown.` یا `These black gloves are warm.`).
    2. `g7-5-1-ret-sandals` (`g7-5-1-pair-item-sandals-description`): توصیف صندل‌ها (`sandals`) با یک رنگ و فعل جمع `are` (مانند `Her sandals are white.` یا `Those blue sandals are nice.`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true }` (دقیقاً مطابق خط ۹۶۶ سند بالادستی؛ صف ۸ تمرین اصلی هر ۷ واژهٔ منبع و هر ۳ قالب `mcq`، `fill-blank` و `word-order` را پوشش می‌دهد).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-7-topics-part2.ts` *(سقف ≤ ۳۵ خط)*
  - افزودن ایمپورت `G7_5_1_TOPIC` و ثبت در `GRADE_7_PART2_TOPICS`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g7-5-1.test.ts` *(سقف ≤ ۱۸۵ خط)*
  - آزمون رجیستری و ایزولاسیون `g7-5-2` / `grade-8` / `collocations`، انطباق هر ۷ واژهٔ ص ۸۲ و هر ۲ تست منبع L5، پوشش دست‌کم ۴ (و هر ۷) واژه در صف تمرین‌ها، **اولویت خطای دستوری بر خطای املایی** (`glasse` / `glass` روی `sc1-c1`، `trouser` / `a trousers` روی `ref-2`، `is` روی `q6` → `grammar-error` نه `spelling-mistake`!)، هر ۳ کد خطا + مسیر ابهام امن (`"banana"` → `ambiguous`)، خلوص LTR و `۰` بک‌تیک خام، وجود `reasoningQuestionFa` و `reasoningChoicesFa` روی `q3` و `q8`، نشست کامل (تشخیصی، بازآموزی ۷ واژه، چرخهٔ ۶مرحله‌ای `a pair of` با گام ۵، بازیابی ۲بخشی `gloves` و `sandals` با `۶ / ۶` چک) و کنترل سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] تمام تست‌های واحد پیشین + تست جامع `g7-5-1.test.ts` (`۴` تست) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از سقف خود و `۱۹۰` خط خام نداشته باشد، `topics/grade-7-topics.ts` دست‌نخورده بماند (`۱۶ ≤ ۲۰`) و `src/data/grade-7/*`، `src/components/book/grammar/*` و فایل‌های هستهٔ موتور کاملاً دست‌نخورده بمانند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۲ (`2026-12-15`):**
> - **تعداد خطوط خام (`split("\n").length`):** `g7-5-1-special-case.ts` (`۹۱/۱۲۵`)، `g7-5-1-rules.ts` (`۱۰۷/۱۴۵`)، `g7-5-1-items.ts` (`۱۶۹/۱۷۵`)، `g7-5-1-extra-items.ts` (`۸۲/۱۰۵`)، `g7-5-1.ts` (`۱۲۵/۱۲۵`)، `grade-7-topics-part2.ts` (`۲۵/۳۵`)، `g7-5-1.test.ts` (`۱۶۸/۱۸۵`).
> - **ممیزی آموزشی و فنی:** پوشش کامل هر ۷ واژهٔ صفحه ۸۲ و هر ۲ تست مستقیم درس ۵ (`shoes` و `gloves`)، برچسب شفاف «نکتهٔ تکمیلی» برای `a pair of`، اولویت قطعی خطای دستوری بر املایی روی `glasse / glass / trouser / a trousers / is / This`، خلوص ۱۰۰٪ LTR در فرمول‌ها/مقایسه‌ها، `۰` بک‌تیک خام، وجود کادر استدلال/اطمینان روی `q3` و `q8`، و ثبت رسمی چهل‌وچهارمین مبحث کل سیستم (`۱۵ / ۲۱` پایه هفتم — اولین مبحث درس ۵) در `grade-7-topics-part2.ts`.

---

### قدم ۳: گارد استور، ایزولاسیون `g7-5-2` و سقف خطوط (`Integration Guard`)

**هدف:** بدون هیچ تغییری در کامپوننت‌های UI و بدون دست‌کاری `grammar-studio-upgrade.test.ts`، ثبت گارد استور برای `grade-7:g7-5-1` (در `grade-7-studio-guard.test.ts` یا در صورت نزدیک‌شدن به سقف `۱۷۵` خط، انتقال تمیز بخش دوم به `grade-7-part2-studio-guard.test.ts` با سقف `≤ ۱۶۵` خط) جهت تضمین استقلال ذخیره‌سازی `practiceProgressByBook["grade-7"]["g7-5-1"]` از مباحث پیشین و `completedByBook`، ایزولاسیون `grade-7:g7-5-2`، `grade-8:g8-0-1` و `collocations:colloc-g-1`، و کنترل خودکار سقف خطوط و خلوص TypeScript برای تمام فایل‌های `g7-5-1`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش / ایجاد گارد استور بخش دوم:** `src/lib/grammar-practice/__tests__/grade-7-studio-guard.test.ts` *(حفظ سقف ≤ ۱۷۵ خط)* و در صورت عبور از سقف، تفکیک به `src/lib/grammar-practice/__tests__/grade-7-part2-studio-guard.test.ts` *(سقف ≤ ۱۶۵ خط)*
  - تأیید ثبت `g7-5-1` و ایزولاسیون `grade-7:g7-5-2`، `grade-8:g8-0-1` و `collocations:colloc-g-1`.
  - آزمون استقلال رکورد `practiceProgressByBook["grade-7"]["g7-5-1"]` از سایر مباحث و `completedByBook["grade-7"]`.
  - کنترل خودکار سقف خطوط خام (`≤ cap && ≤ ۱۹۰`) و نبود ایمپورت `react` / `document` / `window` برای تمام فایل‌های `g7-5-1` و زیربرل‌های `part2`.

**معیار پذیرش قدم ۳:**
- [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts`) با `۰` شکست.
- [x] اجرای `eslint` روی تمام فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار، بدون تغییر در UI و منابع کتاب.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۳ (`2026-12-15`):**
> - **گاردها و انتقال ایزولاسیون:** کلید مبحث ثبت‌نشدهٔ بعدی در تمام ۱۴ فایل تست پیشین پایه هفتم (`g7-0-1.test.ts`..`g7-4-2.test.ts`)، `grade-7-studio-guard.test.ts` (`۱۴۵/۱۷۵` خط) و `grade-7-part2-studio-guard.test.ts` (`۱۱۴/۱۶۵` خط) به **`g7-5-2`** (`زمان حال ساده`) منتقل و استقلال رکورد `practiceProgressByBook["grade-7"]["g7-5-1"]` قفل شد.
> - **نتایج اجرا:** `npx tsx --test src/lib/grammar-studio-upgrade.test.ts src/lib/grammar-practice/__tests__/*.test.ts` ← **`۴۲۸ / ۴۲۸` پاس (`۰` شکست، `۰` ردشده، `duration_ms ≈ 31.7s`)**؛ `npx eslint` روی تمام ۱۴ فایل ← **`۰` خطا و `۰` هشدار**؛ `src/lib/grammar-studio-upgrade.test.ts`، `src/data/grade-7/*` و `src/components/book/grammar/*` کاملاً دست‌نخورده ماندند.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری اولین مبحث درس ۵ پایه هفتم (`grade-7:g7-5-1`) در مرورگر واقعی کرومیوم (دسکتاپ `1440×900` تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق کارت بازآموزی فهرست ۷ واژه کنار `always plural + are / these / those`، کادر استدلال/اطمینان روی `q3` و `q8`، اولویت خطای دستوری بر املایی در جای‌خالی (`trouser` روی `ref-2` و `glasse` روی `sc1-c1`)، چیدمان `These socks are white.` روی `q7`، چرخهٔ ۶مرحله‌ای نکتهٔ تکمیلی `a pair of` (شامل گام ۵)، بازیابی ۲بخشی توصیف `gloves` و `sandals` با رنگ و `are` (`۶ / ۶` چک سبز)، ماندگاری پیشرفت پس از Reload (`تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-5-2`، سپس تیک‌زدن سند جامع و ثبت گزارش‌های ممیزی.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام تست‌های واحد در `src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts`.
  - [x] تأیید سقف `≤ cap && ≤ ۱۹۰` خط خام برای تمام فایل‌های جدید/ویرایش‌شده و دست‌نخوردگی کامل `src/data/grade-7/*` و `src/components/book/grammar/*`.
  - [x] اجرای `eslint` روی تمام فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (دسکتاپ `1440×900` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-7&view=grammar` ← تأیید نمایش شمارنده‌های آغازین و ایزوله‌بودن کامل مبحث ثبت‌نشدهٔ `g7-5-2` (`0` پنل تمرین ساختاریافته روی `g7-5-2`).
  - [x] انتخاب `g7-5-1` (`اشیای دونقطه‌ای که همیشه جمع‌اند`) و عبور کامل از جریان `[data-grammar-practice-panel="g7-5-1"]`:
    - بررسی تشخیصی ۲سؤالی آغازین (`جمع` و `are`) ← ورود به تمرین‌ها.
    - حل `q1` (`shoes`) و `q2` (`gloves`) ← ایجاد ۲ خطای پیاپی `g7-5-1-singular-verb-with-pair-item` روی `q3` (یا `q4`) برای فعال‌سازی **کارت بازآموزی فهرست ۷ واژه** ← تکمیل `ref-1` (`are`) و `ref-2` (آزمون خطای عمدی `trouser` به‌عنوان خطای دستوری، سپس `trousers`) ← تأیید نمایش کادر «بررسی اختیاری استدلال و اطمینان» روی `q3` ← حل `q5` (`These`)، `q6` (`are`)، `q7` (چیدمان `These socks are white.`) و `q8` (`He is wearing a blue glasses.` + کادر استدلال/اطمینان).
    - عبور از چرخهٔ ۶مرحله‌ای مورد ویژهٔ نکتهٔ تکمیلی `a pair of` (خطای عمدی `He has a trousers.` در گام ۴ ← گام ۵ راهنمای متمرکز ← اصلاح `He has a pair of trousers.` ← تکمیل `sc1-c1` با آزمون `glasse` و سپس `glasses` و `sc1-c2` با `are`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` و بررسی آفلاین بازیابی ۲بخشی (`۶ / ۶` چک سبز برای `My gloves are brown.` و `Those blue sandals are nice.`).
    - بارگذاری مجدد صفحه و تأیید ماندگاری `تمرین: ۱/۲۱` و برچسب `تسلط در تمرین` روی `g7-5-1` (مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-5-2`.
  - [x] بازبینی بصری اسکرین‌شات‌های دسکتاپ روشن/تیره و موبایل `390×844`: خوانایی کامل فارسی RTL و انگلیسی خالص LTR (بدون بک‌تیک خام)، `0px` سرریز افقی و `0` خطای کنسول/صفحه (و پاک‌سازی کامل `.qa-tmp`).
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `g7-5-1` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) (خط ۸۳) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی و راستی‌آزمایی نهایی قدم ۴ (`2026-12-15`):**
> - **ممیزی زندهٔ Playwright Chromium روی `http://localhost:3000/?book=grade-7&view=grammar`:** هر ۱۱ چک سرتاسری با **`۰` خطای کنسول**، **`۰` خطای صفحه** و **`0px` سرریز افقی** در دسکتاپ `1440×900` (تم روشن و تیره) و موبایل `390×844` پاس شدند؛ ایزوله‌بودن کامل `g7-5-2` (`0` پنل تمرین)، فعال‌سازی کارت بازآموزی ۷ واژه، اولویت خطای دستوری بر املایی روی `trouser` (`ref-2`) و `glasse` (`sc1-c1`)، کادر استدلال/اطمینان روی `q3` و `q8`، گام ۵ راهنمای متمرکز نکتهٔ تکمیلی `a pair of`، تکمیل و بازیابی ۲بخشی با **`۶/۶` تیک سبز** و **`۰` بک‌تیک خام**، و ماندگاری پس از بارگذاری مجدد (`تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱` + `تسلط در تمرین`) تأیید شدند.
> - **بازبینی بصری ۵ اسکرین‌شات (و پاک‌سازی کامل `.qa-tmp`):** خوانایی فارسی RTL و خلوص انگلیسی LTR در هر ۵ نما (تشخیصی، بازآموزی، گام ۵ مورد ویژه، تم تیرهٔ تکمیل+بازیابی و موبایل `390×844`) بدون نقص تأیید شد، ردیف `g7-5-1` در `grammar-teaching-system-master-plan.md` تیک خورد و `.qa-tmp` پاک‌سازی شد.
