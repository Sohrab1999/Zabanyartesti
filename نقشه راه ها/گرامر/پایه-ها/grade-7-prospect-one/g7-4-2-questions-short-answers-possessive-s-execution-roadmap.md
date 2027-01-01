# نقشهٔ راه اجرایی مبحث `[g7-4-2]` — سؤالی کردن `to be`، پاسخ کوتاه و مالکیت `'s` (`Questions, Short Answers & Possessive 's`)

> **پایه / کتاب / درس:** پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۴ (صفحه ۷۳ جزوه — **چهاردهمین مبحث کتاب درسی پایه هفتم و نهمین مبحث پیاده‌سازی‌شده `۹ / ۲۱`**، دومین مبحث درس ۴)  
> **شناسهٔ مبحث:** `g7-4-2` (کلید سراسری رجیستری: `grade-7:g7-4-2` — **سی‌وهشتمین مبحث ثبت‌شده در کل سیستم**)  
> **تاریخ تدوین و تأیید نهایی:** ۱۴۰۵/۰۹/۲۴ (`2026-12-14`)  
> **اسناد بالادستی:**  
> - [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) *(گروه ۱، ردیف `g7-4-2`، خط ۸۲ — تیک‌خورده ✅)*  
> - [`../grade-7__g7-0-1_to_g7-8-1.md`](../grade-7__g7-0-1_to_g7-8-1.md) *(خطوط ۸۴۱ تا ۹۰۷)*  
> **پیش‌نیاز زیرساختی محقق‌شده:** زیرساخت کامل پایه هفتم و زیربرل‌های پایدار بخش دوم (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts`، `topics/grade-7-topics-part2.ts`) + تکمیل کامل ۸ مبحث پیشین پیاده‌سازی‌شدهٔ پایه هفتم (`g7-0-1..g7-2-2`، به‌ویژه پیش‌نیازهای `g7-1-2` و `g7-2-1`) و موتور تمرین و UI یکپارچهٔ ۳۷ مبحث پیشین  
> **وضعیت اجرا:** تکمیل‌شده و تأییدشده در هر ۴ قدم (`۴ / ۴` قدم تکمیل‌شده ✅ — `۳۷۸ / ۳۷۸` تست سبز، `0` خطای ESLint و ممیزی زندهٔ Playwright Chromium موفق)

---

## ۰. قیدهای غیرقابل‌تغییر معماری، محتوا و کیفیت

1. **۱۰۰٪ آفلاین و قاعده‌محور:** هیچ تماس شبکه، API هوش مصنوعی یا بک‌اند اضافه نمی‌شود؛ ارزیابی چندگزینه‌ای، جای‌خالی پاسخ کوتاه مثبت (`he is` / `she is`) و مالکیت جانداران (`Sara's` با نرمال‌سازی خودکار آپاستروف خمیده `’ → '` و **اولویت خطای دستوری بر خطای املایی** روی `he's`, `Yes, he's`, `Saras`, `Sara`, `Saras'`), مرتب‌سازی تبدیل جملهٔ خبری به سؤالی (`Is that your father?`), تشخیص ۴ کد خطا و بررسی ساختاری بازیابی ۲بخشی به‌صورت خالص در TypeScript انجام می‌شوند.
2. **دست‌نخوردگی کامل منابع کتاب، وفاداری به محدودهٔ پایه هفتم و پوشش تست‌های منبع درس ۴:**
   - فایل‌های `src/data/grade-7/grammar.ts` (خطوط ۵۱۳ تا ۵۴۹)، `src/data/grade-7/questions-lesson-4.ts`، `src/data/grade-7/book-meta.ts` و `src/data/grade-7/quiz-seed.ts` به هیچ وجه تغییر داده نمی‌شوند.
   - **وفاداری به محدودهٔ آموزشی پایه هفتم (خط ۹۰۵ سند بالادستی):** در متن `g7-4-2` پاسخ کوتاه منفی به‌صورت صریح تدریس نشده و به پایه هشتم (`g8-1-1`) واگذار شده است؛ بنابراین تمرکز اصلی تمرین‌ها روی **سؤالی کردن با `am/is/are`، پاسخ کوتاه مثبت بدون مخفف و مالکیت جانداران با `'s`** حفظ می‌شود و پاسخ کوتاه منفی (`No, she isn't.`) صرفاً به‌عنوان نقطهٔ مقایسه در چرخهٔ مورد ویژه و تمرین انتقالی `tr-2` حضور دارد.
   - **وضعیت کفایت منبع و پوشش هر ۲ تست مستقیم در درس ۴ (`src/data/grade-7/questions-lesson-4.ts`):**
     - مثال‌های منبع (`origin: "textbook"` — صفحه ۷۳): `That is your father. → Is that your father?`، `Is that your mother? — Yes, she is.` و جدول ۳ردیفهٔ مالکیت (`Ali's brother`، `Ali's dog`، `Ali's book`).
     - خط ۴۱: `کدام پاسخ کوتاه به سؤال «Is that your mother?» درست است؟` (`Yes, she is.`)
     - خط ۴۳: `This is Ali ________ book.` (`'s`)
     - مثال‌های تکمیلی (`origin: "supplementary"`): `Is Ali your brother? — Yes, he is. / No, he isn't.`، `Are you a student? — Yes, I am.` و `Sara's sister` / `Sara's dog`.
3. **بهره‌برداری صفر‌تغییر از UI، فایل‌های هسته و سه بشکهٔ قفل‌شدهٔ پایه هفتم:**
   - هیچ تغییری در `src/components/book/grammar/*`، `types.ts`، `normalizer.ts`، `evaluator.ts`، `retrieval-target-types.ts`، `retrieval-dispatch.ts`، `registry.ts`، `src/lib/grammar-studio-upgrade.test.ts` و سه بشکهٔ قفل‌شدهٔ پایه هفتم (`retrieval-target-types-grade-7.ts`، `retrieval-grade-7.ts`، `topics/grade-7-topics.ts`) اعمال نمی‌شود.
   - ثبت‌های `g7-4-2` در سه زیربرل `part2` (`retrieval-target-types-grade-7-part2.ts`، `retrieval-grade-7-part2.ts` و `topics/grade-7-topics-part2.ts`) انجام می‌شوند.
   - **قانون خلوص LTR، کادر استدلال/اطمینان و پاکیزگی RTL:** تمام فیلدهای `choiceEn`، `exampleEn`، `leftFormulaEn`، `rightFormulaEn`، `generalEn` و `specialEn` صرفاً شامل عبارت‌های خالص انگلیسی/ASCII خواهند بود؛ برای نمایش کادر «بررسی اختیاری استدلال و اطمینان» دقیقاً از `reasoningQuestionFa` و `reasoningChoicesFa` (مطابق قرارداد `feedback-and-reasoning.tsx`) روی `q3` و `q8` استفاده می‌شود؛ هیچ بک‌تیک خام `` ` `` در متن‌های فارسی قرار نمی‌گیرد.
4. **پوشش کامل ۴ کد خطای اختصاصی سند بالادستی (با اولویت خطای دستوری بر خطای املایی) + مسیر پاسخ مبهم ایمن:**
   - `g7-4-2-no-inversion`: جابه‌جا نکردن فاعل و فعل `to be` در ساخت سؤال (`That is your father?`, `This is Ali's brother?`).
   - `g7-4-2-contracted-positive-short-answer`: مخفف کردن فعل `to be` در پاسخ کوتاه مثبت (`Yes, she's.`, `Yes, he's.`, `Yes, I'm.`, `Yes, my mother's.`, `he's` در جای‌خالی). با ثبت صریح در `itemErrorRules`، پیش از Levenshtein به‌عنوان `grammar-error` تشخیص داده می‌شود نه `spelling-mistake`.
   - `g7-4-2-noun-instead-of-pronoun-in-short-answer`: تکرار اسم سؤال به‌جای ضمیر فاعلی (`Yes, my mother is.`, `Reza is`, `Sara is`) یا ناهماهنگی جنسیت ضمیر (`Yes, he is.` برای `mother`).
   - `g7-4-2-possessive-reversed`: ترتیب معکوس فارسی (`book's Ali`, `dog's Sara`, `brother's Ali`) یا حذف آپاستروف `'s` (`Saras`, `Sara`, `Saras'`, `Alis brother`).
   - هر ورودی متنی غیرقابل‌تطبیق (`"banana"`) بدون برچسب‌گذاری غلط به مسیر امن `ambiguousFallbackFa` (بازبینی انتقال فعل `is/am/are` به اول سؤال، تبدیل اسم به ضمیر + فعل کامل در پاسخ کوتاه مثبت، و الگوی «جاندار + `'s` + شیء/نسبت») هدایت می‌شود.
5. **سقف سخت حجم فایل (`≤ ۱۹۰` خط خام) و ایزولاسیون کامل مباحث ثبت‌نشده:**
   - هیچ فایل جدید یا ویرایش‌شده‌ای نباید از سقف خود و `۱۹۰` خط خام عبور کند.
   - ثبت مستقل `grade-7:g7-4-2` در رجیستری باعث هیچ تداخلی با تست‌های `g7-0-1.test.ts..g7-2-2.test.ts` نمی‌شود و مباحث ثبت‌نشدهٔ `g7-2-3`، `g7-4-1`، `g7-5-1` و کتاب‌های `grade-8` و `collocations` کاملاً ایزوله (`0` پنل تمرین) باقی می‌مانند.

---

## ۱. نقشهٔ کلی لایه‌ها و درخت فایل‌های هدف

```text
src/
└── lib/grammar-practice/
    ├── retrieval-target-types-grade-7-part2.ts          (قدم ۱ — ویرایش کمینه: افزودن ۲ حالت هدف بازیابی g7-4-2-*؛ تأییدشده: 13 / 30 خط)
    ├── to-be-questions-short-answers.ts                 (قدم ۱ — ایجاد: ثابت‌های ص ۷۳، ۴ تشخیص‌گر خطای g7-4-2 و ۲ تحلیلگر بازیابی؛ تأییدشده: 132 / 145 خط)
    ├── retrieval-to-be-questions-short-answers.ts       (قدم ۱ — ایجاد: بررسی‌کنندهٔ ساختاری آفلاین بازیابی ۲بخشی g7-4-2؛ تأییدشده: 139 / 155 خط)
    ├── retrieval-grade-7-part2.ts                       (قدم ۱ — ویرایش کمینه: ثبت ["g7-4-2-", checkToBeQuestionsShortAnswersRetrievalSentence]؛ تأییدشده: 18 / 35 خط)
    ├── topics/
    │   ├── grade-7-topics-part2.ts                      (قدم ۲ — ویرایش کمینه: ثبت G7_4_2_TOPIC [۹ / ۲۱ پیاده‌سازی‌شده]؛ تأییدشده: 13 / 30 خط)
    │   ├── g7-4-2-special-case.ts                       (قدم ۲ — ایجاد: چرخهٔ ۶مرحله‌ای ممنوعیت مخفف در پاسخ کوتاه مثبت؛ تأییدشده: 97 / 125 خط)
    │   ├── g7-4-2-rules.ts                              (قدم ۲ — ایجاد: ۴ کد خطا با نردبان ۳پله‌ای + بازآموزی ۳شاخه‌ای خالص LTR؛ تأییدشده: 123 / 155 خط)
    │   ├── g7-4-2-items.ts                              (قدم ۲ — ایجاد: ۸ تمرین مرحله‌بندی‌شده در ۳ قالب با استدلال/اطمینان و اولویت دستوری؛ تأییدشده: 153 / 175 خط)
    │   ├── g7-4-2-extra-items.ts                        (قدم ۲ — ایجاد: ۲ تمرین تقویتی [ref-1, ref-2] + ۲ تمرین انتقالی [tr-1 منبع L4, tr-2]؛ تأییدشده: 96 / 105 خط)
    │   └── g7-4-2.ts                                    (قدم ۲ — ایجاد: متادیتا، پیش‌نیازها، تشخیصی ۲سؤالی، ۳+۳ مثال، مسیر ابهام و بازیابی ۲بخشی؛ تأییدشده: 119 / 125 خط)
    └── __tests__/
        ├── to-be-questions-short-answers-retrieval.test.ts (قدم ۱ — ایجاد: تست ص ۷۳، ۴ تشخیص‌گر خطا، بازیابی ۲بخشی و سقف خطوط؛ تأییدشده: 148 / 165 خط)
        ├── g7-4-2.test.ts                               (قدم ۲ — ایجاد: تست رجیستری ۳۸ مبحث، تست‌های L4، اولویت دستوری، آپاستروف خمیده، نشست کامل؛ تأییدشده: 170 / 185 خط)
        └── grade-7-studio-guard.test.ts                 (قدم ۳ — ویرایش کمینه: افزودن g7-4-2 به activeG7 + گارد استور، ایزولاسیون و سقف خطوط؛ تأییدشده: 148 / 175 خط)
```

---

## ۲. جدول خلاصهٔ قدم‌های اجرایی

| قدم | عنوان فاز | لایهٔ اصلی | خروجی قابل‌تحویل | وابستگی | وضعیت |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **قدم ۱** | تحلیلگر خالص سؤالی کردن `to be`، پاسخ کوتاه و مالکیت `'s` (`to-be-questions-short-answers.ts`)، بررسی‌کنندهٔ بازیابی ۲بخشی و ثبت در زیربرل‌های `part2` | Domain / Pure Logic | `to-be-questions-short-answers.ts`, `retrieval-to-be-questions-short-answers.ts`, ویرایش کمینهٔ `*-part2.ts` + تست واحد | تکمیل `g7-2-2` و زیربرل‌های `part2` | تکمیل‌شده ✅ |
| **قدم ۲** | بستهٔ محتوای اختصاصی مبحث `grade-7:g7-4-2` (پوشش تست‌های منبع L4 + اولویت دستوری بر املایی + آپاستروف خمیده) و ثبت در `grade-7-topics-part2.ts` | Content / Data | `g7-4-2-special-case.ts`, `rules`, `items`, `extra-items`, `g7-4-2.ts`, ویرایش `grade-7-topics-part2.ts` + تست واحد | قدم ۱ | تکمیل‌شده ✅ |
| **قدم ۳** | به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`grade-7-studio-guard.test.ts`) بدون تغییر UI و اجرای آزمون سراسری | Integration / Guard | `grade-7-studio-guard.test.ts` (استقلال `g7-4-2`، ایزولاسیون `g7-2-3`/`g7-4-1`/`g7-5-1`/`grade-8`/`collocations` و کنترل خطوط) + راستی‌آزمایی `378 / 378` | قدم ۱ و ۲ | تکمیل‌شده ✅ |
| **قدم ۴** | یکپارچه‌سازی نهایی، ممیزی مرورگر زنده (دسکتاپ روشن/تیره، موبایل `390×844` و ایزولاسیون `g7-2-3`/`g7-4-1`) و تیک سند جامع | QA / Verification | ممیزی زندهٔ کرومیوم روی `/?book=grade-7&view=grammar`، `6/6` تیک بازیابی، `0px` سرریز، `eslint` `0` خطا و تیک ردیف `g7-4-2` در سند جامع | قدم ۳ | تکمیل‌شده ✅ |

**چک‌لیست پیشرفت کلی قدم‌ها:**
- [x] **قدم ۱:** تحلیلگر `Questions, Short Answers & Possessive 's`، بازیابی ۲بخشی `g7-4-2` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)
- [x] **قدم ۲:** بستهٔ محتوای اختصاصی مبحث `grade-7:g7-4-2` و ثبت در `grade-7-topics-part2` (`Content & Registry`)
- [x] **قدم ۳:** به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`Integration Guard`)
- [x] **قدم ۴:** یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

---

## ۳. شرح تفصیلی قدم‌به‌قدم اجرا

---

### قدم ۱: تحلیلگر `Questions, Short Answers & Possessive 's`، بازیابی ۲بخشی `g7-4-2` و اتصال به زیربرل‌های `part2` (`Domain Extensions`)

**هدف:** ساخت ماژول تحلیلگر خالص صفحه ۷۳ (`to-be-questions-short-answers.ts`) با تشخیص دقیق هر ۴ کد خطای اختصاصی (`no-inversion`، `contracted-positive-short-answer`، `noun-instead-of-pronoun-in-short-answer` و `possessive-reversed`)، پیاده‌سازی بررسی‌کنندهٔ آفلاین تمرین بازیابی ۲بخشی (`retrieval-to-be-questions-short-answers.ts`) و اتصال کمینه در زیربرل‌های `part2` بدون هیچ دست‌کاری در سه بشکهٔ قفل‌شدهٔ پایه هفتم و بدون وابستگی به React/DOM.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-target-types-grade-7-part2.ts` *(تأییدشده: `۱۳ / ۳۰` خط خام)*
  - افزودن ۲ حالت هدف بازیابی `g7-4-2` به `Grade7Part2RetrievalTargetTense`:
    `"g7-4-2-to-be-question-transform" | "g7-4-2-positive-short-answer"`.
- [x] **ایجاد:** `src/lib/grammar-practice/to-be-questions-short-answers.ts` *(تأییدشده: `۱۳۲ / ۱۴۵` خط خام)*
  - ثابت‌های خالص منبع (منطبق با `src/data/grade-7/grammar.ts` خطوط ۵۲۹–۵۳۰ و ۵۴۳–۵۴۵):
    - `TEXTBOOK_G7_4_2_EXAMPLES`:
      1. `{ en: "That is your father. → Is that your father?", fa: "آن پدر توست. (جمله خبری) → آیا آن پدر توست؟ (جمله سوالی)" }`
      2. `{ en: "Is that your mother? — Yes, she is.", fa: "آیا آن مادر توست؟ — بله، او هست." }`
    - `TEXTBOOK_G7_4_2_POSSESSIVE_ROWS`:
      1. `{ ownerTypeFa: "انسان", en: "Ali's brother", fa: "برادر علی" }`
      2. `{ ownerTypeFa: "حیوان", en: "Ali's dog", fa: "سگ علی" }`
      3. `{ ownerTypeFa: "شیءِ متعلق", en: "Ali's book", fa: "کتابِ علی" }`
  - توابع تشخیص خالص برای هر ۴ کد خطا (با نرمال‌سازی آپاستروف خمیده `’` → `'`):
    - `detectNoInversionQuestionError(text)` (`g7-4-2-no-inversion`: تشخیص باقی‌ماندن فاعل پیش از فعل در سؤال مانند `That is your father?` یا `This is Ali's brother?`).
    - `detectContractedPositiveShortAnswerError(text)` (`g7-4-2-contracted-positive-short-answer`: تشخیص مخفف در پاسخ کوتاه مثبت مانند `Yes, she's.`, `Yes, he's.`, `Yes, I'm.`, `Yes, it's.`).
    - `detectNounInShortAnswerError(text)` (`g7-4-2-noun-instead-of-pronoun-in-short-answer`: تشخیص تکرار اسم در پاسخ کوتاه مانند `Yes, my mother is.`, `Yes, Ali is.`, `Yes, Reza is.`).
    - `detectPossessiveReversedError(text)` (`g7-4-2-possessive-reversed`: تشخیص ترتیب معکوس فارسی مانند `book's Ali`، `dog's Sara`، `brother's Ali` یا حذف آپاستروف مانند `Alis brother`، `Saras dog`).
  - تحلیلگرهای بازیابی ۲بخشی (دقیقاً مطابق خط ۹۰۳ سند بالادستی: سؤالی کردن `This is Ali's brother.` و نوشتن پاسخ کوتاه مثبت آن):
    - `analyzeToBeQuestionTransform(text)`: بررسی انتقال فعل `Is` به ابتدای جمله پیش از `this/that`، حضور مالکیت صحیح با `'s` (`Ali's brother` نه `brother's Ali`) و علامت سؤال پایانی `?`.
    - `analyzePositiveShortAnswer(text)`: بررسی شروع با `Yes, `، استفاده از ضمیر فاعلی (نه تکرار اسم)، و شکل کامل فعل `to be` بدون مخفف (`Yes, he is.` نه `Yes, he's.`).
- [x] **ایجاد:** `src/lib/grammar-practice/retrieval-to-be-questions-short-answers.ts` *(تأییدشده: `۱۳۹ / ۱۵۵` خط خام)*
  - تابع خالص `checkToBeQuestionsShortAnswersRetrievalSentence(sentence, lower, field, disclaimerFa)`:
    1. **`g7-4-2-to-be-question-transform` (سؤالی کردن `This is Ali's brother.` ← `Is this Ali's brother?`):**
       - چک ۱: انتقال فعل `Is / Are / Am` به ابتدای جمله پیش از فاعل (`Is this ...` نه `This is ...?`).
       - چک ۲: رعایت الگوی مالکیت جاندار `Owner + 's + Noun` (`Ali's brother` بدون ترتیب معکوس و با آپاستروف `'s`).
       - چک ۳: کامل بودن جملهٔ پرسشی همراه با علامت سؤال `?`.
    2. **`g7-4-2-positive-short-answer` (نوشتن پاسخ کوتاه مثبت ← `Yes, he is.`):**
       - چک ۱: ساختار پاسخ کوتاه مثبت با `Yes,` + ضمیر فاعلی (بدون تکرار اسم سؤال).
       - چک ۲: کاربرد شکل کامل فعل `is / am / are` بدون مخفف (`Yes, he is.` نه `Yes, he's.`).
       - چک ۳: تطابق درست ضمیر و فعل و پایان‌بندی سالم جمله.
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/retrieval-grade-7-part2.ts` *(تأییدشده: `۱۸ / ۳۵` خط خام)*
  - ایمپورت `checkToBeQuestionsShortAnswersRetrievalSentence` و افزودن `["g7-4-2-", checkToBeQuestionsShortAnswersRetrievalSentence]`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/to-be-questions-short-answers-retrieval.test.ts` *(تأییدشده: `۱۴۸ / ۱۶۵` خط خام)*
  - آزمون تطابق عینی `TEXTBOOK_G7_4_2_EXAMPLES` و `TEXTBOOK_G7_4_2_POSSESSIVE_ROWS` با `src/data/grade-7/grammar.ts` (خطوط ۵۲۹–۵۴۵)، هر ۴ تشخیص‌گر خطا بدون مثبت کاذب، هر ۲ محور بازیابی از طریق دیسپچر `grade-7` (`Is this Ali's brother?` + `Yes, he is.` و آپاستروف خمیده در برابر `This is Ali's brother?`، `Is this brother's Ali?`، `Yes, he's.`، `Yes, Ali is.` و ورودی خالی)، کنترل سقف خطوط، نبود React/DOM و قفل بشکه‌های پایه هفتم.

**معیار پذیرش قدم ۱:**
- [x] تمام تست‌های واحد پیشین (`۳۷۰` تست) + تست جدید `to-be-questions-short-answers-retrieval.test.ts` (`۴` تست — جمع `۳۷۴ / ۳۷۴`) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی از سقف خود و `۱۹۰` خط عبور نکند، سه بشکهٔ قفل‌شدهٔ پایه هفتم دست‌نخورده بمانند و `eslint` با `۰` خطا عبور کند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۱ (تأییدشده ✅ — `2026-12-14`):**
> - **تعداد خطوط خام:** `retrieval-target-types-grade-7-part2.ts` = `۱۳ / ۳۰`، `to-be-questions-short-answers.ts` = `۱۳۲ / ۱۴۵`، `retrieval-to-be-questions-short-answers.ts` = `۱۳۹ / ۱۵۵`، `retrieval-grade-7-part2.ts` = `۱۸ / ۳۵`، `to-be-questions-short-answers-retrieval.test.ts` = `۱۴۸ / ۱۶۵` (همگی زیر سقف و `≤ ۱۹۰`).
> - **انطباق با منبع و دقت تحلیلگرها:** هر ۴ آزمون در `to-be-questions-short-answers-retrieval.test.ts` با `۰` مثبت کاذب و تطابق عینی با صفحه ۷۳ (`src/data/grade-7/grammar.ts`) **PASS** شدند؛ هر دو محور بازیابی (`Is this Ali's brother?` و `Yes, he is.`) از طریق دیسپچر سراسری `grade-7` با `۶ / ۶` چک تأیید شدند و `eslint` روی هر ۵ فایل `0 errors / 0 warnings` داد.

---

### قدم ۲: بستهٔ محتوای اختصاصی مبحث `grade-7:g7-4-2` و ثبت در `grade-7-topics-part2` (`Content & Registry`)

**هدف:** تدوین کامل بستهٔ تمرینی مبحث `grade-7:g7-4-2` مطابق تمام بندهای سند بالادستی (خطوط ۸۴۱–۹۰۷)، صفحه ۷۳ جزوه و هر ۲ تست مستقیم درس ۴ (`questions-lesson-4.ts` خطوط ۴۱ و ۴۳) — شامل تشخیصی ۲سؤالی، ۳ مثال عینی منبع + ۳ مثال تکمیلی، هر ۴ کد خطای اختصاصی با نردبان ۳پله‌ای و اولویت خطای دستوری بر املایی (`he's`, `Saras`, `Sara`, `Saras'`), چرخهٔ ۶مرحله‌ای مورد ویژهٔ ممنوعیت مخفف در پاسخ کوتاه مثبت، کارت بازآموزی با خلوص کامل LTR، ۸ تمرین مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با کادر استدلال/اطمینان (`reasoningQuestionFa` + `reasoningChoicesFa` روی `q3` و `q8`), تمرین‌های تقویتی/انتقالی و بازیابی ۲بخشی — و ثبت در `grade-7-topics-part2.ts`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-4-2-special-case.ts` *(تأییدشده: `۹۷ / ۱۲۵` خط خام)*
  - صادرات `G7_4_2_SPECIAL_CASE` (`id: "g7-4-2-sc-no-contraction-positive-short-answer"`) — چرخهٔ ۶مرحله‌ای مورد ویژه دقیقاً مطابق خطوط ۸۸۸–۸۹۵ سند بالادستی (**ممنوعیت مخفف در پاسخ کوتاه مثبت در برابر مجاز بودن مخفف در پاسخ کوتاه منفی**):
    - گام ۱ (قاعدهٔ عمومی): در جملات خبری معمولی می‌توانیم `she is` یا `he is` را به `she's` / `he's` مخفف کنیم.
    - گام ۲ (شرط ویژه): در **پاسخ کوتاه مثبت** (`Yes, she is.`) مخفف کردن فعل `to be` مجاز نیست، اما در پاسخ کوتاه منفی (`No, she isn't.`) مخفف کردن رایج و درست است.
    - گام ۳ (مثال‌های مقایسه‌ای — خالص LTR):
      - `She's my mother.` ↔ `Yes, she is. (NOT Yes, she's.)`
      - `No, she isn't.` ↔ `Yes, I am. (NOT Yes, I'm.)`
    - گام ۴ (تشخیص — `mcq` دقیقاً مطابق خط ۸۹۳ سند): انتخاب پاسخ کوتاه درست برای `Is that your father?` میان `Yes, he's.`، `Yes, he is.`، `Yes, my father is.` و `Yes, she is.` ← پاسخ درست `Yes, he is.`.
    - گام ۵ (راهنمای متمرکز): اشاره به مثبت بودن پاسخ کوتاه ← الزام نوشتن شکل کامل فعل `is` همراه با ضمیر فاعلی `he` (`Yes, he is.`).
    - گام ۶ (۲ تمرین تثبیت در بافت تازه — دقیقاً مطابق خط ۸۹۵ سند):
      - `g7-4-2-sc1-c1` (`mcq`): `Are you a student?` ← `Yes, I am.` (در برابر `Yes, I'm.`، `Yes, you are.`، `Yes, student is.`).
      - `g7-4-2-sc1-c2` (`fill-blank`): `Is Sara your sister? — Yes, ___.` ← `["she is"]` (با اولویت خطای دستوری برای `she's` → `g7-4-2-contracted-positive-short-answer` و `Sara is` → `g7-4-2-noun-instead-of-pronoun-in-short-answer`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-4-2-rules.ts` *(تأییدشده: `۱۲۳ / ۱۵۵` خط خام)*
  - هر ۴ کد خطای دقیق سند بالادستی با نردبان ۳پله‌ای (بدون بک‌تیک خام در متن‌های فارسی):
    1. `g7-4-2-no-inversion`
    2. `g7-4-2-contracted-positive-short-answer`
    3. `g7-4-2-noun-instead-of-pronoun-in-short-answer`
    4. `g7-4-2-possessive-reversed`
  - تعریف `G7_4_2_REMEDIATION` (`triggerAfterConsecutive: 2` — دقیقاً مطابق خط ۹۰۲ سند بالادستی: الگوی دوسطری سؤالی کردن و پاسخ کوتاه مثبت + مالکیت جانداران با `'s`):
    - **`decisionBranches` (۳ شاخهٔ تصمیم‌گیری خالص LTR):**
      1. `۱. ساخت سؤال بله/خیر با فعل to be`: `Is / Are + Subject ... ?` | `Is that your father?`
      2. `۲. پاسخ کوتاه مثبت (ضمیر فاعلی + شکل کامل فعل)`: `Yes, Pronoun + is / am / are.` | `Yes, she is. / Yes, I am.`
      3. `۳. نسبت دادن شیء، حیوان یا خویشاوند به جاندار`: `Owner + 's + Noun` | `Ali's brother / Ali's dog / Ali's book`
    - **`comparisonRows` (۳ ردیف تقابلی خالص LTR):**
      1. `Is that your father?` ↔ `NOT That is your father?`
      2. `Yes, she is. / No, she isn't.` ↔ `NOT Yes, she's. / NOT Yes, my mother is.`
      3. `Ali's book / Sara's dog` ↔ `NOT book's Ali / NOT dog's Sara`
    - **`reinforcementItemIds`:** `["g7-4-2-ref-1", "g7-4-2-ref-2"]`.
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-4-2-items.ts` *(تأییدشده: `۱۵۳ / ۱۷۵` خط خام)*
  - **۸ تمرین اصلی مرحله‌بندی‌شده در ۳ قالب بسته (`mcq`, `fill-blank`, `word-order`) با پوشش تست‌های منبع درس ۴ و تمرین‌های سند بالادستی:**
    1. `g7-4-2-q1` (`easy` · `mcq` · `textbook`): تبدیل `That is your father.` به جملهٔ سؤالی ← `Is that your father?` (سایر گزینه‌ها ← `g7-4-2-no-inversion`).
    2. `g7-4-2-q2` (`easy` · `mcq` · `textbook` — خط ۴۱ منبع): کدام پاسخ کوتاه به سؤال `Is that your mother?` درست است؟ ← `Yes, she is.` (`Yes, he is.` / `Yes, it is.` / `Yes, they are.` ← `g7-4-2-noun-instead-of-pronoun-in-short-answer`).
    3. `g7-4-2-q3` (`easy` · `mcq` · `textbook` + **تلهٔ ۳گانهٔ `g7-4-2-contracted-positive-short-answer`** + **کادر استدلال/اطمینان دقیق خط ۹۰۱ سند با `reasoningQuestionFa` و `reasoningChoicesFa`:** «چرا در پاسخ به Is that your mother? از she استفاده کردیم و آن را مخفف نکردیم؟»): انتخاب پاسخ کوتاه مثبتِ کاملاً درست برای `Is that your mother?` ← `Yes, she is.` (`Yes, she's.`, `Yes, my mother's.`, `Yes, her's.`).
    4. `g7-4-2-q4` (`medium` · `mcq` · `textbook` — الگوی صفحه ۷۳ + **تلهٔ ۳گانهٔ `g7-4-2-possessive-reversed`**): انتخاب جفت مالکیت درست ← `Ali's brother / Ali's dog` (`brother's Ali / dog's Ali`, `Alis brother / Alis dog`, `brother Ali's / dog Ali's`).
    5. `g7-4-2-q5` (`medium` · `fill-blank` · `supplementary` — متوسط خط ۸۹۸ سند + **اولویت خطای دستوری بر املایی روی `he's / Yes, he's / Reza is`**): `Is Reza a doctor? — Yes, ___.` ← `["he is"]`.
    6. `g7-4-2-q6` (`medium` · `fill-blank` · `supplementary` — متوسط خط ۸۹۸ سند + **اولویت خطای دستوری بر املایی روی `Saras / Sara / Saras' / dog's Sara` + پذیرش آپاستروف خمیده `Sara’s`**): `This is ___ dog. (سگِ سارا — Sara)` ← `["Sara's"]`.
    7. `g7-4-2-q7` (`hard` · `word-order` · `textbook` — دشوار خط ۸۹۹ سند): مرتب‌سازی `wordBank: ["father", "Is", "your", "that", "?"]` ← `["Is that your father?", "Is that your father"]` (گارد `That is your father?` ← `g7-4-2-no-inversion`).
    8. `g7-4-2-q8` (`hard` · `mcq` · `textbook` — ترکیبی هر سه محور + **کادر استدلال/اطمینان**): انتخاب گفت‌وگوی کاملاً سالم ← `Is that Ali's book? — Yes, it is.` (گزینهٔ ۰ ← `no-inversion`، گزینهٔ ۱ ← `contracted-positive-short-answer`، گزینهٔ ۲ ← `possessive-reversed`).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-4-2-extra-items.ts` *(تأییدشده: `۹۶ / ۱۰۵` خط خام)*
  - **۲ تمرین تقویتی کوتاه (Reinforcement) پس از بازآموزی:**
    - `g7-4-2-ref-1` (`mcq` · `supplementary`): `Is Ali your brother?` ← `Yes, he is.`
    - `g7-4-2-ref-2` (`fill-blank` · `textbook`): `Is that your mother? — Yes, ___.` ← `["she is"]`
  - **۲ تمرین انتقالی (Transfer) پس از پلهٔ ۳:**
    - `g7-4-2-tr-1` (`mcq` · `textbook` — خط ۴۳ منبع درس ۴): `This is Ali ___ book.` ← `'s` (`s'`, `s`, `of` ← `g7-4-2-possessive-reversed`).
    - `g7-4-2-tr-2` (`mcq` · `supplementary`): `Is Amir your brother?` ← `Yes, he is. / No, he isn't.` (مقایسهٔ پاسخ کوتاه مثبت کامل و منفی مخفف).
- [x] **ایجاد:** `src/lib/grammar-practice/topics/g7-4-2.ts` *(تأییدشده: `۱۱۹ / ۱۲۵` خط خام)*
  - متادیتا (`bookId: "grade-7"`, `lessonId: "g7-4-2"`, `lessonNumber: 4`)، پیش‌نیازهای `g7-1-2`، `g7-2-1` و `g7-2-3`.
  - **بررسی تشخیصی ۲سؤالی آغازین** (دقیقاً مطابق خطوط ۸۵۱–۸۵۲ سند بالادستی):
    1. «در جملهٔ That is your father. فعل to be کدام کلمه است؟» ← `is (فعل to be که برای سؤالی کردن به اول جمله می‌آید)`.
    2. «برای مادر تو (your mother) در پاسخ کوتاه از کدام ضمیر فاعلی استفاده می‌کنیم؟» ← `she (ضمیر فاعلی مؤنث: Yes, she is.)`.
  - **۳ مثال عینی منبع (`origin: "textbook"`) + ۳ مثال تکمیلی (`origin: "supplementary"`):**
    - `That is your father. → Is that your father?` / `Is that your mother? — Yes, she is.` / `Ali's brother / Ali's dog / Ali's book` — `textbook`
    - `Is Ali your brother? — Yes, he is. / No, he isn't.` / `Are you a student? — Yes, I am.` / `Sara's sister / Sara's dog` — `supplementary`
  - **مسیر ابهام (`ambiguousFallbackFa`):** راهنمای بازبینی جایگاه `am/is/are` در ابتدای سؤال، تبدیل اسم به ضمیر + فعل کامل در پاسخ کوتاه مثبت، و ترتیب «مالک جاندار + `'s` + شیء/نسبت» بدون برچسب‌گذاری غلط.
  - **پیکربندی تمرین بازیابی ۲بخشی (`retrievalPrompt` — دقیقاً مطابق خط ۹۰۳ سند بالادستی):**
    1. `g7-4-2-ret-question` (`g7-4-2-to-be-question-transform`): سؤالی کردن جملهٔ `This is Ali's brother.` ← `Is this Ali's brother?`.
    2. `g7-4-2-ret-short-answer` (`g7-4-2-positive-short-answer`): نوشتن پاسخ کوتاه مثبت با ضمیر مناسب و بدون مخفف ← `Yes, he is.`.
  - **معیار پایان (`completionRule`):** `{ minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true }` (دقیقاً مطابق خط ۹۰۴ سند بالادستی).
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/topics/grade-7-topics-part2.ts` *(تأییدشده: `۱۳ / ۳۰` خط خام)*
  - افزودن ایمپورت `G7_4_2_TOPIC` و ثبت در `GRADE_7_PART2_TOPICS`.
- [x] **ایجاد:** `src/lib/grammar-practice/__tests__/g7-4-2.test.ts` *(تأییدشده: `۱۷۰ / ۱۸۵` خط خام)*
  - آزمون رجیستری `≥ ۳۸` مبحث و ایزولاسیون `g7-2-3` / `g7-4-1` / `g7-5-1` / `grade-8` / `collocations`، انطباق صفحه ۷۳ و هر ۲ تست منبع L4، **اولویت خطای دستوری بر خطای املایی** (`he's`, `he’s`, `Yes, he's` روی `q5`؛ `Saras`, `Sara`, `Saras'`, `dog's Sara` روی `q6`؛ `she's`, `Sara is` روی `sc1-c2`)، نرمال‌سازی آپاستروف خمیده (`Sara’s`)، مسیر ابهام امن (`"banana"` → `ambiguous`)، خلوص LTR و ۰ بک‌تیک خام، وجود `reasoningQuestionFa` و `reasoningChoicesFa` روی `q3` و `q8`، نشست کامل (تشخیصی، بازآموزی، چرخهٔ ۶مرحله‌ای با گام ۵، بازیابی ۲بخشی) و کنترل سقف خطوط.

**معیار پذیرش قدم ۲:**
- [x] تمام تست‌های واحد پیشین (`۳۷۴` تست) + تست جامع `g7-4-2.test.ts` (`۴` تست — جمع `۳۷۸ / ۳۷۸`) ۱۰۰٪ سبز شوند.
- [x] هیچ فایلی بیش از سقف خود و `۱۹۰` خط خام نداشته باشد، `topics/grade-7-topics.ts` دست‌نخورده بماند (`۱۶ ≤ ۲۰`) و `src/data/grade-7/*`، `src/components/book/grammar/*` و فایل‌های هستهٔ موتور کاملاً دست‌نخورده بمانند.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۲ (تأییدشده ✅ — `2026-12-14`):**
> - **اصلاح حجم فایل حین ممیزی:** در اولین اجرای گارد خودکار خطوط، `g7-4-2-items.ts` (`۱۹۰ > ۱۷۵`) و `g7-4-2.test.ts` (`۱۸۹ > ۱۸۵`) شناسایی و بدون حذف هیچ داده، قاعده یا ادعایی به `۱۵۳ / ۱۷۵` و `۱۷۰ / ۱۸۵` خط فشرده‌سازی شدند.
> - **تعداد خطوط خام نهایی:** `g7-4-2-special-case.ts` = `۹۷ / ۱۲۵`، `g7-4-2-rules.ts` = `۱۲۳ / ۱۵۵`، `g7-4-2-items.ts` = `۱۵۳ / ۱۷۵`، `g7-4-2-extra-items.ts` = `۹۶ / ۱۰۵`، `g7-4-2.ts` = `۱۱۹ / ۱۲۵`، `grade-7-topics-part2.ts` = `۱۳ / ۳۰`، `g7-4-2.test.ts` = `۱۷۰ / ۱۸۵`.
> - **راستی‌آزمایی زبان، ارزیابی و خلوص:** `۰` بک‌تیک خام در کل JSON مبحث، خلوص ۱۰۰٪ LTR در شاخه‌های تصمیم و جداول مقایسه، اولویت `grammar-error` بر `spelling-mistake` برای `he's`، `he’s`، `Saras`، `Sara`، `Saras'`، پذیرش `Sara’s` با آپاستروف خمیده و **`۳۷۸ / ۳۷۸` PASS** با `0` خطای ESLint تأیید شد.

---

### قدم ۳: به‌روزرسانی گارد استور و سقف خطوط پایه هفتم (`Integration Guard`)

**هدف:** بدون هیچ تغییری در کامپوننت‌های UI و بدون دست‌کاری `grammar-studio-upgrade.test.ts`، به‌روزرسانی `grade-7-studio-guard.test.ts` برای قفل‌کردن ثبت `g7-4-2` در کنار `g7-0-1..g7-2-2` (`۹ / ۲۱` مبحث پیاده‌سازی‌شدهٔ پایه هفتم)، استقلال ذخیره‌سازی `practiceProgressByBook["grade-7"]["g7-4-2"]` از مباحث پیشین و سایر پایه‌ها و `completedByBook`، ایزولاسیون `grade-7:g7-2-3`، `grade-7:g7-4-1`، `grade-7:g7-5-1`، `grade-8:g8-0-1` و `collocations:colloc-g-1`، و کنترل خودکار سقف خطوط و خلوص TypeScript برای تمام فایل‌های `g7-4-2`.

**فایل‌های ساخت/ویرایش (با سقف `≤ ۱۹۰` خط):**
- [x] **ویرایش کمینه:** `src/lib/grammar-practice/__tests__/grade-7-studio-guard.test.ts` *(تأییدشده: `۱۴۸ / ۱۷۵` خط خام)*
  - افزودن `"g7-4-2"` به `activeG7` و تأیید ایزولاسیون `g7-2-3`، `g7-4-1`، `g7-5-1`، `grade-8:g8-0-1` و `collocations:colloc-g-1`.
  - آزمون استقلال رکورد `practiceProgressByBook["grade-7"]["g7-4-2"]` از سایر مباحث و `completedByBook["grade-7"]`.
  - افزودن تمام فایل‌های `g7-4-2` به گارد خودکار سقف خطوط خام (`≤ cap && ≤ ۱۹۰`) و نبود ایمپورت `react` / `document` / `window`.

**معیار پذیرش قدم ۳:**
- [x] اجرای هم‌زمان تمام فایل‌های تست واحد (`۳۷۸ / ۳۷۸`) با `۰` شکست.
- [x] اجرای `eslint` روی تمام ۱۳ فایل جدید و ویرایش‌شده با `۰` خطا و `۰` هشدار، بدون تغییر در UI و منابع کتاب.

> **نتیجهٔ ممیزی و راستی‌آزمایی قدم ۳ (تأییدشده ✅ — `2026-12-14`):**
> - **تعداد خطوط خام:** `grade-7-studio-guard.test.ts` = `۱۴۸ / ۱۷۵` خط؛ قفل `grammar-studio-upgrade.test.ts` و سه بشکهٔ قفل‌شدهٔ پایه هفتم حفظ شد.
> - **تست‌های یکپارچه و لینتر:** اجرای هم‌زمان `src/lib/grammar-studio-upgrade.test.ts` و تمام `src/lib/grammar-practice/__tests__/*.test.ts` با نتیجهٔ **`۳۷۸ / ۳۷۸` PASS (`۰` FAIL)** و `eslint` روی هر ۱۳ فایل ایجاد/ویرایش‌شده با **`۰` خطا و `۰` هشدار** تأیید شد.

---

### قدم ۴: یکپارچه‌سازی نهایی، ممیزی مرورگر زنده و بستن دروازه‌های کیفیت (`QA & Verification`)

**هدف:** راستی‌آزمایی سرتاسری مبحث `grade-7:g7-4-2` در مرورگر واقعی کرومیوم (دسکتاپ `1440×900` تم روشن/تیره و موبایل `390×844`)، اطمینان از کارکرد دقیق بازآموزی ۳شاخه‌ای خالص LTR، کادر «بررسی اختیاری استدلال و اطمینان» روی `q3` و `q8`، اولویت خطای دستوری بر املایی در جای‌خالی (`he's` روی `q5` و `Saras` روی `q6`)، پذیرش آپاستروف خمیده (`Sara’s`)، مرتب‌سازی `Is that your father?` روی `q7`، چرخهٔ ۶مرحله‌ای مورد ویژه (شامل تحریک عمدی گام ۵)، بازیابی ۲بخشی (`Is this Ali's brother?` + `Yes, he is.` با `۶ / ۶` تیک سبز)، ماندگاری پیشرفت پس از Reload (`تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`) و ایزوله‌ماندن کامل `g7-2-3` و `g7-4-1`، سپس تیک‌زدن سند جامع و ثبت گزارش‌های ممیزی.

**چک‌لیست راستی‌آزمایی و ممیزی نهایی:**
- [x] **تست‌های خودکار کامل و کنترل خطوط:**
  - [x] اجرای هم‌زمان تمام تست‌های واحد در `src/lib/grammar-studio-upgrade.test.ts` و `src/lib/grammar-practice/__tests__/*.test.ts` (`۳۷۸ / ۳۷۸` PASS).
  - [x] تأیید سقف `≤ cap && ≤ ۱۹۰` خط خام برای تمام ۱۳ فایل جدید/ویرایش‌شده و دست‌نخوردگی کامل `src/data/grade-7/*` و `src/components/book/grammar/*`.
  - [x] اجرای `eslint` روی هر ۱۳ فایل با `۰` خطا و `۰` هشدار.
- [x] **ممیزی زنده در مرورگر Chromium (دسکتاپ `1440×900` تم روشن و تیره + موبایل `390×844`):**
  - [x] ورود به `/?book=grade-7&view=grammar` ← تأیید شمارنده‌های آغازین `تمرین: ۰/۲۱` و `مطالعه: ۰/۲۱` و ایزوله‌بودن کامل `g7-2-3` و `g7-4-1` (`0` پنل تمرین).
  - [x] انتخاب `g7-4-2` (`سوالی کردن، پاسخ کوتاه و مالکیت با 's`) و عبور کامل از `[data-grammar-practice-panel="g7-4-2"]`:
    - بررسی تشخیصی ۲سؤالی (`is` و `she`) ← ورود به تمرین‌ها.
    - حل `q1` (`Is that your father?`)، `q2` (`Yes, she is.`)، `q3` (`Yes, she is.` + تأیید نمایش **کادر «بررسی اختیاری استدلال و اطمینان»**)، تحریک **کارت بازآموزی** با ۲ خطای پیاپی روی `q4` ← تکمیل `ref-1` (`Yes, he is.`) و `ref-2` (`she is`) ← حل `q5` (خطای عمدی `he's` تأییدشده به‌عنوان خطای دستوری، سپس `he is`) ← حل `q6` (خطای عمدی `Saras` تأییدشده به‌عنوان خطای دستوری، سپس پذیرش آپاستروف خمیده `Sara’s`) ← حل `q7` (چیدمان `Is that your father?`) و `q8` (`Is that Ali's book? — Yes, it is.` + تأیید کادر استدلال/اطمینان).
    - عبور از چرخهٔ ۶مرحله‌ای مورد ویژه (خطای عمدی `Yes, he's.` در گام ۴ ← فعال‌سازی گام ۵ `راهنمای متمرکز روی شرط ویژه` ← اصلاح `Yes, he is.` ← تکمیل `sc1-c1` با `Yes, I am.` و `sc1-c2` با `she is`).
    - نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` و بررسی آفلاین بازیابی ۲بخشی (`۶ / ۶` تیک سبز و `۰` هشدار زرد برای `Is this Ali's brother?` و `Yes, he is.`).
    - بارگذاری مجدد صفحه و تأیید ماندگاری `تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`، برچسب `تسلط در تمرین` روی `g7-4-2` و ایزوله‌ماندن `g7-2-3` و `g7-4-1`.
  - [x] بازبینی بصری ۴ اسکرین‌شات (دسکتاپ روشن بازآموزی، دسکتاپ روشن پایان، دسکتاپ تیره پایان، موبایل `390×844`): خوانایی کامل فارسی RTL و انگلیسی خالص LTR (بدون بک‌تیک خام)، `0px` سرریز افقی و `0` خطای کنسول/صفحه (و پاک‌سازی کامل `.qa-tmp`).
- [x] **به‌روزرسانی وضعیت پوشش:**
  - [x] تیک زدن ردیف `g7-4-2` در [`../../grammar-teaching-system-master-plan.md`](../../grammar-teaching-system-master-plan.md) (خط ۸۲) با وضعیت `تمرین و بازخورد اضافه شد`.
  - [x] ثبت گزارش کامل ممیزی زیر هر قدم انجام‌شده در همین نقشهٔ راه.

> **نتیجهٔ ممیزی و راستی‌آزمایی نهایی قدم ۴ (تأییدشده ✅ — `2026-12-14`):**
> - **ممیزی زندهٔ کرومیوم روی `http://127.0.0.1:3000/?book=grade-7&view=grammar`:**
>   - وضعیت آغازین: `تمرین: ۰/۲۱`، `مطالعه: ۰/۲۱` و ایزولاسیون کامل `g7-2-3` و `g7-4-1` (`0` پنل تمرین).
>   - چرخهٔ کامل `[data-grammar-practice-panel="g7-4-2"]`: تشخیصی ۲سؤالی (`is`، `she`) ← `q1..q3` (تأیید کادر «بررسی اختیاری استدلال و اطمینان» روی `q3`) ← فعال‌سازی **کارت بازآموزی ۳شاخه‌ای خالص LTR** و حل `ref-1` (`Yes, he is.`) و `ref-2` (`she is`) ← خطای عمدی `he's` در `q5` و `Saras` در `q6` (هر دو `grammar-error` نه خطای املایی) و پذیرش آپاستروف خمیده `Sara’s` ← چیدمان `Is that your father?` در `q7` ← `q8` به همراه کادر استدلال/اطمینان.
>   - چرخهٔ ۶مرحله‌ای مورد ویژه: خطای عمدی `Yes, he's.` در گام ۴ ← فعال‌سازی گام ۵ (`راهنمای متمرکز روی شرط ویژه`) ← اصلاح `Yes, he is.` ← تکمیل `sc1-c1` (`Yes, I am.`) و `sc1-c2` (`she is`).
>   - پایان و بازیابی ۲بخشی: نمایش بنر `تمرین این مبحث با موفقیت گذرانده شد` (`پاسخ‌های درست: ۹ تمرین · تنوع قالب‌ها: ۳ قالب · چرخهٔ مورد ویژه گذرانده شد`) و **`۶ / ۶` چک سبز** (`۰` هشدار زرد) برای `Is this Ali's brother?` و `Yes, he is.`.
>   - ماندگاری پس از Reload: `تمرین: ۱/۲۱` مستقل از `مطالعه: ۰/۲۱`، برچسب `تسلط در تمرین` روی `g7-4-2` و ایزوله‌ماندن `g7-2-3` و `g7-4-1` (`0` پنل تمرین).
> - **بازبینی بصری و بهداشت محیط:** هر ۴ اسکرین‌شات (بازآموزی روشن، پایان روشن، پایان تیره و موبایل `390×844`) بررسی بصری شد؛ **`0` خطای کنسول**، **`0` خطای صفحه**، **`0` بک‌تیک خام** و **`0px` سرریز افقی** در دسکتاپ و موبایل تأیید و پوشهٔ موقت `.qa-tmp` به‌طور کامل پاک‌سازی شد.
> - **سند جامع:** ردیف `g7-4-2` (خط ۸۲) در `grammar-teaching-system-master-plan.md` تیک زده شده است (`تمرین و بازخورد اضافه شد`).
