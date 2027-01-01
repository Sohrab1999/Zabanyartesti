# نقشهٔ راه اجرایی مبحث `[g11-3-1]` — جملات شرطی نوع اول (`First Conditional`)

> **پایه / کتاب / درس:** پایه یازدهم · `grade-11` (Vision 2) · درس ۳ — **هفتمین مبحث پایه یازدهم (`۷ / ۹`) و نخستین مبحث درس ۳ پایه یازدهم (`۱ / ۳`)**  
> **شناسهٔ مبحث:** `g11-3-1` (کلید سراسری رجیستری: `grade-11:g11-3-1`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۹ (`2026-12-10`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md)  
> - [`../grade-11__g11-1-1_to_g11-3-3.md`](../grade-11__g11-1-1_to_g11-3-3.md) *(خطوط ۶۲۷ تا ۷۴۲)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** تکمیل ۱۰۰٪ پایه دهم (`۱۱ / ۱۱`)، تکمیل ۱۰۰٪ درس ۱ (`۳ / ۳`: `g11-1-1..g11-1-3`) و تکمیل ۱۰۰٪ درس ۲ پایه یازدهم (`۳ / ۳`: `g11-2-1..g11-2-3`) شامل موتور تمرین تطبیقی، زیردیسپچر کتاب‌محور `retrieval-grade-11.ts`، بشکهٔ رجیستری `topics/grade-11-topics.ts`، گارد اختصاصی پایه یازدهم (`grade-11-studio-guard.test.ts`) و UI یکپارچهٔ RTL در نمای «گرامر» و تب «گرامر» درس ۳ در «فهرست»  
> **وضعیت اجرا:** تکمیل شد (`۴ / ۴` قدم تکمیل شده)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور + تجزیه‌گر خالصِ دو بند شرطی (`conditional-clauses.ts`):**
   - هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
   - یک ماژول تجزیه‌گر بند و تشخیص زمان خالصِ آفلاین (`src/lib/grammar-practice/conditional-clauses.ts`) به‌عنوان منبع حقیقت واحد ساخته می‌شود شامل:
     - تفکیک دقیق موقعیت `if` (`"start"` در ابتدای جمله، `"middle"` در وسط جمله، یا `"none"`) به همراه جداسازی `ifClause` و `mainClause` و ثبت وضعیت ویرگول (`hasCommaAfterInitialIf` و `hasCommaBeforeMiddleIf`).
     - **`detectForbiddenIfVerb(ifClause)`** (خط قرمز نکتهٔ ۶ منبع — `grammar.ts` خط ۱۰۵۹): تشخیص قطعی حضور `will`، `'ll`، `won't`، `am/is/are/'m/'s/'re going to`، `would`، `'d` یا `was` در بند `if`.
     - **`detectIfClauseTense(ifClause)`** (قاعدهٔ پایه + نکتهٔ ۵ منبع): تشخیص زمان حال ساده (با بررسی مطابقت `-s/-es` و `doesn't` برای فاعل سوم‌شخص مفرد `he/she/it` و نام‌های مفرد)، حال استمراری (`am/is/are + V-ing` — نکتهٔ ۵ الف) و حال کامل (`have/has + V3` — نکتهٔ ۵ ب)، و کشف سؤالی‌سازی نادرست درون بند `if` (`If does/do/will ...`).
     - **`detectMainClausePattern(mainClause)`** (قاعدهٔ پایه + نکات ۱ تا ۴ منبع): تشخیص `will/'ll/won't + V1`، افعال ناقص (`can, may, must, should, can't, shouldn't, mustn't + V1` — نکتهٔ ۱)، ساختار پرسشی روی جواب شرط (`Will/Can/May/Should/Are/Is + Subj ...` — نکتهٔ ۲)، جملهٔ امری (`V1` / `Please + V1` / `Don't + V1` — نکتهٔ ۳)، `be going to + V1` (نکتهٔ ۴)، و رد صریح اختلاط شرطی نوع دوم/گذشته (`would + V1` یا زمان گذشته در جواب شرط).
2. **دست‌نخوردگی کامل منابع پایه یازدهم + پوشش شفاف تمام ۸ تست واقعی منبع + مدیریت مرز با `g12-2-2`:**
   - فایل‌های `src/data/grade-11/grammar.ts` (خطوط ۹۷۱–۱۰۶۹)، `src/data/grade-11/questions-lesson-3.ts`، `src/data/grade-11/questions-comprehensive.ts` و `src/data/grade-11/quiz-seed.ts` مطلقاً تغییر داده نمی‌شوند.
   - **پوشش کامل بانک تست واقعی منبع (ممیزی واقعی `questions-lesson-3.ts` و `questions-comprehensive.ts` — جمعاً ۸ تست گرامری مرتبط با `g11-3-1`):**
     1. `QUESTIONS_LESSON_3` خط ۴۹ (`If + Present Simple, 'll + V1`): `If you ________ more than 100 dollars, you'll get a 20 percent discount.` ← `buy` (`bought`, `will buy`, `are going to buy`). *(ممیزی دقیق منبع: در توضیح فارسی چاپ‌شده در خط ۴۹ فایل منبع به‌اشتباه عبارت «گذشته ساده» تایپ شده ولی کلید صحیح `answer: 1` همان `buy` یعنی **حال ساده** است؛ فایل منبع بدون دست‌کاری حفظ می‌شود و در بستهٔ تمرینی `g11-3-1` توضیح کاملاً صحیح «زمان حال ساده پس از `if`» ارائه می‌شود).*
     2. `QUESTIONS_LESSON_3` خط ۵۱ (`If + Present Simple, can you + V1?` — ترکیب بند شرط و سؤالی با فعل ناقص): `I think I left my watch at your house. If you ________ it, can you call me?` ← `find` (`found`, `will find`, `finding`).
     3. `QUESTIONS_LESSON_3` خط ۶۲ (**تست کنکوری دو جای‌خالی** — خط قرمز `was`/`will` بعد از `if` + `'ll + V1`): `I think everything will be fine, but if ________ any problem, ________ you, OK?` ← `there is / I'll call` (`there was / I call`, `there will be / I call`, `there was / I called`).
     4. `QUESTIONS_LESSON_3` خط ۶۳ (`If + Present Simple, be going to + V1` + قید `tomorrow` — نکتهٔ ۴ منبع): `If the weather is good, we ________ to have a picnic tomorrow.` ← `are going` (`had gone`, `went`, `were going`).
     5. `QUESTIONS_LESSON_3` خط ۶۴ (**تست کنکوری `if` در وسط جمله** + پل مستقیم از `g11-2-3` با `stop driving`): `I think the air will be clean if people ________.` ← `stop driving their own cars` (`used public transportation`, `will walk to work`, `would cycle to work`).
     6. `QUESTIONS_LESSON_3` خط ۶۸ (**تست کنکوری `be going to` در ابتدا + `if` وسط جمله با منفی سوم‌شخص `doesn't`**): `Kate is going to miss the bus if she ________ hurry up.` ← `doesn't` (`won't`, `didn't`, `couldn't`).
     7. `QUESTIONS_COMPREHENSIVE` خط ۴۳ (پرسش‌وپاسخ شرطی نوع اول در آزمون پایان‌ترم): `What will you do if you have time? → If I have time, I will wash the dishes.`
     8. `QUESTIONS_COMPREHENSIVE` خط ۵۳ (`if` در وسط جمله + `-s` سوم‌شخص مفرد): `Ali will get a prize if he ________ the question correctly. (answer)` ← `answers` (`will answer`, `answered`, `answer`).
   - **مدیریت صریح مرز آموزشی با پایه دوازدهم (`g12-2-2`):**
     - طبق یادداشت خط ۹۸۱ `src/data/grade-11/grammar.ts` و بخش کمبودهای سند بالادستی، در پایه یازدهم صرفاً **شرطی نوع اول** آموزش داده می‌شود؛ `unless` و ساختارهای کامل شرطی نوع صفر، دوم و سوم در پایه دوازدهم (`g12-2-2`) هستند و نباید به‌عنوان انتظار اجباری وارد تمرین‌های `g11-3-1` شوند (تنها منع `would / was` در بند `if` و منع اختلاط `would` در جواب شرط نوع اول مطابق نکتهٔ ۶ منبع آموزش و سنجش می‌شود).
   - **تفکیک شفاف مثال‌های منبع (`origin: "textbook"`) در برابر مثال‌های تکمیلی (`origin: "supplementary"`):**
     - **۸ مثال عینی منبع** از خطوط ۹۹۲ تا ۱۰۶۵ `src/data/grade-11/grammar.ts` (پوشش فرمول پایه، جابه‌جایی و حذف ویرگول، تمام ۶ نکتهٔ کنکوری و مثال غلط نکتهٔ ۶):
       1. `If you study more, you will learn a lot. → You will learn a lot if you study more.` (خط ۹۹۲)
       2. `If you don't go now, you may miss the train.` (خط ۱۰۰۴ — نکتهٔ ۱)
       3. `Will you stay home if it rains in the afternoon?` (خط ۱۰۱۶ — نکتهٔ ۲)
       4. `If he comes here, tell him that I'm not at home.` (خط ۱۰۲۸ — نکتهٔ ۳)
       5. `If Raman wins the competition, he is going to invite us to dinner next Friday.` (خط ۱۰۴۰ — نکتهٔ ۴)
       6. `If you are studying your final exams, you shouldn't use your cell phone.` (خط ۱۰۵۲ — نکتهٔ ۵ الف)
       7. `If he has written the letter, I will post it soon.` (خط ۱۰۵۳ — نکتهٔ ۵ ب)
       8. `If you will study more, you will learn a lot. ✗ / You will learn a lot if you will study more. ✗` (خط ۱۰۶۵ — نکتهٔ ۶)
     - **۴ مثال تکمیلی** دقیق سند بالادستی (`If Sara studies hard, she will pass the exam. / Sara will pass the exam if she studies hard.`، `If you feel tired, you should take a short break.`، `If you have finished your homework, you can watch TV.`، `Don't touch the stove if it is hot.`) با برچسب `origin: "supplementary"`.
3. **بهره‌برداری بدون تغییر از زیرساخت UI موجود (Zero UI Churn) + خلوص ۱۰۰٪ LTR:**
   - هیچ تغییری در `src/components/book/grammar/*` یا `src/lib/grammar-practice/normalizer.ts` انجام نمی‌شود.
   - تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn` و `rightFormulaEn` در `g11-3-1-rules.ts` منحصراً انگلیسی/ASCII (بدون هیچ کاراکتر فارسی درون بلوک‌های `dir="ltr"`) خواهند بود.
4. **پوشش کامل هر ۵ کد خطای سند بالادستی:**
   - `g11-3-1-will-in-if-clause` (`ERR_G11_C1_WILL_IN_IF_CLAUSE`): استفاده از `will`, `'ll`, `won't`, `be going to`, `would` یا `was` در بند `if`.
   - `g11-3-1-missing-third-person-s` (`ERR_G11_C1_MISSING_THIRD_PERSON_S`): فراموشی `-s/-es` (یا آوردن `don't` به‌جای `doesn't`) با فاعل سوم‌شخص مفرد در بند `if`.
   - `g11-3-1-would-in-main-clause` (`ERR_G11_C1_WOULD_IN_MAIN_CLAUSE`): آوردن `would` یا زمان گذشته (`went / had gone / were going / called`) در جواب شرط نوع اول (اختلاط با نوع دوم/گذشته).
   - `g11-3-1-question-on-if-clause` (`ERR_G11_C1_QUESTION_ON_IF_CLAUSE`): سؤالی کردن بند `if` به‌جای جواب شرط (`If does it rain, ...?`).
   - `g11-3-1-comma-error` (`ERR_G11_C1_COMMA_ERROR`): گذاشتن ویرگول پیش از `if` در وسط جمله (`You will learn a lot, if you study more.`) یا حذف ویرگول پس از بند `if` در ابتدای جمله.
5. **کنترل سخت سقف خطوط فایل‌های پایه (`≤ ۱۹۰` خط خام) و آزادسازی ظرفیت پایدار برای کل درس ۳ پایه یازدهم (`g11-3-1..g11-3-3`) و پایه دوازدهم:**
   - **`retrieval-target-types.ts` (ایجاد جدید در قدم ۱ — `≤ ۳۵` خط) + `module-types.ts` (کاهش از `109` به `~93 ≤ 110` خط):**
     - از آنجا که `module-types.ts` اکنون روی `109 / 110` خط قرار دارد و ۱۱ فایل تست پیشین سقف `≤ 110` را روی آن قفل کرده‌اند، اتحاد `RetrievalTargetTense` (همراه با ۳ حالت جدید `g11-3-1-*`) به فایل خالصِ `src/lib/grammar-practice/retrieval-target-types.ts` منتقل و عیناً از `module-types.ts` بازصادرات (`export type { RetrievalTargetTense }`) می‌شود؛ این کار بدون هیچ شکست سازگاری، حدود ۱۷ خط ظرفیت پایدار در `module-types.ts` آزاد می‌کند.
   - **`retrieval-grade-11.ts` (فشرده‌سازی امضاها + افزودن `g11-3-1-` → `≤ 31 ≤ 35` خط):**
     - اکنون روی `32 / 35` خط قرار دارد؛ با تک‌خطی‌کردن امضای `G11Checker` و `checkGrade11RetrievalSentence` (آزادسازی ۴ خط) و افزودن `g11-3-1-` (+۲ خط)، روی **`30 ≤ 35`** خط می‌ماند تا برای `g11-3-2` (`32 ≤ 35`) و `g11-3-3` (`34 ≤ 35`) بدون شکست سقف `35` ظرفیت کامل وجود داشته باشد.
   - **`topics/grade-11-topics.ts` (تبدیل کامنت ۳خطی به ۱خطی + افزودن `G11_3_1_TOPIC` → `13 ≤ 15` خط):**
     - اکنون روی `14 / 15` خط است؛ با تک‌خطی‌کردن کامنت سرصفحه، در `g11-3-1` به **`13 ≤ 15`** می‌رسد و ظرفیت `g11-3-2` (`14 ≤ 15`) و `g11-3-3` (`15 ≤ 15`) را بدون نیاز به تغییر `registry.ts` (`40 ≤ 50`) تضمین می‌کند.
   - **`retrieval-dispatch.ts` (`43 ≤ 45`)، `retrieval-checker.ts` (`159 ≤ 175`)، `registry.ts` (`40 ≤ 50`) و `src/lib/grammar-studio-upgrade.test.ts` (`185`)** همگی **کاملاً دست‌نخورده** باقی می‌مانند.
6. **آغاز درس ۳ پایه یازدهم و انتقال ایزولاسیون مبحث ثبت‌نشده به دومین مبحث درس ۳ (`grade-11:g11-3-2`):**
   - با ثبت `grade-11:g11-3-1` (جمعاً **۱۸ مبحث ثبت‌شده**: ۱۱ در `vision-one` + ۷ در `grade-11`)، نخستین مبحث درس ۳ فعال می‌شود و آزمون ایزولاسیون مبحث ثبت‌نشده در **۱۷ فایل تست پیشین** (`v1-r1.test.ts` تا `v1-l4-g3.test.ts` + `g11-1-1.test.ts` تا `g11-2-3.test.ts`) از `("grade-11", "g11-3-1")` به **`("grade-11", "g11-3-2")`** منتقل می‌گردد.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types.ts                              (قدم ۱ — ایجاد: اتحاد RetrievalTargetTense شامل ۳ حالت g11-3-1-* برای آزادسازی ظرفیت module-types.ts؛ ≤ 35 خط)
    ├── module-types.ts                                        (قدم ۱ — ویرایش کمینه: بازصادرات RetrievalTargetTense از retrieval-target-types.ts؛ ~93 ≤ 110 خط)
    ├── conditional-clauses.ts                                 (قدم ۱ — ایجاد: تجزیه‌گر خالصِ دو بند if/اصلی، تشخیص ویرگول، خط قرمز نکتهٔ ۶، تشخیص زمان‌های بند if و الگوهای ۵گانهٔ جواب شرط؛ ≤ 115 خط)
    ├── retrieval-first-conditional.ts                         (قدم ۱ — ایجاد: بررسی‌کنندهٔ آفلاین ۳ محور بازیابی شرطی نوع اول (پایه/جابه‌جایی، تنوع جواب شرط، حال استمراری/کامل یا سؤالی)؛ ≤ 165 خط)
    ├── retrieval-grade-11.ts                                  (قدم ۱ — ویرایش کمینه: فشرده‌سازی امضا + افزودن پیشوند "g11-3-1-"؛ ≤ 31 ≤ 35 خط؛ retrieval-dispatch.ts دست‌نخورده روی 43 خط)
    ├── topics/
    │   ├── grade-11-topics.ts                                 (قدم ۲ — ویرایش کمینه: تک‌خطی‌سازی کامنت + افزودن G11_3_1_TOPIC؛ 13 ≤ 15 خط؛ registry.ts دست‌نخورده روی 40 خط)
    │   ├── g11-3-1-special-case-variants.ts                   (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه ۱ — گسترش‌های مجاز جواب شرط (ناقص/be going to/امری) و بند if (حال استمراری/کامل) در برابر خط قرمز نکتهٔ ۶؛ ≤ 145 خط)
    │   ├── g11-3-1-special-case-order-question.ts             (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه ۲ — جابه‌جایی بندها با حذف ویرگول + سؤالی‌سازی روی جواب شرط (نکتهٔ ۲) + تست‌های کنکوری L64 و L68؛ ≤ 145 خط)
    │   ├── g11-3-1-rules.ts                                   (قدم ۲ — ایجاد: ۵ کد خطای g11-3-1، نردبان ۳پله‌ای، نقشهٔ ۳شاخه‌ای و جدول تقابلی ۴سطری خالص LTR؛ ≤ 165 خط)
    │   ├── g11-3-1-items.ts                                   (قدم ۲ — ایجاد: ۸ تمرین اصلی در ۳ قالب mcq/fill-blank/word-order شامل تست‌های L49/L51/L62/L63/C53، پرسش استدلال/اطمینان، تلهٔ tomorrow و بازنویسی حذف ویرگول؛ ≤ 185 خط)
    │   ├── g11-3-1-extra-items.ts                             (قدم ۲ — ایجاد: ۲ تمرین تقویتی (if اول/وسط + قید آینده) + ۲ تمرین انتقالی با پوشش نکتهٔ ۱ و تست C43 آزمون جامع؛ ≤ 115 خط)
    │   └── g11-3-1.ts                                         (قدم ۲ — ایجاد: متادیتا، تشخیصی ۳سؤالی، ۸ مثال عینی منبع + ۴ تکمیلی، بازیابی ۳بخشی، مسیر نرم جایگزین‌های جواب شرط و معیار ۶ پاسخ؛ ≤ 165 خط)
    └── __tests__/
        ├── first-conditional-retrieval.test.ts                (قدم ۱ — ایجاد: تست تجزیه‌گر بند، خط قرمز نکتهٔ ۶، هر ۳ محور بازیابی g11-3-1، سازگاری با g11-1-1..g11-2-3 و پایه دهم و سقف خطوط؛ ≤ 165 خط)
        ├── g11-3-1.test.ts                                    (قدم ۲ — ایجاد: تست رجیستری ۱۸ مبحث، ۸ مثال منبع + ۸ تست واقعی، هر ۵ کد خطا، دو چرخهٔ ۶مرحله‌ای، LTR خالص و سقف خطوط؛ ≤ 185 خط)
        ├── v1-r1.test.ts .. g11-2-3.test.ts (۱۷ فایل)         (قدم ۲ — ویرایش کمینه: انتقال آزمون مبحث ثبت‌نشده به grade-11:g11-3-2)
        └── grade-11-studio-guard.test.ts                      (قدم ۳ — ویرایش: افزودن استقلال استور grade-11:g11-3-1 کنار g11-1-1..g11-2-3 و vision-one و completedByBook=["g11-3-2"] + سقف فایل‌های جدید؛ ≤ 165 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | تفکیک `retrieval-target-types.ts` + تجزیه‌گر بندهای شرطی (`conditional-clauses.ts`) و بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی `g11-3-1` + اتصال به `retrieval-grade-11.ts` | Domain / Pure Logic | `retrieval-target-types.ts` (`25 ≤ 35`)، `module-types.ts` (`93 ≤ 110`)، `conditional-clauses.ts` (`111 ≤ 115`)، `retrieval-first-conditional.ts` (`153 ≤ 165`)، `retrieval-grade-11.ts` (`29 ≤ 35`) + تست واحد (`146 ≤ 165`) | زیرساخت `g11-2-3` | تکمیل شد |
| **قدم ۲** | بستهٔ محتوای `grade-11:g11-3-1` (۵ کد خطا، ۲ چرخهٔ ۶مرحله‌ای، پوشش ۸ تست واقعی منبع، جدول ۴سطری LTR) و ثبت در `grade-11-topics.ts` | Content / Registry | `g11-3-1*.ts` (`6` فایل: `104, 111, 126, 166, 90, 158`)، `grade-11-topics.ts` (`13 ≤ 15`)، `g11-3-1.test.ts` (`182 ≤ 185`) + انتقال ۱۷ تست به `g11-3-2` | قدم ۱ | تکمیل شد |
| **قدم ۳** | گسترش گارد استقلال استور پایه یازدهم (`۷ / ۹` — آغاز درس ۳) و دروازهٔ سقف خطوط | Integration / Guard | `grade-11-studio-guard.test.ts` (`123 ≤ 165`؛ استقلال `g11-3-1` از `g11-1-1..g11-2-3`، `vision-one` و `completedByBook=["g11-3-2"]`) | قدم ۱ و ۲ | تکمیل شد |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (نمای گرامر + تب گرامر درس ۳، روشن/تیره/موبایل) و سند جامع | QA / Verification | ممیزی زنده روی `#grammar-g11-3-1`، تأیید هم‌زیستی با `g11-2-3` و ایزولاسیون `g11-3-2`/`g11-3-3`، RTL/LTR خالص، Lint/Build و سند جامع | قدم ۳ | تکمیل شد |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** تفکیک `retrieval-target-types.ts`، تجزیه‌گر بندهای شرطی و بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی `g11-3-1` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای `grade-11:g11-3-1` و ثبت در `grade-11-topics.ts` (`Content & Registry`)
- [x] **قدم ۳:** گسترش گارد استقلال استور پایه یازدهم و دروازهٔ سقف خطوط (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: تفکیک `retrieval-target-types.ts`، تجزیه‌گر بندهای شرطی و بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی `g11-3-1` (`Domain Extensions`)

**هدف:** آزادسازی پایدار ظرفیت خطوط در `module-types.ts` (با استخراج `RetrievalTargetTense` به `retrieval-target-types.ts`)؛ ساخت تجزیه‌گر خالصِ دو بند شرطی (`conditional-clauses.ts`) که موقعیت `if`، قاعدهٔ ویرگول، خط قرمز نکتهٔ ۶ (`will / be going to / would / was` بعد از `if`)، سه زمان مجاز بند `if` (حال ساده + مطابقت سوم‌شخص، حال استمراری، حال کامل) و پنج الگوی مجاز جواب شرط (`will`, `can/may/must/should`, `be going to`, امری، پرسشی) را به‌صورت ۱۰۰٪ آفلاین تشخیص می‌دهد؛ پیاده‌سازی بررسی‌کنندهٔ بازیابی ۳بخشی `retrieval-first-conditional.ts`؛ و اتصال آن به `retrieval-grade-11.ts` بدون تغییر در `retrieval-dispatch.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-target-types.ts` *(سقف ≤ ۳۵ خط؛ واقعی: `25` خط)*
  - انتقال کامل اتحاد `RetrievalTargetTense` از `module-types.ts` + افزودن یک سطر برای ۳ حالت جدید:
    `"g11-3-1-basic-swap" | "g11-3-1-main-variants" | "g11-3-1-if-variants-question"`.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/module-types.ts` *(سقف سخت ≤ ۱۱۰ خط؛ واقعی: `93` خط)*
  - ایمپورت و بازصادرات `RetrievalTargetTense` از `./retrieval-target-types` تا تمام ایمپورت‌های موجود در کل پروژه بدون هیچ تغییری کار کنند.
- [x] **ایجاد:** `src/lib/grammar-practice/conditional-clauses.ts` *(سقف ≤ ۱۱۵ خط؛ واقعی: `111` خط)*
  - `splitConditionalSentence(sentence)` ← استخراج دقیق `ifPosition` (`"start" | "middle" | "none"`), `ifClause`, `mainClause`, `hasCommaAfterInitialIf`, `hasCommaBeforeMiddleIf`.
  - `detectForbiddenIfVerb(ifClause)` ← کشف `will`, `'ll`, `won't`, `am/is/are/'m/'s/'re going to`, `would`, `'d + V1` و `was` درون بند `if` (خط قرمز نکتهٔ ۶ منبع).
  - `detectIfClauseQuestion(ifClause)` ← کشف سؤالی‌سازی اشتباه روی بند `if` (مانند `if does it rain` یا `if will he come`).
  - `detectIfClauseTense(ifClause)` ← تشخیص `"present-continuous"` (`am/is/are + V-ing` با تمایز از `going to`), `"present-perfect"` (`have/has/'ve/'s + V3`), `"present-simple"` (با هشدار نبود `-s` روی فعلِ ساده پس از `he/she/it` مانند `if he come / if it rain`), یا `"past-or-invalid"`.
  - `detectMainClausePattern(mainClause)` ← تشخیص `"would-or-past"` (تلهٔ اختلاط نوع دوم)، `"question"` (`will/can/may/should/are/is + Subj` یا علامت `?` روی جواب شرط)، `"going-to"` (`am/is/are + going to + V1`)، `"modal"` (`can/may/must/should/can't/shouldn't/mustn't + V1`)، `"will"` (`will/'ll/won't + V1`)، `"imperative"` (`V1` / `please + V1` / `don't + V1`) یا `"other"`.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-first-conditional.ts` *(سقف ≤ ۱۶۵ خط؛ واقعی: `153` خط)*
  - تابع خالص `checkFirstConditionalRetrievalSentence(sentence, lower, field, disclaimerFa)` با تحلیل ۳ محور بازیابی:
    1. **`g11-3-1-basic-swap` (الگوی پایه یا جابه‌جایی بندها + خط قرمز `if` + ویرگول):**
       - چک ۱ (`g11-3-1-if-red-line`): وجود بند `if` و عاری بودن کامل بند `if` از `will / be going to / would / was` (رد صریح `If it will rain...` و `If he was...` با توضیح نکتهٔ ۶).
       - چک ۲ (`g11-3-1-tense-harmony`): زمان حال در بند `if` (با هشدار نبود `-s` برای سوم‌شخص مفرد) + وجود `will` (و پذیرش سازگار `can/may/must/should/be going to` با یادآوری مسیر نرمِ جایگزین مجاز) در جواب شرط و رد صریح `would` در جواب شرط.
       - چک ۳ (`g11-3-1-comma-and-complete`): کامل بودن جمله (حداقل ۶ واژه) + رعایت قاعدهٔ ویرگول (وجود ویرگول پس از بند `If` در ابتدا؛ نبود ویرگول پیش از `if` در وسط جمله).
    2. **`g11-3-1-main-variants` (گسترش جواب شرط — افعال ناقص `can/may/must/should`، `be going to` یا جملهٔ امری):**
       - چک ۱ (`g11-3-1-mv-if-clean`): وجود بند `if` با زمان حال و بدون `will / going to / would / was`.
       - چک ۲ (`g11-3-1-mv-expanded-main`): به‌کارگیری یکی از ۳ جایگزین مجاز نکات ۱، ۳ و ۴ منبع در جواب شرط (فعل ناقص، `be going to` یا جملهٔ امری `V1 / don't + V1`) و رد `would`.
       - چک ۳ (`g11-3-1-mv-complete`): کامل بودن دو بند و رعایت قاعدهٔ ویرگول.
    3. **`g11-3-1-if-variants-question` (گسترش بند `if` با حال استمراری/کامل یا جملهٔ شرطی پرسشی — نکات ۲ و ۵):**
       - چک ۱ (`g11-3-1-iq-valid-if`): بند `if` بدون فعل ممنوعه و بدون سؤالی‌سازی نادرست درون بند `if` (`If does it rain...?` ✗).
       - چک ۲ (`g11-3-1-iq-target-pattern`): حضور حداقل یکی از الگوهای هدف: (الف) حال استمراری در بند `if` (`If you are studying...`)، (ب) حال کامل در بند `if` (`If he has written... / If you have finished...`)، یا (ج) سؤالی‌سازی استاندارد روی جواب شرط (`Will you stay home if it rains?` / `Can you call me if you find it?`).
       - چک ۳ (`g11-3-1-iq-complete`): کامل بودن دو بند، عدم استفاده از `would` و سازگاری نگارشی (ویرگول یا علامت سؤال).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-11.ts` *(سقف سخت ≤ ۳۵ خط؛ واقعی: `29` خط)*
  - تک‌خطی‌سازی امضای `G11Checker` و `checkGrade11RetrievalSentence` + افزودن ایمپورت `checkFirstConditionalRetrievalSentence` و ردیف `["g11-3-1-", checkFirstConditionalRetrievalSentence]` در `GRADE_11_CHECKERS`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/first-conditional-retrieval.test.ts` *(سقف ≤ ۱۶۵ خط؛ واقعی: `146` خط)*
  - آزمون تجزیه‌گر بندها (`start` / `middle`، تشخیص ویرگول، خط قرمز نکتهٔ ۶، تشخیص ۵ الگوی جواب شرط و ۳ زمان بند `if`).
  - آزمون هر ۳ محور بازیابی روی جملات معتبر منبع و تکمیلی (`If it rains tomorrow, we will stay at home.`، `You will learn a lot if you study more.`، `If you don't go now, you may miss the train.`، `If he comes here, tell him that I am not at home.`، `If Raman wins the competition, he is going to invite us to dinner.`، `If you are studying your final exams, you should not use your phone.`، `If he has written the letter, I will post it soon.`، `Will you stay home if it rains in the afternoon?`) و تله‌های هدف (`If it will rain tomorrow, we will stay at home.`، `If he come here, I will tell him.`، `If it rains, we would stay at home.`، `You will learn a lot, if you study more.`، `If does it rain, will you stay home?`، `If he was coming, tell him.`) + سازگاری با `g11-1-1..g11-2-3` و پایه دهم + کنترل سقف خطوط و خلوص Pure TS.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین (`193`) + تست جدید `first-conditional-retrieval.test.ts` (`6` تست) جمعاً **`199 / 199`** ۱۰۰٪ سبز شدند.
- [x] تمام فایل‌ها زیر سقف مجاز (`retrieval-target-types.ts = 25 ≤ 35`، `module-types.ts = 93 ≤ 110`، `retrieval-dispatch.ts = 43 ≤ 45` دست‌نخورده، `retrieval-grade-11.ts = 29 ≤ 35`، `conditional-clauses.ts = 111 ≤ 115`، `retrieval-first-conditional.ts = 153 ≤ 165`، `first-conditional-retrieval.test.ts = 146 ≤ 165`) و بدون ایمپورت React/DOM بوده و `compile_applet` + `lint_applet` بدون خطا عبور کردند.

> **نتیجهٔ ممیزی قدم ۱ (`2026-12-10` — Domain Extensions برای `grade-11:g11-3-1`):**
> - **تست واحد (`npx tsx --test`):** **`199` قبول / `0` شکست** (`193` تست پیشین + `6` تست جدید در `first-conditional-retrieval.test.ts` با پوشش کامل تجزیه‌گر بندها، خط قرمز نکتهٔ ۶، هر ۳ محور بازیابی، جملات معتبر و تله‌های هدف، سازگاری با `g11-2-3` و پایه دهم، و قفل سقف خطوط).
> - **کنترل سقف خطوط خام (`split("\n").length`) و خلوص Pure TS:** `retrieval-target-types.ts` (`25 ≤ 35`)، `module-types.ts` (`93 ≤ 110`)، `retrieval-dispatch.ts` (`43 ≤ 45` دست‌نخورده)، `retrieval-grade-11.ts` (`29 ≤ 35`)، `conditional-clauses.ts` (`111 ≤ 115`)، `retrieval-first-conditional.ts` (`153 ≤ 165`)، `first-conditional-retrieval.test.ts` (`146 ≤ 165`) — همگی `≤ 190` خط و با صفر ایمپورت React/DOM و بدون هیچ دست‌کاری در `src/components/book/grammar/*` یا `src/data/grade-11/*`.
> - **ساخت و لینت (`compile_applet` + `lint_applet`):** هر دو کاملاً سبز با `0` خطای TypeScript و `0` خطا/هشدار ESLint (خطای اولیهٔ نام تایپ `RetrievalCheckItem` و فیلد `severity` کشف و پیش از پایان قدم برطرف شد).

---

### قدم ۲: بستهٔ محتوای اختصاصی `grade-11:g11-3-1` و ثبت در `grade-11-topics.ts` (`Content & Registry`)

**هدف:** تدوین کامل محتوای آموزشی مبحث `grade-11:g11-3-1` شامل هر ۵ کد خطای سند بالادستی با نردبان ۳پله‌ای، نقشهٔ تصمیم‌گیری ۳شاخه‌ای و جدول تقابلی ۴سطری خالص LTR، **۲ چرخهٔ ۶مرحله‌ای مورد ویژه** (۱: گسترش‌های مجاز جواب شرط و بند `if` در نکات ۱، ۳، ۴ و ۵ در برابر خط قرمز نکتهٔ ۶؛ ۲: جابه‌جایی بندها با حذف ویرگول و سؤالی‌سازی روی جواب شرط در نکتهٔ ۲ به‌همراه تست‌های کنکوری `L64` و `L68`)، ۸ تمرین اصلی در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش عینی تست‌های منبع (`L49, L51, L62, L63, C53`)، پرسش استدلال/اطمینان، تلهٔ `tomorrow` و بازنویسی حذف ویرگول، ۲ تمرین تقویتی (یک مورد `If` در ابتدا و یک مورد `if` در وسط با قید آینده) + ۲ تمرین انتقالی (پوشش نکتهٔ ۱ و `C43`), بازیابی ۳بخشی و ثبت در `grade-11-topics.ts` بدون تغییر `registry.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-3-1-special-case-variants.ts` *(سقف ≤ ۱۴۵ خط؛ واقعی: `104` خط)*
  - صادرات `G11_3_1_SPECIAL_CASE_VARIANTS: SpecialCaseModule` — **چرخهٔ ۶مرحله‌ای مورد ویژه ۱** (`g11-3-1-sc-main-and-if-variants` — خطوط ۹۹۶–۱۰۶۵ منبع):
    - گام ۱–۳: قاعدهٔ عمومی (`If + Present Simple, will + V1`) ↔ شرط ویژه (گسترش جواب شرط به `can/may/must/should`, `be going to` و جملهٔ امری؛ گسترش بند `if` به حال استمراری `are studying` و حال کامل `has written`؛ همراه با خط قرمز ثابت نکتهٔ ۶: ممنوعیت مطلق `will / be going to / would / was` پس از `if`). مقایسهٔ عینی منبع: `If he has written the letter, I will post it soon. / If you are studying your final exams, you shouldn't use your cell phone.` ↔ `If he will write the letter, please post it. ✗ / If he was coming, tell him. ✗`.
    - گام ۴ (تشخیص عیناً از سند بالادستی — `mcq`): «کدام جمله از نظر گرامر پایه یازدهم **درست** است؟» ← `If you are studying right now, I won't disturb you.` (در برابر `If you will study hard, you pass.`، `If he was coming, tell him.`، `If you are going to study, I won't disturb you.`).
    - گام ۵ (راهنمای متمرکز): طبق نکات ۵ و ۶ منبع، بعد از `if` هرگز `will`، `be going to` یا `was` نمی‌آید، اما حال استمراری (`are studying`) و حال کامل (`has written`) کاملاً مجازند.
    - گام ۶ (۲ تثبیت عیناً برگرفته از سند بالادستی):
      - `g11-3-1-sc1-c1` (`fill-blank` — جواب شرط امری طبق نکتهٔ ۳): `If the phone rings, ___ (answer) it.` ← `answer` (نگاشت `will answer` به `g11-3-1-will-in-if-clause` یا توضیح امری، `answers` به `g11-3-1-missing-third-person-s`، `would answer` به `g11-3-1-would-in-main-clause`).
      - `g11-3-1-sc1-c2` (`fill-blank` — حال کامل در بند شرط طبق نکتهٔ ۵): `If you ___ (finish — present perfect) your lunch, you can go out.` ← `have finished` (معادل `'ve finished`؛ نگاشت `will finish` به `g11-3-1-will-in-if-clause`، `has finished` به `g11-3-1-missing-third-person-s`، `finished` به `g11-3-1-would-in-main-clause`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-3-1-special-case-order-question.ts` *(سقف ≤ ۱۴۵ خط؛ واقعی: `111` خط)*
  - صادرات `G11_3_1_SPECIAL_CASE_ORDER_QUESTION: SpecialCaseModule` — **چرخهٔ ۶مرحله‌ای مورد ویژه ۲** (`g11-3-1-sc-clause-swap-and-questions` — خطوط ۹۸۱–۱۰۱۸ و ۱۰۵۸–۱۰۶۵ منبع):
    - گام ۱–۳: قاعدهٔ عمومی (`If` در ابتدای جمله با ویرگول بین دو بند) ↔ شرط ویژه (۱. می‌توان جواب شرط را به ابتدا آورد و `if` را وسط جمله گذاشت؛ در این حالت **ویرگول حذف می‌شود** اما خط قرمز `if` همچنان همراهِ بندِ متصل به `if` باقی می‌ماند! ۲. برای سؤالی کردن جملهٔ شرطی، **فقط جواب شرط** سؤالی می‌شود و بند `if` همیشه خبری می‌ماند). مقایسهٔ عینی منبع: `If you study more, you will learn a lot.` ↔ `You will learn a lot if you study more.` و `Will you stay home if it rains in the afternoon?` ↔ `If does it rain in the afternoon, will you stay home? ✗`.
    - گام ۴ (تشخیص — `mcq`): «کدام جملهٔ شرطی پرسشی هم از نظر سؤالی‌سازی و هم از نظر نگارش ویرگول کاملاً **درست** است؟» ← `Will you stay home if it rains in the afternoon?` (در برابر `If does it rain in the afternoon, will you stay home?`، `Will you stay home if it will rain in the afternoon?`، `Will you stay home, if it rains in the afternoon?`).
    - گام ۵ (راهنمای متمرکز): در جملهٔ پرسشی، بند `if` خبری می‌ماند و جای فاعل و فعل کمکی فقط در جواب شرط عوض می‌شود (`Will you stay...?`)؛ همچنین پیش از `if` در وسط جمله ویرگول گذاشته نمی‌شود.
    - گام ۶ (۲ تثبیت — پوشش عینی دو تست کنکوری `QUESTIONS_LESSON_3` خطوط ۶۴ و ۶۸ با `if` در وسط جمله):
      - `g11-3-1-sc2-c1` (`mcq` — عیناً از `QUESTIONS_LESSON_3` خط ۶۴، پل از `g11-2-3`): `I think the air will be clean if people ________.` ← `stop driving their own cars` (`used public transportation`, `will walk to work`, `would cycle to work`).
      - `g11-3-1-sc2-c2` (`mcq` — عیناً از `QUESTIONS_LESSON_3` خط ۶۸، `be going to` در ابتدا + منفی سوم‌شخص در بند `if`): `Kate is going to miss the bus if she ________ hurry up.` ← `doesn't` (`won't`, `didn't`, `couldn't`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-3-1-rules.ts` *(سقف ≤ ۱۶۵ خط؛ واقعی: `126` خط)*
  - هر ۵ کد خطای سند بالادستی با نردبان ۳پله‌ای:
    1. `g11-3-1-will-in-if-clause`
    2. `g11-3-1-missing-third-person-s`
    3. `g11-3-1-would-in-main-clause`
    4. `g11-3-1-question-on-if-clause`
    5. `g11-3-1-comma-error`
  - تعریف `G11_3_1_REMEDIATION` (`triggerAfterConsecutive: 2` — «قانون خط قرمز `if`» با تمام فرمول‌های ۱۰۰٪ خالص LTR):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری):**
      1. `۱. اول محل if را پیدا کن (خط قرمز)`: `If + Present Simple / Continuous / Perfect (NO will / going to / would / was)` — نشانه: حتی با قید `tomorrow / next week`، هرگز پس از `if` از `will / be going to / would / was` استفاده نکن — مثال: `If it rains tomorrow, we will stay home.`
      2. `۲. انتخاب‌های مجاز جواب شرط`: `will / can / may / must / should + V1 | be going to + V1 | V1 / Don't + V1` — نشانه: برای آیندهٔ قطعی `will`، احتمال/توصیه فعل ناقص، قصد `be going to` و دستور/پیشنهاد فعل امری — مثال: `If he comes here, tell him I am not home.`
      3. `۳. جابه‌جایی، ویرگول و سؤالی‌سازی`: `If + S + V, S + will + V1 | S + will + V1 if + S + V | Will + S + V1 if + S + V?` — نشانه: `If` در ابتدا ← ویرگول لازم؛ `if` در وسط ← ویرگول حذف؛ سؤالی‌سازی فقط روی جواب شرط — مثال: `Will you stay home if it rains?`
    - **`comparisonRows` (جدول تقابلی ۴سطری خالص LTR):**
      1. خط قرمز `if` حتی با قید `tomorrow`: `If it rains tomorrow, we will stay home.` ↔ `NOT: If it will rain / is going to rain tomorrow`
      2. `-s` سوم‌شخص / `doesn't` در `if` و منع `would` در جواب شرط: `If he comes / doesn't hurry, he will miss it.` ↔ `NOT: If he come / won't hurry, he would miss it.`
      3. گسترش‌های مجاز بند `if` و جواب شرط (نکات ۱ تا ۵): `If he has written..., post it. | are studying -> shouldn't` ↔ `NOT: If he will write... | NOT: If he was studying...`
      4. جابه‌جایی بندها (ویرگول) و سؤالی کردن روی جواب شرط: `You will learn if you study. | Will you stay if it rains?` ↔ `NOT: learn, if you study. | NOT: If does it rain, will you stay?`
    - **`reinforcementItemIds`:** `["g11-3-1-ref-1", "g11-3-1-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-3-1-items.ts` *(سقف ≤ ۱۸۵ خط؛ واقعی: `166` خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش عینی تست‌های `L49, L51, L62, L63, C53` منبع، پرسش استدلال/اطمینان، تلهٔ `tomorrow` و بازنویسی حذف ویرگول:**
    1. `g11-3-1-q1` (`easy` · `mcq` · `textbook` — عیناً از `QUESTIONS_LESSON_3` خط ۴۹): `If you ________ more than 100 dollars, you'll get a 20 percent discount.` ← `buy` (`bought`, `will buy`, `are going to buy`).
    2. `g11-3-1-q2` (`easy` · `mcq` · `textbook` — عیناً از `QUESTIONS_LESSON_3` خط ۵۱): `I think I left my watch at your house. If you ________ it, can you call me?` ← `find` (`found`, `will find`, `finding`).
    3. `g11-3-1-q3` (`easy` · `fill-blank` · `textbook` — عیناً از `QUESTIONS_COMPREHENSIVE` خط ۵۳، `if` در وسط + `-s` سوم‌شخص + تفکیک املایی): `Ali will get a prize if he ___ (answer) the question correctly.` ← `answers` (نگاشت `will answer` / `is going to answer` به `g11-3-1-will-in-if-clause`، `answer` به `g11-3-1-missing-third-person-s`، `answered` / `would answer` به `g11-3-1-would-in-main-clause`؛ لغزش املایی واقعی مانند `answrs` ← `spelling-mistake`).
    4. `g11-3-1-q4` (`medium` · `mcq` · `textbook` — عیناً از `QUESTIONS_LESSON_3` خط ۶۳، نکتهٔ ۴ `be going to` + `tomorrow`): `If the weather is good, we ________ to have a picnic tomorrow.` ← `are going` (`had gone`, `went`, `were going`).
    5. `g11-3-1-q5` (`medium` · `mcq` · `textbook` — عیناً از `QUESTIONS_LESSON_3` خط ۶۲، **تست کنکوری دو جای‌خالی** + **پرسش استدلال و اطمینان سند بالادستی**): `I think everything will be fine, but if ________ any problem, ________ you, OK?` ← `there is / I'll call` (`there was / I call`, `there will be / I call`, `there was / I called`) + پرسش استدلال: «چگونه زمانِ این دو جای خالی را تشخیص دادی و چقدر از پاسخت مطمئنی؟» + `transferItemId: "g11-3-1-tr-1"`.
    6. `g11-3-1-q6` (`medium` · `fill-blank` · `supplementary` — **تلهٔ طلایی قید آینده `tomorrow` درون بند `if`**، مناسب تست بازآموزی خط قرمز `if`): `Complete the if-clause (watch the future cue "tomorrow"): If it ___ (rain) tomorrow, we will stay at home.` ← `rains` (نگاشت `will rain` / `'ll rain` / `is going to rain` به `g11-3-1-will-in-if-clause`، `rain` به `g11-3-1-missing-third-person-s`، `rained` / `would rain` به `g11-3-1-would-in-main-clause`؛ لغزش املایی مانند `raims` ← `spelling-mistake`).
    7. `g11-3-1-q7` (`hard` · `fill-blank` · `textbook` — تمرین جابه‌جایی و حذف ویرگول برگرفته از مثال خط ۹۹۲ منبع): `Rewrite with "if" in the middle (drop the comma): "If you study more, you will learn a lot." → You will learn a lot ___` ← `if you study more.` (معادل بدون نقطه؛ نگاشت `, if you study more` به `g11-3-1-comma-error`، `if you will study more` به `g11-3-1-will-in-if-clause`، `if you studied more` به `g11-3-1-would-in-main-clause`) + `transferItemId: "g11-3-1-tr-2"`.
    8. `g11-3-1-q8` (`hard` · `word-order` · `textbook` — عیناً از مثال نکتهٔ ۲ خط ۱۰۱۶ منبع برای سؤالی‌سازی روی جواب شرط): مرتب‌سازی `Will you stay home if it rains in the afternoon?` با بانک واژه `["if", "Will", "in the afternoon?", "it rains", "you stay", "home"]` (پذیرش با/بدون علامت سؤال؛ نگاشت ترتیب نادرست به `g11-3-1-question-on-if-clause`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-3-1-extra-items.ts` *(سقف ≤ ۱۱۵ خط؛ واقعی: `90` خط)*
  - ۲ تمرین تقویتی فوری پس از بازآموزی «قانون خط قرمز `if`» (دقیقاً مطابق سند بالادستی: یکی با `If` در ابتدا و یکی با `if` در وسط همراه با قید آینده):
    - `g11-3-1-ref-1` (`easy` · `mcq` · `supplementary` — `If` در ابتدا + `tomorrow`): `If Sara ________ hard tomorrow, she will pass the exam.` ← `studies` (`will study`, `study`, `is going to study`).
    - `g11-3-1-ref-2` (`medium` · `mcq` · `textbook` — برگرفته از خط ۱۰۴۰ منبع، `if` در وسط + `next Friday`): `Raman is going to invite us to dinner next Friday if he ________ the competition.` ← `wins` (`will win`, `win`, `would win`).
  - ۲ تمرین انتقالی پس از خطا (عیناً از مثال نکتهٔ ۱ خط ۱۰۰۴ و `QUESTIONS_COMPREHENSIVE` خط ۴۳):
    - `g11-3-1-tr-1` (`medium` · `mcq` · `textbook` — خط ۱۰۰۴ منبع با `may` و منفی `don't`): `If you ________ now, you may miss the train.` ← `don't go` (`won't go`, `didn't go`, `doesn't go`).
    - `g11-3-1-tr-2` (`hard` · `mcq` · `textbook` — عیناً از `QUESTIONS_COMPREHENSIVE` خط ۴۳): `What will you do if you have time? — ________` ← `If I have time, I will wash the dishes.` (`If I will have time, I will wash the dishes.`, `If I have time, I would wash the dishes.`, `I will wash the dishes, if I have time.`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-3-1.ts` *(سقف ≤ ۱۶۵ خط؛ واقعی: `158` خط)*
  - `bookId: "grade-11"`, `lessonId: "g11-3-1"`, `lessonNumber: 3`, `titleFa: "جملات شرطی نوع اول (First Conditional)"`.
  - **پیش‌نیازها:** `r1` (زمان حال ساده و حال استمراری با `-s/-es` و `don't/doesn't`)، `l1-g1` (آینده ساده با `will` و `be going to`)، `l4-g2` (افعال ناقص `can, may, must, should`) و `g11-2-1` (زمان حال کامل).
  - **بررسی تشخیصی ۳سؤالی آغازین دقیق سند بالادستی:**
    1. `If it ___ (rain) tomorrow, we ___ (stay) at home.` ← `rains / will stay` (در برابر `will rain / stay`, `rain / will stay`, `rains / would stay`)
    2. کدام گزینه از نظر نگارشی و گرامری درست است؟ ← `If he comes, I'll tell him.` (در برابر `If he will come, I'll tell him.`, `If he come, I'll tell him.`)
    3. در جملهٔ `If you see Ali, tell him to call me.` چرا در جواب شرط `will` وجود ندارد؟ ← `چون جواب شرط می‌تواند جملهٔ امری باشد (نکتهٔ ۳ منبع)`
  - **۸ مثال عینی منبع (`origin: "textbook"`) + ۴ مثال تکمیلی (`origin: "supplementary"`).**
  - **`specialCases`:** `[G11_3_1_SPECIAL_CASE_VARIANTS, G11_3_1_SPECIAL_CASE_ORDER_QUESTION]`.
  - **راهنمای ایمن مسیر ابهام (`ambiguousFallbackFa`):** توضیح صریح دربارهٔ (۱) پذیرش جایگزین‌های معنایی مجاز در جواب شرط (`can / may / must / should / be going to`) وقتی صورت سؤال فعل خاصی را قید نکرده باشد؛ (۲) مجاز بودن شکل‌های مخفف استاندارد (`'ll`, `won't`, `don't`, `doesn't`)؛ (۳) مرز آموزشی با پایه دوازدهم (`unless` و شرطی نوع صفر/دوم در `g12-2-2` تدریس می‌شوند)؛ و (۴) خط قرمز ثابت ممنوعیت `will / be going to / would / was` بلافاصله پس از `if`.
  - **پیکربندی تمرین بازیابی بعدی (`retrievalPrompt` — ۳بخشی):**
    1. `g11-3-1-ret-basic` (`g11-3-1-basic-swap`): جملهٔ شرطی نوع اول با الگوی پایه یا جابه‌جایی بندها (رعایت خط قرمز `if` و قاعدهٔ ویرگول).
    2. `g11-3-1-ret-main-variants` (`g11-3-1-main-variants`): جملهٔ شرطی با جواب شرط گسترده (فعل ناقص `can/may/must/should`، `be going to` یا جملهٔ امری).
    3. `g11-3-1-ret-if-question` (`g11-3-1-if-variants-question`): جملهٔ شرطی با حال استمراری یا حال کامل در بند `if` (نکتهٔ ۵) یا جملهٔ شرطی پرسشی روی جواب شرط (نکتهٔ ۲).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 6, minDistinctFormats: 3, requireSpecialCase: true }` (حداقل ۶ پاسخ درست در هر ۳ قالب + عبور از هر دو چرخهٔ ۶مرحله‌ای مورد ویژه؛ یادآوری صریح اینکه پایان این جلسه معادل تسلط پایدار نیست و تثبیت نهایی پس از مرور ۵روزه و تقابل با شرطی نوع دوم در `g12-2-2` ارزیابی می‌شود).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-11-topics.ts` *(سقف سخت ≤ ۱۵ خط؛ واقعی: `13` خط)*
  - تک‌خطی‌سازی کامنت سرصفحه و افزودن `G11_3_1_TOPIC` به `GRADE_11_TOPICS` (بدون هیچ تغییری در `registry.ts` روی `40` خط).
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g11-3-1.test.ts` *(سقف ≤ ۱۸۵ خط؛ واقعی: `182` خط)* + ویرایش کمینهٔ **۱۷ فایل تست پیشین** (`v1-r1.test.ts` تا `v1-l4-g3.test.ts` و `g11-1-1.test.ts` تا `g11-2-3.test.ts` برای انتقال آزمون مبحث ثبت‌نشده از `grade-11:g11-3-1` به **`grade-11:g11-3-2`**).
  - آزمون رجیستری کامل `۱۸` مبحث (`۱۱` پایه دهم + `۷` پایه یازدهم — آغاز درس ۳) و ایزوله‌بودن `grade-11:g11-3-2`، تطابق عین‌به‌عین ۸ مثال منبع + ۸ تست واقعی `L49..L68/C43/C53`، شلیک دقیق هر ۵ کد خطا، اجرای سرتاسری جلسه با بازآموزی «قانون خط قرمز `if`» و جدول ۴سطری خالص LTR، عبور از هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، بازیابی ۳بخشی و کنترل خودکار سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] تمام فایل‌های تست واحد (`204 / 204`) ۱۰۰٪ سبز شدند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشته (`registry.ts = 40 ≤ 50`، `grade-11-topics.ts = 13 ≤ 15`، `retrieval-dispatch.ts = 43 ≤ 45`، `retrieval-grade-11.ts = 29 ≤ 35`، `module-types.ts = 93 ≤ 110`) و `src/data/grade-11/*` دست‌نخورده باقی ماند.

> **نتیجهٔ ممیزی قدم ۲ (`2026-12-10` — Content & Registry برای `grade-11:g11-3-1`):**
> - **تست واحد (`npx tsx --test`):** **`204` قبول / `0` شکست** (`199` تست پیشین + `5` تست سرتاسری جدید در `g11-3-1.test.ts` + انتقال ایزولاسیون مبحث ثبت‌نشده در هر `17` تست پیشین به `grade-11:g11-3-2`).
> - **تطابق با منبع و خلوص LTR:** تمام `8` مثال منبع عین‌به‌عین در `src/data/grade-11/grammar.ts` و هر `8` تست واقعی (`L49, L51, L62, L63, L64, L68, C43, C53`) با `5` کد خطا، `2` چرخهٔ ۶مرحله‌ای مورد ویژه و جدول ۴سطری ۱۰۰٪ خالص LTR تأیید شدند (`0` کاراکتر فارسی در فیلدهای فرمول LTR؛ در تست `q6` لغزش تک‌کاراکتری `raims` متناسب با آستانهٔ `distance <= 1` واژگان ۵حرفی در `normalizer.ts` سنجیده شد).
> - **کنترل سقف خطوط خام (`split("\n").length`):** `g11-3-1-special-case-variants.ts` (`104 ≤ 145`)، `g11-3-1-special-case-order-question.ts` (`111 ≤ 145`)، `g11-3-1-rules.ts` (`126 ≤ 165`)، `g11-3-1-items.ts` (`166 ≤ 185`)، `g11-3-1-extra-items.ts` (`90 ≤ 115`)، `g11-3-1.ts` (`158 ≤ 165`)، `grade-11-topics.ts` (`13 ≤ 15`)، `registry.ts` (`40 ≤ 50` دست‌نخورده)، `g11-3-1.test.ts` (`182 ≤ 185`).

---

### قدم ۳: گسترش گارد استقلال استور پایه یازدهم و دروازهٔ سقف خطوط (`Integration Guard`)

**هدف:** بدون هیچ تغییری در `src/components/book/grammar/*` و بدون دست‌زدن به `src/lib/grammar-studio-upgrade.test.ts` (ثابت روی `185` خط)، تضمین استقلال ذخیره‌سازی نخستین مبحث درس ۳ پایه یازدهم (`g11-3-1`) کنار ۶ مبحث قبلی (`g11-1-1..g11-2-3`)، کتاب `vision-one` و `completedByBook["grade-11"]` در `vision_grammar_studio_v2` و افزودن `retrieval-target-types.ts`، `conditional-clauses.ts`، `retrieval-first-conditional.ts` و تمام ۶ فایل `g11-3-1*.ts` به دروازهٔ خودکار سقف خطوط و خلوص Pure TS.

**فایل‌های ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش:** `src/lib/grammar-practice/__tests__/grade-11-studio-guard.test.ts` *(سقف ≤ ۱۶۵ خط؛ واقعی: `123` خط)*
  - به‌روزرسانی `completedByBook["grade-11"]` تست به `["g11-3-2"]` و افزودن تست استقلال `practiceProgressByBook["grade-11"]["g11-3-1"]` کنار `g11-1-1..g11-2-3` و `vision-one:l4-g3`.
  - افزودن `retrieval-target-types.ts` (`≤ ۳۵`)، `conditional-clauses.ts` (`≤ ۱۱۵`)، `retrieval-first-conditional.ts` (`≤ ۱۶۵`) و هر ۶ فایل `g11-3-1*.ts` به دروازهٔ خودکار سقف خطوط (`≤ ۱۹۰`) و نبود ایمپورت React/DOM، همراه با حفظ قفل `grammar-studio-upgrade.test.ts === 185`.

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد (`204 / 204`)، `compile_applet` و `lint_applet` با `0` خطا و `0` هشدار عبور کردند.
- [x] هیچ کامپوننت UI تغییر نکرده و `grammar-studio-upgrade.test.ts` دقیقاً روی `185` خط ثابت مانده است.

> **نتیجهٔ ممیزی قدم ۳ (`2026-12-10` — Integration Guard برای `grade-11:g11-3-1`):**
> - **استقلال استور و دروازهٔ خطوط (`grade-11-studio-guard.test.ts = 123 ≤ 165` خط):** هر `7` مبحث پایه یازدهم (`g11-1-1..g11-3-1`) کنار `vision-one:l4-g3` و `completedByBook["grade-11"] = ["g11-3-2"]` کاملاً ایزوله تأیید شدند؛ قفل `grammar-studio-upgrade.test.ts === 185` و خلوص Pure TS تمامی فایل‌های جدید `g11-3-1` با `0` خطا پاس شد.
> - **ساخت، لینت و تست کامل (`npx tsx --test` + `compile_applet` + `lint_applet`):** **`204` قبول / `0` شکست**، بیلد Next.js سبز و ESLint با `0` خطا/هشدار؛ هیچ فایلی در `src/components/book/grammar/*` یا `src/data/grade-11/*` تغییر نکرد.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری هفتمین مبحث پایه یازدهم (`grade-11:g11-3-1` — **نخستین مبحث درس ۳ پایه یازدهم `۱ / ۳`**) در مرورگر واقعی Chromium (دسکتاپ `1280×800` تم روشن و تیره + موبایل `390×844`) در هر دو نمای «گرامر» (`/?book=grade-11&view=grammar`) و تب «گرامر» درس ۳ (`/?book=grade-11&view=chapter&lesson=3`)، تأیید تلهٔ `tomorrow` و خط قرمز `if`، کارت بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، بازیابی ۳بخشی (`9/9` سبز)، ماندگاری پس از ریلود، هم‌زیستی با `g11-2-3` و ایزوله‌بودن `grade-11:g11-3-2` و `grade-11:g11-3-3`، تأیید بیلد/لینت و تیک زدن ردیف `g11-3-1` در سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`204 / 204` قبول، `0 fail`).
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های ایجاد/ویرایش‌شده و دست‌نخوردگی `src/data/grade-11/*` و `src/components/book/grammar/*`.
  - [x] اجرای هم‌زمان `compile_applet` و `lint_applet` با `0` خطا و `0` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-11&view=grammar` ← باز کردن `#grammar-g11-3-1` و تأیید هم‌زیستی مستقل با `g11-1-1..g11-2-3` و ایزوله‌بودن `#grammar-g11-3-2` و `#grammar-g11-3-3` (فاقد پنل تمرین تطبیقی).
  - [x] بررسی تب «گرامر» درس ۳ (`/?book=grade-11&view=chapter&lesson=3`) و تأیید راست‌چینی کامل RTL، نمایش نشان `تمرین گذرانده شد` روی `g11-3-1` در کنار ایزوله‌ماندن `g11-3-2` و `g11-3-3` و سرریز افقی `0px`.
  - [x] عبور کامل از جریان `#grammar-g11-3-1`:
    - بررسی تشخیصی ۳سؤالی آغازین (`rains / will stay`, `If he comes, I'll tell him.`, جواب شرط امری) ← ورود به تمرین‌ها.
    - حل `q1..q5` (شامل `q3` با آزمون خطای `will answer` ← `g11-3-1-will-in-if-clause`، لغزش `answrs` ← `نکتهٔ املایی` و حل `answers`، و `q5` تست کنکوری دو جای‌خالی `there is / I'll call` همراه ثبت استدلال و اطمینان).
    - آزمون جای‌خالی `q6` (`rains` با تلهٔ `tomorrow`): ثبت ۲ خطای ساختاری متوالی (`will rain` ← `g11-3-1-will-in-if-clause`) ← فعال‌سازی **کارت بازآموزی ۳شاخه‌ای «قانون خط قرمز `if`» و جدول تقابلی ۴سطری خالص LTR** ← حل `ref-1` (`studies`) و `ref-2` (`wins`).
    - حل `q7` (بازنویسی حذف ویرگول `if you study more.` همراه آزمون تلهٔ `, if you study more` ← `g11-3-1-comma-error`) و حل `q8` (مرتب‌سازی `Will you stay home if it rains in the afternoon?`).
    - عبور کامل از **هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه** (گسترش‌های مجاز با تثبیت `answer` و `have finished`؛ و جابه‌جایی/سؤالی‌سازی با خطای عمدی گام ۴→۵→۴→۶ و تثبیت تست‌های کنکوری `stop driving their own cars` و `doesn't`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` همراه با یادآوری `این مرحله به معنای تسلط دائمی نیست`.
    - تست بازیابی ۳بخشی (`If it rains tomorrow, we will stay at home.` · `If he comes here, tell him I am not at home.` · `Will you stay home if it rains in the afternoon?`) و مشاهدهٔ تمام ۹ چک ساختاری سبز آفلاین (`9/9`).
    - ریلود کامل صفحه در تم تیره و تأیید ماندگاری `practiceProgressByBook["grade-11"]["g11-3-1"].passed === true` در `vision_grammar_studio_v2`، حفظ `g11-2-3` و `vision-one:l4-g3`، خالی ماندن `completedByBook["grade-11"]` و نمایش `تمرین گذرانده شد` در هدر `#grammar-g11-3-1`.
  - [x] بررسی بصری اسکرین‌شات‌های دسکتاپ (روشن و تیره، نمای گرامر + تب گرامر درس ۳ در فهرست) و موبایل `390×844`: خوانایی کامل RTL/LTR خالص، سرریز افقی `0px` و `0` خطای JS/React در کنسول.
- [x] **به‌روزرسانی وضعیت پوشش (پایه یازدهم `۷ / ۹` — درس ۳ `۱ / ۳`):**
  - [x] ردیف `g11-3-1` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) تیک زده شد و وضعیت آن به `تمرین و بازخورد اضافه شد` تغییر یافت.
  - [x] گزارش کامل ممیزی زیر هر ۴ قدم همین نقشهٔ راه ثبت شد.

> **نتیجهٔ ممیزی قدم ۴ (`2026-12-10` — QA & Verification نهایی برای `grade-11:g11-3-1`):**
> - **ممیزی زندهٔ مرورگر Chromium (دسکتاپ `1280×800` روشن/تیره + موبایل `390×844` در هر دو نمای `view=grammar` و تب گرامر درس ۳ `view=chapter&lesson=3`):**
>   - **جریان کامل `#grammar-g11-3-1`:** تشخیصی ۳سؤالی → `q1..q5` (تفکیک خطای گرامری `will answer` از لغزش املایی `answrs` در `q3` و ثبت استدلال/اطمینان در `q5`) → ۲ خطای پیاپی `will rain` روی `q6` و باز شدن **کارت بازآموزی ۳شاخه‌ای «قانون خط قرمز `if`» با ۴ سطر تقابلی خالص LTR** → `ref-1` (`studies`) و `ref-2` (`wins`) → `q7` (تشخیص خطای ویرگول `, if you study more` و اصلاح `if you study more.`) → `q8` مرتب‌سازی پرسشی → **هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه** (شامل مسیر خطای عمدی ۴→۵→۴→۶ در چرخهٔ ۲) → بنر پایان + **`9/9` چک سبز آفلاین بازیابی ۳بخشی** (`0` هشدار).
>   - **ماندگاری و ایزولاسیون:** پس از ریلود کامل در تم تیره، `practiceProgressByBook["grade-11"]["g11-3-1"].passed === true` در کنار `g11-2-3` و `vision-one:l4-g3` حفظ شد، `completedByBook["grade-11"]` خالی ماند (`۰ از ۳ مطالعه شده` در تب درس ۳)، نشان `تمرین گذرانده شد` در هر دو نما نمایش یافت، و `#grammar-g11-3-2` و `#grammar-g11-3-3` فاقد پنل تمرین تطبیقی باقی ماندند.
>   - **کیفیت بصری و کنسول:** بازبینی بصری ۶ اسکرین‌شات (بازآموزی روشن، پایان و بازیابی `9/9`، تم تیره پس از ریلود، تب گرامر درس ۳ دسکتاپ، موبایل گرامر و موبایل درس ۳) با کنتراست کامل، RTL/LTR خالص، سرریز افقی **`0px`**، **`0` خطای کنسول** و **`0` خطای صفحه** تأیید شد و پوشهٔ موقت اسکرین‌شات حذف گردید.
> - **سند جامع و پوشش کل سیستم:** ردیف `g11-3-1` در `grammar-teaching-system-master-plan.md` به `[x]` و `تمرین و بازخورد اضافه شد` به‌روزرسانی شد (پوشش پایه یازدهم: **`۷ / ۹`**، درس ۳: **`۱ / ۳`**، مجموع سیستم: **`۱۸` مبحث ثبت‌شده**).
> - **تست کامل، بیلد و لینت نهایی:** `npx tsx --test` (**`204 / 204` قبول، `0` شکست**)، `compile_applet` (سبز) و `lint_applet` (`0` خطا و `0` هشدار)؛ بدون هیچ تغییر در `src/components/book/grammar/*` یا `src/data/grade-11/*`.
