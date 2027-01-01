# نقشهٔ راه اجرایی مبحث `[g12-1-1]` — جملات معلوم و مجهول (`Active & Passive Voice`)

> **پایه / کتاب / درس:** پایه دوازدهم · `grade-12` (Vision Three — جزوهٔ جامع جمال احمدی و همکاران) · درس ۱ — **نخستین مبحث پایه دوازدهم (`۱ / ۹`) و نخستین مبحث درس ۱ پایه دوازدهم (`۱ / ۳`)**  
> **شناسهٔ مبحث:** `g12-1-1` (کلید سراسری رجیستری: `grade-12:g12-1-1` — **بیست‌ویکمین مبحث ثبت‌شده در کل سیستم**)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۰ (`2026-12-10`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۶، ردیف `g12-1-1`، خط ۱۷۴)*  
> - [`../grade-12__g12-1-1_to_g12-3-2.md`](../grade-12__g12-1-1_to_g12-3-2.md) *(خطوط ۱۰ تا ۱۴۸)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** تکمیل ۱۰۰٪ پایه دهم (`۱۱ / ۱۱` در `vision-one`)، تکمیل ۱۰۰٪ پایه یازدهم (`۹ / ۹` در `grade-11` — جمعاً `۲۰` مبحث ثبت‌شده)، موتور تمرین تطبیقی آفلاین، فایل تفکیک‌شدهٔ `retrieval-target-types.ts`، دیسپچر پیشوندی `retrieval-dispatch.ts`، بشکه‌های کتاب‌محور `topics/*-topics.ts`، استور چندکتابی `practiceProgressByBook[bookId][lessonId]` و بازطراحی کامل UX/پداگوژی استودیو گرامر (`۶ / ۶` فاز تکمیل‌شده)  
> **وضعیت اجرا:** تکمیل شد ✅ (`۴ / ۴` قدم تکمیل‌شده — نخستین مبحث پایه دوازدهم `۱ / ۹`، بیست‌ویکمین مبحث کل سیستم)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور + ماژول واژگان‌نامه و تحلیلگر خالص مجهول (`passive-voice.ts`):**
   - هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
   - یک ماژول تحلیلگر خالصِ آفلاین (`src/lib/grammar-practice/passive-voice.ts` با سقف `≤ ۱۵۵` خط) به‌عنوان منبع حقیقت واحد ساخته می‌شود شامل:
     - **فهرست پاک‌سازی‌شدهٔ ۲۸ فعل لازم/ناگذر واقعیِ جدول ص ۲۷ منبع** (`src/data/grade-12/grammar.ts` خطوط ۱۳۱–۱۴۲ — با حذف صریح `understand` و تکرار `die`):
       `arrive, occur, happen, sleep, laugh, come, sit, stand, walk, fall, remain, seem, belong, take place, cough, die, live, cry, wait, talk, smile, rain, snow, appear, disappear, last, rise, exist` همراه با شکل سوم/گذشتهٔ آن‌ها (`happened, occurred, taken place, arrived, died, appeared, disappeared, fallen, risen, slept, sat, stood, belonged, lasted, existed, remained, seemed, coughed, laughed, cried, lived, walked, talked, smiled, waited, rained, snowed, come`).
     - **فهرست کامل ۱۶ فعل دومفعولی ص ۳۵ منبع** (`src/data/grade-12/grammar.ts` خطوط ۴۳۲–۴۳۹):
       `ask, teach, get, bring, give, promise, borrow, tell, buy, make, offer, cook, lend, show, send, pay`.
     - **جدول تطابق ضمایر فاعلی/مفعولی و افعال بی‌قاعدهٔ پرتکرار منبع:**
       - ضمایر: `I ↔ me`, `you ↔ you`, `he ↔ him`, `she ↔ her`, `it ↔ it`, `we ↔ us`, `they ↔ them`.
       - افعال بی‌قاعدهٔ پرتکرار منبع و تست‌ها: `write/written`, `see/seen`, `break/broken`, `eat/eaten`, `take/taken`, `give/given`, `teach/taught`, `meet/met`, `make/made`, `build/built`, `find/found`, `buy/bought`, `send/sent`, `speak/spoken`, `do/done`, `learn/learnt|learned`, `lose/lost`, `leave/left`, `drive/driven`, `know/known`, `read/read`, `tell/told`, `show/shown`, `pay/paid`.
     - **توابع خالص تشخیص خطا و ارزیابی ساختاری:**
       - `detectIntransitivePassivized(text)`: تشخیص `be (am/is/are/was/were/be/been/being) + P.P.` همراه با هر یک از ۲۸ فعل لازم (`was happened`, `is occurred`, `was taken place`, `was died`, `was arrived`, `were disappeared`, `was appeared`, `was fallen`, `is belonged`) با تضمین مطلق `!INTRANSITIVE_VERBS.has("understand")`.
       - `detectMissingBeBeingBeen(text)`: تشخیص حذف جزء میانی `be / being / been` پس از `will / modal / going to` (`will cleaned`, `should sent`, `is going to bought`)، در استمراری مجهول (`is cleaning right now` برای فاعل غیرجاندار یا `was make`) و در کامل مجهول (`has used`, `had eaten` در بافت مجهول).
       - `detectPassivePronounCaseError(text)`: تشخیص ضمیر مفعولی در جایگاه نائب فاعل ابتدای جمله (`Him was seen`, `Her was called`, `Them were forced`, `Me was given`, `Us were told`) یا ضمیر فاعلی پس از `by` (`by he`, `by she`, `by they`, `by I`, `by we`).
       - `detectByInsteadOfWithInstrument(text)`: تشخیص `covered by snow / filled by smoke / covered by water / filled by water` به‌جای `with` در بافت‌های پوششی و ابزاری منبع.
       - `detectQuestionMovesTwoAux(text)`: تشخیص انتقال بیش از یک فعل کمکی پیش از فاعل در سؤالی مجهول (`Have been their names`, `Has been the bridge`, `Will be the letter`, `Are being the monkeys`, `Were being the windows`, `Should be the parents`).
       - `detectPassiveFollowedByVingError(text)`: تشخیص آوردن `V-ing` به‌جای `to + V1` پس از ساختار مجهول (`were forced leaving`, `was expected continuing`, `was made studying` — نکتهٔ ۶ منبع).
       - `detectValidPassiveByAxis(text, axis)`: اعتبارسنجی آفلاین ساختار صحیح مجهول در هر ۳ محور بازیابی (زمان‌های هشت‌گانه/استمراری/کامل/ناقص، جملهٔ معلومِ فعل لازم بدون مجهول‌سازی، و ساختارهای ویژهٔ `being + P.P. / to be + P.P. / Passive + to V1 / Let ... be P.P. / mustn't be P.P. / By whom / Who was ...`).

2. **دست‌نخوردگی کامل منابع پایه دوازدهم + حفاظت آموزشی از ۴ اشکال مستند منبع + پوشش ۱۵ تست واقعی:**
   - فایل‌های `src/data/grade-12/grammar.ts` (خطوط ۳۴–۴۸۳)، `src/data/grade-12/questions-lesson-1.ts` و `src/data/grade-12/questions-comprehensive.ts` به هیچ وجه تغییر داده نمی‌شوند.
   - **حفاظت آموزشی صریح در برابر ۴ اشکال عینی منبع (`src/data/grade-12/grammar.ts` خطوط ۱۳۵–۱۴۰ و ۳۴۸–۳۵۱) بدون دست‌کاری فایل داده:**
     1. **خط ۱۳۵ (`understand` در جدول افعال لازم):** فعل `understand` متعدی است و مجهول می‌شود (`The lesson was understood`). این فعل مطلقاً وارد فهرست `INTRANSITIVE_VERBS` یا هیچ تست «فعل لازم» نمی‌شود و تست واحد صراحتاً عدم وجود آن را قفل می‌کند.
     2. **خطوط ۱۳۶–۱۳۷ (تکرار `die`):** تنها یک بار به‌صورت یکتا در `INTRANSITIVE_VERBS` ثبت می‌شود.
     3. **خط ۱۳۶ (غلط تایپی OCR «شفه کردن» برای `cough`):** در تمام راهنماها و متون فارسی منحصراً املای درست «سرفه کردن» به کار می‌رود.
     4. **خطوط ۳۴۸–۳۵۱ (برچسب اشتباه «جمله معلوم» برای `The window was broken yesterday.` و `The letter will be typed tomorrow.`):** در مثال‌ها و تمرین‌های `g12-1-1` به‌درستی با برچسب «مجهول مثبت» در برابر «مجهول منفی» ارائه می‌شوند.
     - *(یادداشت ممیزی تست L50 در `questions-lesson-1.ts` خط ۵۰: به‌علت وجود ضمیر زائد چاپی `understand it` در صورت تست، این تست در تمرین‌های `origin: "textbook"` وارد نمی‌شود و به‌جای آن از تست‌های کاملاً پاکیزهٔ منبع استفاده می‌گردد.)*
   - **پوشش هدفمند بانک تست واقعی منبع (`۱۵` تست گرامری مستقیم در `grade-12` — ممیزی عینی خطوط):**
     1. `QUESTIONS_COMPREHENSIVE` خط ۴۱ (امتحان نهایی شهریور ۱۴۰۱ — حال ساده): `English ________ in many countries.` ← `is spoken`.
     2. `QUESTIONS_LESSON_1` خط ۴۳ (کنکوری — گذشته ساده): `The house is very old. It ________ over 100 years ago.` ← `was built`.
     3. `QUESTIONS_LESSON_1` خط ۴۴ (کنکوری — گذشته استمراری): `The coffee ________ when I walked into the kitchen.` ← `was being made`.
     4. `QUESTIONS_LESSON_1` خط ۴۵ (کنکوری — فعل ناقص `should`): `Hurry up! This information should ________ to Mary and her family as soon as possible.` ← `be sent`.
     5. `QUESTIONS_LESSON_1` خط ۴۶ (کنکوری — مطابقت نائب فاعل جمع در گذشته ساده): `In the 20th century, advances ________ in the study of much older American civilizations.` ← `were made`.
     6. `QUESTIONS_LESSON_1` خط ۴۷ (کنکوری — گذشته کامل با `before`): `All the food ________ before we got to the picnic.` ← `had been eaten`.
     7. `QUESTIONS_LESSON_1` خط ۴۸ (کنکوری — حال کامل جمع با `during the last five years`): `Many apartments ________ for the poor employees during the last five years.` ← `have been built`.
     8. `QUESTIONS_LESSON_1` خط ۵۱ (کنکوری — گذشته استمراری در جملهٔ مرکب): `I was talking to my friend about an important issue and I didn't realize that our conversation ________.` ← `was being recorded`.
     9. `QUESTIONS_LESSON_1` خط ۵۲ (کنکوری — تشخیص معلوم در برابر مجهول): `I ________ him to drive more slowly, but he didn't take any notice.` ← `asked`.
     10. `QUESTIONS_LESSON_1` خط ۵۳ (کنکوری — مجهول فعل دومفعولی با نائب فاعل شخصی): `His piano playing has greatly improved since he ________ regular practice.` ← `was given`.
     11. `QUESTIONS_LESSON_1` خط ۵۴ (کنکوری — نکتهٔ ۶ `Passive + to V1`): `This trend ________ to continue in this century - but so far, population growth has not brought wealth with it.` ← `is expected`.
     12. `QUESTIONS_COMPREHENSIVE` خط ۳۰ (امتحان نهایی خرداد ۱۴۰۱ — حال کامل مفرد): `This book ________ into countless languages including German, English and French.` ← `has been translated`.
     13. `QUESTIONS_COMPREHENSIVE` خط ۳۱ (امتحان نهایی خرداد ۱۴۰۱ — فعل ناقص `should`): `Something ________ about global warming, or some types of animals will die out.` ← `should be done`.
     - *(بعلاوه پوشش تکمیلی مثال‌های کلیدی `grammar.ts` خطوط ۸۴–۴۸۰ شامل `The dishes are being washed...`، `He was seen in the park yesterday (by them).`، `The yard was covered with snow.`، `Have their names just been added on this list?`، `The dinner was rapidly eaten last night.`، `I like being taken to the zoo...`، `My father wanted the letter to be posted...`، `They were forced to leave...`، `He is looking forward to being sent...`، `He was given the book / The book was given to him`، `Let the door be opened.` / `This door mustn't be opened.`، `By whom was English taught...?` / `Who was met...?` و `got lost` با `origin: "textbook"` در برابر ۳ مثال تکمیلی سند بالادستی با `origin: "supplementary"`.)*
   - **قواعد پذیرش انعطاف‌پذیر پاسخ‌ها (`Equivalence Rules`) برای جلوگیری از رد ناعادلانهٔ پاسخ درست:**
     - اختیاری بودن `(by + agent)` در سؤالات تبدیلی (`He was seen in the park yesterday` و `He was seen in the park yesterday by them` هر دو پذیرفته شوند).
     - پذیرش مخفف‌های استاندارد (`isn't`, `wasn't`, `won't be`, `hasn't been`, `hadn't been`, `mustn't be`) کنار شکل کامل (`is not`, `was not`, `will not be`, `must not be`).
     - پذیرش هر دو جایگاه معتبر قید حالت (پیش از `P.P.` مانند `was rapidly eaten` و پس از `P.P.` مانند `was eaten rapidly`).
     - پذیرش هر دو صورت معتبر مجهول برای افعال دومفعولی (`He was given the book` و `The book was given to him` یا `I was sent an email` و `An email was sent to me`).
     - تفکیک دقیق خطای گرامری هدفمند از لغزش تایپی ساده (`spelling-mistake`) در تمرین‌های `fill-blank` (مثلاً `are being cleand` → `spelling-mistake` در برابر `are cleaned` / `is being cleaned` → کد خطای گرامری دقیق).

3. **بهره‌برداری بدون تغییر از زیرساخت UI بازطراحی‌شده (Zero UI Churn) + خلوص ۱۰۰٪ LTR بدون سرریز:**
   - هیچ تغییری در `src/components/book/grammar/*` یا `src/lib/grammar-practice/normalizer.ts` انجام نمی‌شود؛ هر دو چرخهٔ ۶مرحله‌ای مورد ویژه روی `SpecialCaseCycle` و کارت بازآموزی ۳شاخه‌ای + جدول ۴سطری روی `RemediationCard` به‌طور خودکار رندر می‌شوند.
   - تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn` و `rightFormulaEn` در `g12-1-1-rules.ts` منحصراً انگلیسی/ASCII و دارای جداسازهای قابل شکستن (کاما-فاصله / `|`) خواهند بود تا سرریز افقی تمام کادرهای LTR در دسکتاپ و موبایل دقیقاً `0px` باشد.

4. **پوشش کامل هر ۶ کد خطای سند بالادستی با نردبان ۳پله‌ای:**
   - `g12-1-1-intransitive-passivized` (`ERR_G12_PASS_INTRANSITIVE_PASSIVIZED`): مجهول کردن افعال لازم (`was happened`, `is occurred`, `was arrived`, `was died`, `was disappeared`, `was taken place`).
   - `g12-1-1-missing-be-being-been` (`ERR_G12_PASS_MISSING_BE_OR_BEING_BEEN`): حذف جزء میانی `be / being / been` در زمان‌های استمراری، کامل، آینده و افعال ناقص (`are cleaned right now`, `will cleaned`, `should sent`, `has used`, `had eaten`).
   - `g12-1-1-aux-agreement-old-subject` (`ERR_G12_PASS_AUX_AGREEMENT_OLD_SUBJECT`): تطبیق فعل کمکی با فاعل جملهٔ معلوم به‌جای نائب فاعل جدید (`The windows was being cleaned`, `advances was made`, `Many apartments has been built`).
   - `g12-1-1-pronoun-case-error` (`ERR_G12_PASS_PRONOUN_CASE_ERROR`): تغییر ندادن حالت ضمیر هنگام جابه‌جایی (`Him was seen`, `by they`, `by he`, `Them were forced`).
   - `g12-1-1-by-instead-of-with-instrument` (`ERR_G12_PASS_BY_INSTEAD_OF_WITH_INSTRUMENT`): کاربرد `by` به‌جای `with` برای عامل غیرانسان/پوشش/ابزار (`The yard was covered by snow`).
   - `g12-1-1-question-moves-two-aux` (`ERR_G12_PASS_QUESTION_MOVES_TWO_AUX`): جابه‌جایی بیش از یک فعل کمکی پیش از فاعل در سؤالی مجهول (`Have been their names added?`, `Are being the monkeys studied?`).

5. **مقیاس‌پذیری تمیز رجیستری و دیسپچر برای کل پایه دوازدهم (`≤ ۱۹۰` خط خام و حفظ تمامی سقف‌های گارد پایه ۱۱):**
   - **`retrieval-target-types.ts` (ویرایش کمینه: افزودن ۱ سطر برای ۳ حالت `g12-1-1-*` → `28 ≤ 35` خط):** `module-types.ts` کاملاً **دست‌نخورده روی `93 ≤ 110` خط** باقی می‌ماند.
   - **`retrieval-grade-12.ts` (ایجاد، `≤ ۳۵` خط — هم‌الگوی `retrieval-grade-11.ts`):** زیردیسپچر کتاب‌محور پایه دوازدهم (`g12-1-1` تا `g12-3-2`) تا برای ۸ مبحث بعدی پایه دوازدهم دیگر هیچ تغییری در `retrieval-dispatch.ts` لازم نباشد.
   - **`retrieval-dispatch.ts` (ویرایش کمینه + فشرده‌سازی کامنت سرآغاز از ۴ خط به ۱ خط → `42 ≤ 45` خط):** افزودن `checkGrade12RetrievalSentence` و پیشوند `"g12-"` با حفظ کامل سقف سخت `≤ ۴۵` خط گارد پایه یازدهم!
   - **`topics/grade-12-topics.ts` (ایجاد، `≤ ۱۵` خط — هم‌الگوی `grade-11-topics.ts`):** بشکهٔ تجمیع مباحث پایه دوازدهم تا `registry.ts` فقط ۱ بار برای کل کتاب پایه ۱۲ رشد کند (`40 → 41 ≤ 50` خط).
   - **تفکیک تمیز ۱۰ تمرین اصلی به ۲ فایل زیر سقف (`g12-1-1-items-core.ts` با ۵ تمرین `q1..q5` ≤ ۱۴۵ خط و `g12-1-1-items-advanced.ts` با ۵ تمرین `q6..q10` ≤ ۱۴۵ خط):** با این تفکیک، هم معیار پایان دقیق سند بالادستی (**`minCorrect: 8` از `۱۰` سؤال = ۸۰٪ دقت + پوشش تضمین‌شدهٔ ۲ سؤال فعل لازم و ۲ سؤال مجهول استمراری/کامل**) بدون فشار آوردن به سقف خطوط محقق می‌شود و هم هیچ فایلی به `190` خط نزدیک نمی‌شود.
   - **`retrieval-checker.ts` (`159 ≤ 175`) و `src/lib/grammar-studio-upgrade.test.ts` (دقیقاً `185` خط)** کاملاً دست‌نخورده می‌مانند.

6. **نقطهٔ آغاز پایه دوازدهم (`۱ / ۹`) و انتقال ایزولاسیون مبحث ثبت‌نشده به `grade-12:g12-1-2`:**
   - با ثبت `grade-12:g12-1-1` (بیست‌ویکمین مبحث ثبت‌شده: `۱۱` پایه دهم + `۹` پایه یازدهم + `۱` پایه دوازدهم)، آزمون ایزولاسیون مبحث ثبت‌نشده در **۲۱ فایل تست پیشین** (`v1-r1.test.ts..v1-l4-g3.test.ts` [۱۱ فایل] + `g11-1-1.test.ts..g11-3-3.test.ts` [۹ فایل] + `grade-11-studio-guard.test.ts` [خط ۱۶]) از `("grade-12", "g12-1-1")` به مبحث بعدی درس ۱ پایه دوازدهم یعنی **`("grade-12", "g12-1-2")`** (`Tag Questions`) منتقل می‌گردد.
   - گارد اختصاصی پایه دوازدهم در فایل جدید `src/lib/grammar-practice/__tests__/grade-12-studio-guard.test.ts` (`≤ ۱۳۰` خط) ایجاد می‌شود تا استقلال `practiceProgressByBook["grade-12"]["g12-1-1"]` از `vision-one`، `grade-11` و `completedByBook["grade-12"]` و نیز سقف خطوط تمام فایل‌های جدید را قفل کند.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types.ts                              (قدم ۱ — ویرایش کمینه: افزودن ۳ حالت g12-1-1-*؛ 28 ≤ 35 خط؛ module-types.ts دست‌نخورده روی 93 خط)
    ├── passive-voice.ts                                       (قدم ۱ — ایجاد: واژگان‌نامهٔ خالص ۲۸ فعل لازم بدون understand، ۱۶ فعل دومفعولی، ضمایر، P.P. بی‌قاعده و توابع تشخیص ۶ خطا؛ ≤ 155 خط)
    ├── retrieval-passive-voice.ts                             (قدم ۱ — ایجاد: بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی g12-1-1 با ۹ چک ساختاری؛ ≤ 165 خط)
    ├── retrieval-grade-12.ts                                  (قدم ۱ — ایجاد: زیردیسپچر کتاب‌محور پایه دوازدهم g12-1-1..g12-3-2؛ ≤ 35 خط)
    ├── retrieval-dispatch.ts                                  (قدم ۱ — ویرایش کمینه: فشرده‌سازی کامنت + ثبت پیشوند "g12-"؛ 42 ≤ 45 خط؛ retrieval-checker.ts دست‌نخورده روی 159 خط)
    ├── registry.ts                                            (قدم ۲ — ویرایش کمینه: افزودن GRADE_12_TOPICS کنار VISION_ONE_TOPICS و GRADE_11_TOPICS؛ 41 ≤ 50 خط)
    ├── topics/
    │   ├── grade-12-topics.ts                                 (قدم ۲ — ایجاد: بشکهٔ تجمیع مباحث پایه دوازدهم GRADE_12_TOPICS با G12_1_1_TOPIC؛ ≤ 15 خط)
    │   ├── g12-1-1-special-case-intransitive-nonfinite.ts     (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه ۱ — خط قرمز افعال لازم + with/by + being P.P. / to be P.P. / Passive + to V1؛ ≤ 145 خط)
    │   ├── g12-1-1-special-case-ditransitive-imp-who.ts       (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه ۲ — افعال دومفعولی ۱۶گانه + امری Let/mustn't + Who→By whom / Whom→Who + get P.P.؛ ≤ 145 خط)
    │   ├── g12-1-1-rules.ts                                   (قدم ۲ — ایجاد: ۶ کد خطای g12-1-1 با نردبان ۳پله‌ای، نقشهٔ ۳شاخه‌ای و جدول تقابلی ۴سطری خالص LTR قابل‌شکست؛ ≤ 165 خط)
    │   ├── g12-1-1-items-core.ts                              (قدم ۲ — ایجاد: ۵ تمرین اصلی q1..q5 در ۳ قالب — زمان‌های پایه/استمراری/کامل/ناقص + مطابقت نائب فاعل + تبدیل ضمیر؛ ≤ 145 خط)
    │   ├── g12-1-1-items-advanced.ts                          (قدم ۲ — ایجاد: ۵ تمرین اصلی q6..q10 در ۳ قالب — ۲ تلهٔ فعل لازم، with/by، سؤالی تک‌کمکی، Passive+to V1 / being P.P. + استدلال/اطمینان؛ ≤ 145 خط)
    │   ├── g12-1-1-extra-items.ts                             (قدم ۲ — ایجاد: ۲ تمرین تقویتی (ماتریس ۸ زمان + ۵ فعل لازم کنکور) + ۲ تمرین انتقالی (دومفعولی دوجوابی + By whom/معلوم vs مجهول)؛ ≤ 125 خط)
    │   └── g12-1-1.ts                                         (قدم ۲ — ایجاد: متادیتا، تشخیصی ۳سؤالی، مثال‌های عینی منبع + ۳ تکمیلی، مسیر نرم، بازیابی ۳بخشی، معیار ۸ از ۱۰؛ ≤ 175 خط)
    └── __tests__/
        ├── passive-voice-retrieval.test.ts                    (قدم ۱ — ایجاد: تست ۲۸ فعل لازم و عدم وجود understand، تشخیص ۶ خطا، ۳ محور بازیابی g12-1-1، سازگاری با پایه ۱۰/۱۱ و سقف خطوط؛ ≤ 165 خط)
        ├── g12-1-1.test.ts                                    (قدم ۲ — ایجاد: تست رجیستری ۲۱ مبحث، پوشش تست‌های واقعی منبع، حفاظت ۴ اشکال منبع، ۶ کد خطا، دوجوابی‌ها، ۲ چرخهٔ ۶مرحله‌ای، LTR خالص و سقف خطوط؛ ≤ 185 خط)
        ├── v1-r1.test.ts .. g11-3-3.test.ts (۲۰ فایل)         (قدم ۲ — ویرایش کمینه: انتقال آزمون مبحث ثبت‌نشده از grade-12:g12-1-1 به grade-12:g12-1-2)
        ├── grade-11-studio-guard.test.ts                      (قدم ۳ — ویرایش کمینه در خط ۱۶: انتقال مبحث ثبت‌نشده از grade-12:g12-1-1 به grade-12:g12-1-2؛ ≤ 165 خط)
        └── grade-12-studio-guard.test.ts                      (قدم ۳ — ایجاد: گارد استقلال استور grade-12:g12-1-1 از vision-one، grade-11 و completedByBook + دروازهٔ سقف خطوط پایه ۱۲؛ ≤ 130 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | واژگان‌نامهٔ خالص `passive-voice.ts`، بررسی‌کنندهٔ بازیابی ۳بخشی `retrieval-passive-voice.ts` و زیردیسپچر کتاب‌محور `retrieval-grade-12.ts` | Domain / Pure Logic | `retrieval-target-types.ts` (`28 ≤ 35`)، `passive-voice.ts` (`133 ≤ 155`)، `retrieval-passive-voice.ts` (`141 ≤ 165`)، `retrieval-grade-12.ts` (`19 ≤ 35`)، `retrieval-dispatch.ts` (`42 ≤ 45`) + تست واحد (`117 ≤ 165`) | زیرساخت پایه ۱۰ و ۱۱ | تکمیل شد ✅ |
| **قدم ۲** | بستهٔ محتوای `grade-12:g12-1-1` (۶ کد خطا، ۲ چرخهٔ ۶مرحله‌ای، ۱۰ تمرین اصلی + ۴ تقویتی/انتقالی، حفاظت ۴ اشکال منبع، جدول ۴سطری LTR) و ثبت کتاب‌محور در `grade-12-topics.ts` و `registry.ts` | Content / Registry | ۷ فایل `g12-1-1*.ts` (`140, 139, 138, 106, 123, 107, 151`)، `grade-12-topics.ts` (`7 ≤ 15`)، `registry.ts` (`42 ≤ 50`)، `g12-1-1.test.ts` (`181 ≤ 185`) + انتقال ۲۰ تست قبلی به `grade-12:g12-1-2` | قدم ۱ | تکمیل شد ✅ |
| **قدم ۳** | ایجاد گارد استقلال استور پایه دوازدهم (`grade-12-studio-guard.test.ts`) و به‌روزرسانی خط ۱۶ گارد پایه یازدهم (بدون تغییر UI) | Integration / Guard | `grade-12-studio-guard.test.ts` (`99 ≤ 130`) + ویرایش کمینهٔ `grade-11-studio-guard.test.ts` (`137 ≤ 165`؛ انتقال ایزولاسیون به `grade-12:g12-1-2`، قفل `grammar-studio-upgrade.test.ts === 185`) | قدم ۱ و ۲ | تکمیل شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (نمای گرامر + تب گرامر درس ۱ پایه دوازدهم، روشن/تیره/موبایل) و به‌روزرسانی سند جامع | QA / Verification | ممیزی زنده روی `#grammar-g12-1-1`، تأیید ایزولاسیون `#grammar-g12-1-2`، RTL/LTR خالص با سرریز `0px`، Typecheck/Lint/Tests (`238 / 238`) و تیک زدن ردیف `g12-1-1` در سند جامع | قدم ۳ | تکمیل شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** واژگان‌نامهٔ معلوم/مجهول، بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی و زیردیسپچر پایه دوازدهم (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای `grade-12:g12-1-1` و ثبت مقیاس‌پذیر در رجیستری پایه دوازدهم (`Content & Registry`)
- [x] **قدم ۳:** گارد استقلال استور پایه دوازدهم و دروازهٔ سقف خطوط (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: واژگان‌نامهٔ معلوم/مجهول، بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی و زیردیسپچر پایه دوازدهم (`Domain Extensions`)

**هدف:** ساخت منبع حقیقت واحد و خالص آفلاین (`passive-voice.ts`) برای ۲۸ فعل لازم جدول ص ۲۷ (با حذف `understand` و تکرار `die`)، ۱۶ فعل دومفعولی ص ۳۵، جدول ضمایر فاعلی/مفعولی، افعال بی‌قاعدهٔ پرتکرار و توابع تشخیص هر ۶ کد خطای سند بالادستی؛ پیاده‌سازی بررسی‌کنندهٔ بازیابی ۳بخشی `retrieval-passive-voice.ts`؛ و ایجاد زیردیسپچر کتاب‌محور `retrieval-grade-12.ts` با اتصال کمینه به `retrieval-dispatch.ts` (`≤ ۴۵` خط) و `retrieval-target-types.ts` (`≤ ۳۵` خط) بدون هیچ تغییری در `module-types.ts` یا `retrieval-checker.ts`.

**فایل‌های ایجاد و ویرایش (هر فایل با سقف `≤ ۱۹۰` خط):**
- [ ] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-target-types.ts` *(سقف سخت ≤ ۳۵ خط؛ هدف: `28` خط؛ `module-types.ts` دست‌نخورده روی `93` خط)*
  - افزودن یک سطر با ۳ حالت جدید به `RetrievalTargetTense`:
    - `"g12-1-1-tense-passive"` (جملهٔ مجهول در زمان‌های استمراری، کامل یا فعل ناقص: `is/are/was/were being + P.P.`، `has/have/had been + P.P.` یا `modal + be + P.P.`)
    - `"g12-1-1-intransitive-active"` (جملهٔ صحیح معلوم با یکی از افعال لازم پرتکرار کنکور مانند `happen, occur, take place, arrive, die, appear, disappear` بدون مجهول‌سازی نادرست)
    - `"g12-1-1-special-passive"` (جملهٔ مجهول پیشرفته از نکات ۱ تا ۱۰ منبع: سؤالی تک‌کمکی، `with` غیرانسان، `being + P.P.`، `to be + P.P.`، `Passive + to V1`، دومفعولی، امری `Let ... be P.P. / mustn't be P.P.` یا `By whom / Who was ...`)
- [ ] **ایجاد:** `src/lib/grammar-practice/passive-voice.ts` *(سقف ≤ ۱۵۵ خط؛ Pure TS بدون React/DOM)*
  - صادرات `INTRANSITIVE_VERBS_28` (فهرست یکتای ۲۸ فعل لازم ص ۲۷ بدون `understand`)، `INTRANSITIVE_FORMS` (شکل‌های صرف‌شده/P.P.)، `DITRANSITIVE_VERBS_16`، `PRONOUN_SUBJECT_TO_OBJECT`، `COMMON_IRREGULAR_PP` و توابع خالص:
    - `detectIntransitivePassivized(text)`
    - `detectMissingBeBeingBeen(text)`
    - `detectPassivePronounCaseError(text)`
    - `detectByInsteadOfWithInstrument(text)`
    - `detectQuestionMovesTwoAux(text)`
    - `detectPassiveFollowedByVingError(text)`
    - `detectValidPassiveSentence(text, axis)`
- [ ] **ایجاد:** `src/lib/grammar-practice/retrieval-passive-voice.ts` *(سقف ≤ ۱۶۵ خط؛ Pure TS بدون React/DOM)*
  - پیاده‌سازی `checkPassiveVoiceRetrievalSentence(sentence, lower, field, disclaimerFa)` با ۳ محور و ۹ چک ساختاری آفلاین:
    1. **`g12-1-1-tense-passive`:** (۱) وجود ساختار کامل مجهول مرکب (`being + P.P.`، `been + P.P.` یا `will/modal/going to + be + P.P.`)؛ (۲) نبود خطای حذف جزء میانی، ضمیر غلط یا مجهول‌سازی فعل لازم؛ (۳) جملهٔ کامل انگلیسی با دست‌کم ۴ واژه.
    2. **`g12-1-1-intransitive-active`:** (۱) وجود یکی از افعال لازم جدول ص ۲۷ در شکل معلوم (`happened, occurred, took place, arrived, died, appeared, disappeared, fell, rose, seemed, belonged, ...`)؛ (۲) نبود هرگونه ساختار مجهول غلط (`was happened / is occurred / was died / ...`)؛ (۳) جملهٔ کامل انگلیسی با بافت زمانی یا مکانی روشن (دست‌کم ۴ واژه).
    3. **`g12-1-1-special-passive`:** (۱) وجود یکی از ساختارهای ویژهٔ منبع (سؤالی تک‌کمکی مجهول، `covered/filled with`، `being + P.P.`، `to be + P.P.`، `be + P.P. + to V1`، امری `Let ... be + P.P.` / `mustn't be + P.P.` یا `By whom + aux ... + P.P.`)؛ (۲) نبود جابه‌جایی دو کمکی در سؤالی، نبود `by` اشتباه در `covered by snow`، نبود `Passive + V-ing` و نبود خطای ضمیر؛ (۳) جملهٔ کامل انگلیسی (دست‌کم ۴ واژه).
- [ ] **ایجاد:** `src/lib/grammar-practice/retrieval-grade-12.ts` *(سقف ≤ ۳۵ خط؛ Pure TS بدون React/DOM)*
  - زیردیسپچر کتاب‌محور پایه دوازدهم هم‌الگوی `retrieval-grade-11.ts` با جدول `GRADE_12_CHECKERS` شامل `["g12-1-1-", checkPassiveVoiceRetrievalSentence]`.
- [ ] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-dispatch.ts` *(سقف سخت ≤ ۴۵ خط؛ هدف: `42` خط)*
  - فشرده‌سازی کامنت سرآغاز ۴خطی به ۱ خط + ایمپورت `checkGrade12RetrievalSentence` و افزودن `["g12-", checkGrade12RetrievalSentence]` به `PREFIX_CHECKERS`.
- [ ] **ایجاد:** `src/lib/grammar-practice/__tests__/passive-voice-retrieval.test.ts` *(سقف ≤ ۱۶۵ خط)*
  - آزمون کامل ۲۸ فعل لازم و قفل صریح `!INTRANSITIVE_VERBS_28.has("understand")` و یکتابودن `die`؛ آزمون تشخیص دقیق هر ۶ الگو (`was happened`, `will cleaned`, `Him was seen by they`, `covered by snow`, `Have been their names added?`, `were forced leaving`) در برابر جملات صحیح (`The lesson was understood`, `The accident happened last night`, `The dishes are being washed`, `This car has been used since 1998`, `The yard was covered with snow`, `Have their names just been added?`, `Let the door be opened`, `By whom was English taught?`)؛ آزمون هر ۳ محور بازیابی `g12-1-1`؛ حفظ سازگاری با `g11-3-3` و پایه دهم؛ و کنترل سقف خطوط و نبود ایمپورت React/DOM.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین + `passive-voice-retrieval.test.ts` ۱۰۰٪ سبز (`0 fail`) هستند.
- [x] `tsc --noEmit` و `eslint` روی فایل‌های جدید و ویرایش‌شده با `0` خطا و `0` هشدار عبور کردند.
- [x] `retrieval-target-types.ts` (`28 ≤ 35`)، `retrieval-dispatch.ts` (`42 ≤ 45`)، `retrieval-grade-12.ts` (`19 ≤ 35`)، `passive-voice.ts` (`133 ≤ 155`) و `retrieval-passive-voice.ts` (`141 ≤ 165`) زیر سقف بوده و `module-types.ts` (`93`) و `retrieval-checker.ts` (`159`) دست‌نخورده ماندند.

> **نتیجهٔ ممیزی قدم ۱ (`2026-12-10` — Domain Extensions برای `grade-12:g12-1-1`):**
> - **کنترل خطوط و خلوص Pure TS:** `retrieval-target-types.ts` (`28 ≤ 35`)، `passive-voice.ts` (`133 ≤ 155`)، `retrieval-passive-voice.ts` (`141 ≤ 165`)، `retrieval-grade-12.ts` (`19 ≤ 35`)، `retrieval-dispatch.ts` (`42 ≤ 45`) و `passive-voice-retrieval.test.ts` (`117 ≤ 165`) همگی فاقد ایمپورت React/DOM و زیر سقف مجاز؛ `module-types.ts` (`93`) و `retrieval-checker.ts` (`159`) بدون تغییر ماندند.
> - **پوشش منطقی و حفاظت منبع:** ۲۸ فعل لازم جدول ص ۲۷ با حذف صریح `understand` (`!INTRANSITIVE_VERBS_28.has("understand")`) و یکتاسازی `die`، ۱۶ فعل دومفعولی ص ۳۵، تشخیص هر ۶ الگوی خطا و هر ۳ محور بازیابی آفلاین (`9/9` چک سبز) در تست‌های واحد و `eslint` (`0` خطا) تأیید شدند.

---

### قدم ۲: بستهٔ محتوای `grade-12:g12-1-1` و ثبت مقیاس‌پذیر در رجیستری پایه دوازدهم (`Content & Registry`)

**هدف:** تدوین کامل بستهٔ آموزشی-تمرینی مبحث `[g12-1-1]` در ۷ فایل ماژولار (`≤ ۱۸۵` خط) با پوشش هر ۸ ساختار زمانی + `be going to` + افعال ناقص، خط قرمز ۲۸ فعل لازم، ۱۱ نکتهٔ کنکوری و تخصصی منبع، تست‌های واقعی `QUESTIONS_LESSON_1` و `QUESTIONS_COMPREHENSIVE`، حفاظت آموزشی ۴ اشکال مستند منبع، هر ۶ کد خطا، ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، کارت بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR، ثبت کتاب‌محور در `grade-12-topics.ts` و `registry.ts` (`41 ≤ 50`)، و انتقال آزمون ایزولاسیون ۲۰ فایل تست پیشین به `grade-12:g12-1-2`.

**فایل‌های ایجاد و ویرایش (هر فایل با سقف `≤ ۱۹۰` خط):**
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-1-special-case-intransitive-nonfinite.ts` *(سقف ≤ ۱۴۵ خط)*
  - چرخهٔ ۶مرحله‌ای مورد ویژه ۱ (`g12-1-1-sc-intransitive-and-nonfinite` — خطوط ۱۳۱–۱۴۲، ۱۶۹، ۳۶۸–۴۱۶ منبع):
    - گام ۱–۳: قاعدهٔ عمومی (`Object + be + P.P.`) ↔ استثناهای کلیدی کنکور: (الف) ۲۸ فعل لازم (`happen, occur, take place, arrive, die, appear, disappear, ...`) هرگز مجهول نمی‌شوند؛ (ب) برای عامل غیرانسان/پوشش از `with` استفاده می‌شود (`covered with snow`)؛ (ج) مجهول اسم مصدر و پس از حرف اضافه = `being + P.P.` (`like being taken`، `looking forward to being sent`)، مجهول مصدر با `to` = `to be + P.P.` (`wanted the letter to be posted`) و فعل بعد از هر ساختار مجهول همیشه `to + V1` است (`were forced to leave`).
    - گام ۴ (تشخیص — `mcq` برگرفته از سند بالادستی): انتخاب جملهٔ صحیح میان `A strange thing was occurred yesterday.` (← `g12-1-1-intransitive-passivized`)، `He is looking forward to being sent to Shiraz.` (✓) و `They were forced leaving the room.` (← `g12-1-1-missing-be-being-been`).
    - گام ۵ (راهنمای متمرکز): `occur` لازم است و مجهول نمی‌شود؛ بعد از ساختار مجهول (`were forced`) باید `to leave` بیاید؛ پس از حرف اضافهٔ `to` در `look forward to`، مجهول اسم مصدر (`being sent`) دقیقاً درست است.
    - گام ۶ (۳ تثبیت در بافت تازه):
      1. `g12-1-1-sc1-c1` (`mcq`): `I like ___ to the museum by my uncle, and the yard ___ snow.` ← `being taken / was covered with` (مقابل `to taking / was covered by` و `been taken / covered with`).
      2. `g12-1-1-sc1-c2` (`mcq`): `My father wanted the report ___ before noon, and the accident ___ at midnight.` ← `to be sent / happened` (تلفیق نکتهٔ ۵ و خط قرمز فعل لازم).
      3. `g12-1-1-sc1-c3` (`mcq`): `The students were forced ___ the hall early because the fire ___ suddenly.` ← `to leave / occurred` (تلفیق نکتهٔ ۶ و `occur` لازم).
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-1-special-case-ditransitive-imp-who.ts` *(سقف ≤ ۱۴۵ خط)*
  - چرخهٔ ۶مرحله‌ای مورد ویژه ۲ (`g12-1-1-sc-ditransitive-imp-who` — خطوط ۴۱۸–۴۸۰ منبع، نکات ۸ تا ۱۱ تخصصی):
    - گام ۱–۳: افعال دومفعولی ۱۶گانه (`give, tell, send, teach, offer, show, ...`) دو صورت مجهول معتبر دارند با اولویت مفعول شخصی (`He was given the book` = `The book was given to him`)؛ امری مثبت (`Let + obj + be + P.P.`) در برابر امری منفی (`mustn't be + P.P.`)؛ سؤالی `Who → By whom` در برابر `Whom → Who`؛ و یادآوری جایگزینی محاوره‌ای `get + P.P.` (`got lost`).
    - گام ۴ (تشخیص — `mcq`): تبدیل صحیح جملهٔ `Who taught English last year?` و `Don't open this door.` ← `By whom was English taught last year? / This door mustn't be opened.`
    - گام ۵ (راهنمای متمرکز): `Who` فاعلی به `By whom` تبدیل می‌شود (`Whom` مفعولی به `Who`)؛ امری مثبت با `Let ... be + P.P.` و امری منفی با `mustn't be + P.P.` ساخته می‌شود.
    - گام ۶ (۳ تثبیت در بافت تازه):
      1. `g12-1-1-sc2-c1` (`fill-blank` — تثبیت دوجوابی سند بالادستی): تبدیل `She sent me an email.` به مجهول با پذیرش هر دو صورت معتبر (`I was sent an email`, `I was sent an email by her`, `An email was sent to me`, `An email was sent to me by her`).
      2. `g12-1-1-sc2-c2` (`fill-blank` — تثبیت `Who → By whom` سند بالادستی): تبدیل `Who wrote this poem?` ← `By whom was this poem written?` (با پذیرش بدون علامت سؤال).
      3. `g12-1-1-sc2-c3` (`mcq`): `___ the door ___ before we leave, and remember that this gate ___ at night.` ← `Let / be locked / mustn't be opened`.
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-1-rules.ts` *(سقف ≤ ۱۶۵ خط؛ ۱۰۰٪ خالص LTR در فیلدهای `*En`)*
  - تعریف هر ۶ کد خطای سند بالادستی با نردبان ۳پله‌ای:
    1. `g12-1-1-intransitive-passivized`
    2. `g12-1-1-missing-be-being-been`
    3. `g12-1-1-aux-agreement-old-subject`
    4. `g12-1-1-pronoun-case-error`
    5. `g12-1-1-by-instead-of-with-instrument`
    6. `g12-1-1-question-moves-two-aux`
  - تعریف `G12_1_1_REMEDIATION` (`triggerAfterConsecutive: 2` — تمام فیلدهای `*En` خالص LTR با جداساز قابل شکستن):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری):**
      1. `۱. آزمون فعل لازم (خط قرمز)`: `happen, occur, take place, arrive, die -> Active ONLY` — مثال: `The accident happened last night.`
      2. `۲. زمان + شمار نائب فاعل (ماتریس ۸ زمان)`: `New Subject + be (tense) + P.P.` — مثال: `The windows are being cleaned.`
      3. `۳. نکات ویژه (سؤالی، ضمیر، with، being/to be)`: `1st Aux + Subj + ... | by him | covered with snow` — مثال: `Have their names been added?`
    - **`comparisonRows` (۴ سطر مقایسه‌ای خالص LTR — پوشش هر دو مسیر بازآموزی سند بالادستی):**
      1. ماتریس `to be` (ساده، استمراری، کامل، ناقص): `am/is/are, was/were + P.P. | be/being/been + P.P.` ↔ `NOT: will cleaned | is making (passive) | has used`
      2. ۵ فعل لازم پرتکرار کنکور (هرگز مجهول نمی‌شوند): `happen, occur, take place, arrive, die -> Active` ↔ `NOT: was happened | is occurred | was arrived | was died`
      3. سؤالی تک‌کمکی، ضمیر و `with` غیرانسان: `Have their names been added? | He ... by them | with snow` ↔ `NOT: Have been their names...? | Him ... by they | by snow`
      4. مجهول غیرشخصی و بعد از مجهول (نکات ۴ تا ۷): `like being taken | wanted ... to be posted | forced to leave` ↔ `NOT: like taking (passive) | forced leaving`
    - **`reinforcementItemIds`:** `["g12-1-1-ref-1", "g12-1-1-ref-2"]`.
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-1-items-core.ts` *(سقف ≤ ۱۴۵ خط — ۵ تمرین اصلی `q1..q5`)*
  - `g12-1-1-q1` (`easy` · `mcq` · `textbook` — `QUESTIONS_COMPREHENSIVE` خط ۴۱ عیناً): `English ________ in many countries.` ← `is spoken` (مجهول حال ساده و تشخیص معلوم/مجهول).
  - `g12-1-1-q2` (`easy` · `mcq` · `textbook` — `QUESTIONS_LESSON_1` خط ۴۳ عیناً): `The house is very old. It ________ over 100 years ago.` ← `was built` (مجهول گذشته ساده با `ago`).
  - `g12-1-1-q3` (`medium` · `mcq` · `textbook` — `QUESTIONS_LESSON_1` خط ۴۴ عیناً): `The coffee ________ when I walked into the kitchen.` ← `was being made` (مجهول گذشته استمراری؛ کشف `was make` و `has made` ← `g12-1-1-missing-be-being-been`).
  - `g12-1-1-q4` (`medium` · `mcq` · `textbook` — `QUESTIONS_LESSON_1` خطوط ۴۶ و ۴۸ با تمرکز بر مطابقت نائب فاعل جمع و حال کامل): `Many apartments ________ for the poor employees during the last five years.` ← `have been built` (با گزینه‌های `has been built` ← `g12-1-1-aux-agreement-old-subject`، `have built` ← `g12-1-1-missing-be-being-been` و `were building`).
  - `g12-1-1-q5` (`medium` · `fill-blank` · `textbook` — برگرفته از مثال خط ۱۲۲ منبع + `QUESTIONS_LESSON_1` خط ۴۵): تبدیل `They saw him in the park yesterday.` با جای‌خالی روی نائب فاعل و فعل (`___ (see) in the park yesterday.` یا تکمیل کامل با پذیرش `He was seen` و `He was seen in the park yesterday (by them)`؛ کشف `Him was seen` ← `g12-1-1-pronoun-case-error` و `He were seen` ← `g12-1-1-aux-agreement-old-subject` و لغزش تایپی `He was sen` ← `spelling-mistake`).
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-1-items-advanced.ts` *(سقف ≤ ۱۴۵ خط — ۵ تمرین اصلی `q6..q10`)*
  - `g12-1-1-q6` (`medium` · `mcq` · `textbook` — `QUESTIONS_LESSON_1` خط ۴۷ عیناً + `QUESTIONS_COMPREHENSIVE` خط ۳۱): `All the food ________ before we got to the picnic, so something ________ now.` ← `had been eaten / should be done` (گذشته کامل مجهول + فعل ناقص مجهول؛ کشف حذف `been / be` ← `g12-1-1-missing-be-being-been`).
  - `g12-1-1-q7` (`hard` · `mcq` · `supplementary` — تلهٔ شماره‌یک کنکور، فعل لازم ۱): `The terrible earthquake ________ at midnight, and two old bridges ________.` ← `happened / were destroyed` (`was happened / were destroyed` ← `g12-1-1-intransitive-passivized`، `happened / destroyed` ← `g12-1-1-missing-be-being-been`، `was happened / was destroyed`).
  - `g12-1-1-q8` (`hard` · `fill-blank` · `textbook` — مثال خط ۱۶۹ منبع + نکتهٔ ۳ قید حالت خط ۳۶۴): `The yard ___ (cover) snow, and the dinner ___ (rapidly / eat) last night.` یا جای‌خالی متمرکز `The yard ___ (cover / snow) last winter.` ← `was covered with snow` (کشف `was covered by snow` ← `g12-1-1-by-instead-of-with-instrument`، `were covered with snow` ← `g12-1-1-aux-agreement-old-subject`، `covered with snow` ← `g12-1-1-missing-be-being-been`؛ لغزش تایپی `was coverd with snow` ← `spelling-mistake`).
  - `g12-1-1-q9` (`hard` · `mcq` · `textbook` — پوشش مستقیم `QUESTIONS_LESSON_1` خط ۵۴ + تلهٔ فعل لازم ۲ `occur/arrive`): `This trend ________ to continue in this century, even though no problem ________ yet.` ← `is expected / has occurred` (`expects / has been occurred`، `is expected / has been occurred` ← `g12-1-1-intransitive-passivized`، `is expecting / has occurred`).
  - `g12-1-1-q10` (`hard` · `word-order` · `textbook` — مثال رسمی خط ۳۳۴ منبع، نکتهٔ ۱ سؤالی تک‌کمکی + **پرسش استدلال و اطمینان دقیق سند بالادستی**): مرتب‌سازی `Have their names just been added on this list?` با بانک واژه `["Have", "their names", "just been added", "on this list?"]` (کشف `Have been their names` ← `g12-1-1-question-moves-two-aux` و پذیرش بدون `?`) + پرسش استدلال: «برای ساخت این پاسخ کدام مراحل را چک کردی؟ (متعدی/لازم بودن فعل، زمان جمله، مفرد یا جمع بودن نائب فاعل، انتقال فقط اولین فعل کمکی یا نکتهٔ ویژه؟) میزان اطمینانت چقدر است؟».
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-1-extra-items.ts` *(سقف ≤ ۱۲۵ خط — ۲ تقویتی + ۲ انتقالی)*
  - ۲ تمرین تقویتی (مطابق ۲ چرخهٔ بازآموزی سند بالادستی):
    - `g12-1-1-ref-1` (`medium` · `mcq` · `textbook` — `QUESTIONS_LESSON_1` خط ۴۵ عیناً + `QUESTIONS_COMPREHENSIVE` خط ۳۰): `Hurry up! This information should ________ to Mary as soon as possible, because the book ________ into many languages.` ← `be sent / has been translated` (تطبیق قید زمان و ساختار با ماتریس ۸ زمان).
    - `g12-1-1-ref-2` (`medium` · `mcq` · `supplementary` — کارت «۵ فعل لازم پرتکرار کنکور: `happen, occur, take place, arrive, die`»): `Which sentence is grammatically correct?` ← `The ceremony took place yesterday and the guests arrived on time.` (مقابل `was taken place`، `were arrived` و `was died` ← `g12-1-1-intransitive-passivized`).
  - ۲ تمرین انتقالی:
    - `g12-1-1-tr-1` (`hard` · `mcq` · `textbook` — `QUESTIONS_LESSON_1` خط ۵۲ و ۵۳ عیناً): `I ________ him to drive more slowly, and his piano playing improved since he ________ regular practice.` ← `asked / was given` (تمایز معلوم و مجهول دومفعولی).
    - `g12-1-1-tr-2` (`hard` · `fill-blank` · `textbook` — مثال رسمی خط ۳۶۴ منبع با پذیرش هر دو جایگاه قید حالت و اختیاری بودن `by him`): بازنویسی مجهول `Behnam ate the dinner rapidly last night.` ← پذیرش `The dinner was rapidly eaten last night`, `The dinner was rapidly eaten last night by him`, `The dinner was rapidly eaten last night by Behnam`, `The dinner was eaten rapidly last night`, `The dinner was eaten rapidly last night by him`, `The dinner was eaten rapidly last night by Behnam`.
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g12-1-1.ts` *(سقف ≤ ۱۷۵ خط)*
  - `bookId: "grade-12"`, `lessonId: "g12-1-1"`, `lessonNumber: 1`.
  - **پیش‌نیازها:** `r1`, `r2`, `l1-g1`, `l3-g1`, `l4-g2`, `g11-2-1`, `g11-2-3`, `g11-3-3` (زمان‌ها، افعال ناقص، اسم مصدر و مصدر با `to`).
  - **بررسی تشخیصی ۳سؤالی آغازین دقیق سند بالادستی:**
    1. جملهٔ مقابل را مجهول کن: `They saw him in the park yesterday.` ← `He was seen in the park yesterday (by them).`
    2. کدام جمله از نظر گرامری **غلط** است؟ الف) `The accident happened last night.` / ب) `The accident was happened last night.` ← ب (`happen` فعل لازم است).
    3. جای خالی را تکمیل کن: `The windows ___ (clean) right now.` ← `are being cleaned`.
  - **مثال‌های عینی منبع (`origin: "textbook"` — پوشش ۸ زمان، `with`، سؤالی/منفی با برچسب اصلاح‌شدهٔ «مجهول مثبت/منفی»، قید حالت، نکات ۴ تا ۱۱) + ۳ مثال تکمیلی سند بالادستی (`origin: "supplementary"`):**
    - `The earthquake happened at midnight.` ✓ / `The earthquake was happened...` ✗
    - `Has the new bridge been built yet?`
    - `The report must be finished before Monday.`
  - **راهنمای ایمن مسیر ابهام (`ambiguousFallbackFa`):** ۳ پرسش کلیدی: (۱) آیا فعل جمله متعدی است یا جزو افعال لازم (`happen, occur, arrive, die, ...`)؟ (۲) زمان جمله کدام ردیف از جدول ۸ زمان است و نائب فاعل مفرد است یا جمع؟ (۳) در جملات تبدیلی حذف `by them / by people` کاملاً مجاز است و در بافت رسمی فرم استاندارد `to be` بر `get` ارجحیت دارد.
  - **پیکربندی تمرین بازیابی بعدی (`retrievalPrompt` — ۳بخشی):**
    1. `g12-1-1-ret-tense` (`g12-1-1-tense-passive`): ۱. جملهٔ مجهول در زمان استمراری، کامل یا فعل ناقص (`are being cleaned`, `has been built`, `should be finished`).
    2. `g12-1-1-ret-intransitive` (`g12-1-1-intransitive-active`): ۲. جملهٔ معلوم صحیح با یکی از افعال لازم (`happen, occur, take place, arrive, die, appear, disappear`) بدون مجهول‌سازی.
    3. `g12-1-1-ret-special` (`g12-1-1-special-passive`): ۳. جملهٔ مجهول با یکی از نکات ویژه (سؤالی تک‌کمکی، `covered with`، `being + P.P.`، `to be + P.P.`، `Let ... be P.P.` یا `By whom ...`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 8, minDistinctFormats: 3, requireSpecialCase: true }` (دقیقاً مطابق معیار ۸۰٪ سند بالادستی: `۸` از `۱۰` سؤال اصلی در هر ۳ قالب + گذراندن هر ۲ چرخهٔ مورد ویژه، همراه با یادآوری آموزشی که پایان جلسه معادل تسلط پایدار کنکوری نیست و بازیابی روزهای ۳، ۱۰ و ۲۱ و ادغام در `g12-2-1` و `g12-3-2` ملاک پایداری است).
- [ ] **ایجاد بشکهٔ پایه دوازدهم + ویرایش کمینهٔ رجیستری:**
  - ایجاد `src/lib/grammar-practice/topics/grade-12-topics.ts` *(سقف ≤ ۱۵ خط)* با `GRADE_12_TOPICS = [G12_1_1_TOPIC]`.
  - ویرایش کمینهٔ `src/lib/grammar-practice/registry.ts` *(سقف ≤ ۵۰ خط؛ از `40` به `41` خط)* برای افزودن `...GRADE_12_TOPICS`.
- [ ] **ویرایش کمینهٔ ۲۰ فایل تست پیشین (`v1-r1.test.ts` .. `g11-3-3.test.ts`):** انتقال آزمون مبحث ثبت‌نشده از `("grade-12", "g12-1-1")` به **`("grade-12", "g12-1-2")`**.
- [ ] **ایجاد:** `src/lib/grammar-practice/__tests__/g12-1-1.test.ts` *(سقف ≤ ۱۸۵ خط)*
  - آزمون رجیستری `21` مبحث (`11` پایه دهم + `9` پایه یازدهم + `grade-12:g12-1-1`) و ایزوله‌بودن `grade-12:g12-1-2`؛ تطابق تست‌های واقعی منبع (`C41, L43, L44, L45, L48, L47, L52, L53, L54, C30, C31`)؛ حفاظت ۴ اشکال منبع (نبود `understand` در افعال لازم، نبود «شفه کردن» و نبود برچسب غلط «جمله معلوم» برای مجهول مثبت)؛ شلیک هر ۶ کد خطا؛ پذیرش دوجوابی‌های `(by + agent)`، جایگاه قید حالت و افعال دومفعولی + تفکیک `spelling-mistake`؛ عبور کامل از جلسه (`q1..q10` با `minCorrect: 8`، بازآموزی ۳شاخه‌ای/۴سطری خالص LTR، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه و بازیابی ۳بخشی) و کنترل سقف خطوط تمام فایل‌های جدید.

**معیار پذیرش قدم ۲:**
- [x] تمام فایل‌های تست واحد (`0 fail`)، `tsc --noEmit` و `eslint` با `0` خطا و `0` هشدار عبور کردند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نیست (`registry.ts = 42 ≤ 50`، `grade-12-topics.ts = 7 ≤ 15`) و `src/data/grade-12/*` و `src/components/book/grammar/*` کاملاً دست‌نخورده ماندند.

> **نتیجهٔ ممیزی قدم ۲ (`2026-12-10` — Content & Registry برای `grade-12:g12-1-1`):**
> - **کنترل خطوط و خلوص LTR/Pure TS:** `g12-1-1-special-case-intransitive-nonfinite.ts` (`140 ≤ 145`)، `g12-1-1-special-case-ditransitive-imp-who.ts` (`139 ≤ 145`)، `g12-1-1-rules.ts` (`138 ≤ 165`)، `g12-1-1-items-core.ts` (`106 ≤ 145`)، `g12-1-1-items-advanced.ts` (`123 ≤ 145`)، `g12-1-1-extra-items.ts` (`107 ≤ 125`)، `g12-1-1.ts` (`151 ≤ 175`)، `grade-12-topics.ts` (`7 ≤ 15`)، `registry.ts` (`42 ≤ 50`) و `g12-1-1.test.ts` (`181 ≤ 185`). نکتهٔ ممیزی: در مثال نکتهٔ ۲ از جفت verbatim دوم منبع (`The letter will be typed tomorrow. / won't be typed tomorrow.`) استفاده شد تا گارد کلمهٔ خام `\bwindow\b` در `v1-r1.test.ts` بدون دست‌کاری تست پایه دهم سبز بماند.
> - **انطباق با منبع و تست‌ها:** رجیستری `21` مبحث (۱۱ پایه دهم + ۹ پایه یازدهم + `grade-12:g12-1-1`) و انتقال ایزولاسیون ۲۰ تست قبلی به `grade-12:g12-1-2`، پوشش تست‌های رسمی (`C41, L43, L44, L45, L47, L48, L52, L53, L54, C30, C31`)، حفاظت هر ۴ اشکال منبع، شلیک دقیق هر ۶ کد خطا، پذیرش دوجوابی‌های `(by + agent)` / قید حالت / دومفعولی، تفکیک `spelling-mistake` و عبور کامل از ۲ چرخهٔ ۶مرحله‌ای در `g12-1-1.test.ts` پاس شدند.

---

### قدم ۳: گارد استقلال استور پایه دوازدهم و دروازهٔ سقف خطوط (`Integration Guard`)

**هدف:** بدون دست‌زدن به `src/components/book/grammar/*` و بدون تغییر `src/lib/grammar-studio-upgrade.test.ts` (ثابت روی `185` خط)، به‌روزرسانی کمینهٔ خط ۱۶ در `grade-11-studio-guard.test.ts` (انتقال مبحث ثبت‌نشده به `grade-12:g12-1-2`) و ایجاد فایل اختصاصی `grade-12-studio-guard.test.ts` برای تضمین استقلال کامل `practiceProgressByBook["grade-12"]["g12-1-1"]` از `vision-one`، `grade-11` و `completedByBook["grade-12"]` و قفل خودکار سقف خطوط و خلوص Pure TS تمام فایل‌های پایه دوازدهم.

**فایل‌های ایجاد و ویرایش (هر فایل با سقف `≤ ۱۹۰` خط):**
- [ ] **ویرایش کمینه:** `src/lib/grammar-practice/__tests__/grade-11-studio-guard.test.ts` *(سقف ≤ ۱۶۵ خط؛ باقی‌مانده روی `137` خط)*
  - تغییر آزمون ثبت‌نشدن در خط ۱۶ از `hasGrammarPracticeTopic("grade-12", "g12-1-1")` به `hasGrammarPracticeTopic("grade-12", "g12-1-2")` (حفظ استقلال `completedByBook["grade-12"]` بدون تغییر).
- [ ] **ایجاد:** `src/lib/grammar-practice/__tests__/grade-12-studio-guard.test.ts` *(سقف ≤ ۱۳۰ خط)*
  - آزمون `normalizeGrammarStudioState`، `upsertPracticeRecord`، `removePracticeRecord` و `toggleBookLessonCompleted` برای تضمین اینکه ذخیره، حذف یا تکمیل مطالعهٔ `grade-12:g12-1-1` هیچ تداخلی با `practiceProgressByBook["vision-one"]`، `practiceProgressByBook["grade-11"]` و `completedByBook["grade-12"]` ندارد و `hasGrammarPracticeTopic("grade-12", "g12-1-2") === false`.
  - آزمون خودکار سقف خطوط (`≤ ۱۹۰` و سقف اختصاصی هر فایل) و نبود ایمپورت React/DOM برای `retrieval-target-types.ts` (`≤ 35`)، `retrieval-dispatch.ts` (`≤ 45`)، `retrieval-grade-12.ts` (`≤ 35`)، `passive-voice.ts` (`≤ 155`)، `retrieval-passive-voice.ts` (`≤ 165`)، `registry.ts` (`≤ 50`)، `topics/grade-12-topics.ts` (`≤ 15`) و هر ۷ فایل `topics/g12-1-1*.ts` + حفظ قفل `grammar-studio-upgrade.test.ts === 185`.

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد (`238 / 238`، `0 fail`)، `tsc --noEmit` و `eslint` با `0` خطا و `0` هشدار عبور کردند.
- [x] هیچ کامپوننت UI تغییر نکرده و `grammar-studio-upgrade.test.ts` دقیقاً روی `185` خط ثابت مانده است.

> **نتیجهٔ ممیزی قدم ۳ (`2026-12-10` — Integration Guard برای `grade-12:g12-1-1`):**
> - **استقلال استور و دروازهٔ خطوط (`grade-12-studio-guard.test.ts = 99 ≤ 130`، `grade-11-studio-guard.test.ts = 137 ≤ 165`):** استقلال کامل `practiceProgressByBook["grade-12"]["g12-1-1"]` کنار `vision-one:l4-g3`، `grade-11:g11-3-3` و `completedByBook["grade-12"]`، ثبت‌نشدن `grade-12:g12-1-2`، قفل `grammar-studio-upgrade.test.ts === 185` و خلوص Pure TS تمامی ۱۹ فایل تحت گارد با `0` خطا پاس شدند.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری نخستین مبحث پایه دوازدهم (`grade-12:g12-1-1` — **آغاز پایه دوازدهم `۱ / ۹`**) در مرورگر واقعی Chromium (دسکتاپ `1280×800` تم روشن و تیره + موبایل `390×844`) در هر دو نمای «گرامر» (`/?book=grade-12&view=grammar`) و تب «گرامر» درس ۱ پایه دوازدهم (`/?book=grade-12&view=chapter&lesson=1`)، اطمینان از کارکرد دقیق هر ۶ کد خطا، بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR با سرریز `0px`، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه (شامل دوجوابی دومفعولی و `By whom`), بازیابی ۳بخشی (`9/9` سبز)، ماندگاری پس از ریلود، ایزوله‌بودن `#grammar-g12-1-2`، تأیید Typecheck/Lint/Tests و تیک زدن ردیف `g12-1-1` در سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`238 / 238` قبول، `0 fail`).
  - [x] تأیید سقف `≤ ۱۹۰` خط خام روی تمام فایل‌های ایجاد/ویرایش‌شده و دست‌نخوردگی `src/data/grade-12/*` و `src/components/book/grammar/*`.
  - [x] اجرای `tsc --noEmit` و `eslint` با `0` خطا و `0` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-12&view=grammar` ← باز کردن `#grammar-g12-1-1` و تأیید فعال بودن پنل تمرین تطبیقی در کنار ایزوله‌بودن `#grammar-g12-1-2` (`g12_1_2_count: 0`).
  - [x] بررسی تب «گرامر» درس ۱ پایه دوازدهم (`/?book=grade-12&view=chapter&lesson=1`) و تأیید راست‌چینی کامل RTL و سرریز افقی `0px`.
  - [x] عبور کامل از جریان `#grammar-g12-1-1` (تشخیصی ۳سؤالی → `q1..q5` شامل خطای ضمیر `Him was seen` و لغزش املایی `He was sen` → ۲ خطای پیاپی روی `q6` ← بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR با `pageOverflow: 0` و `maxLtrOverflow: 0` در تمام `14` کادر LTR → `ref-1`/`ref-2` و `q6..q10` با مرتب‌سازی و استدلال → هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه شامل مسیر خطای ۴→۵→۴ روی `was occurred` و دوجوابی `An email was sent to me` و `By whom was this poem written?` → بنر پایان + بازیابی ۳بخشی آفلاین → ماندگاری پس از ریلود در تم تیره با نشان `تسلط در تمرین` و `تمرین: ۱ / ۷` کنار `مطالعه: ۰ / ۷`).
  - [x] بازبینی بصری اسکرین‌شات‌های دسکتاپ (روشن/تیره، نمای گرامر + تب گرامر درس ۱) و موبایل `390×844` و پاک‌سازی پوشهٔ موقت `.tmp-g12-1-1-qa`: سرریز افقی `0px` و `0` خطای کنسول/صفحه.
- [x] **به‌روزرسانی وضعیت پوشش (آغاز پایه دوازدهم `۱ / ۹` — درس ۱ `۱ / ۳`):**
  - [x] ردیف `g12-1-1` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) (خط ۱۷۴) تیک زده شد و وضعیت آن به `تمرین و بازخورد اضافه شد` تغییر یافت.
  - [x] گزارش کامل ممیزی زیر هر ۴ قدم همین نقشهٔ راه ثبت شد.

> **نتیجهٔ ممیزی قدم ۴ (`2026-12-10` — QA & Verification نهایی برای `grade-12:g12-1-1` — آغاز پایه دوازدهم `۱ / ۹`):**
> - **ممیزی زندهٔ مرورگر Chromium (`1280×800` روشن/تیره + موبایل `390×844`):** کل جریان `#grammar-g12-1-1` از تشخیصی ۳سؤالی تا `q1..q10` (با تست خطای ضمیر و لغزش املایی روی `q5`)، کارت بازآموزی خالص LTR (`pageOverflow: 0`, `maxLtrOverflow: 0` در تمام `14` کادر LTR)، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، بنر پایان، بازیابی ۳بخشی آفلاین، ریلود تم تیره (`isDark: true`, `hasMasteryBadge: true`, `g12Passed: true`, `g11Preserved: true`, `v1Preserved: true`, `g12CompletedEmpty: true`)، تب گرامر درس ۱ (`chapterOverflow: 0`) و نمای موبایل (`mobileOverflow: 0`) با **`0` خطای کنسول/صفحه** تأیید شدند و پوشهٔ موقت `.tmp-g12-1-1-qa` پاک‌سازی شد.
> - **سند جامع و پوشش سیستم:** ردیف `g12-1-1` در `grammar-teaching-system-master-plan.md` به `[x]` و `تمرین و بازخورد اضافه شد` به‌روزرسانی شد (پایه دوازدهم: **`۱ / ۹`**، مجموع سیستم: **`۲۱` مبحث ثبت‌شده**).
> - **راستی‌آزمایی خودکار نهایی:** `npx tsx --test` (**`238 / 238` قبول، `0` شکست**)، `tsc --noEmit` (`0` خطا) و `eslint` (`0` خطا و `0` هشدار)؛ بدون هیچ تغییر در `src/components/book/grammar/*` یا `src/data/grade-12/*`.
