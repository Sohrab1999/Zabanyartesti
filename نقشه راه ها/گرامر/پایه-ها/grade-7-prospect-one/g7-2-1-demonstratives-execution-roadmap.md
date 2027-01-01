# نقشهٔ راه اجرایی مبحث `[g7-2-1]` — صفات اشاره (`Demonstratives`)

> **پایه / کتاب / درس:** پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۲ (صفحه ۵۵ جزوه — **هفتمین مبحث پایه هفتم `۷ / ۲۱`** و اولین مبحث درس ۲)  
> **شناسهٔ مبحث:** `g7-2-1` (کلید سراسری رجیستری: `grade-7:g7-2-1` — **سی‌وششمین مبحث ثبت‌شده در کل سیستم**)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۳ (`2026-12-13`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۱، ردیف `g7-2-1`، خط ۷۵)*  
> - [`../grade-7__g7-0-1_to_g7-8-1.md`](../grade-7__g7-0-1_to_g7-8-1.md) *(خطوط ۳۹۴ تا ۴۵۳)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** زیرساخت کامل پایه هفتم (`retrieval-target-types-grade-7.ts`، `retrieval-grade-7.ts`، `topics/grade-7-topics.ts`، `grade-7-studio-guard.test.ts`) + تکمیل کامل ۶ مبحث پیشین پایه هفتم (`g7-0-1..g7-1-3`؛ کل درس ۰ و درس ۱) و موتور تمرین و UI یکپارچهٔ ۳۵ مبحث پیشین  
> **وضعیت اجرا:** تکمیل‌شده (`۴ / ۴` قدم تکمیل و ممیزی نهایی تأیید شد ✅)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی یا بک‌اند اضافه نمی‌شود؛ ارزیابی چندگزینه‌ای، جای‌خالی تک‌کلمه‌ای (بدون حساسیت به حروف بزرگ/کوچک و با **اولویت خطای دستوری بر خطای املایی** برای هر چهار کلمهٔ `this / that / these / those`)، مرتب‌سازی تبدیل مفرد به جمع، تشخیص خطاهای ۳گانه و بررسی ساختاری بازیابی ۲بخشی به‌صورت خالص در TypeScript انجام می‌شوند.
2. **دست‌نخوردگی کامل منابع کتاب، جبران صادقانهٔ کمبود مثال جمله‌ای و پوشش هر ۵ تست منبع درس ۲ (`questions-lesson-2.ts`):**
   - فایل‌های `src/data/grade-7/grammar.ts` (خطوط ۲۵۲ تا ۲۷۶)، `src/data/grade-7/questions-lesson-2.ts`، `src/data/grade-7/book-meta.ts` و `src/data/grade-7/quiz-seed.ts` به هیچ وجه تغییر داده نمی‌شوند.
   - **وضعیت کفایت منبع و برچسب‌گذاری صادقانه:** مبحث `g7-2-1` در صفحه ۵۵ جزوه دارای ۱ جدول ۴ردیفهٔ کامل (`This / That / These / Those`) است اما فاقد بلوک `examples` جمله‌ای مستقل است؛ از این رو ۲ مثال جمله‌ای عینی هم‌کتاب (`This is my sister.` از تست امتحانی خط ۱۵ درس ۲ و `That is your father.` از مبحث `g7-4-2` خط ۵۲۹ `grammar.ts`) با `origin: "textbook"` و ۴ مثال جمله‌ای تکمیلی سند بالادستی (`This is my friend Ali.`، `That is a tree over there.`، `These are my books here.`، `Those boys are my classmates.`) با `origin: "supplementary"` برچسب‌گذاری می‌شوند.
   - **تطابق عینی نگارش جدول صفحه ۵۵ (خطوط ۲۶۹ تا ۲۷۲):** در جدول منبع، معادل فارسی `These` و `Those` به صورت `اینها` و `آنها` (بدون نیم‌فاصله) ثبت شده است؛ بنابراین در ثابت `TEXTBOOK_DEMONSTRATIVE_ROWS` دقیقاً همان متن منبع حفظ می‌شود تا تست تطابق عینی با `grammar.ts` ۱۰۰٪ برقرار باشد.
   - **پوشش کامل هر ۵ تست اختصاصی `g7-2-1` در درس ۲ (`src/data/grade-7/questions-lesson-2.ts`):**
     - خط ۱۵: `کدام جمله از نظر گرامری درست است؟` (`This is my sister.` در برابر ۳ دام `This are` / `These is` / `This am`)
     - خط ۲۴: `________ is my pen. (نزدیک)` (`This`)
     - خط ۲۵: `________ are my books. (نزدیک، جمع)` (`These`)
     - خط ۲۶: `________ is my teacher over there. (دور)` (`That`)
     - خط ۲۷: `________ are my friends in that yard. (دور، جمع)` (`Those`)
3. **بهره‌برداری صفر‌تغییر از UI و فایل‌های هسته + الگوی توسعهٔ پایدار پایه هفتم (`Part-2 Sub-Barrels`):**
   - هیچ تغییری در `src/components/book/grammar/*`، `types.ts`، `normalizer.ts`، `evaluator.ts`، `retrieval-target-types.ts`، `retrieval-dispatch.ts` و `registry.ts` اعمال نمی‌شود.
   - **مدیریت هوشمند سقف خطوط قفل‌شدهٔ پایه هفتم (بدون شکستن هیچ‌یک از ۱۲ فایل تست قبلی):** با ثبت ۶ مبحث درس ۰ و ۱، سه فایل مشترک پایه هفتم به لبهٔ سقف قفل‌شدهٔ خود رسیده‌اند (`retrieval-target-types-grade-7.ts = ۱۹/۲۰`، `retrieval-grade-7.ts = ۳۴/۳۵`، `topics/grade-7-topics.ts = ۱۹/۲۰`). برای پوشش تمیز و مقیاس‌پذیر کل ۱۵ مبحث باقی‌ماندهٔ پایه هفتم (`g7-2-1` تا `g7-8-1`) بدون افزایش سقف در تست‌های قبلی، سه زیربرل کمکی (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts` و `topics/grade-7-topics-part2.ts`) ساخته و یک‌بار برای همیشه به سه فایل اصلی متصل می‌شوند؛ بدین ترتیب فایل‌های قفل‌شده برای همیشه در سقف‌های `≤ ۲۰`، `≤ ۳۵` و `≤ ۲۰` ثابت می‌مانند.
   - **قانون خلوص LTR و پاکیزگی RTL:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn`، `rightFormulaEn`، `generalEn` و `specialEn` صرفاً شامل عبارت‌های خالص انگلیسی/ASCII خواهند بود؛ هیچ بک‌تیک خام `` ` `` در متن‌های فارسی قرار نمی‌گیرد و هیچ جای‌خالی پیشرو (`___`) درون گیومهٔ فارسیِ RTL قرار داده نمی‌شود.
4. **پوشش کامل ۳ کد خطای اختصاصی سند بالادستی (با اولویت خطای دستوری بر خطای املایی) + مسیر پاسخ مبهم ایمن:**
   - `g7-2-1-number-mismatch`: ناهمخوانی تعداد بین صفت اشاره و اسم/فعل (`This are my friends`، `These book`، `That are...`، `Those is...`).
   - `g7-2-1-distance-mismatch`: جابه‌جایی نزدیک و دور در برابر قیدهای فاصله (`here` / «کنار من» در برابر `over there` / `in that yard`).
   - `g7-2-1-this-these-spelling`: اشتباه گرفتن `this` به‌جای `these` (یا `that` به‌جای `those`) در جای‌خالی؛ با ثبت صریح هر سه صفت اشارهٔ نادرست در `itemErrorRules` هر تمرین جای‌خالی، موتور `evaluator.ts` پیش از بررسی فاصلهٔ املایی Levenshtein آن را به‌عنوان خطای دستوری (`grammar-error`) تشخیص می‌دهد نه `spelling-mistake`.
   - هر ورودی خارج از ۴ واژهٔ `this / that / these / those`، بدون برچسب‌گذاری غلط به مسیر امن `ambiguousFallbackFa` (درخواست بررسی گام‌به‌گام دو محور: ابتدا «مفرد یا جمع؟» و سپس «نزدیک یا دور؟») هدایت می‌شود.
5. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام) و انتقال گارد ایزولاسیون به `g7-2-2`:**
   - هیچ فایل جدید یا ویرایش‌شده‌ای نباید از `۱۹۰` خط خام عبور کند.
   - با ثبت رسمی `grade-7:g7-2-1` (اولین مبحث درس ۲ پایه هفتم)، کلید بررسی ایزولاسیون مبحث ثبت‌نشدهٔ بعدی در `g7-0-1.test.ts`..`g7-1-3.test.ts` و `grade-7-studio-guard.test.ts` از `g7-2-1` به `g7-2-2` (`Who و فعل کمکی Can`) منتقل می‌شود.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types-grade-7-part2.ts          (قدم ۱ — ایجاد: اتحاد هدف‌های بازیابی درس ۲ تا ۸ پایه هفتم، آغاز با ۲ حالت g7-2-1-*؛ ≤ 30 خط)
    ├── retrieval-target-types-grade-7.ts                (قدم ۱ — ویرایش کمینه: اتصال یک‌بارهٔ Grade7Part2RetrievalTargetTense با حفظ سقف ≤ 20 خط)
    ├── demonstratives.ts                                (قدم ۱ — ایجاد: ثابت‌های جدول ۴ردیفه ص ۵۵ + مثال هم‌کتاب، تشخیص ۳ کد خطا و تحلیلگر بازیابی ۲بخشی؛ ≤ 145 خط)
    ├── retrieval-demonstratives.ts                      (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی g7-2-1 [موقعیت کلاسی ۴شیء نزدیک/دور × مفرد/جمع + معرفی فرد/تبدیل جمع]؛ ≤ 155 خط)
    ├── retrieval-grade-7-part2.ts                       (قدم ۱ — ایجاد: جدول پیشوندی بررسی‌کننده‌های درس ۲ تا ۸ پایه هفتم با ثبت ["g7-2-1-", checkDemonstrativesRetrievalSentence]؛ ≤ 35 خط)
    ├── retrieval-grade-7.ts                             (قدم ۱ — ویرایش کمینه: اتصال یک‌بارهٔ GRADE_7_PART2_PREFIX_CHECKERS با حفظ سقف ≤ 35 خط)
    ├── topics/
    │   ├── grade-7-topics-part2.ts                      (قدم ۲ — ایجاد: تجمیع مباحث درس ۲ تا ۸ پایه هفتم با ثبت G7_2_1_TOPIC [۷ / ۲۱]؛ ≤ 30 خط)
    │   ├── grade-7-topics.ts                            (قدم ۲ — ویرایش کمینه: اتصال یک‌بارهٔ ...GRADE_7_PART2_TOPICS با حفظ سقف ≤ 20 خط)
    │   ├── g7-2-1-special-case.ts                       (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای مورد ویژه — استفاده از This is / These are برای معرفی حضوری انسان در برابر That is over there؛ ≤ 125 خط)
    │   ├── g7-2-1-rules.ts                              (قدم ۲ — ایجاد: ۳ کد خطای g7-2-1 با نردبان ۳پله‌ای، جدول ۲×۲ «نزدیک/دور × مفرد/جمع» و بستهٔ بازآموزی با خلوص LTR؛ ≤ 145 خط)
    │   ├── g7-2-1-items.ts                              (قدم ۲ — ایجاد: ۸ تمرین اصلی مرحله‌بندی‌شده ساده/متوسط/دشوار در ۳ قالب [mcq, fill-blank, word-order] با پوشش هر ۵ تست منبع L2؛ ≤ 175 خط)
    │   ├── g7-2-1-extra-items.ts                        (قدم ۲ — ایجاد: ۲ تمرین تقویتی کوتاه پس از بازآموزی جدول ۲×۲ + ۲ تمرین انتقالی؛ ≤ 105 خط)
    │   └── g7-2-1.ts                                    (قدم ۲ — ایجاد: متادیتا، پیش‌نیاز g7-1-2، تشخیصی ۲سؤالی، ۲ مثال هم‌کتاب + ۴ مثال تکمیلی، مسیر ابهام و بازیابی ۲بخشی؛ ≤ 125 خط)
    └── __tests__/
        ├── demonstratives-retrieval.test.ts             (قدم ۱ — ایجاد: تست جدول ۴ردیفه ص ۵۵ + مثال g7-4-2، هر ۳ تشخیص‌گر خطا، بازیابی ۲بخشی از طریق دیسپچر grade-7 و سقف خطوط؛ ≤ 165 خط)
        ├── g7-0-1.test.ts .. g7-1-3.test.ts             (قدم ۲ — ویرایش ۱خطی: انتقال کلید ایزولاسیون از g7-2-1 به g7-2-2؛ هرکدام ≤ 185 خط)
        ├── g7-2-1.test.ts                               (قدم ۲ — ایجاد: تست رجیستری ۳۶ مبحث، انطباق جدول ص ۵۵ و ۵ تست L2، اولویت خطای دستوری بر املایی روی this/these/that/those، بازآموزی ۲×۲، چرخهٔ ۶مرحله‌ای معرفی انسان، نشست کامل و سقف خطوط؛ ≤ 185 خط)
        └── grade-7-studio-guard.test.ts                 (قدم ۳ — ویرایش کمینه: ثبت g7-0-1..g7-2-1، انتقال ایزولاسیون به g7-2-2 و افزودن سقف خطوط کل فایل‌های g7-2-1 و زیربرل‌های part2؛ ≤ 170 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | تحلیلگر خالص صفات اشاره (`demonstratives.ts`)، بررسی‌کنندهٔ بازیابی ۲بخشی `g7-2-1` و زیربرل `part2` دیسپچر پایه هفتم | Domain / Pure Logic | `demonstratives.ts`, `retrieval-demonstratives.ts`, `*-part2.ts`, ویرایش کمینهٔ `retrieval-target-types-grade-7.ts` و `retrieval-grade-7.ts` + تست واحد | زیرساخت پایه هفتم (`g7-0-1..g7-1-3`) | تکمیل‌شده ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `grade-7:g7-2-1` (پوشش ۵ تست منبع L2 + اولویت دستوری بر املایی) و ثبت در `grade-7-topics-part2.ts` | Content / Data | `g7-2-1-special-case.ts`, `rules`, `items`, `extra-items`, `g7-2-1.ts`, `grade-7-topics-part2.ts`, ویرایش `grade-7-topics.ts` + تست واحد | قدم ۱ | تکمیل‌شده ✅ |
| **قدم ۳** | به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`grade-7-studio-guard.test.ts`) بدون تغییر UI | Integration / Guard | `grade-7-studio-guard.test.ts` (استقلال `g7-0-1..g7-2-1`، ایزولاسیون `g7-2-2` و کنترل خطوط فایل‌های `g7-2-1` و `part2`) + راستی‌آزمایی تمام تست‌ها | قدم ۱ و ۲ | تکمیل‌شده ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره، موبایل و ایزولاسیون `g7-2-2`) و تیک سند جامع | QA / Verification | ممیزی زندهٔ کرومیوم روی `/?book=grade-7&view=grammar` (`g7-2-1` و `g7-2-2`)، `0px` سرریز، `eslint`، و تیک ردیف `g7-2-1` در سند جامع | قدم ۳ | تکمیل‌شده ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** تحلیلگر صفات اشاره، بازیابی ۲بخشی `g7-2-1` و زیربرل‌های `part2` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `grade-7:g7-2-1` و ثبت در `grade-7-topics` (`Content & Registry`)
- [x] **قدم ۳:** به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: تحلیلگر صفات اشاره، بازیابی ۲بخشی `g7-2-1` و زیربرل‌های `part2` (`Domain Extensions`)

**هدف:** ساخت ماژول تحلیلگر خالص جدول ۴ردیفهٔ صفحه ۵۵ (`demonstratives.ts`) با تشخیص دقیق هر ۳ کد خطای اختصاصی (`number-mismatch`، `distance-mismatch` و `this-these-spelling`)، پیاده‌سازی بررسی‌کنندهٔ آفلاین تمرین بازیابی ۲بخشی `g7-2-1` (`retrieval-demonstratives.ts`)، و ایجاد زیربرل‌های پایدار `part2` برای اتصال بدون افزایش سقف خطوط به `retrieval-target-types-grade-7.ts` (`≤ ۲۰`) و `retrieval-grade-7.ts` (`≤ ۳۵`) بدون وابستگی به React/DOM.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts` *(۹ خط خام؛ سقف ≤ ۳۰)*
  - صادرات `Grade7Part2RetrievalTargetTense` شامل ۲ حالت هدف بازیابی `g7-2-1`:
    `"g7-2-1-classroom-four-objects" | "g7-2-1-plural-transform-sentence"`.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-target-types-grade-7.ts` *(۱۸ خط خام؛ سقف قفل‌شده ≤ ۲۰)*
  - اتصال `import type { Grade7Part2RetrievalTargetTense } from "./retrieval-target-types-grade-7-part2";` و افزودن `| Grade7Part2RetrievalTargetTense` (فشرده‌سازی نظر بالای فایل به ۱ خط تا تعداد خطوط کل `≤ ۲۰` بماند).
- [x] **ایجاد:** `src/lib/grammar-practice/demonstratives.ts` *(۱۴۰ خط خام؛ سقف ≤ ۱۴۵)*
  - ثابت‌های خالص منبع:
    - `TEXTBOOK_DEMONSTRATIVE_ROWS`: جدول دقیق ۴ردیفهٔ صفحه ۵۵ (`src/data/grade-7/grammar.ts` خطوط ۲۶۹–۲۷۲): `This / این / نزدیک (مفرد)`، `That / آن / دور (مفرد)`، `These / اینها / نزدیک (جمع)`، `Those / آنها / دور (جمع)`.
    - `CROSS_LESSON_DEMONSTRATIVE_EXAMPLES`: `"That is your father."` (بخش خبری مثال خط ۵۲۹ در `g7-4-2`) و `"This is my sister."` (تست امتحانی خط ۱۵ درس ۲).
  - توابع تشخیص خالص برای هر ۳ کد خطا (به‌صورت بندبه‌بند روی جمله‌ها برای جلوگیری از مثبت کاذب میان دو جملهٔ مجاور):
    - `detectDemonstrativeNumberMismatch(text)` (`g7-2-1-number-mismatch`: تشخیص `This/That + are/am`، `These/Those + is/am`، `This/That + اسم جمع رایج مثل books/pens/friends/bags/boys`، یا `These/Those + a/an/اسم مفرد رایج مثل book/pen/bag/sister/friend/tree`).
    - `detectDemonstrativeDistanceMismatch(text)` (`g7-2-1-distance-mismatch`: تشخیص ناسازگاری `here / next to me / in my hand` با `That/Those` یا ناسازگاری `over there / in that yard / far away` با `This/These` در همان جمله).
    - `detectThisTheseOrThatThoseConfusion(text)` (`g7-2-1-this-these-spelling`: تشخیص `This + are/اسم جمع` یا `These + is/اسم مفرد` و همچنین `That + are/اسم جمع` یا `Those + is/اسم مفرد` برای تفکیک دقیق خطای املایی-دستوری).
  - تحلیلگرهای بازیابی ۲بخشی:
    - `analyzeClassroomFourObjects(text)`: بررسی حضور هر چهار صفت اشاره در موقعیت کلاسی تازه (`This` + `is`، `That` + `is`، `These` + `are`، `Those` + `are`) همراه با نبود خطای تعداد و نبود خطای فاصله.
    - `analyzePluralTransformSentence(text)`: بررسی یک جملهٔ کامل با صفت اشاره و قید فاصله یا معرفی فرد (`here / over there / friend / classmate / teacher / bags / books / pens`)، تطابق کامل `is/are` و اسم، نبود خطای تعداد/فاصله و حداقل ۴ واژه.
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-demonstratives.ts` *(۱۳۷ خط خام؛ سقف ≤ ۱۵۵)*
  - تابع خالص `checkDemonstrativesRetrievalSentence(sentence, lower, field, disclaimerFa)`:
    1. **`g7-2-1-classroom-four-objects` (موقعیت کلاسی با ۴ شیء مختلف — دقیقاً مطابق سند بالادستی):**
       - چک ۱: حضور جفت مفرد (`This is ...` نزدیک و `That is ...` دور) با تطابق صحیح فعل `is`.
       - چک ۲: حضور جفت جمع (`These are ...` نزدیک و `Those are ...` دور) با تطابق صحیح فعل `are`.
       - چک ۳: سلامت کامل تطابق تعداد و فاصله در هر ۴ جمله (نبود `This are` / `These book` یا ناسازگاری با `here` / `over there`).
    2. **`g7-2-1-plural-transform-sentence` (معرفی فرد یا جملهٔ جمع/مفرد با نشانهٔ فاصله):**
       - چک ۱: حضور یکی از ۴ صفت اشاره (`This / That / These / Those`) با تطابق دقیق تعداد با فعل (`is / are`) و اسم.
       - چک ۲: هماهنگی فاصله با قید جمله (`here / next to me` با `This/These` و `over there / in that yard` با `That/Those`).
       - چک ۳: کامل بودن جملهٔ انگلیسی (حداقل ۴ واژه با ساختار سالم `to be`).
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-grade-7-part2.ts` *(۱۴ خط خام؛ سقف ≤ ۳۵)*
  - صادرات `GRADE_7_PART2_PREFIX_CHECKERS` شامل `["g7-2-1-", checkDemonstrativesRetrievalSentence]`.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-7.ts` *(۳۳ خط خام؛ سقف قفل‌شده ≤ ۳۵)*
  - ایمپورت `GRADE_7_PART2_PREFIX_CHECKERS` و گسترش `...GRADE_7_PART2_PREFIX_CHECKERS` در `GRADE_7_PREFIX_CHECKERS` (در محدودهٔ `≤ ۳۵` خط).
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/demonstratives-retrieval.test.ts` *(۱۳۹ خط خام؛ سقف ≤ ۱۶۵)*
  - آزمون تطابق جدول ۴ردیفهٔ ص ۵۵ و مثال هم‌کتاب با `src/data/grade-7/grammar.ts`، هر ۳ تشخیص‌گر خطا بدون مثبت کاذب، هر ۲ محور بازیابی از طریق دیسپچر `grade-7` (موارد ۴شیئی کامل، حذف `Those`، خطای `This are my books here.`، خطای `That is my pen here.`، ورودی خالی)، نبود بک‌تیک خام و کنترل سقف خطوط و نبود React/DOM.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین (`۳۵۴` تست) + تست جدید `demonstratives-retrieval.test.ts` (`۴` تست — جمع `۳۵۸ / ۳۵۸`) ۱۰۰٪ سبز شوند.
- [x] فایل‌های قفل‌شدهٔ پایه هفتم دقیقاً در سقف خود بمانند (`retrieval-target-types-grade-7.ts = ۱۸ ≤ ۲۰`، `retrieval-grade-7.ts = ۳۳ ≤ ۳۵`) و `eslint` با `۰` خطا عبور کند.

> **نتیجهٔ ممیزی قدم ۱ (`2026-12-13`):** ✅ **تأیید کامل**
> - **تست‌های جامع واحد و تحلیل ایستا:** تمام **`358 / 358` تست واحد** (`354` تست پیشین + `4` تست جدید `demonstratives-retrieval.test.ts`) با `۰` شکست و `eslint` روی هر ۷ فایل با `۰` خطا و `۰` هشدار سبز شدند.
> - **تطابق منبع و زیربرل‌های `part2`:** `TEXTBOOK_DEMONSTRATIVE_ROWS` با جدول ۴ردیفهٔ صفحه ۵۵ (`grammar.ts` خطوط ۲۶۹–۲۷۲) و `CROSS_LESSON_DEMONSTRATIVE_EXAMPLES` با `g7-4-2` (خط ۵۲۹) و تست خط ۱۵ درس ۲ کاملاً منطبق‌اند؛ الگوی زیربرل‌های `part2` بدون تغییر در هیچ‌یک از ۱۲ فایل تست قبلی، سقف فایل‌های قفل‌شده را برای همیشه حفظ کرد.
> - **سقف خطوط و خلوص لایه:** `retrieval-target-types-grade-7-part2.ts` (`9/30`)، `retrieval-target-types-grade-7.ts` (`18/20`)، `demonstratives.ts` (`140/145`)، `retrieval-demonstratives.ts` (`137/155`)، `retrieval-grade-7-part2.ts` (`14/35`)، `retrieval-grade-7.ts` (`33/35`)، `demonstratives-retrieval.test.ts` (`139/165`) — ۱۰۰٪ TypeScript خالص بدون وابستگی به React/DOM و ۰ بک‌تیک خام.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `grade-7:g7-2-1` و ثبت در `grade-7-topics` (`Content & Registry`)

**هدف:** تدوین کامل بستهٔ تمرینی مبحث `grade-7:g7-2-1` مطابق تمام بندهای سند بالادستی، جدول ۴ردیفهٔ صفحه ۵۵ و هر ۵ تست منبع درس ۲ (`questions-lesson-2.ts` خطوط ۱۵ و ۲۴–۲۷) — شامل تشخیصی ۲سؤالی، ۲ مثال هم‌کتاب + ۴ مثال تکمیلی، هر ۳ کد خطای اختصاصی با نردبان ۳پله‌ای و اولویت خطای دستوری بر خطای املایی، چرخهٔ ۶مرحله‌ای مورد ویژه (`This is / These are` برای معرفی حضوری انسان)، کارت بازآموزی جدول ۲×۲ «نزدیک/دور × مفرد/جمع» (با خلوص کامل LTR)، ۸ تمرین مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با پرسش استدلال و اطمینان، تمرین‌های تقویتی/انتقالی و بازیابی ۲بخشی — و ثبت از طریق `grade-7-topics-part2.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-2-1-special-case.ts` *(۸۹ خط خام؛ سقف ≤ ۱۲۵)*
  - صادرات `G7_2_1_SPECIAL_CASE` — چرخهٔ ۶مرحله‌ای مورد ویژه دقیقاً مطابق سند بالادستی (**استفاده از `This is ... / These are ...` برای معرفی حضوری انسان**):
    - گام ۱ (قاعدهٔ عمومی): در فارسی هنگام معرفی فرد گاهی می‌گوییم «او دوستم است»، اما برای معرفی حضوری فردی که کنار ماست از اشاره استفاده می‌شود.
    - گام ۲ (شرط ویژه): در انگلیسی در آغاز معرفی حضوری فرد کنار خود از `This is my friend...` (مفرد نزدیک) و برای دو نفر یا بیشتر از `These are my friends...` (جمع نزدیک) استفاده می‌کنیم؛ و برای کسی که دور ایستاده `That is...`.
    - گام ۳ (مثال‌های مقایسه‌ای — خالص LTR):
      - `This is my classmate, Reza.` ↔ `These are my classmates, Reza and Ali.`
      - `This is my friend, Sara.` ↔ `That is our teacher over there.`
    - گام ۴ (تشخیص — `mcq` دقیقاً مطابق سند بالادستی): معرفی دو دوست که کنار ما ایستاده‌اند (`___ are my friends.`) ← گزینه‌ها `["This", "That", "These", "Those"]`؛ پاسخ درست `These` (`This` ← `g7-2-1-this-these-spelling`؛ `That` ← `g7-2-1-number-mismatch`؛ `Those` ← `g7-2-1-distance-mismatch`).
    - گام ۵ (راهنمای متمرکز): اشاره به جمع بودن `friends` (و فعل `are`) و نزدیک بودن آن‌ها («کنار ما ایستاده‌اند») ← انتخاب `These`.
    - گام ۶ (۲ تمرین تثبیت در بافت تازه دقیقاً مطابق سند بالادستی):
      - `g7-2-1-sc1-c1` (`fill-blank` بدون حساسیت حروف): معرفی یک معلم در آن سوی حیاط: `___ is our teacher over there.` ← `["that"]` (`this` ← `g7-2-1-distance-mismatch`، `those` ← `g7-2-1-this-these-spelling`، `these` ← `g7-2-1-number-mismatch`).
      - `g7-2-1-sc1-c2` (`fill-blank` بدون حساسیت حروف): معرفی یک هم‌کلاسی که کنار ما ایستاده: `___ is my classmate, Ali. He is standing here.` ← `["this"]` (`that` ← `g7-2-1-distance-mismatch`، `these` ← `g7-2-1-this-these-spelling`، `those` ← `g7-2-1-number-mismatch`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-2-1-rules.ts` *(۱۲۲ خط خام؛ سقف ≤ ۱۴۵)*
  - هر ۳ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای (بدون بک‌تیک خام در متن‌های فارسی):
    1. `g7-2-1-number-mismatch`
    2. `g7-2-1-distance-mismatch`
    3. `g7-2-1-this-these-spelling`
  - تعریف `G7_2_1_REMEDIATION` (`triggerAfterConsecutive: 2` — دقیقاً مطابق چرخهٔ بازآموزی سند بالادستی: **جدول ۲×۲ «نزدیک/دور × مفرد/جمع»**):
    - **`decisionBranches` (۴ شاخهٔ جدول ۲×۲ با `choiceEn` و `exampleEn` خالص LTR):**
      1. `۱. مفرد + نزدیک (این — یک مورد کنار ما)`: `This + is` | `This is my pen.`
      2. `۲. مفرد + دور (آن — یک مورد دورتر)`: `That + is` | `That is my teacher over there.`
      3. `۳. جمع + نزدیک (این‌ها — چند مورد کنار ما)`: `These + are` | `These are my books here.`
      4. `۴. جمع + دور (آن‌ها — چند مورد دورتر)`: `Those + are` | `Those are my friends in that yard.`
    - **`comparisonRows` (۴ ردیف تقابلی خالص LTR):**
      1. مفرد نزدیک ↔ جمع نزدیک: `This is my bag.` ↔ `These are my bags.`
      2. مفرد دور ↔ جمع دور: `That is a tree over there.` ↔ `Those are trees over there.`
      3. تطابق فعل مفرد با `This / That`: `This / That + is + singular` ↔ `NOT This are / NOT That are`
      4. تطابق فعل جمع با `These / Those`: `These / Those + are + plural (-s)` ↔ `NOT These is / NOT Those is`
    - **`reinforcementItemIds`:** `["g7-2-1-ref-1", "g7-2-1-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-2-1-items.ts` *(۱۴۲ خط خام؛ سقف ≤ ۱۷۵)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با پوشش کامل هر ۵ تست منبع درس ۲ (`questions-lesson-2.ts` خطوط ۱۵ و ۲۴–۲۷):**
    1. `g7-2-1-q1` (`easy` · `mcq` · `textbook` — خط ۲۴ منبع): `___ is my pen. (here — نزدیک)` ← `This` (`That` ← `distance-mismatch`، `These` ← `this-these-spelling`، `Those` ← `number-mismatch`).
    2. `g7-2-1-q2` (`easy` · `mcq` · `textbook` — خط ۲۵ منبع): `___ are my books. (here — نزدیک، جمع)` ← `These` (`This` ← `this-these-spelling`، `Those` ← `distance-mismatch`، `That` ← `number-mismatch`).
    3. `g7-2-1-q3` (`easy` · `mcq` · `textbook` — خط ۲۶ منبع): `___ is my teacher over there. (دور)` ← `That` (`This` ← `distance-mismatch`، `Those` ← `this-these-spelling`، `These` ← `number-mismatch`).
    4. `g7-2-1-q4` (`medium` · `mcq` · `textbook` — خط ۱۵ منبع + **تلهٔ ۳گانهٔ `g7-2-1-number-mismatch` برای فعال‌سازی آسان کارت بازآموزی جدول ۲×۲** + **پرسش استدلال و اطمینان سند بالادستی:** «برای انتخاب این کلمه، کدام دو ویژگی را چک کردی؟ (تعداد و فاصله) — میزان اطمینانت چقدر است؟»): `This is my sister.` در برابر ۳ دام منبع (`This are my sister.`، `These is my sister.`، `This am my sister.`).
    5. `g7-2-1-q5` (`medium` · `fill-blank` · `supplementary` — تمرین متوسط دقیق سند بالادستی): `___ are my pens here.` ← `["these"]` (با `itemErrorRules` صریح برای اولویت خطای دستوری بر املایی: `this` ← `g7-2-1-this-these-spelling`، `those` ← `g7-2-1-distance-mismatch`، `that` ← `g7-2-1-number-mismatch`).
    6. `g7-2-1-q6` (`medium` · `fill-blank` · `supplementary` — تمرین متوسط دقیق سند بالادستی): `___ is my father over there.` ← `["that"]` (`this` ← `g7-2-1-distance-mismatch`، `those` ← `g7-2-1-this-these-spelling`، `these` ← `g7-2-1-number-mismatch`).
    7. `g7-2-1-q7` (`hard` · `mcq` · `textbook` — خط ۲۷ منبع + **پرسش استدلال و اطمینان**): `___ are my friends in that yard. (دور، جمع)` ← `Those` (`These` ← `distance-mismatch`، `That` ← `this-these-spelling`، `This` ← `number-mismatch`).
    8. `g7-2-1-q8` (`hard` · `word-order` · `supplementary` — تمرین دشوار دقیق سند بالادستی: تبدیل `This is my bag.` به جمع): `wordBank: ["bags", "are", "my", "These", "."]` ← `["These are my bags.", "These are my bags"]` (گارد `This are my bags.` / `These is my bags.` ← `g7-2-1-number-mismatch`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-2-1-extra-items.ts` *(۸۸ خط خام؛ سقف ≤ ۱۰۵)*
  - **۲ تمرین تقویتی کوتاه (Reinforcement) پس از بازآموزی جدول ۲×۲:**
    - `g7-2-1-ref-1` (`mcq` · `supplementary`): انتخاب تقابلی مفرد/جمع نزدیک (`This is a book here. / ___ are books here.` ← `These`).
    - `g7-2-1-ref-2` (`fill-blank` · `supplementary`): `___ boys over there are my classmates.` ← `["those"]` (`these` ← `distance-mismatch`، `that` ← `this-these-spelling`، `this` ← `number-mismatch`).
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳:**
    - `g7-2-1-tr-1` (`mcq` · `textbook`): جملهٔ هم‌کتاب `g7-4-2` (`___ is your father over there.` ← `That`).
    - `g7-2-1-tr-2` (`mcq` · `supplementary`): تشخیص تنها جملهٔ کاملاً سالم از نظر تعداد و فاصله (`These are my pens here and that is a tree over there.`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-2-1.ts` *(۱۱۲ خط خام؛ سقف ≤ ۱۲۵)*
  - متادیتا (`bookId: "grade-7"`, `lessonId: "g7-2-1"`, `lessonNumber: 2`)، پیش‌نیاز `g7-1-2` (`is` برای مفرد و `are` برای جمع).
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق سند بالادستی):
    1. «اسم books مفرد است یا جمع؟» ← `جمع (بیش از یک کتاب — با are می‌آید)`.
    2. «برای اشاره به یک خودکار که در دست ماست (نزدیک)، «این» می‌گوییم یا «آن»؟» ← `این (This — مفرد نزدیک)`.
  - **۲ مثال هم‌کتاب (`origin: "textbook"`) + ۴ مثال تکمیلی (`origin: "supplementary"`):**
    - `This is my sister.` (تست خط ۱۵ درس ۲) / `That is your father.` (مثال خط ۵۲۹ در `g7-4-2`) — `textbook`
    - `This is my friend Ali.` / `That is a tree over there.` / `These are my books here.` / `Those boys are my classmates.` — `supplementary`
  - **مسیر ابهام (`ambiguousFallbackFa`):** درخواست بررسی دو ویژگی به ترتیب (۱. مفرد یا جمع؟ ۲. نزدیک یا دور؟) و انتخاب یکی از چهار کلمهٔ `This / That / These / Those` بدون برچسب‌گذاری غلط.
  - **پیکربندی تمرین بازیابی ۲بخشی (`retrievalPrompt`):**
    1. `g7-2-1-ret-class` (`g7-2-1-classroom-four-objects`): توصیف ۴ شیء کلاسی تازه با هر ۴ صفت اشاره (`This is...`, `That is...`, `These are...`, `Those are...`).
    2. `g7-2-1-ret-plural` (`g7-2-1-plural-transform-sentence`): نوشتن یک جملهٔ معرفی فرد یا جملهٔ جمع/مفرد با قید فاصله (`here` یا `over there`) و تطابق دقیق فعل و اسم.
  - **معیار پایان (`completionRule`):** `{ minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true }` (دقیقاً مطابق سند بالادستی؛ در عین حال صف تمرین‌ها هر ۳ قالب `mcq`، `fill-blank` و `word-order` را پوشش می‌دهد).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/grade-7-topics-part2.ts` *(۹ خط خام؛ سقف ≤ ۳۰)*
  - صادرات `GRADE_7_PART2_TOPICS = [G7_2_1_TOPIC]`.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-7-topics.ts` *(۱۶ خط خام؛ حفظ سقف قفل‌شده ≤ ۲۰)*
  - افزودن ایمپورت `GRADE_7_PART2_TOPICS` و `...GRADE_7_PART2_TOPICS` با حفظ تعداد خطوط `≤ ۲۰`.
- [x] **ویرایش ۱خطی:** `src/lib/grammar-practice/__tests__/g7-0-1.test.ts` تا `g7-1-3.test.ts` *(و خط ۱۸ `grade-7-studio-guard.test.ts` برای انتقال کلید ایزولاسیون مبحث ثبت‌نشده از `g7-2-1` به `g7-2-2`)*.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g7-2-1.test.ts` *(۱۸۲ خط خام؛ سقف ≤ ۱۸۵)*
  - آزمون رجیستری `۳۶` مبحث و ایزولاسیون `g7-2-2` / `grade-8` / `collocations`، انطباق جدول ۴ردیفهٔ ص ۵۵ و هر ۵ تست منبع L2، **اولویت خطای دستوری بر خطای املایی** (`this` به‌جای `these` → `grammar-error` با کد `g7-2-1-this-these-spelling` نه `spelling-mistake`!)، هر ۳ کد خطا + مسیر ابهام امن (`"banana"` → `ambiguous`)، خلوص LTR و ۰ بک‌تیک خام، نشست کامل شامل بازآموزی جدول ۲×۲، چرخهٔ ۶مرحله‌ای معرفی انسان (شامل گام ۵)، بازیابی ۲بخشی و سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] تمام تست‌های واحد پیشین (`۳۵۸` تست) + تست جامع `g7-2-1.test.ts` (`۴` تست — جمع `۳۶۲ / ۳۶۲`) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام نداشته باشد، `topics/grade-7-topics.ts ≤ ۲۰` بماند (`۱۶` خط) و `src/data/grade-7/*`، `src/components/book/grammar/*` و فایل‌های هستهٔ موتور کاملاً دست‌نخورده بمانند.

> **نتیجهٔ ممیزی قدم ۲ (`2026-12-13`):** ✅ **تأیید کامل**
> - **تست‌های جامع واحد و تحلیل ایستا:** تمام **`362 / 362` تست واحد** (`358` تست پیشین + `4` تست جامع جدید `g7-2-1.test.ts`) با `۰` شکست و `eslint` روی تمام ۱۵ فایل ایجاد/ویرایش‌شده با `۰` خطا و `۰` هشدار سبز شدند.
> - **تطابق منبع، اولویت خطای دستوری بر املایی و خلوص LTR/RTL:** رجیستری سراسری با `36` مبحث (`7 / 21` پایه هفتم) ثبت و ایزولاسیون به `g7-2-2` منتقل شد؛ جدول ۴ردیفهٔ صفحه ۵۵، ۲ مثال هم‌کتاب + ۴ مثال تکمیلی، هر ۵ تست درس ۲ (`questions-lesson-2.ts` خطوط ۱۵ و ۲۴–۲۷)، تشخیص دستوری `this` به‌جای `these` و `that` به‌جای `those` (به‌عنوان `grammar-error` و نه `spelling-mistake`)، مسیر ابهام امن (`"banana"` → `ambiguous`)، کارت بازآموزی جدول ۲×۲، چرخهٔ ۶مرحله‌ای معرفی انسان (شامل گام ۵) و بازیابی ۲بخشی بدون بک‌تیک خام و با خلوص کامل LTR تأیید شدند.
> - **سقف خطوط و تفکیک لایه‌ها:** `g7-2-1-special-case.ts` (`89/125`)، `g7-2-1-rules.ts` (`122/145`)، `g7-2-1-items.ts` (`142/175`)، `g7-2-1-extra-items.ts` (`88/105`)، `g7-2-1.ts` (`112/125`)، `grade-7-topics-part2.ts` (`9/30`)، `grade-7-topics.ts` (`16/20`)، `g7-2-1.test.ts` (`182/185`) و فایل‌های تست قبلی (`127–180 ≤ 185`)؛ `src/data/grade-7/*`، `src/components/book/grammar/*`، `grammar-studio-upgrade.test.ts` و هستهٔ موتور ۱۰۰٪ دست‌نخورده ماندند.

---

### قدم ۳: به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`Integration Guard`)

**هدف:** بدون هیچ تغییری در کامپوننت‌های UI و بدون دست‌کاری `grammar-studio-upgrade.test.ts`، به‌روزرسانی `grade-7-studio-guard.test.ts` برای قفل‌کردن ثبت `g7-0-1..g7-2-1` (ورود رسمی به درس ۲ پایه هفتم)، استقلال ذخیره‌سازی `practiceProgressByBook["grade-7"]["g7-2-1"]` از مباحث پیشین و سایر پایه‌ها و `completedByBook`، ایزولاسیون `grade-7:g7-2-2` و `grade-8:g8-0-1`، و کنترل خودکار سقف خطوط و خلوص TypeScript برای تمام فایل‌های `g7-2-1` و زیربرل‌های `part2`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/__tests__/grade-7-studio-guard.test.ts` *(۱۳۵ خط خام؛ سقف ≤ ۱۷۰)*
  - تأیید ثبت `g7-0-1..g7-2-1` و انتقال ایزولاسیون به `grade-7:g7-2-2`، `grade-8:g8-0-1` و `collocations:colloc-g-1`.
  - آزمون استقلال رکورد `practiceProgressByBook["grade-7"]["g7-2-1"]` از `g7-0-1..g7-1-3`، پایه‌های دهم تا دوازدهم و `completedByBook["grade-7"]`.
  - افزودن تمام فایل‌های جدید `g7-2-1` و سه زیربرل `part2` به گارد خودکار سقف خطوط خام (`≤ cap && ≤ ۱۹۰`) و نبود ایمپورت `react` / `document` / `window`.

**معیار پذیرش قدم ۳:**
- [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`۳۶۲ / ۳۶۲`) با `۰` شکست.
- [x] اجرای `eslint` روی تمام فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار، بدون تغییر در UI و منابع کتاب.

> **نتیجهٔ ممیزی قدم ۳ (`2026-12-13`):** ✅ **تأیید کامل**
> - **گارد یکپارچه‌سازی و استقلال استور:** `src/lib/grammar-practice/__tests__/grade-7-studio-guard.test.ts` (`135 / 170` خط) ثبت `g7-0-1..g7-2-1`، ایزولاسیون کامل `grade-7:g7-2-2` / `grade-8:g8-0-1` / `collocations:colloc-g-1`، استقلال کامل `practiceProgressByBook["grade-7"]["g7-2-1"]` از مباحث پیشین پایه هفتم، پایه‌های دهم تا دوازدهم و `completedByBook["grade-7"]`، و قفل `grammar-studio-upgrade.test.ts === 185` خط را تأیید کرد.
> - **کنترل خودکار سقف خطوط و خلوص TypeScript:** تمام فایل‌های جدید `g7-2-1` و سه زیربرل `part2` (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts`، `topics/grade-7-topics-part2.ts`) تحت کنترل خودکار `≤ cap && ≤ 190` و نبود `react` / `document.` / `window.` قرار گرفتند.
> - **تست‌های جامع و تحلیل ایستا:** تمام **`362 / 362` تست واحد** با `۰` شکست و `eslint` روی تمام ۱۶ فایل جدید/ویرایش‌شده با `۰` خطا و `۰` هشدار سبز شدند.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری اولین مبحث درس ۲ پایه هفتم (`grade-7:g7-2-1`) در مرورگر واقعی کرومیوم (دسکتاپ تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق بازآموزی جدول ۲×۲ («نزدیک/دور × مفرد/جمع»)، اولویت خطای دستوری بر املایی در جای‌خالی (`this` به‌جای `these`)، چیدمان تبدیل مفرد به جمع `These are my bags.`، چرخهٔ ۶مرحله‌ای معرفی حضوری انسان (شامل گام ۵)، بازیابی ۲بخشی (۴ شیء کلاسی + جملهٔ فاصله‌دار)، ماندگاری پیشرفت پس از بارگذاری مجدد (`تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-2-2`، سپس تیک‌زدن سند جامع و ثبت گزارش‌های ممیزی.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام تست‌های واحد در `src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts` (`۳۶۲ / ۳۶۲` سبز).
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های جدید و دست‌نخوردگی کامل `src/data/grade-7/*` و `src/components/book/grammar/*`.
  - [x] اجرای `eslint` و بررسی تایپ با `۰` خطا و `۰` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (دسکتاپ `1440×900` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-7&view=grammar` ← تأیید نمایش شمارندهٔ `تمرین: ۰/۲۱` و ایزوله‌بودن کامل مبحث ثبت‌نشدهٔ `g7-2-2` (`0` پنل تمرین ساختاریافته روی `g7-2-2`).
  - [x] انتخاب `g7-2-1` (`صفات اشاره`) و عبور کامل از جریان `[data-grammar-practice-panel="g7-2-1"]`:
    - بررسی تشخیصی ۲سؤالی آغازین (`books` جمع و خودکار نزدیک `This`) ← ورود به تمرین‌ها.
    - حل `q1..q3` و ایجاد ۲ خطای پیاپی `g7-2-1-number-mismatch` روی `q4` برای فعال‌سازی **کارت بازآموزی جدول ۲×۲ (`This / That / These / Those`)** ← تکمیل ۲ تمرین تقویتی (`ref-1` و `ref-2`) ← حل `q5` (با آزمون خطای عمدی `this` برای تأیید تشخیص دستوری و سپس `These`)، `q6` (`That`)، `q7` (+ کادر استدلال/اطمینان) و `q8` (چیدمان `These are my bags.`).
    - عبور از چرخهٔ ۶مرحله‌ای مورد ویژهٔ معرفی حضوری انسان (شامل خطای عمدی در گام ۴ ← گام ۵ راهنمای متمرکز ← اصلاح به `These` ← تکمیل `sc1-c1` با `That` و `sc1-c2` با `This`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` و بررسی آفلاین بازیابی ۲بخشی (`6 / 6` چک سبز برای ۴ شیء کلاسی + جملهٔ معرفی/تبدیل جمع با قید فاصله).
    - بارگذاری مجدد صفحه و تأیید ماندگاری `تمرین: ۱/۲۱` و برچسب `تسلط در تمرین` روی `g7-2-1` (مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-2-2`.
  - [x] بازبینی بصری اسکرین‌شات‌های دسکتاپ روشن/تیره و موبایل `390×844`: خوانایی کامل فارسی RTL و انگلیسی خالص LTR (بدون بک‌تیک خام)، `0px` سرریز افقی و `0` خطای کنسول/صفحه (و پاک‌سازی کامل اسکرین‌شات‌های موقت).
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `g7-2-1` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) (خط ۷۵) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی نهایی قدم ۴ (`2026-12-13`):** ✅ **تأیید نهایی (بستن کامل مبحث `grade-7:g7-2-1`)**
> - **آزمون‌های خودکار و ایستا:** تمام **`362 / 362` تست واحد** بدون شکست، `eslint` با `۰` خطا و `۰` هشدار، تمام فایل‌ها زیر سقف `≤ ۱۹۰` خط خام، و `src/data/grade-7/*`، `src/components/book/grammar/*`، `grammar-studio-upgrade.test.ts` و هستهٔ موتور ۱۰۰٪ دست‌نخورده.
> - **ممیزی زندهٔ Chromium (`http://127.0.0.1:3000/?book=grade-7&view=grammar`):**
>   - شروع با `تمرین: ۰/۲۱` و `مطالعه: ۰/۲۱` و تأیید ایزولاسیون کامل `g7-2-2` (`0` پنل تمرین قبل و بعد از بارگذاری مجدد).
>   - عبور کامل از جریان `[data-grammar-practice-panel="g7-2-1"]`: تشخیصی ۲سؤالی، `q1..q3`، فعال‌سازی **کارت بازآموزی جدول ۲×۲** (`This + is` / `That + is` / `These + are` / `Those + are`) با ۲ خطای پیاپی `g7-2-1-number-mismatch` روی `q4` + تکمیل `ref-1` و `ref-2`، تأیید **اولویت خطای دستوری بر املایی** روی `q5` (`this` ← خطای دستوری، نه املایی) و حل با `These`، حل `q6` (`That`)، `q7` (`Those` + کادر اختیاری استدلال و اطمینان) و چیدمان `q8` (`These are my bags.`).
>   - تکمیل چرخهٔ ۶مرحله‌ای مورد ویژهٔ معرفی حضوری انسان (شامل خطای عمدی در گام ۴ ← نمایش گام ۵ راهنمای متمرکز ← اصلاح به `These` ← تثبیت `sc1-c1` و `sc1-c2`) ← نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` و تأیید **`6 / 6` چک سبز** در بررسی ساختاری بازیابی ۲بخشی.
>   - تأیید ماندگاری پس از بارگذاری مجدد (`تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱` و نشان `تسلط در تمرین` روی `g7-2-1`).
> - **ممیزی بصری و پاک‌سازی:** بازبینی ۴ اسکرین‌شات (دسکتاپ `1440×900` تم روشن بازآموزی و پایان، دسکتاپ تم تیره، و موبایل `390×844`) با **`0px` سرریز افقی**، **`0` بک‌تیک خام**، **`0` خطای کنسول/صفحه** و پاک‌سازی کامل پوشهٔ موقت `.qa-tmp`؛ ردیف `g7-2-1` در `grammar-teaching-system-master-plan.md` (خط ۷۵) تیک خورد و وضعیت آن به `تمرین و بازخورد اضافه شد` به‌روزرسانی شد.
