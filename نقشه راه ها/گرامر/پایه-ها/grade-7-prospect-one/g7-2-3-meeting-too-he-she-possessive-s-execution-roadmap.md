# نقشهٔ راه اجرایی مبحث `[g7-2-3]` — عبارت آشنایی، `Too`، `He/She` و مالکیت `'s` (`Nice to Meet You, Too & He/She & 's`)

> **پایه / کتاب / درس:** پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۲ (صفحه ۵۵ جزوه — **نهمین مبحث پایه هفتم `۹ / ۲۱`** و **سومین و آخرین مبحث درس ۲**)  
> **شناسهٔ مبحث:** `g7-2-3` (کلید سراسری رجیستری: `grade-7:g7-2-3` — **سی‌وهشتمین مبحث ثبت‌شده در کل سیستم**)  
> **تاریخ تدوین:** ۱۴۰۵/۰۹/۲۳ (`2026-12-13`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۱، ردیف `g7-2-3`، خط ۷۷)*  
> - [`../grade-7__g7-0-1_to_g7-8-1.md`](../grade-7__g7-0-1_to_g7-8-1.md) *(خطوط ۵۱۶ تا ۵۸۲)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** زیرساخت کامل پایه هفتم و زیربرل‌های پایدار بخش دوم (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts`، `topics/grade-7-topics-part2.ts`، `grade-7-studio-guard.test.ts`) + تکمیل کامل ۸ مبحث پیشین پایه هفتم (`g7-0-1..g7-2-2`) و موتور تمرین و UI یکپارچهٔ ۳۷ مبحث پیشین  
> **وضعیت اجرا:** تکمیل‌شده و تأییدشده (`۴ / ۴` قدم تکمیل‌شده — `۳۸۶ / ۳۸۶` تست واحد سبز، `0` خطای ESLint و ممیزی زندهٔ کرومیوم پاس شد)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی یا بک‌اند اضافه نمی‌شود؛ ارزیابی چندگزینه‌ای، جای‌خالی حساس به جایگاه آپاستروف (`'s` در برابر `s'` با یکسان‌سازی خودکار آپاستروف تایپوگرافی `’` ← `'` در `normalizer.ts` و **اولویت خطای دستوری بر خطای املایی**)، مرتب‌سازی عبارت آشنایی با `too`، تشخیص ۴ کد خطا و بررسی ساختاری بازیابی ۲بخشی مالکیت مفرد/جمع به‌صورت خالص در TypeScript انجام می‌شوند.
2. **دست‌نخوردگی کامل منابع کتاب، تفکیک شفاف ۴ ریزمهارت و پوشش هر ۶ تست منبع درس ۲:**
   - فایل‌های `src/data/grade-7/grammar.ts` (خطوط ۳۰۶ تا ۳۳۸)، `src/data/grade-7/questions-lesson-2.ts`، `src/data/grade-7/book-meta.ts` و `src/data/grade-7/quiz-seed.ts` به هیچ وجه تغییر داده نمی‌شوند.
   - **وضعیت کفایت منبع و برچسب‌گذاری صادقانه:** مبحث `g7-2-3` در صفحه ۵۵ جزوه دارای ۱ متن توضیحی (`Nice/Glad/Pleased to meet you` و `too`)، ۲ مثال عینی (`He is my teacher Mr. Kamali.` و `She is my teacher Mrs. / Ms Kamali.`) و ۱ نکتهٔ مالکیت (`Student's name` / `Students' names`) با `origin: "textbook"` است. ۳ مثال تکمیلی سند بالادستی (`Glad to meet you, too.`، `Reza's pen` و `Teachers' room`) با `origin: "supplementary"` برچسب‌گذاری می‌شوند.
   - **وفاداری به محدودهٔ آموزشی و تفکیک ۴ ریزمهارت:** از آنجا که درسنامه ۴ ریزمهارت مختلف (عبارت آشنایی، `too` در انتهای پاسخ، هم‌جنسی `He/She` با القاب، و مالکیت جانداران `'s / s'`) را یکجا آورده است، تمرین‌ها به‌صورت مرحله‌بندی‌شده و تفکیک‌شده چیده می‌شوند و مالکیت اشیاء (`of`) مطابق سند بالادستی به پایه نهم (`g9-2-2`) موکول می‌شود.
   - **پوشش کامل هر ۶ تست مرتبط با `g7-2-3` در درس ۲ (`src/data/grade-7/questions-lesson-2.ts`):**
     - خط ۱۷: `Ali is my brother. ________ is ten years old.` (`He`)
     - خط ۱۸: `Sara is my sister. ________ is a student.` (`She`)
     - خط ۲۲: `کدام پاسخ به جملهٔ «Nice to meet you.» درست است؟` (`Nice to meet you, too.`)
     - خط ۳۳: `«اسم دانش‌آموز» (مالکیت یک نفر) به انگلیسی کدام است؟` (`student's name`)
     - خط ۳۴: `«اسامی دانش‌آموزان» به انگلیسی کدام است؟` (`students' names`)
     - خط ۳۷: `I am a student, and my sister is a student, ________.` (`too`)
3. **بهره‌برداری صفر‌تغییر از UI، فایل‌های هسته و حتی سه فایل اصلی قفل‌شدهٔ پایه هفتم:**
   - هیچ تغییری در `src/components/book/grammar/*`، `types.ts`، `normalizer.ts`، `evaluator.ts`، `retrieval-target-types.ts`، `retrieval-dispatch.ts`، `registry.ts` و سه فایل اصلی قفل‌شدهٔ پایه هفتم (`retrieval-target-types-grade-7.ts`، `retrieval-grade-7.ts`، `topics/grade-7-topics.ts`) اعمال نمی‌شود.
   - تمام ثبت‌های `g7-2-3` صرفاً در سه زیربرل `part2` (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts` و `topics/grade-7-topics-part2.ts`) انجام می‌شوند.
   - **قانون خلوص LTR، کادر استدلال/اطمینان و پاکیزگی RTL:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn`، `rightFormulaEn`، `generalEn` و `specialEn` صرفاً شامل عبارت‌های خالص انگلیسی/ASCII خواهند بود؛ برای نمایش کادر «بررسی اختیاری استدلال و اطمینان» دقیقاً از `reasoningQuestionFa` و `reasoningChoicesFa` (مطابق قرارداد `feedback-and-reasoning.tsx`) استفاده می‌شود؛ هیچ بک‌تیک خام `` ` `` در متن‌های فارسی قرار نمی‌گیرد و هیچ جای‌خالی پیشرو (`___`) درون گیومهٔ فارسیِ RTL قرار داده نمی‌شود.
4. **پوشش کامل ۴ کد خطای اختصاصی سند بالادستی (با اولویت خطای دستوری بر خطای املایی روی جایگاه آپاستروف) + مسیر پاسخ مبهم ایمن:**
   - `g7-2-3-possessive-order-persian`: پیروی از ترتیب فارسی در مالکیت (`name's Ali`، `book's Ali`، `name's teacher`، `class's teachers`).
   - `g7-2-3-plural-apostrophe-position`: جایگاه نادرست آپاستروف یا `s` تکراری در مالکیت جمع (`students's`، `student's` به‌جای `students'`، `teachers's`، `boys's`، `students` بدون آپاستروف). با ثبت صریح این شکل‌ها در `itemErrorRules` تمرین‌های `fill-blank` (مانند `q5`، `q6`، `q8`، `sc1-c2` و `ref-2`)، موتور `evaluator.ts` پیش از بررسی فاصلهٔ املایی Levenshtein آن را به‌عنوان `grammar-error` تشخیص می‌دهد نه `spelling-mistake`.
   - `g7-2-3-too-misplaced`: قرار دادن `too` در ابتدای یا میانهٔ جمله (`Too nice to meet you.`، `Nice too meet you.`) یا به‌کار بردن `two / to` به‌جای `too`.
   - `g7-2-3-he-she-title-clash`: ناهماهنگی جنسیت ضمیر `He/She` با لقب یا نام شخص (`He is Mrs. Kamali`، `She is Mr. Kamali`).
   - هر ورودی متنی غیرقابل‌تطبیق، بدون برچسب‌گذاری غلط به مسیر امن `ambiguousFallbackFa` (درخواست تشخیص مالک و بررسی مفرد یا جمع بودن آن) هدایت می‌شود.
5. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام) و انتقال گارد ایزولاسیون به درس ۳ (`g7-3-1`):**
   - هیچ فایل جدید یا ویرایش‌شده‌ای نباید از `۱۹۰` خط خام عبور کند.
   - با ثبت رسمی `grade-7:g7-2-3` (پایان ۱۰۰٪ مباحث درس ۲ پایه هفتم)، کلید بررسی ایزولاسیون مبحث ثبت‌نشدهٔ بعدی در `g7-0-1.test.ts`..`g7-2-2.test.ts` و `grade-7-studio-guard.test.ts` از `g7-2-3` به **`g7-3-1`** (`اعداد اصلی و ترتیبی`) منتقل می‌شود.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types-grade-7-part2.ts          (قدم ۱ — ویرایش کمینه: افزودن ۲ حالت هدف بازیابی g7-2-3-*؛ ≤ 30 خط)
    ├── meeting-possessive-s.ts                          (قدم ۱ — ایجاد: ثابت‌های ص ۵۵، تشخیص ۴ کد خطای g7-2-3 و تحلیلگر بازیابی ۲بخشی مالکیت مفرد/جمع؛ ≤ 145 خط)
    ├── retrieval-meeting-possessive-s.ts                (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین تمرین بازیابی ۲بخشی g7-2-3 [ترکیب مفرد 's + ترکیب جمع s']؛ ≤ 155 خط)
    ├── retrieval-grade-7-part2.ts                       (قدم ۱ — ویرایش کمینه: ثبت ["g7-2-3-", checkMeetingPossessiveRetrievalSentence]؛ ≤ 35 خط)
    ├── topics/
    │   ├── grade-7-topics-part2.ts                      (قدم ۲ — ویرایش کمینه: ثبت G7_2_3_TOPIC [۹ / ۲۱]؛ ≤ 30 خط)
    │   ├── g7-2-3-special-case.ts                       (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای استثنای منبع خط ۳۳۵ — مالکیت اسم جمع s-دار [s'] در برابر مفرد ['s]؛ ≤ 125 خط)
    │   ├── g7-2-3-rules.ts                              (قدم ۲ — ایجاد: ۴ کد خطای g7-2-3 با نردبان ۳پله‌ای و بستهٔ بازآموزی Student's name ↔ Students' names با خلوص LTR؛ ≤ 155 خط)
    │   ├── g7-2-3-items.ts                              (قدم ۲ — ایجاد: ۸ تمرین اصلی تفکیک‌شده در ۳ قالب [mcq, fill-blank, word-order] با پوشش تست‌های منبع L2 و استدلال/اطمینان؛ ≤ 175 خط)
    │   ├── g7-2-3-extra-items.ts                        (قدم ۲ — ایجاد: ۲ تمرین تقویتی کوتاه پس از بازآموزی 's/s' + ۲ تمرین انتقالی [پوشش تست‌های خط ۱۷، ۱۸ و ۳۷ L2]؛ ≤ 105 خط)
    │   └── g7-2-3.ts                                    (قدم ۲ — ایجاد: متادیتا، پیش‌نیازهای g7-0-3/g7-1-2/g7-1-3، تشخیصی ۲سؤالی، ۴ مثال منبع + ۳ تکمیلی، مسیر ابهام و بازیابی ۲بخشی؛ ≤ 125 خط)
    └── __tests__/
        ├── meeting-possessive-s-retrieval.test.ts       (قدم ۱ — ایجاد: تست مثال‌های ص ۵۵، هر ۴ تشخیص‌گر خطا، تفکیک 's مالکیت از مخفف is، بازیابی ۲بخشی از طریق دیسپچر grade-7 و سقف خطوط؛ ≤ 165 خط)
        ├── g7-0-1.test.ts .. g7-2-2.test.ts             (قدم ۲ — ویرایش ۱خطی: انتقال کلید ایزولاسیون از g7-2-3 به g7-3-1؛ هرکدام ≤ 185 خط)
        ├── g7-2-3.test.ts                               (قدم ۲ — ایجاد: تست رجیستری ۳۸ مبحث، انطباق ص ۵۵ و تست‌های L2، اولویت دستوری بر املایی روی students'/student's/students's و یکسان‌سازی ’→'، بازآموزی، چرخهٔ ۶مرحله‌ای، نشست کامل و سقف خطوط؛ ≤ 185 خط)
        └── grade-7-studio-guard.test.ts                 (قدم ۳ — ویرایش کمینه: ثبت g7-0-1..g7-2-3، انتقال ایزولاسیون به g7-3-1 و افزودن سقف خطوط کل فایل‌های g7-2-3؛ ≤ 175 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | تحلیلگر خالص آشنایی، `Too`، `He/She` و مالکیت `'s / s'` (`meeting-possessive-s.ts`)، بررسی‌کنندهٔ بازیابی ۲بخشی `g7-2-3` و ثبت در زیربرل‌های `part2` | Domain / Pure Logic | `meeting-possessive-s.ts`, `retrieval-meeting-possessive-s.ts`, ویرایش کمینهٔ `*-part2.ts` + تست واحد | تکمیل `g7-2-2` و زیربرل‌های `part2` | تکمیل شد ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `grade-7:g7-2-3` (تفکیک ۴ ریزمهارت + پوشش ۶ تست L2 + اولویت دستوری بر املایی روی `'s / s'`) و ثبت در `grade-7-topics-part2.ts` | Content / Data | `g7-2-3-special-case.ts`, `rules`, `items`, `extra-items`, `g7-2-3.ts`, ویرایش `grade-7-topics-part2.ts` + تست واحد | قدم ۱ | تکمیل شد ✅ |
| **قدم ۳** | به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`grade-7-studio-guard.test.ts`) بدون تغییر UI | Integration / Guard | `grade-7-studio-guard.test.ts` (استقلال `g7-0-1..g7-2-3`, `g7-4-2`، ایزولاسیون `g7-3-1` و کنترل خطوط فایل‌های `g7-2-3`) + راستی‌آزمایی تمام تست‌ها | قدم ۱ و ۲ | تکمیل شد ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره، موبایل و ایزولاسیون `g7-3-1`) و تیک سند جامع | QA / Verification | ممیزی زندهٔ کرومیوم روی `/?book=grade-7&view=grammar` (`g7-2-3` و `g7-3-1`)، `0px` سرریز، `eslint`، و تیک ردیف `g7-2-3` در سند جامع | قدم ۳ | تکمیل شد ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** تحلیلگر `Nice to Meet You / Too / He-She / 's`، بازیابی ۲بخشی `g7-2-3` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `grade-7:g7-2-3` و ثبت در `grade-7-topics-part2` (`Content & Registry`)
- [x] **قدم ۳:** به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: تحلیلگر `Nice to Meet You / Too / He-She / 's`، بازیابی ۲بخشی `g7-2-3` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)

**هدف:** ساخت ماژول تحلیلگر خالص صفحه ۵۵ جزوه (`meeting-possessive-s.ts`) با تشخیص دقیق هر ۴ کد خطای اختصاصی (`possessive-order-persian`، `plural-apostrophe-position`، `too-misplaced` و `he-she-title-clash`) و تمایز `'s` مالکیت از `'s` مخفف `is`، پیاده‌سازی بررسی‌کنندهٔ آفلاین تمرین بازیابی ۲بخشی مالکیت مفرد و جمع (`retrieval-meeting-possessive-s.ts`) و اتصال کمینه در زیربرل‌های `part2` بدون هیچ دست‌کاری در سه فایل قفل‌شدهٔ پایه هفتم و بدون وابستگی به React/DOM.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [ ] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts` *(سقف ≤ ۳۰ خط)*
  - افزودن ۲ حالت هدف بازیابی `g7-2-3` به `Grade7Part2RetrievalTargetTense`:
    `"g7-2-3-singular-possessive-phrase" | "g7-2-3-plural-possessive-phrase"`.
- [ ] **ایجاد:** `src/lib/grammar-practice/meeting-possessive-s.ts` *(سقف ≤ ۱۴۵ خط)*
  - ثابت‌های خالص منبع (منطبق با `src/data/grade-7/grammar.ts` خطوط ۳۱۶، ۳۲۳–۳۲۹، ۳۳۵):
    - `TEXTBOOK_HE_SHE_EXAMPLES`:
      1. `{ en: "He is my teacher Mr. Kamali.", fa: "او (مذکر) معلم من آقای کمالی است. (چون مرد است از ضمیر مذکر استفاده می‌کنیم)" }`
      2. `{ en: "She is my teacher Mrs. / Ms Kamali.", fa: "او (مؤنث) معلم من خانم کمالی است. (چون زن است از ضمیر مؤنث استفاده می‌کنیم)" }`
    - `TEXTBOOK_POSSESSIVE_PAIR`: `{ singular: "Student's name", plural: "Students' names" }`.
    - `TEXTBOOK_MEETING_EXPRESSIONS`: `["Nice to meet you.", "Glad to meet you.", "Pleased to meet you.", "Nice to meet you, too."]`.
  - توابع تشخیص خالص برای هر ۴ کد خطا (با یکسان‌سازی خودکار آپاستروف تایپوگرافی `’` ← `'`):
    - `detectPossessivePersianOrderError(text)` (`g7-2-3-possessive-order-persian`: تشخیص قرار گرفتن اسم مملوک پیش از مالک مانند `name's Ali`، `book's Ali`، `bag's Sara`، `name's teacher`، `name's student`، `pen's Reza`، `class's teachers`، `bags' boys`).
    - `detectPluralApostrophePositionError(text)` (`g7-2-3-plural-apostrophe-position`: تشخیص `s's` در مالک جمع مانند `students's`، `teachers's`، `boys's`، `girls's`، `friends's`، یا قرار دادن آپاستروف روی مملوک مانند `student names'` / `students name's`).
    - `detectTooMisplacedError(text)` (`g7-2-3-too-misplaced`: تشخیص `too` در ابتدای یا میانهٔ عبارت آشنایی مانند `Too nice to meet you`، `Nice too meet you`، `Glad too meet you` یا جایگزینی `two/to` در انتهای عبارت آشنایی مانند `Nice to meet you, two`).
    - `detectHeSheTitleClashError(text)` (`g7-2-3-he-she-title-clash`: تشخیص تقابل `He` با `Mrs./Ms./Miss/sister/mother/girl/Sara/Mina` یا `She` با `Mr./brother/father/boy/Ali/Reza/Erfan/Hani` پس از نرمال‌سازی نقطهٔ القاب `Mr./Mrs./Ms.`).
  - تحلیلگرهای بازیابی ۲بخشی (دقیقاً مطابق سند بالادستی خط ۵۷۹: یک ترکیب مفرد مانند `Sara's bag` و یک ترکیب جمع مانند `girls' school`):
    - `analyzeSingularPossessivePhrase(text)`: پذیرش مالک مفرد جاندار + `'s` + اسم مملوک (به‌تنهایی مانند `Sara's bag` / `Ali's book` / `teacher's name` یا در قالب جمله مانند `This is Sara's bag.`)؛ رد مخفف فعل `to be` (`He's a teacher`، `She's a doctor`، `It's a book`، `That's Erfan`)، رد ترتیب فارسی (`bag's Sara`) و رد الگوی جمع (`girls' school` / `students's`).
    - `analyzePluralPossessivePhrase(text)`: پذیرش مالک جمعِ `s`-دار + آپاستروف بعد از `s` + اسم مملوک (مانند `girls' school`، `boys' bags`، `teachers' room`، `students' names` یا در قالب جمله مانند `This is a girls' school.`)؛ رد `s's` (`girls's school`)، رد مفرد (`girl's school` / `Sara's bag`) و رد ترتیب فارسی (`school's girls`).
- [ ] **ایجاد:** `src/lib/grammar-practice/retrieval-meeting-possessive-s.ts` *(سقف ≤ ۱۵۵ خط)*
  - تابع خالص `checkMeetingPossessiveRetrievalSentence(sentence, lower, field, disclaimerFa)`:
    1. **`g7-2-3-singular-possessive-phrase` (ساخت ترکیب مالکیت مفرد جاندار مانند `Sara's bag`):**
       - چک ۱: حضور مالک جاندار مفرد همراه با `'s` (تمایز از مخفف `He's / She's / It's` و پرهیز از ترتیب فارسی `bag's Sara`).
       - چک ۲: آمدن اسم مملوک (شیء/اسم متعلق به مالک) بلافاصله پس از `'s` (`مالک + 's + مملوک`).
       - چک ۳: سلامت جایگاه آپاستروف برای مفرد (نبود `s'` جمع یا `s's` نادرست).
    2. **`g7-2-3-plural-possessive-phrase` (ساخت ترکیب مالکیت جمعِ `s`-دار مانند `girls' school`):**
       - چک ۱: حضور اسم جمعِ مختوم به `s` با آپاستروف **پس از `s`** (`girls'`، `boys'`، `teachers'`، `students'` — نه شکل مفرد `'s`).
       - چک ۲: نبود `s` اضافه پس از آپاستروف (منع کامل `girls's`، `students's`، `teachers's`).
       - چک ۳: حضور اسم مملوک پس از مالک جمع (`مالک جمع + s' + مملوک`) بدون ترتیب معکوس فارسی.
- [ ] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-7-part2.ts` *(سقف ≤ ۳۵ خط)*
  - ایمپورت `checkMeetingPossessiveRetrievalSentence` و افزودن `["g7-2-3-", checkMeetingPossessiveRetrievalSentence]`.
- [ ] **ایجاد:** `src/lib/grammar-practice/__tests__/meeting-possessive-s-retrieval.test.ts` *(سقف ≤ ۱۶۵ خط)*
  - آزمون تطابق عینی `TEXTBOOK_HE_SHE_EXAMPLES` و `TEXTBOOK_POSSESSIVE_PAIR` با `src/data/grade-7/grammar.ts` (خطوط ۳۲۳–۳۳۵)، هر ۴ تشخیص‌گر خطا بدون مثبت کاذب (شامل یکسان‌سازی `’` ← `'`)، تمایز `'s` مالکیت (`Sara's bag`) از مخفف `is` (`He's a teacher` → رد در بازیابی مالکیت)، هر ۲ محور بازیابی از طریق دیسپچر `grade-7` (`Sara's bag`، `girls' school`، خطاهای `bag's Sara`، `girls's school`، `girl's school`، ورودی خالی)، نبود بک‌تیک خام و کنترل سقف خطوط و نبود React/DOM.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین + تست جدید `meeting-possessive-s-retrieval.test.ts` (`۴` تست) ۱۰۰٪ سبز شدند.
- [x] هیچ فایلی از سقف خود و `۱۹۰` خط عبور نکرد، سه فایل قفل‌شدهٔ پایه هفتم دست‌نخورده ماندند و `eslint` با `۰` خطا و `۰` هشدار عبور کرد.

> **نتیجهٔ ممیزی قدم ۱ (`2026-12-14`):**
> - فایل‌های ایجاد/ویرایش‌شده و شمارش خطوط خام: `retrieval-target-types-grade-7-part2.ts` (`14 ≤ 30`)، `meeting-possessive-s.ts` (`131 ≤ 145`)، `retrieval-meeting-possessive-s.ts` (`140 ≤ 155`)، `retrieval-grade-7-part2.ts` (`19 ≤ 35`)، `meeting-possessive-s-retrieval.test.ts` (`155 ≤ 165`).
> - نکتهٔ ممیزی و اصلاح فنی: مرز پایانی رِجِکس `APOSTROPHE_ON_POSSESSED_RE` برای پذیرش آپاستروف انتهایی (`student names'`) اصلاح شد؛ همچنین با توجه به دروازهٔ قفل‌شدهٔ `wordCount >= 3` در `retrieval-checker.ts`، تمرین بازیابی ۲بخشی روی جمله‌های کوتاه کامل (`This is Sara's bag.` و `This is a girls' school.`) تنظیم و تأیید شد (تفکیک کامل `'s` مالکیت از مخفف `He's`, بررسی ترتیب فارسی `bag's Sara` و خطای `girls's` با `۰` بک‌تیک خام).
> - خلوص TypeScript (`0` ایمپورت React/DOM)، `eslint` (`0 errors / 0 warnings`) و تست‌های واحد `meeting-possessive-s-retrieval.test.ts` (`4 / 4`) ۱۰۰٪ پاس شدند.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `grade-7:g7-2-3` و ثبت در `grade-7-topics-part2` (`Content & Registry`)

**هدف:** تدوین کامل بستهٔ تمرینی مبحث `grade-7:g7-2-3` مطابق تمام بندهای سند بالادستی، صفحه ۵۵ جزوه و هر ۶ تست مرتبط در درس ۲ (`questions-lesson-2.ts` خطوط ۱۷، ۱۸، ۲۲، ۳۳، ۳۴ و ۳۷) — شامل تشخیصی ۲سؤالی، ۴ مثال عینی منبع + ۳ مثال تکمیلی، هر ۴ کد خطای اختصاصی با نردبان ۳پله‌ای و اولویت خطای دستوری بر خطای املایی روی جایگاه آپاستروف (`'s / s'`), چرخهٔ ۶مرحله‌ای استثنای منبع خط ۳۳۵ (مالکیت اسم جمعِ `s`-دار `s'` در برابر مفرد `'s`)، کارت بازآموزی جفت منبع `Student's name` ↔ `Students' names` (با خلوص کامل LTR)، ۸ تمرین مرحله‌بندی‌شده و تفکیک‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با کادر استدلال/اطمینان (`reasoningQuestionFa` + `reasoningChoicesFa`)، تمرین‌های تقویتی/انتقالی و بازیابی ۲بخشی — و ثبت در `grade-7-topics-part2.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g7-2-3-special-case.ts` *(سقف ≤ ۱۲۵ خط)*
  - صادرات `G7_2_3_SPECIAL_CASE` — چرخهٔ ۶مرحله‌ای استثنای منبع خط ۳۳۵ دقیقاً مطابق سند بالادستی (**مالکیت اسم جمعِ `s`-دار (`s'`) در برابر مفرد (`'s`)**):
    - گام ۱ (قاعدهٔ عمومی): برای نشان دادن مالکیت جانداران مفرد، `'s` به آخر اسم مالک اضافه می‌کنیم (`Student's name`).
    - گام ۲ (شرط استثنا): اگر اسم مالک جمع باشد و خودش به `s` ختم شود، دیگر `s` دوم اضافه نمی‌کنیم و فقط آپاستروف را **بعد از `s`** می‌گذاریم (`Students' names`).
    - گام ۳ (مثال‌های مقایسه‌ای — خالص LTR):
      - `the student's name` ↔ `the students' names`
      - `teacher's book` ↔ `teachers' class (NOT teachers's class)`
    - گام ۴ (تشخیص — `mcq` دقیقاً مطابق خط ۵۶۸ سند بالادستی): انتخاب شکل درست برای «کلاسِ معلمان» (`teachers' class` / `teacher's class` / `teachers's class` / `class's teachers`) ← پاسخ درست `teachers' class` (`teacher's class` و `teachers's class` ← `g7-2-3-plural-apostrophe-position`؛ `class's teachers` ← `g7-2-3-possessive-order-persian`).
    - گام ۵ (راهنمای متمرکز): اشاره به جمع بودن «معلمان» (`teachers`) ← حذف `s` دوم و قرار دادن آپاستروف دقیقاً پس از `s` (`teachers' class`).
    - گام ۶ (۲ تمرین تثبیت در بافت تازه):
      - `g7-2-3-sc1-c1` (`mcq` — دقیقاً مطابق خط ۵۷۰ سند بالادستی): انتخاب شکل درست برای «کیفِ پسران» ← `the boys' bags` (`the boy's bags` و `the boys's bags` ← `g7-2-3-plural-apostrophe-position`؛ `the bags' boys` ← `g7-2-3-possessive-order-persian`).
      - `g7-2-3-sc1-c2` (`fill-blank` — بافت تازهٔ اتاق معلمان با اولویت خطای دستوری بر املایی): `This is the ___ room. (اتاقِ معلمان — teachers)` ← `["teachers'"]` (`teacher's` / `teachers's` / `teachers` / `teacher` ← `g7-2-3-plural-apostrophe-position`).
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g7-2-3-rules.ts` *(سقف ≤ ۱۵۵ خط)*
  - هر ۴ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای (بدون بک‌تیک خام در متن‌های فارسی):
    1. `g7-2-3-possessive-order-persian`
    2. `g7-2-3-plural-apostrophe-position`
    3. `g7-2-3-too-misplaced`
    4. `g7-2-3-he-she-title-clash`
  - تعریف `G7_2_3_REMEDIATION` (`triggerAfterConsecutive: 2` — دقیقاً مطابق خط ۵۷۸ سند بالادستی: مقایسهٔ جفت منبع `Student's name` ↔ `Students' names` به همراه یادآوری ترتیب مالکیت و مخفف `is`):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری با `choiceEn` و `exampleEn` خالص LTR):**
      1. `۱. مالک مفرد (یک شخص — اول مالک سپس مملوک)`: `Owner + 's + Noun` | `Student's name`
      2. `۲. مالک جمعِ s-دار (چند نفر — بدون s دوم)`: `Owners' + Noun` | `Students' names`
      3. `۳. پاسخ محترمانه با too در انتهای جمله`: `... to meet you, too.` | `Nice to meet you, too.`
    - **`comparisonRows` (۳ ردیف تقابلی خالص LTR):**
      1. مالک مفرد در برابر مالک جمعِ `s`-دار: `Student's name` ↔ `Students' names (NOT Students's)`
      2. ترتیب مالکیت انگلیسی در برابر فارسی: `Ali's book` ↔ `NOT book's Ali`
      3. تمایز `'s` مالکیت با `'s` مخفف `is`: `Ali's book (possessive)` ↔ `He's a teacher (He is)`
    - **`reinforcementItemIds`:** `["g7-2-3-ref-1", "g7-2-3-ref-2"]`.
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g7-2-3-items.ts` *(سقف ≤ ۱۷۵ خط)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده و تفکیک‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با پوشش تست‌های منبع درس ۲ و تمرین‌های سند بالادستی:**
    1. `g7-2-3-q1` (`easy` · `mcq` · `textbook` — خط ۲۲ منبع · بخش آشنایی و `too`): کدام پاسخ به جملهٔ «Nice to meet you.» درست است؟ ← `Nice to meet you, too.` (`Too nice to meet you.` / `Welcome home.` / `Good night.` ← `g7-2-3-too-misplaced`).
    2. `g7-2-3-q2` (`easy` · `mcq` · `textbook` — مثال خط ۳۲۷ منبع · بخش `He/She` و القاب): `___ is my teacher Mrs. Kamali.` ← `She` (`He` / `It` / `They` ← `g7-2-3-he-she-title-clash`).
    3. `g7-2-3-q3` (`easy` · `mcq` · `textbook` — خط ۳۳ منبع · بخش مالکیت مفرد `'s`): «اسمِ دانش‌آموز» (مالکیت یک نفر) به انگلیسی کدام است؟ ← `student's name` (`students' names` و `students's name` ← `g7-2-3-plural-apostrophe-position`؛ `name's student` ← `g7-2-3-possessive-order-persian`).
    4. `g7-2-3-q4` (`medium` · `mcq` · `textbook` — خط ۳۴ منبع · بخش مالکیت جمع `s'` + **تلهٔ ۳گانهٔ `g7-2-3-plural-apostrophe-position` برای فعال‌سازی آسان کارت بازآموزی** + **کادر استدلال و اطمینان دقیق سند بالادستی با `reasoningQuestionFa` و `reasoningChoicesFa`:** «چرا در Students' names آپاستروف را بعد از s گذاشتیم؟»): «اسامی دانش‌آموزان» به انگلیسی کدام است؟ ← `students' names` (`student's name`، `students's names`، `student names'` ← `g7-2-3-plural-apostrophe-position`).
    5. `g7-2-3-q5` (`medium` · `fill-blank` · `supplementary` — متوسط دقیق سند بالادستی + یکسان‌سازی `’` ← `'` + **اولویت خطای دستوری بر املایی**): `This is ___ book. (کتابِ علی — Ali)` ← `["Ali's"]` (`Alis'` / `Alis` / `Ali` / `Alis's` ← `g7-2-3-plural-apostrophe-position`؛ `book's Ali` ← `g7-2-3-possessive-order-persian`).
    6. `g7-2-3-q6` (`medium` · `fill-blank` · `supplementary` — متوسط دقیق سند بالادستی + **اولویت خطای دستوری بر املایی روی `students'`**): `Write the ___ names on the board. (اسامی دانش‌آموزان — students)` ← `["students'"]` (`student's` / `students's` / `students` / `student` ← `g7-2-3-plural-apostrophe-position`).
    7. `g7-2-3-q7` (`hard` · `word-order` · `textbook` — دشوار دقیق سند بالادستی: مرتب‌سازی عبارت آشنایی با `too`): `wordBank: ["too", "meet", "Nice", "you,", "to", "."]` ← `["Nice to meet you, too.", "Nice to meet you, too", "Nice to meet you too.", "Nice to meet you too"]` (گارد `Too nice to meet you.` و `Nice too meet you.` ← `g7-2-3-too-misplaced`).
    8. `g7-2-3-q8` (`hard` · `fill-blank` · `supplementary` — دشوار دقیق سند بالادستی: تبدیل ترکیب فارسی «اسمِ معلم» به ساختار انگلیسی + **کادر استدلال و اطمینان**): ترکیب فارسی «اسمِ معلم» (یک معلم) را به انگلیسی بنویس ← `["teacher's name", "the teacher's name"]` (`name's teacher` / `name teacher` / `the name's teacher` ← `g7-2-3-possessive-order-persian`؛ `teachers' name` / `teachers's name` / `teacher name` ← `g7-2-3-plural-apostrophe-position`).
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g7-2-3-extra-items.ts` *(سقف ≤ ۱۰۵ خط)*
  - **۲ تمرین تقویتی کوتاه (Reinforcement) پس از بازآموزی `Student's name` ↔ `Students' names`:**
    - `g7-2-3-ref-1` (`mcq` · `supplementary`): مالکیت مفرد «خودکارِ رضا» ← `Reza's pen` (`pen's Reza` ← `g7-2-3-possessive-order-persian`؛ `Rezas' pen` و `Rezas's pen` ← `g7-2-3-plural-apostrophe-position`).
    - `g7-2-3-ref-2` (`fill-blank` · `supplementary`): مالکیت جمع `The ___ names are on the list. (اسامی دانش‌آموزان — students)` ← `["students'"]` (`student's` / `students's` / `students` ← `g7-2-3-plural-apostrophe-position`).
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳ (پوشش تست‌های خط ۱۷، ۱۸ و ۳۷ منبع + تفکیک `'s` مالکیت از مخفف `is`):**
    - `g7-2-3-tr-1` (`mcq` · `textbook` — خط ۳۷ منبع): `I am a student, and my sister is a student, ___.` ← `too` (`two`, `to`, `do` ← `g7-2-3-too-misplaced`).
    - `g7-2-3-tr-2` (`mcq` · `textbook` — خطوط ۱۷ و ۱۸ منبع + تفکیک `'s` مالکیت و مخفف `is`): کدام جمله از نظر هم‌جنسی `He/She` و مالکیت `'s` کاملاً درست است؟ ← `Ali is my brother. He has Reza's pen.` (در برابر `Ali is my brother. She has Reza's pen.` ← `g7-2-3-he-she-title-clash`؛ `Sara is my sister. She has pen's Reza.` ← `g7-2-3-possessive-order-persian`؛ `Students's names are on the board.` ← `g7-2-3-plural-apostrophe-position`).
- [ ] **ایجاد:** `src/lib/grammar-practice/topics/g7-2-3.ts` *(سقف ≤ ۱۲۵ خط)*
  - متادیتا (`bookId: "grade-7"`, `lessonId: "g7-2-3"`, `lessonNumber: 2`)، پیش‌نیازهای `g7-0-3` (ضمایر)، `g7-1-2` (فعل `to be`) و `g7-1-3` (القاب احترام).
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق خطوط ۵۲۵–۵۲۶ سند بالادستی):
    1. «برای Mrs. Kamali کدام ضمیر فاعلی (He یا She) درست است؟» ← `She (برای خانم‌ها و القاب Mrs. / Ms. / Miss)`.
    2. «وقتی کسی می‌گوید Nice to meet you. برای گفتن «من هم همین‌طور» چه کلمه‌ای به آخر جمله اضافه می‌کنیم؟» ← `too (در انتهای عبارت: Nice to meet you, too.)`.
  - **۴ مثال عینی منبع (`origin: "textbook"`) + ۳ مثال تکمیلی (`origin: "supplementary"`):**
    - `Nice to meet you. / Glad to meet you. / Pleased to meet you. → Nice to meet you, too.` — `textbook`
    - `He is my teacher Mr. Kamali.` / `She is my teacher Mrs. / Ms Kamali.` — `textbook`
    - `Student's name / Students' names` — `textbook`
    - `Glad to meet you, too.` / `Reza's pen` / `Teachers' room` — `supplementary`
  - **مسیر ابهام (`ambiguousFallbackFa`):** درخواست بررسی گام‌به‌گام (۱. ابتدا مالک را پیدا کن و اول بنویس؛ ۲. بررسی کن مالک مفرد است (`'s`) یا جمعِ `s`-دار (`s'`)؛ ۳. در پاسخ آشنایی، `too` را انتهای جمله بگذار) بدون برچسب‌گذاری غلط.
  - **پیکربندی تمرین بازیابی ۲بخشی (`retrievalPrompt`):**
    1. `g7-2-3-ret-singular` (`g7-2-3-singular-possessive-phrase`): ساخت یک ترکیب مالکیت تازه برای یک شخص مفرد (مانند `Sara's bag` یا `Ali's book`) با ساختار `مالک + 's + مملوک`.
    2. `g7-2-3-ret-plural` (`g7-2-3-plural-possessive-phrase`): ساخت یک ترکیب مالکیت تازه برای اسم جمعِ `s`-دار (مانند `girls' school` یا `boys' bags`) با آپاستروف بعد از `s`.
  - **معیار پایان (`completionRule`):** `{ minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true }` (دقیقاً مطابق خط ۵۸۰ سند بالادستی؛ صف تمرین‌ها هر ۳ قالب `mcq`، `fill-blank` و `word-order` را پوشش می‌دهد).
- [ ] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-7-topics-part2.ts` *(سقف ≤ ۳۰ خط)*
  - افزودن ایمپورت `G7_2_3_TOPIC` و ثبت در `GRADE_7_PART2_TOPICS`.
- [ ] **ویرایش ۱خطی:** `src/lib/grammar-practice/__tests__/g7-0-1.test.ts` تا `g7-2-2.test.ts` *(انتقال کلید ایزولاسیون مبحث ثبت‌نشده از `g7-2-3` به `g7-3-1`)*.
- [ ] **ایجاد:** `src/lib/grammar-practice/__tests__/g7-2-3.test.ts` *(سقف ≤ ۱۸۵ خط)*
  - آزمون رجیستری `۳۸` مبحث و ایزولاسیون `g7-3-1` / `grade-8` / `collocations`، انطباق ص ۵۵ و هر ۶ تست منبع L2، **اولویت خطای دستوری بر خطای املایی و یکسان‌سازی آپاستروف تایپوگرافی** (`Ali’s` ← `correct`؛ `student's` و `students's` روی `q6` و `teacher's` و `teachers's` روی `sc1-c2` ← `grammar-error` با کد `g7-2-3-plural-apostrophe-position` نه `spelling-mistake`!؛ `name's teacher` روی `q8` ← `g7-2-3-possessive-order-persian`)، هر ۴ کد خطا + مسیر ابهام امن (`"banana"` → `ambiguous`)، خلوص LTR و ۰ بک‌تیک خام، وجود `reasoningQuestionFa` و `reasoningChoicesFa`، نشست کامل شامل بازآموزی `Student's name ↔ Students' names`، چرخهٔ ۶مرحله‌ای استثنای `s'` (شامل گام ۵)، بازیابی ۲بخشی و سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] تمام تست‌های واحد پیشین + تست جامع `g7-2-3.test.ts` (`۴` تست — جمع کل `۳۸۶ / ۳۸۶` همراه با `g7-4-2` ثبت‌شدهٔ پیشین) ۱۰۰٪ سبز شدند.
- [x] هیچ فایلی بیش از `۱۹۰` خط خام ندارد، `topics/grade-7-topics.ts` دست‌نخورده ماند و `src/data/grade-7/*`، `src/components/book/grammar/*` و فایل‌های هستهٔ موتور کاملاً دست‌نخورده ماندند.

> **نتیجهٔ ممیزی قدم ۲ (`2026-12-14`):**
> - فایل‌های ایجاد/ویرایش‌شده و شمارش خطوط خام: `g7-2-3-special-case.ts` (`91 ≤ 125`)، `g7-2-3-rules.ts` (`122 ≤ 155`)، `g7-2-3-items.ts` (`140 ≤ 175`)، `g7-2-3-extra-items.ts` (`90 ≤ 105`)، `g7-2-3.ts` (`124 ≤ 125`)، `grade-7-topics-part2.ts` (`14 ≤ 30`)، `g7-2-3.test.ts` (`168 ≤ 185`).
> - پوشش کامل ص ۵۵ (`4` مثال منبع + `3` تکمیلی) و هر `6` تست مرتبط درس ۲ (`questions-lesson-2.ts` خطوط ۱۷، ۱۸، ۲۲، ۳۳، ۳۴ و ۳۷)، اولویت دستوری بر املایی روی `students'`/`student's`/`students's`/`Alis'`/`teachers's`، یکسان‌سازی خودکار آپاستروف تایپوگرافی (`Ali’s` ← `correct`)، خلوص ۱۰۰٪ LTR در شاخه‌ها/جداول بازآموزی و مورد ویژه، `۰` بک‌تیک خام، کادر استدلال/اطمینان روی `q4` و `q8` و ثبت کلید `grade-7:g7-2-3` (سی‌ونهمین مبحث سراسری رجیستری و دهمین مبحث ثبت‌شدهٔ پایه هفتم) در تست `g7-2-3.test.ts` (`4 / 4`) تأیید شد.

---

### قدم ۳: به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`Integration Guard`)

**هدف:** بدون هیچ تغییری در کامپوننت‌های UI و بدون دست‌کاری `grammar-studio-upgrade.test.ts`، به‌روزرسانی `grade-7-studio-guard.test.ts` برای قفل‌کردن ثبت `g7-0-1..g7-2-3` (`۹ / ۲۱` پایه هفتم و پوشش کامل درس ۰، ۱ و ۲)، استقلال ذخیره‌سازی `practiceProgressByBook["grade-7"]["g7-2-3"]` از مباحث پیشین و سایر پایه‌ها و `completedByBook`، ایزولاسیون `grade-7:g7-3-1` و `grade-8:g8-0-1`، و کنترل خودکار سقف خطوط و خلوص TypeScript برای تمام فایل‌های `g7-2-3`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [ ] **ویرایش کمینه:** `src/lib/grammar-practice/__tests__/grade-7-studio-guard.test.ts` *(سقف ≤ ۱۷۵ خط)*
  - تأیید ثبت `g7-0-1..g7-2-3` و انتقال ایزولاسیون به `grade-7:g7-3-1`، `grade-8:g8-0-1` و `collocations:colloc-g-1`.
  - آزمون استقلال رکورد `practiceProgressByBook["grade-7"]["g7-2-3"]` از `g7-0-1..g7-2-2`، پایه‌های دهم تا دوازدهم و `completedByBook["grade-7"]`.
  - افزودن تمام فایل‌های جدید `g7-2-3` به گارد خودکار سقف خطوط خام (`≤ cap && ≤ ۱۹۰`) و نبود ایمپورت `react` / `document` / `window`.

**معیار پذیرش قدم ۳:**
- [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`۳۸۶ / ۳۸۶`) با `۰` شکست.
- [x] اجرای `eslint` روی تمام فایل‌های جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار، بدون تغییر در UI و منابع کتاب.

> **نتیجهٔ ممیزی قدم ۳ (`2026-12-14`):**
> - فایل `grade-7-studio-guard.test.ts` (`152 ≤ 175` خط) به‌روزرسانی شد: تمام ۱۰ مبحث فعال پایه هفتم (`g7-0-1..g7-2-3` و `g7-4-2`) تأیید، کلید ایزولاسیون در هر ۹ تست پیشین پایه هفتم و گارد استودیو به `g7-3-1` منتقل، استقلال ذخیره‌سازی `practiceProgressByBook["grade-7"]["g7-2-3"]` از `completedByBook` و سایر مباحث تأیید و سقف خطوط + خلوص TS هر ۸ فایل `g7-2-3` قفل شد.
> - مجموعهٔ کامل تست‌های واحد (`npx tsx --test src/lib/grammar-studio-upgrade.test.ts src/lib/grammar-practice/__tests__/*.test.ts`) با نتیجهٔ **`386 / 386` سبز (`0` fail)** و `eslint` با **`0` خطا و `0` هشدار** پاس شدند.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری سومین و آخرین مبحث درس ۲ پایه هفتم (`grade-7:g7-2-3`) در مرورگر واقعی کرومیوم (دسکتاپ تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق بازآموزی جفت منبع `Student's name ↔ Students' names`، اولویت خطای دستوری بر املایی در جای‌خالی آپاستروف (`students's` و `student's` به‌جای `students'`)، یکسان‌سازی آپاستروف تایپوگرافی (`Ali’s`)، مرتب‌سازی `Nice to meet you, too.`، کادر استدلال/اطمینان، چرخهٔ ۶مرحله‌ای استثنای `s'` (شامل گام ۵)، بازیابی ۲بخشی مالکیت مفرد و جمع (`Sara's bag` + `girls' school`)، ماندگاری پیشرفت پس از بارگذاری مجدد (`تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-3-1`، سپس تیک‌زدن سند جامع و ثبت گزارش‌های ممیزی.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام تست‌های واحد در `src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts` (`386 / 386` سبز).
  - [x] تأیید سقف `≤ ۱۹۰` خط خام برای تمام فایل‌های جدید و دست‌نخوردگی کامل `src/data/grade-7/*` و `src/components/book/grammar/*`.
  - [x] اجرای `eslint` و بیلد تولیدی با `۰` خطا و `۰` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (دسکتاپ `1440×900` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-7&view=grammar` ← تأیید نمایش شمارندهٔ `تمرین: ۰ / ۲۱` و ایزوله‌بودن کامل مبحث ثبت‌نشدهٔ `g7-3-1` (`0` پنل تمرین ساختاریافته روی `g7-3-1` قبل و بعد از بارگذاری مجدد).
  - [x] انتخاب `g7-2-3` (`عبارت آشنایی، کاربرد Too و He/She و مالکیت با 's`) و عبور کامل از جریان `[data-grammar-practice-panel="g7-2-3"]`:
    - بررسی تشخیصی ۲سؤالی آغازین (`She` و `too`) ← ورود به تمرین‌ها.
    - حل `q1..q3`، ایجاد ۲ خطای پیاپی روی `q4` ← فعال‌سازی **کارت بازآموزی `Student's name ↔ Students' names`** ← تکمیل ۲ تمرین تقویتی (`ref-1`: `Reza's pen` و `ref-2`: `students'`) ← حل `q4`، `q5` با آپاستروف تایپوگرافی `Ali’s`، `q6` (`students'`)، `q7` (چیدمان `Nice to meet you, too.`)، و `q8` (آزمون خطای عمدی `name's teacher` ← تشخیص ترتیب فارسی ← اصلاح `teacher's name` + کادر «بررسی اختیاری استدلال و اطمینان»).
    - عبور از چرخهٔ ۶مرحله‌ای استثنای `s'` (شامل خطای عمدی `teachers's class` در گام ۴ ← گام ۵ راهنمای متمرکز ← اصلاح به `teachers' class` ← تکمیل `sc1-c1` با `the boys' bags` و `sc1-c2` با `teachers'`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` (`پاسخ‌های درست: ۹ تمرین · تنوع قالب‌ها: ۳ قالب · چرخهٔ مورد ویژه گذرانده شد`) و بررسی آفلاین بازیابی ۲بخشی (**`6 / 6` چک سبز** برای `This is Sara's bag.` و `This is a girls' school.`).
    - بارگذاری مجدد صفحه و تأیید ماندگاری `تمرین: ۱ / ۲۱` و نشان `تسلط در تمرین` روی `g7-2-3` (مستقل از `مطالعه: ۰ / ۲۱`) و ایزوله‌ماندن کامل `g7-3-1`.
  - [x] بازبینی بصری اسکرین‌شات‌های دسکتاپ روشن/تیره (`1440×900`) و موبایل (`390×844`): خوانایی کامل فارسی RTL و انگلیسی خالص LTR (`۰` بک‌تیک خام)، `0px` سرریز افقی در هر سه نما (`desktop-light: 0px`, `desktop-dark: 0px`, `mobile: 0px`)، `0` خطای کنسول و `0` خطای صفحه (و پاک‌سازی کامل `.qa-tmp`).
- [x] **به‌روزرسانی وضعیت پوشش (پس از تأیید نهایی):**
  - [x] تیک زدن ردیف `g7-2-3` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) (خط ۷۷) و تغییر وضعیت آن به `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی نهایی قدم ۴ (`2026-12-14`):**
> - ممیزی زندهٔ کرومیوم (Playwright Chromium) روی `http://localhost:3000/?book=grade-7&view=grammar` در هر ۳ نمای دسکتاپ روشن (`1440×900`)، دسکتاپ تیره (`1440×900`) و موبایل (`390×844`) با **`0` خطای کنسول، `0` خطای صفحه، `0px` سرریز افقی، `0` بک‌تیک خام و `6 / 6` چک سبز بازیابی** تأیید شد.
> - پس از بارگذاری مجدد صفحه، شمارندهٔ `تمرین: ۱ / ۲۱` و نشان `تسلط در تمرین` روی `g7-2-3` مستقل از `مطالعه: ۰ / ۲۱` باقی ماندند و `g7-3-1` با `0` پنل تمرین ساختاریافته کاملاً ایزوله ماند.
> - ردیف `g7-2-3` در سند جامع تیک زده شد و تمام دروازه‌های کیفیت (تست واحد `386/386`، ESLint و بیلد نهایی) بدون خطا بسته شدند.
