# نقشهٔ راه اجرایی مبحث `[g7-8-1]` — پیشنهاد دادن (`Making Suggestions`)

> **پایه / کتاب / درس:** پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۸ (صفحات ۱۰۰ تا ۱۰۲ جزوه — **بیست‌ویکمین و آخرین مبحث پایه هفتم `۲۱ / ۲۱`** و **تنها مبحث گرامری درس ۸**)  
> **شناسهٔ مبحث:** `g7-8-1` (کلید سراسری رجیستری: `grade-7:g7-8-1`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۴ (`2026-12-14`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۱، ردیف `g7-8-1`، خط ۸۹)*  
> - [`../grade-7__g7-0-1_to_g7-8-1.md`](../grade-7__g7-0-1_to_g7-8-1.md) *(خطوط ۱۳۲۳ تا ۱۳۸۹)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** زیرساخت کامل پایه هفتم و زیربرل‌های پایدار بخش دوم (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts`، `topics/grade-7-topics-part2.ts`) + پیش‌نیازهای آموزشی `g7-1-2` (`I'm`, `That's`, `What's`) و `g7-5-2` (`What do you like...?`) و موتور تمرین و UI یکپارچهٔ سیستم  
> **وضعیت اجرا:** تکمیل‌شده و ممیزی‌شده (`۴ / ۴` قدم با `۴۶۸ / ۴۶۸` تست واحد سبز، `۰` خطای `eslint` و ممیزی زندهٔ کرومیوم دسکتاپ/موبایل)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی یا بک‌اند اضافه نمی‌شود؛ ارزیابی چندگزینه‌ای، جای‌خالی مکالمه‌های کوتاه با پذیرش هم‌ارز `I'd like` ↔ `I would like` و `I'm` ↔ `I am` و **اولویت خطای دستوری بر خطای املایی** روی `to take / taking / takes / to have / having / I had like / I did like / I'd / I'd likes / How about / Let's`، مرتب‌سازی پرسش پیشنهادی منبع (`How about some cake and milk?`)، تشخیص ۳ کد خطا و بررسی ساختاری بازیابی ۲بخشی برای موقعیت `I feel thirsty.` (یک پیشنهاد نوشیدنی با `How about some ...?` یا `Let's + فعل ساده` + یک پاسخ ترجیح مودبانه با `I'd like some ...`) به‌صورت خالص در TypeScript انجام می‌شوند.
2. **دست‌نخوردگی کامل منابع کتاب، شفاف‌سازی مرز `How about some + اسم?` و پوشش تست‌های منبع درس ۸:**
   - فایل‌های `src/data/grade-7/grammar.ts` (خطوط ۸۰۶ تا ۸۴۷)، `src/data/grade-7/questions-lesson-8.ts`، `src/data/grade-7/book-meta.ts` و `src/data/grade-7/quiz-seed.ts` به هیچ وجه تغییر داده نمی‌شوند.
   - **شفاف‌سازی مرز محتوایی منبع (خط ۱۳۸۸ سند بالادستی):** کتاب پایه هفتم کاربرد `How about + Verb-ing?` (مانند `How about drinking tea?`) را آموزش نداده است؛ بنابراین تمرین‌ها در این پایه منحصراً به الگوی صریح منبع **`How about some + اسم?`** در کنار **`Let's + فعل ساده.`** و **`I'd like some + اسم.`** محدود می‌مانند. *(همچنین نکتهٔ `should` در خط ۳۳ تست‌های درس ۸ خارج از بلوک‌های `g7-8-1` در `grammar.ts` است و خارج از دامنهٔ این مبحث باقی می‌ماند.)*
   - **وضعیت کفایت منبع و پوشش تست‌های مرتبط درس ۸ (`src/data/grade-7/questions-lesson-8.ts`):**
     - خط ۱۸ منبع درس ۸: پاسخ مناسب برای `I feel hungry.` ← `How about some cake?`
     - خط ۱۹ منبع درس ۸: پاسخ به `What is your favorite drink?` ← `Tea.`
     - خط ۲۰ منبع درس ۸: پاسخ مناسب برای `I am thirsty.` ← `Let's have something to drink.`
     - خط ۲۱ منبع درس ۸: پاسخ به `What is your favorite food?` ← `Rice and kebab.`
     - خط ۲۲ منبع درس ۸: پاسخ به `How about some cake and milk?` ← `Sounds good!`
     - خط ۲۹ منبع درس ۸: `Let's ________ some cake and milk.` ← `have` (`has`, `having`, `had`)
     - خط ۳۰ منبع درس ۸: `How ________ some cake and milk?` ← `about` (`much`, `many`, `old`)
     - خط ۳۱ منبع درس ۸: `I'd ________ some tea with my cake.` ← `like` (`likes`, `liked`, `liking`)
     - خط ۳۲ منبع درس ۸: `I'd like ________ tea, please.` ← `some` (`a`, `an`, `many`)
     - هر ۱۰ مثال صفحات ۱۰۰ تا ۱۰۲ (`origin: "textbook"` — خطوط ۸۲۲–۸۴۳) + مثال‌های تکمیلی (`origin: "supplementary"`): `How about some orange juice?`، `Let's eat some pizza.`، `I'd like some milk, please.`.
3. **بهره‌برداری صفر‌تغییر از UI، فایل‌های هسته و سه بشکهٔ قفل‌شدهٔ پایه هفتم:**
   - هیچ تغییری در `src/components/book/grammar/*`، `types.ts`، `normalizer.ts`، `evaluator.ts`، `retrieval-target-types.ts`، `retrieval-dispatch.ts`، `registry.ts`، `src/lib/grammar-studio-upgrade.test.ts` و سه بشکهٔ قفل‌شدهٔ پایه هفتم (`retrieval-target-types-grade-7.ts`، `retrieval-grade-7.ts`، `topics/grade-7-topics.ts`) اعمال نمی‌شود.
   - ثبت‌های `g7-8-1` در سه زیربرل `part2` (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts` و `topics/grade-7-topics-part2.ts`) انجام می‌شوند.
   - **قانون خلوص LTR، کادر استدلال/اطمینان و پاکیزگی RTL:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn`، `rightFormulaEn`، `generalEn` و `specialEn` صرفاً شامل عبارت‌های خالص انگلیسی/ASCII خواهند بود؛ برای نمایش کادر «بررسی اختیاری استدلال و اطمینان» دقیقاً از `reasoningQuestionFa` و `reasoningChoicesFa` (مطابق قرارداد `feedback-and-reasoning.tsx`) روی `q3` و `q8` استفاده می‌شود؛ هیچ بک‌تیک خام `` ` `` در متن‌های فارسی قرار نمی‌گیرد و هیچ جای‌خالی پیشرو (`___`) درون گیومهٔ فارسیِ RTL قرار داده نمی‌شود.
4. **پوشش کامل ۳ کد خطای اختصاصی سند بالادستی (با اولویت خطای دستوری بر خطای املایی) + مسیر پاسخ مبهم ایمن:**
   - `g7-8-1-to-after-lets`: آوردن `to`، `-ing` یا فعل تصریف‌شده پس از `Let's` (`Let's to drink tea.`, `Let's drinking tea.`, `Let's to take`, `Let's having`, `Let's has`, `Let's had`).
   - `g7-8-1-id-like-expansion-error`: اشتباه گرفتن `'d` در `I'd like` با `had` یا `did`، تصریف غلط `like` (`I'd likes / liked / liking`) یا حذف `like` بعد از `I'd` (`I'd some tea`).
   - `g7-8-1-how-about-vs-lets-structure`: جابه‌جایی ساختار `How about` و `Let's` — مانند آوردن فعل ساده پس از `How about` (`How about eat some cake?`, `How about have something to drink?`) یا آوردن `some + اسم` بدون فعل پس از `Let's` (`Let's some milk?`).
   - با ثبت صریح این الگوها در `itemErrorRules` تمرین‌های `fill-blank`، موتور `evaluator.ts` پیش از Levenshtein آن‌ها را به‌عنوان `grammar-error` تشخیص می‌دهد نه `spelling-mistake`.
   - هر ورودی متنی غیرقابل‌تطبیق، بدون برچسب‌گذاری غلط به مسیر امن `ambiguousFallbackFa` (انتخاب یکی از ۳ الگوی `How about some + اسم?`، `Let's + فعل ساده.` و `I'd like some + اسم.` متناسب با ادامهٔ جمله) هدایت می‌شود.
5. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام) و گارد ایزولاسیون پایانی پایه هفتم (`۲۱ / ۲۱`):**
   - هیچ فایل جدید یا ویرایش‌شده‌ای نباید از سقف خود و `۱۹۰` خط خام عبور کند.
   - چون `grade-7:g7-8-1` **آخرین مبحث کتاب پایه هفتم (`۲۱ / ۲۱`)** است، در گارد استور علاوه بر تضمین استقلال رکورد `practiceProgressByBook["grade-7"]["g7-8-1"]` از `completedByBook`، ایزولاسیون کامل کتاب‌های ثبت‌نشدهٔ بعدی یعنی **`grade-8:g8-0-1`** و **`collocations:colloc-g-1`** (و هر مبحث پیاده‌سازی‌نشدهٔ احتمالی پیشین در پایه هفتم) به‌طور سخت‌گیرانه بررسی می‌شود.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types-grade-7-part2.ts                (قدم ۱ — ویرایش کمینه: افزودن ۲ حالت هدف بازیابی g7-8-1-*؛ ≤ 50 خط)
    ├── making-suggestions.ts                                  (قدم ۱ — ایجاد: ثابت‌های ص ۱۰۰–۱۰۲، ۳ تشخیص‌گر خطای g7-8-1 و تحلیلگر بازیابی ۲بخشی موقعیت I feel thirsty.؛ ≤ 155 خط)
    ├── retrieval-making-suggestions.ts                        (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی g7-8-1 [پیشنهاد نوشیدنی + پاسخ I'd like some ...]؛ ≤ 155 خط)
    ├── retrieval-grade-7-part2.ts                             (قدم ۱ — ویرایش کمینه: ثبت ["g7-8-1-", checkMakingSuggestionsRetrievalSentence]؛ ≤ 45 خط)
    ├── topics/
    │   ├── grade-7-topics-part2.ts                            (قدم ۲ — ویرایش کمینه: ثبت G7_8_1_TOPIC؛ ≤ 40 خط)
    │   ├── g7-8-1-special-case.ts                             (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای تمایز How about some + اسم؟ در برابر Let's + فعل ساده و مخفف I'd like؛ ≤ 135 خط)
    │   ├── g7-8-1-rules.ts                                    (قدم ۲ — ایجاد: ۳ کد خطای g7-8-1 با نردبان ۳پله‌ای + بازآموزی کارت دوقلوی How about / Let's با خلوص LTR؛ ≤ 145 خط)
    │   ├── g7-8-1-items.ts                                    (قدم ۲ — ایجاد: ۸ تمرین مرحله‌بندی‌شده در ۳ قالب با پوشش تست‌های منبع L8، مکالمهٔ ۳نوبتی، اولویت دستوری و کادر استدلال/اطمینان؛ ≤ 180 خط)
    │   ├── g7-8-1-extra-items.ts                              (قدم ۲ — ایجاد: ۲ تمرین تقویتی کوتاه پس از بازآموزی + ۲ تمرین انتقالی [تست some خط ۳۲ و پاسخ Sounds good!]؛ ≤ 115 خط)
    │   └── g7-8-1.ts                                          (قدم ۲ — ایجاد: متادیتا، پیش‌نیازهای g7-1-2/g7-5-2، تشخیصی ۲سؤالی، ۱۰ مثال منبع + تکمیلی، مسیر ابهام و بازیابی ۲بخشی؛ ≤ 135 خط)
    └── __tests__/
        ├── making-suggestions-retrieval.test.ts               (قدم ۱ — ایجاد: تست تطابق مثال‌های ص ۱۰۰–۱۰۲، هر ۳ تشخیص‌گر خطا، پذیرش I'd like / I would like، بازیابی ۲بخشی و سقف خطوط؛ ≤ 170 خط)
        ├── g7-8-1.test.ts                                     (قدم ۲ — ایجاد: تست رجیستری، انطباق ص ۱۰۰–۱۰۲ و تست‌های L8، مرز نبود How about + V-ing، اولویت دستوری بر املایی، بازآموزی، چرخهٔ ۶مرحله‌ای، نشست کامل و سقف خطوط؛ ≤ 185 خط)
        └── grade-7-studio-guard.test.ts / grade-7-part2-studio-guard.test.ts (قدم ۳ — ثبت گارد استور پایانی پایه هفتم، ایزولاسیون grade-8/collocations و کنترل سقف خطوط کل فایل‌های g7-8-1؛ ≤ 175 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | تحلیلگر خالص پیشنهاد دادن (`making-suggestions.ts`)، بررسی‌کنندهٔ بازیابی ۲بخشی و ثبت در زیربرل‌های `part2` | Domain / Pure Logic | `making-suggestions.ts`, `retrieval-making-suggestions.ts`, ویرایش کمینهٔ `*-part2.ts` + تست واحد | زیربرل‌های `part2` | تکمیل‌شده ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `grade-7:g7-8-1` (پوشش تست‌های منبع L8 + مرز `How about some + اسم?` + `Let's + V1` + `I'd like` + ۳ کد خطا) و ثبت در `grade-7-topics-part2.ts` | Content / Data | `g7-8-1-special-case.ts`, `rules`, `items`, `extra-items`, `g7-8-1.ts`, ویرایش `grade-7-topics-part2.ts` + تست واحد | قدم ۱ | تکمیل‌شده ✅ |
| **قدم ۳** | گارد استور پایانی پایه هفتم، ایزولاسیون `grade-8` / `collocations` و کنترل سقف خطوط فایل‌های `g7-8-1` بدون تغییر UI | Integration / Guard | به‌روزرسانی گارد استور پایه هفتم (استقلال `g7-8-1`، ایزولاسیون `grade-8:g8-0-1` / `collocations:colloc-g-1` و کنترل خطوط) + راستی‌آزمایی تمام تست‌ها | قدم ۱ و ۲ | تکمیل‌شده ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره، موبایل `390×844` و ایزولاسیون `grade-8`) و تیک سند جامع | QA / Verification | ممیزی زندهٔ کرومیوم روی `/?book=grade-7&view=grammar` (`g7-8-1`)، `6/6` تیک بازیابی، `0px` سرریز، `eslint` `0` خطا و تیک ردیف `g7-8-1` در سند جامع | قدم ۳ | تکمیل‌شده ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** تحلیلگر `Making Suggestions`، بازیابی ۲بخشی `g7-8-1` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `grade-7:g7-8-1` و ثبت در `grade-7-topics-part2` (`Content & Registry`)
- [x] **قدم ۳:** گارد استور پایانی پایه هفتم، ایزولاسیون `grade-8`/`collocations` و سقف خطوط (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: تحلیلگر `Making Suggestions`، بازیابی ۲بخشی `g7-8-1` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)

**هدف:** ساخت ماژول تحلیلگر خالص صفحات ۱۰۰ تا ۱۰۲ (`making-suggestions.ts`) با ثابت‌های دقیق هر ۱۰ مثال منبع و فهرست غذا/نوشیدنی‌های درس ۸، تشخیص هر ۳ کد خطای اختصاصی (`to-after-lets`، `id-like-expansion-error` و `how-about-vs-lets-structure`) بدون مثبت کاذب، پیاده‌سازی بررسی‌کنندهٔ آفلاین تمرین بازیابی ۲بخشی برای موقعیت `I feel thirsty.` (یک پیشنهاد نوشیدنی + یک پاسخ ترجیح مودبانه با `I'd like some ...`) (`retrieval-making-suggestions.ts`) و اتصال کمینه در زیربرل‌های `part2` بدون هیچ دست‌کاری در سه بشکهٔ قفل‌شده و بدون وابستگی به React/DOM.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts` *(سقف ≤ ۵۰ خط — `۱۶` خط)*
  - افزودن ۲ حالت هدف بازیابی `g7-8-1` به `Grade7Part2RetrievalTargetTense`:
    `"g7-8-1-drink-suggestion" | "g7-8-1-id-like-preference-reply"`.
- [x] **ایجاد:** `src/lib/grammar-practice/making-suggestions.ts` *(سقف ≤ ۱۵۵ خط — `۱۲۹` خط)*
  - ثابت‌های خالص منبع (منطبق عینی با `src/data/grade-7/grammar.ts` خطوط ۸۲۲–۸۴۳):
    - `TEXTBOOK_G7_8_1_SUGGESTION_EXAMPLES`: هر ۵ مثال صفحه ۱۰۲ (`I'm hungry. / I'm thirsty.`, `I feel hungry/thirsty.`, `How about some cake and milk?`, `Let's have something to drink.`, `Let's take something to eat/drink.`).
    - `TEXTBOOK_G7_8_1_PREFERENCE_EXAMPLES`: ۲ مثال صفحه ۱۰۰ (`Sounds good, but I'd like some tea with my cake.`, `That's my favorite!`).
    - `TEXTBOOK_G7_8_1_FAVORITE_EXAMPLES`: ۳ مثال صفحه ۱۰۱ (`What's your favorite food? — Rice and kebab.`, `What's your favorite drink? — Orange juice.`, `What do you like to eat/drink? — Some cake and milk.`).
    - فهرست واژگان نوشیدنی/خوراکی درس ۸ (`tea, milk, water, juice, orange juice, coffee, cake, bread, cheese, rice, kebab, pizza, chicken, ice cream, dates, banana, something to drink, something to eat`).
  - توابع تشخیص خالص برای هر ۳ کد خطا (بدون مثبت کاذب روی جمله‌های سالم):
    - `detectToOrIngAfterLetsError(text)` (`g7-8-1-to-after-lets`: تشخیص `let's + to + verb` یا `let's + verb-ing` یا `let's + has/had/eats/drinks/takes` مانند `Let's to drink tea.`, `Let's drinking tea.`, `Let's having some cake.`).
    - `detectIdLikeExpansionError(text)` (`g7-8-1-id-like-expansion-error`: تشخیص `I had like`, `I did like`, `I'd likes/liked/liking` یا حذف `like` پس از `I'd` مانند `I'd some tea.`).
    - `detectHowAboutVsLetsStructureError(text)` (`g7-8-1-how-about-vs-lets-structure`: تشخیص فعل ساده پس از `How about` مانند `How about eat some cake?`, `How about have/drink/take ...?` یا آوردن `some + اسم` بدون فعل پس از `Let's` مانند `Let's some milk.`).
  - تحلیلگرهای بازیابی ۲بخشی (دقیقاً مطابق خط ۱۳۸۶ سند بالادستی برای موقعیت `I feel thirsty.`):
    - `analyzeDrinkSuggestionSentence(text)`: بررسی (۱) آغاز معتبر با یکی از دو الگوی منبع (`How about ...` یا `Let's ...`)، (۲) صحت ساختاری الگو (`How about some + نوشیدنی?` یا `Let's + فعل ساده` بدون `Let's to/V-ing` و بدون `How about + فعل ساده`) و (۳) اشارهٔ واضح به نوشیدنی یا `something to drink` (`tea, milk, water, orange juice, juice, something to drink`).
    - `analyzeIdLikePreferenceReply(text)`: بررسی (۱) حضور دقیق `I'd like` یا `I would like` (بدون `I had like / I did like` و بدون حذف `like`)، (۲) به‌کارگیری `some` پیش از نام نوشیدنی/خوراکی (مانند `Sounds good, but I'd like some tea.` یا `I'd like some orange juice, please.`) و (۳) حضور یک خوراکی/نوشیدنی معتبر درس ۸.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-making-suggestions.ts` *(سقف ≤ ۱۵۵ خط — `۱۰۹` خط)*
  - تابع خالص `checkMakingSuggestionsRetrievalSentence(sentence, lower, field, disclaimerFa)`:
    1. **`g7-8-1-drink-suggestion` (پیشنهاد نوشیدنی برای موقعیت `I feel thirsty.` — مانند `How about some orange juice?` یا `Let's have something to drink.`):**
       - چک ۱: استفاده از آغازگر پیشنهادی درست (`How about` یا `Let's`).
       - چک ۲: رعایت ساختار صحیح الگو (نبود `to/ing` پس از `Let's` و نبود فعل ساده پس از `How about`).
       - چک ۳: تناسب معنایی پیشنهاد با موقعیت تشنگی (ذکر نوشیدنی یا `something to drink`).
    2. **`g7-8-1-id-like-preference-reply` (پاسخ مودبانه و بیان ترجیح با `I'd like some ...` — مانند `Sounds good, but I'd like some tea.` یا `I'd like some milk, please.`):**
       - چک ۱: کاربرد دقیق `I'd like` یا `I would like` (بدون خطای `I had like` یا حذف `like`).
       - چک ۲: استفاده از `some` پیش از اسم غذا یا نوشیدنی.
       - چک ۳: ذکر یک نوشیدنی یا خوراکی مشخص در پاسخ.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-7-part2.ts` *(سقف ≤ ۴۵ خط — `۳۱` خط)*
  - ایمپورت `checkMakingSuggestionsRetrievalSentence` و افزودن `["g7-8-1-", checkMakingSuggestionsRetrievalSentence]`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/making-suggestions-retrieval.test.ts` *(سقف ≤ ۱۷۰ خط — `۱۰۵` خط)*
  - آزمون تطابق عینی مثال‌های صفحات ۱۰۰–۱۰۲ با `src/data/grade-7/grammar.ts` (خطوط ۸۲۲–۸۴۳)، هر ۳ تشخیص‌گر خطا بدون مثبت کاذب، پذیرش هم‌ارز `I'd like` و `I would like`، هر ۲ محور بازیابی از طریق دیسپچر `grade-7` (`How about some orange juice?`، `Let's have something to drink.` + `I'd like some tea, please.`، `I would like some milk.` در برابر `Let's to drink tea.`, `How about drink tea?`, `I had like some tea.`, `I'd some tea.` و ورودی خالی)، نبود بک‌تیک خام و کنترل سقف خطوط و نبود React/DOM.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین + تست جدید `making-suggestions-retrieval.test.ts` (`۴` تست) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی از سقف خود و `۱۹۰` خط عبور نکند، سه بشکهٔ قفل‌شدهٔ پایه هفتم دست‌نخورده بمانند و `eslint` با `۰` خطا عبور کند.

> **نتیجهٔ ممیزی قدم ۱:** `making-suggestions.ts` (`۱۲۹` خط)، `retrieval-making-suggestions.ts` (`۱۰۹` خط)، `making-suggestions-retrieval.test.ts` (`۱۰۵` خط)، `retrieval-target-types-grade-7-part2.ts` (`۱۶` خط) و `retrieval-grade-7-part2.ts` (`۳۱` خط) بدون هیچ وابستگی به React/DOM یا تماس با بشکه‌های قفل‌شده ساخته/ثبت شدند و `۴ / ۴` تست واحد با `eslint` (`۰` خطا/هشدار) سبز شدند.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `grade-7:g7-8-1` و ثبت در `grade-7-topics-part2` (`Content & Registry`)

**هدف:** تدوین کامل بستهٔ تمرینی مبحث `grade-7:g7-8-1` مطابق تمام بندهای سند بالادستی (خطوط ۱۳۲۳–۱۳۸۹)، صفحات ۱۰۰ تا ۱۰۲ جزوه و تست‌های منبع درس ۸ (`questions-lesson-8.ts` خطوط ۱۸ تا ۲۲ و ۲۹ تا ۳۲) — شامل تشخیصی ۲سؤالی، ۱۰ مثال منبع + مثال‌های تکمیلی با رعایت مرز نبود `How about + V-ing` در پایه هفتم، هر ۳ کد خطای اختصاصی با نردبان ۳پله‌ای و اولویت خطای دستوری بر املایی، چرخهٔ ۶مرحله‌ای مورد ویژهٔ تفاوت ساختاری `How about some + اسم?` در برابر `Let's + فعل ساده.` و مخفف `I'd like`، کارت بازآموزی دوقلوی `How about / Let's` (با خلوص کامل LTR)، ۸ تمرین مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) شامل مکالمهٔ سه‌نوبتی و کادر استدلال/اطمینان (`reasoningQuestionFa` + `reasoningChoicesFa` روی `q3` و `q8`)، تمرین‌های تقویتی/انتقالی و بازیابی ۲بخشی — و ثبت در `grade-7-topics-part2.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-8-1-special-case.ts` *(سقف ≤ ۱۳۵ خط — `۹۴` خط)*
  - صادرات `G7_8_1_SPECIAL_CASE` (`id: "g7-8-1-sc-how-about-vs-lets-and-id-like"`) — چرخهٔ ۶مرحله‌ای مورد ویژه دقیقاً مطابق خطوط ۱۳۷۱–۱۳۷۷ سند بالادستی (**منبع‌دار — خطوط ۸۱۶ و ۸۲۴–۸۲۶ جزوه: تفاوت ساختاری `How about some + اسم?` با `Let's + فعل ساده.` + مخفف `I'd like`**):
    - گام ۱ (قاعدهٔ عمومی): هر دو ساختار `How about` و `Let's` برای پیشنهاد دادن غذا، نوشیدنی یا کار به کار می‌روند.
    - گام ۲ (شرط ویژه): در سطح درس ۸، `How about` با `some + اسم` و علامت سؤال (`?`) می‌آید، اما `Let's` همیشه با فعل ساده (`have / take`) و نقطه (`.`) می‌آید؛ همچنین `I'd` پیش از `like` همواره مخفف `I would` است (نه `I had`).
    - گام ۳ (مثال‌های مقایسه‌ای — خالص LTR):
      - `How about some cake and milk?` ↔ `Let's have something to drink.`
      - `I'd like some tea.` ↔ `I would like some tea.`
    - گام ۴ (تشخیص — `mcq` دقیقاً مطابق خط ۱۳۷۵ سند بالادستی برای `___ some milk?` و `___ take something to eat.`): کدام جفت برای تکمیل هر دو جای‌خالی درست است؟ ← `How about / Let's` (`Let's / How about` ← `g7-8-1-how-about-vs-lets-structure`؛ `How about / Let's to` ← `g7-8-1-to-after-lets`؛ `I'd / Let's` ← `g7-8-1-id-like-expansion-error`).
    - گام ۵ (راهنمای متمرکز): در اولی `some + اسم` و علامت سؤال `?` داریم ← `How about`؛ در دومی فعل سادهٔ `take` داریم ← `Let's` (بدون `to`).
    - گام ۶ (۲ تمرین تثبیت در بافت تازه — دقیقاً مطابق خط ۱۳۷۷ سند بالادستی: مکالمهٔ ۲خطی با `I'm thirsty.` و پاسخ `Sounds good, but I'd like some ...`):
      - `g7-8-1-sc1-c1` (`fill-blank`): `A: I'm thirsty. B: ___ have something to drink. (پیشنهاد با فعل ساده)` ← `["Let's", "Lets", "Let us"]` (`How about`, `How about some` ← `g7-8-1-how-about-vs-lets-structure`؛ `Let's to`, `Let's having` ← `g7-8-1-to-after-lets`).
      - `g7-8-1-sc1-c2` (`fill-blank`): `A: Sounds good, but ___ some orange juice. (مایل هستم — I'd like / I would like)` ← `["I'd like", "I would like", "Id like"]` (`I had like`, `I did like`, `I'd`, `I'd likes` ← `g7-8-1-id-like-expansion-error`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-8-1-rules.ts` *(سقف ≤ ۱۴۵ خط — `۱۰۶` خط)*
  - هر ۳ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای (بدون بک‌تیک خام در متن‌های فارسی):
    1. `g7-8-1-to-after-lets`
    2. `g7-8-1-id-like-expansion-error`
    3. `g7-8-1-how-about-vs-lets-structure`
  - تعریف `G7_8_1_REMEDIATION` (`triggerAfterConsecutive: 2` — دقیقاً مطابق خط ۱۳۸۵ سند بالادستی: کارت دوقلوی `How about + some + اسم?` در کنار `Let's + فعل ساده.` و `I'd like = I would like`):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری خالص LTR):**
      1. `۱. پیشنهاد پرسشی با اسم خوراکی/نوشیدنی (علامت سؤال)`: `How about + some + Noun?` | `How about some cake and milk?`
      2. `۲. پیشنهاد خبری با فعل ساده (بدون to و بدون -ing)`: `Let's + Base Verb.` | `Let's have something to drink.`
      3. `۳. بیان میل و ترجیح مودبانه (I'd like = I would like)`: `I'd like (= I would like) + some + Noun.` | `Sounds good, but I'd like some tea.`
    - **`comparisonRows` (۳ ردیف تقابلی خالص LTR):**
      1. تفکیک کامل `How about` و `Let's`: `How about some cake? / Let's eat cake.` ↔ `NOT How about eat cake? / NOT Let's some cake.`
      2. فعل سادهٔ خالص پس از `Let's`: `Let's have something to drink.` ↔ `NOT Let's to have / NOT Let's having`
      3. شکل درست `I'd like` (= `I would like`): `I'd like some tea.` ↔ `NOT I had like / NOT I'd some tea`
    - **`reinforcementItemIds`:** `["g7-8-1-ref-1", "g7-8-1-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-8-1-items.ts` *(سقف ≤ ۱۸۰ خط — `۱۵۶` خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با پوشش تست‌های منبع درس ۸، مکالمهٔ سه‌نوبتی، اولویت خطای دستوری بر املایی و کادر استدلال/اطمینان:**
    1. `g7-8-1-q1` (`easy` · `mcq` · `textbook` — خط ۲۰ منبع درس ۸): کدام پاسخ برای جملهٔ `I am thirsty.` مناسب است؟ ← `Let's have something to drink.` (`How about some cake?` و `Rice and kebab.` ← `g7-8-1-how-about-vs-lets-structure`؛ `Let's to drink water.` ← `g7-8-1-to-after-lets`).
    2. `g7-8-1-q2` (`easy` · `mcq` · `textbook` — خط ۲۱ منبع درس ۸): کدام پاسخ به سؤال `What is your favorite food?` درست است؟ ← `Rice and kebab.` (`Tea and milk.`، `Let's have something to drink.` و `I am hungry.` ← `g7-8-1-how-about-vs-lets-structure`).
    3. `g7-8-1-q3` (`easy` · `mcq` · `textbook` — خط ۲۹ منبع درس ۸ + **کادر استدلال و اطمینان دقیق خط ۱۳۸۴ با `reasoningQuestionFa` و `reasoningChoicesFa`:** «چرا در جملهٔ ___ have something to drink. گزینهٔ Let's درست است و نه How about؟»): `Let's ___ some cake and milk.` ← `have` (`has`، `having` و `had` ← `g7-8-1-to-after-lets`).
    4. `g7-8-1-q4` (`medium` · `mcq` · `textbook` — **تلهٔ ۳گانهٔ `g7-8-1-how-about-vs-lets-structure` برای فعال‌سازی کارت بازآموزی**): `___ have something to drink.` ← `Let's` (`How about`، `How about some` و `What about` ← `g7-8-1-how-about-vs-lets-structure`).
    5. `g7-8-1-q5` (`medium` · `fill-blank` · `textbook` — خط ۳۰ منبع درس ۸ + **اولویت خطای دستوری بر املایی روی `Let's` و `How much`**): `___ some cake and milk? (پیشنهاد پرسشی — ۲ کلمه)` ← `["How about"]` (`Let's`, `Let's have`, `How much`, `How many` ← `g7-8-1-how-about-vs-lets-structure`).
    6. `g7-8-1-q6` (`medium` · `fill-blank` · `textbook` — خط ۳۱ منبع درس ۸ + پذیرش هم‌ارز `I'd like` / `I would like` + **اولویت خطای دستوری بر املایی روی `I had like`, `I did like`, `I'd`, `I'd likes`**): `Sounds good, but ___ some tea with my cake. (مایل هستم — I'd like / I would like)` ← `["I'd like", "I would like", "Id like"]` (`I had like`, `I did like`, `I'd`, `I'd likes`, `I'd liked`, `I'd liking` ← `g7-8-1-id-like-expansion-error`).
    7. `g7-8-1-q7` (`hard` · `word-order` · `textbook` — جملهٔ کلیدی منبع صفحه ۱۰۲ در قالب مرتب‌سازی): `wordBank: ["milk", "and", "cake", "some", "about", "How", "?"]` ← `["How about some cake and milk?", "How about some cake and milk"]`.
    8. `g7-8-1-q8` (`hard` · `mcq` · `textbook` — **دشوار دقیق خط ۱۳۸۱: ترتیب و ساختار درست مکالمهٔ سه‌نوبتیِ پیشنهاد و ترجیح + کادر استدلال و اطمینان**): کدام مکالمهٔ سه‌نوبتی از نظر ترتیب و ساختار گرامری کاملاً درست است؟ ← `I'm hungry. -> How about some cake and milk? -> Sounds good, but I'd like some tea with my cake.` (`I'm hungry. -> How about eat some cake? -> Sounds good, I'd like tea.` ← `g7-8-1-how-about-vs-lets-structure`؛ `I'm hungry. -> Let's to eat some cake. -> Sounds good!` ← `g7-8-1-to-after-lets`؛ `I'm hungry. -> How about some cake? -> Sounds good, but I had like some tea.` ← `g7-8-1-id-like-expansion-error`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-8-1-extra-items.ts` *(سقف ≤ ۱۱۵ خط — `۹۴` خط)*
  - **۲ تمرین تقویتی کوتاه (Reinforcement) پس از بازآموزی کارت دوقلوی `How about / Let's`:**
    - `g7-8-1-ref-1` (`mcq` · `textbook` — خط ۱۸ منبع درس ۸): کدام پاسخ برای `I feel hungry.` مناسب است؟ ← `How about some cake?` (`Let's have something to drink.` و `How about eat some cake?` ← `g7-8-1-how-about-vs-lets-structure`؛ `Let's to eat some cake.` ← `g7-8-1-to-after-lets`).
    - `g7-8-1-ref-2` (`fill-blank` · `textbook` — اولویت خطای دستوری روی `to take`, `taking`, `takes`): `Let's ___ something to eat. (برداریم — take)` ← `["take"]` (`to take`, `taking`, `takes`, `took` ← `g7-8-1-to-after-lets`).
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳:**
    - `g7-8-1-tr-1` (`mcq` · `textbook` — خط ۳۲ منبع درس ۸): `I'd like ___ tea, please.` ← `some` (`a`، `an` و `many` ← `g7-8-1-id-like-expansion-error`).
    - `g7-8-1-tr-2` (`mcq` · `textbook` — خطوط ۱۹ و ۲۲ منبع درس ۸): کدام پاسخ برای پیشنهاد `How about some orange juice?` کاملاً طبیعی و درست است؟ ← `Sounds good! That's my favorite!` (`I had like orange juice.` ← `g7-8-1-id-like-expansion-error`؛ `Let's to drink orange juice.` ← `g7-8-1-to-after-lets`؛ `How about drink orange juice?` ← `g7-8-1-how-about-vs-lets-structure`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-8-1.ts` *(سقف ≤ ۱۳۵ خط — `۱۲۳` خط)*
  - متادیتا (`bookId: "grade-7"`, `lessonId: "g7-8-1"`, `lessonNumber: 8`)، پیش‌نیازهای `g7-1-2` (`I'm`, `That's`, `What's`) و `g7-5-2` (`What do you like...?`).
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق خطوط ۱۳۳۲–۱۳۳۳ سند بالادستی):
    1. «شکل کامل I'd like چیست؟ (I had like یا I would like؟)» ← `I would like (به معنای مایل هستم)`.
    2. «بعد از Let's فعل به چه شکلی می‌آید؟ (Let's have یا Let's to have؟)» ← `Let's have (فعل ساده بدون to و بدون -ing)`.
  - **مثال‌های منبع (`origin: "textbook"` — پوشش کامل ۳ گروه صفحات ۱۰۰ تا ۱۰۲) + مثال‌های تکمیلی (`origin: "supplementary"`):**
    - `I'm hungry. / I'm thirsty. / I feel hungry/thirsty.` | `How about some cake and milk?` | `Let's have something to drink. / Let's take something to eat/drink.` | `Sounds good, but I'd like some tea with my cake. / That's my favorite!` | `What's your favorite food/drink?` — `textbook`
    - `How about some orange juice?` | `Let's eat some pizza.` | `I'd like some milk, please.` — `supplementary`
  - **مسیر ابهام (`ambiguousFallbackFa`):** راهنمایی خط ۱۳۸۳ (انتخاب دقیق یکی از ۳ الگوی `How about some + اسم?`، `Let's + فعل ساده.` و `I'd like some + اسم.` متناسب با ادامهٔ جمله).
  - **پیکربندی تمرین بازیابی ۲بخشی (`retrievalPrompt` — دقیقاً مطابق خط ۱۳۸۶ سند بالادستی برای موقعیت `I feel thirsty.`):**
    1. `g7-8-1-ret-suggestion` (`g7-8-1-drink-suggestion`): نوشتن یک پیشنهاد نوشیدنی برای موقعیت `I feel thirsty.` با `How about some ...?` یا `Let's + فعل ساده` (مانند `How about some orange juice?` یا `Let's have something to drink.`).
    2. `g7-8-1-ret-preference` (`g7-8-1-id-like-preference-reply`): نوشتن یک پاسخ مودبانه با `I'd like some ...` یا `I would like some ...` (مانند `Sounds good, but I'd like some tea.` یا `I'd like some milk, please.`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true }` (دقیقاً مطابق خط ۱۳۸۷ سند بالادستی: حداقل ۵ پاسخ درست از ۲ قالب با تمایز دقیق `How about`، `Let's` و `I'd like`).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-7-topics-part2.ts` *(سقف ≤ ۴۰ خط — `۲۴` خط)*
  - افزودن ایمپورت `G7_8_1_TOPIC` و ثبت در `GRADE_7_PART2_TOPICS`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g7-8-1.test.ts` *(سقف ≤ ۱۸۵ خط — `۱۷۴` خط)*
  - آزمون رجیستری و ایزولاسیون `grade-8` / `collocations`، انطباق ص ۱۰۰–۱۰۲ و تست‌های منبع L8، مرز نبود `How about + Verb-ing?` در پایه هفتم، پذیرش هم‌ارز `I'd like` / `I would like`، **اولویت خطای دستوری بر خطای املایی** (`Let's` روی `q5`، `I had like` و `I'd` روی `q6`، `to take` و `taking` روی `ref-2`، `How about` و `I had like` روی `sc1-c1/sc1-c2` → `grammar-error` نه `spelling-mistake`!)، هر ۳ کد خطا + مسیر ابهام امن (`"banana"` → `ambiguous`)، خلوص LTR و `۰` بک‌تیک خام، وجود `reasoningQuestionFa` و `reasoningChoicesFa` روی `q3` و `q8`، نشست کامل (تشخیصی، بازآموزی دوقلوی `How about / Let's`، چرخهٔ ۶مرحله‌ای با گام ۵، بازیابی ۲بخشی با `۶ / ۶` چک) و کنترل سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] تمام تست‌های واحد پیشین + تست جامع `g7-8-1.test.ts` (`۴` تست) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از سقف خود و `۱۹۰` خط خام نداشته باشد، `topics/grade-7-topics.ts` دست‌نخورده بماند و `src/data/grade-7/*`، `src/components/book/grammar/*` و فایل‌های هستهٔ موتور کاملاً دست‌نخورده بمانند.

> **نتیجهٔ ممیزی قدم ۲:** بستهٔ محتوای `g7-8-1` (`g7-8-1-special-case.ts` با `۹۴` خط، `g7-8-1-rules.ts` با `۱۰۶` خط، `g7-8-1-items.ts` با `۱۵۶` خط، `g7-8-1-extra-items.ts` با `۹۴` خط، `g7-8-1.ts` با `۱۲۳` خط و `g7-8-1.test.ts` با `۱۷۴` خط) در `grade-7-topics-part2.ts` (`۲۴` خط) ثبت شد؛ ۴۹ مبحث در رجیستری فعال و تست‌های واحد ۱۰۰٪ سبز شدند و خلوص LTR و نبود بک‌تیک خام تأیید گردید.

---

### قدم ۳: گارد استور پایانی پایه هفتم، ایزولاسیون `grade-8`/`collocations` و سقف خطوط (`Integration Guard`)

**هدف:** بدون هیچ تغییری در کامپوننت‌های UI و بدون دست‌کاری `grammar-studio-upgrade.test.ts`، ثبت گارد استور برای آخرین مبحث پایه هفتم (`grade-7:g7-8-1`) (در `grade-7-part2-studio-guard.test.ts` با سقف `≤ ۱۶۵` خط یا `grade-7-studio-guard.test.ts` در صورت جا داشتن زیر `۱۷۵` خط) جهت تضمین استقلال ذخیره‌سازی `practiceProgressByBook["grade-7"]["g7-8-1"]` از مباحث پیشین و `completedByBook`، تضمین ایزولاسیون کامل **`grade-8:g8-0-1`** و **`collocations:colloc-g-1`**، و کنترل خودکار سقف خطوط و خلوص TypeScript برای تمام فایل‌های `g7-8-1`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش / ایجاد گارد استور بخش دوم:** `src/lib/grammar-practice/__tests__/grade-7-studio-guard.test.ts` *(حفظ سقف ≤ ۱۷۵ خط)* و در صورت عبور از سقف، تفکیک به `src/lib/grammar-practice/__tests__/grade-7-part2-studio-guard.test.ts` *(سقف ≤ ۱۶۵ خط — `۱۵۳` خط)*
  - تأیید ثبت `g7-8-1` و ایزولاسیون `grade-8:g8-0-1` و `collocations:colloc-g-1` (و هر مبحث پیاده‌سازی‌نشدهٔ احتمالی پیشین در `grade-7`).
  - آزمون استقلال رکورد `practiceProgressByBook["grade-7"]["g7-8-1"]` از سایر مباحث و `completedByBook["grade-7"]`.
  - کنترل خودکار سقف خطوط خام (`≤ cap && ≤ ۱۹۰`) و نبود ایمپورت `react` / `document` / `window` برای تمام فایل‌های `g7-8-1` و زیربرل‌های `part2`.

**معیار پذیرش قدم ۳:**
- [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts`) با `۰` شکست.
- [x] اجرای `eslint` روی تمام فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار، بدون تغییر در UI و منابع کتاب.

> **نتیجهٔ ممیزی قدم ۳:** `grade-7-part2-studio-guard.test.ts` (`۱۵۳` خط، زیر سقف `۱۶۵`) و آزمون‌های پیشین پایه هفتم به‌روزرسانی شدند؛ مجموع `۴۶۸ / ۴۶۸` تست واحد (`۰` شکست، `۰` لغو) و `eslint` روی کل فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار گذرانده شد.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری بیست‌ویکمین و آخرین مبحث پایه هفتم (`grade-7:g7-8-1`) در مرورگر واقعی کرومیوم (دسکتاپ `1440×900` تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق کارت بازآموزی دوقلوی `How about some + اسم?` در برابر `Let's + فعل ساده.`، کادر استدلال/اطمینان روی `q3` و `q8`، اولویت خطای دستوری بر املایی در جای‌خالی (`Let's` روی `q5`، `I had like` روی `q6`، `to take` روی `ref-2` و `How about`/`I had like` روی `sc1-c1/sc1-c2`)، چیدمان `How about some cake and milk?` روی `q7`، چرخهٔ ۶مرحله‌ای تمایز `How about / Let's` و `I'd like` (شامل گام ۵)، بازیابی ۲بخشی موقعیت `I feel thirsty.` (`۶ / ۶` چک سبز)، ماندگاری پیشرفت پس از Reload (`تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `grade-8`، سپس تیک‌زدن سند جامع و ثبت گزارش‌های ممیزی.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام تست‌های واحد در `src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts`.
  - [x] تأیید سقف `≤ cap && ≤ ۱۹۰` خط خام برای تمام فایل‌های جدید/ویرایش‌شده و دست‌نخوردگی کامل `src/data/grade-7/*` و `src/components/book/grammar/*`.
  - [x] اجرای `eslint` روی تمام فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (دسکتاپ `1440×900` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-7&view=grammar` ← تأیید نمایش شمارنده‌های آغازین و ایزوله‌بودن کامل کتاب ثبت‌نشدهٔ `grade-8` (`/?book=grade-8&view=grammar` ← `0` پنل تمرین ساختاریافته).
  - [x] انتخاب `g7-8-1` (`پیشنهاد دادن`) و عبور کامل از جریان `[data-grammar-practice-panel="g7-8-1"]`:
    - بررسی تشخیصی ۲سؤالی آغازین (`I would like` و `Let's have`) ← ورود به تمرین‌ها.
    - حل `q1` (`Let's have something to drink.`)، `q2` (`Rice and kebab.`) و `q3` (`have` + تأیید نمایش کادر «بررسی اختیاری استدلال و اطمینان») ← ایجاد ۲ خطای پیاپی `g7-8-1-how-about-vs-lets-structure` روی `q4` برای فعال‌سازی **کارت بازآموزی دوقلوی `How about / Let's`** ← تکمیل `ref-1` (`How about some cake?`) و `ref-2` (آزمون خطای عمدی `to take` به‌عنوان خطای دستوری، سپس `take`) ← حل `q5` (آزمون `Let's`، سپس `How about`)، `q6` (آزمون `I had like`، سپس `I would like`)، `q7` (چیدمان `How about some cake and milk?`) و `q8` (مکالمهٔ سه‌نوبتی کامل + کادر استدلال/اطمینان).
    - عبور از چرخهٔ ۶مرحله‌ای مورد ویژه (خطای عمدی `Let's / How about` در گام ۴ ← گام ۵ راهنمای متمرکز ← اصلاح `How about / Let's` ← تکمیل `sc1-c1` با `Let's` و `sc1-c2` با آزمون `I had like` و سپس `I'd like`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` و بررسی آفلاین بازیابی ۲بخشی (`۶ / ۶` چک سبز برای `How about some orange juice?` و `I'd like some tea, please.`).
    - بارگذاری مجدد صفحه و تأیید ماندگاری `تمرین: ۱/۲۱` و برچسب `تسلط در تمرین` روی `g7-8-1` (مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `grade-8`.
  - [x] بازبینی بصری اسکرین‌شات‌های دسکتاپ روشن/تیره و موبایل `390×844`: خوانایی کامل فارسی RTL و انگلیسی خالص LTR (بدون بک‌تیک خام)، `0px` سرریز افقی و `0` خطای کنسول/صفحه (و پاک‌سازی کامل `.qa-tmp`).
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `g7-8-1` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) (خط ۸۹) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی و راستی‌آزمایی نهایی قدم ۴:** ممیزی زندهٔ کرومیوم در دسکتاپ `1440×900` (روشن و تیره) و موبایل `390×844` با عبور کامل از تشخیصی، کادرهای استدلال `q3`/`q8`، کارت بازآموزی دوقلوی `How about / Let's`، اولویت خطای دستوری در جای‌خالی‌ها، چرخهٔ ۶مرحله‌ای با گام ۵، `۶ / ۶` چک سبز بازیابی، ماندگاری `تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`، ایزولاسیون کامل `grade-8` (`۰` پنل)، `0px` سرریز افقی و `۰` خطای کنسول/صفحه تأیید شد، `.qa-tmp` پاک‌سازی گردید و ردیف `g7-8-1` در `grammar-teaching-system-master-plan.md` تیک خورد.
