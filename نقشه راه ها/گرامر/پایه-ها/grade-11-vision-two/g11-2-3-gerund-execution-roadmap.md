# نقشهٔ راه اجرایی مبحث `[g11-2-3]` — اسم مصدر (`Gerund — V-ing`)

> **پایه / کتاب / درس:** پایه یازدهم · `grade-11` (Vision 2) · درس ۲ — **ششمین مبحث پایه یازدهم (`۶ / ۹`) و سومین و آخرین مبحث درس ۲ پایه یازدهم (`۳ / ۳` — تکمیل ۱۰۰٪ درس ۲)**  
> **شناسهٔ مبحث:** `g11-2-3` (کلید سراسری رجیستری: `grade-11:g11-2-3`)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۱۸ (`2026-12-09`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md)  
> - [`../grade-11__g11-1-1_to_g11-3-3.md`](../grade-11__g11-1-1_to_g11-3-3.md) *(خطوط ۵۰۳ تا ۶۲۵)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** تکمیل ۱۰۰٪ پایه دهم (`۱۱ / ۱۱`)، تکمیل ۱۰۰٪ درس ۱ پایه یازدهم (`۳ / ۳`: `g11-1-1..g11-1-3`) و تکمیل دو مبحث اول درس ۲ (`g11-2-1`, `g11-2-2`) شامل موتور تمرین تطبیقی، زیردیسپچر کتاب‌محور `retrieval-grade-11.ts`، بشکهٔ رجیستری `topics/grade-11-topics.ts`، گارد اختصاصی پایه یازدهم (`grade-11-studio-guard.test.ts`) و UI یکپارچهٔ RTL در نمای «گرامر» و تب «گرامر» درس ۲ در «فهرست»  
> **وضعیت اجرا:** تکمیل شد (`۴ / ۴` قدم تکمیل شده — پایه یازدهم `۶ / ۹` و تکمیل ۱۰۰٪ درس ۲ `۳ / ۳`)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور + فرهنگ‌لغت ساخت‌یافتهٔ منبع (`gerund-lexicon.ts`):**
   - هیچ تماس شبکه، API هوش مصنوعی، LLM ابری/محلی یا بک‌اند جدید اضافه نمی‌شود.
   - یک ماژول داده و نرمال‌سازی خالصِ آفلاین (`src/lib/grammar-practice/gerund-lexicon.ts`) به‌عنوان منبع حقیقت واحد ساخته می‌شود شامل:
     - تمام **۲۷ فعل اسم‌مصدرپذیر** جدول صفحهٔ ۶۸ (`src/data/grade-11/grammar.ts` خطوط ۹۰۳–۹۱۶) با تفکیک دقیق **۲۱ فعل منحصراً/صراحتاً اسم‌مصدرپذیر** (`enjoy, practice, finish, imagine, discuss, miss, quit, mind, keep, dislike, deny, avoid, consider, risk, suggest, keep on, appreciate, postpone, give up, forbid, prevent`) از **۶ فعل دوگانه یا هم‌پوشان با `g11-3-3`/حسی** (`love, like, hate, stop, go on, notice`).
     - تمام **۲۴ حرف اضافهٔ فهرست‌شده در منبع** (خط ۸۸۸: `in, off, from, with, of, up, into, for, by, at, to, down, on, after, among, between, through, against, before, without, about, towards, out, over`).
     - تمام **۹ فعل حسی جدول تخصصی منبع** (خطوط ۹۵۹–۹۶۳: `see, hear, notice, listen, taste, feel, watch, smell, find` به‌همراه صورت‌های گذشته/سوم‌شخص). *(ممیزی دقیق منبع: در خلاصهٔ بالادستی به‌اشتباه «۸ فعل حسی» ذکر شده بود، اما جدول واقعی خط ۹۵۹–۹۶۳ دقیقاً **۹ فعل حسی** دارد و در فرهنگ‌لغت هر ۹ فعل ثبت می‌شوند).*
     - فعالیت‌های متداول پس از `go` و تابلوهای `NO` + تابع خالص `detectIngSpellingSlip` برای تفکیک قطعی **خطای املایی ساخت `-ing`** (`swiming → swimming`, `writeing → writing`, `stoping → stopping`, `inviteing → inviting`, `shoping → shopping`, `siting → sitting`, `hiting → hitting`, `makeing → making`, `driveing → driving`, `runing → running`) از **خطای ساختاری گرامری** (`to + V1` یا `V1`).
2. **دست‌نخوردگی کامل منابع پایه یازدهم + پوشش شفاف تمام ۱۰ تست واقعی منبع + مدیریت مرز با `g11-3-3`:**
   - فایل‌های `src/data/grade-11/grammar.ts` (خطوط ۸۲۰–۹۶۷)، `src/data/grade-11/questions-lesson-2.ts`، `src/data/grade-11/questions-comprehensive.ts` و `src/data/grade-11/quiz-seed.ts` مطلقاً تغییر داده نمی‌شوند.
   - **پوشش کامل بانک تست واقعی منبع (ممیزی واقعی `questions-lesson-2.ts` و `questions-comprehensive.ts` — جمعاً ۱۰ تست گرامری مرتبط با `g11-2-3`):**
     1. `QUESTIONS_LESSON_2` خط ۴۸ (`by + V-ing`): `You can add variety to your speech by ________ your voice.` ← `raising`
     2. `QUESTIONS_LESSON_2` خط ۴۹ (`avoid + V-ing`): `Jack had a car accident and could not avoid ________ the other car.` ← `hitting`
     3. `QUESTIONS_LESSON_2` خط ۵۰ (`miss + V-ing`): `I missed ________ the news on TV when I was traveling abroad.` ← `watching`
     4. `QUESTIONS_LESSON_2` خط ۵۱ (`stop + V-ing` — با توضیح مرز معنایی «دست از کاری کشیدن»): `Could you please stop ________ so much noise? I am trying to study for my exam tomorrow.` ← `making`
     5. `QUESTIONS_LESSON_2` خط ۵۲ (`enjoy + V-ing`): `I always enjoy ________ to the theater but I don't have enough time these days.` ← `going`
     6. `QUESTIONS_LESSON_2` خط ۵۳ (`NO + V-ing`): `"NO ________" means that you cannot catch fish in this area.` ← `FISHING`
     7. `QUESTIONS_LESSON_2` خط ۵۴ (**تست کنکوری فاعل مصدری با اسم‌های جمعِ میانی `smart phones, tablets` → فعل مفرد**): `Recently, using new kinds of technology such as smart phones, tablets ________ bad habits among teenagers.` ← `has created`
     8. `QUESTIONS_LESSON_2` خط ۶۶ (**تست کنکوری `imagine + V-ing` + قید حالت `fast`**): `David imagined ________ in his favorite car and driving very ________.` ← `sitting / fast`
     9. `QUESTIONS_COMPREHENSIVE` خط ۵۵ (`enjoy + V-ing`): `We enjoy ________ scientific movies. (watch)` ← `watching`
     10. `QUESTIONS_COMPREHENSIVE` خط ۴۵ (`without + V-ing` در مرتب‌سازی): `I have enough problems of my own without having to worry about yours.` *(مبنای بازخورد/تطبیق و تمرین تقویتی ساختار `without + V-ing`)*
   - **مدیریت صریح هم‌پوشانی افعال دوگانه با `g11-3-3` (نکتهٔ خط ۹۲۹ منبع و بخش کمبودهای سند بالادستی):**
     - در تمام سؤالات تستیِ انتخاب فعل پس از فعل اول در `g11-2-3` صرفاً از افعال **تک‌حالتهٔ اسم‌مصدرپذیر** (`avoid, enjoy, miss, imagine, finish, mind, suggest, postpone, deny, practice, quit`) — و در مورد `stop` فقط در بافت صریح خط ۵۱ منبع (`stop making so much noise` با معنای «دست از کاری کشیدن») — استفاده می‌شود تا ابهام دوجوابی پیش نیاید.
     - در بررسی‌کنندهٔ بازیابی و راهنمای مسیر ابهام (`ambiguousFallbackFa`)، اگر دانش‌آموز با افعال دوحالتهٔ `like / love / hate` از `to + V1` استفاده کند، سامانه آن را «نادرست مطلق» اعلام نمی‌کند؛ بلکه توضیح می‌دهد که با `like/love/hate` هر دو شکل از نظر گرامری مجازند اما هدف این تمرین ساخت اسم مصدر (`V-ing`) است و فرصت اصلاح می‌دهد.
   - **تفکیک شفاف مثال‌های منبع (`origin: "textbook"`) در برابر مثال‌های تکمیلی (`origin: "supplementary"`):**
     - **۸ مثال عینی منبع** از خطوط ۸۴۱ تا ۹۵۱ `src/data/grade-11/grammar.ts` (پوشش هر ۷ کاربرد + تقابل حال استمراری خط ۹۳۹): `Swimming in this part of the river is very dangerous. Be careful!`، `I think that learning a foreign language isn't difficult.`، `Fishing and swimming are my favorite hobbies.`، `Yesterday, my mother went shopping to buy some meat.`، `No smoking / No swimming / No fishing / No parking`، `She is interested in reading history books in her free time. | Thanks a lot for inviting me to this party.`، `My favorite hobby is hiking. ≠ They are studying English now.`، `I saw my sister wash the dishes. ≠ I saw my sister washing the dishes.` با برچسب `origin: "textbook"`.
     - **۴ مثال تکمیلی** دقیق سند بالادستی (`Eating fast food every day causes health problems.`، `Would you mind opening the window?`، `He left the room without saying goodbye.`، `They postponed traveling to Rasht because of the rain.`) با برچسب `origin: "supplementary"`.
3. **بهره‌برداری بدون تغییر از زیرساخت UI موجود (Zero UI Churn) + خلوص ۱۰۰٪ LTR:**
   - هیچ تغییری در `src/components/book/grammar/*` یا `src/lib/grammar-practice/normalizer.ts` انجام نمی‌شود.
   - تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn` و `rightFormulaEn` در `g11-2-3-rules.ts` منحصراً انگلیسی/ASCII (بدون هیچ کاراکتر فارسی درون بلوک‌های `dir="ltr"`) خواهند بود.
4. **پوشش کامل هر ۵ کد خطای سند بالادستی + تفکیک دقیق املای `-ing` از خطای ساختاری:**
   - `g11-2-3-to-inf-after-prep` (`ERR_G11_GER_TO_INF_AFTER_PREP`): آوردن `to + V1` یا `V1` بعد از حروف اضافه (`interested in to read`, `Thanks for invite`, `by to raise`, `without say`).
   - `g11-2-3-plural-verb-for-single` (`ERR_G11_GER_PLURAL_VERB_FOR_SINGLE`): آوردن فعل جمع برای یک اسم مصدر در نقش فاعل (به‌ویژه هنگام وجود مفعول جمع میانی مانند `Reading books are...` یا `using smart phones, tablets have created...`).
   - `g11-2-3-singular-verb-for-two` (`ERR_G11_GER_SINGULAR_VERB_FOR_TWO`): آوردن فعل مفرد برای دو اسم مصدر متصل با `and` (`Fishing and swimming is...`, `Reading novels and writing stories takes...`).
   - `g11-2-3-to-inf-after-gerund-verb` (`ERR_G11_GER_TO_INF_AFTER_GERUND_VERB`): آوردن `to + V1` یا `V1` بعد از افعال صرفاً اسم‌مصدرپذیر یا پس از `go` / `NO` (`enjoy to read`, `avoid to hit`, `miss to watch`, `NO TO FISH`).
   - `g11-2-3-spelling-ing` (`ERR_G11_GER_SPELLING_ING`): خطای املایی در ساخت `-ing` (تکرار نکردن بی‌صدای پایانی در تک‌هجایی `CVC` مانند `swiming/stoping/shoping/siting/hiting` یا حذف نکردن `e` خاموش مانند `inviteing/writeing/driveing/makeing`).
5. **کنترل سخت سقف خطوط فایل‌های پایه (`≤ ۱۹۰` خط خام) و ظرفیت پایدار برای درس ۳ پایه یازدهم:**
   - **`module-types.ts`:** افزودن ۱ سطر برای ۳ حالت بازیابی `g11-2-3-*` (`108` → **`109 ≤ 110`** خط؛ سقف `110` بدون تغییر حفظ می‌شود).
   - **`retrieval-grade-11.ts`:** افزودن ۱ ایمپورت و ۱ ردیف `["g11-2-3-", checkGerundRetrievalSentence]` (`30` → **`32 ≤ 35`** خط؛ همچنان ۳ خط ظرفیت آزاد و سقف `35` بدون تغییر).
   - **`topics/grade-11-topics.ts`:** افزودن ایمپورت `G11_2_3_TOPIC` و ثبت در آرایهٔ تک‌خطی (`13` → **`14 ≤ 15`** خط؛ سقف `15` بدون تغییر).
   - **`retrieval-dispatch.ts` (`43 ≤ 45`)، `retrieval-checker.ts` (`159 ≤ 175`)، `registry.ts` (`40 ≤ 50`) و `src/lib/grammar-studio-upgrade.test.ts` (`185`)** همگی **کاملاً دست‌نخورده** باقی می‌مانند.
6. **تکمیل ۱۰۰٪ درس ۲ پایه یازدهم و انتقال ایزولاسیون مبحث ثبت‌نشده به اولین مبحث درس ۳ (`grade-11:g11-3-1`):**
   - با ثبت `grade-11:g11-2-3` (جمعاً **۱۷ مبحث ثبت‌شده**: ۱۱ در `vision-one` + ۶ در `grade-11`)، هر ۳ مبحث درس ۲ پایه یازدهم (`g11-2-1`, `g11-2-2`, `g11-2-3`) فعال می‌شوند و آزمون ایزولاسیون مبحث ثبت‌نشده در **۱۶ فایل تست پیشین** (`v1-r1.test.ts` تا `v1-l4-g3.test.ts` + `g11-1-1.test.ts` تا `g11-2-2.test.ts`) از `("grade-11", "g11-2-3")` به **`("grade-11", "g11-3-1")`** منتقل می‌گردد.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── module-types.ts                                        (قدم ۱ — ویرایش کمینه: افزودن ۳ حالت g11-2-3-* در RetrievalTargetTense؛ 109 ≤ 110 خط)
    ├── gerund-lexicon.ts                                      (قدم ۱ — ایجاد: فرهنگ‌لغت آفلاین ۲۷ فعل منبع با تفکیک تک‌حالته/دوگانه، ۲۴ حرف اضافه، ۹ فعل حسی، الگوهای go/NO و تشخیص املای -ing؛ ≤ 110 خط)
    ├── retrieval-gerund.ts                                    (قدم ۱ — ایجاد: بررسی‌کنندهٔ آفلاین توکنی ۳ محور بازیابی فاعل مصدری، حرف‌اضافه/فعل/go/NO و متمم‌فاعلی/افعال‌حسی + مسیر نرم افعال دوگانه؛ ≤ 165 خط)
    ├── retrieval-grade-11.ts                                  (قدم ۱ — ویرایش کمینه: افزودن پیشوند "g11-2-3-"؛ 32 ≤ 35 خط؛ retrieval-dispatch.ts دست‌نخورده روی 43 خط)
    ├── topics/
    │   ├── grade-11-topics.ts                                 (قدم ۲ — ویرایش کمینه: افزودن G11_2_3_TOPIC در آرایه؛ 14 ≤ 15 خط؛ registry.ts دست‌نخورده روی 40 خط)
    │   ├── g11-2-3-special-case-subject.ts                    (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه ۱ — شمار فعل با ۱ اسم مصدر دارای مفعول جمع در برابر ۲ اسم مصدر با and + تمایز متمم فاعلی از حال استمراری؛ ≤ 145 خط)
    │   ├── g11-2-3-special-case-sensory.ts                    (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه ۲ — تفاوت معنایی V1 کل عمل در برابر V-ing بخشی از عمل پس از ۹ فعل حسی + مرز افعال دوگانه و تست کنکوری L66؛ ≤ 145 خط)
    │   ├── g11-2-3-rules.ts                                   (قدم ۲ — ایجاد: ۵ کد خطای g11-2-3، نردبان ۳پله‌ای، نقشهٔ ۳شاخه‌ای و جدول تقابلی ۴سطری خالص LTR؛ ≤ 165 خط)
    │   ├── g11-2-3-items.ts                                   (قدم ۲ — ایجاد: ۸ تمرین اصلی در ۳ قالب mcq/fill-blank/word-order شامل تست‌های L48/L49/L53/L54 منبع، پرسش استدلال/اطمینان، املای -ing و بازنویسی فاعل مصدری؛ ≤ 185 خط)
    │   ├── g11-2-3-extra-items.ts                             (قدم ۲ — ایجاد: ۲ تمرین تقویتی + ۲ تمرین انتقالی با پوشش تست‌های L50/L51/L52 درس ۲ و L55 آزمون جامع؛ ≤ 115 خط)
    │   └── g11-2-3.ts                                         (قدم ۲ — ایجاد: متادیتا، تشخیصی ۳سؤالی، ۸ مثال عینی منبع + ۴ تکمیلی، بازیابی ۳بخشی، مسیر نرم افعال دوگانه و معیار ۶ پاسخ؛ ≤ 165 خط)
    └── __tests__/
        ├── gerund-retrieval.test.ts                           (قدم ۱ — ایجاد: تست فرهنگ‌لغت ۲۷+۲۴+۹، تشخیص املای -ing، هر ۳ حالت بازیابی g11-2-3، مسیر نرم like/love/hate، دیسپچ g11- و سقف خطوط؛ ≤ 160 خط)
        ├── g11-2-3.test.ts                                    (قدم ۲ — ایجاد: تست رجیستری ۱۷ مبحث، ۸ مثال منبع + تست‌های واقعی L48..L54/L66/L55، هر ۵ کد خطا، دو چرخهٔ ۶مرحله‌ای، LTR خالص و سقف خطوط؛ ≤ 185 خط)
        ├── v1-r1.test.ts .. g11-2-2.test.ts (۱۶ فایل)         (قدم ۲ — ویرایش کمینه: انتقال آزمون مبحث ثبت‌نشده به grade-11:g11-3-1)
        └── grade-11-studio-guard.test.ts                      (قدم ۳ — ویرایش: افزودن استقلال استور grade-11:g11-2-3 کنار g11-1-1..g11-2-2 و vision-one و completedByBook=["g11-3-1"] + سقف فایل‌های جدید؛ ≤ 165 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | فرهنگ‌لغت منبع (`۲۷+۲۴+۹`) و تشخیص املای `-ing` + بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی `g11-2-3` + اتصال به `retrieval-grade-11.ts` | Domain / Pure Logic | `gerund-lexicon.ts` (`108 ≤ 110` خط)، `retrieval-gerund.ts` (`159 ≤ 165` خط)، ویرایش `module-types.ts` (`109 ≤ 110` خط) و `retrieval-grade-11.ts` (`32 ≤ 35` خط) + تست واحد (`143 ≤ 160` خط) | زیرساخت `g11-2-2` | تکمیل شد |
| **قدم ۲** | بستهٔ محتوای `grade-11:g11-2-3` (۵ کد خطا، ۲ چرخهٔ ۶مرحله‌ای، پوشش تست‌های L48–L54/L66/L55، جدول ۴سطری LTR) و ثبت در `grade-11-topics.ts` | Content / Registry | `g11-2-3*.ts` (`6` فایل، همگی `≤ 160` خط)، `grade-11-topics.ts` (`14 ≤ 15` خط)، `g11-2-3.test.ts` (`181 ≤ 185` خط) + انتقال ایزولاسیون ۱۶ تست به `g11-3-1` | قدم ۱ | تکمیل شد |
| **قدم ۳** | گسترش گارد استقلال استور پایه یازدهم (`۶ / ۹` — تکمیل ۱۰۰٪ درس ۲) و دروازهٔ سقف خطوط | Integration / Guard | به‌روزرسانی `grade-11-studio-guard.test.ts` (`116 ≤ 165` خط؛ استقلال `g11-2-3` از `g11-1-1..g11-2-2`، `vision-one` و `completedByBook=["g11-3-1"]`) | قدم ۱ و ۲ | تکمیل شد |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (نمای گرامر + تب گرامر درس ۲ کامل `۳/۳`، روشن/تیره/موبایل) و سند جامع | QA / Verification | ممیزی زنده روی `#grammar-g11-2-3`، تأیید هم‌زیستی ۳/۳ درس ۲ و ایزولاسیون `g11-3-1`، RTL/LTR خالص، Lint/Build و سند جامع | قدم ۳ | تکمیل شد |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** فرهنگ‌لغت منبع (`۲۷+۲۴+۹`) و بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۳بخشی مبحث `g11-2-3` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای `grade-11:g11-2-3` و ثبت در `grade-11-topics.ts` (`Content & Registry`)
- [x] **قدم ۳:** گسترش گارد استقلال استور پایه یازدهم و دروازهٔ سقف خطوط (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: فرهنگ‌لغت منبع (`۲۷+۲۴+۹`) و بررسی‌کنندهٔ آفلاین بازیابی ۳بخشی `g11-2-3` (`Domain Extensions`)

**هدف:** ساخت فرهنگ‌لغت ساخت‌یافتهٔ ۱۰۰٪ آفلاین شامل هر **۲۷ فعل جدول صفحهٔ ۶۸** (با تفکیک تک‌حالته در برابر دوگانه)، هر **۲۴ حرف اضافهٔ خط ۸۸۸**، هر **۹ فعل حسی خطوط ۹۵۹–۹۶۳**، الگوهای `go` / `NO` و تابع تشخیص املای `-ing`؛ پیاده‌سازی بررسی‌کنندهٔ توکنیِ آفلاین برای تمرین بازیابی ۳بخشی مبحث `grade-11:g11-2-3` (۱: فاعل مصدری تک‌جزئی/دوجزئی و مطابقت شمار فعل؛ ۲: اسم مصدر پس از حرف اضافه، ۲۷ فعل خاص، `go` یا `NO` با مسیر نرم برای `like/love/hate`؛ ۳: متمم فاعلی پس از `to be` یا فعل حسی با تفکیک معنایی `V1` در برابر `V-ing`)؛ و اتصال آن به `retrieval-grade-11.ts` بدون تغییر در `retrieval-dispatch.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/module-types.ts` *(سقف سخت ≤ ۱۱۰ خط؛ واقعی: `109` خط)*
  - افزودن یک سطر به اتحاد `RetrievalTargetTense`:
    `"g11-2-3-subject-agreement" | "g11-2-3-prep-or-verb" | "g11-2-3-sensory-or-complement"`.
- [x] **ایجاد:** `src/lib/grammar-practice/gerund-lexicon.ts` *(سقف ≤ ۱۱۰ خط؛ واقعی: `108` خط)*
  - صادرات `GERUND_STRICT_VERBS` (۲۱ فعل تک‌حالتهٔ جدول صفحهٔ ۶۸ با صرف‌های رایج `enjoyed/enjoys/avoided/missed/imagined/finished/postponed/suggested/denied/practiced/kept/gave up/...`) و `GERUND_DUAL_VERBS` (۶ فعل هم‌پوشان با `g11-3-3` یا حسی: `love, like, hate, stop, go on, notice`) به‌همراه `GERUND_SOURCE_VERBS` (دقیقاً ۲۷ قلم منبع).
  - صادرات `GERUND_PREPOSITIONS` (دقیقاً ۲۴ حرف اضافهٔ خط ۸۸۸)، `SENSORY_VERBS` (دقیقاً ۹ فعل حسی جدول خطوط ۹۵۹–۹۶۳ با صورت‌های صرفی)، `GO_GERUND_ACTIVITIES` و `NO_SIGN_GERUNDS`.
  - صادرات `ING_SPELLING_SLIPS` و تابع خالص `detectIngSpellingSlip(lower)` برای کشف املای نادرست `-ing` (`swiming → swimming`, `writeing → writing`, `stoping → stopping`, `inviteing → inviting`, `shoping → shopping`, `siting → sitting`, `hiting → hitting`, `makeing → making`, `driveing → driving`, `runing → running`, `smokeing → smoking`, `hikeing → hiking`).
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-gerund.ts` *(سقف ≤ ۱۶۵ خط؛ واقعی: `159` خط)*
  - تابع خالص `checkGerundRetrievalSentence(sentence, lower, field, disclaimerFa)` با تحلیل توکنی:
    1. **`g11-2-3-subject-agreement` (فاعل مصدری تک‌جزئی یا دوجزئی + مطابقت فعل):**
       - چک ۱ (`g11-2-3-subj-gerund-found`): آغاز جمله (یا بند `that ...`) با اسم مصدر (`V-ing`) یا جفت `V1-ing and V2-ing` و کشف لغزش املایی `-ing` (`swiming`, `writeing`, `driveing`).
       - چک ۲ (`g11-2-3-subj-verb-agreement`): شمارش هسته‌های اسم مصدرِ متصل با `and`؛ اگر **یک** اسم مصدر باشد الزام فعل مفرد (`is, was, has, causes, helps, makes, relaxes, keeps, takes, gives, isn't`) و رد صریح تلهٔ فعل جمع (`Reading books are...` ✗)؛ اگر **دو** اسم مصدر با `and` باشد الزام فعل جمع (`are, were, have, take, make, help, keep`) و رد صریح تلهٔ فعل مفرد (`Fishing and swimming is...` ✗).
       - چک ۳ (`g11-2-3-subj-complete`): کامل بودن جمله (حداقل ۵ واژه) بدون خطای املایی `-ing`.
    2. **`g11-2-3-prep-or-verb` (اسم مصدر پس از حرف اضافه، افعال خاص منبع، `go` یا `NO`):**
       - چک ۱ (`g11-2-3-trigger-found`): شناسایی یکی از ۲۴ حرف اضافهٔ منبع (مثل `by, for, in, of, without, before, after, about`)، یکی از ۲۷ فعل منبع، فعل `go` (در هر زمان) یا تابلو `No`.
       - چک ۲ (`g11-2-3-gerund-after-trigger`): وجود `V-ing` پس از محرک (با پشتیبانی منفی `not + V-ing` مانند `for not telling`)؛ کشف صریح `prep + to + V1` (`for to invite`, `by to raise`, `in to read` ✗) و `strictGerundVerb + to + V1` (`enjoy to read`, `avoid to eat` ✗)؛ و نمایش **راهنمای نرم (نه نادرست مطلق)** در صورت استفاده از `like / love / hate + to + V1` همراه با دعوت به تبدیل آن به `V-ing`.
       - چک ۳ (`g11-2-3-prep-complete`): کامل بودن جمله (حداقل ۴ واژه، یا ۳ واژه برای تابلوی رسمی `No fishing in this area.` مطابق گارد عمومی `retrieval-checker.ts`) و نبود خطای املایی `-ing`.
    3. **`g11-2-3-sensory-or-complement` (متمم فاعلی غیرِاستمراری یا فعل حسی `V1` در برابر `V-ing`):**
       - چک ۱ (`g11-2-3-sc-pattern-found`): تشخیص یکی از دو الگوی تخصصی منبع: (الف) متمم فاعلی پس از `is/was` با فاعل غیرجاندارِ سرگرمی/فعالیت (`My favorite hobby/sport/job/plan/way is + V-ing`) با رد جملهٔ حال استمراریِ انسانی (`They are studying...` ✗)؛ یا (ب) یکی از ۹ فعل حسی (`see/saw, hear/heard, watch/watched, feel/felt, notice/noticed, find/found, listen, smell, taste`) + مفعول + `V1` یا `V-ing`.
       - چک ۲ (`g11-2-3-sc-structure-valid`): صحت فرم دوم (در متمم فاعلی وجود `is/was + V-ing`؛ در فعل حسی نبود `to + V1` پس از مفعول مثل `saw her to wash` ✗ و گزارش شفاف اینکه `V1` = کل عمل و `V-ing` = بخشی از عمل در حال جریان است).
       - چک ۳ (`g11-2-3-sc-complete`): کامل بودن جمله (حداقل ۵ واژه) بدون خطای املایی `-ing`.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-11.ts` *(سقف سخت ≤ ۳۵ خط؛ واقعی: `32` خط)*
  - افزودن ایمپورت `checkGerundRetrievalSentence` و ردیف `["g11-2-3-", checkGerundRetrievalSentence]` در `GRADE_11_CHECKERS`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/gerund-retrieval.test.ts` *(سقف ≤ ۱۶۰ خط؛ واقعی: `143` خط)*
  - آزمون شمارش دقیق فرهنگ‌لغت (`27` فعل منبع شامل `21` تک‌حالته + `6` دوگانه، `24` حرف اضافه، `9` فعل حسی) و `detectIngSpellingSlip`.
  - آزمون هر ۳ حالت بازیابی روی ورودی‌های معتبر (`Swimming in the sea is very good for your health.`، `Fishing and swimming are my favorite hobbies.`، `Eating fast food every day causes health problems.`، `He left the room without saying goodbye.`، `We enjoy watching scientific movies.`، `My favorite hobby is hiking.`، `I saw my sister wash the dishes.`، `I saw my sister washing the dishes.`) و تله‌های هدف (`Reading books are useful.`، `Fishing and swimming is fun.`، `Thanks for to invite me.`، `I enjoy to read books.`، `I like to read books.` ← پیام نرم دوگانه، `Swiming in the pool is fun.`، `They are studying English now.` در محور متمم فاعلی، `I saw my sister to wash the dishes.`) + سازگاری با `g11-1-1..g11-2-2` و پایه دهم + کنترل سقف خطوط و خلوص Pure TS.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین (`182`) + تست جدید `gerund-retrieval.test.ts` ۱۰۰٪ سبز شوند.
- [x] تمام فایل‌ها زیر سقف مجاز (`module-types.ts = 109 ≤ 110`، `retrieval-dispatch.ts = 43 ≤ 45`، `retrieval-grade-11.ts = 32 ≤ 35`، `gerund-lexicon.ts = 108 ≤ 110`، `retrieval-gerund.ts = 159 ≤ 165`، `gerund-retrieval.test.ts = 143 ≤ 160`) و بدون ایمپورت React/DOM بوده و `compile_applet` + `lint_applet` بدون خطا عبور کنند.

> **نتیجهٔ ممیزی قدم ۱ (ثبت‌شده پس از اجرا — ۱۰ دسامبر ۲۰۲۶):**
> - **تست‌های واحد:** `188 pass / 0 fail` در کل مجموعهٔ `37` فایل تست (`src/lib/grammar-practice/__tests__/*.test.ts` + `src/lib/grammar-studio-upgrade.test.ts`) شامل ۶ تست جدید `gerund-retrieval.test.ts` (فرهنگ‌لغت دقیق ۲۷ فعل = ۲۱ تک‌حالته + ۶ دوگانه، ۲۴ حرف اضافه، ۹ فعل حسی، تشخیص املای `-ing`، هر ۳ محور بازیابی، تله‌های شمار فعل/حرف‌اضافه/استمراری/فعل‌حسی، راهنمای نرم `like/love/hate + to V1` و سازگاری با `g11-2-2` و پایهٔ دهم).
> - **سقف حجم و خلوص معماری (Pure TS):** `module-types.ts` (`109 ≤ 110`)، `retrieval-dispatch.ts` (`43 ≤ 45` بدون تغییر)، `retrieval-grade-11.ts` (`32 ≤ 35`)، `gerund-lexicon.ts` (`108 ≤ 110`)، `retrieval-gerund.ts` (`159 ≤ 165`)، `gerund-retrieval.test.ts` (`143 ≤ 160`) — همگی بدون ایمپورت React/DOM.
> - **بیلد و لینت:** `compile_applet` و `lint_applet` (`eslint .`) هر دو با `0` خطا و `0` هشدار عبور کردند.

---

### قدم ۲: بستهٔ محتوای اختصاصی `grade-11:g11-2-3` و ثبت در `grade-11-topics.ts` (`Content & Registry`)

**هدف:** تدوین کامل محتوای آموزشی مبحث `grade-11:g11-2-3` شامل هر ۵ کد خطای سند بالادستی با نردبان ۳پله‌ای، نقشهٔ تصمیم‌گیری ۳شاخه‌ای و جدول تقابلی ۴سطری خالص LTR، **۲ چرخهٔ ۶مرحله‌ای مورد ویژه** (۱: شمار فعل در فاعل مصدری تک‌جزئیِ دارای مفعول جمع در برابر دو اسم مصدر با `and` + تمایز متمم فاعلی از حال استمراری؛ ۲: بخش تخصصی ۹ فعل حسی `V1` در برابر `V-ing` + مرز افعال دوگانه و تست کنکوری `L66`)، ۸ تمرین اصلی در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش عینی تست‌های منبع (`L48, L49, L53, L54` و مثال‌های خطوط ۸۵۴، ۸۹۴، ۸۹۵)، پرسش استدلال/اطمینان، تفکیک املای `-ing` و بازنویسی فاعل مصدری، ۲ تمرین تقویتی + ۲ تمرین انتقالی با پوشش تست‌های باقی‌ماندهٔ منبع (`L50, L51, L52` درس ۲ و `L55` جامع)، بازیابی ۳بخشی و ثبت در `grade-11-topics.ts` بدون تغییر `registry.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-2-3-special-case-subject.ts` *(سقف ≤ ۱۴۵ خط؛ واقعی: `99` خط)*
  - صادرات `G11_2_3_SPECIAL_CASE_SUBJECT: SpecialCaseModule` — **چرخهٔ ۶مرحله‌ای مورد ویژه ۱** (`g11-2-3-sc-subject-agreement-and-complement` — خطوط ۸۴۱–۸۵۴ و ۹۳۴–۹۳۹ منبع):
    - گام ۱–۳: قاعدهٔ عمومی (یک اسم مصدر در نقش فاعل — حتی درون بند پیرو مثل `I think that learning...` یا همراه مفعول جمع — همیشه فعل **مفرد** می‌گیرد) ↔ شرط ویژه (۱. اگر **دو اسم مصدر** با `and` دو فعالیت مستقل بسازند، فعل **جمع** می‌شود: `Fishing and swimming are...`؛ ۲. در `My favorite hobby is hiking.` ساختار `is + V-ing` متمم فاعلی است و با حال استمراری `They are studying English now.` فرق دارد). مقایسهٔ عینی: `Swimming in this part of the river is very dangerous.` ↔ `Fishing and swimming are my favorite hobbies.` و `My favorite hobby is hiking.` ↔ `They are studying English now.`.
    - گام ۴ (تشخیص — `mcq`): «کدام جمله هم از نظر مطابقت فعل و هم از نظر شناخت متمم فاعلی کاملاً **درست** است؟» ← `Reading books is useful, and fishing and swimming are my favorite hobbies.` (در برابر `Reading books are useful...`، `...fishing and swimming is my favorite hobbies.`، `...fishing and swimming was my favorite hobbies.`).
    - گام ۵ (راهنمای متمرکز): در `Reading books` هستهٔ فاعل یک فعالیت واحد (`Reading`) است ← فعل مفرد `is`؛ اما در `fishing and swimming` دو فعالیت مستقل با `and` آمده‌اند ← فعل جمع `are`.
    - گام ۶ (۲ تثبیت عیناً برگرفته از سند بالادستی):
      - `g11-2-3-sc1-c1` (`fill-blank` — تک‌اسمی + فعل اصلی سوم‌شخص): `Watching cartoons ___ (relax) me after school.` ← `relaxes` (نگاشت `relax` به `g11-2-3-plural-verb-for-single` و `relaxing` به `g11-2-3-to-inf-after-gerund-verb`).
      - `g11-2-3-sc1-c2` (`fill-blank` — دو اسم مصدر با `and` + فعل جمع): `Reading novels and writing stories ___ (take) a lot of time.` ← `take` (نگاشت `takes` / `is taking` به `g11-2-3-singular-verb-for-two`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-2-3-special-case-sensory.ts` *(سقف ≤ ۱۴۵ خط؛ واقعی: `108` خط)*
  - صادرات `G11_2_3_SPECIAL_CASE_SENSORY: SpecialCaseModule` — **چرخهٔ ۶مرحله‌ای مورد ویژه ۲** (`g11-2-3-sc-sensory-and-dual-verbs` — خطوط ۹۲۹ و ۹۴۳–۹۶۵ منبع):
    - گام ۱–۳: قاعدهٔ عمومی (بعد از ۲۷ فعل فهرست منبع و حروف اضافه، اسم مصدر `V-ing` می‌آید) ↔ شرط ویژه (در بخش تخصصی زبان، پس از **۹ فعل حسی** `see, hear, notice, listen, taste, feel, watch, smell, find` هر دو صورت `V1` و `V-ing` مجازند اما تفاوت معنایی دارند: **`V1` (بدون `to`) = مشاهده/شنیدن کل عمل از ابتدا تا انتها**؛ **`V-ing` = بخشی از عمل در حال جریان**؛ همچنین افعال دوحالتهٔ `like, love, hate` در درس ۳ (`g11-3-3`) هم `V-ing` و هم `to + V1` می‌پذیرند). مقایسهٔ عینی منبع: `I saw my sister wash the dishes.` ↔ `I saw my sister washing the dishes.`.
    - گام ۴ (تشخیص عیناً از سند بالادستی — `mcq`): «تفاوت معنای دو جملهٔ `A) I heard him sing the song.` و `B) I heard him singing the song.` چیست؟» ← `جملهٔ A یعنی کل آواز را از ابتدا تا انتها شنیدم؛ جملهٔ B یعنی بخشی از آواز را در حال خواندنش شنیدم.`
    - گام ۵ (راهنمای متمرکز): پس از افعال حسی (`see, hear, watch, feel, notice, ...`)، شکل سادهٔ بدون `to` (`sing / wash`) بیانگر **تمام عمل** و شکل `V-ing` (`singing / washing`) بیانگر **بخشی از عمل در حال وقوع** است.
    - گام ۶ (۲ تثبیت — شامل بافت فعل حسی و پوشش تست کنکوری `QUESTIONS_LESSON_2` خط ۶۶):
      - `g11-2-3-sc2-c1` (`mcq` — بافت بخشی از عمل پس از فعل حسی `see`): `When I walked past the kitchen for a moment, I saw my sister ________ the dishes, so I didn't stay until she finished.` ← `washing` (`wash`, `to wash`, `washed`).
      - `g11-2-3-sc2-c2` (`mcq` — عیناً از `QUESTIONS_LESSON_2` خط ۶۶، تست کنکوری `imagine + V-ing`): `David imagined ________ in his favorite car and driving very ________.` ← `sitting / fast` (`of sitting / fast`, `sitting / fastly`, `of sitting / fastly`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-2-3-rules.ts` *(سقف ≤ ۱۶۵ خط؛ واقعی: `126` خط)*
  - هر ۵ کد خطای سند بالادستی با نردبان ۳پله‌ای:
    1. `g11-2-3-to-inf-after-prep`
    2. `g11-2-3-plural-verb-for-single`
    3. `g11-2-3-singular-verb-for-two`
    4. `g11-2-3-to-inf-after-gerund-verb`
    5. `g11-2-3-spelling-ing`
  - تعریف `G11_2_3_REMEDIATION` (`triggerAfterConsecutive: 2` — تمام فرمول‌ها ۱۰۰٪ خالص LTR):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری):**
      1. `۱. فاعل مصدری و متمم فاعلی`: `1 Gerund -> Singular Verb | 2 Gerunds + and -> Plural Verb` — نشانه: مفعول جمع میانی فاعل را جمع نمی‌کند؛ `My hobby is hiking` متمم است نه استمراری — مثال: `Swimming is fun. | Fishing and swimming are hobbies.`
      2. `۲. پس از حروف اضافه، go و NO`: `Preposition / go / NO + V-ing (negative: not + V-ing)` — نشانه: هر فعلی بلافاصله بعد از ۲۴ حرف اضافه (`by, for, in, without, ...`) فقط `V-ing` می‌شود — مثال: `Thanks for inviting me. | No fishing | went shopping`
      3. `۳. پس از ۲۷ فعل خاص و ۹ فعل حسی`: `enjoy/avoid/miss/mind + V-ing | see/hear + Obj + V1 (whole) vs V-ing (part)` — نشانه: پس از افعال تک‌حالته هرگز `to + V1` نگذارید؛ املای `-ing` را چک کنید — مثال: `He avoids hitting cars. | I saw her washing dishes.`
    - **`comparisonRows` (جدول تقابلی ۴سطری خالص LTR):**
      1. فاعل یک اسم مصدر در برابر دو اسم مصدر با `and`: `Reading books is useful. | Using phones has created...` ↔ `Fishing and swimming are my favorite hobbies.`
      2. پس از حرف اضافه، `go` و `NO`: `by raising | for inviting | go shopping | No fishing` ↔ `NOT: by to raise | NOT: for invite | NOT: NO TO FISH`
      3. پس از افعال تک‌حالتهٔ اسم‌مصدرپذیر و املای `-ing`: `enjoy going | avoid hitting | swimming | inviting` ↔ `NOT: enjoy to go | NOT: avoid to hit | NOT: swiming / inviteing`
      4. متمم فاعلی و افعال حسی در برابر حال استمراری: `My hobby is hiking. | saw her wash (all) / washing (part)` ↔ `They are studying now. (Continuous) | NOT: saw her to wash`
    - **`reinforcementItemIds`:** `["g11-2-3-ref-1", "g11-2-3-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-2-3-items.ts` *(سقف ≤ ۱۸۵ خط؛ واقعی: `160` خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب (`mcq`, `fill-blank`, `word-order`) با پوشش عینی تست‌های `L48, L49, L53, L54` منبع، پرسش استدلال/اطمینان، تفکیک املای `-ing` و بازنویسی فاعل مصدری:**
    1. `g11-2-3-q1` (`easy` · `mcq` · `textbook` — عیناً از `QUESTIONS_LESSON_2` خط ۵۳): `"NO ________" means that you cannot catch fish in this area.` ← `FISHING` (`FISH`, `TO FISH`, `FISHED`).
    2. `g11-2-3-q2` (`easy` · `mcq` · `textbook` — عیناً از `QUESTIONS_LESSON_2` خط ۴۸): `You can add variety to your speech by ________ your voice.` ← `raising` (`to raise`, `raise`, `rise`).
    3. `g11-2-3-q3` (`easy` · `fill-blank` · `textbook` — عیناً از مثال خط ۸۹۵ منبع برای حرف اضافه `for` + حذف `e` خاموش در `-ing`): `Thanks a lot for ___ (invite) me to this party.` ← `inviting` (نگاشت `to invite` و `invite` به `g11-2-3-to-inf-after-prep`، `inviteing` به `g11-2-3-spelling-ing`؛ لغزش املایی واقعی مانند `invitng` ← `spelling-mistake`).
    4. `g11-2-3-q4` (`medium` · `mcq` · `textbook` — عیناً از `QUESTIONS_LESSON_2` خط ۴۹، فعل تک‌حالتهٔ `avoid`): `Jack had a car accident and could not avoid ________ the other car.` ← `hitting` (`hit`, `to hit`, `being hit`).
    5. `g11-2-3-q5` (`medium` · `mcq` · `textbook` — عیناً از `QUESTIONS_LESSON_2` خط ۵۴، **تست کنکوری فاعل مصدری با مفعول جمع میانی** + **پرسش استدلال و اطمینان سند بالادستی**): `Recently, using new kinds of technology such as smart phones, tablets ________ bad habits among teenagers.` ← `has created` (`created`, `creating`, `will create`) + پرسش استدلال: «کدام سرنخ باعث شد فعل مفرد `has created` را انتخاب کنی و چقدر از پاسخت مطمئنی؟» + `transferItemId: "g11-2-3-tr-1"`.
    6. `g11-2-3-q6` (`medium` · `fill-blank` · `textbook` — برگرفته از مثال خط ۸۵۴ منبع برای دو اسم مصدر با `and` + تکرار `m` در `swimming` + فعل جمع `are`): `Complete with the gerund and verb "be": Fishing and ___ (swim / be) my favorite hobbies.` ← `swimming are` (نگاشت `swimming is` به `g11-2-3-singular-verb-for-two`، `swiming are` به `g11-2-3-spelling-ing`، `to swim are` / `swim are` به `g11-2-3-to-inf-after-gerund-verb`؛ لغزش املایی مانند `swimmng are` ← `spelling-mistake`).
    7. `g11-2-3-q7` (`hard` · `fill-blank` · `supplementary` — تمرین بازنویسی سند بالادستی برای شروع جمله با اسم مصدر): `Rewrite starting with a gerund: "It is dangerous to drive fast." → ___ dangerous.` ← `Driving fast is` (نگاشت `Driving fast are` به `g11-2-3-plural-verb-for-single`، `Driveing fast is` به `g11-2-3-spelling-ing`، `To drive fast is` به `g11-2-3-to-inf-after-gerund-verb`) + `transferItemId: "g11-2-3-tr-2"`.
    8. `g11-2-3-q8` (`hard` · `word-order` · `textbook` — عیناً از مثال خط ۸۹۴ منبع به‌عنوان پل مستقیم از `g11-2-2` به `g11-2-3`): مرتب‌سازی `She is interested in reading history books in her free time.` با بانک واژه `["history books", "is interested", "in", "She", "reading", "in her free time."]` (پذیرش با/بدون نقطه؛ نگاشت اشتباه ترتیب به `g11-2-3-to-inf-after-prep`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-2-3-extra-items.ts` *(سقف ≤ ۱۱۵ خط؛ واقعی: `85` خط)*
  - ۲ تمرین تقویتی پس از بازآموزی (عیناً از `QUESTIONS_LESSON_2` خطوط ۵۰ و ۵۲):
    - `g11-2-3-ref-1` (`medium` · `mcq` · `textbook` — خط ۵۰ منبع): `I missed ________ the news on TV when I was traveling abroad.` ← `watching` (`watched`, `to watch`, `watch`).
    - `g11-2-3-ref-2` (`medium` · `mcq` · `textbook` — خط ۵۲ منبع): `I always enjoy ________ to the theater but I don't have enough time these days.` ← `going` (`go`, `from going`, `is going`).
  - ۲ تمرین انتقالی پس از خطا (عیناً از `QUESTIONS_LESSON_2` خط ۵۱ و `QUESTIONS_COMPREHENSIVE` خط ۵۵):
    - `g11-2-3-tr-1` (`hard` · `mcq` · `textbook` — خط ۵۱ منبع برای `stop + V-ing` = «دست از سر و صدا کشیدن»): `Could you please stop ________ so much noise? I am trying to study for my exam tomorrow.` ← `making` (`having made`, `to make`, `to be making`).
    - `g11-2-3-tr-2` (`hard` · `mcq` · `textbook` — خط ۵۵ آزمون جامع منبع): `We enjoy ________ scientific movies.` ← `watching` (`to watch`, `watch`, `watched`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g11-2-3.ts` *(سقف ≤ ۱۶۵ خط؛ واقعی: `156` خط)*
  - `bookId: "grade-11"`, `lessonId: "g11-2-3"`, `lessonNumber: 2`, `titleFa: "اسم مصدر (Gerund)"`.
  - **پیش‌نیازها:** `g8-0-3` / `r1` (قواعد املایی افزودن `-ing` به افعال) و `g11-2-2` (افعال دوکلمه‌ای و ترکیب‌های صفت + حرف اضافه).
  - **بررسی تشخیصی ۳سؤالی آغازین دقیق سند بالادستی:**
    1. `___ (swim) in the sea ___ (be) very good for your health.` ← `Swimming / is` (در برابر `Swim / is`, `Swimming / are`, `To swim / are`)
    2. `Thank you for ___ us to your party.` ← `inviting` (در برابر `invite`, `to invite`)
    3. در جملهٔ `My favorite hobby is hiking.` کلمهٔ `hiking` فعل حال استمراری است یا اسم مصدر؟ ← `اسم مصدر در نقش متمم فاعلی (نه حال استمراری)`
  - **۸ مثال عینی منبع (`origin: "textbook"`) + ۴ مثال تکمیلی (`origin: "supplementary"`).**
  - **`specialCases`:** `[G11_2_3_SPECIAL_CASE_SUBJECT, G11_2_3_SPECIAL_CASE_SENSORY]`.
  - **راهنمای ایمن مسیر ابهام (`ambiguousFallbackFa`):** توضیح صریح دربارهٔ (۱) افعال دوگانهٔ `like / love / hate` (در درس ۳ `g11-3-3` هر دو شکل `V-ing` و `to + V1` درست‌اند و در این تمرین هدف تمرین ساخت `V-ing` است، نه رد مطلق `to + V1`)؛ (۲) تفاوت معنایی `V1` (کل عمل) در برابر `V-ing` (بخشی از عمل) پس از ۹ فعل حسی؛ (۳) منفی‌سازی اسم مصدر با `not + V-ing` (`for not telling him`)؛ و (۴) تفکیک خطای املایی `-ing` از خطای گرامری.
  - **پیکربندی تمرین بازیابی بعدی (`retrievalPrompt` — ۳بخشی):**
    1. `g11-2-3-ret-subject` (`g11-2-3-subject-agreement`): جمله با فاعل اسم مصدر (۱ اسم مصدر + فعل مفرد، یا ۲ اسم مصدر با `and` + فعل جمع).
    2. `g11-2-3-ret-prep-verb` (`g11-2-3-prep-or-verb`): جمله با اسم مصدر پس از یکی از ۲۴ حرف اضافه، ۲۷ فعل منبع، `go` یا `NO`.
    3. `g11-2-3-ret-sensory-comp` (`g11-2-3-sensory-or-complement`): جمله با متمم فاعلیِ غیرِاستمراری (`My favorite hobby is ...`) یا یکی از ۹ فعل حسی (`see/hear/watch/... + Obj + V1 / V-ing`).
  - **معیار پایان (`completionRule`):** `{ minCorrect: 6, minDistinctFormats: 3, requireSpecialCase: true }` (حداقل ۶ پاسخ درست در هر ۳ قالب + عبور از هر دو چرخهٔ ۶مرحله‌ای مورد ویژه؛ یادآوری صریح اینکه پایان این جلسه معادل تسلط پایدار نیست و تثبیت نهایی پس از تمرین‌های تقابلی `g11-3-2` و `g11-3-3` ارزیابی می‌شود).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-11-topics.ts` *(سقف سخت ≤ ۱۵ خط؛ واقعی: `14` خط)*
  - افزودن `G11_2_3_TOPIC` به `GRADE_11_TOPICS` (بدون هیچ تغییری در `registry.ts` روی `40` خط).
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g11-2-3.test.ts` *(سقف ≤ ۱۸۵ خط؛ واقعی: `181` خط)* + ویرایش کمینهٔ **۱۶ فایل تست پیشین** (`v1-r1.test.ts` تا `v1-l4-g3.test.ts` و `g11-1-1.test.ts` تا `g11-2-2.test.ts` برای انتقال آزمون مبحث ثبت‌نشده از `grade-11:g11-2-3` به **`grade-11:g11-3-1`**).
  - آزمون رجیستری کامل `۱۷` مبحث (`۱۱` پایه دهم + `۶` پایه یازدهم — تکمیل ۳/۳ درس ۲) و ایزوله‌بودن `grade-11:g11-3-1`، تطابق عین‌به‌عین ۸ مثال منبع + تست‌های واقعی `L48..L54/L66/L55`، شلیک دقیق هر ۵ کد خطا، تفکیک خطای املایی `-ing` (`inviteing` / `swiming` / `invitng`)، اجرای سرتاسری جلسه با بازآموزی ۴سطری خالص LTR، عبور از هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، بازیابی ۳بخشی و کنترل خودکار سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] تمام فایل‌های تست واحد ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشته باشد (`registry.ts = 40 ≤ 50`، `grade-11-topics.ts = 14 ≤ 15`، `retrieval-dispatch.ts = 43 ≤ 45`، `retrieval-grade-11.ts = 32 ≤ 35`، `module-types.ts = 109 ≤ 110`) و `src/data/grade-11/*` دست‌نخورده بماند.

> **نتیجهٔ ممیزی قدم ۲ (ثبت‌شده پس از اجرا — ۱۰ دسامبر ۲۰۲۶):**
> - **تست‌های واحد:** `193 pass / 0 fail` در کل مجموعهٔ `38` فایل تست (شامل ۵ تست جامع جدید `g11-2-3.test.ts` برای رجیستری ۱۷ مبحث و تکمیل ۳/۳ درس ۲، ۸ مثال عینی منبع + ۹ تست واقعی `L48..L54/L66/L55`، شلیک دقیق هر ۵ کد خطا، تفکیک املای `-ing` (`inviteing`/`swiming`/`Driveing`) از لغزش تایپی (`invitng`/`swimmng`)، اجرای کامل جلسه با بازآموزی ۴سطری خالص LTR، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، بازیابی ۳بخشی، و انتقال گارد ایزولاسیون ۱۶ فایل تست پیشین به `grade-11:g11-3-1`).
> - **سقف حجم و خلوص معماری (Pure TS):** `g11-2-3-special-case-subject.ts` (`99 ≤ 145`)، `g11-2-3-special-case-sensory.ts` (`108 ≤ 145`)، `g11-2-3-rules.ts` (`126 ≤ 165`)، `g11-2-3-items.ts` (`160 ≤ 185`)، `g11-2-3-extra-items.ts` (`85 ≤ 115`)، `g11-2-3.ts` (`156 ≤ 165`)، `grade-11-topics.ts` (`14 ≤ 15`)، `registry.ts` (`40 ≤ 50` بدون تغییر)، `g11-2-3.test.ts` (`181 ≤ 185`) — تمام فرمول‌های بازآموزی ۱۰۰٪ خالص LTR، بدون ایمپورت/توکن React/DOM (با جایگزینی واژهٔ `window` به `door` در مثال تکمیلی `mind` برای رعایت گارد Pure TS در `v1-r1.test.ts`)، و `src/data/grade-11/*` کاملاً دست‌نخورده.
> - **بیلد و لینت:** `compile_applet` و `lint_applet` (`eslint .`) هر دو با `0` خطا و `0` هشدار عبور کردند.

---

### قدم ۳: گسترش گارد استقلال استور پایه یازدهم و دروازهٔ سقف خطوط (`Integration Guard`)

**هدف:** بدون هیچ تغییری در `src/components/book/grammar/*` و بدون دست‌زدن به `src/lib/grammar-studio-upgrade.test.ts` (ثابت روی `185` خط)، تضمین استقلال ذخیره‌سازی سومین و آخرین مبحث درس ۲ پایه یازدهم (`g11-2-3`) کنار ۵ مبحث قبلی (`g11-1-1..g11-2-2`)، کتاب `vision-one` و `completedByBook["grade-11"]` در `vision_grammar_studio_v2` و افزودن `gerund-lexicon.ts`، `retrieval-gerund.ts` و تمام ۶ فایل `g11-2-3*.ts` به دروازهٔ خودکار سقف خطوط و خلوص Pure TS.

**فایل‌های ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش:** `src/lib/grammar-practice/__tests__/grade-11-studio-guard.test.ts` *(سقف ≤ ۱۶۵ خط؛ واقعی: `116` خط)*
  - به‌روزرسانی `completedByBook["grade-11"]` تست به `["g11-3-1"]` و افزودن تست استقلال `practiceProgressByBook["grade-11"]["g11-2-3"]` کنار `g11-1-1..g11-2-2` و `vision-one:l4-g3`.
  - افزودن `gerund-lexicon.ts` (`≤ ۱۱۰`)، `retrieval-gerund.ts` (`≤ ۱۶۵`) و هر ۶ فایل `g11-2-3*.ts` به دروازهٔ خودکار سقف خطوط (`≤ ۱۹۰`) و نبود ایمپورت React/DOM، همراه با حفظ قفل `grammar-studio-upgrade.test.ts === 185`.

**معیار پذیرش قدم ۳:**
- [x] تمام تست‌های واحد، `compile_applet` و `lint_applet` با `0` خطا و `0` هشدار عبور کنند.
- [x] هیچ کامپوننت UI تغییر نکرده و `grammar-studio-upgrade.test.ts` دقیقاً روی `185` خط ثابت مانده باشد.

> **نتیجهٔ ممیزی قدم ۳ (ثبت‌شده پس از اجرا — ۱۰ دسامبر ۲۰۲۶):**
> - **تست‌های واحد و گارد استور:** `193 pass / 0 fail` در کل مجموعهٔ `38` فایل تست؛ `grade-11-studio-guard.test.ts` (`116 ≤ 165` خط) استقلال کامل ذخیره‌سازی هر ۶ مبحث پایه یازدهم (`g11-1-1..g11-2-3` — تکمیل ۳/۳ درس ۲) از یکدیگر، از `vision-one:l4-g3` و از `completedByBook["grade-11"] = ["g11-3-1"]` را همراه با دروازهٔ خودکار سقف خطوط و خلوص Pure TS برای `gerund-lexicon.ts` (`108 ≤ 110`)، `retrieval-gerund.ts` (`159 ≤ 165`) و هر ۶ فایل `g11-2-3*.ts` تأیید کرد.
> - **دست‌نخوردگی لایه‌ها:** `src/components/book/grammar/*`، `src/data/grade-11/*`، `registry.ts` (`40`)، `retrieval-dispatch.ts` (`43`) و `src/lib/grammar-studio-upgrade.test.ts` (`185` خط) بدون هیچ تغییری باقی ماندند.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و به‌روزرسانی سند جامع (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری ششمین مبحث پایه یازدهم (`grade-11:g11-2-3` — **تکمیل ۱۰۰٪ درس ۲ پایه یازدهم `۳ / ۳`**) در مرورگر واقعی Chromium (دسکتاپ `1280×800` تم روشن و تیره + موبایل `390×844`) در هر دو نمای «گرامر» (`/?book=grade-11&view=grammar`) و تب «گرامر» درس ۲ (`A healthy Lifestyle` در `/?book=grade-11&view=chapter&lesson=2`)، تأیید تفکیک املای `-ing` (`inviteing` / `invitng`), کارت بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR، هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه، بازیابی ۳بخشی (`9/9` سبز)، ماندگاری پس از ریلود، هم‌زیستی ۳/۳ درس ۲ (`g11-2-1`, `g11-2-2`, `g11-2-3`) و ایزوله‌بودن `grade-11:g11-3-1`، تأیید بیلد/لینت و تیک زدن ردیف `g11-2-3` در سند جامع.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`0 fail`).
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های ایجاد/ویرایش‌شده و دست‌نخوردگی `src/data/grade-11/*` و `src/components/book/grammar/*`.
  - [x] اجرای هم‌زمان `compile_applet` و `lint_applet` با `0` خطا و `0` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (`1280×800` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-11&view=grammar` ← باز کردن `#grammar-g11-2-3` و تأیید هم‌زیستی مستقل با `g11-1-1..g11-2-2` و ایزوله‌بودن `#grammar-g11-3-1` (فاقد پنل تمرین تطبیقی).
  - [x] بررسی تب «گرامر» درس ۲ (`/?book=grade-11&view=chapter&lesson=2`) و تأیید راست‌چینی کامل RTL، نمایش نشان `تمرین گذرانده شد` روی **هر ۳ مبحث درس ۲ (`g11-2-1`, `g11-2-2`, `g11-2-3`)** و سرریز افقی `0px`.
  - [x] عبور کامل از جریان `#grammar-g11-2-3`:
    - بررسی تشخیصی ۳سؤالی آغازین (`Swimming / is`, `inviting`, `اسم مصدر در نقش متمم فاعلی`) ← ورود به تمرین‌ها.
    - حل `q1..q5` (شامل `q3` با آزمون خطای املایی `inviteing` و لغزش `invitng` و حل `inviting`، و `q5` تست کنکوری `has created` همراه ثبت استدلال و اطمینان).
    - آزمون جای‌خالی `q6` (`swimming are`): ثبت ۲ خطای ساختاری متوالی (`swimming is` ← `g11-2-3-singular-verb-for-two`) ← فعال‌سازی **کارت بازآموزی ۳شاخه‌ای و جدول تقابلی ۴سطری خالص LTR** ← حل `ref-1` (`watching`) و `ref-2` (`going`).
    - حل `q7` (بازنویسی `Driving fast is`) و `q8` (مرتب‌سازی `She is interested in reading history books in her free time.`) و رسیدن به `۹/۶` پاسخ درست در هر `۳/۳` قالب.
    - عبور کامل از **هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه** (شمار فاعل مصدری + متمم فاعلی با تثبیت `relaxes` و `take`؛ و افعال حسی `V1` در برابر `V-ing` با خطای عمدی گام ۴→۵→۴→۶ و تثبیت `washing` و تست کنکوری `sitting / fast`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` همراه با یادآوری `این مرحله به معنای تسلط دائمی نیست`.
    - تست بازیابی ۳بخشی (`Fishing and swimming are my favorite hobbies.` · `He left the room without saying goodbye.` · `I saw my sister washing the dishes in the kitchen.`) و مشاهدهٔ تمام ۹ چک ساختاری سبز آفلاین (`9/9`).
    - ریلود کامل صفحه در تم تیره و تأیید ماندگاری `practiceProgressByBook["grade-11"]["g11-2-3"].passed === true` در `vision_grammar_studio_v2`، حفظ `g11-1-1..g11-2-2` و `vision-one:l4-g3`، خالی ماندن `completedByBook["grade-11"]` و نمایش `تمرین گذرانده شد` در هدر `#grammar-g11-2-3`.
  - [x] بررسی بصری اسکرین‌شات‌های دسکتاپ (روشن و تیره، نمای گرامر + تب گرامر درس ۲ در فهرست) و موبایل `390×844`: خوانایی کامل RTL/LTR خالص، سرریز افقی `0px` و `0` خطای JS/React در کنسول.
- [x] **به‌روزرسانی وضعیت پوشش (پایه یازدهم `۶ / ۹` — تکمیل ۱۰۰٪ درس ۲ `۳ / ۳`):**
  - [x] ردیف `g11-2-3` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) تیک زده شود و وضعیت آن به `تمرین و بازخورد اضافه شد` تغییر یابد.
  - [x] گزارش کامل ممیزی زیر هر ۴ قدم همین نقشهٔ راه ثبت شود.

> **نتیجهٔ ممیزی قدم ۴ (ثبت‌شده پس از اجرا — ۱۰ دسامبر ۲۰۲۶):**
> - **ممیزی زندهٔ مرورگر Chromium (Playwright):** کل جریان `#grammar-g11-2-3` در دسکتاپ `1280×800` (روشن و تیره)، تب «گرامر» درس ۲ (`/?book=grade-11&view=chapter&lesson=2`) و موبایل `390×844` با `0` خطای کنسول/صفحه و `0px` سرریز افقی تأیید شد: ایزولاسیون `#grammar-g11-3-1` (`0` پنل تطبیقی)، تشخیصی `۳/۳`، تفکیک `inviteing` (`g11-2-3-spelling-ing`) و `invitng` (`نکتهٔ املایی`) در `q3`، تست کنکوری `q5` با ثبت استدلال/اطمینان، فعال‌سازی کارت بازآموزی ۳شاخه‌ای و جدول ۴سطری خالص LTR پس از ۲ بار `swimming is` در `q6` + `ref-1`/`ref-2`، عبور از هر ۲ چرخهٔ ۶مرحله‌ای مورد ویژه (شامل مسیر خطای عمدی گام ۴→۵→۴→۶ در مورد ویژه ۲)، بنر پایان با یادآوری عدم تسلط دائمی، بازیابی ۳بخشی با **۹ از ۹ چک سبز آفلاین**، ماندگاری پس از ریلود کامل در `vision_grammar_studio_v2` کنار `g11-2-1`، `g11-2-2` و `vision-one:l4-g3` با `completedByBook["grade-11"] = []`، و نمایش `تمرین گذرانده شد` روی هر **۳ مبحث درس ۲ (`۳/۳` — تکمیل ۱۰۰٪ درس ۲ پایه یازدهم)**.
> - **تست‌های واحد، بیلد و لینت نهایی:** `193 pass / 0 fail` در `38` فایل تست + عبور هم‌زمان `compile_applet` و `lint_applet` با `0` خطا و `0` هشدار؛ ردیف `g11-2-3` در سند جامع به `- [x]` / `تمرین و بازخورد اضافه شد` به‌روزرسانی شد و تمامی فایل‌های موقت QA پاکسازی شدند.
