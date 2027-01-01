# نقشهٔ راه اجرایی مبحث `[g11-3-3]` — مصدر با `to` (`Infinitive with to`)

> **پایه / کتاب / درس:** پایه یازدهم · `grade-11` (Vision 2) · درس ۳ — **نهمین و آخرین مبحث پایه یازدهم (`۹ / ۹` — تکمیل ۱۰۰٪ Vision 2) و سومین مبحث درس ۳ پایه یازدهم (`۳ / ۳`)**  
> **شناسهٔ مبحث:** `g11-3-3` (کلید سراسری رجیستری: `grade-11:g11-3-3` — **بیستمین مبحث ثبت‌شده در کل سیستم**)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۹ (`2026-12-10`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md)  
> - [`../grade-11__g11-1-1_to_g11-3-3.md`](../grade-11__g11-1-1_to_g11-3-3.md) *(خطوط ۸۶۰ تا ۱۰۰۲)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** تکمیل ۱۰۰٪ پایه دهم (`۱۱ / ۱۱`)، تکمیل ۱۰۰٪ درس ۱ (`۳ / ۳`: `g11-1-1..g11-1-3`)، تکمیل ۱۰۰٪ درس ۲ (`۳ / ۳`: `g11-2-1..g11-2-3`) و دو مبحث نخست درس ۳ (`g11-3-1` و `g11-3-2`) شامل موتور تمرین تطبیقی، فایل تفکیک‌شدهٔ `retrieval-target-types.ts`، زیردیسپچر کتاب‌محور `retrieval-grade-11.ts`، بشکهٔ رجیستری `topics/grade-11-topics.ts`، گارد اختصاصی پایه یازدهم (`grade-11-studio-guard.test.ts`) و UI یکپارچهٔ RTL در نمای «گرامر» و تب «گرامر» درس ۳ در «فهرست»  
> **وضعیت اجرا:** تکمیل شد (`۴ / ۴` قدم تکمیل شده — پایه یازدهم `۹ / ۹` کامل)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور + واژگان‌نامهٔ خالص ۲۷ صفت، ۱۲ فعل دوحالته و قواعد `make/let/help` و هدف (`infinitive-with-to.ts`):**
   - هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
   - یک ماژول تحلیلگر خالصِ آفلاین (`src/lib/grammar-practice/infinitive-with-to.ts`) به‌عنوان منبع حقیقت واحد ساخته می‌شود شامل:
     - **جدول کامل ۲۷ صفتِ صفحهٔ ۹۷ منبع** (`src/data/grade-11/grammar.ts` خطوط ۱۲۳۹–۱۲۵۲ + ۲ مترادف صریح `unhappy` و `sure`):
       `happy, sorry, afraid, forbidden, safe, glad, anxious, surprised, suitable, lucky, good, easy, proud, important, sad, unhappy, careful, certain, sure, fortunate, dangerous, upset, ready, amazed, ashamed, willing, difficult, hard, careless`.
     - **فهرست کامل ۱۲ فعل دوحالتهٔ نکتهٔ ۷ منبع** (`src/data/grade-11/grammar.ts` خط ۱۴۰۸):
       `like, love, hate, prefer, intend, need, remember, forget, begin, start, continue, stop`.
     - **دسته‌بندی افعال سببی/کمکی و نشانگرهای هدف:**
       - مصدر بدون `to` (`V1`): `let` (همیشه) و `make` در معنای «وادار کردن» در حالت معلوم (`make/made + person/pronoun + V1`).
       - دوجوابی مجاز: `help + object + (to) V1` (هر دو صورت درست).
       - هدف عبارتی (`+ V1` یا `+ not to V1`): `in order to`, `so as to`, `in order not to`, `so as not to`.
       - هدف جمله‌ای (`+ Subject + Modal + V1`): `so that`, `in order that`.
     - **توابع خالص تشخیص:**
       - `detectNotToOrderError(text)`: تشخیص جابه‌جایی `not` در منفی مصدر (`to not + V1`، `don't/didn't to + V1`).
       - `detectConjugatedAfterTo(text)`: تشخیص صرف فعل بعد از `to` مصدری (`to learned`, `to goes`, `to studying`, `to living`, `to taking`, `to drinking`) با تمایز از `to` حرف اضافه (`go to school`, `look forward to`).
       - `detectToAfterMakeLetActive(text)`: تشخیص خطای `let + obj + to V1` و `make + person + to V1` در حالت معلوم، با استثنای صریح حالت **مجهول** (`was/were made to V1`) و معنای **ساختن برای هدف** (`make robots/machines/glasses to V1`).
       - `detectPurposeMarkerMismatch(text)`: تشخیص گذاشتن جملهٔ کامل بعد از `in order to / so as to` (`in order to he can pass`) یا گذاشتن `V1` بدون فاعل بعد از `so that / in order that` (`so that pass`).
       - `detectTooEnoughPositionError(text)`: تشخیص جابه‌جایی جایگاه `enough` (`money enough to`, `enough old to`, `problems enough to`).
       - `detectStopPattern(text)`: تفکیک ساختاری `stop/stopped + V-ing` (ترک همیشگی) در برابر `stop/stopped + (for ...)? + to + V1` (توقف موقت برای هدف).
       - `detectValidInfinitiveWithTo(text)` و `detectValidMakeLetHelp(text)`: تشخیص ساختار درست مصدر با `to` و الگوی درست `make/let/help`.
2. **دست‌نخوردگی کامل منابع پایه یازدهم + پوشش شفاف تمام ۱۲ تست گرامری مستقیم منبع + وفاداری به مرز `stop` در برابر `remember/forget`:**
   - فایل‌های `src/data/grade-11/grammar.ts` (خطوط ۱۱۷۳–۱۴۱۹)، `src/data/grade-11/questions-lesson-3.ts`، `src/data/grade-11/questions-comprehensive.ts` و `src/data/grade-11/quiz-seed.ts` مطلقاً تغییر داده نمی‌شوند.
   - **پوشش کامل بانک تست واقعی منبع (ممیزی عینی `questions-lesson-3.ts` و `questions-comprehensive.ts` — جمعاً ۱۲ تست گرامری مستقیم + ۲ جملهٔ تقویتی عینی):**
     1. `QUESTIONS_LESSON_3` خط ۵۰ (کاربرد ۳ — پس از صفت `surprised`): `He was surprised ________ me sitting behind his desk.` ← `to see`.
     2. `QUESTIONS_LESSON_3` خط ۵۲ (کاربرد ۴ — `It is necessary for Peter + to V1`): `It is sometimes necessary for Peter ________ his parent's car before they give him any pocket money.` ← `to clean`.
     3. `QUESTIONS_LESSON_3` خط ۵۴ (کنکوری — کاربرد ۱ `promise + to V1` + کاربرد ۳ `lucky + to V1`): `Reza and Arash promised ________ me with math. I'm really lucky ________ such good friends.` ← `to help / to have`.
     4. `QUESTIONS_LESSON_3` خط ۵۶ (کاربرد ۳ — پس از صفت `fortunate` + تلهٔ `to living`): `I think you are really fortunate ________ in one of the most beautiful towns in the country.` ← `to live`.
     5. `QUESTIONS_LESSON_3` خط ۵۷ (کاربرد ۱ — `plan + to V1` + ترکیب با `go + V-ing` درس ۲): `We're planning ________ this afternoon. Would you like to join us?` ← `to go jogging`.
     6. `QUESTIONS_LESSON_3` خط ۵۹ (کنکوری — نکته ۱ منفی مصدر `not to V1` پس از صفت `careful`): `They were careful ________ people who the winner of the prize was until the end.` ← `not to tell`.
     7. `QUESTIONS_LESSON_3` خط ۶۰ (کاربرد ۴ — `It was nice of you + to V1` + تلهٔ `to taking`): `It was nice of you ________ me to the airport. Thank you very much.` ← `to take`.
     8. `QUESTIONS_LESSON_3` خط ۶۱ (کنکوری — کاربرد ۱ `want + obj + to V1` + کاربرد ۶ بیان هدف): `Mom wanted me ________ to the library ________ some books.` ← `to go / to borrow`.
     9. `QUESTIONS_LESSON_3` خط ۶۵ (نکته ۷ — `Don't forget + to V1`): `Don't forget ________ all of the doors before you go to bed.` ← `to lock`.
     10. `QUESTIONS_LESSON_3` خط ۶۷ (کاربرد ۳ — پس از صفت `safe` + تلهٔ `to drinking`): `Do you really think this water is safe ________?` ← `to drink`.
     11. `QUESTIONS_COMPREHENSIVE` خط ۴۵ (آزمون جامع — کاربرد ۸ `enough + noun + to V1`): `I have enough problems of my own without having to worry about yours.`
     12. `QUESTIONS_COMPREHENSIVE` خط ۵۴ (آزمون جامع — کاربرد ۱ `promised + to V1`): `Those policemen promised ________ the family. (help)` ← `to help`.
     - *(جملات تقویتی عینی آزمون جامع: خط ۳۹ `They've decided to go on a trip to Paris.` و خط ۹۸ `Only a few people stay calm enough to help the injured after an earthquake.`)*
   - **تفکیک شفاف مثال‌های منبع (`origin: "textbook"`) در برابر مثال‌های تکمیلی (`origin: "supplementary"`):**
     - پوشش مثال‌های عینی منبع (`src/data/grade-11/grammar.ts` خطوط ۱۲۰۵ تا ۱۴۱۶) برای هر ۱۲ کاربرد و ۷ نکته (از جمله `She decided / decides / has decided to learn Spanish carefully.`، `I don't know where to buy a nice shirt.`، `He was very careful to look both ways when he crossed the street.`، `It was really difficult (for my students) to answer all the questions correctly.`، `She goes to the library to study her books there.`، `That table was too heavy (for him) to move.`، `Raman doesn't have enough money to buy that bicycle.`، `They were forced to leave the class quickly.`، `Alfred is always the last student to come to class.`، `That dress is the best choice to wear at the party.`، `He was the only one to reach the mountain peak.`، `The students promised not to make a lot of mistakes.`، `I would like to drink a cup of tea.`، `The teacher didn't let the students speak at the class.`، `Raman helped me repair / to repair my car.`، `Fortunately, my father stopped smoking.` و `I stopped (for a minute) to buy a newspaper.`).
     - ۴ مثال تکمیلی دقیق سند بالادستی با برچسب صریح `origin: "supplementary"` (`It is important for students to review their notes.`، `The box is too heavy for him to lift.`، `She woke up early so that she could catch the bus. = She woke up early in order to catch the bus.` و `My father didn't let me go out late.`).
   - **وفاداری به مرز معنایی منبع (`stop` الزامی در برابر `remember/forget` تکمیلی):**
     - سؤالات تقابل معناییِ الزامیِ افعال دوحالته منحصراً روی `stop + V-ing` (ترک همیشگی) در برابر `stop + to V1` (ایستادن برای هدف) متمرکز می‌شوند و تفاوت معنایی `remember / forget` صرفاً به‌عنوان **نکتهٔ تکمیلی اختیاری** (و نه معیار خطاگیری اجباری) علامت‌گذاری می‌گردد.
   - **پذیرش دوجوابی مجاز (`help` و نشانگرهای هدف مثبت):**
     - در تمرین‌های `help + object + ___` هر دو صورت `V1` و `to + V1` به‌عنوان پاسخ درست پذیرفته می‌شوند (`acceptedAnswers`) و در بازخورد تأییدی ذکر می‌شود که هر دو شکل پس از `help` مجاز است.
     - در جایگاه بیان هدفِ عبارتی مثبت، هر سه شکل `in order to`، `so as to` و `to` (در صورت نبود محدودیت در صورت سؤال) در مسیر نرم/تشریحی معتبر شناخته می‌شوند.
3. **بهره‌برداری بدون تغییر از زیرساخت UI موجود (Zero UI Churn) + خلوص ۱۰۰٪ LTR بدون سرریز:**
   - هیچ تغییری در `src/components/book/grammar/*` یا `src/lib/grammar-practice/normalizer.ts` انجام نمی‌شود.
   - تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn` و `rightFormulaEn` در `g11-3-3-rules.ts` منحصراً انگلیسی/ASCII (بدون هیچ کاراکتر فارسی درون بلوک‌های `dir="ltr"`) و با جداسازهای قابل شکستن (کاما-فاصله به‌جای رشته‌های پیوستهٔ بدون فاصله با `/`) نوشته می‌شوند تا سرریز افقی کارت‌های ۳شاخه‌ای دقیقاً `[0, 0, 0]` باشد.
4. **پوشش کامل هر ۶ کد خطای سند بالادستی:**
   - `g11-3-3-to-not-order` (`ERR_G11_INF_TO_NOT_ORDER`): جابه‌جا نوشتن `not` در منفی مصدر (`promised to not make` / `didn't to make` / `don't tell` به‌جای `not to tell`).
   - `g11-3-3-conjugated-after-to` (`ERR_G11_INF_CONJUGATED_AFTER_TO`): صرف کردن فعل بعد از `to` مصدری (`to learned`, `to goes`, `to studying`, `to living`, `to taking`, `to drinking`).
   - `g11-3-3-to-after-make-let` (`ERR_G11_INF_TO_AFTER_MAKE_LET`): آوردن `to` بعد از `let` یا `make` سببی در حالت معلوم (`let me to go`, `made him to study`, `made the students to read`).
   - `g11-3-3-so-that-vs-in-order-to` (`ERR_G11_INF_SO_THAT_VS_IN_ORDER_TO`): گذاشتن جملهٔ کامل بعد از `in order to / so as to` یا گذاشتن فعل ساده بعد از `so that / in order that`.
   - `g11-3-3-stop-meaning-swap` (`ERR_G11_INF_STOP_MEANING_SWAP`): خلط معنای `stop + V-ing` (ترک همیشگی) و `stop + to V1` (ایستادن موقت برای انجام کار دوم).
   - `g11-3-3-too-enough-position` (`ERR_G11_INF_TOO_ENOUGH_POSITION`): جابه‌جایی جایگاه `enough` نسبت به اسم/صفت (`money enough to buy`, `enough old to drive`).
5. **کنترل سخت سقف خطوط فایل‌های پایه (`≤ ۱۹۰` خط خام) و تکمیل ظرفیت دقیق پایه یازدهم:**
   - **`retrieval-target-types.ts` (ویرایش کمینه: افزودن ۳ حالت `g11-3-3-*` → `29 ≤ 35` خط):** `module-types.ts` کاملاً **دست‌نخورده روی `93 ≤ 110` خط** می‌ماند!
   - **`retrieval-grade-11.ts` (ویرایش کمینه: افزودن پیشوند `"g11-3-3-"` → `33 ≤ 35` خط):** تکمیل کامل دیسپچر ۹ مبحث پایه یازدهم زیر سقف `35` خط، بدون هیچ تغییر در `retrieval-dispatch.ts` (`43 ≤ 45`).
   - **`topics/grade-11-topics.ts` (ویرایش کمینه: افزودن `G11_3_3_TOPIC` → `15 ≤ 15` خط):** تکمیل کامل هر ۹ مبحث پایه یازدهم دقیقاً در ظرفیت طراحی‌شده، بدون هیچ تغییر در `registry.ts` (`40 ≤ 50`).
   - **`module-types.ts` (`93 ≤ 110`)، `retrieval-dispatch.ts` (`43 ≤ 45`)، `retrieval-checker.ts` (`159 ≤ 175`)، `registry.ts` (`40 ≤ 50`) و `src/lib/grammar-studio-upgrade.test.ts` (`185`)** همگی **کاملاً دست‌نخورده** باقی می‌مانند.
6. **تکمیل ۱۰۰٪ پایه یازدهم (`۹ / ۹`) و انتقال ایزولاسیون مبحث ثبت‌نشده به پایه دوازدهم (`grade-12:g12-1-1`):**
   - با ثبت `grade-11:g11-3-3` (جمعاً **۲۰ مبحث ثبت‌شده**: ۱۱ در `vision-one` + ۹ در `grade-11`، درس ۳: **`۳ / ۳`**، پایه یازدهم: **`۹ / ۹` — ۱۰۰٪ کامل**)، دیگر هیچ مبحث ثبت‌نشده‌ای در `grade-11` باقی نمی‌ماند؛ بنابراین آزمون ایزولاسیون مبحث ثبت‌نشده در **۱۹ فایل تست پیشین** (`v1-r1.test.ts` تا `v1-l4-g3.test.ts` + `g11-1-1.test.ts` تا `g11-3-2.test.ts`) و فایل تست جدید `g11-3-3.test.ts` از `("grade-11", "g11-3-3")` به نخستین مبحث پایه دوازدهم و جانشین مستقیم برنامه‌درسی یعنی **`("grade-12", "g12-1-1")`** منتقل می‌گردد.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types.ts                              (قدم ۱ — ویرایش کمینه: افزودن ۳ حالت g11-3-3-*؛ 29 ≤ 35 خط؛ module-types.ts دست‌نخورده روی 93 خط)
    ├── infinitive-with-to.ts                                  (قدم ۱ — ایجاد: واژگان‌نامهٔ خالص ۲۷ صفت + ۱۲ فعل دوحالته + توابع تشخیص not to، صرف بعد از to، make/let/help، هدف، too/enough و stop؛ ≤ 135 خط)
    ├── retrieval-infinitive.ts                                (قدم ۱ — ایجاد: بررسی‌کنندهٔ آفلاین ۳ محور بازیابی g11-3-3 (منفی/هدف، make/let/help، تقابل stop و too/enough)؛ ≤ 155 خط)
    ├── retrieval-grade-11.ts                                  (قدم ۱ — ویرایش کمینه: افزودن پیشوند "g11-3-3-"؛ 33 ≤ 35 خط؛ retrieval-dispatch.ts دست‌نخورده روی 43 خط)
    ├── topics/
    │   ├── grade-11-topics.ts                                 (قدم ۲ — ویرایش کمینه: افزودن G11_3_3_TOPIC؛ 15 ≤ 15 خط؛ registry.ts دست‌نخورده روی 40 خط)
    │   ├── g11-3-3-special-case-make-let-help.ts              (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه ۱ — دو معنای make (وادار کردن V1 vs ساختن to V1) + مجهول was made to V1 + let V1 + دوجوابی help (to) V1؛ ≤ 145 خط)
    │   ├── g11-3-3-special-case-stop-purpose.ts               (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه ۲ — تقابل stop + V-ing / to V1 + آزمون یک‌ثانیه‌ای in order to vs so that + یادداشت تکمیلی remember/forget؛ ≤ 145 خط)
    │   ├── g11-3-3-rules.ts                                   (قدم ۲ — ایجاد: ۶ کد خطای g11-3-3، نردبان ۳پله‌ای، نقشهٔ ۳شاخه‌ای و جدول تقابلی ۴سطری خالص LTR قابل‌شکست؛ ≤ 165 خط)
    │   ├── g11-3-3-items.ts                                   (قدم ۲ — ایجاد: ۸ تمرین اصلی در ۳ قالب mcq/fill-blank/word-order شامل تست‌های واقعی L50/L52/L54/L59/L61/L67/C54، دوجوابی help، تلهٔ make/let و استدلال/اطمینان؛ ≤ 185 خط)
    │   ├── g11-3-3-extra-items.ts                             (قدم ۲ — ایجاد: ۲ تمرین تقویتی (in order to vs so that + make/let بدون to) + ۲ تمرین انتقالی (تقابل stop + V-ing/to V1 و کاربرد مجهول/صفت عالی/enough)؛ ≤ 115 خط)
    │   └── g11-3-3.ts                                         (قدم ۲ — ایجاد: متادیتا، تشخیصی ۳سؤالی، مثال‌های عینی ۱۲ کاربرد + ۷ نکته + ۴ تکمیلی، بازیابی ۳بخشی، مسیر نرم دوجوابی و معیار ۶ پاسخ؛ ≤ 170 خط)
    └── __tests__/
        ├── infinitive-retrieval.test.ts                       (قدم ۱ — ایجاد: تست ۲۷ صفت، ۱۲ فعل دوحالته، هر ۳ محور بازیابی g11-3-3، سازگاری با g11-1-1..g11-3-2 و پایه دهم و سقف خطوط؛ ≤ 165 خط)
        ├── g11-3-3.test.ts                                    (قدم ۲ — ایجاد: تست رجیستری ۲۰ مبحث (۱۰۰٪ پایه یازدهم)، مثال‌های عینی و تست‌های واقعی منبع، ۶ کد خطا، دوجوابی help، دو چرخهٔ ۶مرحله‌ای، LTR خالص و سقف خطوط؛ ≤ 185 خط)
        ├── v1-r1.test.ts .. g11-3-2.test.ts (۱۹ فایل)         (قدم ۲ — ویرایش کمینه: انتقال آزمون مبحث ثبت‌نشده از grade-11:g11-3-3 به grade-12:g12-1-1)
        └── grade-11-studio-guard.test.ts                      (قدم ۳ — ویرایش: تأیید تکمیل ۱۰۰٪ هر ۹ مبحث پایه یازدهم کنار vision-one و ایزولاسیون grade-12:g12-1-1 + دروازهٔ سقف خطوط فایل‌های جدید؛ ≤ 165 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | افزودن ۳ حالت `g11-3-3-*` به `retrieval-target-types.ts` + واژگان‌نامهٔ خالص `infinitive-with-to.ts` و بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی `retrieval-infinitive.ts` + اتصال به `retrieval-grade-11.ts` | Domain / Pure Logic | `retrieval-target-types.ts` (`27 ≤ 35`)، `infinitive-with-to.ts` (`120 ≤ 135`)، `retrieval-infinitive.ts` (`150 ≤ 155`)، `retrieval-grade-11.ts` (`33 ≤ 35`) + تست واحد (`125 ≤ 165`) | زیرساخت `g11-3-2` | تکمیل شد |
| **قدم ۲** | بستهٔ محتوای `grade-11:g11-3-3` (۶ کد خطا، ۲ چرخهٔ ۶مرحله‌ای، پوشش ۱۲ کاربرد و تست‌های واقعی منبع، دوجوابی `help`، جدول ۴سطری LTR) و ثبت در `grade-11-topics.ts` | Content / Registry | ۶ فایل `g11-3-3*.ts` (`109, 100, 138, 169, 95, 164`)، `grade-11-topics.ts` (`15 ≤ 15`)، `g11-3-3.test.ts` (`173 ≤ 185`) + انتقال ۱۹ تست به `grade-12:g12-1-1` | قدم ۱ | تکمیل شد |
| **قدم ۳** | گسترش گارد استقلال استور پایه یازدهم (تکمیل ۱۰۰٪ `۹ / ۹` — درس ۳ `۳ / ۳`) و دروازهٔ سقف خطوط | Integration / Guard | `grade-11-studio-guard.test.ts` (`137 ≤ 165`؛ استقلال همهٔ ۹ مبحث `grade-11` کنار `vision-one` و ایزولاسیون `grade-12:g12-1-1`) | قدم ۱ و ۲ | تکمیل شد |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (نمای گرامر + تب گرامر درس ۳، روشن/تیره/موبایل) و تکمیل ۱۰۰٪ پایه یازدهم در سند جامع | QA / Verification | ممیزی زنده روی `#grammar-g11-3-3`، تأیید هم‌زیستی هر ۳ مبحث درس ۳ (`g11-3-1..g11-3-3`)، ایزولاسیون `grade-12:g12-1-1`، RTL/LTR خالص، Lint/Build و سند جامع | قدم ۳ | تکمیل شد |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** واژگان‌نامهٔ مصدر با `to` و بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی `g11-3-3` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای `grade-11:g11-3-3` و ثبت در `grade-11-topics.ts` (`Content & Registry`)
- [x] **قدم ۳:** گسترش گارد استقلال استور پایه یازدهم (`۹ / ۹`) و دروازهٔ سقف خطوط (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: واژگان‌نامهٔ مصدر با `to` و بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی `g11-3-3` (`Domain Extensions`)

**هدف:** ساخت منبع حقیقت واحد و خالص آفلاین (`infinitive-with-to.ts`) برای ۲۷ صفت صفحهٔ ۹۷، ۱۲ فعل دوحالتهٔ نکتهٔ ۷، تفکیک `not to + V1`، صرف ممنوع بعد از `to`، قاعدهٔ `make/let/help` (با استثنای مجهول `was made to` و معنای ساختن `make robots to`)، تقابل `in order to / so as to` با `so that / in order that`، جایگاه `too / enough` و تقابل `stop + V-ing / to V1`؛ پیاده‌سازی بررسی‌کنندهٔ بازیابی ۳بخشی `retrieval-infinitive.ts`؛ و اتصال آن به `retrieval-target-types.ts` و `retrieval-grade-11.ts` بدون هیچ تغییری در `module-types.ts` یا `retrieval-dispatch.ts`.

**فایل‌های ایجاد و ویرایش (هر فایل با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-target-types.ts` *(سقف ≤ ۳۵ خط؛ واقعی: `27` خط؛ `module-types.ts` دست‌نخورده روی `93` خط)*
  - افزودن دقیقاً ۳ حالت به `RetrievalTargetTense`:
    - `"g11-3-3-infinitive-neg-purpose"` (ساخت جمله با `not to + V1` یا بیان هدفِ `in order to / so as to + V1` در برابر `so that / in order that + clause`)
    - `"g11-3-3-make-let-help"` (ساخت جمله با `let + obj + V1`، `make` سببی/تولیدی/مجهول یا `help + obj + (to) V1`)
    - `"g11-3-3-stop-contrast"` (ساخت جمله با تقابل `stop + V-ing` در برابر `stop + to V1` یا الگوی `too + adj + to V1` / `enough + noun + to V1`)
- [x] **ایجاد:** `src/lib/grammar-practice/infinitive-with-to.ts` *(سقف ≤ ۱۳۵ خط؛ واقعی: `120` خط؛ Pure TS بدون React/DOM)*
  - `INFINITIVE_ADJECTIVES_27` (هر ۲۷ صفت جدول ص ۹۷ + مترادف‌های `unhappy` و `sure`)، `DUAL_FORM_VERBS_12` (۱۲ فعل نکتهٔ ۷)، و توابع خالص `detectNotToOrderError`، `detectConjugatedAfterTo`، `detectToAfterMakeLetActive`، `detectPurposeMarkerMismatch`، `detectTooEnoughPositionError`، `detectStopPattern`، `detectValidInfinitiveWithTo` و `detectValidMakeLetHelp`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-infinitive.ts` *(سقف ≤ ۱۵۵ خط؛ واقعی: `150` خط؛ Pure TS بدون React/DOM)*
  - پیاده‌سازی `checkInfinitiveRetrievalSentence` با ۳ محور و ۹ چک ساختاری آفلاین (هر محور ۳ چک روشن: حضور ساختار هدف، نبود خطای دستوری محوری، و درستی شکل فعل پایه/مصدر).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-11.ts` *(سقف ≤ ۳۵ خط؛ واقعی: `33` خط؛ `retrieval-dispatch.ts` دست‌نخورده روی `43` خط)*
  - افزودن پیشوند `"g11-3-3-"` و ارجاع به `checkInfinitiveRetrievalSentence`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/infinitive-retrieval.test.ts` *(سقف ≤ ۱۶۵ خط؛ واقعی: `125` خط)*
  - تست کامل ۲۷ صفت، ۱۲ فعل دوحالته، تشخیص دقیق خطای `to not make`، `to learned`، `let me to go`، `made him to study` (در برابر مجاز بودن `was made to leave` و `make robots to help`)، `in order to he can pass`، `so that pass`، `money enough to buy`، `enough old to drive`، هر ۳ محور بازیابی `g11-3-3`، سازگاری کامل با `g11-1-1..g11-3-2` و پایه دهم و کنترل سقف خطوط.

**معیار پذیرش قدم ۱:**
- [x] تمامی تست‌های واحد (`infinitive-retrieval.test.ts` + تمام ۲۱۵ تست قبلی) بدون شکست اجرا شدند.
- [x] `compile_applet` و `lint_applet` با `0` خطا و `0` هشدار عبور کردند.
- [x] `module-types.ts` (`93`) و `retrieval-dispatch.ts` (`43`) دست‌نخورده ماندند و `retrieval-target-types.ts` (`27 ≤ 35`) و `retrieval-grade-11.ts` (`33 ≤ 35`) زیر سقف قرار گرفتند.

> **نتیجهٔ ممیزی قدم ۱ (`2026-12-10` — Domain Extensions برای `grade-11:g11-3-3`):**
> - **کنترل خطوط و خلوص Pure TS:** `retrieval-target-types.ts` (`27 ≤ 35`)، `infinitive-with-to.ts` (`120 ≤ 135`)، `retrieval-infinitive.ts` (`150 ≤ 155`)، `retrieval-grade-11.ts` (`33 ≤ 35`) و `infinitive-retrieval.test.ts` (`125 ≤ 165`) همگی فاقد ایمپورت React/DOM و زیر سقف؛ `module-types.ts` (`93`) و `retrieval-dispatch.ts` (`43`) دست‌نخورده ماندند.
> - **پوشش منطقی:** هر ۲۷ صفت ص ۹۷ (+۲ مترادف)، هر ۱۲ فعل دوحالتهٔ نکتهٔ ۷، تفکیک `not to + V1`، تمایز `to` حرف اضافه (`go to school / look forward to seeing`) از صرف غلط پس از `to` مصدری، تفکیک `make` سببی معلوم از `make` تولیدی (`make robots to help`) و مجهول (`was made to leave`)، تقابل `in order to / so that`، جایگاه `too / enough` و تقابل `stop + V-ing / to V1` با تست‌های واحد تأیید شدند.

---

### قدم ۲: بستهٔ محتوای `grade-11:g11-3-3` و ثبت در `grade-11-topics.ts` (`Content & Registry`)

**هدف:** تدوین بستهٔ کامل آموزشی-تمرینی مبحث `[g11-3-3]` در ۶ فایل ماژولار (`≤ ۱۸۵` خط)، پوشش هر ۱۲ کاربرد و ۷ نکتهٔ کنکوری منبع، ۲۷ صفت و ۱۲ فعل دوحالته، مثال‌های عینی منبع + ۴ تکمیلی، تست‌های واقعی `QUESTIONS_LESSON_3` و `QUESTIONS_COMPREHENSIVE`، هر ۶ کد خطا، پذیرش دوجوابی `help + (to) V1`، ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، کارت بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR قابل‌شکست، ثبت در `topics/grade-11-topics.ts` (`15 ≤ 15`) و انتقال تست ایزولاسیون ۱۹ فایل قبلی به `grade-12:g12-1-1`.

**فایل‌های ایجاد و ویرایش (هر فایل با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-3-3-special-case-make-let-help.ts` *(سقف ≤ ۱۴۵ خط؛ واقعی: `109` خط)*
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-3-3-special-case-stop-purpose.ts` *(سقف ≤ ۱۴۵ خط؛ واقعی: `100` خط)*
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-3-3-rules.ts` *(سقف ≤ ۱۶۵ خط؛ واقعی: `138` خط؛ ۱۰۰٪ خالص LTR و قابل شکستن خط)*
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-3-3-items.ts` *(سقف ≤ ۱۸۵ خط؛ واقعی: `169` خط)*
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-3-3-extra-items.ts` *(سقف ≤ ۱۱۵ خط؛ واقعی: `95` خط)*
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-3-3.ts` *(سقف ≤ ۱۷۰ خط؛ واقعی: `164` خط)*
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-11-topics.ts` *(سقف دقیق `15 ≤ 15` خط؛ واقعی: `15` خط؛ `registry.ts` دست‌نخورده روی `40` خط)*
- [x] **ویرایش کمینه ۱۹ فایل تست قبلی (`v1-r1.test.ts` .. `g11-3-2.test.ts`):** انتقال آزمون مبحث ثبت‌نشده از `grade-11:g11-3-3` به **`grade-12:g12-1-1`**.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g11-3-3.test.ts` *(سقف ≤ ۱۸۵ خط؛ واقعی: `173` خط)*

**معیار پذیرش قدم ۲:**
- [x] تمامی تست‌های واحد (`0 fail`)، `compile_applet` و `lint_applet` (`0` خطا و `0` هشدار) عبور کردند.
- [x] هیچ فایلی در `src/components/book/grammar/*` یا `src/data/grade-11/*` تغییر نکرد و `grade-11-topics.ts` دقیقاً `15` خط ماند.

> **نتیجهٔ ممیزی قدم ۲ (`2026-12-10` — Content & Registry برای `grade-11:g11-3-3`):**
> - **کنترل خطوط و خلوص LTR:** هر ۶ فایل محتوا (`109, 100, 138, 169, 95, 164`)، بشکهٔ `grade-11-topics.ts` (`15 ≤ 15`) و `g11-3-3.test.ts` (`173 ≤ 185`) زیر سقف تعیین‌شده و فاقد هرگونه کاراکتر فارسی در فیلدهای `*En` تأیید شدند (`registry.ts` دست‌نخورده روی `40`).
> - **انطباق کامل با منبع:** هر ۱۲ کاربرد و ۷ نکتهٔ کنکوری منبع، مثال‌های verbatim (`grammar.ts` خطوط ۱۲۰۵–۱۴۱۵)، تست‌های رسمی (`L50, L52, L59, L61, L67`)، ۶ کد خطا، پذیرش دوجوابی `repair / to repair` و `carry / to carry` پس از `help`، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه و انتقال ایزولاسیون ۱۹ تست قبلی به `grade-12:g12-1-1` (`20` مبحث ثبت‌شده = ۱۰۰٪ پایه دهم + ۱۰۰٪ پایه یازدهم) در `g11-3-3.test.ts` پاس شدند.

---

### قدم ۳: گسترش گارد استقلال استور پایه یازدهم (`۹ / ۹`) و دروازهٔ سقف خطوط (`Integration Guard`)

**هدف:** بدون هیچ تغییری در `src/components/book/grammar/*` و بدون دست‌زدن به `src/lib/grammar-studio-upgrade.test.ts` (ثابت روی `185` خط)، تضمین تکمیل ۱۰۰٪ و استقلال ذخیره‌سازی هر ۹ مبحث پایه یازدهم (`g11-1-1` تا `g11-3-3`) کنار کتاب `vision-one` و ایزوله‌ماندن نخستین مبحث پایه دوازدهم (`grade-12:g12-1-1`) در `vision_grammar_studio_v2`، و افزودن `infinitive-with-to.ts`، `retrieval-infinitive.ts` و تمام ۶ فایل `g11-3-3*.ts` به دروازهٔ خودکار سقف خطوط و خلوص Pure TS.

**فایل‌های ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش:** `src/lib/grammar-practice/__tests__/grade-11-studio-guard.test.ts` *(سقف ≤ ۱۶۵ خط؛ واقعی: `137` خط)*
  - تأیید ثبت هر ۹ مبحث پایه یازدهم (`g11-1-1..g11-3-3`) و ثبت‌نشدن `grade-12:g12-1-1`.
  - افزودن تست استقلال `practiceProgressByBook["grade-11"]["g11-3-3"]` کنار `g11-1-1..g11-3-2` و `vision-one:l4-g3`، و حفظ استقلال کامل کلید دستی `completedByBook["grade-11"]` و `completedByBook["grade-12"] = ["g12-1-1"]`.
  - افزودن `infinitive-with-to.ts` (`≤ ۱۳۵`)، `retrieval-infinitive.ts` (`≤ ۱۵۵`) و هر ۶ فایل `g11-3-3*.ts` به دروازهٔ خودکار سقف خطوط (`≤ ۱۹۰`) و نبود ایمپورت React/DOM، همراه با حفظ قفل `grammar-studio-upgrade.test.ts === 185`.

**معیار پذیرش قدم ۳:**
- [x] تمامی تست‌های واحد (`227 / 227`)، `compile_applet` و `lint_applet` با `0` خطا و `0` هشدار عبور کردند.
- [x] هیچ کامپوننت UI تغییر نکرده و `grammar-studio-upgrade.test.ts` دقیقاً روی `185` خط ثابت مانده است.

> **نتیجهٔ ممیزی قدم ۳ (`2026-12-10` — Integration Guard برای `grade-11:g11-3-3`):**
> - **استقلال استور و دروازهٔ خطوط (`grade-11-studio-guard.test.ts = 137 ≤ 165` خط):** هر `9` مبحث پایه یازدهم (`g11-1-1..g11-3-3` — ۱۰۰٪ پایه یازدهم) کنار `vision-one:l4-g3` و `completedByBook["grade-12"] = ["g12-1-1"]` کاملاً ایزوله تأیید شدند؛ `hasGrammarPracticeTopic("grade-12", "g12-1-1") === false`، قفل `grammar-studio-upgrade.test.ts === 185` و خلوص Pure TS تمام فایل‌های جدید `g11-3-3` با `0` خطا پاس شد.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و تکمیل ۱۰۰٪ پایه یازدهم در سند جامع (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری نهمین و آخرین مبحث پایه یازدهم (`grade-11:g11-3-3` — **تکمیل ۱۰۰٪ درس ۳ `۳ / ۳` و تکمیل ۱۰۰٪ پایه یازدهم `۹ / ۹`**) در مرورگر واقعی Chromium (دسکتاپ `1280×800` تم روشن و تیره + موبایل `390×844`) در هر دو نمای «گرامر» (`/?book=grade-11&view=grammar`) و تب «گرامر» درس ۳ (`/?book=grade-11&view=chapter&lesson=3`) و بررسی ایزولاسیون نخستین مبحث پایه دوازدهم (`/?book=grade-12&view=grammar` ← `#grammar-g12-1-1`)، تأیید `not to + V1`، دوجوابی `help` (`repair` / `to repair`)، کارت بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR با سرریز `[0, 0, 0]`، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، بازیابی ۳بخشی (`9/9` سبز)، ماندگاری پس از ریلود، تأیید بیلد/لینت و تیک زدن ردیف `g11-3-3` در سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`227 / 227` قبول، `0 fail`).
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های ایجاد/ویرایش‌شده و دست‌نخوردگی `src/data/grade-11/*` و `src/components/book/grammar/*`.
  - [x] اجرای هم‌زمان `compile_applet` و `lint_applet` با `0` خطا و `0` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-11&view=grammar` ← باز کردن `#grammar-g11-3-3` و تأیید هم‌زیستی مستقل هر ۹ مبحث پایه یازدهم (`g11-1-1..g11-3-3`).
  - [x] ورود به `/?book=grade-12&view=grammar` و تأیید ایزوله‌بودن `#grammar-g12-1-1` (`g12PanelCount: 0` — فاقد پنل تمرین تطبیقی).
  - [x] بررسی تب «گرامر» درس ۳ (`/?book=grade-11&view=chapter&lesson=3`) و تأیید راست‌چینی کامل RTL، نمایش نشان `تمرین گذرانده شد` روی هر ۳ مبحث درس ۳ (`g11-3-1`، `g11-3-2` و `g11-3-3`) و سرریز افقی `0px`.
  - [x] عبور کامل از جریان `#grammar-g11-3-3`: تشخیصی ۳سؤالی → `q1..q5` (بررسی خطای `to not tell` و اصلاح `not to tell` در `q2` + پذیرش دوجوابی `to repair` و ثبت استدلال/اطمینان در `q5`) → ۲ خطای پیاپی `in order to` و `so as to` روی `q6` ← کارت بازآموزی ۳شاخه‌ای و ۴ سطر تقابلی خالص LTR (`maxLtrOverflow: 0` در تمام ۱۴ کادر LTR) → `ref-1` (`in order to`) و `ref-2` (`run`) → `q7` (`speak / smoking`) → `q8` مرتب‌سازی `Raman doesn't have enough money to buy that bicycle.` → هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه (شامل مسیر خطای عمدی ۴→۵→۴→۶ روی `buying`) → بنر پایان + بازیابی ۳بخشی (`9/9` سبز آفلاین، `0` هشدار) → ماندگاری پس از ریلود در تم تیره.
  - [x] بازبینی بصری هر ۶ اسکرین‌شات دسکتاپ (روشن و تیره، نمای گرامر + تب گرامر درس ۳ + ایزولاسیون پایه دوازدهم) و موبایل `390×844` و پاک‌سازی پوشهٔ موقت `.tmp-g11-3-3-qa`: خوانایی کامل RTL/LTR خالص، سرریز افقی `0px` و `0` خطای کنسول/صفحه.
- [x] **به‌روزرسانی وضعیت پوشش (تکمیل ۱۰۰٪ پایه یازدهم `۹ / ۹` — درس ۳ `۳ / ۳`):**
  - [x] ردیف `g11-3-3` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) تیک زده شد و وضعیت آن به `تمرین و بازخورد اضافه شد` تغییر یافت.
  - [x] گزارش کامل ممیزی زیر هر ۴ قدم همین نقشهٔ راه ثبت شد.

> **نتیجهٔ ممیزی قدم ۴ (`2026-12-10` — QA & Verification نهایی برای `grade-11:g11-3-3` — تکمیل ۱۰۰٪ پایه یازدهم):**
> - **ممیزی زندهٔ مرورگر Chromium (`1280×800` روشن/تیره + موبایل `390×844` در `view=grammar`، تب گرامر درس ۳ `view=chapter&lesson=3` و پایه دوازدهم `book=grade-12&view=grammar`):**
>   - کل جریان `#grammar-g11-3-3` از تشخیصی ۳سؤالی تا `q1..q8` (با تست خطای `to not tell` و دوجوابی `to repair` همراه استدلال/اطمینان)، کارت بازآموزی ۳شاخه‌ای/۴سطری خالص LTR (`pageOverflow: 0`, `maxLtrOverflow: 0` در تمام `14` کادر LTR)، `ref-1`/`ref-2`، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه (شامل مسیر خطای عمدی ۴→۵→۴→۶ روی `buying`)، بنر پایان و **`9/9` چک سبز آفلاین بازیابی ۳بخشی** (`0` هشدار) با موفقیت پاس شد.
>   - پس از ریلود کامل در تم تیره، `practiceProgressByBook["grade-11"]["g11-3-3"].passed === true` در کنار `g11-3-1`، `g11-3-2` و `vision-one:l4-g3` حفظ شد، `completedByBook["grade-11"]` خالی ماند، نشان `تمرین گذرانده شد` روی هر `3` مبحث درس ۳ نمایش یافت و `#grammar-g12-1-1` در پایه دوازدهم کاملاً ایزوله (`g12PanelCount: 0`) باقی ماند.
>   - بازبینی بصری هر ۶ اسکرین‌شات با سرریز افقی **`0px`** (دسکتاپ و موبایل `390×844`)، **`0` خطای کنسول** و **`0` خطای صفحه** تأیید شد و پوشهٔ موقت اسکرین‌شات حذف گردید.
> - **سند جامع و پوشش کل سیستم:** ردیف `g11-3-3` در `grammar-teaching-system-master-plan.md` به `[x]` و `تمرین و بازخورد اضافه شد` به‌روزرسانی شد (پوشش پایه یازدهم: **`۹ / ۹` — ۱۰۰٪ کامل**، درس ۳: **`۳ / ۳`**، مجموع سیستم: **`۲۰` مبحث ثبت‌شده**: ۱۱ پایه دهم + ۹ پایه یازدهم).
> - **تست کامل، بیلد و لینت نهایی:** `npx tsx --test` (**`227 / 227` قبول، `0` شکست**)، `compile_applet` (سبز) و `lint_applet` (`0` خطا و `0` هشدار)؛ بدون هیچ تغییر در `src/components/book/grammar/*` یا `src/data/grade-11/*`.
