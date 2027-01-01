# بازی «مار و پله واژگانی» (Snakes & Ladders — Gen-2)

معماری ماژولار (فاز ۱، ۲ و ۳ نسل دوم — تمامی فایل‌ها ≤ ۲۰۰ خط، بدون God-Prop و با پاکسازی `DS_CLEAN_ZERO`):

- **`index.tsx`**: ارکستراتور فوق‌سبک با Props تایپ‌شدهٔ حداقلی برای سه نمای `SetupPanel`، `PlayingView` و `DoneView`.
- **`types.ts`**, **`boards-catalog.ts`**, **`board-geometry.ts`**, **`tactical-engine.ts`**, **`dice-tactics.ts`**, **`board-accessibility.ts`**: منطق خالص بوردها (بدون ایموجی)، هندسهٔ Boustrophedon، قوانین تاکتیکی، خلاصه‌ساز ریسک تاس طلایی، نشانگر غیررنگی مهره‌ها (`۱`..`۴` و `ب`) و فاصلهٔ نزدیک‌ترین پله/مار.
- **`bot-ai.ts`**, **`bot-stats.ts`**, **`autosave.ts`**, **`turn-clock-store.ts`**, **`question-deck.ts`**: هوش مصنوعی ربات با Utility AI، کالیبراسیون per-book، ذخیرهٔ خودکار `v2` (`localStorage` با TTL ۲۴ساعته)، استور مستقل تایمر و موتور انتخاب سؤال هوشمند (`smartPick`) با پلکان دشواری روی تخته.
- **`use-snakes-setup.ts`**, **`use-snakes-game.ts`**, **`use-turn-timer.ts`**, **`turn-actions.ts`**: مدیریت وضعیت راه‌اندازی، جریان نوبت، تایمر بدون re-render ریشه و میانبرهای صفحه‌کلید.
- **`playing-view.tsx`**, **`player-status-strip.tsx`**, **`turn-timer-badge.tsx`**: هدر تک‌ردیفهٔ آرام، نوار واحد وضعیت بازیکن‌ها و موجودی آیتم‌ها (منبع حقیقت واحد)، نوار تاکتیکی موبایل و اسکرول نرم خودکار به تخته.
- **`question-dice-panel.tsx`**, **`loaded-dice-panel.tsx`**: کارت سؤال بدون بج اضافه، مکعب سه‌بعدی تاس و پنل شفاف «تاس طلایی» با تایپوگرافی ≥۱۲px و اهداف لمسی ≥۴۰px.
- **`board-canvas.tsx`**, **`board-svg-layer.tsx`**, **`board-footer-popover.tsx`**, **`special-tile-icon.tsx`**: تختهٔ ۱۰×۱۰ با `React.memo`، آیکون‌های `lucide-react`، مهره‌های ۲۰–۲۴px دسترس‌پذیر و Popover لمسی خانه‌های ویژه.
- **`setup-panel.tsx`**, **`setup-board-picker.tsx`**, **`tutorial-steps.tsx`**, **`done-view.tsx`**, **`victory-confetti.tsx`**: فرم شروع دولایه با دکمهٔ «شروع سریع با تنظیمات قبلی» و صفحهٔ پایان بازی.
- **`engine.test.ts`**, **`phase1.test.ts`**, **`phase2.test.ts`**, **`phase3.test.ts`**, **`phase4-1.test.ts`**: مجموعهٔ کامل تست‌های واحد (`node:test`).
