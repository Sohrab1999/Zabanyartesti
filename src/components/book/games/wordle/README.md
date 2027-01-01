# بازی «وردل ویژن» (`games/wordle/`)

> ماژول کامل و بازآرایی‌شدهٔ «وردل ویژن» (فازهای ۱ تا ۶ نقشهٔ راه `نقشه راه ها/wordle-audit-and-roadmap.md`).
> تمام فایل‌های کد زیر سقف سخت `165` خط (حداکثر `164` خط) هستند، منطق دامنه از لایهٔ React جدا است، و تمامی قراردادهای `localStorage`، بذر روزانه، `saveAttempt`، `SRS`، `O4` و `launch-readiness-v28` ۱۰۰٪ حفظ شده‌اند.

## نقشهٔ ماژول‌ها

### لایهٔ دامنه و منطق خالص (بدون وابستگی به React/DOM)
| فایل | خط | نقش |
|---|---:|---|
| `constants.ts` | ۲۶ | ثابت‌های بازی: `GAME_KEY ("wordle")`، `MAX_ROWS (6)`، `WORD_LEN (5)`، `FLIP_STAGGER_MS (210)`، `FLIP_SETTLE_MS (400)`، `MIN_POOL (10)`، `LEVELS ([4,5,6])` |
| `types.ts` | ۹۲ | تایپ‌ها و اینترفیس‌های مرکزی (`Phase`, `Mode`, `WordLevel`, `Verdict`, `DailyState`, `DailyStreakState`, `MetaSnapshot`, `WordleBookStats`, `UseWordleActionsArgs`) |
| `helpers.ts` | ۱۲۰ | `judgeVerdicts` دو-گذره (با شمارش دقیق حروف تکراری)، `todayKey`، `shiftDate`، `isValidDateKey`، `hashStr` (djb2)، `resolveActiveStreak`، رنگ‌ها و ستاره‌ها |
| `wordle-engine.ts` | ۱۳۹ | موتور خالص: `buildWordlePools` (با `Map` با پیچیدگی `O(1)`)، `pickDailyWord`، `resolveInfiniteLevel`، `pickInfiniteWord` (متصل به `smartPick` و ضدتکرار)، `buildKeyStatusMap`، `evaluateGuess`، `infiniteScopeOf` و re-export قواعد فاز ۴ |
| `wordle-rules.ts` | ۱۰۳ | قواعد خالص فاز ۴: `getEligibleLessons`، `filterPoolByLesson` و `validateHardModeGuess` (الزام جایگاه سبز و تعداد حروف زرد/سبز) |
| `wordle-share.ts` | ۵۹ | ساخت ماتریس احکام و متن اشتراک‌گذاری ۱۰۰٪ بدون اسپویل برای روزانه و بی‌نهایت |

### لایهٔ ذخیره‌سازی، دسترس‌پذیری و هوک‌های وضعیت
| فایل | خط | نقش |
|---|---:|---|
| `daily-store.ts` | ۱۵۱ | استور سخت‌سازی‌شدهٔ `visionone:wordle-daily:{bookId}` و `visionone:wordle-streak:{bookId}` با نرمال‌سازی حروف، اعتبارسنجی تاریخ/نوع و کش ارجاعی پایدار برای `useSyncExternalStore` |
| `stats-store.ts` | ۱۰۸ | استور آمار توزیع حدس‌های ۱ تا ۶ per-book در `visionone:wordle-stats:{bookId}` با کش ارجاعی پایدار و اعلان `notifyGameData` |
| `daily-finish.ts` | ۱۴۶ | تراکنش همگام و Idempotent پایان دور (`commitWordleResult`) و محاسبهٔ زمان تجمعی (`computeElapsedSecs`) شامل `saveAttempt`، `recordSRS`، `recordWordleStats`، رکوردها و استریک |
| `reduced-motion.ts` | ۱۰۴ | تشخیص یکپارچهٔ `prefers-reduced-motion` (`globalFeedbackBus` + `localStorage` + `matchMedia`)، هوک `useWordleReducedMotion` و زمان‌بند `scheduleRowReveal` |
| `use-wordle-game.ts` | ۱۵۹ | هوک ارکستراسیون وضعیت، تغییر کتاب امن (`scopedBookId !== activeBookId`)، قفل تاریخ نیمه‌شب (`activeDayKey`)، فیلتر درس، `countWeak` و `inputRef` |
| `use-wordle-actions.ts` | ۱۶۴ | اکشن‌های بازی (`submitGuess` با ارجاع پایدار و عبور از قفل `1.45s` در کاهش حرکت، `typeLetter`، `eraseLetter`، `startDaily`، `startInfinite`، `backToSetup`) |
| `use-wordle-keyboard.ts` | ۱۰۶ | گارد ایمن کیبورد فیزیکی (نادیده‌گرفتن `INPUT`/`TEXTAREA`/مودال/توتوریال/میانبرها/تکرار `Enter`) |

### لایهٔ رابط کاربری (UI)
| فایل | خط | نقش |
|---|---:|---|
| `index.tsx` | ۱۱۵ | ورودی `WordleGame` و مسیریابی میان `SetupPanel`، `PlayingView` و `WordleDoneView` |
| `setup-panel.tsx` | ۱۴۷ | صفحهٔ آغازین انتخاب حالت روزانه/بی‌نهایت، نمایش وضعیت امروز و ورود به دور |
| `setup-infinite-options.tsx` | ۱۴۶ | انتخاب طول واژه (۴/۵/۶)، چیپ‌های درس مجاز، نشان واژگان ضعیف (`countWeak`) و سوئیچ `role="switch"` «چالش سخت» |
| `playing-view.tsx` | ۱۲۴ | نمای بازی درون `GameShell` با نشان «سخت»، `WordleClueBanner`، `WordleBoard` و `WordleKeyboard` |
| `clue-banner.tsx` | ۴۸ | نوار سرنخ تصویر/معنی از حدس ۳ و دکمهٔ اختیاری تلفظ (`SpeakButton md`) از حدس ۴ فقط در حالت بی‌نهایت |
| `wordle-board.tsx` | ۱۴۰ | گرید WAI-ARIA (`role="grid"`/`row`/`gridcell`) با `WordleTileRow` مموایزشده، نشانگر غیررنگی کوررنگی و حالت تخت بدون چرخش در کاهش حرکت |
| `wordle-keyboard.tsx` | ۸۶ | کیبورد QWERTY مموایزشده با حداقل ارتفاع `44px`، برچسب صوتی حکم و نشانگر غیررنگی |
| `done-view.tsx` | ۱۶۰ | نمای یکپارچهٔ `WordleDoneView` (روزانه و بی‌نهایت) با `SpeakButton md`، کانفتی، `reviewItems`، `WordleShareCard` و `WordleStatsCard` |
| `wordle-share-card.tsx` | ۱۴۵ | کارت گرافیکی الگوی بدون اسپویل حدس‌ها با `<bdi dir="ltr">` و دکمهٔ کپی امن |
| `wordle-stats-card.tsx` | ۷۶ | نمودار میله‌ای توزیع حدس‌های ۱ تا ۶، تعداد بازی، درصد برد و زنجیرهٔ فعال هر کتاب |
| `daily-chip.tsx` | ۱۳۴ | بنر فشردهٔ چالش روزانهٔ وردل متصل به ردیف ویژهٔ `games-hub.tsx` |
| `tutorial-steps.tsx` | ۲۲ | مراحل آموزش تعاملی مشترک میان نماها |

### سوئیت آزمون‌های خودکار (`node:test`)
- `wordle.test.ts` (۷۱ خط) · `daily-finish.test.ts` (۱۱۵ خط) · `wordle-store.test.ts` (۱۴۱ خط) · `wordle-keyboard-and-midnight.test.ts` (۱۲۶ خط) · `wordle-engine.test.ts` (۱۴۴ خط) · `wordle-ui-and-share.test.ts` (۹۵ خط) · `wordle-phase4.test.ts` (۱۲۵ خط) · `wordle-phase5.test.ts` (۱۲۸ خط) · `wordle-contracts.test.ts` (۱۲۹ خط).

## کلیدهای `localStorage` و ساختار داده

- **`visionone:wordle-daily:{bookId}` (`DailyState`):** `{ date, guesses, status, elapsedSecs?, durationSecs?, finalized? }` — تمام حدس‌ها به حروف کوچک نرمال می‌شوند و `finalized: true` از ثبت تکراری روی رفرش جلوگیری می‌کند.
- **`visionone:wordle-streak:{bookId}` (`DailyStreakState`):** `{ date, streak }` — زنجیرهٔ فعال با `resolveActiveStreak(streak, activeDayKey, todayStatus)` محاسبه می‌شود (اگر `date` قدیمی‌تر از دیروز باشد یا امروز باخت ثبت شود، مقدار فعال `0` است).
- **`visionone:wordle-stats:{bookId}` (`WordleBookStats`):** `{ v: 1, played, won, dist: [n1, n2, n3, n4, n5, n6] }` — ایزوله به تفکیک هر کتاب.
- **رکوردها (`visionone:game-best:{bookId}:wordle:{scope}`):** اسکوپ‌های `infinite` (۵ حرفی)، `infinite:4`، `infinite:6` و `daily-streak`.

## قراردادهای پایدار (بدون QA کامل تغییر ندهید)

1. **بذر روزانه:** `poolsByLen[5][hashStr(`${bookId}:${activeDayKey}`) % len].word.toLowerCase()` روی استخر ۵حرفی یکتا و مرتب؛ فیلتر درس حالت بی‌نهایت هیچ اثری روی استخر و بذر روزانه ندارد.
2. **امضای `saveAttempt` و `SRS`:** `saveAttempt(bookId, "wordle", { lesson: 0, total: 1, correct: win ? 1 : 0, duration, detail: { word, rows, mode, level } })` به همراه `recordSRS(answerWord, win)`؛ متصل به ماموریت `wordle-win-2`، نشان `wordle-champion` و رده‌بندی هفتگی.
3. **قرارداد `launch-readiness-v28`:** تغییر کتاب در `use-wordle-game.ts` (`scopedBookId !== activeBookId`) تمام وضعیت‌های دور، `selectedLesson`، `inputRef`، صدا (`stopSpeaking`) و تایمرها را پاک می‌کند.
4. **تصمیم مالک `O4`:** هیچ برچسب یا Attribution مربوط به `Word Atlas` / `designfuchen` / «منبع تصویر» در UI مجاز نیست.
5. **دسترس‌پذیری و طراحی:** تمام فونت‌ها `≥ 12px`، صفر ایموجی خام، رعایت `prefers-reduced-motion` و سقف سخت حجم فایل (`≤ 165` خط).

## چک‌لیست QA پیش از هر تغییر

1. اجرای تمام تست‌های واحد: `npx --yes tsx --test src/components/book/games/wordle/*.test.ts`
2. اجرای بررسی‌های رگرسیون `useWordleGame` و `O4` در `launch-readiness-v28-audit.test.ts` و `games-architecture-audit.test.ts`
3. اجرای `npm run build` و `npm run lint` با صفر خطا و صفر هشدار
4. راستی‌آزمایی زنده در دسکتاپ (`1440×900`) و موبایل (`390×844`):
   - نمایش `WordleDailyChip` در هاب -> Setup -> شروع روزانه -> صفر نشت کیبورد در جست‌وجو -> حدس نامعتبر (Toast+Shake) -> ۳ حدس + سرنخ (جاشدن کامل کیبورد در موبایل با `overflowX === 0`) -> تکمیل و رفرش حین فلیپ -> بازبینی `DoneView` (زمان واقعی، `<SpeakButton md>`، کپی بدون اسپویل، نمودار توزیع حدس‌ها) -> حالت بی‌نهایت ۴/۵/۶ حرفی + فیلتر درس + چالش سخت + تلفظ سرنخ حدس ۴ + حالت `prefers-reduced-motion`.
