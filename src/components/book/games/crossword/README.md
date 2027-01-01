# بازی «جدول کلمات متقاطع» (`games/crossword/`)

معماری لایه‌بندی‌شده و ماژولار بازی جدول کلمات متقاطع (با سقف سخت `<170` خط برای هر فایل `.ts`/`.tsx`، صفر ایموجی سیستمی، تایمر ایزولهٔ ضد‌انحراف و ذخیرهٔ Debounced به ازای هر کتاب).

## نقشهٔ ماژول‌ها

### ۱. لایهٔ دامنه (Pure TypeScript — بدون وابستگی React/DOM)
| فایل | خط | نقش |
|---|---:|---|
| `types.ts` | ۷۷ | ثابت‌ها (`GAME_KEY`، `ALL_LESSONS`، `COUNT_OPTIONS`، `KB_ROWS`) و قوانین واقعی دشواری (`easy`/`normal`/`hard`) |
| `grid-math.ts` | ۱۳۱ | تایپ‌های دامنه (`Candidate`، `Cell`، `Placement`، `CrosswordPuzzle`)، کلیدهای `cellKey` (`r:c`) و `draftCellKey` (`r,c`)، `canPlace` و PRNG بذردار |
| `generator.ts` | ۱۶۲ | تولید جدول با شاخص حروف `Map<string, PlacementPos[]>`، حذف حرکت‌های تکراری، کادر افزایشی و برش زودهنگام روی استخرهای کم‌تقاطع (`<15ms` برای ۱۰ واژه) |
| `crossword-engine.ts` | ۱۳۰ | منطق خالص بازی: حل واژهٔ فعال، خانه‌های قفل‌شده، تشخیص تکمیل هم‌زمان چند واژه، حرکت مکان‌نما، `backspace`، بررسی خطا و انتخاب حرف راهنما |
| `crossword-history.ts` | ۱۳۵ | پشتهٔ کراندار واگرد (`MAX_UNDO_HISTORY = 30`)، پاک‌سازی حروف قفل‌نشدهٔ واژهٔ فعال و تشخیص میان‌بر `Ctrl/Cmd+Z` |
| `clue-navigation.ts` | ۷۷ | ترتیب پایدار سرنخ‌ها (`across` سپس `down`)، جابه‌جایی قبلی/بعدی، پرش خودکار به سرنخ حل‌نشده و اسکوپ کلید `Tab` |
| `crossword-pool.ts` | ۹۵ | ساخت استخر کاندیداها، شمارش واژگان ضعیف SRS با کلید `c.raw` و انتخاب هوشمند `smartPick` با ترجیح طول دشواری |
| `attempt-summary.ts` | ۸۲ | ساخت payload یکپارچهٔ `saveAttempt` (شامل `missed` و `hinted`) و منطق رکورد جدید فقط بدون راهنما |
| `done-summary.ts` | ۸۰ | ستاره‌بندی (`۱..۳`)، نام رسمی بازی (`جدول کلمات متقاطع`)، فهرست مرور واژگان حل‌شده و تفکیک تکرار روزانه از جدول جدید |
| `daily-record.ts` | ۱۴۳ | ذخیره و مقایسهٔ بهترین رکورد روزانه به ازای `(bookId, YYYY-MM-DD)` با انقضای خودکار فردا و خلاصهٔ متنی بدون اسپویل |
| `draft-schema.ts` | ۷۶ | اسکیمای `CrosswordDraft` نسخهٔ ۲ (`DRAFT_VERSION = 2`)، `DRAFT_TTL_MS` (۴۸ ساعت)، `buildDraftCells` و `restoreDraftState` |
| `draft-parse.ts` | ۱۶۱ | اعتبارسنجی سخت‌گیرانهٔ Draft (تطابق حرف‌به‌حرف با `placements`، بررسی TTL، پاک‌سازی کلیدهای `,` و ساختار) |
| `draft.ts` | ۱۱۷ | لایهٔ `localStorage` per-book (`visionone:game-draft:crossword:<bookId>`) با مهاجرت ایمن از کلید قدیمی و رویداد `visionone:game-draft-change` |
| `draft-debounce.ts` | ۸۳ | زمان‌بند خالص Debounce (`۳۰۰ms`) با `schedule`، `flush` و `cancel` قطعی |
| `board-a11y.ts` | ۳۸ | کلید Roving TabIndex و برچسب دسترس‌پذیر فارسی برای هر خانهٔ جدول |
| `crossword-feedback.ts` | ۵۲ | بازخورد صوتی/لمسی و پیام‌های `aria-live` هنگام تایپ، حل واژه و بررسی خطا |

### ۲. لایهٔ هوک‌ها و استیت (`hooks`)
| فایل | خط | نقش |
|---|---:|---|
| `use-crossword-game.ts` | ۱۶۸ | ارکستراتور اصلی: اتصال استیت دور، ریست یکپارچه هنگام تغییر کتاب، اشتراک رکورد شخصی و روزانه، و تمیزکاری unmount |
| `use-crossword-round-state.ts` | ۱۴۹ | ریدیوسر یکپارچهٔ دور بازی (`START_ROUND`، `RESUME_DRAFT`، `FINISH_ROUND`، `EXIT_TO_SETUP`، `RESET_FOR_BOOK`) |
| `use-crossword-session.ts` | ۱۶۳ | چرخهٔ شروع/تکمیل/ادامه/خروج، ثبت واقعی `xpGained`، ذخیرهٔ رکورد شخصی و روزانه، و flush قطعی Draft هنگام خروج |
| `use-crossword-actions.ts` | ۱۶۶ | اکشن‌های تعاملی تایپ، `backspace`، انتخاب خانه، بررسی واژه، راهنما، انتخاب/جابه‌جایی سرنخ و زمان‌بندهای بازخورد |
| `use-crossword-history.ts` | ۸۴ | اتصال پشتهٔ Undo و پاک‌سازی واژهٔ فعال به استیت بازی |
| `use-crossword-keyboard.ts` | ۱۳۹ | شنوندهٔ محافظت‌شدهٔ کیبورد فیزیکی (تایپ A–Z، جهت‌ها، `Space` فقط روی تقاطع، `Tab` اسکوپ‌شده، `Ctrl/Cmd+Z`) |
| `use-crossword-timer.ts` | ۱۴۲ | تایمر ایزولهٔ ضد‌انحراف (`performance.now` + `useSyncExternalStore`) با فریز خودکار روی `visibilitychange` و Pause |
| `use-crossword-draft-sync.ts` | ۱۳۳ | همگام‌سازی Debounced (`۳۰۰ms`)، flush قطعی در `pagehide`/`visibilitychange`/خروج و توقف پارس `savedDraft` حین بازی |

### ۳. لایهٔ رابط کاربری (`UI Components`)
| فایل | خط | نقش |
|---|---:|---|
| `index.tsx` | ۱۳۸ | شل اصلی `CrosswordGame`: سوییچ بین `SetupPanel`، `PlayingView` (درون `GameShell`) و `DoneView` + دیالوگ‌ها و راهنما |
| `setup-panel.tsx` | ۱۶۶ | تنظیمات درس، تعداد واژه، دشواری، وضعیت واژگان ضعیف، دکمه و نوار بهترین رکورد چالش روزانه امروز |
| `saved-draft-banner.tsx` | ۵۳ | بنر بازیابی یا حذف جدول نیمه‌کاره در Setup با هدف‌های لمسی `min-h-11` |
| `playing-view.tsx` | ۱۵۷ | نمای بازی (`React.memo`) شامل `ActiveClueBar`، `CrosswordBoard`، نوار ابزار اکشن (`بررسی`/`راهنما`/`واگرد`/`پاک‌سازی`) و لیست سرنخ‌ها |
| `active-clue-bar.tsx` | ۱۱۱ | نوار سرنخ فعال (`React.memo`) با `line-clamp-2`، دکمه‌های قبلی/بعدی `44×44px`، تصویر کمکی و `<SpeakButton size="md">` |
| `crossword-board.tsx` | ۱۳۲ | گرید `WAI-ARIA` (`role="grid"`/`role="row"`/`aria-rowcount`) با `React.memo` و کیبورد لمسی A–Z |
| `crossword-cell.tsx` | ۸۳ | سلول اتمیک مموایزشده (`React.memo`) با `role="gridcell"`، Roving TabIndex و انیمیشن Cascade |
| `clue-list-card.tsx` | ۸۳ | کارت فهرست سرنخ‌های افقی/عمودی (`React.memo`) با هدف لمسی `min-h-11` و `<SpeakButton size="md">` |
| `crossword-timer-badge.tsx` | ۲۴ | کامپوننت برگ (Leaf) مشترک تایمر ایزوله تا تیک ثانیه‌ای باعث ریرندر بورد نشود |
| `done-view.tsx` | ۱۰۰ | نمای پایان با `ResultScreen` (عنوان «جدول کلمات متقاطع»، کنفتی، XP واقعی)، `DailyShareCard` و `SolvedWordsCard` |
| `daily-share-card.tsx` | ۱۳۸ | کارت بهترین رکورد امروز و کپی خلاصهٔ متنی بدون اسپویل با `<bdi dir="ltr">` برای تاریخ و Sonner Toast |
| `solved-words-card.tsx` | ۱۰۰ | پنل بازشوندهٔ مرور واژگان حل‌شده با نشان خطا/راهنما و ستون هم‌تراز `<SpeakButton size="md">` |

## قراردادهای کلیدی (ذخیره‌سازی، SRS و عملکرد)

- **کلید Draft نسخهٔ ۲:** `visionone:game-draft:crossword:<bookId>` با مختصات `r,c`، انقضای ۴۸ساعته و مهاجرت ایمن از کلید قدیمی `visionone:game-draft:crossword`. ذخیره‌سازی حین بازی با Debounce `300ms` انجام می‌شود و روی `pagehide`، `visibilitychange` (hidden)، تأیید خروج و unmount به‌صورت آنی flush می‌گردد؛ در `phase === "playing"` هیچ پارس `savedDraft` انجام نمی‌شود.
- **کلید رکورد روزانه:** `visionone:crossword:daily-best:<bookId>` به ازای تاریخ محلی `YYYY-MM-DD` با مقایسهٔ `ستاره > راهنمای کمتر > زمان کمتر` و انقضای خودکار در روز بعد.
- **تطابق SRS و Attempt:** کلید تمام واژگان در شمارش ضعیف‌ها (`countWeakCandidates`)، انتخاب هوشمند (`smartPick`) و `saveAttempt` برابر با `c.raw` (حروف استاندارد کتاب، نه نسخهٔ UPPERCASE جدول) است؛ رکورد سریع‌ترین حل (`saveBest`) فقط در حالت بدون راهنما ثبت می‌شود.
- **تایمر ایزوله:** شمارندهٔ زمان در `use-crossword-timer.ts` با `performance.now()` و `useSyncExternalStore` کار می‌کند و فقط `CrosswordTimerBadge` را به‌روزرسانی می‌کند.
- **دسترس‌پذیری و طراحی:** تمام هدف‌های لمسی `≥40px`/`44px`، تایپوگرافی فارسی `≥12px`، بدون `<Badge>` اضافی و بدون ایموجی سیستمی؛ تمام دکمه‌های تلفظ از `<SpeakButton size="md" />` استفاده می‌کنند.

## چک‌لیست QA پیش از انتشار

1. اجرای کامل آزمون‌های واحد و ممیزی معماری:
   ```bash
   npx --yes tsx --test src/components/book/games/crossword/*.test.ts src/components/book/games/games-architecture-audit.test.ts
   ```
2. اجرای بیلد و لینت با صفر خطا و صفر هشدار (`npm run build` و `npm run lint`).
3. بررسی زنده در کرومیوم (`1440×900` دسکتاپ و `390×844` موبایل):
   Setup ← شروع ← تایپ سریع (Debounce) ← بررسی خطا ← راهنما ← واگرد (Undo) ← خروج و بازیابی Draft ← حل کامل ← `DoneView` (مرور واژگان + XP) ← چالش روزانه و کپی خلاصه (`overflowX === 0` و صفر خطای کنسول).
