# نقشه راه ارتقای تجربه، صداگذاری فضایی، بایوم‌ها و بهینه‌سازی نهایی شوتر FPS — نسل ۱۵ (`v15.0 Polish, Spatial Audio, Biomes & Deep Perf`)

> **دامنه و هدف:** تکمیل تجربهٔ سینمایی و حرفه‌ای شوتر سه‌بعدی پس از اتمام موفق نسل ۱۴ (`v14.0`) با تمرکز بر چهار محور: **۱) بهینه‌سازی عمیق و پاکسازی فنی**، **۲) ارتقای جلوه‌های HDR لحظهٔ شلیک و گسترش اتمسفر به تمام بایوم‌ها**، **۳) صداگذاری فضایی سه‌بعدی و حس شوتینگ (`Game Feel`)**، و **۴) رویدادهای پویای موج و تنظیمات دقیق کاربر** — با رعایت کامل سقف **`<= 200` خط به ازای هر فایل** و حفظ `Zero-Stutter 60FPS`.
>
> **وضعیت اجرا:** ✅ **تمام فازهای ۰ تا ۵ نسخهٔ `v15.0` تکمیل، تست و ممیزی شدند.**

---

## ۱. ممیزی خط پایهٔ فعلی پس از `v14.0` (`Baseline Audit`)

بررسی مستقیم فایل‌های فعلی `src/components/book/games/fps/`:

| محور / فایل فعلی | وضعیت خط پایه (بررسی‌شده) | شکاف اصلی / فرصت ارتقا |
| :--- | :--- | :--- |
| **`scene/pbr-textures.ts`** (`248` خط) | تنها ماژول گرافیکی قدیمی بالای سقف ۲۰۰ خط | نیاز به تفکیک به ماژول‌های کوچک‌تر (`<= 160` خط) و بازبینی `dispose` بافت‌های کش‌شده |
| **`scene/soft-particles.tsx`** (`158` خط) | شیدر `Soft Depth Fade` آماده، ولی `uHasDepthTex = 0` | نبود `DepthTexture` سبک برای محو سخت‌افزاری واقعی برخورد مه با صخره‌ها |
| **`scene/arena-hdr-lanterns.tsx`** (`91` خط) | همهٔ فانوس‌های یک نقشه از متریال اولین فانوس (`#fbbf24`) استفاده می‌کنند | امکان تفکیک رنگ/شدت فانوس‌های ریل (کهربایی) و پای آبشار (گرم روشن) با یک `InstancedMesh` یا ۲ متریال مشترک |
| **`scene/viewmodel.tsx`** (`177` خط) + **`viewmodel-meshes.tsx`** (`198` خط) + **`world-burst.tsx`** (`86` خط) | شلیک و انفجار فاقد نور پویای لحظه‌ای و HDR بالای آستانهٔ `1.05` | افزودن **Muzzle Flash HDR + `PointLight` کوتاه (`50ms`)**، `BulletTracer` درخشان، تاب‌خوردن نرم اسلحه حین دویدن/اسلاید و `envMapIntensity` هماهنگ با `Sky IBL` |
| **سایر بایوم‌ها (`snow`، `dust`، `cyber`، `nexus`، `orbital`، `arch`)** | آبشار و فانوس‌های اختصاصی فعلاً فقط روی `range` کامل‌اند | نیاز به هویت بصری هم‌سطح `range` (کولاک نرم `snow`، گردوغبار و God Rays گرم `dust`، بخار و نئون HDR `cyber`/`nexus`/`orbital`) |
| **`audio-core.ts`** (`166` خط) + **`audio-combat.ts`** (`139` خط) | افکت‌های صوتی سلاح و مبارزه فعال؛ بدون صدای محیطی فضایی | نبود `PannerNode` / صدای سه‌بعدی محیطی (غرش آبشار و ریتم قطار در `range`، باد کوهستان/بوران در `snow`/`dust`) |
| **`hud-crosshair.tsx`** (`145` خط) + **`setup-panel.tsx`** (`197` خط) | تنظیم کیفیت فقط دو حالته (`High / Low`)؛ نبود نشانگر جهت ضربه | افزودن `Damage Vignette` و نشانگر جهت ضربه، `Hit Marker` متمایز `Headshot` و تنظیمات اختیاری `Auto / Balanced / Ultra` |

---

## ۲. ماتریس ایمنی عملکرد و قوانین معماری (`v15 Guardrails`)

- **سقف حجم فایل:** هیچ فایل جدید یا بازآرایی‌شده‌ای نباید از **۱۵۰ الی ۲۰۰ خط** عبور کند.
- **حفظ دستاوردهای `v13` و `v14`:**
  - `0` ری‌رندر React روی `<Canvas>` حین حرکت و شلیک.
  - حفظ کامل `React.memo` و پراپ‌های پایدار `<Canvas>` (`performance-v13.test.ts`).
  - تبعیت تمام افکت‌های جدید از `Quality`، `detectSoftwareWebGL` و `GpuBudgetTier` (`0..3`).
  - ۱۰۰٪ رویه‌ای (صفر دارایی خارجی مستعد خطای `404`).
- **ممیزی زنده:** ثبت نتیجهٔ تست‌ها، `ESLint`، `tsc --noEmit` و خط‌شمار دقیق زیر هر فاز پس از اتمام آن.

---

## ۳. برنامهٔ اجرایی فازبندی‌شده (`Phases 0–5`)

### فاز ۰ — پاکسازی فنی، تفکیک `pbr-textures.ts` و ابزار پروفایلینگ زنده
- **هدف:** رساندن کل ماژول‌های گرافیکی `fps/scene` به زیر ۲۰۰ خط، بستن نشتی احتمالی حافظهٔ بافت‌های مشترک و فراهم کردن دید زنده برای تنظیم بودجهٔ GPU.
- **تغییرات دقیق:**
  1. تفکیک **`scene/pbr-textures.ts`** (`248` خط) به دو ماژول زیر ۱۵۰ خط:
     - `scene/pbr-ground-textures.ts` (بافت‌های زمین بایوم‌ها)
     - `scene/pbr-props-textures.ts` (بافت‌های دیوار، جعبه و خط‌کشی خطر)
     - نگه‌داشتن `scene/pbr-textures.ts` به‌عنوان Barrel سازگار با تمام ایمپورت‌های قبلی (`<= 40` خط).
  2. افزودن تابع `disposeCachedPbrTextures()` و فراخوانی ایمن آن هنگام تغییر کامل/خروج از صفحه.
  3. ساخت کامپوننت سبک اختیاری **`scene/perf-debug-overlay.tsx`** (فقط با کلید میانبر در محیط توسعه — نمایش زندهٔ `gl.info.render.calls`، `triangles`، `geometries`، `textures`، `FPS` و `perfBudgetTier` بدون تغییر ظاهر پیش‌فرض بازی).
- **فایل‌های جدید/ویرایشی:** `pbr-ground-textures.ts` (جدید)، `pbr-props-textures.ts` (جدید)، `pbr-textures.ts` (ویرایشی)، `perf-debug-overlay.tsx` (جدید)، `fps-viewport-3d.tsx`.
- **معیار پذیرش:** صفر فایل بالای ۲۰۰ خط در ماژول‌های هدف؛ پاس شدن تمام تست‌های قبلی `v13`/`v14` بدون تغییر در رفتار رندر.
- **نتیجهٔ ممیزی و تأیید فاز ۰ (✅ انجام‌شده):**
  - **`scene/pbr-textures.ts`** (`248` خط قبلی) به دو ماژول تمیز **`scene/pbr-ground-textures.ts`** (`126` خط) و **`scene/pbr-props-textures.ts`** (`176` خط) تفکیک شد و خود `pbr-textures.ts` به یک Barrel سازگار **`26` خطی** با تابع متمرکز **`disposeCachedPbrTextures()`** تبدیل شد.
  - **`scene/perf-debug-overlay.tsx`** (`67` خط): پنل پروفایلینگ زندهٔ اختیاری فقط برای محیط غیر-`production` (پیش‌فرض مخفی/`null`، باز/بسته شدن با **`F3`** یا `Alt+P`) که آمار `FPS`، `Tier`، `Calls`، `Tris`، `Geos`/`Tex` و شمارش ری‌رندرهای `Canvas`/`HUD` را هر ۵۰۰ms بدون تأثیر روی `<Canvas>` می‌خواند.
  - **`scene/fps-viewport-3d.tsx`** (`169` خط): اتصال `<PerfDebugOverlay bridge={bridge} />` کنار `<Canvas>` (با حفظ کامل پراپ‌های پایدار `<Canvas>`) و فراخوانی `disposeCachedPbrTextures()` در cleanup خروج از صفحه.
  - **راستی‌آزمایی:** تست‌های واحد (`visual-polish-v15-phase0.test.ts`: **۳/۳ PASS** و مجموعهٔ کامل ۱۲ سوئیت شامل `v9`/`v13`/`v14`/`v15`: **۴۵/۴۵ PASS**)، `eslint` پاک (صفر خطا/هشدار)، `tsc --noEmit` در `games/fps`: **`FPS TS ERRORS: NONE`**، سرور توسعه: **`HTTP 200`**.

---

### فاز ۱ — رنگ مستقل فانوس‌ها، `DepthTexture` واقعی و کالیبراسیون `PCSS`
- **هدف:** بستن آخرین شکاف‌های ظریف `v14.0` برای بیشترین دقت نوری و محو بی‌درز ذرات مه.
- **تغییرات دقیق:**
  1. ارتقای **`scene/arena-hdr-lanterns.tsx`**:
     - گروه‌بندی فانوس‌ها با دو رنگ/شدت HDR واقعی (ریل: `#f59e0b` با `1.75`؛ پای آبشار: `#fde68a` با `1.98`) + بازآرایی با `InstancedMesh` برای حفظ حداقل Draw Call.
  2. ایجاد ماژول **`scene/soft-depth-capture.ts`** برای تامین **`THREE.DepthTexture`** سبک (تک‌بافر غیراز ping-pong بافر `EffectComposer` در `Tier 0` با `0.5×` رزولوشن و بدون هیچ خطای WebGL Feedback) و اتصال آن به پراپ `depthTexture` در `<SoftParticles />` (`waterfall-landmark.tsx`).
     - در `Tier 1+ / low / Software WebGL`: سقوط نرم خودکار به محو ارتفاعی فعلی.
  3. کالیبراسیون پویای `shadow-camera-far` و `SHADOW_FRUSTUM_HALF` در **`scene/shadow-lod-logic.ts`** تا وضوح سایه‌مپ `2048×2048` بیشتر روی محدودهٔ نزدیک و میانه متمرکز شود و در فاصله‌های دور افت جزئی نداشته باشد.
- **فایل‌های جدید/ویرایشی:** `arena-hdr-lanterns.tsx`، `soft-depth-capture.ts` (جدید)، `waterfall-landmark.tsx`، `shadow-lod-logic.ts`.
- **معیار پذیرش:** نبود هشدار WebGL Feedback، نبود برش تیز مه با صخره‌های آبشار و تفکیک بصری گرم‌تر فانوس‌های پای آبشار نسبت به ریل.
- **نتیجهٔ ممیزی و تأیید فاز ۱ (✅ انجام‌شده):**
  - **`scene/arena-hdr-lanterns.tsx`** (`134` خط): بازآرایی کامل با **`InstancedMesh`** (کاهش Draw Call از ~۲۴ به ۴) و تفکیک واقعی دو گروه HDR (`toneMapped: false`): ریل کهربایی (`#f59e0b`, `1.75`) و پای آبشار گرم روشن (`#fde68a`, `1.98`).
  - **`scene/soft-depth-capture.ts`** (`108` خط) و **`scene/waterfall-landmark.tsx`** (`142` خط): بافر عمق نیم‌رزولوشن ایزوله (`0.5×`, `colorWrite: false`, `DepthTexture`) فقط در `Tier 0` با به‌روزرسانی یک فریم در میان و خارج از ping-pong `EffectComposer`؛ ساخته شده درون `useMemo` (پاس دادن `depthTexture` از اولین رندر، صفر ری‌رندر اضافی و پاس کردن قانون `react-hooks/set-state-in-effect`).
  - **`scene/shadow-lod-logic.ts`** (`194` خط) و **`scene/world-env.tsx`** (`185` خط): تابع `resolveShadowCameraTuning` برای تنگ‌کردن `frustumHalf: 13.5` و `cameraFar: 38` در `Tier 0` و تمرکز وضوح `2048×2048` PCSS روی محدودهٔ نزدیک/میانه.
  - **راستی‌آزمایی:** `visual-polish-v15-phase1.test.ts` (**۴/۴ PASS**)، `eslint` پاک، `tsc --noEmit` در `games/fps`: **`FPS TS ERRORS: NONE`**، `HTTP 200`.

---

### فاز ۲ — نور پویای شلیک HDR، بازخورد بصری انفجار و حس وزن سلاح (`Game Feel`)
- **هدف:** رساندن حس شوتینگ (`Gunfeel`) به هم‌سطح نورپردازی سینمایی `v14`.
- **تغییرات دقیق:**
  1. ارتقای **`scene/viewmodel.tsx`** و ساخت **`scene/muzzle-flash-hdr.tsx`**:
     - **Muzzle Flash HDR** (`emissiveIntensity` / رنگ بالای `1.4`, `toneMapped: false`) تا همراه `UnrealBloomPass` هالهٔ تیز و واقعی لحظهٔ شلیک بسازد.
     - یک **`PointLight` کوتاه‌مدت** (`~50ms`، شدت افت‌یابندهٔ نمایی) نزدیک سرلوله برای روشن کردن کوتاه دیوار و اسلحه حین شلیک (در `high && !isSoftwareGl`).
     - تاب‌خوردن نرم و وزن‌دار اسلحه (`Sprint Bob`، `Slide Tilt`، `Landing Dip`) بدون تخصیص حافظه در `useFrame`.
     - تقویت ظریف `envMapIntensity` روی قطعات فلزی سلاح برای انعکاس زندهٔ آسمان `Sky IBL`.
  2. ارتقای **`BulletTracer`** و **`scene/world-burst.tsx`**: عبور هوشمند هستهٔ گلوله و جرقه‌های انفجار از آستانهٔ `1.05` Bloom بدون سفیدشدن کل صفحه.
  3. افزودن **رد برخورد گلوله (`Impact Decal` سبک + پف دود کوتاه)** در ماژول مستقل **`scene/impact-decals.tsx`** با استخر چرخشی ثابت (`Ring Buffer` ۲۰ تایی روی `InstancedMesh` — `1` Draw Call، صفر Garbage Collection).
- **فایل‌های جدید/ویرایشی:** `muzzle-flash-hdr.tsx` (جدید)، `impact-decals.tsx` (جدید)، `viewmodel.tsx`، `viewmodel-meshes.tsx` (در صورت نیاز تفکیک)، `world-burst.tsx`.
- **معیار پذیرش:** صفر تخصیص حافظه در حلقهٔ شلیک، درخشش انتخابی و کنترل‌شدهٔ سرلوله و گلوله‌ها، و عملکرد روان روی ۶۰ فریم.
- **نتیجهٔ ممیزی و تأیید فاز ۲ (✅ انجام‌شده):**
  - **`scene/muzzle-flash-hdr.tsx`** (`78` خط) و **`scene/viewmodel.tsx`** (`184` خط): رنگ/شدت HDR بالای آستانهٔ Bloom (`MUZZLE_HDR_BOOST: 1.65`, `TRACER_HDR_BOOST: 1.38`, `toneMapped: false`)، افت نمایی **`PointLight`** سرلوله (`MUZZLE_LIGHT_PEAK: 3.2`)، حرکت وزن‌دار سلاح (**`Sprint Bob`**, **`Slide Tilt`**, **`Landing Dip`** متصل به `b.slideTimer > 0`) و تقویت `envMapIntensity` فلزات (`1.4–1.55`) هماهنگ با `Sky IBL`. فایل `viewmodel-meshes.tsx` (`199` خط) بدون افزایش حجم دست‌نخورده باقی ماند.
  - **`scene/world-burst.tsx`** (`87` خط): جرقه‌های گرم HDR (`#ffd28a`, `emissiveIntensity: 1.18`, `toneMapped: false`) برای عبور کنترل‌شده از آستانهٔ `1.05` بدون سفیدشدن صفحه.
  - **`scene/impact-decals.tsx`** (`145` خط) و **`scene/input.tsx`** (`175` خط): استخر چرخشی ثابت ۲۰تایی رد برخورد گلوله (**`Ring Buffer`** در `1 Draw Call InstancedMesh`، بافت دودهٔ رویه‌ای `SRGBColorSpace`، صفر GC) که مستقیم به تغییر `bridge.current.tracer` واکنش نشان می‌دهد.
  - **راستی‌آزمایی:** `visual-polish-v15-phase2.test.ts` (**۴/۴ PASS**) و مجموعهٔ کامل ۸ سوئیت (**۳۴/۳۴ PASS** شامل `v9`/`v13`/`v14`/`v15`)، `eslint` پاک (صفر خطا/هشدار روی هر ۱۲ فایل)، `tsc --noEmit` در `games/fps`: **`FPS TS ERRORS: NONE`**، سرور توسعه: **`HTTP 200`**.

---

### فاز ۳ — گسترش اتمسفر و جزئیات زنده به سایر بایوم‌ها
- **هدف:** رساندن تمام نقشه‌های بازی (`snow`، `dust`، `cyber`، `nexus`، `orbital`، `arch`) به غنای بصری نقشهٔ `range`.
- **تغییرات دقیق:**
  1. ماژول **`scene/biome-atmosphere-fx.tsx`** با استفاده مجدد از `SoftParticles` و شیدرهای `v14`:
     - **`snow`:** لایه‌های مه یخ‌زدهٔ نزدیک زمین و کولاک ملایم ارتفاع پایین.
     - **`dust`:** جریان گردوغبار گرم بیابانی و هماهنگی با پرتوهای گرم `VolumetricGodRays`.
     - **`cyber` / `nexus` / `orbital`:** جرقه‌ها/بخارهای خروجی از دریچه‌های کف + نوارهای نئون HDR هدفمند (`toneMapped: false`) روی قاب‌های اصلی.
  2. ماژول **`scene/ambient-wildlife.tsx`** (`1` Draw Call `InstancedMesh`):
     - گلهٔ کوچک پرندگان دوردست در آسمان `range` و `arch` با بال‌زدن سبک در Vertex Shader (بدون سایه و بدون هزینهٔ CPU).
     - برگ‌های پراکندهٔ در حال سقوط آرام زیر درختان `PINE_SPOTS`/`BROADLEAF_SPOTS`.
  3. در `low`، `Software WebGL` و `Tier 3`: کاهش تراکم یا غیرفعال‌سازی تمیز ذرات محیطی.
- **فایل‌های جدید/ویرایشی:** `biome-atmosphere-fx.tsx` (جدید)، `ambient-wildlife.tsx` (جدید)، `input.tsx`.
- **معیار پذیرش:** هر ۶+ بایوم امضای جوی اختصاصی و متمایز داشته باشند و بودجهٔ کل Draw Callها حداکثر `≤ +3` افزایش یابد.
- **نتیجهٔ ممیزی و تأیید فاز ۳ (✅ انجام‌شده):**
  - **`scene/biome-atmosphere-fx.tsx`** (`196` خط): پروفایل اتمسفری اختصاصی برای تمام بایوم‌های غیر از `range` (`snow` مه/کولاک یخ‌زده، `dust` گردوغبار گرم هماهنگ با `VolumetricGodRays`، `cyber`/`nexus`/`orbital` بخار دریچه کف + نوارهای نئون HDR با `toneMapped: false` و `emissiveIntensity: 1.58–1.85`، `arch`/`citadel` غبار گرم حیاط) با استفاده مجدد از `<SoftParticles />` و کاهش تراکم خودکار در `Tier 1–2` و غیرفعال‌سازی کامل در `low` / `Software WebGL` / `Tier 3`.
  - **`scene/ambient-wildlife.tsx`** (`181` خط) و **`scene/input.tsx`** (`179` خط): گلهٔ پرندگان دوردست در `range` و `arch` (`1` Draw Call `InstancedMesh` با بال‌زدن در Vertex Shader، صفر سایه و صفر هزینهٔ CPU) و برگ‌های آرام در حال سقوط زیر `PINE_SPOTS`/`BROADLEAF_SPOTS` در `range` (`1` Draw Call). حداکثر رشد Draw Call در هر نقشه `<= +2` (`<= +3`).
  - **راستی‌آزمایی:** `visual-polish-v15-phase3.test.ts` (**۴/۴ PASS**)، مجموعهٔ کامل `v15` فازهای ۰–۴ (**۱۹/۱۹ PASS**)، `eslint` پاک، `tsc --noEmit` در `games/fps`: **`FPS TS ERRORS: NONE`**، `HTTP 200`.

---

### فاز ۴ — صداگذاری فضایی سه‌بعدی (`Web Audio PannerNode`) و بازخورد HUD
- **هدف:** افزایش چشمگیر غوطه‌وری شنیداری و وضوح بازخورد مبارزه بدون شلوغ کردن رابط کاربری.
- **تغییرات دقیق:**
  1. ماژول **`audio-ambient-spatial.ts`** (اتصال به `audio-core.ts` موجود):
     - صدای رویه‌ای **غرش نرم آبشار** (نویز سفید/صورتی فیلترشده با `BiquadFilterNode` و موقعیت سه‌بعدی `[36, 4, -66]` با `PannerNode` / افت فاصلهٔ معکوس) در نقشهٔ `range`.
     - صدای ریتمیک بسیار لطیف **حرکت قطار روی ریل** در `range` و وزش **باد کوهستان/بوران** در `snow` و `dust`.
     - احترام کامل به کلید Mute، قفل اولیهٔ `AudioContext` و توقف خودکار هنگام Pause/خروج.
  2. ارتقای **`hud-crosshair.tsx`** و **`hud/damage-vignette.tsx`** (جدید):
     - **Damage Vignette** ظریف و جهت‌دار هنگام آسیب یا کم‌شدن جان (`HP < 30%`) با `opacity`/`transform` سبک و صفر `backdrop-filter` سنگین روی WebGL.
     - **Hit Marker** متمایز برای ضربهٔ عادی در برابر `Headshot` (تکمیل‌کنندهٔ بازخورد صوتی `audio-combat.ts`).
- **فایل‌های جدید/ویرایشی:** `audio-ambient-spatial.ts` (جدید)، `audio-core.ts`، `hud/damage-vignette.tsx` (جدید)، `hud-crosshair.tsx`.
- **معیار پذیرش:** تغییر محسوس حجم صدای آبشار با نزدیک/دور شدن بازیکن، توقف بی‌صدای لایه‌ها در Pause، و نبود لگ هنگام آسیب‌های پیاپی.
- **نتیجهٔ ممیزی و تأیید فاز ۴ (✅ انجام‌شده):**
  - تفکیک تمیز صداگذاری فضایی سه‌بعدی در سه ماژول: **`audio-ambient-profiles.ts`** (`48` خط — ریاضیات خالص افت فاصلهٔ معکوس و پروفایل نقشه‌ها)، **`audio-ambient-nodes.ts`** (`101` خط — سازندهٔ گراف Web Audio آبشار با `PannerNode` در `[36, 4, -66]`، ریتم قطار روی ریل در `range` و باد فیلترشدهٔ `snow`/`dust`) و **`audio-ambient-spatial.ts`** (`129` خط — کنترلر چرخهٔ حیات، Mute، Pause و همگام‌سازی موقعیت شنونده).
  - **`audio-core.ts`** (`174` خط)، **`hooks/use-fps-audio-tts.ts`** (`102` خط) و **`index.tsx`** (`195` خط): ثبت قلاب پاکسازی بدون Circular Import (`registerAudioDisposeHook`) و به‌روزرسانی موقعیت شنونده هر ۱۵۰ms بدون هیچ ری‌رندر React.
  - **`hud/damage-vignette.tsx`** (`69` خط)، **`hud-crosshair.tsx`** (`159` خط) و **`hud/fps-dynamic-hud-layer.tsx`** (`159` خط): هالهٔ سبک آسیب و جان کم (`HP <= 34%`) فقط با `radial-gradient` + `opacity`/`transform` (صفر فیلتر تارکنندهٔ پس‌زمینه) و تفکیک شفاف **`Headshot` (`CRIT` + قاب لوزی طلایی دوتایی)** در برابر ضربهٔ عادی سبز و خطای قرمز.
  - **راستی‌آزمایی:** `visual-polish-v15-phase4.test.ts` (**۴/۴ PASS**)، مجموعهٔ کامل `v15` فازهای ۰–۴ (**۱۹/۱۹ PASS**)، `eslint` پاک، `tsc --noEmit` در `games/fps`: **`FPS TS ERRORS: NONE`**، `HTTP 200`.

---

### فاز ۵ — رویدادهای پویای موج (`Dynamic Wave Atmosphere`) و تنظیمات گرافیکی کاربر
- **هدف:** پیوند عمیق ریتم مبارزه با اتمسفر صحنه و دادن کنترل ساده و شفاف به بازیکن.
- **تغییرات دقیق:**
  1. ماژول **`scene/wave-atmosphere-sync.ts`**:
     - هماهنگ‌سازی **مه ارتفاعی (`uHeightFogDensity`)، شدت `God Rays`، رنگ/درخشش فانوس‌ها و دمای رنگ خورشید** با موج فعلی:
       - موج ۱–۳ (روز شفاف آلپ)
       - موج ۴–۶ (غروب طلایی، مه کمی غلیظ‌تر، فانوس‌ها روشن‌تر)
       - موج ۷+ (شفق/شب سرد آبی، فانوس‌های گرم برجسته‌تر با `Selective Bloom`)
  2. ارتقای **`prefs.ts` / `setup-panel.tsx`** (با حفظ سازگاری کامل با کلید ذخیره‌سازی قدیمی `QUALITY_KEY` و تفکیک به ماژول کمکی زیر ۱۶۰ خط):
     - افزودن انتخاب سادهٔ پروفایل گرافیکی **`Auto / Balanced / Ultra`** در کنار دو تاگل مستقل اختیاری **`Bloom`** و **`God Rays`** تا کاربر روی سیستم‌های ضعیف یا قوی دقیقاً انتخاب دلخواهش را داشته باشد.
- **فایل‌های جدید/ویرایشی:** `wave-atmosphere-sync.ts` (جدید)، `prefs.ts`، `setup-panel.tsx`، `setup-graphics-options.tsx` (جدید)، `world-env.tsx`.
- **معیار پذیرش:** گذار نرم بین فازهای نوری بدون مکث یا ری‌کامپایل شیدر، و ذخیره/بازیابی بی‌نقص ترجیحات گرافیکی کاربر.
- **نتیجهٔ ممیزی و تأیید فاز ۵ (✅ انجام‌شده):**
  - **`scene/wave-atmosphere-sync.ts`** (`137` خط) و **`scene/world-env.tsx`** (`183` خط): گذار نمایی نرم (Exponential Lerp، صفر تخصیص حافظه) بین سه فاز نوری **روز شفاف (`1–3`)، غروب طلایی (`4–6`) و شب/شفق آبی (`7+`)** با همگام‌سازی زندهٔ رنگ/شدت خورشید، نور محیط/نیمکره، **`uHeightFogDensity`** (`height-fog-shader.ts`، `141` خط)، **`VolumetricGodRays`** (`103` خط) و درخشش فانوس‌های HDR (**`arena-hdr-lanterns.tsx`**، `152` خط) بدون هیچ ری‌کامپایل شیدر.
  - **`prefs-storage.ts`** (`160` خط)، **`prefs.ts`** (`146` خط)، **`use-fps-prefs.ts`** (`183` خط) و **`types-bridge.ts`** (`153` خط): حفظ سازگاری کامل با کلید قدیمی `QUALITY_KEY` و ذخیره/بازیابی پروفایل **`Auto / Balanced / Ultra`** همراه با دو تاگل مستقل **`Bloom`** و **`God Rays`** که از طریق **`hooks/use-fps-hud-sync.ts`** (`132` خط) بدون ری‌رندر React به **`post-fx-pipeline.tsx`** (`82` خط) و **`volumetric-god-rays.tsx`** متصل می‌شوند.
  - **`setup-graphics-options.tsx`** (`124` خط)، **`setup-controls-footer.tsx`** (`188` خط)، **`setup-panel.tsx`** (`187` خط) و **`index.tsx`** (`196` خط): تفکیک کامل کنترل‌های گرافیکی در کامپوننت مستقل زیر ۱۵۰ خط.
  - **راستی‌آزمایی:** `visual-polish-v15-phase5.test.ts` (**۴/۴ PASS**) و مجموعهٔ کامل `v13` + `v14 Phase 5` + `v15 Phases 0–5` (**۳۱/۳۱ PASS**)، `eslint` پاک (صفر خطا/هشدار)، `tsc --noEmit` در `games/fps`: **`FPS TS ERRORS: NONE`**، سرور توسعه: **`HTTP 200`**.

---

## ۴. چک‌لیست تست و پذیرش کیفی (`v15 Gates`)

1. **تست‌های واحد جدید:** `visual-polish-v15-phase*.test.ts` (راستی‌آزمایی `pbr-textures` Barrel، ایمنی `DepthTexture`، استخر چرخشی `ImpactDecals`، محدودهٔ HDR سرلوله، `audio-ambient-spatial`، گذار موج‌ها و سقف `<= 200` خط روی تمام فایل‌های فازها).
2. **صحت کامل پروژه:** `npx eslint` روی فایل‌های ویرایشی، `npx tsx --test src/components/book/games/fps/*.test.ts` و `npx tsc --noEmit` بدون خطای جدید در `games/fps`.
3. **بازبینی عملکرد:** حفظ نرخ ۶۰ فریم، `0` ری‌رندر React روی `<Canvas>`، `0` خطای کنسول یا WebGL Feedback و `HTTP 200` روی سرور توسعه.

---

## ۵. ترتیب پیشنهادی اجرا

1. **فاز ۰** (تفکیک `pbr-textures.ts` + ابزار پروفایلینگ زنده) ← ایجاد پایهٔ تمیز و قابل اندازه‌گیری.
2. **فاز ۱** (رنگ مستقل فانوس‌ها + `DepthTexture` واقعی مه + کالیبراسیون `PCSS`) ← تکمیل بی‌نقص `v14`.
3. **فاز ۲** (نور پویای شلیک HDR + `Impact Decals` + حس وزن اسلحه) ← بیشترین ارتقای لذت بازی.
4. **فاز ۳** (اتمسفر بایوم‌های دیگر + پرندگان و برگ‌های زنده) ← یکدست‌سازی کیفیت همهٔ نقشه‌ها.
5. **فاز ۴** (صدای فضایی آبشار/قطار/باد + `Damage Vignette` و `Hit Marker`) ← عمق شنیداری و وضوح مبارزه.
6. **فاز ۵** (چرخهٔ پویای روز/غروب/شب با موج‌ها + تنظیمات `Auto / Balanced / Ultra`) ← تکمیل نسخهٔ `v15.0`.
