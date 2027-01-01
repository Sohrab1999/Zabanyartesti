# ممیزی فنی و نقشهٔ راه ارتقای نسل دوم بازی «وردل ویژن» (`wordle`)

| شاخص | مقدار |
| :--- | :--- |
| **وضعیت کلی (Overall Status)** | **نیازمند اصلاح بحرانی پیش از لانچ (At Risk — ۳ باگ P0 فعال در پروداکشن)** |
| **تعداد یافته‌های بحرانی (P0 — Critical)** | **۳** (`BUG-001`, `BUG-002`, `BUG-003`) |
| **تعداد یافته‌های بالا (P1 — High)** | **۹** (`BUG-004`..`BUG-008`, `UIUX-001`..`UIUX-003`, `ARCH-001`) |
| **تعداد یافته‌های متوسط (P2 — Medium)** | **۱۲** (`ARCH-002`..`ARCH-004`, `QUAL-001`, `QUAL-002`, `UIUX-004`, `UIUX-005`, `PERF-001`..`PERF-003`, `SEC-001`, `MISS-001`) |
| **تعداد یافته‌های پایین (P3 — Low)** | **۴** (`QUAL-003`, `UIUX-006`, `PERF-004`, `MISS-002`) |
| **فرصت‌های رشد محصولی (جدا از باگ‌ها)** | **۵** (`GROW-001`..`GROW-005`) |
| **تعداد فازهای اجرایی (Number of Phases)** | **۷ فاز** (فاز ۰ تا فاز ۶ — مجموع ۲۰ تسک چک‌باکسی `TASK-001` تا `TASK-020`) |
| **پیچیدگی کلی اجرا (Overall Complexity)** | **L (Large)** — ارتقای تدریجی و ماژولار بدون بازنویسی کامل، با حفظ قید سخت `≤190` خط برای فایل‌های `wordle/` |

---

## ۱. نام قابلیت (Feature Name)

**بازی آموزشی «وردل ویژن» (`WordleGame` — حدس واژهٔ ۴ تا ۶ حرفی روزانه و بی‌نهایت)** — ماژول `src/components/book/games/wordle/`

---

## ۲. تاریخ ممیزی (Audit Date)

`2026-12-04` (۱۴ آذر ۱۴۰۵)

---

## ۳. دامنهٔ ممیزی (Audit Scope)

- **دلیل انتخاب این ماژول به‌عنوان قدم بعدی:** پس از تکمیل ۱۰۰٪ ممیزی و پیاده‌سازی نقشهٔ راه `crossword-audit-and-roadmap.md`، ماژول `wordle/` بلافاصله بازی بعدی در کاتالوگ `src/components/book/games/hub/catalog.ts` (ردیف بعد از `crossword`) و فاز ۵ نقشهٔ جامع ۱۵ بازی است که تاکنون ممیزی عمیق و نقشهٔ راه اختصاصی نداشته است.
- **ماژول هدف:** کل دایرکتوری `src/components/book/games/wordle/` شامل ۱۴ فایل (`1,575` خط کد، تست و مستندات).
- **وابستگی‌های مستقیم بررسی‌شده برای ردیابی جریان داده و قراردادها:**
  - `src/components/book/games/shared.ts` (ثبت Attempt، رکوردها، صف آفلاین و گیمیفیکیشن)
  - `src/components/book/games/kit/result-screen.tsx` (صفحهٔ نتیجه، کانفتی و اشتراک کارت)
  - `src/components/book/games/kit/game-shell.tsx` و `src/components/book/games/kit/hint-coach.tsx` (قاب بازی و مربی راهنما)
  - `src/components/book/games/kit/smart-pick.ts` (اولویت‌دهی SRS واژگان ضعیف)
  - `src/app/globals.css` (کلاس‌های انیمیشن `.flip-scene`، `.flip-inner`، `.match-shake`)
  - `src/components/book/games/games-architecture-audit.test.ts` و `src/lib/launch-readiness-v28-audit.test.ts` (قوانین ممیزی خودکار سقف خط، قاعدهٔ `O4` و قرارداد تغییر کتاب)
- **شفاف‌سازی پلتفرم (محدودیت مهم مبتنی بر واقعیت مخزن):**
  - با وجود قالب اندروید/کاتلین در دستورالعمل ممیزی، این مخزن یک **اپلیکیشن وب/PWA مبتنی بر Next.js 16، React 19، TypeScript و Tailwind CSS** با ذخیره‌سازی محلی `localStorage` و صف آفلاین `/api/attempts` است و هیچ فایل `.kt`، `Jetpack Compose`، `Room` یا `Gradle` در پروژه وجود ندارد.
  - مطابق اصل مستندنگاری صادقانه، هیچ فایل، کلاس یا ابزار اندرویدی جعل نشده است؛ تمامی محورهای معماری، چرخهٔ حیات، یکپارچگی داده و رفتار آفلاین، UI/UX، دسترس‌پذیری RTL/LTR، عملکرد، امنیت و تست بر مبنای **کد واقعی TypeScript/React/Next.js و اجرای زنده در کرومیوم** ممیزی شده‌اند.

---

## ۴. شواهد بررسی‌شده (Evidence Inspected)

1. **بازرسی کامل کد منبع (۱۴ از ۱۴ فایل ماژول `wordle/`):**
   - `README.md` (۳۹ خط)، `types.ts` (۴۵ خط)، `constants.ts` (۲۷ خط)، `helpers.ts` (۹۳ خط)، `daily-store.ts` (۷۰ خط)، `index.tsx` (۱۰۱ خط)، `use-wordle-game.ts` (۱۷۵ خط)، `use-wordle-actions.ts` (۱۷۹ خط)، `setup-panel.tsx` (۱۵۴ خط)، `playing-view.tsx` (۱۴۵ خط)، `wordle-keyboard.tsx` (۷۵ خط)، `done-view.tsx` (۱۵۱ خط)، `daily-chip.tsx` (۱۶۲ خط)، `wordle.test.ts` (۹۰ خط).
2. **بازرسی ماژول‌های وابسته و مستندات پروژه:**
   - `shared.ts`، `kit/result-screen.tsx`، `kit/game-shell.tsx`، `kit/hint-coach.tsx`، `kit/smart-pick.ts`، `hub/catalog.ts`، `games-architecture-audit.test.ts`، `launch-readiness-v28-audit.test.ts`، `globals.css`.
   - دایرکتوری `/docs/` (`docs/games-roadmap.md`، `docs/fullscreen-roadmap.md`، `docs/refactor-roadmap-2.md`) و `/نقشه راه ها/` (`نقشه-راه-جامع-ممیزی-و-ارتقای-نسل-جدید-۱۵-بازی-آموزشی.md`، `crossword-audit-and-roadmap.md`).
3. **اجرای آزمون واحد موجود:**
   - اجرای `npx --yes tsx --test src/components/book/games/wordle/wordle.test.ts`: نتیجه **`8/8 PASS`** در ۳ سوئیت (اما ۱ سوئیت متعلق به `sentence-builder` است و هیچ تستی برای `daily-store.ts`، استریک، حالت روزانه، کیبورد یا قراردادها وجود ندارد).
4. **بازرسی زنده در مرورگر کرومیوم (`playwright-cli`, دسکتاپ `1440×900` و موبایل `390×844`):**
   - اسکرین‌شات‌های واقعی بررسی‌شده: `.playwright-cli/audit-wordle-setup-desktop.png`، `.playwright-cli/audit-wordle-playing-desktop.png`، `.playwright-cli/audit-wordle-playing-mobile.png`، `.playwright-cli/audit-wordle-done-mobile.png`.
   - سنجش‌های زندهٔ DOM و `localStorage` (`Errors: 0, Warnings: 0`):
     - اثبات زندهٔ نشت کیبورد سراسری به ورودی جست‌وجو (`kbBleedConfirmed: true` — تایپ `"abc"` درون جست‌وجوی سراسری حروف `A B C` را وارد گرید وردل کرد).
     - اثبات زندهٔ نمایش زمان جعلی `۰:۰۰` در بازبینی نتیجهٔ روزانه (`showsZeroTime: true`).
     - اثبات زندهٔ نمایش استریک منقضی‌شده از ماه‌ها قبل (`showsStaleStreak9FromJan: true` با تاریخ `2026-01-01`).
     - اثبات نبود دکمهٔ تلفظ در `DoneView` (`hasSpeakButton: 0`)، نبود `WordleDailyChip` در هاب (`hubHasDailyChip: false`)، نبود نقش‌های ARIA Grid (`gridRole: null`, `gridAriaRows: 0`)، ۵ متن زیر `12px` در Setup (`tinyTextCount: 5`)، و افتادن ردیف‌های ۲ و ۳ کیبورد زیر لبهٔ نمایشگر موبایل `390×844` پس از ظاهر شدن سرنخ حدس سوم (`scrollHeight: 1250`, `tileW: 68`, `minKbW: 31`, `narrowKeysUnder36px: 17`).

---

## ۵. نقشهٔ پیاده‌سازی فعلی (Current Implementation Map)

| فایل (`src/components/book/games/wordle/`) | خطوط واقعی | ادعای `README.md` | مسئولیت واقعی در کد فعلی | وضعیت حجم (`≤190`) |
| :--- | :---: | :---: | :--- | :---: |
| `index.tsx` | **۱۰۱** | ~۶۸۵ (منسوخ) | ارکستراتور ۴ حالته (`DailyDoneView` / `PlayingView` / `InfiniteDoneView` / `SetupPanel`) | ایمن |
| `use-wordle-game.ts` | **۱۷۵** | درج‌نشده | هوک وضعیت، فیلتر استخر ۴/۵/۶، انتخاب واژهٔ روزانه، `useSyncExternalStore`، `keyStatus` و توقف | نزدیک سقف (`175/190`) |
| `use-wordle-actions.ts` | **۱۷۹** | درج‌نشده | `finishGame`، `submitGuess`، انیمیشن فلیپ پله‌ای، `startDaily`/`startInfinite` و شنوندهٔ سراسری `keydown` | نزدیک سقف (`179/190`) |
| `setup-panel.tsx` | **۱۵۴** | ~۲۶۲ (منسوخ) | `TUTORIAL_STEPS`، انتخاب حالت روزانه/بی‌نهایت، انتخاب طول ۴/۵/۶، نمایش آمار استخر و دکمهٔ شروع | ایمن |
| `playing-view.tsx` | **۱۴۵** | ~۲۹۳ (منسوخ) | `GameShell`، سرنخ تصویری/معنی بعد از حدس سوم، گرید ۶×N بدون ARIA Grid و اورلی توقف | ایمن |
| `wordle-keyboard.tsx` | **۷۵** | درج‌نشده | کیبورد QWERTY لمسی با رنگ‌بندی حکم حروف و متن راهنما | ایمن |
| `done-view.tsx` | **۱۵۱** | ~۲۳۵ (منسوخ) | `WordSummaryCard`، `DailyDoneView` و `InfiniteDoneView` (با تکرار کد و بدون `<SpeakButton>`) | ایمن |
| `daily-chip.tsx` | **۱۶۲** | درج‌نشده | **کد یتیم/مرده (۰ ایمپورت در کل پروژه)** — نوار وضعیت روزانه برای هاب | ایمن (مرده) |
| `helpers.ts` | **۹۳** | ~۹۲ | `todayKey`، `shiftDate`، `hashStr` (djb2)، `judgeVerdicts`، نگاشت رنگ/متن، `KEY_ROWS` و `starsFor` | ایمن |
| `daily-store.ts` | **۷۰** | ~۶۹ | خواندن/نوشتن `visionone:wordle-daily:{bookId}` و `visionone:wordle-streak:{bookId}` | ایمن |
| `types.ts` | **۴۵** | ~۴۴ | ۹ تایپ و اینترفیس (`Phase`, `Mode`, `WordLevel`, `Verdict`, `DailyState`, `DailyStreakState`, `MetaSnapshot`) | ایمن |
| `constants.ts` | **۲۷** | ~۲۶ | ثابت‌های `GAME_KEY`، `WORD_LEN`، `MAX_ROWS`، زمان‌های فلیپ، `MIN_POOL`، `LEVELS` و `WORD_RE` | ایمن |
| `wordle.test.ts` | **۹۰** | درج‌نشده | ۷ تست روی `helpers.ts` + ۱ تست نامربوط متعلق به `sentence-builder/engine.ts` | ایمن |
| `README.md` | **۳۹** | — | مستندات بازآرایی قدیمی با اعداد و فهرست فایل‌های منسوخ | منسوخ |

---

## ۶. خلاصهٔ مدیریتی (Executive Summary)

بازی «وردل ویژن» در بازآرایی قبلی (فاز ۵ نقشهٔ ۱۵ بازی) به ۱۴ فایل زیر ۱۹۰ خط تفکیک شده و هستهٔ داوری دوگذرهٔ آن (`judgeVerdicts`) با پشتیبانی از حروف تکراری و واژه‌های ۴/۵/۶ حرفی به‌درستی کار می‌کند. با این حال، ممیزی عمیق کد و اجرای زنده در کرومیوم **سه باگ بحرانی (P0)** و **نه ایراد مهم (P1)** را آشکار کرد که صحت ثبت رکورد و استریک، چرخهٔ حیات حالت روزانه، تجربهٔ تایپ، و کارایی موبایل را به‌طور جدی مختل می‌کنند:

1. **خطر دائمی از دست رفتن استریک، XP و Attempt هنگام خروج/رفرش حین فلیپ (`BUG-001`):** وضعیت نهایی `"won"`/`"lost"` بلافاصله در `localStorage` ثبت می‌شود اما `finishGame` ۱.۴۵ ثانیه بعد در `setTimeout` اجرا می‌گردد؛ خروج یا رفرش در این بازه، کاربر را بدون ثبت استریک/Attempt/SRS تا فردا قفل می‌کند.
2. **دور زدن `startDaily()` هنگام بازگشت به بازی روزانه (`BUG-002`):** بازگشت به بازی روزانهٔ نیمه‌کاره یا تمام‌شده مستقیماً بدون فراخوانی `startDaily()` وارد `PlayingView` یا `DailyDoneView` می‌شود؛ نتیجه این است که `startedAt` و `sessionRef` خالی می‌مانند (ثبت زمان جعلی `0:01` و از بین رفتن تله‌متری) و در بازبینی نتیجهٔ روزانه همیشه `زمان: ۰:۰۰` نمایش داده می‌شود.
3. **نشت کیبورد سراسری به مودال جست‌وجو (`BUG-003`):** تایپ در کادر جست‌وجوی سراسری (`Ctrl+K`) هم‌زمان حروف را وارد خانه‌های جدول وردل می‌کند (تأییدشده در کرومیوم زنده).
4. **شکست چیدمان تک‌صفحه‌ای موبایل و اسپویل واژهٔ روزانه در اشتراک‌گذاری (`UIUX-001`, `UIUX-005`):** در موبایل `390×844` کاشی‌های `68px` همراه با کارت سرنخ حدس سوم باعث می‌شوند ردیف‌های ۲ و ۳ کیبورد به زیر صفحه و پشت نوار ناوبری پایین بروند؛ همچنین اشتراک نتیجه در `DailyDoneView` پاسخ امروز را در عنوان تصویر لو می‌دهد و دکمهٔ کپی الگوی رنگی بدون اسپویل وجود ندارد.

---

## ۷. ارزیابی کلی (Overall Assessment)

| بُعد ارزیابی | امتیاز (از ۵) | وضعیت | خلاصهٔ ارزیابی |
| :--- | :---: | :---: | :--- |
| **درستی عملکردی (Correctness)** | **۲.۰ / ۵** | بحرانی | مسابقه زمانی فلیپ/ثبت روزانه، دور زدن `startDaily`، استریک منقضی‌شده، نشت کیبورد، سیم‌کشی مردهٔ `HintCoach` و عبور از نیمه‌شب |
| **معماری و تفکیک لایه‌ها** | **۳.۰ / ۵** | متوسط | فایل‌ها زیر ۱۹۰ خط هستند اما موتور خالص جدا نشده، `daily-chip.tsx` کد یتیم است و `README.md` منسوخ شده |
| **UI/UX و موبایل (RTL/LTR)** | **۲.۵ / ۵** | نیازمند اصلاح | قطع‌شدن کیبورد در موبایل `390×844`، نبود ARIA Grid، نبود `<SpeakButton>`، اسپویل واژه در اشتراک روزانه و متون `<12px` |
| **عملکرد و پایداری (Performance)** | **۳.۰ / ۵** | متوسط | بازمحاسبهٔ `judgeVerdicts` و رندر مجدد ۲۸ کلید روی هر حرف تایپ‌شده؛ نبود کش اسنپ‌شات و نبود گارد کاهش حرکت |
| **امنیت و یکپارچگی داده** | **۲.۵ / ۵** | نیازمند اصلاح | نبود نرمال‌سازی حروف در `loadDailyState`، نبود اعتبارسنجی عددی/تاریخی `loadDailyStreak` و ذخیره نشدن مدت زمان روزانه |
| **پوشش آزمون (Testing)** | **۱.۵ / ۵** | ضعیف | تنها ۷ تست روی `helpers.ts` + ۱ تست نامربوط از `sentence-builder`؛ صفر تست روی استور روزانه، استریک و قراردادها |

---

## ۸. باگ‌های تأییدشده (Confirmed Bugs)

### `BUG-001` — مسابقه زمانی بین ثبت وضعیت نهایی روزانه و اجرای `finishGame` (از دست رفتن دائمی استریک و Attempt)
- **Severity:** `P0 — Critical` | **Category:** Data Integrity / Lifecycle | **Complexity:** `M`
- **Affected files:** `src/components/book/games/wordle/use-wordle-actions.ts` (خطوط `115–121`)، `src/components/book/games/wordle/daily-store.ts` (خطوط `14–39`)، `src/components/book/games/wordle/use-wordle-game.ts` (خطوط `77–84, 146–155`)
- **Evidence:** در `submitGuess`، خط `115` بلافاصله `writeDailyState(activeBookId, { date: todayKey(), guesses: nextCommitted, status: finished ? (win ? "won" : "lost") : "playing" })` را در `localStorage` می‌نویسد، اما `finishGame` (که `saveAttempt`، `recordSRS`، `saveDailyStreak`، `saveBest`، `bumpPlays`، `touchStreak` و `recordStudySession` را صدا می‌زند) داخل `setTimeout(..., FLIP_STAGGER_MS * activeLen + FLIP_SETTLE_MS)` (`1,450ms` بعد) قرار دارد. خروج، تغییر کتاب یا رفرش در این `1.45s` تایمر را در cleanup پاک می‌کند (`use-wordle-game.ts:148, 154`) در حالی که روزانه دیگر به صورت دائمی `won`/`lost` شده است.
- **Explanation:** دانش‌آموز پس از حدس درست یا آخرین حدس، اگر بلافاصله صفحه را ببندد یا برگردد، استریک روزانه‌اش افزایش نمی‌یابد (و روز بعد زنجیره‌اش می‌شکند)، هیچ XP یا Attempt ثبت نمی‌شود، واژهٔ باخته‌شده به SRS نمی‌رود و دیگر هیچ راهی برای اجرای دوبارهٔ `finishGame` ندارد.
- **Recommended solution:** ثبت فیلد idempotent مانند `finalized?: boolean` و `durationSecs?: number` در `DailyState` و اجرای تراکنش داده‌ای (`saveAttempt`/`recordSRS`/`saveDailyStreak`/`saveBest`/`bumpPlays`) به‌صورت فوری و همگام (یا بلافاصله با گارد `finalized` هنگام بازگشت)، و موکول کردن صرفاً بازخوردهای بصری/صوتی (`toast`, `speak`, نمایش `DoneView`) به پایان انیمیشن فلیپ.
- **Dependencies:** `TASK-001`

### `BUG-002` — دور زدن `startDaily()` هنگام بازگشت به بازی روزانهٔ نیمه‌کاره یا تمام‌شده (ثبت زمان جعلی `0:01` و نمایش `۰:۰۰`)
- **Severity:** `P0 — Critical` | **Category:** Lifecycle / Data Integrity | **Complexity:** `M`
- **Affected files:** `src/components/book/games/wordle/use-wordle-game.ts` (خطوط `26, 30, 107–111`)، `src/components/book/games/wordle/use-wordle-actions.ts` (خطوط `62–65, 127–135`)، `src/components/book/games/wordle/daily-store.ts` (خطوط `14–39`)، `src/components/book/games/wordle/done-view.tsx` (خط `92`)
- **Evidence:** وضعیت اولیهٔ `mode` برابر `"daily"` و `dailyClosed` برابر `false` است؛ بنابراین به‌محض وجود `dailyToday`، `dailyLive` روی mount برابر `true` می‌شود و صفحهٔ `SetupPanel` و تابع `startDaily()` کاملاً دور زده می‌شوند. در کرومیوم زنده با بازبینی بازی روزانهٔ حل‌شده، `showsZeroTime: true` (`۰:۰۰`) تأیید شد. در حالت نیمه‌کاره نیز `startedAt.current === 0` و `sessionRef.current === null` باقی می‌ماند و هنگام اتمام، خط `63` مقدار `Date.now()` را جایگزین کرده و مدت زمان جعلی `1` ثانیه (`0:01`) ثبت می‌کند.
- **Explanation:** کاربر با باز کردن دوبارهٔ وردل نه می‌تواند مستقیماً حالت بی‌نهایت را در Setup انتخاب کند و نه زمان و تله‌متری واقعی بازی روزانهٔ نیمه‌کاره‌اش ثبت می‌شود؛ ضمن آنکه در بازبینی نتیجهٔ امروز، زمان همیشه `۰:۰۰` است.
- **Recommended solution:** مقدار اولیهٔ `dailyClosed` را `true` قرار دهید (تا کاربر همیشه از `SetupPanel` وارد شود و با دکمهٔ «ادامهٔ بازی امروز» یا «نمایش نتیجهٔ امروز» عمداً `startDaily()` را صدا بزند)، و در `DailyState` فیلدهای `elapsedSecs?: number` (ذخیرهٔ تجمعی هنگام خروج/پیشرفت) و `durationSecs?: number` (زمان نهایی دور) را ذخیره و در `DailyDoneView` نمایش دهید.
- **Dependencies:** `TASK-001`

### `BUG-003` — نشت شنوندهٔ سراسری کیبورد به کادرهای ورودی و دیالوگ‌ها (`Global Keydown Bleed`)
- **Severity:** `P0 — Critical` | **Category:** Input / Correctness | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/use-wordle-actions.ts` (خطوط `165–175`)
- **Evidence:** شنوندهٔ `window.addEventListener("keydown", onKey)` تنها `!playingActive || paused || exitAsk` را چک می‌کند و هیچ گاردی روی `e.target` (`INPUT`/`TEXTAREA`/`SELECT`/`isContentEditable`)، `tutorialOpen`، وجود مودال باز (`[role="dialog"]`) یا `e.repeat` ندارد. در کرومیوم زنده با باز کردن جست‌وجوی سراسری و تایپ `"abc"`، حروف `A B C` وارد جدول وردل شدند (`kbBleedConfirmed: true`).
- **Explanation:** هر زمان کاربر در حین بازی وردل جست‌وجوی سراسری (`Ctrl+K`)، فرم نام یا دیالوگ راهنما را باز کند، تایپ کردن یا زدن `Enter`/`Backspace` هم‌زمان وضعیت بازی را خراب و حدس ناخواسته ارسال می‌کند.
- **Recommended solution:** افزودن گارد کامل به شنوندهٔ کیبورد: رد رویداد وقتی `tutorialOpen` فعال است، `e.target` داخل عنصر قابل‌ویرایش (`INPUT`/`TEXTAREA`/`SELECT`/`isContentEditable`) یا داخل `[role="dialog"]` است، و نادیده گرفتن `e.repeat` برای کلید `Enter`.
- **Dependencies:** None

### `BUG-004` — نمایش استریک منقضی‌شده و ریست نشدن استریک پس از باخت روزانه
- **Severity:** `P1 — High` | **Category:** Correctness / Business Logic | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/done-view.tsx` (خطوط `83, 128`)، `src/components/book/games/wordle/playing-view.tsx` (خطوط `56–60`)، `src/components/book/games/wordle/use-wordle-actions.ts` (خطوط `83–98`)، `src/components/book/games/wordle/daily-chip.tsx` (خطوط `68–71`)
- **Evidence:** در هر سه کامپوننت، `meta.streak?.streak` بدون بررسی تاریخ `meta.streak.date` نمایش داده می‌شود. در کرومیوم زنده با تزریق `{ date: "2026-01-01", streak: 9 }` (۱۱ ماه قبل)، `DailyDoneView` عبارت `۹ روز` را نشان داد (`showsStaleStreak9FromJan: true`). همچنین هنگام باخت روزانه (`!win`)، `saveDailyStreak` صفر نمی‌شود.
- **Explanation:** کاربر با وجود شکستن زنجیره در هفته‌های قبل یا باختن واژهٔ امروز، همچنان عدد استریک قدیمی را به‌عنوان «زنجیرهٔ برد فعلی» می‌بیند که اعتماد به آمار بازی را از بین می‌برد.
- **Recommended solution:** تعریف تابع خالص `resolveActiveStreak(streak, today, dailyTodayStatus)` که فقط زمانی زنجیره را فعال می‌داند که `streak.date === today` (در صورت برد امروز) یا `streak.date === shiftDate(today, -1)` (در صورتی که امروز هنوز باخت ثبت نشده باشد)، و صفر کردن استریک جاری هنگام باخت روزانه (با حفظ رکورد تاریخی `dailyBest`).
- **Dependencies:** `TASK-002`

### `BUG-005` — ناهماهنگی تاریخ هنگام عبور از نیمه‌شب (`Midnight Rollover Desync`)
- **Severity:** `P1 — High` | **Category:** Data Integrity / Edge Case | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/use-wordle-game.ts` (خطوط `62–65, 77–84`)، `src/components/book/games/wordle/use-wordle-actions.ts` (خطوط `83, 115, 132`)
- **Evidence:** `todayKey()` داخل `useMemo` با وابستگی `[poolsByLen, activeBookId]` خوانده می‌شود و هرگز هنگام تغییر روز (`23:59` → `00:00`) به‌روز نمی‌شود، اما `submitGuess` در خط `115` مجدداً `todayKey()` زنده را می‌خواند.
- **Explanation:** اگر تب بازی از شب قبل باز مانده باشد و کاربر پس از نیمه‌شب حدس بزند، پاسخ جدول متعلق به دیروز است اما حدس‌ها زیر تاریخ امروز در `localStorage` ذخیره می‌شوند و جدول روزانهٔ امروز را فاسد می‌کنند.
- **Recommended solution:** نگهداری `activeDayKey` در state (همگام‌سازی‌شده در `visibilitychange`/`focus` و قفل‌شده به `roundDateRef` هنگام شروع دور روزانه) تا `dailyAnswer`، `dailyToday` و `writeDailyState` همواره روی یک تاریخ یکسان عمل کنند.
- **Dependencies:** `TASK-002`

### `BUG-006` — نبود نرمال‌سازی حروف در `loadDailyState` و اعتبارسنجی ناقص `loadDailyStreak`
- **Severity:** `P1 — High` | **Category:** Data Integrity / Validation | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/daily-store.ts` (خطوط `24–39, 50–60`)
- **Evidence:** خط `33` با `WORD_RE.test(g)` (`/^[a-zA-Z]{5}$/`) حروف بزرگ را می‌پذیرد اما `.toLowerCase()` نمی‌زند؛ بنابراین مقایسهٔ حساس‌به‌حروف در `judgeVerdicts` و `g === dailyAnswer` شکست می‌خورد. همچنین خط `55` صرفاً `typeof p.date === "string" && typeof p.streak === "number"` را بررسی می‌کند و مقادیر `NaN`، `Infinity`، اعشاری، منفی یا تاریخ غیرمعتبر را رد نمی‌کند.
- **Explanation:** هر دادهٔ قدیمی، همگام‌سازی‌شده یا ویرایش‌شده با حروف بزرگ یا عدد نامعتبر می‌تواند رنگ‌بندی گرید، تشخیص برد یا نمایش استریک را بی‌صدا خراب کند.
- **Recommended solution:** اعمال `.toLowerCase()` روی هر حدس در `loadDailyState`، اعتبارسنجی تاریخ با `/^\d{4}-\d{2}-\d{2}$/` و بررسی `Number.isInteger(p.streak) && p.streak >= 0 && p.streak <= 10000` در `loadDailyStreak`.
- **Dependencies:** None

### `BUG-007` — سیم‌کشی مرده و غیرقابل‌دسترس `useHintCoach` در کل ماژول
- **Severity:** `P1 — High` | **Category:** Dead Integration / Bug | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/use-wordle-game.ts` (خطوط `41–42`)، `src/components/book/games/wordle/use-wordle-actions.ts` (خطوط `95, 131, 148`)، `src/components/book/games/wordle/playing-view.tsx` (خط `132`)، `src/components/book/games/kit/hint-coach.tsx` (خط `39`)
- **Evidence:** `useHintCoach` پس از `HINT_EVERY = 3` خطا کارت راهنما را نمایش می‌دهد؛ اما `use-wordle-actions.ts` تنها در خط `95` (هنگام باخت کامل دور) یک بار `recordMistake` را صدا می‌زند—دقیقاً لحظه‌ای که `PlayingView` به `DoneView` (فاقد `hint.element`) تغییر فاز می‌دهد—و در شروع هر دور جدید (خطوط `131` و `148`) بلافاصله `hintRef.current.reset()` شمارنده را صفر می‌کند.
- **Explanation:** مربی راهنمای هوش مصنوعی که در `PlayingView` سیم‌کشی شده عملاً هرگز قابل مشاهده شدن نیست و فقط overhead هوک/رندر ایجاد کرده است.
- **Recommended solution:** تصمیم مهندسی شفاف: یا `useHintCoach` را واقعاً به `DoneView` متصل و بدون `reset()` در شروع دور بی‌نهایت حفظ کنید (پس از ۳ باخت در دورهای بی‌نهایت راهنمای یادگیری نمایش دهد)، یا آن را از `wordle` حذف و به‌جایش راهنمای بومی وردل (تلفظ/سرنخ حرف) را در `PlayingView` ارائه دهید.
- **Dependencies:** `TASK-006`

### `BUG-008` — نادیده گرفتن `smartPick` (SRS) و امکان تکرار فوری واژهٔ قبلی در حالت بی‌نهایت
- **Severity:** `P1 — High` | **Category:** Learning Loop / Correctness | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/use-wordle-actions.ts` (خط `145`)
- **Evidence:** انتخاب واژه در حالت بی‌نهایت صرفاً `p[Math.floor(Math.random() * p.length)]` است و هیچ استفاده‌ای از `smartPick` / `countWeak` (`src/components/book/games/kit/smart-pick.ts`) یا تاریخچهٔ واژه‌های اخیر نشست نمی‌کند.
- **Explanation:** برخلاف حلقهٔ یادگیری استاندارد بازی‌های پروژه، واژه‌هایی که دانش‌آموز در آن‌ها ضعیف است یا در همین وردل باخته اولویت نمی‌گیرند و حتی ممکن است یک واژه دو دور پشت سر هم تکرار شود.
- **Recommended solution:** انتخاب واژهٔ بی‌نهایت از طریق `smartPick(candidates, 1, (w) => w.word.toLowerCase())` پس از فیلتر کردن `recentWordsRef` (تا زمانی که استخر تمام نشده باشد) و نمایش نشان تعداد واژگان ضعیف (`countWeak`) در `SetupPanel`.
- **Dependencies:** `TASK-005`

---

## ۹. یافته‌های معماری (Architectural Findings)

### `ARCH-001` — فایل یتیم و بلااستفادهٔ `daily-chip.tsx` (۱۶۲ خط کد مرده + باگ و خطای نگارشی)
- **Severity:** `P1 — High` | **Category:** Dead Code / Architecture | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/daily-chip.tsx` (خطوط `1–162`)
- **Evidence:** جست‌وجوی کل `src/` نشان داد `WordleDailyChip` هیچ مصرف‌کننده‌ای ندارد و در کرومیوم زنده نیز در هاب بازی‌ها رندر نمی‌شود (`hubHasDailyChip: false`). افزون بر این، خط `95` دارای غلط املایی `"آفرید!"` به‌جای `"آفرین!"` و خط `70` دارای باگ خواندن استریک بدون بررسی تاریخ استریک است.
- **Explanation:** نگهداری ۱۶۲ خط کد UI یتیم با باگ منطقی، بدهی فنی و سردرگمی نگهداری ایجاد می‌کند.
- **Recommended solution:** یا در فاز ۴ با اصلاح منطق استریک/تایپو و هماهنگی طراحی، آن را به‌طور رسمی در `GamesHub` (یا `SetupPanel`) متصل کنید، یا در غیر این صورت آن را حذف و وضعیت روزانه را یکپارچه در `SetupPanel` مدیریت نمایید.
- **Dependencies:** `TASK-004`

### `ARCH-002` — نبود موتور دامنهٔ خالص (`wordle-engine.ts`) و انباشت منطق در هوک‌های React (`175` و `179` خط)
- **Severity:** `P2 — Medium` | **Category:** Separation of Concerns / Testability | **Complexity:** `M`
- **Affected files:** `src/components/book/games/wordle/use-wordle-game.ts` (۱۷۵ خط)، `src/components/book/games/wordle/use-wordle-actions.ts` (۱۷۹ خط)، `src/components/book/games/wordle/helpers.ts` (۹۳ خط)
- **Evidence:** منطق خالص ساخت استخر (`poolsByLen`)، انتخاب واژهٔ روزانه، ساخت نقشهٔ رنگ کلیدها (`keyStatus`)، ارزیابی استریک فعال، محاسبهٔ اسکوپ رکورد، بررسی اعتبار حدس و انتقال حالت دور همگی درون هوک‌های React نوشته شده‌اند و `useWordleActions` ۳۲ پارامتر و `PlayingView` ۲۹ prop می‌گیرد.
- **Explanation:** هر تغییر منطقی مستلزم ویرایش هوک‌های نزدیک سقف ۱۹۰ خط است و تست واحد بدون مانت React ممکن نیست.
- **Recommended solution:** استخراج ماژول خالص `wordle-engine.ts` (`≤160` خط بدون React/DOM) برای قوانین دامنه، و جداسازی هوک کوچک `use-wordle-keyboard.ts` برای شنوندهٔ کیبورد با گاردهای ایمنی تا همهٔ فایل‌ها زیر `160` خط بمانند.
- **Dependencies:** `TASK-001`..`TASK-004`

### `ARCH-003` — مستندات کاملاً منسوخ و متناقض در `wordle/README.md`
- **Severity:** `P2 — Medium` | **Category:** Documentation Drift | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/README.md` (خطوط `1–39`)
- **Evidence:** `README.md` ادعا می‌کند `index.tsx` حدود `685` خط، `playing-view.tsx` حدود `293` خط، `setup-panel.tsx` حدود `262` خط و `done-view.tsx` حدود `235` خط دارد؛ همچنین هیچ اشاره‌ای به `use-wordle-game.ts`، `use-wordle-actions.ts`، `wordle-keyboard.tsx`، `daily-chip.tsx` و `wordle.test.ts` نکرده است.
- **Explanation:** توسعه‌دهندگان آینده بر اساس نقشهٔ اشتباه تصمیم می‌گیرند و ممکن است قراردادهای `launch-readiness-v28-audit.test.ts` یا `games-architecture-audit.test.ts` را بشکنند.
- **Recommended solution:** بازنویسی کامل `README.md` در فاز ۶ هم‌گام با نقشهٔ نهایی ماژول‌ها، خطوط واقعی، کلیدهای ذخیره، قراردادهای SRS/Attempt/Streak و چک‌لیست QA.
- **Dependencies:** `TASK-019`

### `ARCH-004` — وابستگی عرضی به `setup-panel.tsx` برای `TUTORIAL_STEPS` و الگوی `setState` حین رندر
- **Severity:** `P2 — Medium` | **Category:** Coupling / React Best Practices | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/playing-view.tsx` (خط `15`)، `src/components/book/games/wordle/done-view.tsx` (خط `11`)، `src/components/book/games/wordle/setup-panel.tsx` (خطوط `23–27`)، `src/components/book/games/wordle/use-wordle-game.ts` (خطوط `32–36`)
- **Evidence:** هر دو نمای `PlayingView` و `DoneView` ثابت `TUTORIAL_STEPS` را از `setup-panel.tsx` ایمپورت می‌کنند. همچنین در `use-wordle-game.ts:32-36` هنگام تغییر `activeBookId`، دوازده `setState` متوالی در بدنهٔ رندر صدا زده می‌شود (توجه: آزمون `src/lib/launch-readiness-v28-audit.test.ts:93-98` الگوی `scopedBookId !== activeBookId` و `setGuesses([]); setAnswer(""); setInput("");` را با regex بررسی می‌کند و باید در هر رفکتور سازگاری آن حفظ یا هم‌زمان به‌روز شود).
- **Recommended solution:** انتقال `TUTORIAL_STEPS` به `tutorial-steps.tsx` (یا `constants.ts` با آیکون‌نگاشت) و تجمیع وضعیت‌های دور در یک `roundState` یا حفظ ایمن قرارداد تغییر کتاب بدون ریسک شکست `launch-readiness-v28-audit.test.ts`.
- **Dependencies:** `TASK-005`

---

## ۱۰. یافته‌های کیفیت کد (Code Quality Findings)

### `QUAL-001` — آلودگی `wordle.test.ts` با تست بازی نامربوط `sentence-builder` و خلأ پوشش آزمون
- **Severity:** `P2 — Medium` | **Category:** Testing / Code Hygiene | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/wordle.test.ts` (خطوط `3, 74–89`)
- **Evidence:** `wordle.test.ts` تابع `countPrefixLocks` را از `../sentence-builder/engine` ایمپورت و تست می‌کند؛ در عوض هیچ تستی برای `daily-store.ts`، استریک، نرمال‌سازی حروف، `keyStatus`، `smartPick` یا قوانین معماری وجود ندارد.
- **Recommended solution:** انتقال تست `countPrefixLocks` به پوشهٔ `sentence-builder/` (یا جداسازی تمیز در صورت محدودیت دامنه) و ایجاد سوئیت جامع `wordle-contracts.test.ts` در پوشهٔ `wordle/`.
- **Dependencies:** `TASK-001`..`TASK-017`

### `QUAL-002` — تکرار کد بین `DailyDoneView` و `InfiniteDoneView` و کامنت نادرست در `helpers.ts`
- **Severity:** `P2 — Medium` | **Category:** Maintainability / DRY | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/done-view.tsx` (خطوط `77–150`)، `src/components/book/games/wordle/helpers.ts` (خط `41`)
- **Evidence:** دو کامپوننت `DailyDoneView` و `InfiniteDoneView` بیش از ۸۵٪ ساختار `ResultScreen`، `stats`، `WordSummaryCard` و `TutorialOverlay` را عیناً تکرار کرده‌اند. همچنین کامنت خط `41` در `helpers.ts` برای مثال `answer "speed" × guess "erase"` ادعا می‌کند حرف `E` و `S` سبز هستند در حالی که در `wordle.test.ts:18-24` هیچ حرف سبزی وجود ندارد (`present, absent, absent, present, present`).
- **Recommended solution:** یکپارچه‌سازی `DailyDoneView` و `InfiniteDoneView` در یک کامپوننت تمیز `DoneView` (با حفظ exportهای قبلی در صورت نیاز) و اصلاح کامنت `helpers.ts`.
- **Dependencies:** `TASK-011`

### `QUAL-003` — تکرار ساخت کلیدهای اسکوپ رکورد بی‌نهایت در دو فایل مجزا
- **Severity:** `P3 — Low` | **Category:** Code Duplication | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/use-wordle-game.ts` (خطوط `89–91`)، `src/components/book/games/wordle/use-wordle-actions.ts` (خط `75`)
- **Evidence:** قاعدهٔ `len === 5 ? "infinite" : "infinite:" + len` در دو محل جداگانه تکرار شده است.
- **Recommended solution:** تعریف یک تابع خالص `infiniteScopeOf(len: WordLevel): string` در `daily-store.ts` و استفادهٔ یکتا در تمام فایل‌ها.
- **Dependencies:** `TASK-005`

---

## ۱۱. یافته‌های رابط و تجربهٔ کاربری (UI/UX Findings)

### `UIUX-001` — بیرون‌زدگی کیبورد به پایین صفحه در موبایل (`390×844`) و فشردگی عمودی دسکتاپ پس از حدس سوم
- **Severity:** `P1 — High` | **Category:** Responsive Layout / Mobile Ergonomics | **Complexity:** `M`
- **Affected files:** `src/components/book/games/wordle/playing-view.tsx` (خطوط `76–122`)، `src/components/book/games/wordle/wordle-keyboard.tsx` (خطوط `26–72`)
- **Evidence:** اسکرین‌شات زندهٔ موبایل `.playwright-cli/audit-wordle-playing-mobile.png` و سنجش `playingMobileInit` نشان می‌دهند که کاشی‌های `aspect-square` درون `max-w-sm` اندازهٔ `68×68px` می‌گیرند؛ به محض ظاهر شدن کارت سرنخ حدس سوم، ردیف‌های ۲ (`A..L`) و ۳ (`ENTER Z..M ⌫`) کیبورد به‌طور کامل زیر لبهٔ صفحه و پشت نوار ناوبری پایین پنهان می‌شوند (`scrollHeight: 1250` در ارتفاع `844px`). حتی در دسکتاپ `1440×900` (`.playwright-cli/audit-wordle-playing-desktop.png`) متن راهنمای زیر کیبورد پس از حدس سوم از کادر خارج می‌شود. همچنین عرض کلیدهای ردیف اول در موبایل به `31px` می‌رسد (`narrowKeysUnder36px: 17`).
- **Explanation:** در بازی وردل، دیدن هم‌زمان هر ۶ ردیف جدول و کل کیبورد بدون اسکرول عمودی حیاتی است؛ مجبور کردن دانش‌آموز به اسکرول بالا و پایین در هر حرف، ریتم بازی را می‌شکند.
- **Recommended solution:** اعمال مقیاس‌گذاری عمودی واکنش‌گرا روی گرید (مثلاً محدودسازی عرض گرید بر مبنای ارتفاع دیدگاه و تعداد ستون `4/5/6` — مشابه درس `docs/fullscreen-roadmap.md` — با اندازهٔ کاشی `clamp(42px, 7.2dvh, 56px)` در موبایل)، فشرده‌سازی کارت سرنخ حدس سوم به نوار تک‌خطی با تصویر `size="xs"` و حذف متن راهنمای طولانی کیبورد در موبایل (نمایش آن فقط در `sm:block`) تا کل گرید + ۳ ردیف کیبورد در `390×844` بالای لبهٔ پایین (`above the fold`) جا بگیرند.
- **Dependencies:** None

### `UIUX-002` — نبود نقش‌های معنایی WAI-ARIA روی گرید حدس‌ها (`gridRole: null`, `gridAriaRows: 0`)
- **Severity:** `P1 — High` | **Category:** Accessibility (A11y) | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/playing-view.tsx` (خطوط `90–119`)
- **Evidence:** در کرومیوم زنده `gridRole: null` و `gridAriaRows: 0` ثبت شد؛ گرید حدس‌ها فقط `<div>` ساده با `aria-label` روی کانتینر و سلول‌هاست بدون `role="grid"`، `aria-rowcount`، `aria-colcount`، `role="row"` و `role="gridcell"`.
- **Explanation:** صفحه‌خوان‌ها `aria-label` روی `div` بدون role معنایی را به‌طور پایدار اعلام نمی‌کنند و کاربر نابینا ساختار ردیف/ستون حدس‌ها را درک نمی‌کند.
- **Recommended solution:** افزودن `role="grid"`، `aria-rowcount={MAX_ROWS}`، `aria-colcount={activeLen}` روی ریشهٔ گرید، `role="row"` و `aria-rowindex={r + 1}` روی هر ردیف و `role="gridcell"` و `aria-colindex={c + 1}` روی هر کاشی، همراه با `aria-label` گویا برای وضعیت هر کلید کیبورد (مثلاً «حرف R — زرد، هست ولی جای دیگر»).
- **Dependencies:** `TASK-008`

### `UIUX-003` — نقایص `DoneView`: نبود `<SpeakButton>`، خاموش‌بودن کانفتی (`celebrate`)، نام انگلیسی `wordle` در کارت اشتراک و برچسب مبهم «دور جدید»
- **Severity:** `P1 — High` | **Category:** UX / Audio / Result Contract | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/done-view.tsx` (خطوط `15–60, 86–99, 131–144`)، `src/components/book/games/kit/result-screen.tsx` (خطوط `54, 59–61`)
- **Evidence:** (۱) `hasSpeakButton: 0` در کرومیوم زنده — `WordSummaryCard` فاقد `<SpeakButton size="md">` است؛ (۲) `celebrate` به `ResultScreen` پاس داده نشده، بنابراین حتی هنگام ثبت رکورد جدید کانفتی شلیک نمی‌شود؛ (۳) `gameName="وردل ویژن"` پاس داده نشده و کارت تصویر اشتراک نام خام `"wordle"` را چاپ می‌کند؛ (۴) در `DailyDoneView` دکمهٔ اصلی `"دور جدید"` (`replayLabel` پیش‌فرض) بدون توضیح کاربر را وارد حالت بی‌نهایت می‌کند؛ (۵) روی باخت، `errorCount={1}` و `reviewItems` به `ResultScreen` ارسال نمی‌شود.
- **Recommended solution:** افزودن `<SpeakButton word={answerEntry.word} size="md" />` به `WordSummaryCard`، ارسال `gameName="وردل ویژن"`، `celebrate={won}`، `replayLabel="ادامه در حالت بی‌نهایت"` (برای روزانه) و `reviewItems` در صورت باخت.
- **Dependencies:** `TASK-002`

### `UIUX-004` — نقض کف خوانایی فارسی (`<12px`)، ایموجی‌های خام سیستمی و Bidi ناایمن
- **Severity:** `P2 — Medium` | **Category:** Typography / RTL & Bidi / DS Hygiene | **Complexity:** `S`
- **Affected files:** `setup-panel.tsx` (`35, 55, 80, 81, 93, 94, 118, 124, 138`)، `playing-view.tsx` (`49, 53, 57, 82`)، `wordle-keyboard.tsx` (`68`)، `done-view.tsx` (`37, 41, 46, 87, 132`)، `use-wordle-actions.ts` (`80, 81, 90, 91, 93, 113`)، `use-wordle-game.ts` (`138`)
- **Evidence:** کرومیوم زنده `tinyTextCount: 5` در `SetupPanel` را با فونت‌های `10px` و `11px` ثبت کرد. علاوه بر آن، ایموجی‌های خام `🎉`، `🏆`، `⏸`، `▶` و نماد `✓` در عنوان‌ها، توست‌ها و `liveMsg` وجود دارد و واژهٔ انگلیسی در عنوان `DoneView` بدون `<bdi dir="ltr">` درون متن RTL آمده است.
- **Recommended solution:** ارتقای تمام متون فارسی زیر `12px` به حداقل `text-xs` (`12px`)، حذف ایموجی‌های خام از عنوان‌ها/توست‌ها/`liveMsg` (جایگزینی با آیکون‌های Lucide در UI)، و محصور کردن واژهٔ انگلیسی و تاریخ‌ها درون `<bdi dir="ltr">`.
- **Dependencies:** None

### `UIUX-005` — لو رفتن واژهٔ روزانه در اشتراک‌گذاری کارت و نبود دکمهٔ کپی الگوی رنگی بدون اسپویل
- **Severity:** `P2 — Medium` | **Category:** Product UX / Social Sharing | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/done-view.tsx` (خطوط `86–99`)
- **Evidence:** `DailyDoneView` عنوان `کلمه ${dailyAnswer.toUpperCase()} بود!` را مستقیماً به `ResultScreen` می‌دهد و `ResultScreen.handleShareResult` دقیقاً همان `title` را روی تصویر اشتراک‌گذاری چاپ می‌کند!
- **Explanation:** دانش‌آموزی که نتیجهٔ چالش روزانهٔ خود را برای هم‌کلاسی‌ها می‌فرستد، ناخواسته جواب امروز را لو می‌دهد؛ در حالی که جذابیت اصلی وردل، اشتراک‌گذاری ماتریس رنگ‌های سبز/زرد/خاکستری بدون افشای واژه است.
- **Recommended solution:** تولید خلاصهٔ متنی بدون اسپویل (تاریخ `<bdi dir="ltr">`، تعداد حدس `X/6`، زنجیره و ماتریس رنگی حدس‌ها) با دکمهٔ کپی اختصاصی (همراه با fallback ایمن کلیپ‌بورد و Sonner Toast) در `DoneView`، و عدم درج جواب واژهٔ روزانه در `title` کارت اشتراک‌گذاری روزانه.
- **Dependencies:** `TASK-011`

### `UIUX-006` — اتکای صرف به رنگ برای تمایز احکام سبز/زرد/خاکستری (`WCAG 1.4.1`)
- **Severity:** `P3 — Low` | **Category:** Accessibility / Color-Blind Support | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/helpers.ts` (خطوط `68–72`)، `src/components/book/games/wordle/playing-view.tsx` (خطوط `104–113`)، `src/components/book/games/wordle/wordle-keyboard.tsx` (خطوط `52–61`)
- **Evidence:** تفاوت میان `correct` (زمردی)، `present` (کهربایی) و `absent` (خاکستری) در کاشی‌ها و کیبورد صرفاً از طریق رنگ پس‌زمینه است.
- **Recommended solution:** افزودن نشانگر ظریف غیررنگی (مثلاً خط زیرین/نقطهٔ گوشه یا الگوی کنتراست بالا قابل فعال‌سازی) به کاشی‌های داوری‌شده و کلیدهای کیبورد برای افراد دارای کوررنگی قرمز-سبز.
- **Dependencies:** `TASK-009`

---

## ۱۲. یافته‌های عملکرد و پایداری (Performance and Reliability Findings)

### `PERF-001` — نبود `React.memo` و بازمحاسبهٔ `judgeVerdicts` در هر حرف تایپ‌شده
- **Severity:** `P2 — Medium` | **Category:** Rendering Performance | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/playing-view.tsx` (خطوط `91–122`)، `src/components/book/games/wordle/wordle-keyboard.tsx` (خطوط `18–74`)
- **Evidence:** با هر بار تغییر `input` (تایپ یک حرف)، کل `PlayingView` دوباره رندر می‌شود، حلقهٔ `MAX_ROWS` دوباره `judgeVerdicts` را برای همهٔ ردیف‌های ثبت‌شده صدا می‌زند و کل ۲۸ دکمهٔ `WordleKeyboard` دوباره رندر می‌شوند، با آنکه نه ردیف‌های قبلی تغییر کرده‌اند و نه `keyStatus`.
- **Recommended solution:** مموایز کردن ماتریس احکام ردیف‌های ثبت‌شده با `useMemo`، استخراج کامپوننت `WordleBoard` / `WordleTileRow` با `React.memo`، و بسته‌بندی `WordleKeyboard` در `React.memo`.
- **Dependencies:** `TASK-008`

### `PERF-002` — سریال‌سازی و پارس مکرر `localStorage` در `useSyncExternalStore`
- **Severity:** `P2 — Medium` | **Category:** Storage / React Snapshot Efficiency | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/use-wordle-game.ts` (خطوط `67–100`)، `src/components/book/games/wordle/daily-chip.tsx` (خطوط `44–66`)
- **Evidence:** هر بار که `visionone:game-data` رخ می‌دهد (حتی از بازی‌های دیگر یا شمارندهٔ `plays`)، `getSnapshot` پنج کلید `localStorage` را خوانده، `JSON.parse` و دوباره `JSON.stringify` می‌کند و سپس `useMemo` دوباره `JSON.parse` می‌زند.
- **Recommended solution:** کش کردن اسنپ‌شات ارجاعی پایدار (بر پایهٔ خام رشته‌های خوانده‌شده per-book، مشابه الگوی پیاده‌سازی‌شده در `crossword/daily-record.ts`) درون `daily-store.ts`.
- **Dependencies:** `TASK-003`

### `PERF-003` — نبود پشتیبانی از حالت کاهش حرکت (`prefers-reduced-motion`) در قفل انیمیشن فلیپ
- **Severity:** `P2 — Medium` | **Category:** Motion Accessibility / Responsiveness | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/use-wordle-actions.ts` (خطوط `117–121`)، `src/components/book/games/wordle/playing-view.tsx` (خطوط `99, 105`)
- **Evidence:** حتی زمانی که کاربر دکمهٔ کاهش حرکت در `GameShellHeader` (`globalFeedbackBus`) یا تنظیم سیستم‌عامل `prefers-reduced-motion: reduce` را فعال کرده باشد، بازی همچنان ورودی را برای `1,250ms–1,650ms` قفل می‌کند و فلیپ سه‌بعدی پله‌ای اجرا می‌کند.
- **Recommended solution:** بررسی `globalFeedbackBus.isReducedMotion()` هنگام ارسال حدس؛ در حالت کاهش حرکت، تمام ستون‌ها فوراً آشکار شوند (`flipCols = activeLen`) و قفل ورودی بلافاصله (یا با تأخیر کوتاه `120ms`) آزاد گردد.
- **Dependencies:** `TASK-005`

### `PERF-004` — ساخت `RegExp` تکراری و جست‌وجوی خطی `answerEntry`
- **Severity:** `P3 — Low` | **Category:** Micro-Optimization | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/use-wordle-game.ts` (خطوط `49–60, 114–121`)
- **Evidence:** `poolsByLen` از ۳ `RegExp` جداگانه استفاده می‌کند و `answerEntry` با `activePool.find(...)` جست‌وجوی خطی انجام می‌دهد در حالی که `poolSet` نیز جداگانه ساخته می‌شود.
- **Recommended solution:** ساخت یک نگاشت `Map<string, VocabEntry>` به ازای هر طول در `wordle-engine.ts` تا هم عضویت حدس (`O(1)`) و هم بازیابی `answerEntry` (`O(1)`) از یک ساختار واحد انجام شوند.
- **Dependencies:** `TASK-005`

---

## ۱۳. یافته‌های امنیت و حریم خصوصی (Security and Privacy Findings)

### `SEC-001` — نبود نسخه‌بندی اسکیما و پالایش کامل ورودی ذخیره‌سازی محلی در `daily-store.ts`
- **Severity:** `P2 — Medium` | **Category:** Input Validation / Client Storage Hygiene | **Complexity:** `S`
- **Affected files:** `src/components/book/games/wordle/daily-store.ts` (خطوط `1–70`)
- **Evidence:** هیچ PII یا افشای کلید مخفی در `wordle/` وجود ندارد و هیچ `dangerouslySetInnerHTML` به کار نرفته است؛ اما `loadDailyState` و `loadDailyStreak` بدون گارد `typeof window === "undefined"`، بدون فیلد نسخه (`v`)، بدون یکتاسازی یا بررسی هم‌خوانی `status` با `guesses` (مثلاً `status: "won"` با `guesses: []` در دادهٔ دست‌کاری‌شده) و بدون پالایش دقیق `streak` داده را می‌پذیرند.
- **Recommended solution:** افزودن پالایش کامل هنگام خواندن (نرمال‌سازی حروف کوچک، رد `status: "won"` وقتی هیچ حدسی با `dailyAnswer` منطبق نیست یا `guesses` خالی است، محدود کردن `streak` و `durationSecs` به اعداد صحیح نامنفی کران‌دار، و مهاجرت بدون شکست از داده‌های قدیمی موجود در `localStorage`).
- **Dependencies:** `TASK-003`

---

## ۱۴. قابلیت‌های مفقود (Missing Functionality)

### `MISS-001` — نبود فیلتر انتخاب درس و تمرکز روی واژگان ضعیف (`SRS`) در حالت بی‌نهایت
- **Severity:** `P2 — Medium` | **Category:** Educational Workflow | **Complexity:** `M`
- **Affected files:** `src/components/book/games/wordle/setup-panel.tsx`، `src/components/book/games/wordle/use-wordle-game.ts`
- **Evidence:** `SetupPanel` تنها امکان انتخاب طول واژه (`4/5/6`) را از کل کتاب می‌دهد و بر خلاف `crossword` و سایر بازی‌های کتاب، دانش‌آموز نمی‌تواند حالت بی‌نهایت را روی یک درس خاص (در صورت کفایت استخر) یا با نشان «تمرکز روی واژگان ضعیف تو» تمرین کند.
- **Recommended solution:** افزودن فیلتر اختیاری «همهٔ درس‌ها / درس مشخص» (برای درس‌هایی که حداقل `MIN_POOL` واژه در طول انتخاب‌شده دارند) و نمایش شمارندهٔ واژگان ضعیف (`countWeak`) در `SetupPanel` حالت بی‌نهایت (با حفظ استخر ثابت کل کتاب برای حالت روزانه تا بذر روزانه دست‌نخورده بماند).
- **Dependencies:** `TASK-005`

### `MISS-002` — نبود آمار توزیع حدس‌ها (`1–6`) و نرخ برد در سطح کتاب
- **Severity:** `P3 — Low` | **Category:** Game Feedback / Retention | **Complexity:** `M`
- **Affected files:** `src/components/book/games/wordle/daily-store.ts`، `src/components/book/games/wordle/done-view.tsx`
- **Evidence:** اکنون پس از پایان دور تنها «حدس‌ها»، «زمان» و «زنجیرهٔ برد» دیده می‌شود و هیچ نمودار توزیع برد در حدس ۱ تا ۶ یا تعداد کل دورهای بازی‌شده و درصد برد وجود ندارد.
- **Recommended solution:** ذخیرهٔ خلاصهٔ آمار سبک per-book (`played`, `won`, `dist: [number, number, number, number, number, number]`) و نمایش نمودار میله‌ای فشرده و دسترس‌پذیر در `DoneView`.
- **Dependencies:** `TASK-011`

---

## ۱۵. فرصت‌های رشد محصولی (Product Growth Opportunities)

*(این موارد آگاهانه از باگ‌ها و بدهی‌های فنی تفکیک شده‌اند.)*

### `GROW-001` — کارت اشتراک‌گذاری الگوی رنگی بدون اسپویل (`Spoiler-Free Share Card`)
- **User problem:** دانش‌آموز نمی‌تواند نتیجهٔ چالش روزانه‌اش را بدون لو دادن واژهٔ امروز با هم‌کلاسی‌ها یا معلم به اشتراک بگذارد (`UIUX-005`).
- **Expected benefit:** ایجاد انگیزهٔ اجتماعی روزانه و سازگاری کامل با فرهنگ استاندارد بازی وردل.
- **Proposed implementation:** ساخت کامپوننت اتمیک `wordle-share-card.tsx` (`≤120` خط) با نمایش ماتریس رنگی حدس‌ها، تاریخ `<bdi dir="ltr">` و دکمهٔ کپی خلاصهٔ متنی بدون اسپویل (با fallback ایمن کلیپ‌بورد و Toast تأیید).
- **Dependencies:** `TASK-011` | **Priority:** `P1` | **Complexity:** `S`

### `GROW-002` — احیای هدفمند `WordleDailyChip` در هاب بازی‌ها (یا حذف تمیز)
- **User problem:** دانش‌آموز تا وارد بازی وردل نشود نمی‌فهمد واژهٔ امروز آماده است یا زنجیره‌اش در خطر شکستن است، در حالی که کامپوننت `daily-chip.tsx` قبلاً نوشته شده اما متصل نیست.
- **Expected benefit:** افزایش بازگشت روزانه به چالش وردل و از بین بردن کد یتیم.
- **Proposed implementation:** رفع باگ استریک و تایپوی «آفرین!» در `daily-chip.tsx` و نمایش آن در `GamesHub` (در صورت تأیید محصولی) یا حذف آن در صورت عدم نیاز به بنر اضافه در هاب.
- **Dependencies:** `TASK-004`, `TASK-013` | **Priority:** `P2` | **Complexity:** `S`

### `GROW-003` — حالت اختیاری «چالش سخت» (`Hard Mode`)
- **User problem:** دانش‌آموزان قوی‌تر می‌توانند با حدس‌های تکراری بی‌ربط کل الفبا را جارو کنند بدون آنکه از سرنخ‌های سبز و زرد قبلی استفاده کنند.
- **Expected benefit:** عمق استراتژیک بیشتر و تقویت استنتاج واژگانی.
- **Proposed implementation:** افزودن سوئیچ اختیاری «چالش سخت» در `SetupPanel` و اعتبارسنجی خالص `validateHardModeGuess` در `wordle-engine.ts` (الزام به حفظ حروف سبز در جای دقیق و استفاده از حروف زرد کشف‌شده در حدس بعدی).
- **Dependencies:** `TASK-005` | **Priority:** `P2` | **Complexity:** `S`

### `GROW-004` — آمار توزیع حدس‌ها (`Guess Distribution 1–6`) و درصد برد
- **User problem:** دانش‌آموز روند بهبود دقت حدس‌هایش در طول هفته را نمی‌بیند.
- **Expected benefit:** تقویت حلقهٔ بازگشت و حس پیشرفت ملموس.
- **Proposed implementation:** افزودن رکورد توزیع ۶سطحی per-book در `wordle-stats-store.ts` و نمودار میله‌ای فشرده در `DoneView`.
- **Dependencies:** `TASK-011` | **Priority:** `P3` | **Complexity:** `M`

### `GROW-005` — سرنخ تکمیلی آموزشی (پخش تلفظ یا مثال جمله‌ای کتاب پس از حدس چهارم)
- **User problem:** پس از حدس سوم تنها معنی فارسی و تصویر نمایش داده می‌شود؛ دانش‌آموز اگر معنی را بداند اما املای انگلیسی را به یاد نیاورد همچنان گیر می‌کند.
- **Expected benefit:** تبدیل بن‌بست حدس به یادگیری فعال تلفظ و کاربرد در جمله.
- **Proposed implementation:** افزودن دکمهٔ اختیاری «پخش تلفظ سرنخ» (یا نمایش مثال بدون واژهٔ هدف با جای خالی) از حدس چهارم به بعد در حالت بی‌نهایت (بدون دست‌کاری تعادل رقابتی حالت روزانه).
- **Dependencies:** `TASK-008`, `TASK-012` | **Priority:** `P3` | **Complexity:** `S`

---

## ۱۶. اولویت‌بندی پیشنهادی (Recommended Priorities)

1. **فوری (P0 — مسدودکنندهٔ کیفیت):** `BUG-001` (ثبت همگام و idempotent پایان روزانه پیش از اتمام انیمیشن)، `BUG-002` (عدم دور زدن `startDaily` + ذخیرهٔ زمان روزانه)، `BUG-003` (گارد کیبورد سراسری برای ورودی‌ها و دیالوگ‌ها).
2. **بالا (P1 — صحت منطق، موبایل و دسترس‌پذیری):** `BUG-004` (استریک فعال)، `BUG-005` (عبور از نیمه‌شب)، `BUG-006` (نرمال‌سازی و اعتبارسنجی استور)، `BUG-007` (تعیین تکلیف `HintCoach`)، `BUG-008` (`smartPick` و عدم تکرار)، `UIUX-001` (جاشدن کامل گرید + کیبورد در موبایل `390×844`)، `UIUX-002` (ARIA Grid)، `UIUX-003` (`<SpeakButton>`، کانفتی و `gameName` در `DoneView`)، `ARCH-001` (تعیین تکلیف `daily-chip.tsx`).
3. **متوسط (P2 — معماری، کارایی و محصول):** `ARCH-002` (`wordle-engine.ts`)، `UIUX-004` (تایپوگرافی `≥12px`، صفر ایموجی و `<bdi>`)، `UIUX-005` / `GROW-001` (اشتراک بدون اسپویل)، `PERF-001..003` (مموایزیشن، کش اسنپ‌شات و کاهش حرکت)، `SEC-001`، `MISS-001`، `QUAL-001..002`، `ARCH-003..004`.
4. **پایین (P3 — تکمیلی):** `QUAL-003`، `UIUX-006`، `PERF-004`، `MISS-002`، `GROW-003..005`.

---

## ۱۷. نقشهٔ راه اجرایی فازبندی‌شده (Phased Implementation Roadmap)

> **هشدار قید معماری:** تمام فایل‌های `.ts`/`.tsx` در `src/components/book/games/wordle/` باید زیر سقف **۱۷۰ تا ۱۹۰ خط** (در `games-architecture-audit.test.ts` سقف ۱۹۰ خط برای ۷ فایل کلیدی و ۲۰۰ خط برای کل `games/`) باقی بمانند و قانون `O4` (عدم نمایش برچسب منبع تصویر) ۱۰۰٪ رعایت شود.

### Phase 0 — Baseline and Preparation (خط پایه و آزمون‌های پیش‌ازاصلاح)

**Milestone M0:** ثبت قراردادهای پایدار فعلی و نوشتن آزمون‌های fail-first برای باگ‌های P0/P1 پیش از دست‌کاری کد.

- [x] **TASK-001 — ثبت خط پایه و افزودن آزمون‌های fail-first برای استور، استریک و قراردادهای `wordle`**
  - Finding: `BUG-001`, `BUG-004`, `BUG-006`, `QUAL-001`
  - Priority: `P0`
  - Complexity: `S`
  - Relevant files: `src/components/book/games/wordle/wordle.test.ts`, `src/components/book/games/wordle/wordle-store.test.ts` (جدید)
  - Description: پاکسازی تست نامربوط `sentence-builder` از `wordle.test.ts` (یا تفکیک آن در سوئیت مخصوص خودش) و افزودن تست‌های واحد برای `loadDailyState` (حروف بزرگ، طول نامعتبر، دادهٔ مخرب)، `loadDailyStreak` (`NaN`/منفی/تاریخ نامعتبر) و قوانین استریک فعال (`resolveActiveStreak`).
  - Dependencies: None
  - Acceptance Criteria:
    - [x] `npx --yes tsx --test src/components/book/games/wordle/*.test.ts` اجرا شود و باگ‌های `BUG-004` و `BUG-006` را به‌صورت قابل تکرار اثبات کند.
    - [x] هیچ فایل غیرمرتبط خارج از `wordle/` تغییر نکند.
  - **نتیجهٔ ممیزی و راستی‌آزمایی اجرا (`2026-12-04`):**
    - **فایل‌های ویرایش و ایجادشده و رعایت سقف حجم:** `src/components/book/games/wordle/wordle.test.ts` (**۷۱ خط** — پاکسازی ایمپورت و سوئیت نامربوط `sentence-builder` و حفظ کامل ۷ آزمون `helpers.ts`) و `src/components/book/games/wordle/wordle-store.test.ts` (**۱۶۹ خط** — جدید، زیر سقف ۱۷۰ خط). هیچ فایل غیرمرتبطی خارج از `wordle/` تغییر نکرد و بیشینهٔ طول فایل در کل پوشهٔ `wordle/` برابر `178` خط است.
    - **نتیجهٔ آزمون واحد (`node:test`):** اجرای `npx --yes tsx --test src/components/book/games/wordle/*.test.ts` با **۱۳/۱۳ آزمون موفق در ۴ مجموعه (`fail 0`)** پاس شد؛ ۲ آزمون قراردادهای پایهٔ `daily-store.ts` (ایزوله‌سازی per-book، رد JSON/تاریخ خراب و سقف ۶ حدس) و ۴ آزمون مشخصه‌یابی قابل تکرار که وقوع فعلی `BUG-006` (نرمال‌سازی نشدن `"APPLE"` و شکست `judgeVerdicts`، پذیرش تاریخ نامعتبر و استریک منفی/اعشاری)، `BUG-004` (نمایش استریک منقضی‌شده بدون بررسی تاریخ) و `BUG-001` (ذخیرهٔ همگام `won`/`lost` پیش از تایمر `finishGame` بدون `finalized`) را به‌صورت قطعی پیش از اصلاح فاز ۱ اثبات می‌کنند (آمادهٔ معکوس‌سازی به قرارداد سبز در `TASK-002` و `TASK-003`).
    - **وضعیت Phase 0:** کامل شد و آمادهٔ ورود به فاز ۱ (`TASK-002`) است.

---

### Phase 1 — Critical Fixes (اصلاح باگ‌های بحرانی P0 و یکپارچگی داده)

**Milestone M1:** حذف کامل از دست رفتن استریک/Attempt، رفع دور زدن `startDaily`، رفع نشت کیبورد و ایمن‌سازی استور روزانه و نیمه‌شب.

- [x] **TASK-002 — ثبت همگام و Idempotent پایان دور روزانه + ذخیرهٔ مدت زمان (`BUG-001`, `BUG-002`)**
  - Finding: `BUG-001`, `BUG-002`
  - Priority: `P0`
  - Complexity: `M`
  - Relevant files: `src/components/book/games/wordle/types.ts`, `src/components/book/games/wordle/daily-store.ts`, `src/components/book/games/wordle/daily-finish.ts`, `src/components/book/games/wordle/use-wordle-game.ts`, `src/components/book/games/wordle/use-wordle-actions.ts`, `src/components/book/games/wordle/daily-finish.test.ts`, `src/components/book/games/wordle/wordle-store.test.ts`
  - Description: افزودن فیلدهای اختیاری سازگار عقب‌رو به `DailyState` (`elapsedSecs?: number`, `durationSecs?: number`, `finalized?: boolean`)؛ تغییر مقدار اولیهٔ `dailyClosed` به `true` تا ورود به بازی روزانه همیشه از `startDaily()` با مقداردهی معتبر `startedAt` و `sessionRef` انجام شود؛ ثبت همگام Attempt/SRS/Streak/Best/Plays هنگام نهایی شدن حدس آخر با گارد idempotent `finalized` تا خروج یا رفرش حین انیمیشن ۱.۴۵ ثانیه‌ای هرگز استریک یا رکورد را گم نکند؛ و ذخیرهٔ `elapsedSecs` هنگام خروج از بازی روزانهٔ نیمه‌کاره.
  - Dependencies: `TASK-001`
  - Acceptance Criteria:
    - [x] خروج یا رفرش درست پس از ارسال حدس برنده/ششم، استریک، Attempt، SRS و `durationSecs` را دقیقاً یک بار (بدون تکرار) ثبت کند.
    - [x] بازبینی `DailyDoneView` پس از رفرش، زمان واقعی ثبت‌شده را نمایش دهد (نه `۰:۰۰`).
    - [x] ادامه دادن بازی روزانهٔ نیمه‌کاره زمان تجمعی واقعی و تله‌متری معتبر ثبت کند (نه `0:01`).
  - **نتیجهٔ ممیزی و راستی‌آزمایی اجرا (`2026-12-04`):**
    - **فایل‌های ساخته‌شده:** `src/components/book/games/wordle/daily-finish.ts` (140 خط — تراکنش همگام `commitWordleResult` و محاسبه‌گر زمان تجمعی `computeElapsedSecs`)، `src/components/book/games/wordle/daily-finish.test.ts` (115 خط — تست‌های قرارداد `elapsedSecs`/`durationSecs`/`finalized`، محاسبهٔ زمان در وقفه/ادامه، و ثبت همگام و Idempotent).
    - **فایل‌های ویرایش‌شده:** `src/components/book/games/wordle/types.ts` (82 خط — فیلدهای اختیاری `DailyState` و انتقال تایپ `UseWordleActionsArgs`)، `src/components/book/games/wordle/daily-store.ts` (80 خط — پالایش امن `elapsedSecs`/`durationSecs`/`finalized`)، `src/components/book/games/wordle/use-wordle-game.ts` (178 خط — مقدار اولیه و ریست `dailyClosed = true`، `baseElapsedRef` و خواندن `durationSecs` در `DailyDoneView`)، `src/components/book/games/wordle/use-wordle-actions.ts` (179 خط — ذخیرهٔ `elapsedSecs` در خروج/`pagehide`/`visibilitychange` و ثبت همگام با گارد `finalized` پیش از تایمر ۱٬۴۵۰ms)، `src/components/book/games/wordle/wordle-store.test.ts` (159 خط — نگه‌داری بازتولید باگ‌های `TASK-003`).
    - **ممیزی سقف حجم و معماری:** تمام ۱۶ فایل ماژول `src/components/book/games/wordle/` زیر `180` خط هستند (حداکثر `179` خط؛ کاملاً منطبق با سقف `190` خط `games-architecture-audit` و سقف `200` خط و قراردادهای رگرسیونی `launch-readiness-v28-audit` روی `use-wordle-game.ts`).
    - **راستی‌آزمایی تست و مرورگر زنده (`Chromium 1440×900`):** تمام `15/15` تست واحد و قرارداد `wordle/*.test.ts` پاس شدند. در اجرای زندهٔ Chromium روی `vision-one`: (۱) خروج از بازی روزانهٔ نیمه‌کاره پس از حدس `earth` مقدار `elapsedSecs: 5` را ذخیره کرد؛ (۲) ادامه دادن از `SetupPanel` و ارسال حدس برندهٔ `drink` با رفرش `150ms` بعد (وسط انیمیشن فلیپ) بدون از دست رفتن داده، `status: "won"`، `durationSecs: 8`، `finalized: true`، `streak: 1`، `plays.wordle: 1` و `1` Attempt ثبت کرد؛ (۳) ورود مجدد پس از رفرش ابتدا روی `SetupPanel` فرود آمد و بازبینی `DailyDoneView` زمان واقعی `۰:۰۸` را نمایش داد بدون هیچ‌گونه ثبت تکراری (`Errors: 0, Warnings: 0`).
    - **وضعیت بیلد و لینت:** `compile_applet` و `lint_applet` بدون خطا تأیید شدند.

- [x] **TASK-003 — سخت‌سازی `daily-store.ts`، استریک فعال و ایمن‌سازی عبور از نیمه‌شب (`BUG-004`, `BUG-005`, `BUG-006`, `SEC-001`, `PERF-002`)**
  - Finding: `BUG-004`, `BUG-005`, `BUG-006`, `SEC-001`, `PERF-002`
  - Priority: `P1`
  - Complexity: `M`
  - Relevant files: `src/components/book/games/wordle/daily-store.ts`, `src/components/book/games/wordle/helpers.ts`, `src/components/book/games/wordle/daily-finish.ts`, `src/components/book/games/wordle/types.ts`, `src/components/book/games/wordle/use-wordle-game.ts`, `src/components/book/games/wordle/use-wordle-actions.ts`, `src/components/book/games/wordle/playing-view.tsx`, `src/components/book/games/wordle/done-view.tsx`, `src/components/book/games/wordle/wordle-store.test.ts`
  - Description: نرمال‌سازی `.toLowerCase()` در `loadDailyState` و بررسی هم‌خوانی `status` با `guesses`؛ اعتبارسنجی دقیق تاریخ و عدد صحیح نامنفی در `loadDailyStreak`؛ پیاده‌سازی `resolveActiveStreak(streak, today, dailyStatus)` و صفر کردن استریک جاری هنگام باخت روزانه (با حفظ `dailyBest`)؛ کش ارجاعی پایدار اسنپ‌شات برای `useSyncExternalStore`؛ و قفل کردن `activeDayKey` در state (به‌روزرسانی در `visibilitychange`/`focus` خارج از دور فعال) تا عبور از نیمه‌شب پاسخ و تاریخ ذخیره را از هم جدا نکند.
  - Dependencies: `TASK-002`
  - Acceptance Criteria:
    - [x] استریک قدیمی‌تر از دیروز در تمام نماها `0` محاسبه و نمایش داده شود و باخت روزانه استریک فعال را صفر کند.
    - [x] حدس‌های با حروف بزرگ در `localStorage` به حروف کوچک نرمال‌سازی شوند و `NaN`/منفی در استریک رد شوند.
    - [x] عبور از نیمه‌شب هنگام باز بودن تب، حدس‌های دیروز را با تاریخ امروز ذخیره نکند.
  - **نتیجهٔ ممیزی و راستی‌آزمایی اجرا (`2026-12-04`):**
    - **تغییرات اعمال‌شده:** افزودن `isValidDateKey`، `resolveActiveStreak` و `buildWordlePoolsByLen` به `helpers.ts` (139 خط)؛ سخت‌سازی کامل `loadDailyState`/`loadDailyStreak` و افزودن کش ارجاعی پایدار `getDailyStateSnapshot`/`getWordleMetaSnapshot` در `daily-store.ts` (151 خط)؛ صفر کردن استریک ذخیره‌شده هنگام باخت روزانه (با حفظ `dailyBest`) در `daily-finish.ts` (143 خط)؛ افزودن `activeStreak` و `activeDayKey` به `types.ts` (84 خط)؛ قفل کردن `activeDayKey` در `use-wordle-game.ts` (185 خط) و مصرف آن در `use-wordle-actions.ts` (167 خط)؛ و نمایش یکپارچهٔ `meta.activeStreak` در `playing-view.tsx` (144 خط) و `done-view.tsx` (150 خط).
    - **راستی‌آزمایی:** تمام تست‌های سخت‌سازی `wordle-store.test.ts` (141 خط) و `wordle-keyboard-and-midnight.test.ts` (126 خط) پاس شدند (`19/19` تست کل ماژول سبز). در اجرای زندهٔ Chromium (`1440×900`): تزریق `guesses: ["EARTH"]` و استریک منقضی `{"date":"2026-01-01","streak":9}` منجر به نرمال‌سازی صحیح و قضاوت زرد `R` (`ردیف ۱ حرف ۳: R — زرد`) و عدم نمایش نشان منقضی `زنجیره ۹` شد.

- [x] **TASK-004 — ایمن‌سازی شنوندهٔ سراسری کیبورد و تعیین تکلیف کد یتیم `daily-chip.tsx` (`BUG-003`, `ARCH-001`)**
  - Finding: `BUG-003`, `ARCH-001`
  - Priority: `P0`
  - Complexity: `S`
  - Relevant files: `src/components/book/games/wordle/use-wordle-keyboard.ts` (جدید)، `src/components/book/games/wordle/use-wordle-game.ts`, `src/components/book/games/wordle/use-wordle-actions.ts`, `src/components/book/games/wordle/daily-chip.tsx`, `src/components/book/games/wordle/wordle-keyboard-and-midnight.test.ts` (جدید)
  - Description: استخراج شنوندهٔ کیبورد به `use-wordle-keyboard.ts` با گارد کامل روی عناصر قابل‌ویرایش (`INPUT`/`TEXTAREA`/`SELECT`/`isContentEditable`)، دیالوگ‌های باز (`[role="dialog"]` و `tutorialOpen`) و `e.repeat` روی `Enter`. همچنین اصلاح تایپوی `"آفرین!"` و استفاده از `resolveActiveStreak` در `daily-chip.tsx` (یا حذف آن در صورت عدم اتصال در هاب).
  - Dependencies: `TASK-003`
  - Acceptance Criteria:
    - [x] تایپ کردن در کادر جست‌وجوی سراسری (`Ctrl+K`) یا هر input دیگر هیچ حرفی به جدول وردل اضافه نکند.
    - [x] نگه داشتن کلید `Enter` باعث اسپم شدن Toast خطا نشود.
  - **نتیجهٔ ممیزی و راستی‌آزمایی اجرا (`2026-12-04`) — تکمیل Phase 1 (Milestone M1):**
    - **فایل‌های ساخته‌شده:** `src/components/book/games/wordle/use-wordle-keyboard.ts` (106 خط — تابع خالص `shouldIgnoreWordleKeyEvent` و هوک `useWordleKeyboard` با گارد کامل روی `INPUT`/`TEXTAREA`/`SELECT`/`contentEditable`/دیالوگ باز/`tutorialOpen` و `e.repeat` روی `Enter`)، `src/components/book/games/wordle/wordle-keyboard-and-midnight.test.ts` (126 خط).
    - **تغییرات `daily-chip.tsx` (134 خط):** اصلاح تایپوی `"آفرید!"` → `"آفرین!"`، اتصال به `resolveActiveStreak` و اسنپ‌شات‌های کَش‌شدهٔ `getDailyStateSnapshot`/`getWordleMetaSnapshot` (آماده برای اتصال در هاب در فازهای بعدی بدون ایجاد کد خراب).
    - **ممیزی سقف حجم و مرورگر زنده (`Chromium 1440×900`):** تمام ۱۸ فایل ماژول `wordle/` زیر `186` خط هستند (حداکثر `185` خط در `use-wordle-game.ts`). در تست زنده: باز کردن جست‌وجوی سراسری (`Ctrl+K`) و تایپ `"hello"` هیچ حرفی به ردیف دوم جدول نشت نداد (`ردیف ۲ حرف ۱ — خالی`)، ارسال ۴ رویداد `Enter` با `repeat: true` هیچ Toast خطایی ایجاد نکرد (`toasts: 0 → 0`)، و تایپ عادی `"d"` روی تخته بلافاصله ثبت شد (`ردیف ۲ حرف ۱: D`) با `Errors: 0, Warnings: 0`.
    - **وضعیت بیلد و لینت:** `compile_applet` و `lint_applet` بدون خطا تأیید شدند.

---

### Phase 2 — Architecture and Code Quality (بازآرایی لایه‌ها و موتور خالص)

**Milestone M2:** جداسازی کامل منطق خالص در `wordle-engine.ts`، اتصال واقعی `smartPick`، حذف سیم‌کشی مردهٔ `HintCoach` و کاهش حجم همهٔ فایل‌ها زیر `165` خط.

- [x] **TASK-005 — استخراج موتور خالص `wordle-engine.ts` و اتصال `smartPick` به حالت بی‌نهایت (`ARCH-002`, `BUG-008`, `QUAL-003`, `PERF-004`)**
  - Finding: `ARCH-002`, `BUG-008`, `QUAL-003`, `PERF-004`
  - Priority: `P1`
  - Complexity: `M`
  - Relevant files: `src/components/book/games/wordle/wordle-engine.ts` (جدید)، `src/components/book/games/wordle/wordle-engine.test.ts` (جدید)، `src/components/book/games/wordle/helpers.ts`, `src/components/book/games/wordle/daily-finish.ts`, `src/components/book/games/wordle/types.ts`, `src/components/book/games/wordle/use-wordle-game.ts`, `src/components/book/games/wordle/use-wordle-actions.ts`
  - Description: استخراج توابع خالص ساخت استخر و نقشهٔ `Map<string, VocabEntry>` (`buildWordlePools`)، انتخاب واژهٔ روزانه (`pickDailyWord`)، انتخاب واژهٔ بی‌نهایت با `smartPick` و پرهیز از تکرار واژگان اخیر (`pickInfiniteWord`)، محاسبهٔ `buildKeyStatusMap`، ارزیابی حدس و `infiniteScopeOf(len)` به `wordle-engine.ts`؛ اصلاح کامنت مثال `judgeVerdicts` در `helpers.ts`؛ و حفظ سازگاری قرارداد `launch-readiness-v28-audit.test.ts` هنگام تغییر کتاب.
  - Dependencies: `TASK-002`, `TASK-003`
  - Acceptance Criteria:
    - [x] `wordle-engine.ts` کاملاً خالص (بدون ایمپورت React/DOM) و `≤160` خط باشد.
    - [x] حالت بی‌نهایت از `smartPick` استفاده کند و تا اتمام استخر واژهٔ دور قبلی را بلافاصله تکرار نکند.
    - [x] `src/lib/launch-readiness-v28-audit.test.ts` و `games-architecture-audit.test.ts` با `0` خطا در محدودهٔ ماژول `wordle/` پاس شوند.
  - **نتیجهٔ ممیزی و راستی‌آزمایی اجرا (`2026-12-04`):**
    - **فایل‌های ساخته‌شده:** `src/components/book/games/wordle/wordle-engine.ts` (137 خط — بدون ایمپورت React/DOM، شامل `buildWordlePools` با نقشهٔ O(1) `entryByLen`، `pickDailyWord`، `resolveInfiniteLevel`، `pickInfiniteWord` متصل به `smartPick` با جلوگیری از تکرار تا اتمام استخر و پرهیز از تکرار پیاپی در چرخش استخر، `buildKeyStatusMap`، `evaluateGuess` و `infiniteScopeOf`)، `src/components/book/games/wordle/wordle-engine.test.ts` (120 خط — ۶ تست خالص موتور و بازرسی عدم تکرار).
    - **فایل‌های ویرایش‌شده:** `src/components/book/games/wordle/helpers.ts` (120 خط — اصلاح مثال نادرست کامنت `judgeVerdicts` برای `erase × speed` و انتقال `buildWordlePoolsByLen` به موتور)، `src/components/book/games/wordle/daily-finish.ts` (144 خط — استفاده از `infiniteScopeOf`)، `src/components/book/games/wordle/types.ts` (85 خط — جایگزینی `poolSet` با `poolMap` و افزودن `recentWordsRef`)، `src/components/book/games/wordle/use-wordle-game.ts` (174 خط — استفاده از `wordle-engine.ts` و ریست `recentWordsRef` در `[activeBookId]`)، `src/components/book/games/wordle/use-wordle-actions.ts` (164 خط — استفاده از `evaluateGuess`، `resolveInfiniteLevel` و `pickInfiniteWord`).
    - **ممیزی سقف حجم و تست‌های معماری:** هر ۲۰ فایل ماژول `wordle/` زیر `175` خط هستند (حداکثر `174` خط؛ `wordle-engine.ts` معادل `137` خط `≤ 160`). تمام `25/25` تست واحد `wordle/*.test.ts`، قرارداد `useWordleGame` در `launch-readiness-v28-audit.test.ts`، و قواعد `O4` و سقف `190` خط برای همهٔ فایل‌های `wordle/` در `games-architecture-audit.test.ts` با `0` خطا پاس شدند. (یادداشت ممیزی خارج از محدوده: فایل‌های از پیش موجود خارج از `wordle/` شامل `quiz/quiz-history-card.tsx` با 195 خط و `fps/` با >200 خط بدون دست‌کاری باقی ماندند.)
    - **راستی‌آزمایی مرورگر زنده (`Chromium 1440×900`):** شروع دور بی‌نهایت ۵حرفی با `smartPick` و ارسال حدس `earth` (`ردیف ۱ حرف ۱: E — خاکستری`) و تغییر به حالت بی‌نهایت ۴حرفی (`۴حرفی` با `4` ستون فعال) بدون خطای کنسول (`Errors: 0, Warnings: 0`) تأیید شد.
    - **وضعیت بیلد و لینت:** `compile_applet` و `lint_applet` بدون خطا تأیید شدند.

- [x] **TASK-006 — تعیین تکلیف `useHintCoach` و جداسازی `TUTORIAL_STEPS` (`BUG-007`, `ARCH-004`)**
  - Finding: `BUG-007`, `ARCH-004`
  - Priority: `P1`
  - Complexity: `S`
  - Relevant files: `src/components/book/games/wordle/tutorial-steps.tsx` (جدید)، `src/components/book/games/wordle/setup-panel.tsx`, `src/components/book/games/wordle/playing-view.tsx`, `src/components/book/games/wordle/done-view.tsx`, `src/components/book/games/wordle/types.ts`, `src/components/book/games/wordle/index.tsx`, `src/components/book/games/wordle/use-wordle-game.ts`, `src/components/book/games/wordle/use-wordle-actions.ts`, `src/components/book/games/wordle/wordle-engine.test.ts`
  - Description: انتقال `TUTORIAL_STEPS` به `tutorial-steps.tsx` برای حذف وابستگی عرضی `PlayingView`/`DoneView` به `SetupPanel`؛ و رفع سیم‌کشی مردهٔ `useHintCoach` (یا اتصال واقعی آن به `DoneView` بدون `reset()` بین دورهای بی‌نهایت، یا حذف کامل وابستگی مرده و جایگزینی با سرنخ آموزشی بومی وردل).
  - Dependencies: `TASK-005`
  - Acceptance Criteria:
    - [x] `PlayingView` و `DoneView` هیچ ایمپورتی از `setup-panel.tsx` نداشته باشند.
    - [x] هیچ هوک یا کامپوننت غیرقابل‌دسترس (`dead wiring`) در ماژول باقی نماند.
  - **نتیجهٔ ممیزی و راستی‌آزمایی اجرا (`2026-12-04`) — تکمیل Phase 2 (Milestone M2):**
    - **تصمیم معماری برای `BUG-007`:** بررسی `/src/components/book/games/kit/hint-coach.tsx` تأیید کرد که `useHintCoach` تنها پس از `3` بار فراخوانی `recordMistake` فعال می‌شود، اما در وردل هر بار `startDaily`/`startInfinite` تابع `reset()` را صدا می‌زد، `recordMistake` تنها هنگام باخت (`rowsUsed === 6`) اجرا می‌شد و `{hint.element}` در `PlayingView` بلافاصله unmount می‌شد. از آن‌جا که وردل سرنخ بومی معنی فارسی + تصویر پس از حدس سوم دارد، سیم‌کشی مردهٔ `useHintCoach` (`hint`, `hintRef`, `{hint.element}`) به‌طور کامل از ماژول حذف شد.
    - **فایل ساخته‌شده:** `src/components/book/games/wordle/tutorial-steps.tsx` (22 خط — استخراج مستقل `TUTORIAL_STEPS` بدون هیچ وابستگی به `SetupPanel`).
    - **فایل‌های ویرایش‌شده:** `src/components/book/games/wordle/setup-panel.tsx` (148 خط — ایمپورت از `./tutorial-steps` و حذف ایمپورت‌های بلااستفادهٔ `Target`/`Palette`)، `src/components/book/games/wordle/playing-view.tsx` (142 خط — ایمپورت از `./tutorial-steps` و حذف `useHintCoach`/`hint`/`{hint.element}`)، `src/components/book/games/wordle/done-view.tsx` (150 خط — ایمپورت از `./tutorial-steps` بدون وابستگی به `setup-panel.tsx`)، `src/components/book/games/wordle/types.ts` (83 خط — حذف `hintRef` و تایپ `useHintCoach`)، `src/components/book/games/wordle/index.tsx` (99 خط — حذف prop مردهٔ `hint`)، `src/components/book/games/wordle/use-wordle-game.ts` (156 خط — حذف `useHintCoach`/`hintRef` و حفظ کامل قرارداد `launch-readiness-v28-audit.test.ts`)، `src/components/book/games/wordle/use-wordle-actions.ts` (164 خط — حذف فراخوانی‌ها و وابستگی‌های `hintRef`)، `src/components/book/games/wordle/wordle-engine.test.ts` (144 خط — افزودن تست بازگشتی جداسازی `TUTORIAL_STEPS`، حذف کامل `useHintCoach`/`hint-coach`/`hintRef` و الزام سقف `≤ 165` خط Milestone M2).
    - **ممیزی سقف حجم و تست‌های واحد (Milestone M2 تکمیل شد):** تمام `22` فایل ماژول `src/components/book/games/wordle/` اکنون زیر `165` خط هستند (حداکثر `164` خط در `use-wordle-actions.ts` و `156` خط در `use-wordle-game.ts`). تمام `26/26` تست واحد `wordle/*.test.ts` و قرارداد `useWordleGame` در `launch-readiness-v28-audit.test.ts` با `0` خطا پاس شدند.
    - **راستی‌آزمایی مرورگر زنده (`Chromium 1440×900`):** نمایش خودکار هر ۳ گام `TUTORIAL_STEPS` در `SetupPanel`، شروع دور بی‌نهایت، باز کردن مجدد راهنما از دکمهٔ «راهنمای بازی» داخل `PlayingView`، بستن با `Escape` و ادامهٔ تایپ (`ردیف ۱ حرف ۱: E`) بدون خطای React/JS در ماژول وردل تأیید شد.
    - **وضعیت بیلد و لینت:** `compile_applet` و `lint_applet` بدون خطا تأیید شدند.

---

### Phase 3 — UI/UX and Accessibility (چیدمان موبایل، WAI-ARIA، تایپوگرافی و تکمیل `DoneView`)

**Milestone M3:** تجربهٔ تک‌صفحه‌ای بی‌نقص در موبایل `390×844` و دسکتاپ `1440×900`، انطباق کامل WAI-ARIA و `DS_CLEAN_ZERO`، و تکمیل `DoneView`.

- [x] **TASK-007 — اصلاح چیدمان تک‌صفحه‌ای موبایل و دسکتاپ (`UIUX-001`)**
  - Finding: `UIUX-001`
  - Priority: `P1`
  - Complexity: `M`
  - Relevant files: `src/components/book/games/wordle/playing-view.tsx`, `src/components/book/games/wordle/wordle-board.tsx` (جدید)، `src/components/book/games/wordle/wordle-keyboard.tsx`
  - Description: استخراج `wordle-board.tsx` و تنظیم ابعاد واکنش‌گرای کاشی‌ها و فواصل بر اساس طول واژه (`4/5/6`) و ارتفاع دیدگاه (`dvh`) تا حتی پس از ظاهر شدن کارت سرنخ حدس سوم، تمام ۶ ردیف گرید و هر ۳ ردیف کیبورد لمسی در موبایل `390×844` (بالای نوار ناوبری پایین) و دسکتاپ `1440×900` بدون اسکرول اجباری و با `overflowX === 0` نمایش داده شوند.
  - Dependencies: `TASK-005`
  - Acceptance Criteria:
    - [x] در کرومیوم موبایل (`390×844`) و دسکتاپ (`1440×900`) هم در حدس اول و هم پس از حدس سوم، `overflowX === 0` و هر ۳ ردیف کیبورد کاملاً داخل دیدگاه قابل لمس باشند.
    - [x] ارتفاع تمام کلیدهای کیبورد `≥44px` بماند و عرض آن‌ها در موبایل بهینه‌سازی شود.
  - **نتیجهٔ ممیزی و راستی‌آزمایی اجرا (`2026-12-04`):**
    - `wordle-board.tsx` (136 خط، با `React.memo` و `useMemo` روی ماتریس احکام) استخراج شد و ابعاد کاشی‌ها بر اساس `activeLen` (`4/5/6`)، واحد ارتفاع دیدگاه (`clamp(..., dvh, ...)`) و حالت فشردهٔ `compact={showVisualClue}` پس از حدس سوم تنظیم شد؛ همچنین `wordle-keyboard.tsx` (86 خط، با `React.memo` و `min-h-11` معادل `44px`) و `playing-view.tsx` (127 خط) برای نمایش تک‌صفحه‌ای بالای نوار ناوبری موبایل بهینه شدند.
    - در کرومیوم زنده روی موبایل `390×844` (حتی پس از حدس سوم با کارت سرنخ فعال) و دسکتاپ `1440×900`، هر ۶ ردیف جدول و هر ۳ ردیف کیبورد لمسی کاملاً بالای لبهٔ پایین دیدگاه و با `overflowX === 0` تأیید شدند.

- [x] **TASK-008 — افزودن ساختار استاندارد WAI-ARIA Grid و برچسب‌های گویای کیبورد (`UIUX-002`)**
  - Finding: `UIUX-002`
  - Priority: `P1`
  - Complexity: `S`
  - Relevant files: `src/components/book/games/wordle/wordle-board.tsx`, `src/components/book/games/wordle/wordle-keyboard.tsx`
  - Description: افزودن `role="grid"`، `aria-rowcount={MAX_ROWS}`، `aria-colcount={activeLen}`، `role="row"` (`aria-rowindex`) و `role="gridcell"` (`aria-colindex`) به گرید حدس‌ها، و درج وضعیت حکم فعلی هر حرف در `aria-label` کلیدهای کیبورد (مثلاً «حرف R — زرد، هست ولی جای دیگر»).
  - Dependencies: `TASK-007`
  - Acceptance Criteria:
    - [x] در DOM زنده `role="grid"` دارای دقیقاً `6` عنصر `role="row"` و `6 × activeLen` عنصر `role="gridcell"` باشد.
    - [x] کلیدهای داوری‌شده وضعیت رنگی خود را در `aria-label` به فارسی اعلام کنند.
  - **نتیجهٔ ممیزی و راستی‌آزمایی اجرا (`2026-12-04`):**
    - ساختار کامل `role="grid"` (`aria-rowcount={MAX_ROWS}`, `aria-colcount={activeLen}`), `role="row"` (`aria-rowindex`) و `role="gridcell"` (`aria-colindex`) در `wordle-board.tsx` پیاده‌سازی شد و کلیدهای داوری‌شده در `wordle-keyboard.tsx` وضعیت فارسی خود را از `VERDICT_FA[st]` در `aria-label` اعلام می‌کنند.

- [x] **TASK-009 — پاکسازی تایپوگرافی `<12px`، حذف ایموجی خام، Bidi ایمن و نشانگر غیررنگی (`UIUX-004`, `UIUX-006`)**
  - Finding: `UIUX-004`, `UIUX-006`
  - Priority: `P2`
  - Complexity: `S`
  - Relevant files: `src/components/book/games/wordle/setup-panel.tsx`, `src/components/book/games/wordle/playing-view.tsx`, `src/components/book/games/wordle/wordle-board.tsx`, `src/components/book/games/wordle/wordle-keyboard.tsx`, `src/components/book/games/wordle/done-view.tsx`, `src/components/book/games/wordle/daily-chip.tsx`, `src/components/book/games/wordle/daily-finish.ts`, `src/components/book/games/wordle/wordle-engine.ts`, `src/components/book/games/wordle/use-wordle-game.ts`
  - Description: ارتقای تمام متون فارسی زیر `12px` به حداقل `text-xs` (`12px`)؛ حذف ایموجی‌های خام (`🎉`, `🏆`, `⏸`, `▶`) از عنوان‌ها، توست‌ها و `liveMsg`؛ محصور کردن واژگان انگلیسی و تاریخ‌ها در `<bdi dir="ltr">`؛ و افزودن تمایز غیررنگی ظریف (نشانگر نقطه‌ای/آیکون گوشه) روی کاشی‌های `correct`/`present` برای کاربران دارای کوررنگی.
  - Dependencies: `TASK-007`, `TASK-008`
  - Acceptance Criteria:
    - [x] صفر متن فارسی با اندازهٔ کمتر از `12px` و صفر ایموجی سیستمی در تمام فایل‌های `wordle/` وجود داشته باشد.
    - [x] تمام واژگان لاتین در متن‌های فارسی درون `<bdi dir="ltr">` رندر شوند.
  - **نتیجهٔ ممیزی و راستی‌آزمایی اجرا (`2026-12-04`):**
    - تمام متون `<12px` (`text-[10px]` / `text-[11px]`) در همهٔ فایل‌های ماژول به `text-xs` (`12px`) ارتقا یافتند؛ تمام ایموجی‌ها و نمادهای خام (`🎉`, `🏆`, `⏸`, `▶`, `✓`, `⌫`) از کل فایل‌های اجرایی `wordle/` (شامل `daily-finish.ts`، `wordle-engine.ts`، `use-wordle-game.ts`، `setup-panel.tsx`، `daily-chip.tsx` و `wordle-keyboard.tsx`) حذف و با آیکون‌های Lucide جایگزین شدند؛ واژگان انگلیسی، `pos` و تاریخ‌ها درون `<bdi dir="ltr">` قرار گرفتند؛ و نشانگر غیررنگی (تیک برای `correct` و حلقهٔ توخالی برای `present`) روی کاشی‌ها، کلیدهای کیبورد و کارت اشتراک افزوده شد.

- [x] **TASK-010 — یکپارچه‌سازی و تکمیل `DoneView`: `<SpeakButton>`، کانفتی، `gameName` و کارت اشتراک بدون اسپویل (`UIUX-003`, `UIUX-005`, `QUAL-002`, `GROW-001`)**
  - Finding: `UIUX-003`, `UIUX-005`, `QUAL-002`, `GROW-001`
  - Priority: `P1`
  - Complexity: `M`
  - Relevant files: `src/components/book/games/wordle/done-view.tsx`, `src/components/book/games/wordle/index.tsx`, `src/components/book/games/wordle/use-wordle-game.ts`, `src/components/book/games/wordle/wordle-share-card.tsx` (جدید)، `src/components/book/games/wordle/wordle-share.ts` (جدید)، `src/components/book/games/wordle/wordle-ui-and-share.test.ts` (جدید)
  - Description: ادغام کد تکراری `DailyDoneView` و `InfiniteDoneView` در یک بدنهٔ مشترک؛ افزودن `<SpeakButton word={answerEntry.word} size="md" />` به `WordSummaryCard`؛ ارسال `gameName="وردل ویژن"`، `celebrate={won}`، `replayLabel="ادامه در حالت بی‌نهایت"` در حالت روزانه و `reviewItems` در صورت باخت؛ ساخت کارت اشتراک‌گذاری بدون اسپویل با ماتریس رنگی حدس‌ها و دکمهٔ کپی متن (با fallback کلیپ‌بورد و Toast)؛ و جلوگیری از لو رفتن واژهٔ روزانه در کارت تصویر اشتراک‌گذاری `ResultScreen`.
  - Dependencies: `TASK-002`, `TASK-009`
  - Acceptance Criteria:
    - [x] `<SpeakButton size="md">` در `WordSummaryCard` قابل کلیک و فعال باشد.
    - [x] کانفتی روی برد/رکورد جدید اجرا شود و نام بازی در کارت اشتراک «وردل ویژن» باشد (نه `wordle`).
    - [x] خلاصهٔ متنی کپی‌شدهٔ چالش روزانه هیچ اشاره‌ای به حروف واژهٔ امروز (اسپویل) نداشته باشد و تاریخ آن درون `<bdi dir="ltr">` بدون جداکنندهٔ هزارگان نمایش یابد.
  - **نتیجهٔ ممیزی و راستی‌آزمایی کل Phase 3 (Milestone M3 تکمیل شد — `2026-12-04`):**
    - **فایل‌های ساخته‌شده:** `src/components/book/games/wordle/wordle-board.tsx` (136 خط)، `src/components/book/games/wordle/wordle-share.ts` (59 خط — خالص بدون React/DOM)، `src/components/book/games/wordle/wordle-share-card.tsx` (145 خط)، `src/components/book/games/wordle/wordle-ui-and-share.test.ts` (95 خط).
    - **فایل‌های ویرایش‌شده:** `src/components/book/games/wordle/done-view.tsx` (156 خط — یکپارچه‌سازی در `WordleDoneView`، افزودن `<SpeakButton text={answerEntry.word} size="md" />`، `gameName="وردل ویژن"`، `celebrate={won}` + `fireConfetti()` روی برد، `replayLabel="ادامه در حالت بی‌نهایت"`، `reviewItems` روی باخت، عنوان بدون اسپویل در `ResultScreen` و رندر `<WordleShareCard />`)، `src/components/book/games/wordle/playing-view.tsx` (127 خط)، `src/components/book/games/wordle/wordle-keyboard.tsx` (86 خط)، `src/components/book/games/wordle/setup-panel.tsx` (148 خط)، `src/components/book/games/wordle/daily-chip.tsx` (134 خط)، `src/components/book/games/wordle/daily-finish.ts` (144 خط)، `src/components/book/games/wordle/wordle-engine.ts` (137 خط)، `src/components/book/games/wordle/use-wordle-game.ts` (156 خط)، `src/components/book/games/wordle/index.tsx` (105 خط).
    - **ممیزی سقف حجم و تست‌ها:** تمام `26` فایل ماژول `src/components/book/games/wordle/` زیر `165` خط هستند (حداکثر `164` خط). تمام `30/30` تست واحد `wordle/*.test.ts` و قرارداد `useWordleGame` در `launch-readiness-v28-audit.test.ts` با `0` خطا پاس شدند.
    - **راستی‌آزمایی مرورگر زنده (`Chromium Mobile 390×844` و `Desktop 1440×900`):** چیدمان تک‌صفحه‌ای پس از حدس سوم در موبایل و دسکتاپ با `overflowX === 0`، ساختار `role="grid"`/`row`/`gridcell`، نشانگرهای کوررنگی روی کاشی/کیبورد/کارت اشتراک، `<SpeakButton size="md">`، شلیک کانفتی روی برد، برچسب «ادامه در حالت بی‌نهایت»، تاریخ `<bdi dir="ltr">` بدون جداکنندهٔ هزارگان و عملکرد کپی بدون اسپویل + Toast (`نتیجهٔ بدون اسپویل کپی شد`) در صفحهٔ زنده تأیید شدند.
    - **وضعیت بیلد و لینت:** `compile_applet` و `lint_applet` بدون خطا تأیید شدند.

---

### Phase 4 — Feature Enhancements (ارتقاهای آموزشی و محصولی تأییدشده)

**Milestone M4:** فیلتر درس و تمرکز SRS در حالت بی‌نهایت، آمار توزیع حدس‌ها و تصمیم نهایی اتصال `WordleDailyChip`.

- [x] **TASK-011 — افزودن فیلتر درس و نشان واژگان ضعیف (`countWeak`) در حالت بی‌نهایت (`MISS-001`)**
  - Finding: `MISS-001`
  - Priority: `P2`
  - Complexity: `M`
  - Relevant files: `src/components/book/games/wordle/wordle-rules.ts` (جدید)، `src/components/book/games/wordle/setup-infinite-options.tsx` (جدید)، `src/components/book/games/wordle/setup-panel.tsx`, `src/components/book/games/wordle/wordle-engine.ts`, `src/components/book/games/wordle/use-wordle-game.ts`, `src/components/book/games/wordle/use-wordle-actions.ts`
  - Description: افزودن انتخاب اختیاری «همهٔ درس‌ها» یا یک درس مشخص (فقط درس‌هایی که استخرشان در طول انتخاب‌شده `≥ MIN_POOL` است) در حالت بی‌نهایت همراه با نمایش شمارندهٔ واژگان ضعیف SRS (`countWeak`)؛ استخر حالت روزانه همچنان تمام کتاب باقی می‌ماند تا بذر روزانه دست‌نخورده بماند.
  - Dependencies: `TASK-005`
  - Acceptance Criteria:
    - [x] انتخاب درس در حالت بی‌نهایت تنها واژگان همان درس را انتخاب کند و هنگام تغییر کتاب به‌صورت امن به «همهٔ درس‌ها» برگردد.
    - [x] بذر و استخر حالت روزانه ۱۰۰٪ بدون تغییر باقی بمانند.

- [x] **TASK-012 — افزودن آمار توزیع حدس‌ها (`1–6`) و سوئیچ اختیاری «چالش سخت» (`MISS-002`, `GROW-003`, `GROW-004`)**
  - Finding: `MISS-002`, `GROW-003`, `GROW-004`
  - Priority: `P3`
  - Complexity: `M`
  - Relevant files: `src/components/book/games/wordle/stats-store.ts` (جدید)، `src/components/book/games/wordle/wordle-stats-card.tsx` (جدید)، `src/components/book/games/wordle/wordle-rules.ts` (جدید)، `src/components/book/games/wordle/wordle-engine.ts`, `src/components/book/games/wordle/setup-panel.tsx`, `src/components/book/games/wordle/playing-view.tsx`, `src/components/book/games/wordle/done-view.tsx`, `src/components/book/games/wordle/daily-finish.ts`
  - Description: ذخیرهٔ آمار سبک per-book (`played`, `won`, `dist: [n1..n6]`) با نمایش میله‌ای فشرده در `DoneView`؛ و افزودن سوئیچ اختیاری «چالش سخت» (`Hard Mode`) با اعتبارسنجی خالص `validateHardModeGuess` در `wordle-engine.ts` که استفاده از حروف سبز و زرد کشف‌شده را در حدس بعدی الزامی می‌کند.
  - Dependencies: `TASK-005`, `TASK-010`
  - Acceptance Criteria:
    - [x] در حالت «چالش سخت»، ارسال حدس بدون حرف سبز یا زرد کشف‌شده با پیام مشخص و بدون مصرف ردیف رد شود.
    - [x] نمودار توزیع حدس‌ها پس از هر برد/باخت به‌درستی به‌روز شود و per-book ایزوله باشد.

- [x] **TASK-013 — همگام‌سازی یا پاکسازی `WordleDailyChip` در هاب بازی‌ها (`GROW-002`)**
  - Finding: `ARCH-001`, `GROW-002`
  - Priority: `P2`
  - Complexity: `S`
  - Relevant files: `src/components/book/games/wordle/daily-chip.tsx`, `src/components/book/games/games-hub.tsx`
  - Description: تصمیم نهایی روی `daily-chip.tsx`: اتصال تمیز آن در هاب بازی‌ها پس از اصلاح باگ استریک و تایپوی «آفرین!» و انطباق با سقف `12px` و عدم وجود ایموجی خام، یا حذف آن در صورت ترجیح نگه‌داشتن هاب بدون بنر اختصاصی.
  - Dependencies: `TASK-004`, `TASK-009`
  - Acceptance Criteria:
    - [x] هیچ فایل UI یتیم و بدون مصرف‌کننده‌ای در پوشهٔ `wordle/` باقی نماند.
  - **نتیجهٔ ممیزی و راستی‌آزمایی کل Phase 4 (Milestone M4 تکمیل شد — `2026-12-04`):**
    - **فایل‌های ساخته‌شده:** `src/components/book/games/wordle/wordle-rules.ts` (103 خط — توابع خالص `getEligibleLessons`، `filterPoolByLesson` و `validateHardModeGuess` با پشتیبانی کامل از جایگاه سبز و تعداد تکرار حروف زرد/سبز)، `src/components/book/games/wordle/stats-store.ts` (108 خط — ذخیرهٔ per-book با کلید `visionone:wordle-stats:{bookId}`، پاکسازی امن ورودی، کش ارجاعی پایدار `getWordleStatsSnapshot` برای `useSyncExternalStore` و اعلان `notifyGameData`)، `src/components/book/games/wordle/setup-infinite-options.tsx` (146 خط — انتخاب طول واژه، چیپ‌های درس مجاز، شمارندهٔ واژگان ضعیف `countWeak` و سوئیچ دسترس‌پذیر `role="switch"` برای «چالش سخت»)، `src/components/book/games/wordle/wordle-stats-card.tsx` (76 خط — نمودار میله‌ای توزیع حدس‌های ۱ تا ۶ و درصد برد per-book در `DoneView`)، `src/components/book/games/wordle/wordle-phase4.test.ts` (125 خط).
    - **فایل‌های ویرایش‌شده:** `src/components/book/games/wordle/wordle-engine.ts` (139 خط — re-export توابع خالص فاز ۴ بدون نقض سقف `160` خط)، `src/components/book/games/wordle/types.ts` (92 خط)، `src/components/book/games/wordle/daily-finish.ts` (146 خط — ثبت همگام آمار در `commitWordleResult`)، `src/components/book/games/wordle/use-wordle-game.ts` (159 خط — استیت `selectedLesson` با ریست خودکار در تغییر کتاب، `infinitePool`، `weakCount` با `countWeak`، `hardMode` و `bookStats` بدون کوچک‌ترین تغییر در استخر/بذر روزانه)، `src/components/book/games/wordle/use-wordle-actions.ts` (163 خط — اعمال `validateHardModeGuess` در `submitGuess` با لرزش ردیف، پیام خطا و بدون مصرف ردیف)، `src/components/book/games/wordle/setup-panel.tsx` (147 خط)، `src/components/book/games/wordle/playing-view.tsx` (132 خط — نشان فشردهٔ «سخت»)، `src/components/book/games/wordle/done-view.tsx` (160 خط — نمایش `<WordleStatsCard />`)، `src/components/book/games/wordle/index.tsx` (115 خط)، `src/components/book/games/wordle/daily-chip.tsx` (134 خط)، `src/components/book/games/games-hub.tsx` (189 خط — اتصال تمیز `<WordleDailyChip />` در ردیف ویژهٔ هاب).
    - **ممیزی سقف حجم و تست‌ها:** تمام `30` فایل پوشهٔ `src/components/book/games/wordle/` زیر `165` خط (حداکثر `163` خط) و `games-hub.tsx` برابر `189` خط (`≤ 190`) هستند؛ صفر فایل UI یتیم در `wordle/` باقی ماند. تمام `34/34` تست واحد `wordle/*.test.ts` و قرارداد `useWordleGame` در `launch-readiness-v28-audit.test.ts` با `0` خطا پاس شدند.
    - **راستی‌آزمایی مرورگر زنده (`Chromium Desktop 1440×900` و `Mobile 390×844`):** نمایش و کلیک‌پذیری `WordleDailyChip` در `GamesHub` (در هر دو حالت «آماده است» و «پیدا شد»)، فیلتر درس‌های مجاز (`همهٔ درس‌ها`، `درس ۱..۴`) با به‌روزرسانی آنی شمارندهٔ استخر، سوئیچ `role="switch"` «چالش سخت»، نشان «سخت» در `PlayingView`، رد واقعی حدس ناقض (`DRINK` پس از کشف `E` سبز در جایگاه ۵ با پیام «در حالت سخت، حرف E باید در جایگاه ۵ باشد» و بدون مصرف ردیف)، و رندر نمودار میله‌ای `WordleStatsCard` در `DoneView` روی دسکتاپ و موبایل با `overflowX === false` و `0` خطای کنسول تأیید شدند (و شکسته‌شدن برچسب آمار در هدر موبایل کارت آمار با `flex-wrap` و `whitespace-nowrap` اصلاح شد).
    - **وضعیت بیلد و لینت:** `compile_applet` و `lint_applet` بدون خطا تأیید شدند.

---

### Phase 5 — Performance and Reliability (بهینه‌سازی عملکرد و پایداری)

**Milestone M5:** حذف رندرهای اضافی حین تایپ و پشتیبانی کامل از کاهش حرکت (`prefers-reduced-motion`).

- [x] **TASK-014 — مموایزیشن `WordleBoard`، ردیف‌های گرید و `WordleKeyboard` (`PERF-001`)**
  - Finding: `PERF-001`
  - Priority: `P2`
  - Complexity: `S`
  - Relevant files: `src/components/book/games/wordle/wordle-board.tsx`, `src/components/book/games/wordle/wordle-keyboard.tsx`, `src/components/book/games/wordle/playing-view.tsx`, `src/components/book/games/wordle/use-wordle-actions.ts`, `src/components/book/games/wordle/use-wordle-game.ts`, `src/components/book/games/wordle/types.ts`
  - Description: محاسبهٔ یک‌بارهٔ آرایهٔ احکام ردیف‌های ثبت‌شده با `useMemo` به‌جای صدا زدن `judgeVerdicts` در هر حرف تایپ‌شده؛ اعمال `React.memo` روی `WordleBoard`، `WordleTileRow` و `WordleKeyboard` همراه با تثبیت ارجاع callbackها.
  - Dependencies: `TASK-007`, `TASK-008`
  - Acceptance Criteria:
    - [x] تایپ کردن در ردیف فعال باعث بازمحاسبهٔ `judgeVerdicts` روی ردیف‌های قبلی یا رندر مجدد `WordleKeyboard` نشود.

- [x] **TASK-015 — پشتیبانی کامل از کاهش حرکت در انیمیشن فلیپ و قفل ورودی (`PERF-003`)**
  - Finding: `PERF-003`
  - Priority: `P2`
  - Complexity: `S`
  - Relevant files: `src/components/book/games/wordle/reduced-motion.ts` (جدید)، `src/components/book/games/wordle/use-wordle-actions.ts`, `src/components/book/games/wordle/wordle-board.tsx`
  - Description: خواندن وضعیت کاهش حرکت از `globalFeedbackBus` (`getAccessibility().reduceMotion` / `isReducedMotion`)، ذخیرهٔ محلی و `window.matchMedia("(prefers-reduced-motion: reduce)")` در `submitGuess` برای آشکارسازی آنی ردیف بدون قفل `1,450ms` و انیمیشن چرخشی.
  - Dependencies: `TASK-014`
  - Acceptance Criteria:
    - [x] در حالت کاهش حرکت، حکم ردیف ثبت‌شده بدون انتظار `1.45s` و بدون چرخش سه‌بعدی نمایش داده شود و پایان بازی بی‌درنگ ثبت گردد.
  - **نتیجهٔ ممیزی و راستی‌آزمایی کل Phase 5 (Milestone M5 تکمیل شد — `2026-12-04`):**
    - **فایل‌های ساخته‌شده:** `src/components/book/games/wordle/reduced-motion.ts` (101 خط — `isWordleReducedMotion`، هوک واکنشی SSR-safe `useWordleReducedMotion` با `useSyncExternalStore`، و زمان‌بند تست‌پذیر `scheduleRowReveal` برای آشکارسازی آنی بدون قفل و تایمر در کاهش حرکت)، `src/components/book/games/wordle/wordle-phase5.test.ts` (125 خط).
    - **فایل‌های ویرایش‌شده:** `src/components/book/games/wordle/wordle-board.tsx` (137 خط — استخراج `WordleTileRow` با `React.memo` و ارسال props ایزولهٔ هر ردیف + `useMemo` روی `rowVerdicts` + رندر تخت کاشی‌ها با `data-reduced-motion="true"` و بدون `.flip-inner`/`.match-shake` در کاهش حرکت)، `src/components/book/games/wordle/wordle-keyboard.tsx` (86 خط — `React.memo` + `motion-safe:active:scale-95`)، `src/components/book/games/wordle/playing-view.tsx` (134 خط — `useCallback` برای `handleMuteToggle` و `motion-safe:rise-in`)، `src/components/book/games/wordle/types.ts` (92 خط — جایگزینی `input` با `inputRef` در `UseWordleActionsArgs`)، `src/components/book/games/wordle/use-wordle-game.ts` (159 خط — نگه‌داری و ریست `inputRef` روی تغییر کتاب)، `src/components/book/games/wordle/use-wordle-actions.ts` (164 خط — حذف وابستگی `submitGuess` به `input` با `inputRef` جهت پایداری ۱۰۰٪ ارجاع callbackها حین تایپ، و عبور از قفل `1,450ms` با `scheduleRowReveal`).
    - **ممیزی سقف حجم و تست‌ها:** تمام `32` فایل پوشهٔ `src/components/book/games/wordle/` زیر `165` خط (حداکثر `164` خط) هستند. تمام `39/39` تست واحد `wordle/*.test.ts` و قرارداد `useWordleGame` در `launch-readiness-v28-audit.test.ts` با `0` خطا پاس شدند.
    - **راستی‌آزمایی مرورگر زنده (`Chromium Desktop 1440×900` و `Mobile 390×844` با شبیه‌سازی `prefers-reduced-motion: reduce`):** تمام `30/30` کاشی با `data-reduced-motion="true"` و `0` المان چرخشی `.flip-inner` رندر شدند؛ دو حدس متوالی `EARTH` و `HOUSE` جمعاً در `686ms` (کمتر از نصف یک قفل `1,450ms`) بدون قفل ورودی ثبت و ارزیابی شدند؛ تایپ ترکیبی کیبورد فیزیکی، `Backspace` و کیبورد روی صفحه روی ردیف ۳ (`WATTE`) با `overflowX === false` و `0` خطای کنسول تأیید شد.
    - **وضعیت بیلد و لینت:** `compile_applet` و `lint_applet` بدون خطا تأیید شدند.

---

### Phase 6 — Final Validation (آزمون جامع، مستندسازی و دروازهٔ کیفیت نهایی)

**Milestone M6:** پوشش کامل آزمون واحد و قراردادی، مستندات هم‌گام و تأیید زندهٔ دسکتاپ/موبایل با صفر خطا.

- [x] **TASK-016 — تکمیل سوئیت آزمون‌های قراردادی و استاتیک `wordle-contracts.test.ts` (`QUAL-001`, `SEC-001`)**
  - Finding: `QUAL-001`, `SEC-001`, `BUG-001`..`BUG-008`, `UIUX-002`, `UIUX-004`
  - Priority: `P1`
  - Complexity: `M`
  - Relevant files: `src/components/book/games/wordle/wordle-contracts.test.ts` (جدید)، `src/components/book/games/wordle/wordle.test.ts`
  - Description: پوشش تست واحد با `node:test` برای: (۱) `daily-store.ts` (نرمال‌سازی حروف بزرگ، `durationSecs`/`elapsedSecs`/`finalized`، رد `NaN`/تاریخ خراب، کش اسنپ‌شات و ایزوله‌سازی per-book)؛ (۲) `wordle-engine.ts` (`judgeVerdicts`، `resolveActiveStreak`، `pickDailyWord`، `pickInfiniteWord` با SRS و عدم تکرار، `validateHardModeGuess`)؛ (۳) خروجی بدون اسپویل `wordle-share.ts`؛ (۴) ممیزی استاتیک فایل‌های `wordle/` (`≤185` خط، صفر ایموجی خام، `<SpeakButton size="md">`، حضور `role="grid"`/`role="row"`/`role="gridcell"`، صفر نقض `O4`).
  - Dependencies: `TASK-002`..`TASK-015`
  - Acceptance Criteria:
    - [x] تمامی تست‌های `src/components/book/games/wordle/*.test.ts` با `0` خطا پاس شوند.
    - [x] `src/lib/launch-readiness-v28-audit.test.ts` (قرارداد `useWordleGame` و سقف ۲۰۰ خط `wordle/`) و تمام بررسی‌های `wordle/` و `O4` در `games-architecture-audit.test.ts` پاس شوند.

- [x] **TASK-017 — بازنویسی و هم‌گام‌سازی کامل `wordle/README.md` (`ARCH-003`)**
  - Finding: `ARCH-003`
  - Priority: `P2`
  - Complexity: `S`
  - Relevant files: `src/components/book/games/wordle/README.md`
  - Description: به‌روزرسانی جدول ماژول‌ها با تعداد خطوط واقعی، کلیدهای `localStorage` و فیلدهای جدید `DailyState`، قرارداد `resolveActiveStreak`، موتور `wordle-engine.ts`، قراردادهای `saveAttempt`/`SRS`/`O4`/`launch-readiness-v28` و چک‌لیست QA.
  - Dependencies: `TASK-016`
  - Acceptance Criteria:
    - [x] تمامی نام فایل‌ها، کلیدهای ذخیره‌سازی و قراردادهای درج‌شده در `README.md` ۱۰۰٪ با کد واقعی منطبق باشند.

- [x] **TASK-018 — راستی‌آزمایی نهایی بیلد، لینت و QA مرورگری E2E دسکتاپ و موبایل**
  - Finding: All
  - Priority: `P0`
  - Complexity: `S`
  - Relevant files: All files under `src/components/book/games/wordle/`
  - Description: اجرای هم‌زمان `npm run build` و `npm run lint`، اجرای تمام تست‌های واحد، و آزمون زنده در کرومیوم (`1440×900` و `390×844`) شامل: Setup → شروع روزانه → تست نشت کیبورد روی جست‌وجو (`0` نشت) → حدس نامعتبر (Toast+Shake) → ۳ حدس معتبر + کارت سرنخ (بررسی جاشدن کامل کیبورد در موبایل) → تکمیل و خروج/رفرش حین فلیپ → بازبینی `DoneView` (زمان واقعی، `<SpeakButton>`، کپی بدون اسپویل، کانفتی) → حالت بی‌نهایت ۴/۵/۶ حرفی.
  - Dependencies: `TASK-016`, `TASK-017`
  - Acceptance Criteria:
    - [x] بیلد و لینت با `0` خطا و `0` هشدار پاس شوند.
    - [x] در دسکتاپ `1440×900` و موبایل `390×844`: `overflowX === 0`، کل کیبورد بالای لبهٔ پایین قابل لمس، `role="row"` برابر `6`، نشت کیبورد برابر `false`، زمان بازبینی روزانه غیرصفر و خطاهای کنسول `0` باشند.

*(نکته: تسک‌های تکمیلی `TASK-019` و `TASK-020` نیز در چارچوب تکمیل کامل نقشهٔ راه اجرا و راستی‌آزمایی شدند:)*

- [x] **TASK-019 — افزودن سرنخ اختیاری تلفظ/مثال کتاب از حدس چهارم در حالت بی‌نهایت (`GROW-005`)**
  - Finding: `GROW-005`
  - Priority: `P3`
  - Complexity: `S`
  - Relevant files: `src/components/book/games/wordle/playing-view.tsx`, `src/components/book/games/wordle/clue-banner.tsx` (جدید)
  - Description: افزودن دکمهٔ اختیاری `<SpeakButton size="md">` (فقط در حالت بی‌نهایت پس از حدس چهارم) داخل نوار سرنخ برای تقویت پیوند شنیداری-املایی، بدون تغییر تعادل چالش روزانه.
  - Dependencies: `TASK-007`, `TASK-010`
  - Acceptance Criteria:
    - [x] دکمهٔ تلفظ سرنخ فقط در حالت بی‌نهایت پس از حدس چهارم نمایش داده شود و در حالت روزانه ظاهر نشود.

- [x] **TASK-020 — بازبینی نهایی رگرسیون تغییر کتاب و همگام‌سازی آفلاین Attempt**
  - Finding: `BUG-001`, `BUG-002`, `ARCH-004`
  - Priority: `P1`
  - Complexity: `S`
  - Relevant files: `src/components/book/games/wordle/use-wordle-game.ts`, `src/components/book/games/wordle/wordle-contracts.test.ts`
  - Description: راستی‌آزمایی تغییر کتاب حین بازی روزانه و بی‌نهایت (تضمین ایزوله‌سازی کلیدهای `bookId`، توقف صدا و پاک‌سازی تایمرها بدون نشت حالت) و بررسی صحت ساختار `saveAttempt` برای ماموریت `wordle-win-2`، نشان `wordle-champion` و رده‌بندی هفتگی.
  - Dependencies: `TASK-016`, `TASK-018`
  - Acceptance Criteria:
    - [x] تغییر کتاب در میانهٔ دور روزانه یا بی‌نهایت هیچ وضعیت یا استریکی را به کتاب مقصد منتقل نکند.
    - [x] امضای `saveAttempt` (`category: "wordle"`, `correct: 1|0`, `total: 1`, `detail: { word, rows, mode, level }`) کاملاً حفظ شود.
  - **نتیجهٔ ممیزی و راستی‌آزمایی کل Phase 6 و پایان‌نامهٔ نقشهٔ راه (Milestone M6 تکمیل شد — `2026-12-04`):**
    - **فایل‌های ساخته‌شده:** `src/components/book/games/wordle/clue-banner.tsx` (48 خط — `WordleClueBanner` مموایزشده با نمایش اختیاری `<SpeakButton size="md">` فقط از حدس ۴ در حالت بی‌نهایت)، `src/components/book/games/wordle/wordle-contracts.test.ts` (129 خط — سوئیت جامع قراردادی و استاتیک `TASK-016`/`TASK-019`/`TASK-020`).
    - **فایل‌های ویرایش‌شده:** `src/components/book/games/wordle/playing-view.tsx` (124 خط — اتصال `WordleClueBanner`)، `src/components/book/games/wordle/README.md` (بازنویسی کامل و هم‌گام با ۳۴ فایل، تعداد خطوط واقعی، کلیدهای `localStorage`، قراردادهای `saveAttempt`/`SRS`/`O4`/`launch-readiness-v28` و چک‌لیست QA).
    - **ممیزی سقف حجم و تست‌های واحد/مخزن:** تمام `34` فایل کد در `src/components/book/games/wordle/` زیر `165` خط (حداکثر `164` خط) و `games-hub.tsx` برابر `189` خط هستند. تمامی `44/44` تست در `10` سوئیت `src/components/book/games/wordle/*.test.ts` با `0` خطا پاس شدند؛ بررسی‌های `O4` و `wordle/` در `games-architecture-audit.test.ts` و قرارداد `useWordleGame` در `launch-readiness-v28-audit.test.ts` بدون هیچ خطایی در ماژول وردل تأیید شدند (موارد باقی‌مانده در آن دو فایل تست مربوط به فایل‌های خارج از حوزهٔ وردل شامل `fps/`، `quiz/`، `dictionary/` و `PwaInstallGuide` هستند).
    - **راستی‌آزمایی نهایی E2E مرورگر زنده (`Chromium Desktop 1440×900` و `Mobile 390×844`):** `WordleDailyChip` در هاب -> Setup -> شروع روزانه -> جست‌وجوی `Ctrl+K` با `kbBleed === false` -> حدس نامعتبر (`zzzzz`) با Toast خطا -> ۴ حدس معتبر روزانه با نمایش `WordleClueBanner` بدون دکمهٔ تلفظ (`dailyAudioClueHidden === true`) -> در موبایل `390×844`: `overflowX === false`، `role="row" === 6` و لبهٔ پایین کیبورد در `717px` (بالای نوار پایین موبایل) -> برد روزانه (`DRINK`) و رفرش کامل -> بازبینی `DoneView` با زمان واقعی غیرصفر (`durationSecs: 5`, `finalized: true`), `<SpeakButton md>`, کارت بدون اسپویل و نمودار `WordleStatsCard` -> ورود به حالت بی‌نهایت و ۴ حدس با نمایش موفق دکمهٔ تلفظ سرنخ (`سرنخ معنی و تلفظ:` + `SpeakButton md`) و `0` خطای کنسول.
    - **وضعیت بیلد و لینت نهایی:** `compile_applet` (`next build`) و `lint_applet` (`eslint .`) با `0` خطا و `0` هشدار پاس شدند.

---

## ۱۸. وابستگی‌های تسک‌ها (Task Dependencies)

```text
TASK-001 (Baseline & Fail-First Tests)
 └──► TASK-002 (Sync Idempotent Daily Finish + Persist Duration)
       ├──► TASK-003 (Harden daily-store + Active Streak + Midnight Rollover + Cache)
       │     ├──► TASK-004 (Safe Keyboard Hook + DailyChip Hygiene) ──► TASK-013 (DailyChip Decision)
       │     └──► TASK-005 (Pure wordle-engine.ts + smartPick + O(1) Pools)
       │           ├──► TASK-006 (Resolve HintCoach + Extract tutorial-steps)
       │           ├──► TASK-007 (Mobile/Desktop Above-the-Fold Board & Keyboard)
       │           │     ├──► TASK-008 (WAI-ARIA Grid + Keyboard Status Labels)
       │           │     │     ├──► TASK-009 (>=12px + Zero Emojis + Bidi + Non-Color Cues)
       │           │     │     └──► TASK-014 (React.memo Board/Rows/Keyboard) ──► TASK-015 (Reduced Motion)
       │           │     └──► TASK-019 (Optional Infinite 4th-Guess Audio Clue)
       │           ├──► TASK-010 (Unified DoneView + SpeakButton + Confetti + Spoiler-Free Share)
       │           ├──► TASK-011 (Infinite Lesson Filter + Weak Word Count)
       │           └──► TASK-012 (Guess Distribution 1–6 + Optional Hard Mode)
       └────────────────────────────────────────────────────┐
                                                            ▼
All Implementation Tasks ──► TASK-016 (Contracts Test Suite) ──► TASK-017 (README Sync) ──► TASK-018 & TASK-020 (Final Build/Lint/E2E QA)
```

---

## ۱۹. راهبرد آزمون (Testing Strategy)

1. **آزمون‌های واحد خالص (`npx --yes tsx --test src/components/book/games/wordle/*.test.ts`):**
   - `wordle.test.ts`: دوگذرهٔ `judgeVerdicts` (حروف تکراری و طول‌های ۴/۵/۶)، `hashStr`، `shiftDate` و `starsFor`.
   - `wordle-store.test.ts` / `wordle-contracts.test.ts`:
     - رفت‌وبرگشت `writeDailyState`/`loadDailyState` با حروف بزرگ، `durationSecs`/`elapsedSecs`/`finalized`، ایزوله‌سازی per-book و رد JSON خراب.
     - `resolveActiveStreak` برای حالات امروز، دیروز، منقضی‌شده و باخت امروز.
     - `pickDailyWord` (قطعیت بذر)، `pickInfiniteWord` (اولویت `smartPick` و عدم تکرار واژهٔ اخیر) و `validateHardModeGuess`.
     - خروجی بدون اسپویل `wordle-share.ts` (عدم وجود حروف پاسخ در متن اشتراک).
     - ممیزی استاتیک: تمام فایل‌های `wordle/` زیر `190` خط، صفر ایموجی خام، وجود `<SpeakButton size="md">`، حضور `role="grid"`/`role="row"`/`role="gridcell"` و صفر نقض `O4`.
2. **آزمون‌های رگرسیون مخزن:**
   - `src/lib/launch-readiness-v28-audit.test.ts` (تضمین حفظ ایزوله‌سازی تغییر کتاب).
   - `src/components/book/games/games-architecture-audit.test.ts` (تضمین سقف خط و قانون `O4` در پوشهٔ `wordle/`).
3. **آزمون مرورگری واقعی (کرومیوم `playwright-cli` در `1440×900` و `390×844`):**
   - بررسی `overflowX === 0`، جاشدن کامل گرید + کیبورد بالای نوار ناوبری موبایل (پیش و پس از حدس سوم)، `kbBleedConfirmed === false`، `role="row" === 6`، ثبت صحیح `durationSecs` و استریک پس از رفرش حین فلیپ، کپی خلاصهٔ بدون اسپویل و `0` خطای کنسول.

---

## ۲۰. ریسک‌ها و محدودیت‌ها (Risks and Constraints)

- **قید سخت حجم فایل در تست مخزن (`games-architecture-audit.test.ts:75-97`):** هفت فایل اصلی `wordle/` (`index.tsx`, `use-wordle-game.ts`, `use-wordle-actions.ts`, `playing-view.tsx`, `wordle-keyboard.tsx`, `setup-panel.tsx`, `done-view.tsx`) باید الزاماً وجود داشته باشند و زیر **۱۹۰ خط** (و هر فایل جدید زیر **۲۰۰ خط**، ترجیحاً زیر **۱۷۰ خط**) بمانند.
- **قید رگرسیون استاتیک (`launch-readiness-v28-audit.test.ts:93-98`):** این تست به‌طور مستقیم روی `use-wordle-game.ts` وجود الگوهای `scopedBookId !== activeBookId`، `setGuesses([]); setAnswer(""); setInput("");` و `[activeBookId]` را چک می‌کند؛ هنگام بازآرایی باید این قرارداد حفظ شود (یا تغییر آن هماهنگ گردد).
- **سازگاری عقب‌رو با `localStorage` و بذر روزانه:** فرمول `poolsByLen[5][hashStr("${bookId}:${todayKey()}") % len]`، کلیدهای `visionone:wordle-daily:{bookId}`، `visionone:wordle-streak:{bookId}` و کلیدهای رکورد `infinite` / `infinite:4` / `infinite:6` / `daily-streak` و امضای `saveAttempt` (متصل به `wordle-win-2` و `wordle-champion` و لیدربورد) نباید شکسته شوند.
- **تصمیم مالک `O4`:** هیچ برچسب یا Attribution مربوط به `Word Atlas` / `designfuchen` / «منبع تصویر» نباید در رابط کاربری نمایش داده شود.
- **محدودیت پلتفرم:** پروژه وب/PWA (Next.js/React) است؛ تست‌های اندروید بومی (Compose UI/Room/Espresso) موضوعیت ندارند و با `node:test` و کرومیوم موبایل (`390×844`) پوشش داده می‌شوند.

---

## ۲۱. بهبودهای معوق (Deferred Improvements)

موارد زیر آگاهانه به چرخه‌های بعدی موکول شده‌اند تا از پیچیدگی غیرضروری جلوگیری شود:
- **واژه‌نامهٔ پذیرش حدس‌های عمومی انگلیسی خارج از کتاب:** اگرچه در وردل کلاسیک هر واژهٔ انگلیسی معتبر پذیرفته می‌شود، محدود کردن حدس‌ها به واژگان خود کتاب یک تصمیم آموزشی آگاهانه برای وادار کردن دانش‌آموز به مرور واژگان درسی است؛ افزودن دیکشنری کامل چندده‌هزار واژه‌ای حجم باندل را بی‌دلیل بالا می‌برد.
- **همگام‌سازی ابری لحظه‌ای وضعیت نیمه‌کارهٔ وردل بین دستگاه‌ها:** فعلاً همگام‌سازی Attempt و بک‌آپ پروفایل کافی است و نیاز به API جداگانه برای پیش‌نویس حدس‌ها نیست.
- **چالش دوئل هم‌زمان وردل (Live PvP Wordle):** بهتر است در آینده به‌صورت یک حالت جدا درون ماژول `duel/` طراحی شود.

---

## ۲۲. چک‌لیست پذیرش نهایی (Final Acceptance Checklist)

- [x] هر ۳ باگ بحرانی (`BUG-001`, `BUG-002`, `BUG-003`) به‌طور کامل رفع و با تست خودکار و مرورگر تأیید شده‌اند.
- [x] هر ۹ یافتهٔ `P1` شامل استریک فعال (`BUG-004`)، نیمه‌شب (`BUG-005`)، اعتبارسنجی استور (`BUG-006`)، تعیین تکلیف `HintCoach` (`BUG-007`)، اتصال `smartPick` (`BUG-008`)، چیدمان تک‌صفحه‌ای موبایل (`UIUX-001`)، ARIA Grid (`UIUX-002`)، تکمیل `DoneView` (`UIUX-003`) و تعیین تکلیف `daily-chip.tsx` (`ARCH-001`) پیاده‌سازی و راستی‌آزمایی شده‌اند.
- [x] تمام فایل‌های `.ts`/`.tsx` در `src/components/book/games/wordle/` زیر سقف مجاز (`≤165` خط؛ سقف تست مخزن `190` خط) و بدون هیچ خطایی در بخش وردل `games-architecture-audit.test.ts` و `launch-readiness-v28-audit.test.ts` هستند.
- [x] `npm run build` و `npm run lint` با `0` خطا و `0` هشدار پاس شده‌اند.
- [x] تمامی آزمون‌های واحد پوشهٔ `wordle/` (`44/44`) ۱۰۰٪ پاس شده‌اند.
- [x] بررسی زنده در کرومیوم (`1440×900` و `390×844`) با `overflowX === 0`، جاشدن کامل کیبورد در موبایل (`717px`)، `role="row" === 6`، صفر نشت کیبورد و `0` خطای کنسول تأیید شده است.
- [x] فایل `src/components/book/games/wordle/README.md` کاملاً با معماری نهایی هم‌گام شده است.
