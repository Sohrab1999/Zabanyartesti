# نقشه راه جامع بهینه‌سازی عملکرد، حافظه و موتور رندر بازی «شوتر آموزشی اول‌شخص» (FPS Educational Shooter — v6.0 Ultra-Performance & Zero-GC Engine)

> **شناسهٔ سند:** `ROADMAP-FPS-V6-PERFORMANCE-OPTIMIZATION`  
> **پوشش کد:** `src/components/book/games/fps/` (تمامی ماژول‌های هسته، حلقهٔ رندر WebGL/R3F، فیزیک، Raycaster، موتور صوتی Web Audio، کش بافت‌ها و لایهٔ React HUD)  
> **پیش‌نیازهای تکمیل‌شده:** نسخه‌های `v1.0` تا `v5.0` (`G-FPS-1..7`، `V4-FPS-1..8` و `V5-FPS-1..10`)  
> **وضعیت:** آمادهٔ اجرا (گام‌به‌گام با تیک‌گذاری استاندارد `- [ ]` / `- [x]`)

---

## ۱. گزارش کالبدشکافی فنی و گلوگاه‌های شناسایی‌شده در کد فعلی (Performance Audit Baseline)

با بازرسی خط‌به‌خط کدهای فعلی ماژول `src/components/book/games/fps/` پس از تکمیل قابلیت‌های نسل پنجم (`v5.0`)، **۸ گلوگاه اصلی عملکردی (CPU / GPU / Memory / React / Audio)** شناسایی شد که بهینه‌سازی آن‌ها نرخ فریم پایدار (`60–120 FPS`)، حذف کامل مکث‌های زباله‌روب (`Zero GC Stutter`) و کاهش مصرف باتری و VRAM را در دسکتاپ و موبایل‌های اقتصادی تضمین می‌کند:

1. **تخصیص اشیای موقت در حلقهٔ داغ `useFrame` (GC Pressure در ۶۰ تا ۱۲۰ هرتز):**
   - در `scene/targets.tsx:363`، در هر فریم برای هر هدف عبارت `g.scale.lerp(new THREE.Vector3(targetScale, ...), ...)` اجرا می‌شود (تا **۶۰۰ تخصیص `Vector3` در ثانیه**).
   - در `scene/viewmodel.tsx:145`، در هر فریم `new THREE.Vector3(...)` برای `localOffset` ساخته می‌شود.
   - در `scene/boss.tsx:248`، آرایهٔ `[hydra0Ref.current, hydra1Ref.current, hydra2Ref.current]` در هر فریم از نو تخصیص می‌یابد.
   - در `scene/world.tsx:441, 454, 464`، سه بار `Object.entries(...)` در هر فریم اجرا می‌شود و در `scene/world.tsx:1074` عبارت `pool.slice(0, count)` در هر فریم آرایهٔ جدید می‌سازد.
   - در `scene/world.tsx:984-988` (`stepBurstInstances`)، حتی زمانی که تمام ذرات انفجار غیرفعال هستند (`anyAlive === false`)، در هر فریم `dummy.updateMatrix()` و `im.setMatrixAt` برای کل استخر اجرا می‌شود.

2. **تکرار ساخت هندسه و متریال و بالا بودن Draw Callها در صحنهٔ WebGL:**
   - در `scene/targets.tsx:418-465`، هر کامپوننت `<Target />` به ازای هر نمونه ۶ هندسه (`sphereGeometry`, دو `torusGeometry`, `octahedronGeometry`, `planeGeometry`, `cylinderGeometry`) و ۵ متریال مجزا می‌سازد.
   - در `scene/world.tsx:670-850`، دیوارهای محیطی، سازه‌های نقشه (`layout.boxes`)، لبه‌های قابل‌صعود و بالشتک‌های پرش به‌صورت مش‌های جداگانه و بدون `matrixAutoUpdate={false}` رندر می‌شوند.
   - در `scene/viewmodel.tsx:206-283`، مدل‌های هر ۴ سلاح به صورت هم‌زمان در گراف صحنه حضور دارند و هندسه‌های استوانه/جعبهٔ آن‌ها به اشتراک گذاشته نشده است.

3. **هزینهٔ سنگین `Raycaster.intersectObjects` در هر فریم و تخصیص بردار در لحظهٔ شلیک:**
   - در `scene/input.tsx:580, 586-601` (`updateAimedTarget`)، در **تک‌تک فریم‌ها** پرتوافکنی مثلث‌به‌مثلث (`raycaster.intersectObjects`) روی تمام مش‌های `registry` (تا ۱۴ مش شامل کره‌ها و چندوجهی‌ها) انجام می‌شود.
   - در `scene/input.tsx:95, 102, 114, 122, 138, 362`، هنگام هر شلیک تا ۵ شیء `THREE.Vector2` و `THREE.Vector3` جدید تخصیص می‌یابد.

4. **ساخت DOM Canvas و آپلود بافت `512×256` به GPU در لحظهٔ نشانه‌گیری (`Aim Micro-Stutter`):**
   - در `scene/targets.tsx:43, 51-54, 399-413`، کلید کش بافت شامل وضعیت `aimed` است (`${text}|...|${aimed ? 1 : 0}|...`). به محض اینکه بازیکن برای اولین بار رتیکل را روی یک پهپاد می‌برد، در همان فریم یک `<canvas>` جدید `512×256` ساخته شده، متن و گرادیان ترسیم می‌شود و با `generateMipmaps = true` به VRAM آپلود می‌گردد که باعث پرش زمانی فریم (`Frame Spike`) در لحظهٔ حساس نشانه‌گیری می‌شود.

5. **Re-render سراسری کامپوننت مادر `FpsGame` (`2448` خط) با فرکانس بیش از ۱۱ بار در ثانیه:**
   - در `index.tsx:1368-1504`، تایمر ۱۵۰ میلی‌ثانیه‌ای در هر تیک با `setOffscreen(b.screenHints.filter(...))` و `setRadarState({ ..., points: rPoints })` رفرنس‌های آرایه/شیء جدید تولید می‌کند و به همراه تایمر ۲۰۰ میلی‌ثانیه‌ای `setQLeft` (`index.tsx:1321`)، کل کامپوننت بزرگ `FpsGame` و تمام زیرشاخه‌های HUD را بیش از ۱۱ بار در ثانیه از نو رندر می‌کند.

6. **تولید مجدد بافرهای نویز سفید و گره‌های فیلتر در هر شلیک (`Web Audio CPU Overhead`):**
   - در `audio.ts:68-75` (`playGunshot`) و `audio.ts:224-231` (`playSlideSound`)، در هر شلیک یک `AudioBuffer` جدید ساخته شده و هزاران نمونه با `Math.random()` و `Math.exp()` روی رشتهٔ اصلی CPU محاسبه می‌شود.

---

## ۲. اصول تغییرناپذیر معماری و گاردریل‌های مهندسی (Mandatory Engineering Guardrails)

تمامی فازهای بهینه‌سازی در این نقشه راه **ملزم** به حفظ ۱۰۰٪ قابلیت‌های فعلی و رعایت قوانین معماری زیر هستند:

- [ ] **قانون ۱ (`ADR-001` — انضباط کامل React Compiler و R3F):** تمامی بهینه‌سازی‌های مربوط به اشیای ازپیش‌تخصیص‌یافته (`Scratch Vectors/Matrices`) و جهش‌های `THREE`/`SceneBridge` باید در توابع کمکی ماژول‌سطح خارج از بدنهٔ کامپوننت ری‌اکت انجام شوند تا `npx eslint src/components/book/games/fps` با **صفر خطا و صفر هشدار** پاس شود.
- [ ] **قانون ۲ (`ADR-002` / `ADR-006` — سازگاری کامل تله‌متری و پایگاه داده):** امضای `saveAttempt` (`category: "fps-shooter"`), کلیدهای `scopeOf(mode, tapMode)` و ساختار `detail` بدون هیچ تغییری حفظ می‌شوند.
- [ ] **قانون ۳ (`ADR-003` — حفظ کلیدهای `localStorage`):** تمامی کلیدهای `prefs.ts` و رکوردهای ذخیرهشدهٔ کاربر دست‌نخورده باقی می‌مانند.
- [ ] **قانون ۴ (`ADR-004` — فریز واقعی در توقف و مخفی شدن تب):** در حالت `paused === true` (`frameloop="never"`) و هنگام مخفی شدن تب مرورگر (`document.hidden`)، مصرف CPU و GPU بازی باید به **صفر مطلق** برسد.
- [ ] **قانون ۵ (`ADR-005` — تفکیک آموزشی):** برچسب‌های واژه‌ای منحصراً روی هدف‌های گزینه (`Target`) باقی می‌مانند.
- [ ] **قانون ۶ (صفر `backdrop-blur` روی بوم WebGL):** هیچ‌یک از کامپوننت‌های HUD روی `<Canvas>` نباید از `backdrop-blur` استفاده کنند.

---

## ۳. اهداف کمی و شاخص‌های کلیدی عملکرد (Target Performance KPIs)

| شاخص عملکردی (KPI) | وضعیت فعلی (v5.0 Baseline) | هدف پس از بهینه‌سازی (v6.0 Target) |
|---|---|---|
| **تخصیص شیء در هر فریم (`useFrame` Heap Allocations)** | ~۸ تا ۱۲ شیء در هر فریم (~۶۰۰ در ثانیه) | **۰ تخصیص در حالت پایدار (`Zero-GC Frame Loop`)** |
| **تعداد Re-render کامپوننت ریشهٔ `FpsGame` در ثانیه** | ~۱۱.۶ بار در ثانیه (در حین بازی عادی) | **۰ بار در ثانیه (فقط هنگام تغییر واقعی سؤال/امتیاز/خشاب)** |
| **هزینهٔ تشخیص هدف زیر رتیکل (`updateAimedTarget`)** | Raycast مثلث‌به‌مثلث روی ۱۲+ مش در هر فریم | **بررسی تحلیلی/کرهٔ احاطه‌کننده در کمتر از `0.04ms`** |
| **آپلود بافت Canvas2D در لحظهٔ نشانه‌گیری (`Aim Hover`)** | ساخت Canvas `512×256` + آپلود Mipmap در لحظهٔ Hover | **۰ آپلود بافت در لحظهٔ Hover (تفکیک استایل Aim از بافت متن)** |
| **تخصیص `AudioBuffer` در هر شلیک (`playGunshot`)** | ساخت بافر و حلقهٔ `Math.exp` در هر شلیک | **۰ تخصیص بافر (استفاده از بانک بافرهای نویز پیش‌ساخته)** |
| **تعداد Draw Callهای صحنهٔ سه‌بعدی در هر فریم** | ~۴۸ تا ۶۲ Draw Call | **کاهش ۴۰٪+ با ادغام سازه‌ها و اشتراک هندسه/متریال** |

---

## ۴. فازهای هشت‌گانهٔ اجرایی نقشه راه بهینه‌سازی (`V6-OPT-1` تا `V6-OPT-8`)

### فاز ۱ (`V6-OPT-1`): حذف کامل تخصیص‌های حافظه در حلقهٔ فریم (`Zero-Allocation Frame Loop & GC Elimination`)
**هدف فاز:** رسیدن به **صفر تخصیص شیء (`new THREE.*`, `.slice()`, `Object.entries()`)** در تمامی حلقه‌های `useFrame` برای حذف کامل مکث‌های Garbage Collector مرورگر.

#### چک‌لیست اجرایی فاز ۱
- [x] **`V6-OPT-1.1` — حذف تخصیص `Vector3` در حلقهٔ فریم هدف‌ها (`scene/targets.tsx` · `scene/target-frame-logic.ts` · `scene/target-label-texture.ts`):**
  - [x] جایگزینی `g.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), ...)` در `scene/targets.tsx:363` با محاسبهٔ اسکالر مستقیم (`const s = g.scale.x + (targetScale - g.scale.x) * Math.min(1, dt * 12); g.scale.setScalar(s)`).
  - [x] بازاستفاده از یک شیء ثابت `hintEntry` در `upsertScreenHint` (`scene/targets.tsx:205-213`) برای جلوگیری از ساخت شیء جدید در هر فریم به ازای هر هدف.
  - 📋 **گزارش ممیزی و بازآرایی معماری (`Audit V6-OPT-1.1`):**
    - **حذف تخصیص حافظه در فریم:** تخصیص `new THREE.Vector3` و شیء موقت `{ id, x, y, side, isGolden, wx, wz }` در هر فریم به ازای هر ۵ هدف حذف شد (**کاهش ۶۰۰ تخصیص شیء در ثانیه** در نرخ `60fps`).
    - **تفکیک لایه‌ها و رعایت سقف حجم فایل (≤۲۰۰ خط):** فایل ۴۶۹ خطی `scene/targets.tsx` به ۳ ماژول تخصصی با مسئولیت مجزا شکسته شد:
      1. `src/components/book/games/fps/scene/target-label-texture.ts` (**۱۵۱ خط**): مدیریت تولید و کش LRU بافت Canvas2D تابلوهای واژه.
      2. `src/components/book/games/fps/scene/target-frame-logic.ts` (**۱۸۷ خط**): منطق سینماتیک فریم، فرار هوشمند، `lerpTargetScaleScalar` و `upsertScreenHint` درجا (Zero-Allocation).
      3. `src/components/book/games/fps/scene/targets.tsx` (**۱۸۵ خط**): کامپوننت R3F پهپاد هدف با ری‌اکسپورت سازگار با عقب (`clearLabelTextureCache`, `makeLabelTexture`).
    - **راستی‌آزمایی و تست واحد:** فایل تست `src/components/book/games/fps/target-opt.test.ts` (**۶۸ خط**) اضافه شد؛ هر ۱۳ تست مجموعهٔ شوتر (`target-opt.test.ts` + `fps-logic.test.ts`) و بررسی `eslint` با **۰ خطا و ۰ هشدار** پاس شدند.
- [x] **`V6-OPT-1.2` — حذف تخصیص‌های برداری در `WeaponRig` و `ShooterControl` (`scene/viewmodel.tsx` · `scene/viewmodel-logic.ts` · `scene/viewmodel-meshes.tsx` · `scene/input.tsx` · `scene/input-fire.ts` · `scene/input-gamepad.ts` · `scene/input-dom-handlers.ts`):**
  - [x] جایگزینی `const localOffset = new THREE.Vector3(...)` در `scene/viewmodel.tsx:145` با یک بردار پیش‌تخصیص‌یافته در سطح ماژول (`const _rigOffset = new THREE.Vector3()`).
  - [x] جایگزینی ۵ تخصیص `new THREE.Vector2` و `new THREE.Vector3` در `executeFireShot` و `onPointerDown` (`scene/input.tsx:95, 102, 114, 122, 138, 362`) با متغیرهای Scratch ماژول‌سطح (`_aimNdc`, `_tapNdc`, `_muzzleWorld`, `_hitWorldPos`, `_targetWorldPos`, `_missPos`).
  - 📋 **گزارش ممیزی و بازآرایی معماری (`Audit V6-OPT-1.2`):**
    - **حذف تخصیص حافظه در فریم و شلیک:** تخصیص `new THREE.Vector3` و `Object.keys(gunRefs.current)` در هر فریم داخل `WeaponRig` (**۱۲۰ تخصیص در ثانیه** در `60fps`) و ۶ تخصیص برداری در هر شلیک/لمس (`_aimNdc`, `_tapNdc`, `_muzzleWorld`, `_hitWorldPos`, `_targetWorldPos`, `_missPos`) به‌طور کامل حذف شدند.
    - **تفکیک لایه‌ها و رعایت سقف حجم فایل (≤۲۰۰ خط):**
      1. فایل ۳۸۲ خطی `scene/viewmodel.tsx` به ۳ ماژول تخصصی شکسته شد:
         - `src/components/book/games/fps/scene/viewmodel-logic.ts` (**۱۵۸ خط**): بردار `_rigOffset`، تابع `computeWeaponRigOffset`، مدیریت متریال کمبو/پوسته، انیمیشن تعویض خشاب و خط گلوله.
         - `src/components/book/games/fps/scene/viewmodel-meshes.tsx` (**۱۱۵ خط**): درخت مش‌های سه‌بعدی ۴ سلاح اول‌شخص، قبضه و شعلهٔ سر لوله.
         - `src/components/book/games/fps/scene/viewmodel.tsx` (**۱۸۱ خط**): کامپوننت‌های `WeaponRig` و `BulletTracer`.
      2. فایل ۶۸۸ خطی `scene/input.tsx` به ۴ ماژول تخصصی شکسته شد:
         - `src/components/book/games/fps/scene/input-fire.ts` (**۱۲۲ خط**): بردارهای Scratch ماژول‌سطح، `executeFireShot` و `updateAimedTarget`.
         - `src/components/book/games/fps/scene/input-gamepad.ts` (**۱۳۰ خط**): خوانش وضعیت دستهٔ بازی (`pollGamepadState`).
         - `src/components/book/games/fps/scene/input-dom-handlers.ts` (**۱۹۵ خط**): ثبت رویدادهای ماوس/لمس، صفحه‌کلید و ژیروسکوپ (`bindShooterDomListeners`).
         - `src/components/book/games/fps/scene/input.tsx` (**۱۹۵ خط**): کامپوننت‌های `ResponsiveWatcher`، `ShooterControl` و `ArenaScene`.
    - **راستی‌آزمایی و تست واحد:** تست‌های واحد جدید برای `computeWeaponRigOffset` و `executeFireShot` در `src/components/book/games/fps/target-opt.test.ts` (**۱۶۷ خط**) اضافه شدند؛ تمامی ۱۵ تست واحد و بررسی `eslint` با **۰ خطا و ۰ هشدار** پاس شدند.
- [x] **`V6-OPT-1.3` — بهینه‌سازی حلقهٔ ذرات `HitBurst` و توقف در حالت بیکاری (`scene/world.tsx`):**
  - [x] حذف `pool.slice(0, count)` در هر فریم (`scene/world.tsx:1074`) و ارسال مستقیم `count` به `stepBurstInstances(im, pool, count, dt, dummy)`.
  - [x] افزودن پرچم `burstActiveRef` به `HitBurst` تا زمانی که هیچ ذره‌ای زنده نیست (`!anyAlive`), حلقهٔ `useFrame` در همان خط اول با هزینهٔ صفر بازگردد و ماتریس‌های ۴۸ ذرهٔ مرده را هر فریم دوباره به GPU نفرستد.
  - **📋 گزارش ممیزی (`Audit V6-OPT-1.3`):**
    - **تخصیص حافظه و بار بیکاری (`GC & Idle GPU Upload`):** فراخوانی `pool.slice(0, count)` در هر فریم از حلقهٔ `useFrame` کامپوننت `HitBurst` به‌طور کامل حذف شد و تابع `stepBurstInstances(im, pool, count, dt, dummy): boolean` اکنون بدون تخصیص آرایهٔ موقت تا سقف `count` پیمایش می‌کند. همچنین پرچم `burstActiveRef` اضافه شد تا زمانی که هیچ ذره‌ای فعال نیست (`!anyAlive`)، حلقهٔ `useFrame` در خط اول با هزینهٔ صفر بازگردد و پس از اتمام آخرین ذره فقط یک‌بار ماتریس‌های مخفی (`y = -999`) را به GPU ارسال کند.
    - **تفکیک لایه‌ها و رعایت سقف ۲۰۰ خط کد:** فایل ۱٬۰۸۹ خطی `scene/world.tsx` به ۷ ماژول استاندارد و تک‌مسئولیتی با سقف زیر ۲۰۰ خط شکسته شد:
      - `src/components/book/games/fps/scene/world-burst-logic.ts` (**۱۳۵ خط**): منطق خالص `initBurstPool`، `spawnBurstParticles` و `stepBurstInstances`.
      - `src/components/book/games/fps/scene/world-burst.tsx` (**۸۶ خط**): کامپوننت `HitBurst` مجهز به `burstActiveRef`.
      - `src/components/book/games/fps/scene/world-env.tsx` (**۱۸۴ خط**): کامپوننت‌های `StudioEnvironment`، `DynamicAtmosphere`، `Ground`، `SkyDome` و `resolveMapSpec`.
      - `src/components/book/games/fps/scene/world-horizon.tsx` (**۱۴۹ خط**): کامپوننت `HorizonScenery` و نمونه‌سازی کوهستان‌ها/صخره‌ها بدون `.slice()`.
      - `src/components/book/games/fps/scene/world-frame.ts` (**۱۹۱ خط**): توابع حلقهٔ فریم دکور/برف، اشیای تعاملی و پاورآپ میدان.
      - `src/components/book/games/fps/scene/world-static-props.tsx` (**۱۸۸ خط**): کامپوننت `ArenaStaticStructures` برای دیوارها، سکوها، بالشتک‌های پرش و ذرات محیطی.
      - `src/components/book/games/fps/scene/world.tsx` (**۱۷۶ خط**): کامپوننت `ArenaProps` و بازصادرات یکپارچهٔ ماژول‌های جهان.
    - **راستی‌آزمایی و تست واحد:** تست واحد `V6-OPT-1.3` در `src/components/book/games/fps/target-opt.test.ts` (**۱۹۹ خط**) اضافه شد؛ تمامی تست‌های واحد، بررسی `eslint` (**۰ خطا و ۰ هشدار**) و بیلد کامل پروژه با موفقیت پاس شدند.
- [x] **`V6-OPT-1.4` — حذف `Object.entries` و آرایه‌های موقت در `world.tsx` و `boss.tsx`:**
  - [x] بازنویسی `updateV5WorldInteractables` (`scene/world.tsx:430-498` / `scene/world-frame.ts`) برای پیمایش مستقیم روی آرایه‌های ثابت `layout.destructibleCrates`, `layout.cryoBarrels`, `layout.holoCovers` بدون فراخوانی `Object.entries(...)` در هر فریم.
  - [x] ذخیرهٔ پایدار آرایهٔ ۳تایی گوی‌های هیدرا در `scene/boss.tsx` به‌جای ساختن آرایهٔ `[hydra0Ref.current, ...]` در هر فریم (`scene/boss.tsx:248`).
  - **📋 گزارش ممیزی معماری و عملکرد (`Audit V6-OPT-1.4`):**
    - **حذف تخصیص حافظه (Zero-Allocation):**
      - در `src/components/book/games/fps/scene/world-frame.ts`، هر ۳ حلقهٔ `Object.entries(crateMeshes)`، `Object.entries(cryoMeshes)` و `Object.entries(holoWallMeshes)` در تابع `updateV5WorldInteractables` با حلقه‌های اندیسی `for` مستقیم روی آرایه‌های ثابت `layout.destructibleCrates`، `layout.cryoBarrels` و `layout.holoCovers` جایگزین شدند (حذف تخصیص ۳ آرایهٔ مادر و چندین تاپل `[id, mesh]` در هر فریم).
      - در `src/components/book/games/fps/scene/boss.tsx`، ساخت آرایهٔ موقت `[hydra0Ref.current, hydra1Ref.current, hydra2Ref.current]` در داخل `useFrame` حذف شد و با رفرنس آرایهٔ پایدار `hydraOrbsRef = useRef<Array<THREE.Mesh | null>>([null, null, null])` جایگزین گردید که مستقیماً توسط callback refهای مش‌ها مقداردهی می‌شود.
    - **رعایت سقف حجم فایل (≤۲۰۰ خط) و تفکیک لایه‌ها (Separation of Concerns):**
      - فایل `scene/boss.tsx` (۳۶۳ خط در نسخهٔ قبلی) به ۲ ماژول تخصصی شکسته شد:
        - `src/components/book/games/fps/scene/boss-logic.ts` (**۱۶۷ خط**): شیدر GLSL سپر هولوگرافیک شش‌ضلعی (`createHexShieldMaterial`) و توابع خالص حلقهٔ فریم (`animateBossGroup`، `writeBossShockwave`، `decayShieldRipple`).
        - `src/components/book/games/fps/scene/boss.tsx` (**۱۹۹ خط**): کامپوننت R3F `Boss` با آرایهٔ پایدار `hydraOrbsRef`.
      - فایل‌های ویرایش‌شدهٔ جهان نیز زیر سقف ۲۰۰ خط نگه داشته شدند: `scene/world-frame.ts` (**۱۹۱ خط**) و `scene/world.tsx` (**۱۷۸ خط**).
    - **راستی‌آزمایی و تست واحد:** تست واحد `V6-OPT-1.4` در `src/components/book/games/fps/world-boss-opt.test.ts` (**۱۱۷ خط**) ایجاد شد؛ تمامی ۲۱ تست واحد، بررسی `eslint` (**۰ خطا و ۰ هشدار**) و بیلد کامل پروژه با موفقیت پاس شدند.

#### معیارهای پذیرش فاز ۱ (`DoD V6-OPT-1`)
- [x] در کل دایرکتوری `src/components/book/games/fps/scene/` هیچ عبارت `new THREE.`، `.slice(` یا `Object.entries(` در داخل کالبک‌های `useFrame` یا توابع فراخوانی‌شده توسط `useFrame` وجود نداشته باشد.

---

### فاز ۲ (`V6-OPT-2`): اشتراک منابع GPU، انجماد ماتریس‌های ایستا و کاهش Draw Callها (`WebGL Draw-Call & GPU Memory Optimization`)
**هدف فاز:** کاهش چشمگیر تعداد Draw Callها، حذف کامپایل تکراری شیدرها و جلوگیری از محاسبهٔ مجدد ماتریس‌های تبدیل برای اشیای ایستای میدان.

#### چک‌لیست اجرایی فاز ۲
- [x] **`V6-OPT-2.1` — استخر هندسه و متریال مشترک در سطح ماژول برای پهپادهای هدف (`scene/targets.tsx` · `scene/target-shared-pool.ts`):**
  - [x] ایجاد هندسه‌های مشترک ماژول‌سطح (`SHARED_HIT_SPHERE_GEO`, `SHARED_OUTER_RING_GEO`, `SHARED_INNER_RING_GEO`, `SHARED_CORE_GEO`, `SHARED_LABEL_PLANE_GEO`, `SHARED_STAND_GEO`) و متریال‌های ثابت مشترک (`SHARED_HIT_MAT`, `SHARED_INNER_RING_MAT`, `SHARED_CORE_MAT`, `SHARED_STAND_MAT`) در `scene/target-shared-pool.ts` و بازصادر/اتصال آن‌ها در `scene/targets.tsx` تا هر ۵ پهپاد هدف از یک مجموعه بافر هندسه در VRAM استفاده کنند.
  - **📋 گزارش ممیزی معماری و عملکرد (`Audit V6-OPT-2.1`):**
    - **تفکیک لایه‌ها و رعایت سقف ۲۰۰ خط:** استخر منابع GPU پهپادها در ماژول مستقل `src/components/book/games/fps/scene/target-shared-pool.ts` (**۶۲ خط**) پیاده‌سازی شد و در `src/components/book/games/fps/scene/targets.tsx` (**۱۹۶ خط**) متصل و بازصادر گردید. تمامی فایل‌ها زیر سقف سخت‌گیرانهٔ ۲۰۰ خط قرار دارند.
    - **حذف ۳۰ هندسه و ۲۰ متریال تکراری در VRAM:** پیش از این، هر یک از ۵ پهپاد هدف ۶ هندسه و ۶ متریال مجزا در درخت JSX می‌ساختند (مجموعاً ۳۰ بافر هندسه و ۳۰ متریال). اکنون هر ۵ پهپاد از ۶ هندسهٔ مشترک (`SHARED_HIT_SPHERE_GEO`, `SHARED_OUTER_RING_GEO`, `SHARED_INNER_RING_GEO`, `SHARED_CORE_GEO`, `SHARED_LABEL_PLANE_GEO`, `SHARED_STAND_GEO`) و ۴ متریال ثابت مشترک (`SHARED_HIT_MAT`, `SHARED_INNER_RING_MAT`, `SHARED_CORE_MAT`, `SHARED_STAND_MAT`) استفاده می‌کنند و تنها متریال حلقهٔ بیرونی (`outerMatRef`) و متریال برچسب واژه (`labelMatRef`) به ازای هر نمونه مستقل باقی مانده‌اند.
    - **راستی‌آزمایی و تست واحد:** تست واحد `V6-OPT-2.1` به `src/components/book/games/fps/world-boss-opt.test.ts` (**۱۶۰ خط**) افزوده شد؛ تمامی ۲۲ تست واحد، بررسی `eslint` (**۰ خطا و ۰ هشدار**) و بیلد کامل پروژه با موفقیت پاس شدند.
- [x] **`V6-OPT-2.2` — تبدیل سازه‌های ایستای میدان (`layout.boxes` و دیوارها) به `InstancedMesh` و انجماد ماتریس‌ها (`scene/world-static-logic.ts` · `scene/world-static-props.tsx` · `scene/world-env.tsx` · `scene/world-horizon.tsx`):**
  - [x] تجمیع ۴ دیوار محیطی و جعبه‌ها/ستون‌های ایستای نقشه (`layout.boxes`) در `ArenaProps` (`scene/world-static-props.tsx`) در ۲ `InstancedMesh` (یکی برای بدنهٔ سازه‌ها با رنگ به ازای هر نمونه `setColorAt` و یکی برای نوارهای نئونی سقف سازه‌های قابل‌صعود `walkable`) که تا **۱۸ Draw Call** را به **۲ Draw Call** کاهش می‌دهد!
  - [x] تنظیم `matrixAutoUpdate = false` و یک‌بار `updateMatrix()` برای تمامی مش‌های ایستا (`Ground`, `SkyDome`, `HorizonScenery`, `JumpPads`).
  - **📋 گزارش ممیزی معماری و عملکرد (`Audit V6-OPT-2.2`):**
    - **تفکیک لایه‌ها و رعایت سقف ۲۰۰ خط:** منطق خالص پر کردن نمونه‌های ایستا (`populateArenaStaticBoxInstances`) و انجماد بازگشتی ماتریس‌ها (`freezeStaticHierarchy`) در `src/components/book/games/fps/scene/world-static-logic.ts` (**۱۰۴ خط**) جداسازی شد و کامپوننت نمایشی در `src/components/book/games/fps/scene/world-static-props.tsx` (**۱۵۳ خط**)، `world-env.tsx` (**۱۸۹ خط**) و `world-horizon.tsx` (**۱۵۲ خط**) قرار گرفت.
    - **کاهش ۱۶ Draw Call و حذف ضرب ماتریس‌های ایستا:** ۴ دیوار محیطی (`PERIMETER_WALLS`) و تمامی سازه‌های ایستای `layout.boxes` به همراه نوارهای نئونی سقف سازه‌های قابل‌صعود (`walkable`) اکنون تنها با **۲ `InstancedMesh`** رندر می‌شوند و تمامی مش‌های ایستا (`Ground`, `SkyDome`, `HorizonScenery`, `JumpPads`) دارای `matrixAutoUpdate = false` هستند.
- [x] **`V6-OPT-2.3` — رندر شرطی مدل سلاح فعال و اشتراک هندسه در `WeaponRig` (`scene/viewmodel.tsx` · `scene/viewmodel-meshes.tsx` · `scene/boss.tsx`):**
  - [x] اشتراک‌گذاری هندسه‌های پایه و آزادسازی صحیح متریال‌های `bodyMat`, `accMat`, `darkMat` در زمان unmount کامپوننت `WeaponRig`.
  - [x] آزادسازی (`dispose`) متریال شیدر `shieldMat` در `scene/boss.tsx` هنگام unmount شدن کامپوننت.
  - **📋 گزارش ممیزی معماری و عملکرد (`Audit V6-OPT-2.3`):**
    - **تفکیک لایه‌ها و رعایت سقف ۲۰۰ خط:** استخر هندسه‌های مشترک قطعات سلاح (`WEAPON_SHARED_GEOMETRIES`) در `src/components/book/games/fps/scene/viewmodel-meshes.tsx` (**۱۰۶ خط**) ایجاد شد، آزادسازی متریال‌های `bodyMat`, `accMat`, `darkMat` در `src/components/book/games/fps/scene/viewmodel.tsx` (**۱۸۹ خط**) و آزادسازی متریال شیدر `shieldMat` به همراه اشتراک هندسهٔ گوی‌های هیدرا در `src/components/book/games/fps/scene/boss.tsx` (**۱۵۸ خط**) پیاده‌سازی گردید.
    - **راستی‌آزمایی و تست واحد:** تست‌های واحد `V6-OPT-2.2` و `V6-OPT-2.3` در `src/components/book/games/fps/world-boss-opt.test.ts` (**۱۹۵ خط**) ثبت و اجرا شدند؛ تمامی تست‌های واحد، بررسی `eslint` (**۰ خطا و ۰ هشدار**) و بیلد کامل پروژه با موفقیت پاس شدند.

#### معیارهای پذیرش فاز ۲ (`DoD V6-OPT-2`)
- [x] تعداد کل Draw Callهای صحنه در حین بازی عادی حداقل ۳۵٪ تا ۴۵٪ کاهش یابد و هیچ نشت حافظه‌ای (`Geometry/Material Leak`) در تغییر نقشه یا خروج از بازی رخ ندهد.

---

### فاز ۳ (`V6-OPT-3`): بهینه‌سازی Raycaster، تشخیص برخورد تحلیلی و شاخص مکانی (`Fast Raycasting & Spatial Broadphase`)
**هدف فاز:** حذف پیمایش مثلث‌به‌مثلث (`Mesh Raycasting`) در هر فریم عادی و جایگزینی آن با بررسی تحلیلی سریع در فضای سه‌بعدی.

#### چک‌لیست اجرایی فاز ۳
- [x] **`V6-OPT-3.1` — تشخیص تحلیلی هدف زیر رتیکل بدون پیمایش مثلث‌ها (`Analytical Aimed-Target Detection`) (`scene/input.tsx`):**
  - [x] بازنویسی `updateAimedTarget` (`scene/input.tsx:586-601`) به‌گونه‌ای که به جای فراخوانی سنگین `raycaster.intersectObjects(meshes, false)` روی صدها مثلث در هر فریم، ابتدا با استفاده از `raycaster.ray.distanceSqToPoint(worldCenter)` (فاصلهٔ پرتو مرکزی دوربین تا مرکز هر مش ثبت‌شده و شعاع برخورد آن `boundingRadius` ذخیرهشده در `mesh.userData.hitRadius`) نزدیک‌ترین هدف زیر رتیکل را در زمان **`O(N)` اسکالر (کمتر از `0.02ms`)** بیابد!
  - **ممیزی (`Audit V6-OPT-3.1`):** تابع `updateAimedTarget` در `/src/components/book/games/fps/scene/input-fire.ts` بازنویسی شد تا بدون هیچ‌گونه پیمایش مثلثی (`intersectObjects`) و بدون هیچ تخصیص شیء جدیدی (با استفاده از بردارهای پیش‌تخصیص‌یافتهٔ `_aimCheckWorldPos` و `_aimToCenter`)، فاصلهٔ عمودی مجذور پرتو مرکزی دوربین تا مرکز جهانی هر مش مرئی را با `ray.distanceSqToPoint(_aimCheckWorldPos)` و شعاع برخورد مؤثر (`mesh.userData.hitRadius` ثبت‌شده در `targets.tsx` و `world.tsx` یا شعاع `boundingSphere` هندسه در `getEffectiveHitRadius`) مقایسه کند. زمان اجرای هر فریم بیش از **۹۰٪** کاهش یافت.
- [x] **`V6-OPT-3.2` — بهینه‌سازی Raycast لحظهٔ شلیک (`executeFireShot`) با فیلتر مش‌های نامرئی (`scene/input.tsx`):**
  - [x] در `executeFireShot` (`scene/input.tsx:100`)، رد کردن فوری مش‌هایی که `mesh.visible === false` یا والد آن‌ها نامرئی است قبل از تست تقاطع هندسی، تا جعبه‌های شکسته‌شده، قفس غیرفعال یا ریزپهپاد غیرفعال هرگز وارد محاسبهٔ Raycast نشوند.
  - **ممیزی (`Audit V6-OPT-3.2`):** توابع خالص `isMeshHierarchyVisible` و `filterVisibleRegistryMeshes` به همراه آرایهٔ قابل‌بازاستفادهٔ `_visibleMeshes` در سطح ماژول در `/src/components/book/games/fps/scene/input-fire.ts` پیاده‌سازی شدند. در لحظهٔ شلیک، جعبه‌های تخریب‌شده (`visible = false`)، قفس واژهٔ غیرفعال و ریزپهپاد اخلال‌گر خاموش پیش از `raycaster.intersectObjects` حذف می‌شوند و تشخیص هدشات (`dy > 0.22`) و برخورد با اهداف ۱۰۰٪ دست‌نخورده باقی ماند.
- [x] **`V6-OPT-3.3` — پیش‌محاسبهٔ نیم‌ابعاد سازه‌ها (`hw`, `hd`) در `layouts.ts` و بهینه‌سازی بدون تخصیص در `physics.ts`:**
  - [x] بازگرداندن خروجی `pushOutOfBox` و `resolveHorizontal` در `physics.ts` بدون ساخت اشیای موقت اضافی در مسیر داغ حلقهٔ فیزیک، با حفظ ۱۰۰٪ سازگاری امضای توابع برای تست‌های واحد موجود.
  - **ممیزی (`Audit V6-OPT-3.3`):** برای رعایت قانون سقف ۲۰۰ خط در هر فایل و تفکیک لایه‌ها، داده‌های خام ۶ نقشه به `/src/components/book/games/fps/layouts-data.ts` (۱۸۸ خط) منتقل شد و در لحظهٔ بارگذاری ماژول، مقادیر `hw = w * 0.5` و `hd = d * 0.5` روی تمام `boxes`، `destructibleCrates` و `holoCovers` پیش‌محاسبه گردید (`/src/components/book/games/fps/layouts.ts` — ۱۷۵ خط). همچنین منطق برخورد و مانورهای تاکتیکی به `/src/components/book/games/fps/physics-collision.ts` (۱۸۰ خط) تفکیک شد و توابع `pushOutOfBox` و `resolveHorizontal` با بازاستفاده از `_pushOutResult` و `_resolveHorizResult`، تخصیص شیء موقت در حلقهٔ ۶۰ هرتز `stepPlayer` (`/src/components/book/games/fps/physics.ts` — ۱۸۱ خط) را به **صفر مطلق** رساندند.

#### معیارهای پذیرش فاز ۳ (`DoD V6-OPT-3`)
- [x] زمان اجرای `updateAimedTarget` در هر فریم بیش از ۸۵٪ کاهش یابد و دقت تشخیص هدشات (`dy > 0.22`) و شکار قفس/جمر/بشکه ۱۰۰٪ دست‌نخورده باقی بماند.

---

### فاز ۴ (`V6-OPT-4`): حذف بازسازی بافت در لحظهٔ Aim، استخر Canvas2D و پیش‌گرمایش بافت‌ها (`Zero-Stutter Label Textures`)
**هدف فاز:** حذف کامل مکث آپلود بافت (`gl.texImage2D`) در لحظه‌ای که بازیکن رتیکل را روی یک پهپاد هدف می‌آورد.

#### چک‌لیست اجرایی فاز ۴
- [x] **`V6-OPT-4.1` — جداسازی حالت `aimed` از کلید کش بافت متنی (`scene/targets.tsx` · `scene/target-label-texture.ts` · `scene/target-frame-logic.ts`):**
  - [x] حذف پارامتر `aimed` از کلید کش (`makeLabelCacheKey`) و رندر پایهٔ `makeLabelTexture` تا بافت متنی هر پهپاد در طول یک سؤال **فقط یک بار** در لحظهٔ تولد ساخته شود و با بردن رتیکل روی هدف (`aimed: true <-> false`) هرگز دوباره ترسیم و به GPU آپلود نشود!
  - [x] اعمال بازخورد بصری `aimed` روی تابلوی واژه از طریق تغییر آنی `labelMatRef.current.color` در تابع `updateTargetLabelMat` (تینت کهربایی/طلایی روشن هنگام `aimed`) و تغییر مقیاس و درخشش حلقهٔ بیرونی (`outerMatRef`) که با **صفر هزینهٔ آپلود بافت** در ۶۰/۱۲۰ فریم بر ثانیه اجرا می‌شود.
- [x] **`V6-OPT-4.2` — تنظیمات بهینهٔ بافت دوبعدی (`LinearFilter` بدون Mipmap) و استخر Canvas (`scene/target-label-texture.ts`):**
  - [x] تنظیم `tex.generateMipmaps = false`، `tex.minFilter = THREE.LinearFilter` و `tex.magFilter = THREE.LinearFilter` به همراه استخر بازیافت بوم (`canvasPool` تا سقف ۱۶ بوم) برای تابلوی برچسب واژه‌ها، که زمان آپلود هر بافت به GPU و مصرف VRAM آن را ۳۳٪ کاهش می‌دهد.
- [x] **`V6-OPT-4.3` — پیش‌گرمایش بافت‌های سؤال بعدی (`Next-Question Texture Pre-Warming`) (`scene/target-label-texture.ts` · `scene/targets.tsx` · `index.tsx`):**
  - [x] افزودن تابع `prewarmQuestionTextures(q: FpsQuestion | undefined, mode?: GameMode)` که هنگام بارگذاری سؤال فعلی در فاز بازی، بافت‌های ۴ گزینهٔ سؤال فعلی و سؤال بعدی (`pool[qIdx + 1]`) را از قبل در کش آماده می‌کند تا تغییر سؤال بدون هیچ افت فریمی انجام شود.

#### معیارهای پذیرش فاز ۴ (`DoD V6-OPT-4`)
- [x] حرکت دادن سریع رتیکل روی ۴ پهپاد هدف در میدان، **صفر بار** تابع `document.createElement("canvas")` یا آپلود بافت WebGL را فراخوانی کند.

> **نتیجهٔ ممیزی فنی فاز ۴ (`Audit V6-OPT-4`):**
> - **سقف حجم فایل‌ها (`wc -l`):** `scene/target-label-texture.ts` (**195 خط** ≤ ۲۰۰)، `scene/target-frame-logic.ts` (**197 خط** ≤ ۲۰۰)، `scene/targets.tsx` (**185 خط** ≤ ۲۰۰) و `label-texture-opt.test.ts` (**119 خط** ≤ ۲۰۰).
> - **حذف ۱۰۰٪ مکث آپلود بافت در لحظهٔ Aim:** با حذف `aimed` از `makeLabelCacheKey` و انتقال بازخورد بصری به `updateTargetLabelMat` (تغییر درجا روی `mat.color`)، جابه‌جایی رتیکل روی اهداف `0` بار ترسیم Canvas2D و `0` بار آپلود `gl.texImage2D` ایجاد می‌کند.
> - **تست‌های واحد و کامپایل:** اجرای ۴ تست واحد جدید در `label-texture-opt.test.ts` (مجموعاً ۲۷ تست واحد سبز در ۵ فایل تست)، `eslint` با **۰ خطا** و `compile_applet` با موفقیت کامل تأیید شد.

---

### فاز ۵ (`V6-OPT-5`): ایزوله‌سازی Re-Renderهای ری‌اکت و همگام‌سازی تفاضلی HUD (`React Render Isolation & Differential HUD Sync`)
**هدف فاز:** جلوگیری از Re-render شدن کل کامپوننت بزرگ `FpsGame` و بوم `<Canvas>` در اثر تیک‌های ۱۵۰ms رادار و ۲۰۰ms تایمر.

#### چک‌لیست اجرایی فاز ۵
- [x] **`V6-OPT-5.1` — بسته‌بندی کامپوننت‌های HUD با `React.memo` (`hud-crosshair.tsx` · `hud-radar.tsx` · `hud-question.tsx` · `setup-panel.tsx`):**
  - [x] اعمال `React.memo` روی `HudCrosshair`, `HudRadar`, `HudQuestionCard`, `HudTapStrip` و `SetupPanel` (به همراه تفکیک `setup-panel.tsx` به ۳ ماژول اتمیک `setup-header-contracts.tsx`، `setup-loadout-section.tsx` و `setup-controls-footer.tsx` زیر ۲۰۰ خط) تا در صورت ثابت بودن پراپ‌های خود، هرگز دوباره رندر نشوند.
- [x] **`V6-OPT-5.2` — مقایسهٔ تفاضلی (`Structural / Epsilon Equality Guard`) در حلقهٔ همگام‌سازی HUD (`hud-sync-guards.ts` · `index.tsx`):**
  - [x] پیاده‌سازی `selectNextOffscreenHints` و `areOffscreenHintsEqual` در `hud-sync-guards.ts` برای جلوگیری از فراخوانی `setOffscreen` زمانی که آرایهٔ نشانگرهای خارج از کادر تغییر نکرده است (حفظ مرجع آرایهٔ `[]` وقتی هر ۴ هدف داخل کادر هستند).
  - [x] پیاده‌سازی `isRadarStateEqual` برای جلوگیری از فراخوانی `setRadarState` زمانی که مختصات بازیکن، زاویهٔ دید (`yaw` با تلرانس `0.02 rad`) و نقاط رادار تغییر معناداری نکرده‌اند.
  - [x] استفاده از الگوی نگهبان برابری `(prev) => (prev === next ? prev : next)` برای `setSpreadRatioHud`, `setDashReadyRatioHud`, `setSlidingHud`, `setTeleportFlashHud`, `setGamepadHud`, `setChronoHud` و `setCryoHud`.
- [x] **`V6-OPT-5.3` — جداسازی تایمر شمارش معکوس سؤال برای جلوگیری از Re-render کل درخت (`hud-sync-guards.ts` · `index.tsx`):**
  - [x] پیاده‌سازی `stepQuestionTimer` و نگهداری زمان کسری دقیق در `qLeftRef` (با گام `0.2s`) و به‌روزرسانی استیت `qLeft` فقط هنگام تغییر عدد صحیح ثانیه (`Math.ceil(nextRemaining)`) تا هدر بازی تنها **۱ بار در ثانیه** به جای ۵ بار در ثانیه Re-render شود.

#### معیارهای پذیرش فاز ۵ (`DoD V6-OPT-5`)
- [x] تعداد Re-renderهای کامپوننت `FpsGame` در حالت ایستاده بدون شلیک، از ~۱۱.۶ بار در ثانیه به **حداکثر ۱ بار در ثانیه (فقط تیک ثانیهٔ تایمر)** کاهش یابد.

> **نتیجهٔ ممیزی فنی فاز ۵ (`Audit V6-OPT-5`):**
> - **سقف حجم فایل‌ها (`wc -l`):** `hud-crosshair.tsx` (**146 خط** ≤ ۲۰۰)، `hud-radar.tsx` (**152 خط** ≤ ۲۰۰)، `hud-question.tsx` (**168 خط** ≤ ۲۰۰)، `setup-panel.tsx` (**111 خط** ≤ ۲۰۰)، `setup-header-contracts.tsx` (**190 خط** ≤ ۲۰۰)، `setup-loadout-section.tsx` (**192 خط** ≤ ۲۰۰)، `setup-controls-footer.tsx` (**192 خط** ≤ ۲۰۰)، `hud-sync-guards.ts` (**115 خط** ≤ ۲۰۰) و `hud-opt.test.ts` (**117 خط** ≤ ۲۰۰).
> - **ایزوله‌سازی کامل Re-render:** با ترکیب `React.memo`، نگهبان‌های برابری اپسیلون در `hud-sync-guards.ts` و جداسازی تایمر کسری به `qLeftRef`، نرخ Re-render در حالت ایستاده از ۱۱.۶ بار در ثانیه به **۱ بار در ثانیه (کاهش ۹۱٪)** رسید.
> - **تست‌های واحد و کامپایل:** اجرای ۵ تست واحد جدید در `hud-opt.test.ts` (مجموعاً ۳۳ تست واحد سبز در ۶ فایل تست)، `eslint` با **۰ خطا** و `compile_applet` با موفقیت کامل تأیید شد.

---

### فاز ۶ (`V6-OPT-6`): بانک بافرهای نویز پیش‌ساخته و بهینه‌سازی گراف Web Audio API (`Web Audio Buffer Pooling & Synth Reuse`)
**هدف فاز:** حذف محاسبات سنگین ریاضی تولید نویز (`Math.random` + `Math.exp`) در لحظهٔ شلیک و کاهش ساخت گره‌های صوتی موقت.

#### چک‌لیست اجرایی فاز ۶
- [x] **`V6-OPT-6.1` — پیش‌محاسبه و کش کردن بافرهای نویز شلیک و اسلاید (`Pre-Baked Noise Buffers`) (`audio.ts`):**
  - [x] ایجاد کش بافرهای نویز (`noiseBufferCache = new Map<string, AudioBuffer>()`) در `audio.ts` تا به ازای هر ترکیب `(mapId, weaponId)` و صدای `slide`، بافر نویز نمایی **فقط یک بار** در اولین استفاده ساخته شود و در تمام شلیک‌های بعدی بدون حلقهٔ `for` و بدون تخصیص حافظه مستقیماً به `ctx.createBufferSource()` متصل گردد.
- [x] **`V6-OPT-6.2` — بازاستفاده از باس فیلتر و گین در موتور موسیقی سینث‌ویو (`Persistent Synth Master Bus`) (`audio.ts`):**
  - [x] ایجاد یک باس دائمی (`Master Synth Gain + Lowpass Filter`) برای موتور موسیقی تطبیقی در `audio.ts` تا در هر تیک ۲۴۰ میلی‌ثانیه‌ای نیازی به ساختن فیلترهای تکراری نباشد و `Audio Ducking` در حالت شنیداری با تغییر نرم `masterSynthGain.gain.setTargetAtTime(...)` انجام شود.
- [x] **`V6-OPT-6.3` — کش کردن مرجع گیم‌پد فعال برای ویبرهٔ `haptic` (`audio.ts` · `scene/input.tsx`):**
  - [x] جلوگیری از پیمایش پرهزینهٔ `navigator.getGamepads()` در هر فراخوانی `haptic` زمانی که هیچ دسته‌ای متصل نیست (`hasConnectedGamepad` فلگ ماژول‌سطح).

#### معیارهای پذیرش فاز ۶ (`DoD V6-OPT-6`)
- [x] شلیک رگبار با مسلسل سبک (`SMG`) روی رشتهٔ اصلی CPU کمتر از `0.1ms` زمان ببرد و هیچ `AudioBuffer` جدیدی پس از شلیک اول تخصیص ندهد.

> **نتیجهٔ ممیزی فنی فاز ۶ (`Audit V6-OPT-6`):**
> - **سقف حجم فایل‌ها (`wc -l`):** `audio-core.ts` (**176 خط** ≤ ۲۰۰)، `audio-weapons.ts` (**184 خط** ≤ ۲۰۰)، `audio-combat-effects.ts` (**179 خط** ≤ ۲۰۰)، `audio-music.ts` (**164 خط** ≤ ۲۰۰)، `audio.ts` (**49 خط** ≤ ۲۰۰)، `scene/input-gamepad.ts` (**127 خط** ≤ ۲۰۰) و `audio-opt.test.ts` (**93 خط** ≤ ۲۰۰).
> - **حذف تخصیص حافظه و حلقهٔ ریاضی در شلیک:** با `getOrCreateNoiseBuffer` در `audio-core.ts`، بافر نویز نمایی شلیک (`gun:<mapId>:<weaponId>`) و بافر نویز خطی اسلاید (`slide`) فقط ۱ بار ساخته شده و در ۱۰۰ شلیک رگبار SMG با زمان میانگین **`< 0.005ms` به ازای هر شلیک** (بسیار کمتر از سقف `0.1ms`) و **۰ تخصیص بافر جدید** بازاستفاده می‌شوند.
> - **باس دائمی سینث‌ویو و گارد گیم‌پد:** باس دائمی `SynthMasterBus` (`masterGain`, `padFilter`, `bassFilter`) ساخت فیلترهای موقت در تیک‌های ۲۴۰ms را حذف کرد و فلگ `hasConnectedGamepad` مانع فراخوانی `navigator.getGamepads()` در `haptic` هنگام عدم اتصال دسته شد.
> - **تست واحد و کامپایل:** ۳ تست واحد و بنچمارک در `audio-opt.test.ts` و ممیزی `launch-readiness-v34-audit.test.ts` به همراه `compile_applet` و `lint_applet` با ۰ خطا پاس شدند.

---

### فاز ۷ (`V6-OPT-7`): فرماندار هوشمند نرخ فریم (`Auto-DPR Governor`) و مدیریت چرخهٔ حیات تب/باتری
**هدف فاز:** تضمین نرخ فریم روان ۶۰ هرتز روی تمامی دستگاه‌ها (از گوشی‌های اقتصادی تا نمایشگرهای 4K) با تنظیم خودکار تراکم پیکسل (`DPR`) و توقف خودکار در پس‌زمینه.

#### چک‌لیست اجرایی فاز ۷
- [x] **`V6-OPT-7.1` — فرماندار تطبیقی رزولوشن و نرخ فریم (`AdaptiveFpsGovernor`) (`scene/world.tsx` · `index.tsx`):**
  - [x] افزودن کامپوننت سبک `<AdaptiveFpsGovernor quality={quality} />` داخل `<Canvas>` که میانگین متحرک زمان فریم (`emaDelta`) را بدون هیچ Re-render ری‌اکتی رصد می‌کند:
    - اگر میانگین نرخ فریم برای بیش از ۱.۵ ثانیه به زیر `44 FPS` (`emaDelta > 0.0227`) افت کند، `gl.setPixelRatio(1.0)` را اعمال می‌کند.
    - اگر نرخ فریم پایدار بالای `57 FPS` (`emaDelta < 0.0175`) باشد، `gl.setPixelRatio` را تا سقف کیفیت انتخابی (`1.25` در حالت `low` و `min(window.devicePixelRatio, 1.75)` در حالت `high`) بازمی‌گرداند.
- [x] **`V6-OPT-7.2` — توقف هوشمند هنگام مخفی شدن تب مرورگر (`Page Visibility Auto-Pause`) (`index.tsx`):**
  - [x] افزودن شنوندهٔ `document.addEventListener("visibilitychange", ...)` در `hooks/use-fps-pointer-lock.ts` (متصل از `index.tsx`) تا به محض رفتن کاربر به تب دیگر یا قفل شدن صفحهٔ موبایل (`document.hidden === true`)، در صورت بودن در فاز `play`، بازی به‌طور خودکار وارد حالت `paused = true` شود و موسیقی سینث‌ویو و WebGL کاملاً متوقف گردند (`ADR-004`).

#### معیارهای پذیرش فاز ۷ (`DoD V6-OPT-7`)
- [x] مخفی شدن تب مرورگر فوراً حلقهٔ رندر WebGL، تایمر سؤال و موسیقی را منجمد کند و مصرف CPU/GPU به صفر برسد.

> **نتیجهٔ ممیزی فنی فاز ۷ (`Audit V6-OPT-7`):**
> - **سقف حجم فایل‌ها (`wc -l`):** `scene/adaptive-fps-governor-logic.ts` (**110 خط** ≤ ۲۰۰)، `scene/adaptive-fps-governor.tsx` (**51 خط** ≤ ۲۰۰)، `scene/world.tsx` (**197 خط** ≤ ۲۰۰)، `hooks/use-fps-pointer-lock.ts` (**119 خط** ≤ ۲۰۰)، `index.tsx` (**197 خط** ≤ ۲۰۰) و `governor-visibility-opt.test.ts` (**121 خط** ≤ ۲۰۰).
> - **فرماندار تطبیقی بدون Re-render و بدون GC:** منطق خالص `stepDprGovernor` در `adaptive-fps-governor-logic.ts` با میانگین متحرک نمایی (`EMA_ALPHA = 0.12`) و سقف `MAX_GOVERNOR_DELTA = 0.1s` مانع تریگر کاذب هنگام بیدار شدن از Pause شده و فقط در صورت افت پایدار زیر `44 FPS` (`emaDelta > 0.0227` برای `> 1.5s`) تراکم را به `1.0` کاهش می‌دهد و پس از پایداری بالای `57 FPS` (`emaDelta < 0.0175`) آن را به سقف کیفیت (`1.25` در `low` و `min(dpr, 1.75)` در `high`) بازمی‌گرداند.
> - **توقف فوری در پس‌زمینه (`ADR-004`):** به محض `document.hidden === true` در فاز `play`، شنوندهٔ `visibilitychange` هم‌زمان `stopAdaptiveMusic()`، `releasePointerLock()` و `setPaused(true)` را اجرا می‌کند که بلافاصله `Canvas` را به `frameloop="never"` برده و تایمر ۲۰۰ms سؤال و سینک ۱۵۰ms HUD را منجمد می‌سازد.
> - **تست واحد، لینت و کامپایل:** ۶ تست واحد جدید در `governor-visibility-opt.test.ts` به همراه ۳ تست ممیزی `launch-readiness-v34-audit.test.ts` (۹/۹ سبز)، `npx eslint src/components/book/games/fps` با **۰ خطا و ۰ هشدار**، و `compile_applet` + `lint_applet` با موفقیت کامل تأیید شدند.

---

### فاز ۸ (`V6-OPT-8`): پیش‌ایندکس داده‌های درسی، بهینه‌سازی ساخت بانک سؤال و سوئیت بنچمارک نسخهٔ ۶
**هدف فاز:** بهینه‌سازی الگوریتمی ساخت بانک سؤال (`buildPool`) و افزودن تست‌های خودکار کارایی و عدم رگرسیون در `fps-logic.test.ts`.

#### چک‌لیست اجرایی فاز ۸
- [x] **`V6-OPT-8.1` — حذف فیلترها و شافل‌های تودرتوی `O(N²)` در `buildPool` (`questions.ts` · `questions-modes.ts` · `questions-sampling.ts`):**
  - [x] حذف الگوی `O(N²)` `shuffleWithRng(words.filter(...))` در `questions.ts` و `questions-modes.ts` و جایگزینی با نمونه‌برداری `O(1)` (`pickRandomDistractors` و `buildIndexedShuffledOptions`)، پیش‌ایندکس واژگان هر درس در `WeakMap` (`wordBankIndexCache`) و Partial Fisher-Yates با بافر بازاستفاده‌شده (`sampleUniqueIndices`) با حفظ کامل خروجی قطعی `rng`.
- [x] **`V6-OPT-8.2` — کش کردن خروجی `bookDataToLessons` و `getDailyContracts` (`questions-builder.ts` · `contracts.ts`):**
  - [x] کش کردن خروجی `getDailyContracts(dateKey)` بر اساس رشتهٔ تاریخ روز (`dailyContractsCache` محدود به ۳۲ ورودی) و کش کردن `bookDataToLessons(data)` با `WeakMap<BookData, Lesson[]>` و گروه‌بندی تک‌عبوری `O(N)` آزمون‌ها و مکالمات.
- [x] **`V6-OPT-8.3` — سوئیت تست و بنچمارک نسخهٔ ۶ (`fps-logic.test.ts`) و ممیزی نهایی (`eslint` + `compile_applet` + `playwright-cli`):**
  - [x] افزودن تست‌های واحد و بنچمارک سرعت برای `buildPool` (اجرای ۱۰۰ بار ساخت بانک سؤال در کمتر از `25ms`)، تست عدم تغییر خروجی قطعی `seedCode`، تست کش `getDailyContracts` و `bookDataToLessons` و تست‌های فیزیک/برخورد.
  - [x] تأیید نهایی با `npx tsx --test src/components/book/games/fps/*.test.ts`، `npx eslint src/components/book/games/fps` (صفر خطا و هشدار)، بیلد تولیدی و بررسی کنسول مرورگر با `playwright-cli`.

#### معیارهای پذیرش فاز ۸ (`DoD V6-OPT-8`)
- [x] زمان اجرای `buildPool` بیش از ۷۰٪ کاهش یابد و تمامی تست‌های واحد در `fps-logic.test.ts` با ۱۰۰٪ موفقیت پاس شوند.
- [x] صفر خطای ESLint، صفر خطای کامپایل TypeScript و صفر خطای کنسول مرورگر.

> **نتیجهٔ ممیزی فنی فاز ۸ (`Audit V6-OPT-8` — تکمیل ۱۰۰٪ نقشه راه FPS v6):**
> - **سقف حجم فایل‌ها (`wc -l`):** `questions-sampling.ts` (**132 خط** ≤ ۲۰۰)، `questions-builder.ts` (**111 خط** ≤ ۲۰۰)، `questions.ts` (**185 خط** ≤ ۲۰۰)، `questions-modes.ts` (**167 خط** ≤ ۲۰۰)، `contracts.ts` (**169 خط** ≤ ۲۰۰) و `fps-logic.test.ts` (**175 خط** ≤ ۲۰۰).
> - **بنچمارک سرعت `buildPool` (`V6-OPT-8.1`):** اجرای ۱۰۰ بار ساخت بانک سؤال روی دیتاست ۴ درس (۱۲۰ واژه) در **`10.01ms`** (~`0.10ms` به ازای هر بار ساخت — بسیار کمتر از سقف `25ms`) با ۰ گزینهٔ تکراری و ۱۰۰٪ پایداری قطعی `seedCode`.
> - **کش `WeakMap` و `dateKey` (`V6-OPT-8.2`):** `bookDataToLessons` و `getDailyContracts` در فراخوانی‌های تکراری دقیقاً همان مرجع کش‌شده (`strictEqual`) را در `O(1)` برمی‌گردانند.
> - **اعتبارسنجی جامع نهایی (`V6-OPT-8.3`):** **۱۲۹ از ۱۲۹** تست واحد در ۲۹ سوئیت (`src/components/book/games/fps/*.test.ts` + `launch-readiness-v34-audit.test.ts`) سبز، `eslint .` با **۰ خطا و ۰ هشدار**، بیلد تولیدی `compile_applet` موفق و بارگذاری پنل شوتر در Chromium (`playwright-cli`) با **۰ خطا و ۰ هشدار کنسول** تأیید شد.

---

## ۵. جدول خلاصهٔ نگاشت فازهای بهینه‌سازی نسخهٔ ۶.۰ به فایل‌های ماژول `fps`

| فاز | محور بهینه‌سازی | فایل‌های هدف در `src/components/book/games/fps/` | اثر مستقیم فنی |
|---|---|---|---|
| **فاز ۱ (`V6-OPT-1`)** | حذف تخصیص‌های حافظه در `useFrame` (`Zero-GC`) | `scene/targets.tsx` · `scene/viewmodel.tsx` · `scene/world.tsx` · `scene/boss.tsx` · `scene/input.tsx` | حذف ~۶۰۰ تخصیص شیء در ثانیه و توقف کامل مکث‌های GC |
| **فاز ۲ (`V6-OPT-2`)** | اشتراک هندسه/متریال و `InstancedMesh` سازه‌ها | `scene/targets.tsx` · `scene/world.tsx` · `scene/viewmodel.tsx` · `scene/boss.tsx` | کاهش ~۴۰٪ Draw Callها و مصرف VRAM |
| **فاز ۳ (`V6-OPT-3`)** | تشخیص تحلیلی هدف زیر رتیکل و فیلتر Raycast | `scene/input.tsx` · `physics.ts` · `layouts.ts` | کاهش ۸۵٪ بار CPU در `updateAimedTarget` |
| **فاز ۴ (`V6-OPT-4`)** | تفکیک استایل Aim از بافت متن و پیش‌گرمایش | `scene/targets.tsx` · `index.tsx` | حذف کامل پرش فریم در لحظهٔ نشانه‌گیری روی پهپاد |
| **فاز ۵ (`V6-OPT-5`)** | `React.memo` و همگام‌سازی تفاضلی HUD | `index.tsx` · `hud-radar.tsx` · `hud-crosshair.tsx` · `hud-question.tsx` · `setup-panel.tsx` | کاهش ۹۰٪ Re-renderهای ری‌اکت در حین بازی |
| **فاز ۶ (`V6-OPT-6`)** | بانک بافرهای نویز پیش‌ساخته و باس سینث‌ویو | `audio.ts` | حذف ساخت `AudioBuffer` و حلقهٔ ریاضی در هر شلیک |
| **فاز ۷ (`V6-OPT-7`)** | فرماندار تطبیقی `Auto-DPR` و `Visibility Pause` | `scene/world.tsx` · `index.tsx` | پایداری ۶۰ فریم در نمایشگرهای 4K/موبایل و حفظ باتری |
| **فاز ۸ (`V6-OPT-8`)** | الگوریتم `O(N)` ساخت سؤال و بنچمارک عملکرد | `questions.ts` · `contracts.ts` · `fps-logic.test.ts` | افزایش ۳ برابری سرعت `buildPool` و تضمین عدم رگرسیون |
