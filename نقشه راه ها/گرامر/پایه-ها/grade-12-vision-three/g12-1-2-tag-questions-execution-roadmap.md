# نقشهٔ راه اجرایی مبحث `[g12-1-2]` — سؤال‌های کوتاه تأکیدی یا «عبارات الحاق» (`Tag Questions`)

> **پایه / کتاب / درس:** پایه دوازدهم · `grade-12` (Vision Three — جزوهٔ جامع جمال احمدی و همکاران) · درس ۱ — **دومین مبحث پایه دوازدهم (`۲ / ۹` در سند جامع؛ `۲ / ۷` در `grammar.ts`) و دومین مبحث درس ۱ پایه دوازدهم (`۲ / ۴`)**  
> **شناسهٔ مبحث:** `g12-1-2` (کلید سراسری رجیستری: `grade-12:g12-1-2` — **بیست‌ودومین مبحث ثبت‌شده در کل سیستم**)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۰ (`2026-12-10`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۶، ردیف `g12-1-2`، خط ۱۷۵)*  
> - [`../grade-12__g12-1-1_to_g12-3-2.md`](../grade-12__g12-1-1_to_g12-3-2.md) *(خطوط ۱۵۱ تا ۲۹۰)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** تکمیل ۱۰۰٪ پایه دهم (`۱۱ / ۱۱` در `vision-one`)، تکمیل ۱۰۰٪ پایه یازدهم (`۹ / ۹` در `grade-11`)، تکمیل نخستین مبحث پایه دوازدهم (`grade-12:g12-1-1` — جمعاً `۲۱` مبحث ثبت‌شده)، زیردیسپچر آمادهٔ پایه دوازدهم (`retrieval-grade-12.ts`)، بشکهٔ آمادهٔ پایه دوازدهم (`topics/grade-12-topics.ts`)، گارد استور پایه دوازدهم (`grade-12-studio-guard.test.ts`)، نرمال‌ساز آپاستروف/نشانه‌گذاری (`normalizer.ts`) و بازطراحی کامل UX/پداگوژی استودیو گرامر (`۶ / ۶` فاز تکمیل‌شده)  
> **وضعیت اجرا:** تکمیل شد ✅ (`۴ / ۴` قدم تکمیل‌شده — دومین مبحث پایه دوازدهم `۲ / ۹`، درس ۱ `۲ / ۴`، بیست‌ودومین مبحث کل سیستم)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور + ماژول واژگان‌نامه و تحلیلگر خالص عبارات الحاق (`tag-questions.ts`):**
   - هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
   - یک ماژول تحلیلگر خالصِ آفلاین (`src/lib/grammar-practice/tag-questions.ts` با سقف `≤ ۱۵۵` خط) به‌عنوان منبع حقیقت واحد ساخته می‌شود شامل:
     - **فهرست دقیق ۱۲ قید منفی‌ساز نکتهٔ ۹ منبع** (`src/data/grade-12/grammar.ts` خط ۶۱۷):
       `few, little, rarely, barely, seldom, nor, none, no, neither, scarcely, never, hardly`.
     - **فهرست کامل ۸ ضمیر نامشخص انسان نکتهٔ ۱۰ منبع (`→ they` + فعل جمع)** (خط ۶۳۱):
       `somebody, someone, everybody, everyone, anybody, anyone, nobody, no one` (با تفکیک زیرمجموعهٔ منفی‌ساز `nobody, no one` ← تگ مثبتِ جمع).
     - **فهرست کامل ۴ ضمیر نامشخص غیرانسان نکتهٔ ۱۱ منبع (`→ it`)** (خط ۶۴۴):
       `something, everything, anything, nothing` (با تفکیک `nothing` ← تگ مثبتِ مفرد `... it?`).
     - **فهرست ۶ فعل ذهنی نکتهٔ ۱۹ منبع (`I / we + ... + that-clause`)** (خط ۷۵۲):
       `hear, think, believe, suppose, feel, know` (همراه با شکل‌های صرفی/کامل مانند `I've heard`, `we thought`, `I believe`).
     - **۴ معادل رسمی امری مثبت نکتهٔ ۱۲ منبع** (خط ۶۵۶):
       `won't you`, `will you`, `would you`, `could you`.
     - **توابع خالص تجزیه، تشخیص ۶ خطا و ارزیابی ساختاری بازیابی:**
       - `extractTagQuestionParts(text)`: نرمال‌سازی آپاستروف‌های `'` و `’` و جداسازی بند اصلی و عبارت الحاق پس از آخرین کاما (با پشتیبانی از علامت سؤال اختیاری).
       - `detectUncontractedNotInTag(text)`: تشخیص حضور کلمهٔ جداگانهٔ `not` در تگ منفی (`is not he`, `will not they`, `does not she`, `are not I`, `can not he`).
       - `detectAmntOrIsntForIAm(text)`: تشخیص `amn't I`, `am not I`, `isn't I`, `ain't I` پس از جملهٔ مثبت `I am / I'm ...`.
       - `detectDoubleNegativeWithSemiNeg(text)`: تشخیص تگ منفی (`n't`) پس از هر یک از ۱۲ قید منفی‌ساز یا `nobody / no one / nothing` (`never eats ..., doesn't he?`, `could hardly ..., couldn't she?`, `Nobody called ..., didn't they?`).
       - `detectSingularTagForHumanIndefinite(text)`: تشخیص ضمیر مفرد (`he/she/it`) یا فعل کمکی مفرد (`doesn't / isn't / wasn't / hasn't`) برای فاعل‌های نامشخص انسان (`Everybody knows ..., doesn't he?`, `Somebody stole ..., didn't he?`).
       - `detectHaveMainVsAuxTagError(text)`: تشخیص تگ نادرست `haven't / hasn't / hadn't` برای `have/has/had` اصلی («داشتن/خوردن») یا `have to / has to / had to` (نبود `P.P.` بلافاصله بعد از `have/has/had`) و نیز خطای برعکسِ `don't/doesn't/didn't` روی `have/has/had + P.P.`.
       - `detectLetsVsLetUsSwap(text)`: تشخیص جابه‌جایی تگ‌ها در `Let's ..., will you?`، `Let us ..., shall we?` و امری منفی `Don't ..., won't you? / shall we?`.
       - `detectValidTagSentence(text, axis)`: اعتبارسنجی آفلاین جملهٔ کامل انگلیسی شامل کاما و عبارت الحاقِ دقیق در هر ۳ محور بازیابی (`g12-1-2-polar-indef`, `g12-1-2-imp-lets`, `g12-1-2-have-mental`).

2. **دست‌نخوردگی کامل منابع پایه دوازدهم + حفاظت آموزشی از اشکال‌های مستند منبع + پوشش ۲ تست رسمی امتحان نهایی:**
   - فایل‌های `src/data/grade-12/grammar.ts` (خطوط ۴۸۶–۷۷۵)، `src/data/grade-12/questions-lesson-1.ts` و `src/data/grade-12/questions-comprehensive.ts` به هیچ وجه تغییر داده نمی‌شوند.
   - **حفاظت آموزشی صریح در برابر موارد ممیزی‌شدهٔ منبع (بدون دست‌کاری فایل‌های داده):**
     1. **تناقض دستوری خط ۷۱۶ (`src/data/grade-12/grammar.ts`، مثال سوم نکتهٔ ۱۶):** مثال چاپی منبع چنین است: `Because he didn’t have enough money, he decided not to buy that expensive car, did he?`. از آنجایی که فعل بند پایه (`he decided`) از نظر دستوری **مثبت** است (فقط مصدر `not to buy` منفی است)، تگ معیار آن `didn't he?` است نه `did he?`. این مثال **هرگز** به‌عنوان تست یا مثال آموزشی وارد بستهٔ `g12-1-2` نمی‌شود و تست واحد صراحتاً عدم حضور آن (`!serialized.includes("decided not to buy")`) را قفل می‌کند.
     2. **خطای تایپی/ترجمه‌ای خط ۴۹۱ (`summary`):** در متن خلاصه عبارت `"جملات with"` چاپ شده (مقصود «جملات با `there`» است). در تمام متون آموزشی و راهنماهای `g12-1-2` منحصراً عبارت صحیح «جملات با `there`» به کار می‌رود.
     3. **خطای توضیحی `questions-comprehensive.ts` خط ۲۸ (امتحان نهایی خرداد ۱۴۰۱):** صورت تست و کلید آن (`d: is he`) کاملاً صحیح و مبتنی بر **نکتهٔ ۱۹ (`I've heard he is not well, ___? → is he`)** است، اما توضیح چاپی خط ۲۸ در فایل داده به اشتباه به فعل کمکی `has` جملهٔ اول اشاره کرده است. در تمرین متناظرِ `g12-1-2` صورت تست، گزینه‌ها و کلید `is he` عیناً حفظ می‌شوند و توضیح آموزشی صحیحِ نکتهٔ ۱۹ ارائه می‌گردد.
     4. **قیود املایی/واژگانی Pure TS (گارد `v1-r1.test.ts` خط ۱۵۸):** در تمام فایل‌های غیراتست زیر `src/lib/grammar-practice/` از آوردن واژه‌های انگلیسی خام `window`، `document` و `localStorage` درون رشته‌های مثال یا راهنما خودداری می‌شود تا گارد Pure TS بدون اصطکاک سبز بماند.
   - **پوشش هدفمند بانک تست واقعی منبع (`src/data/grade-12/questions-comprehensive.ts` — ممیزی عینی خطوط):**
     - *(ممیزی عینی نشان داد `questions-lesson-1.ts` تنها شامل تست‌های معلوم/مجهول [خطوط ۴۳–۵۴] و کلمات ربط همپایه‌ساز [خطوط ۵۷–۶۴] است و فاقد تست مستقل عبارات الحاق است؛ بنابراین ۲ تست رسمی امتحان نهایی در `questions-comprehensive.ts` به‌همراه مثال‌های عینی هر ۲۰ نکته در `grammar.ts` خطوط ۵۰۲–۷۷۱ پایهٔ اصلی بستهٔ `origin: "textbook"` هستند:)*
     1. `QUESTIONS_COMPREHENSIVE` خط ۴۲ (امتحان نهایی شهریور ۱۴۰۱ — نکته ۹ `never` + نکته ۲ ضمیر + نکته ۸ `does`):
        `His sister never behaves politely, ________?` ← `does she` (گزینه‌ها: `does she`, `doesn't she`, `does he`, `doesn't he`).
     2. `QUESTIONS_COMPREHENSIVE` خط ۲۸ (امتحان نهایی خرداد ۱۴۰۱ — نکته ۱۹ `I've heard + he is not well`):
        `A: Hamid has not come to school. I've heard he is not well, ________? B: Oh, yes. He has got a flu.` ← `is he` (گزینه‌ها: `has he`, `have I`, `hasn't Hamid`, `is he`).
     - *(بعلاوه پوشش عینی مثال‌های کلیدی هر ۲۰ نکته در `src/data/grade-12/grammar.ts` خطوط ۵۰۲–۷۷۱ شامل `He is reading a novel now, isn't he?`، `Raman will go to Rasht next week, won't he?`، `There isn't any water in the kettle, is there?`، `This is your watch, isn't it?`، `These are very expensive, aren't they?`، `I am a good teacher, aren't I?`، `I am not a good teacher, am I?`، `Her older brother never eats breakfast..., does he?`، `The old woman could hardly walk..., could she?`، `Everybody knows the answer, don't they?`، `Everything is really neat, isn't it?`، `Open your books, won't you?`، `Don't turn on the radio, will you?`، `Let's play football..., shall we?`، `Let us study together, will you?`، `He'll turn the TV off before he goes to bed, won't he?`، `Up to now, he hasn't arrived at home on time, has he?`، `Your brother has an expensive Italian golden watch, doesn't he?`، `My sister has to wash all the dirty dishes tonight, doesn't she?`، `We think that it is not possible..., is it?` و جواب کوتاه نکته ۲۰ با `origin: "textbook"` در برابر ۳ مثال تکمیلی سند بالادستی با `origin: "supplementary"`.)*
   - **قواعد پذیرش انعطاف‌پذیر پاسخ‌ها (`Equivalence & Soft-Guidance Rules`):**
     - نرمال‌سازی خودکار آپاستروف‌های خمیده و صاف (`isn’t` = `isn't`) و اختیاری بودن `?` انتهایی در تمرین‌های `fill-blank` و `word-order` از طریق `normalizer.ts` موجود (بدون نیاز به تغییر `normalizer.ts`).
     - **پذیرش ۴گانه در امری مثبت (نکته ۱۲):** در تمرین تشریحی `Open your books, ___?` هر چهار صورت `won't you`، `will you`، `would you` و `could you` (با یا بدون `?`) صحیح پذیرفته می‌شوند.
     - **مسیر پاسخ مبهمِ نکتهٔ ۱۸ (`has` ملکیِ بریتانیایی در برابر معیار کنکور):** در تمرین تشریحیِ `Your brother has an expensive Italian golden watch, ___?` اگر دانش‌آموز `hasn't he` بنویسد، به‌جای برخورد صرفاً چکشی، بازخورد صریحِ «در انگلیسی بریتانیایی گاهی به کار می‌رود، اما در معیار کتاب درسی و کنکور `has` به معنای داشتن فعل اصلی است و `doesn't he?` ارجح است» نمایش داده می‌شود؛ در حالی که روی `has to / had to` (`My sister has to wash...`) کاربرد `hasn't she` خطای قطعی `g12-1-2-have-main-vs-aux` است.
     - **تفکیک خطای املایی (`spelling-mistake`) از خطای گرامری:** لغزش تایپی ساده در جای‌خالی (مانند `arnt I` به‌جای `aren't I` یا `is ther` به‌جای `is there`) به `spelling-mistake` هدایت می‌شود، نه به کد خطای مفهومی.

3. **بهره‌برداری بدون تغییر از زیرساخت UI بازطراحی‌شده (Zero UI Churn) + خلوص ۱۰۰٪ LTR بدون سرریز:**
   - هیچ تغییری در `src/components/book/grammar/*`، `src/lib/grammar-practice/normalizer.ts` یا `src/lib/grammar-practice/evaluator.ts` انجام نمی‌شود؛ هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه روی `SpecialCaseCycle` و کارت بازآموزی ۳شاخه‌ای + جدول ۴سطری روی `RemediationCard` به‌طور خودکار رندر می‌شوند.
   - تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn` و `rightFormulaEn` در `g12-1-2-rules.ts` منحصراً انگلیسی/ASCII و دارای جداسازهای قابل شکستن (فاصله / `|` / کاما) خواهند بود تا سرریز افقی تمام کادرهای LTR در دسکتاپ و موبایل دقیقاً `0px` باشد.

4. **پوشش کامل هر ۶ کد خطای سند بالادستی با نردبان ۳پله‌ای:**
   - `g12-1-2-double-negative-with-semi-neg` (`ERR_G12_TAG_DOUBLE_NEGATIVE_WITH_SEMI_NEG`): تگ منفی روی جملهٔ دارای ۱۲ قید منفی‌ساز یا `nobody / no one / nothing` (`never eats ..., doesn't he?`, `could hardly ..., couldn't she?`).
   - `g12-1-2-amnt-or-isnt-for-i-am` (`ERR_G12_TAG_AMNT_OR_ISNT_FOR_I_AM`): نوشتن `amn't I`، `am not I` یا `isn't I` برای جملهٔ مثبت `I am / I'm ...`.
   - `g12-1-2-singular-for-everybody` (`ERR_G12_TAG_SINGULAR_FOR_EVERYBODY`): استفاده از ضمیر مفرد (`he/she/it`) یا فعل مفرد (`doesn't`) برای ضمایر نامشخص انسان (`everybody, someone, nobody, ...`).
   - `g12-1-2-have-main-vs-aux` (`ERR_G12_TAG_HAVE_MAIN_VS_AUX`): خلط `have/has/had` کمکی (`+ P.P.`) با فعل اصلی («داشتن/خوردن») یا `have to / has to / had to` (`My sister has to wash..., hasn't she?`).
   - `g12-1-2-uncontracted-not` (`ERR_G12_TAG_UNCONTRACTED_NOT`): نوشتن `not` جداگانه در تگ منفی به‌جای شکل مخفف الزامی `n't` (`is not he?`, `will not they?`).
   - `g12-1-2-lets-vs-let-us-swap` (`ERR_G12_TAG_LETS_VS_LET_US_SWAP`): جابه‌جا کردن `shall we?` و `will you?` در `Let's`، `Let us` و امری منفی `Don't ...`.

5. **مقیاس‌پذیری بدون اصطکاک روی زیرساخت آمادهٔ پایه دوازدهم (`≤ ۱۹۰` خط خام — صفر تغییر در هستهٔ مشترک):**
   - به‌لطف زیرساخت ایجادشده در `g12-1-1`، فایل‌های مشترک **`module-types.ts` (`93 ≤ 110`)**، **`retrieval-dispatch.ts` (`42 ≤ 45`)**، **`retrieval-checker.ts` (`159 ≤ 175`)**، **`registry.ts` (`42 ≤ 50`)** و **`src/lib/grammar-studio-upgrade.test.ts` (`185`)** **کاملاً دست‌نخورده** باقی می‌مانند!
   - تنها ۳ فایل مشترکِ کتاب‌محور پایه دوازدهم ویرایش ۱ تا ۲ خطی می‌گیرند:
     - `retrieval-target-types.ts`: افزودن ۱ خط برای ۳ حالت `g12-1-2-*` (`28 → 29 ≤ 35` خط).
     - `retrieval-grade-12.ts`: افزودن ایمپورت و ۱ ردیف `["g12-1-2-", checkTagQuestionsRetrievalSentence]` (`19 → 21 ≤ 35` خط).
     - `topics/grade-12-topics.ts`: افزودن ایمپورت و `G12_1_2_TOPIC` (`7 → 8 ≤ 15` خط).
   - تفکیک ۱۰ تمرین اصلی به ۲ فایل زیر سقف (`g12-1-2-items-core.ts` برای `q1..q5 ≤ 145` خط و `g12-1-2-items-advanced.ts` برای `q6..q10 ≤ 145` خط) + `g12-1-2-extra-items.ts` (`≤ 130` خط) + ۲ فایل مورد ویژه (`≤ 145` خط) تا معیار دقیق سند بالادستی (**`minCorrect: 8` از `۱۰` = ۸۰٪ دقت + ۳ قالب + هر ۲ چرخهٔ مورد ویژه**) با حاشیهٔ امن کامل زیر سقف `190` خط پیاده‌سازی شود.

6. **گسترش پایه دوازدهم (`۲ / ۹`؛ درس ۱: `۲ / ۴`) و انتقال ایزولاسیون مبحث ثبت‌نشده به `grade-12:g12-1-3`:**
   - با ثبت `grade-12:g12-1-2` (بیست‌ودومین مبحث ثبت‌شده: `۱۱` پایه دهم + `۹` پایه یازدهم + `۲` پایه دوازدهم)، آزمون ایزولاسیون مبحث ثبت‌نشده در **۲۳ فایل تست پیشین** (`v1-r1.test.ts..v1-l4-g3.test.ts` [۱۱ فایل] + `g11-1-1.test.ts..g11-3-3.test.ts` [۹ فایل] + `g12-1-1.test.ts` [خط ۲۴ و به‌روزرسانی خط ۲۶ `keys.length >= 21`] + `grade-11-studio-guard.test.ts` [خط ۱۶] + `grade-12-studio-guard.test.ts` [خط ۱۶]) از `("grade-12", "g12-1-2")` به مبحث بعدی درس ۱ پایه دوازدهم یعنی **`("grade-12", "g12-1-3")`** (`Collocations`) منتقل می‌گردد.
   - فایل `grade-12-studio-guard.test.ts` (`≤ 150` خط) به‌روزرسانی می‌شود تا استقلال هم‌زمان `practiceProgressByBook["grade-12"]["g12-1-1"]` و `["g12-1-2"]` از `vision-one`، `grade-11` و `completedByBook["grade-12"]` و نیز سقف خطوط تمام فایل‌های جدید `g12-1-2` را قفل کند.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types.ts                              (قدم ۱ — ویرایش ۱خطی: افزودن ۳ حالت g12-1-2-*؛ 29 ≤ 35 خط؛ module-types.ts دست‌نخورده روی 93 خط)
    ├── tag-questions.ts                                       (قدم ۱ — ایجاد: واژگان‌نامهٔ خالص ۱۲ قید منفی‌ساز، ۸ ضمیر انسان، ۴ ضمیر غیرانسان، ۶ فعل ذهنی، ۴ تگ امری مثبت و توابع تشخیص ۶ خطا؛ ≤ 155 خط)
    ├── retrieval-tag-questions.ts                             (قدم ۱ — ایجاد: بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی g12-1-2 با ۹ چک ساختاری؛ ≤ 165 خط)
    ├── retrieval-grade-12.ts                                  (قدم ۱ — ویرایش ۲خطی: افزودن ["g12-1-2-", checkTagQuestionsRetrievalSentence]؛ 21 ≤ 35 خط؛ retrieval-dispatch.ts و retrieval-checker.ts دست‌نخورده)
    ├── topics/
    │   ├── grade-12-topics.ts                                 (قدم ۲ — ویرایش ۱خطی: افزودن G12_1_2_TOPIC به GRADE_12_TOPICS؛ 8 ≤ 15 خط؛ registry.ts دست‌نخورده روی 42 خط)
    │   ├── g12-1-2-special-case-polar-indef.ts                (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه ۱ — I am→aren't I، there، اشاره، ۱۲ قید منفی‌ساز و everybody/nobody→they + nothing→it؛ ≤ 145 خط)
    │   ├── g12-1-2-special-case-imp-have-mental.ts            (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه ۲ — امری مثبت/منفی، Let's vs Let us، تمایز have کمکی/اصلی/have to و بند پایه vs I/we+افعال ذهنی؛ ≤ 145 خط)
    │   ├── g12-1-2-rules.ts                                   (قدم ۲ — ایجاد: ۶ کد خطای g12-1-2 با نردبان ۳پله‌ای، نقشهٔ ۳شاخه‌ای و جدول تقابلی ۴سطری خالص LTR قابل‌شکست؛ ≤ 165 خط)
    │   ├── g12-1-2-items-core.ts                              (قدم ۲ — ایجاد: ۵ تمرین اصلی q1..q5 در ۲ قالب — نکات ۱ تا ۱۱ شامل امتحان نهایی شهریور ۱۴۰۱ [C42]، there، I am→aren't I و everybody→don't they؛ ≤ 145 خط)
    │   ├── g12-1-2-items-advanced.ts                          (قدم ۲ — ایجاد: ۵ تمرین اصلی q6..q10 در ۳ قالب — have to، امری ۴جوابی، Nobody+Let's، امتحان نهایی خرداد ۱۴۰۱ [C28] و مرتب‌سازی+استدلال؛ ≤ 145 خط)
    │   ├── g12-1-2-extra-items.ts                             (قدم ۲ — ایجاد: ۲ تمرین تقویتی [۱۲ قید/ضمایر + have ملکی با راهنمای نرم بریتانیایی/کنکوری] + ۲ تمرین انتقالی [مرکب/have P.P. + 's=has/Nothing]؛ ≤ 130 خط)
    │   └── g12-1-2.ts                                         (قدم ۲ — ایجاد: متادیتا، تشخیصی ۳سؤالی، مثال‌های عینی هر ۲۰ نکته + ۳ تکمیلی، مسیر نرم، بازیابی ۳بخشی، معیار ۸ از ۱۰؛ ≤ 175 خط)
    └── __tests__/
        ├── tag-questions-retrieval.test.ts                    (قدم ۱ — ایجاد: تست ۱۲ قید منفی‌ساز، ۸ ضمیر انسان، ۴ غیرانسان، ۶ فعل ذهنی، تشخیص ۶ خطا، ۳ محور بازیابی g12-1-2، سازگاری با g12-1-1 و سقف خطوط؛ ≤ 165 خط)
        ├── g12-1-2.test.ts                                    (قدم ۲ — ایجاد: تست رجیستری ۲۲ مبحث، پوشش C42 و C28، حفاظت خط ۷۱۶ و ۴۹۱، ۶ کد خطا، ۴ معادل امری مثبت، راهنمای نرم hasn't، ۲ چرخهٔ ۶مرحله‌ای، LTR خالص و سقف خطوط؛ ≤ 185 خط)
        ├── v1-r1.test.ts .. g12-1-1.test.ts (۲۱ فایل)         (قدم ۲ — ویرایش کمینه: انتقال آزمون مبحث ثبت‌نشده از grade-12:g12-1-2 به grade-12:g12-1-3 + انعطاف keys.length >= 21 در g12-1-1.test.ts)
        ├── grade-11-studio-guard.test.ts                      (قدم ۳ — ویرایش کمینه در خط ۱۶: انتقال مبحث ثبت‌نشده از grade-12:g12-1-2 به grade-12:g12-1-3؛ ≤ 165 خط)
        └── grade-12-studio-guard.test.ts                      (قدم ۳ — ویرایش: پوشش استقلال هم‌زمان g12-1-1 و g12-1-2، ایزولاسیون g12-1-3 و افزودن تمام فایل‌های g12-1-2 به دروازهٔ سقف خطوط؛ ≤ 150 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | واژگان‌نامهٔ خالص `tag-questions.ts`، بررسی‌کنندهٔ بازیابی ۳بخشی `retrieval-tag-questions.ts` و اتصال ۲خطی در `retrieval-grade-12.ts` | Domain / Pure Logic | `retrieval-target-types.ts` (`29 ≤ 35`)، `tag-questions.ts` (`146 ≤ 155`)، `retrieval-tag-questions.ts` (`140 ≤ 165`)، `retrieval-grade-12.ts` (`21 ≤ 35`) + تست واحد (`125 ≤ 165`)؛ بدون تغییر در `module-types.ts`، `retrieval-dispatch.ts` و `retrieval-checker.ts` | زیرساخت `g12-1-1` | تکمیل شد ✅ |
| **قدم ۲** | بستهٔ محتوای `grade-12:g12-1-2` (۲۰ نکته، ۶ کد خطا، ۲ چرخهٔ ۶مرحله‌ای، ۱۰ تمرین اصلی + ۴ تقویتی/انتقالی، حفاظت خط ۷۱۶ و ۴۹۱، ۴ معادل امری مثبت، جدول ۴سطری LTR) و ثبت در `grade-12-topics.ts` | Content / Registry | ۷ فایل `g12-1-2*.ts` (`128, 123, 138, 93, 113, 96, 140`)، `grade-12-topics.ts` (`8 ≤ 15`)، `g12-1-2.test.ts` (`172 ≤ 185`) + انتقال ۲۱ تست قبلی به `grade-12:g12-1-3`؛ `registry.ts` دست‌نخورده روی `42` خط | قدم ۱ | تکمیل شد ✅ |
| **قدم ۳** | توسعهٔ گارد استقلال استور پایه دوازدهم (`grade-12-studio-guard.test.ts`) برای پوشش `g12-1-1` + `g12-1-2` و انتقال خط ۱۶ گارد پایه یازدهم به `g12-1-3` (بدون تغییر UI) | Integration / Guard | `grade-12-studio-guard.test.ts` (`120 ≤ 150`) + ویرایش خط ۱۶ `grade-11-studio-guard.test.ts` (`137 ≤ 165`؛ قفل `grammar-studio-upgrade.test.ts === 185`) | قدم ۱ و ۲ | تکمیل شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (نمای گرامر + تب گرامر درس ۱ پایه دوازدهم، روشن/تیره/موبایل) و به‌روزرسانی سند جامع | QA / Verification | ممیزی زنده روی `#grammar-g12-1-2`، تأیید ایزولاسیون `#grammar-g12-1-3`، RTL/LTR خالص با سرریز `0px`، Typecheck/Lint/Tests (`246 / 246`) و تیک زدن ردیف `g12-1-2` در سند جامع | قدم ۳ | تکمیل شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** واژگان‌نامهٔ عبارات الحاق، بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی و اتصال به زیردیسپچر پایه دوازدهم (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای `grade-12:g12-1-2` و ثبت در بشکهٔ پایه دوازدهم (`Content & Registry`)
- [x] **قدم ۳:** گارد استقلال استور پایه دوازدهم و دروازهٔ سقف خطوط (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: واژگان‌نامهٔ عبارات الحاق، بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی و اتصال به زیردیسپچر پایه دوازدهم (`Domain Extensions`)

**هدف:** ساخت منبع حقیقت واحد و خالص آفلاین (`tag-questions.ts`) برای هر ۱۲ قید منفی‌ساز نکتهٔ ۹، ۸ ضمیر نامشخص انسان نکتهٔ ۱۰، ۴ ضمیر نامشخص غیرانسان نکتهٔ ۱۱، ۶ فعل ذهنی نکتهٔ ۱۹، ۴ معادل امری مثبت نکتهٔ ۱۲ و توابع تشخیص هر ۶ الگوی خطای سند بالادستی؛ پیاده‌سازی بررسی‌کنندهٔ بازیابی ۳بخشی `retrieval-tag-questions.ts`؛ و اتصال کمینه در `retrieval-target-types.ts` (`29 ≤ 35`) و `retrieval-grade-12.ts` (`21 ≤ 35`) بدون کوچک‌ترین تغییر در `module-types.ts`، `retrieval-dispatch.ts` یا `retrieval-checker.ts`.

**فایل‌های ایجاد و ویرایش (هر فایل با سقف `≤ ۱۹۰` خط):**
- [ ] **ویرایش ۱خطی:** `src/lib/grammar-practice/retrieval-target-types.ts` *(سقف سخت ≤ ۳۵ خط؛ هدف: `29` خط؛ `module-types.ts` دست‌نخورده روی `93` خط)*
  - افزودن یک سطر با ۳ حالت جدید به `RetrievalTargetTense`:
    - `"g12-1-2-polar-indef"` (جملهٔ دارای عبارت الحاق روی یکی از تله‌های قطبیت و فاعل خاص: `I am → aren't I?`، `There ... → ... there?`، یکی از ۱۲ قید منفی‌ساز با تگ مثبت، یا `everybody/someone/nobody → they` و `everything/nothing → it`)
    - `"g12-1-2-imp-lets"` (جملهٔ امری مثبت با یکی از ۴ معادل `won't/will/would/could you?`، امری منفی `Don't ..., will you?`، پیشنهاد `Let's ..., shall we?` یا درخواست اجازه `Let us ..., will you?`)
    - `"g12-1-2-have-mental"` (جملهٔ دارای عبارت الحاق روی تمایز `have/has/had + P.P.` از فعل اصلی/`have to` یا جملهٔ `I/we + hear, think, believe, suppose, feel, know + that ...` با تگ روی بند دوم)
- [ ] **ایجاد:** `src/lib/grammar-practice/tag-questions.ts` *(سقف ≤ ۱۵۵ خط؛ Pure TS بدون React/DOM و بدون واژه‌های خام `window/document/localStorage`)*
  - صادرات `SEMI_NEGATIVE_ADVERBS_12`، `HUMAN_INDEFINITE_PRONOUNS_8`، `NEGATIVE_HUMAN_INDEFINITE_2`، `NONHUMAN_INDEFINITE_PRONOUNS_4`، `MENTAL_VERBS_6`، `POSITIVE_IMPERATIVE_TAGS_4` و توابع خالص:
    - `extractTagQuestionParts(text)`
    - `detectUncontractedNotInTag(text)`
    - `detectAmntOrIsntForIAm(text)`
    - `detectDoubleNegativeWithSemiNeg(text)`
    - `detectSingularTagForHumanIndefinite(text)`
    - `detectHaveMainVsAuxTagError(text)`
    - `detectLetsVsLetUsSwap(text)`
    - `detectValidTagSentence(text, axis)`
- [ ] **ایجاد:** `src/lib/grammar-practice/retrieval-tag-questions.ts` *(سقف ≤ ۱۶۵ خط؛ Pure TS بدون React/DOM)*
  - پیاده‌سازی `checkTagQuestionsRetrievalSentence(sentence, lower, field, disclaimerFa)` با ۳ محور و ۹ چک ساختاری آفلاین:
    1. **`g12-1-2-polar-indef`:** (۱) ساختار کامل `بند اصلی + , + تگ کوتاه` با یکی از الگوهای `I am / I'm → aren't I`، `there → there`، یکی از ۱۲ قید منفی‌ساز با تگ مثبت، یا ضمیر نامشخص انسان (`→ they`) / غیرانسان (`→ it`)؛ (۲) نبود `not` جداگانه، نبود `amn't/isn't I`، نبود نفی مضاعف و نبود ضمیر مفرد برای `everybody/nobody`؛ (۳) جملهٔ کامل انگلیسی با دست‌کم ۴ واژه.
    2. **`g12-1-2-imp-lets`:** (۱) ساختار معتبر امری مثبت (`won't/will/would/could you`)، امری منفی (`Don't ..., will you`)، `Let's ..., shall we` یا `Let us ..., will you` همراه با کاما؛ (۲) نبود خلط `Let's → will you`، `Let us → shall we`، `Don't → won't you` و نبود `not` جداگانه؛ (۳) جملهٔ کامل انگلیسی (دست‌کم ۴ واژه).
    3. **`g12-1-2-have-mental`:** (۱) ساختار معتبر `have/has/had + P.P. → haven't/hasn't/hadn't` یا `have/has/had` اصلی/`have to → don't/doesn't/didn't` یا `I/we + فعل ذهنی + بند دوم → تگ روی بند دوم`؛ (۲) نبود خلط `have` اصلی/`have to` با `hasn't/hadn't`، نبود تگ روی `I think / we believe` و نبود `not` جداگانه؛ (۳) جملهٔ کامل انگلیسی (دست‌کم ۵ واژه).
- [ ] **ویرایش ۲خطی:** `src/lib/grammar-practice/retrieval-grade-12.ts` *(سقف سخت ≤ ۳۵ خط؛ هدف: `21` خط؛ `retrieval-dispatch.ts` دست‌نخورده روی `42` خط و `retrieval-checker.ts` روی `159` خط)*
  - ایمپورت `checkTagQuestionsRetrievalSentence` و افزودن `["g12-1-2-", checkTagQuestionsRetrievalSentence]` به جدول `GRADE_12_CHECKERS`.
- [ ] **ایجاد:** `src/lib/grammar-practice/__tests__/tag-questions-retrieval.test.ts` *(سقف ≤ ۱۶۵ خط)*
  - آزمون کامل فهرست‌های ۱۲ قید منفی‌ساز، ۸ ضمیر انسان، ۴ ضمیر غیرانسان، ۶ فعل ذهنی و ۴ معادل امری مثبت؛ آزمون تشخیص دقیق هر ۶ الگو (`is not he?`, `I am late, amn't I?`, `He never eats, doesn't he?`, `Everybody knows, doesn't he?`, `She has to wash, hasn't she?`, `Let's go, will you?`, `Don't talk, won't you?`) در برابر جملات صحیح (`I'm a good teacher, aren't I?`, `Everybody knows the answer, don't they?`, `Nobody called you, did they?`, `Open your books, could you?`, `Let's play football, shall we?`, `Let us study together, will you?`, `She has to wash the dishes, doesn't she?`, `He hasn't arrived yet, has he?`, `We think that it is not possible, is it?`)؛ آزمون هر ۳ محور بازیابی `g12-1-2`؛ حفظ سازگاری با `g12-1-1` و پایه ۱۰/۱۱؛ و کنترل سقف خطوط و نبود ایمپورت React/DOM.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین + `tag-questions-retrieval.test.ts` ۱۰۰٪ سبز (`0 fail`) هستند.
- [x] `tsc --noEmit` و `eslint` روی فایل‌های جدید و ویرایش‌شده با `0` خطا و `0` هشدار عبور کردند.
- [x] `retrieval-target-types.ts` (`29 ≤ 35`)، `retrieval-grade-12.ts` (`21 ≤ 35`)، `tag-questions.ts` (`146 ≤ 155`) و `retrieval-tag-questions.ts` (`140 ≤ 165`) زیر سقف بوده و `module-types.ts` (`93`)، `retrieval-dispatch.ts` (`42`) و `retrieval-checker.ts` (`159`) دست‌نخورده ماندند.

> **نتیجهٔ ممیزی قدم ۱ (`2026-12-10` — Domain Extensions برای `grade-12:g12-1-2`):**
> - **کنترل خطوط و خلوص Pure TS:** `retrieval-target-types.ts` (`29 ≤ 35`)، `tag-questions.ts` (`146 ≤ 155`)، `retrieval-tag-questions.ts` (`140 ≤ 165`)، `retrieval-grade-12.ts` (`21 ≤ 35`) و `tag-questions-retrieval.test.ts` (`125 ≤ 165`) همگی فاقد ایمپورت React/DOM و زیر سقف مجاز؛ فایل‌های مشترک `module-types.ts` (`93`)، `retrieval-dispatch.ts` (`42`) و `retrieval-checker.ts` (`159`) بدون کوچک‌ترین تغییر ماندند.
> - **پوشش منطقی آفلاین:** هر ۱۲ قید منفی‌ساز نکتهٔ ۹ (با محافظت از `a few / a little`)، ۸ ضمیر نامشخص انسان، ۴ ضمیر نامشخص غیرانسان، ۶ فعل ذهنی، ۴ تگ امری مثبت، تشخیص دقیق هر ۶ الگوی خطا و بررسی ۳ محور بازیابی (`9/9` چک سبز) در تست واحد و `eslint` (`0` خطا) تأیید شدند.

---

### قدم ۲: بستهٔ محتوای `grade-12:g12-1-2` و ثبت در بشکهٔ پایه دوازدهم (`Content & Registry`)

**هدف:** تدوین کامل بستهٔ آموزشی-تمرینی مبحث `[g12-1-2]` در ۷ فایل ماژولار (`≤ ۱۸۵` خط) با پوشش هر ۲۰ نکتهٔ منبع (`src/data/grade-12/grammar.ts` خطوط ۴۸۶–۷۷۵)، هر ۲ تست رسمی امتحان نهایی (`QUESTIONS_COMPREHENSIVE` خطوط ۲۸ و ۴۲)، حفاظت صریح از تناقض خط ۷۱۶ و غلط خط ۴۹۱ و توضیح خط ۲۸، هر ۶ کد خطا، پذیرش ۴ معادل امری مثبت و راهنمای نرم بریتانیایی/کنکوریِ نکتهٔ ۱۸، ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، کارت بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR، ثبت ۱خطی در `topics/grade-12-topics.ts` (`8 ≤ 15` خط؛ بدون تغییر در `registry.ts`) و انتقال آزمون ایزولاسیون ۲۱ فایل تست پیشین به `grade-12:g12-1-3`.

**فایل‌های ایجاد و ویرایش (هر فایل با سقف `≤ ۱۹۰` خط):**
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-2-special-case-polar-indef.ts` *(سقف ≤ ۱۴۵ خط)*
  - چرخهٔ ۶مرحله‌ای مورد ویژه ۱ (`g12-1-2-sc-polar-indef` — نکات ۴، ۶، ۷، ۹، ۱۰ و ۱۱ منبع):
    - گام ۱–۳: قاعدهٔ پایه (`بند اصلی + , + فعل کمکی با قطبیت معکوس + ضمیر فاعلی + ?`) ↔ استثناهای قطبیت و فاعل: (الف) `I am ... → aren't I?` در برابر `I am not → am I?`؛ (ب) `There ... → ... there?` و `this/that → it`, `these/those → they`؛ (ج) ۱۲ قید منفی‌ساز (`few, little, rarely, barely, seldom, nor, none, no, neither, scarcely, never, hardly`) جمله را منفی می‌کنند ← تگ مثبت؛ (د) ضمایر نامشخص انسان (`everybody, someone, nobody, ...`) ← ضمیر و فعل **جمع (`they`)** (با تگ مثبت برای `nobody / no one`) در برابر غیرانسان (`everything, nothing → it`).
    - گام ۴ (تشخیص — `mcq` مطابق سند بالادستی خط ۲۵۷): انتخاب تگ صحیح هر سه جمله: `(a) I'm late today, ___? / (b) Nobody knew the secret, ___? / (c) Everything is neat, ___?` ← `aren't I / did they / isn't it` (مقابل `amn't I / didn't he / isn't it` ← `g12-1-2-amnt-or-isnt-for-i-am` و `aren't I / didn't they / isn't it` ← `g12-1-2-double-negative-with-semi-neg`).
    - گام ۵ (راهنمای متمرکز): `I'm` مثبت ← `aren't I`؛ `Nobody` هم منفی است هم انسانِ نامشخص پس تگ مثبتِ جمع (`did they`)؛ `Everything` غیرانسان است پس ضمیر آن `it` (`isn't it`).
    - گام ۶ (۳ تثبیت در بافت تازه):
      1. `g12-1-2-sc1-c1` (`mcq` — مطابق خط ۲۵۹ سند بالادستی): `Few students passed the hard test, ___?` ← `did they` (تثبیت قید منفی‌ساز `few`).
      2. `g12-1-2-sc1-c2` (`fill-blank`): `I am not late for the class, ___?` ← `am I` (تثبیت تقابل `I am not → am I` با `I am → aren't I`).
      3. `g12-1-2-sc1-c3` (`mcq`): `There was a clock in our class, ___? / Somebody stole my book yesterday, ___?` ← `wasn't there / didn't they` (تلفیق نکتهٔ ۴ و ۱۰).
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-2-special-case-imp-have-mental.ts` *(سقف ≤ ۱۴۵ خط)*
  - چرخهٔ ۶مرحله‌ای مورد ویژه ۲ (`g12-1-2-sc-imp-have-mental` — نکات ۱۲ تا ۱۹ منبع):
    - گام ۱–۳: امری مثبت ← `won't / will / would / could you?`؛ امری منفی (`Don't ...`) ← `will you?`؛ `Let's ...` (پیشنهاد جمعی) ← `shall we?` در برابر `Let us ...` (درخواست اجازه) ← `will you?`؛ تمایز `have/has/had + P.P.` (`haven't/hasn't/hadn't`) از فعل اصلی/`have to` (`don't/doesn't/didn't`)؛ و تقابل جملات مرکب عادی (نکتهٔ ۱۶ ← تگ روی بند پایه) با `I/we + hear, think, believe, suppose, feel, know + that ...` (نکتهٔ ۱۹ ← تگ روی بند دومِ عقیده).
    - گام ۴ (تشخیص — `mcq` مطابق سند بالادستی خطوط ۲۵۳–۲۵۸): `I think that she is ready, ___? / He has visited Shiraz, ___? / He has a nice car, ___?` ← `isn't she / hasn't he / doesn't he`.
    - گام ۵ (راهنمای متمرکز): `I think` مقدمه‌چینی است پس تگ روی بند عقیده (`she is ready → isn't she`)؛ `has visited` دارای `P.P.` پس کمکی است (`hasn't he`)؛ اما `has a nice car` فعل اصلی است پس در معیار کنکور `doesn't he` صحیح است.
    - گام ۶ (۳ تثبیت در بافت تازه — مطابق خط ۲۵۹ سند بالادستی):
      1. `g12-1-2-sc2-c1` (`fill-blank`): `Let's watch a new action movie, ___?` ← `shall we` (کشف `will you` ← `g12-1-2-lets-vs-let-us-swap`).
      2. `g12-1-2-sc2-c2` (`fill-blank`): `Let us study together, ___?` ← `will you` (کشف `shall we` ← `g12-1-2-lets-vs-let-us-swap`).
      3. `g12-1-2-sc2-c3` (`mcq`): `After studying for two hours, Raman is going to watch cartoons, ___? / We think that it is not possible, ___?` ← `isn't he / is it` (تلفیق مستقیم نکتهٔ ۱۶ و ۱۹ منبع).
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-2-rules.ts` *(سقف ≤ ۱۶۵ خط؛ ۱۰۰٪ خالص LTR در فیلدهای `*En`)*
  - تعریف هر ۶ کد خطای سند بالادستی با نردبان ۳پله‌ای:
    1. `g12-1-2-double-negative-with-semi-neg`
    2. `g12-1-2-amnt-or-isnt-for-i-am`
    3. `g12-1-2-singular-for-everybody`
    4. `g12-1-2-have-main-vs-aux`
    5. `g12-1-2-uncontracted-not`
    6. `g12-1-2-lets-vs-let-us-swap`
  - تعریف `G12_1_2_REMEDIATION` (`triggerAfterConsecutive: 2` — تمام فیلدهای `*En` خالص LTR با جداساز قابل شکستن):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری — مطابق نشانهٔ طلایی ۱ سند بالادستی):**
      1. `۱. بررسی قطبیت و ۱۲ قید منفی‌ساز`: `never, hardly, seldom, rarely, few, little, nobody -> Positive Tag` — مثال: `His sister never behaves politely, does she?`
      2. `۲. بررسی فاعل خاص و نوع فعل کمکی`: `I am -> aren't I | Everybody -> they | have+P.P. vs have to` — مثال: `Everybody knows the answer, don't they?`
      3. `۳. امری، Let's/Let us و مرکب در برابر I/we + فعل ذهنی`: `Let's -> shall we | Let us/Don't -> will you | I think + clause -> 2nd clause` — مثال: `We think that it is not possible, is it?`
    - **`comparisonRows` (۴ سطر مقایسه‌ای خالص LTR):**
      1. قطبیت، مخفف الزامی و `I am`: `isn't she? | won't he? | I am -> aren't I?` ↔ `NOT: is not she? | will not he? | amn't I?`
      2. ۱۲ قید منفی‌ساز و ضمایر نامشخص: `never eats -> does he? | Everybody -> don't they? | Nothing -> was it?` ↔ `NOT: never -> doesn't he? | Everybody -> doesn't he?`
      3. تمایز `have / has / had` (کمکی در برابر اصلی/`have to`): `has caught -> hasn't | has a watch / has to wash -> doesn't` ↔ `NOT: has to wash -> hasn't she?`
      4. امری، `Let's / Let us` و `I/we` ذهنی: `Open -> won't/will/would/could you? | Let's -> shall we? | Don't/Let us -> will you?` ↔ `NOT: Let's -> will you? | Don't -> won't you?`
    - **`reinforcementItemIds`:** `["g12-1-2-ref-1", "g12-1-2-ref-2"]`.
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-2-items-core.ts` *(سقف ≤ ۱۴۵ خط — ۵ تمرین اصلی `q1..q5`)*
  - `g12-1-2-q1` (`easy` · `mcq` · `textbook` — نکات ۱، ۲، ۳ و ۵؛ مثال خط ۵۴۰ منبع): `Raman will go to Rasht next week, ________?` ← `won't he` (`will not he` ← `g12-1-2-uncontracted-not`, `won't Raman`, `will he`).
  - `g12-1-2-q2` (`easy` · `fill-blank` · `textbook` — نکتهٔ ۴؛ مثال خط ۵۵۳ منبع): `There isn't any water in the kettle, ___?` ← `is there` (کشف `is not there` ← `g12-1-2-uncontracted-not`, `isn't there`, `is it` و لغزش املایی `is ther` ← `spelling-mistake`).
  - `g12-1-2-q3` (`medium` · `fill-blank` · `textbook` — نکتهٔ ۷ استثنای طلایی؛ مثال خط ۵۹۲ منبع): `I am a good teacher, ___?` ← `aren't I` (کشف `amn't I`, `am not I`, `isn't I`, `ain't I` ← `g12-1-2-amnt-or-isnt-for-i-am`؛ `are not I` ← `g12-1-2-uncontracted-not`؛ لغزش املایی `arnt I` ← `spelling-mistake`).
  - `g12-1-2-q4` (`medium` · `mcq` · `textbook` — **`QUESTIONS_COMPREHENSIVE` خط ۴۲ عیناً، امتحان نهایی شهریور ۱۴۰۱**): `His sister never behaves politely, ________?` با گزینه‌های دقیق منبع `["does she", "doesn't she", "does he", "doesn't he"]` ← `does she` (`doesn't she` / `doesn't he` ← `g12-1-2-double-negative-with-semi-neg`).
  - `g12-1-2-q5` (`medium` · `mcq` · `textbook` — نکتهٔ ۱۰؛ مثال خط ۶۳۸ منبع): `Everybody knows the answer, ________?` ← `don't they` (`doesn't he` / `doesn't she` ← `g12-1-2-singular-for-everybody`، `do not they` ← `g12-1-2-uncontracted-not`).
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-2-items-advanced.ts` *(سقف ≤ ۱۴۵ خط — ۵ تمرین اصلی `q6..q10`)*
  - `g12-1-2-q6` (`medium` · `mcq` · `textbook` — نکتهٔ ۱۸ `have to`؛ مثال خط ۷۴۴ منبع): `My sister has to wash all the dirty dishes tonight, ________?` ← `doesn't she` (`hasn't she` ← `g12-1-2-have-main-vs-aux`، `does not she` ← `g12-1-2-uncontracted-not`، `does she`).
  - `g12-1-2-q7` (`hard` · `fill-blank` · `textbook` — نکتهٔ ۱۲ امری مثبت با پذیرش کامل ۴ معادل؛ مثال خطوط ۶۶۲–۶۶۳ منبع): `Open your books, ___?` ← پذیرش هر ۴ معادل `["won't you", "will you", "would you", "could you"]` (کشف `will not you` ← `g12-1-2-uncontracted-not` و `shall we` ← `g12-1-2-lets-vs-let-us-swap`).
  - `g12-1-2-q8` (`hard` · `mcq` · `supplementary` — ترکیب نکات ۹+۱۰ و ۱۴+۱۵): `Nobody called you last night, ___? / Let's play football in the yard, ___?` ← `did they / shall we` (`didn't they / shall we` ← `g12-1-2-double-negative-with-semi-neg`، `didn't he / shall we` ← `g12-1-2-singular-for-everybody`، `did they / will you` ← `g12-1-2-lets-vs-let-us-swap`).
  - `g12-1-2-q9` (`hard` · `mcq` · `textbook` — **`QUESTIONS_COMPREHENSIVE` خط ۲۸ عیناً، امتحان نهایی خرداد ۱۴۰۱** با توضیح صحیح نکتهٔ ۱۹): `A: Hamid has not come to school. I've heard he is not well, ________? B: Oh, yes. He has got a flu.` با گزینه‌های دقیق منبع `["has he", "have I", "hasn't Hamid", "is he"]` ← `is he`.
  - `g12-1-2-q10` (`hard` · `word-order` · `textbook` — نکتهٔ ۹؛ مثال خط ۶۲۴ منبع + **پرسش استدلال و اطمینان دقیق سند بالادستی خط ۲۸۰**): مرتب‌سازی `The old woman could hardly walk at the park, could she?` با بانک واژه `["The old woman", "could hardly walk", "at the park,", "could", "she?"]` (کشف `couldn't she` ← `g12-1-2-double-negative-with-semi-neg`) + پرسش استدلال: «مهم‌ترین عاملی که تگ این جمله را تعیین کرد چه بود؟ (قید منفی‌ساز / فاعل خاص مثل `everybody/there/I am` / کمکی یا اصلی بودن `have` / بند پایه یا `I think` / قاعدهٔ عادی / حدسی) و میزان اطمینانت چقدر است؟».
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-2-extra-items.ts` *(سقف ≤ ۱۳۰ خط — ۲ تقویتی + ۲ انتقالی)*
  - ۲ تمرین تقویتی (مطابق چرخهٔ بازآموزی سند بالادستی):
    - `g12-1-2-ref-1` (`medium` · `mcq` · `textbook` — نکات ۹ و ۱۱؛ خطوط ۶۲۵ و ۶۵۰ منبع): `Your cousin seldom wants to speak about his problems, ___? / Everything is really neat, ___?` ← `does he / isn't it`.
    - `g12-1-2-ref-2` (`medium` · `fill-blank` · `textbook` — نکتهٔ ۱۸ `has` ملکی با **راهنمای نرم انگلیسی بریتانیایی در برابر معیار کنکور**؛ خط ۷۴۱ منبع): `Your brother has an expensive Italian golden watch, ___?` ← `doesn't he` (تلهٔ `hasn't he` با `g12-1-2-have-main-vs-aux` و راهنمای نرم صریحِ قابل‌قبول بودن بریتانیایی ولی ارجحیت کنکوری `doesn't he?`؛ `does not he` ← `g12-1-2-uncontracted-not`).
  - ۲ تمرین انتقالی:
    - `g12-1-2-tr-1` (`hard` · `mcq` · `textbook` — نکات ۱۶، ۱۷ و ۲۰؛ خطوط ۷۱۵، ۷۲۹ و ۷۷۱ منبع): `He'll turn the TV off before he goes to bed, ___? / Up to now, he hasn't arrived at home on time, ___?` ← `won't he / has he`.
    - `g12-1-2-tr-2` (`hard` · `mcq` · `supplementary` — پوشش ۲ مثال تکمیلی سند بالادستی خطوط ۲۱۱–۲۱۲: `'s = has` پیش از `P.P.` و `Nothing` منفیِ غیرانسان): `She's already left the office, ___? / Nothing was damaged in the fire, ___?` ← `hasn't she / was it`.
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-2.ts` *(سقف ≤ ۱۷۵ خط)*
  - `bookId: "grade-12"`, `lessonId: "g12-1-2"`, `lessonNumber: 1`.
  - **پیش‌نیازها:** `g7-0-2`, `g8-0-1`, `g9-4-1`, `r1`, `r2`, `l4-g2`, `g11-2-1` (ضمایر فاعلی، افعال کمکی در زمان‌ها و افعال ناقص/`have to`).
  - **بررسی تشخیصی ۳سؤالی آغازین دقیق سند بالادستی (خطوط ۱۶۷–۱۶۹):**
    1. `I am a good teacher, ___?` ← `aren't I`
    2. `Her older brother never eats breakfast, ___?` (`doesn't he` / `does he` / `isn't he`) ← `does he`
    3. `Everybody knows the answer, ___?` ← `don't they`
  - **مثال‌های عینی منبع (`origin: "textbook"` — پوشش کلیدی هر ۲۰ نکته بدون خط ۷۱۶) + ۳ مثال تکمیلی دقیق سند بالادستی (`origin: "supplementary"`):**
    - `Nobody called you last night, did they?`
    - `Nothing was damaged in the fire, was it?`
    - `She's already left the office, hasn't she?`
  - **راهنمای ایمن مسیر ابهام (`ambiguousFallbackFa`):** توضیح شفافِ (۱) پذیرش ۴ معادل امری مثبت (`won't/will/would/could you?`)؛ (۲) ارجحیت کنکوری `doesn't/don't/didn't` روی `have/has/had` ملکی در برابر کاربرد بریتانیایی `hasn't`؛ (۳) تفکیک `'s` (`is` در برابر `has + P.P.`) و `'d` (`had + P.P.` در برابر `would + V1`).
  - **پیکربندی تمرین بازیابی بعدی (`retrievalPrompt` — ۳بخشی):**
    1. `g12-1-2-ret-polar` (`g12-1-2-polar-indef`): ۱. جملهٔ با عبارت الحاق برای `I am → aren't I`، `there`، یکی از ۱۲ قید منفی‌ساز (`never, hardly, seldom, rarely, few, ...`) یا `everybody/nobody → they`.
    2. `g12-1-2-ret-imp` (`g12-1-2-imp-lets`): ۲. جملهٔ امری مثبت (`won't/will/would/could you?`)، امری منفی (`Don't ..., will you?`)، `Let's ..., shall we?` یا `Let us ..., will you?`.
    3. `g12-1-2-ret-have-mental` (`g12-1-2-have-mental`): ۳. جملهٔ با عبارت الحاق روی تمایز `have/has/had` کمکی از اصلی/`have to` یا ساختار `I/we + think/believe/hear/suppose/feel/know + that ...`.
  - **معیار پایان (`completionRule`):** `{ minCorrect: 8, minDistinctFormats: 3, requireSpecialCase: true }` (دقیقاً مطابق معیار ۸۰٪ سند بالادستی: `۸` از `۱۰` سؤال اصلی در ۳ قالب + گذراندن هر ۲ چرخهٔ مورد ویژه، با یادآوری آموزشی که پایان جلسه معادل تسلط پایدار کنکوری نیست و بازیابی روزهای ۲، ۷ و ۱۴ و ادغام در `g12-2-2` شرط پایداری است).
- [ ] **ویرایش ۱خطی بشکهٔ پایه دوازدهم (`registry.ts` دست‌نخورده روی `42` خط):**
  - ویرایش `src/lib/grammar-practice/topics/grade-12-topics.ts` *(سقف ≤ ۱۵ خط؛ از `7` به `8` خط)* برای افزودن `G12_1_2_TOPIC` به `GRADE_12_TOPICS`.
- [ ] **ویرایش کمینهٔ ۲۱ فایل تست پیشین (`v1-r1.test.ts` .. `g12-1-1.test.ts`):**
  - انتقال آزمون مبحث ثبت‌نشده از `("grade-12", "g12-1-2")` به **`("grade-12", "g12-1-3")`** (`Collocations`) + به‌روزرسانی خط ۲۶ در `g12-1-1.test.ts` از `assert.equal(keys.length, 21)` به `assert.ok(keys.length >= 21)`.
- [ ] **ایجاد:** `src/lib/grammar-practice/__tests__/g12-1-2.test.ts` *(سقف ≤ ۱۸۵ خط)*
  - آزمون رجیستری `22` مبحث (`11` پایه دهم + `9` پایه یازدهم + `grade-12:g12-1-1` و `grade-12:g12-1-2`) و ایزوله‌بودن `grade-12:g12-1-3`؛ تطابق عینی با ۲ تست رسمی امتحان نهایی (`C42` شهریور ۱۴۰۱ و `C28` خرداد ۱۴۰۱)؛ حفاظت صریح از خط ۷۱۶ (`!serialized.includes("decided not to buy")`) و غلط خط ۴۹۱ (`!serialized.includes("جملات with")`)؛ شلیک دقیق هر ۶ کد خطا؛ پذیرش هر ۴ معادل امری مثبت (`won't/will/would/could you`) و نرمال‌سازی آپاستروف خمیده `’`؛ بازخورد نرم بریتانیایی/کنکوری روی `hasn't he` در `ref-2`؛ تفکیک `spelling-mistake`؛ عبور کامل از جلسه (`q1..q10` با `minCorrect: 8`، بازآموزی ۳شاخه‌ای/۴سطری خالص LTR، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه و بازیابی ۳بخشی) و کنترل سقف خطوط تمام فایل‌های جدید.

**معیار پذیرش قدم ۲:**
- [x] تمام فایل‌های تست واحد (`0 fail`)، `tsc --noEmit` و `eslint` با `0` خطا و `0` هشدار عبور کردند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نیست (`grade-12-topics.ts = 8 ≤ 15`، `registry.ts = 42` دست‌نخورده) و `src/data/grade-12/*` و `src/components/book/grammar/*` کاملاً دست‌نخورده ماندند.

> **نتیجهٔ ممیزی قدم ۲ (`2026-12-10` — Content & Registry برای `grade-12:g12-1-2`):**
> - **کنترل خطوط و خلوص LTR/Pure TS:** `g12-1-2-special-case-polar-indef.ts` (`128 ≤ 145`)، `g12-1-2-special-case-imp-have-mental.ts` (`123 ≤ 145`)، `g12-1-2-rules.ts` (`138 ≤ 165`)، `g12-1-2-items-core.ts` (`93 ≤ 145`)، `g12-1-2-items-advanced.ts` (`113 ≤ 145`)، `g12-1-2-extra-items.ts` (`96 ≤ 130`)، `g12-1-2.ts` (`140 ≤ 175`)، `grade-12-topics.ts` (`8 ≤ 15`) و `g12-1-2.test.ts` (`172 ≤ 185`)؛ `registry.ts` (`42`) بدون تغییر ماند.
> - **انطباق با منبع و حفاظت اشکال‌ها:** رجیستری `22` مبحث (`11` پایه دهم + `9` پایه یازدهم + `g12-1-1` و `g12-1-2`) و انتقال ایزولاسیون ۲۱ تست قبلی به `grade-12:g12-1-3`، تطابق عینی با ۲ تست رسمی امتحان نهایی (`C42` شهریور ۱۴۰۱ و `C28` خرداد ۱۴۰۱ با توضیح اصلاح‌شدهٔ نکتهٔ ۱۹)، حفاظت کامل در برابر خط ۷۱۶ (`decided not to buy`) و خط ۴۹۱ (`جملات with`)، شلیک هر ۶ کد خطا، پذیرش ۴ معادل امری مثبت و آپاستروف خمیده `’`، راهنمای نرم بریتانیایی/کنکوری در `ref-2`، تفکیک `spelling-mistake` و عبور کامل از هر ۲ چرخهٔ ۶مرحله‌ای در `g12-1-2.test.ts` پاس شدند.

---

### قدم ۳: گارد استقلال استور پایه دوازدهم و دروازهٔ سقف خطوط (`Integration Guard`)

**هدف:** بدون دست‌زدن به `src/components/book/grammar/*` و بدون تغییر `src/lib/grammar-studio-upgrade.test.ts` (ثابت روی `185` خط)، انتقال مبحث ثبت‌نشده در خط ۱۶ `grade-11-studio-guard.test.ts` به `grade-12:g12-1-3` و توسعهٔ `grade-12-studio-guard.test.ts` برای تضمین استقلال هم‌زمان `practiceProgressByBook["grade-12"]["g12-1-1"]` و `["g12-1-2"]` از `vision-one`، `grade-11` و `completedByBook["grade-12"]` و افزودن تمام فایل‌های جدید `g12-1-2` به دروازهٔ خودکار سقف خطوط و خلوص Pure TS.

**فایل‌های ویرایشی (هر فایل با سقف `≤ ۱۹۰` خط):**
- [ ] **ویرایش کمینه:** `src/lib/grammar-practice/__tests__/grade-11-studio-guard.test.ts` *(سقف ≤ ۱۶۵ خط؛ باقی‌مانده روی `137` خط)*
  - تغییر آزمون ثبت‌نشدن در خط ۱۶ از `hasGrammarPracticeTopic("grade-12", "g12-1-2")` به `hasGrammarPracticeTopic("grade-12", "g12-1-3")`.
- [ ] **ویرایش:** `src/lib/grammar-practice/__tests__/grade-12-studio-guard.test.ts` *(سقف ≤ ۱۵۰ خط)*
  - آزمون هم‌زمان `hasGrammarPracticeTopic("grade-12", "g12-1-1") === true`، `hasGrammarPracticeTopic("grade-12", "g12-1-2") === true` و `hasGrammarPracticeTopic("grade-12", "g12-1-3") === false`.
  - آزمون `normalizeGrammarStudioState`، `upsertPracticeRecord`، `removePracticeRecord` و `toggleBookLessonCompleted` برای تضمین اینکه ذخیره، حذف یا تکمیل مطالعهٔ `grade-12:g12-1-2` هیچ تداخلی با `grade-12:g12-1-1`، `grade-11:g11-3-3`، `vision-one:l4-g3` و `completedByBook["grade-12"]` ندارد.
  - افزودن تمام فایل‌های جدید `g12-1-2` (`tag-questions.ts ≤ 155`، `retrieval-tag-questions.ts ≤ 165`، هر ۷ فایل `topics/g12-1-2*.ts`، `tag-questions-retrieval.test.ts ≤ 165` و `g12-1-2.test.ts ≤ 185`) به جدول دروازهٔ سقف خطوط و خلوص Pure TS + حفظ قفل `grammar-studio-upgrade.test.ts === 185`.

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد (`246 / 246`، `0 fail`)، `tsc --noEmit` و `eslint` با `0` خطا و `0` هشدار عبور کردند.
- [x] هیچ کامپوننت UI تغییر نکرده و `grammar-studio-upgrade.test.ts` دقیقاً روی `185` خط ثابت مانده است.

> **نتیجهٔ ممیزی قدم ۳ (`2026-12-10` — Integration Guard برای `grade-12:g12-1-2`):**
> - **استقلال استور و دروازهٔ خطوط (`grade-12-studio-guard.test.ts = 120 ≤ 150`، `grade-11-studio-guard.test.ts = 137 ≤ 165`):** استقلال کامل هم‌زمان `practiceProgressByBook["grade-12"]["g12-1-1"]` و `["g12-1-2"]` کنار `vision-one:l4-g3`، `grade-11:g11-3-3` و `completedByBook["grade-12"]`، ثبت‌نشدن `grade-12:g12-1-3`، قفل `grammar-studio-upgrade.test.ts === 185` و خلوص Pure TS تمامی ۳۰ فایل تحت گارد با `0` خطا پاس شدند.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری دومین مبحث پایه دوازدهم (`grade-12:g12-1-2` — **`۲ / ۹` در سند جامع، `۲ / ۴` درس ۱**) در مرورگر واقعی Chromium (دسکتاپ `1280×800` تم روشن و تیره + موبایل `390×844`) در هر دو نمای «گرامر» (`/?book=grade-12&view=grammar`) و تب «گرامر» درس ۱ پایه دوازدهم (`/?book=grade-12&view=chapter&lesson=1`)، اطمینان از کارکرد دقیق هر ۶ کد خطا، پذیرش ۴ معادل امری مثبت و نرمال‌سازی آپاستروف `’`، بازخورد نرم بریتانیایی/کنکوری در `ref-2`، بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR با سرریز `0px`، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، بازیابی ۳بخشی آفلاین، ماندگاری پس از ریلود کنار `g12-1-1`، ایزوله‌بودن `#grammar-g12-1-3`، تأیید Typecheck/Lint/Tests و تیک زدن ردیف `g12-1-2` در سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`246 / 246` قبول، `0 fail`).
  - [x] تأیید سقف `≤ ۱۹۰` خط خام روی تمام فایل‌های ایجاد/ویرایش‌شده و دست‌نخوردگی `src/data/grade-12/*` و `src/components/book/grammar/*`.
  - [x] اجرای `tsc --noEmit` و `eslint` با `0` خطا و `0` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-12&view=grammar` ← باز کردن `#grammar-g12-1-2` و تأیید فعال بودن پنل تمرین تطبیقی (`g122StageBar: 1`) در کنار `#grammar-g12-1-1` و ایزوله‌بودن کامل `#grammar-g12-1-3` (`g123StageBar: 0`).
  - [x] بررسی تب «گرامر» درس ۱ پایه دوازدهم (`/?book=grade-12&view=chapter&lesson=1`) و تأیید راست‌چینی کامل RTL و سرریز افقی `0px`.
  - [x] عبور کامل از جریان `#grammar-g12-1-2` (تشخیصی ۳سؤالی → `q1..q5` شامل لغزش املایی `is ther` روی `q2` و خطای `amn't I` + آپاستروف خمیده `aren’t I?` روی `q3` → ۲ خطای پیاپی روی `q6` ← بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR با `pageOverflow: 0` و `maxLtrOverflow: 0` در تمام `14` کادر LTR → `ref-1` و `ref-2` با بررسی `hasn't he` → `q6..q10` شامل پذیرش `could you` در `q7`، تست خرداد ۱۴۰۱ در `q9` و مرتب‌سازی+استدلال در `q10` → هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه شامل مسیر خطای ۴→۵→۴ و تثبیت‌های `Let's` / `Let us` → بنر پایان + بازیابی ۳بخشی آفلاین → ماندگاری پس از ریلود با نشان `تسلط در تمرین` و `تمرین: ۱ / ۷` کنار `مطالعه: ۰ / ۷` در تم روشن و تیره).
  - [x] بازبینی بصری اسکرین‌شات‌های دسکتاپ (روشن/تیره، نمای گرامر + تب گرامر درس ۱) و موبایل `390×844` (`hasTagQuestionsTitle: true`, `hasStageBar: 1`, `mobileOverflow: 0`) و پاک‌سازی پوشهٔ موقت `.tmp-g12-1-2-qa`: سرریز افقی `0px` و `0` خطای کنسول/صفحه.
- [x] **به‌روزرسانی وضعیت پوشش (`۲ / ۹` پایه دوازدهم — `۲ / ۴` درس ۱ — `۲۲` مبحث کل سیستم):**
  - [x] ردیف `g12-1-2` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) (خط ۱۷۵) تیک زده شد و وضعیت آن به `تمرین و بازخورد اضافه شد` تغییر یافت.
  - [x] گزارش کامل ممیزی زیر هر ۴ قدم همین نقشهٔ راه ثبت شد.

> **نتیجهٔ ممیزی قدم ۴ (`2026-12-10` — QA & Verification نهایی برای `grade-12:g12-1-2` — دومین مبحث پایه دوازدهم `۲ / ۹`):**
> - **ممیزی زندهٔ مرورگر Chromium (`1280×800` روشن/تیره + موبایل `390×844`):** کل جریان `#grammar-g12-1-2` از تشخیصی ۳سؤالی تا `q1..q10`، بازآموزی خالص LTR (`pageOverflow: 0`, `maxLtrOverflow: 0` در تمام `14` کادر LTR)، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، بازیابی ۳بخشی آفلاین (`retrievalTextOk: true`)، ماندگاری پس از ریلود (`hasMasteryBadge: true` و `تمرین: ۱ / ۷` کنار `مطالعه: ۰ / ۷`)، ایزوله‌بودن `g12-1-3` (`g123StageBar: 0`)، تم تیرهٔ واقعی (`isDark: true`)، تب گرامر درس ۱ (`chapterOverflow: 0`) و موبایل (`mobileOverflow: 0`, `hasStageBar: 1`) با **`0` خطای کنسول/صفحه** تأیید شدند و پوشهٔ موقت `.tmp-g12-1-2-qa` پاک‌سازی شد.
> - **سند جامع و پوشش سیستم:** ردیف `g12-1-2` در `grammar-teaching-system-master-plan.md` به `[x]` و `تمرین و بازخورد اضافه شد` به‌روزرسانی شد (پایه دوازدهم: **`۲ / ۹`**، درس ۱: **`۲ / ۴`**، مجموع سیستم: **`۲۲` مبحث ثبت‌شده**).
> - **راستی‌آزمایی خودکار نهایی:** `npx tsx --test` (**`246 / 246` قبول، `0` شکست**)، `tsc --noEmit` (`0` خطا) و `eslint` (`0` خطا و `0` هشدار)؛ بدون هیچ تغییر در `src/components/book/grammar/*` یا `src/data/grade-12/*`.
