# نقشه راه ارتقای کیفی و گرافیکی سینمایی شوتر FPS — نسل ۱۴ (`v14.0 Cinematic PBR, Atmosphere & Post-FX`)

> **دامنه و هدف:** ارتقای جهشی کیفیت بصری و نورپردازی بازی شوتر سه‌بعدی بر مبنای **چک‌لیست ۱۰گانهٔ رندرینگ مدرن** بدون شکستن معماری `Zero-Stutter 60FPS` نسل ۱۳ (`v13`)، بدون افزودن دارایی خارجیِ مستعد خطای `404` (۱۰۰٪ رویه‌ای)، و با پایش خودکار بودجهٔ GPU و رندرر نرم‌افزاری (`detectSoftwareWebGL`).
>
> **وضعیت اجرا:** ✅ **تمام فازها (فاز ۰ تا فاز ۵) با موفقیت تکمیل و ممیزی شدند** — کل چک‌لیست ۱۰گانهٔ گرافیکی و سینمایی `v14.0` پیاده‌سازی و راستی‌آزمایی شد.

---

## ۱. بررسی استفاده از گیتهاب `three.js` (`mrdoob/three.js`) و راهبرد افزونه‌های رسمی

### آیا در حال حاضر از گیتهاب `three.js` استفاده می‌کنیم؟
- **پاسخ دقیق:** بله، پروژه **همین حالا از نسخهٔ رسمی منتشرشدهٔ مخزن `mrdoob/three.js` از طریق npm** استفاده می‌کند:
  - `three`: `"^0.186.1"` (نسخهٔ نصب‌شدهٔ فعلی در `node_modules`: **`0.186.1`**)
  - `@types/three`: `"^0.186.0"`
  - `@react-three/fiber`: `"^9.8.1"`
- در فایل `src/components/book/games/fps/scene/world-env.tsx` (خط ۱۱)، افزونهٔ رسمی **`RoomEnvironment`** هم‌اکنون از مسیر `three/examples/jsm/environments/RoomEnvironment.js` ایمپورت می‌شود.
- **چرا نباید وابستگی را مستقیماً به آدرس `github:mrdoob/three.js` تغییر داد؟**
  1. شاخهٔ `dev` مخزن `mrdoob/three.js` ممکن است شامل تغییرهای شکسته‌ساز، نبود بیلد آماده در `build/` و ناهماهنگی با `@types/three` باشد.
  2. نصب مستقیم از گیتهاب، زمان `npm install` و اندازهٔ دانلود را به شدت بالا می‌برد و سازگاری با `@react-three/fiber` را به خطر می‌اندازد.
- **روش استاندارد و رسمی پیشنهادی برای استفادهٔ کامل از اکوسیستم گیتهاب `mrdoob/three.js` در این پروژه:**
  - حفظ نسخهٔ پین‌شدهٔ npm (`three@0.186.1`) که **دقیقاً همان کد و افزونه‌های رسمی `mrdoob/three.js`** را در خود دارد.
  - مهاجرت تدریجی ایمپورت‌ها از مسیر قدیمی `three/examples/jsm/*` به مسیر رسمی مدرن **`three/addons/*`** (بررسی‌شده در `node_modules/three/package.json`: نگاشت `exports["./addons/*"] → "./examples/jsm/*"` کاملاً فعال است).
  - بهره‌گیری مستقیم از افزونه‌ها و الگوهای مرجع رسمیِ **همین اکنون موجود در `three@0.186.1`** (بدون نیاز به نصب حتی یک پکیج اضافه برای Post-FX یا آسمان!):

| قابلیت در نقشه راه v14 | افزونه / الگوی رسمی `mrdoob/three.js` (تأییدشده در `0.186.1`) | وضعیت نصب |
| :--- | :--- | :--- |
| **IBL آسمان واقعی (آیتم ۳)** | `three/addons/objects/Sky.js` + `THREE.PMREMGenerator` (جایگزین `RoomEnvironment` داخلی) | ✅ موجود |
| **درختان شاخه‌دار Instanced (آیتم ۲)** | `three/addons/utils/BufferGeometryUtils.js` (`mergeGeometries`) | ✅ موجود |
| **سایهٔ نرم PCSS (آیتم ۴)** | الگوی رسمی مثال `webgl_shadowmap_pcss` از گیتهاب `mrdoob/three.js` روی `THREE.ShaderChunk.shadowmap_pars_fragment` | نیاز به ماژول شیدر بومی (`<= 140` خط) |
| **Ambient Occlusion (آیتم ۵)** | `three/addons/postprocessing/GTAOPass.js` / `SAOPass.js` + `three/addons/shaders/GTAOShader.js` (روی دسکتاپ High) | ✅ موجود |
| **جریان آب / آبشار (آیتم ۶)** | الگوی Flow Map دومرحله‌ای روی `ShaderMaterial` + الهام از `three/addons/objects/Water.js` / `Water2.js` | ✅ موجود (مرجع) |
| **Bloom و Output Tone Mapping (آیتم ۳ و ۱۰)** | `three/addons/postprocessing/EffectComposer.js`، `RenderPass.js`، `UnrealBloomPass.js`، `OutputPass.js` | ✅ موجود |
| **Tone Mapping سینمایی (آیتم ۳)** | `THREE.ACESFilmicToneMapping` + مرجع `three/addons/shaders/ACESFilmicToneMappingShader.js` | ✅ موجود |

---

## ۲. ممیزی خط پایهٔ فعلی موتور شوتر (`Baseline Audit`)

بر اساس بررسی مستقیم فایل‌های `src/components/book/games/fps/`:

| آیتم درخواستی | وضعیت فعلی در کدبیس | فایل‌های مرتبط فعلی | شکاف اصلی |
| :--- | :--- | :--- | :--- |
| **۱. Displacement + Triplanar** | فقط `map` و `bumpMap` روی زمین و دیوار؛ مش کوهستان (`mountainGeo`) و تخته‌سنگ‌ها (`boulderGeo`) بدون Triplanar/Displacement | `world-env.tsx`, `world-horizon.tsx`, `pbr-textures.ts` | کشیدگی UV روی دامنه‌ها و دیواره‌های عمودی + نبود برجستگی هندسی واقعی روی صخره‌ها |
| **۲. Instanced Foliage با باد** | `InstancedMesh` ساده (تنه + ۲ مخروط کاج، تنه + ۱ کرهٔ پهن‌برگ، گل) بدون انشعاب شاخه و بدون باد | `train-foliage-instancing.ts`, `train-arena-decor.tsx` | ظاهر سادهٔ مخروطی/کروی، نبود چمنزار Instanced و نبود نوسان باد در Vertex Shader |
| **۳. IBL آسمان + Tone Mapping** | `StudioEnvironment` از **`RoomEnvironment`** (اتاقک سرپوشیده!) استفاده می‌کند؛ `fps-viewport-3d.tsx` فقط `toneMappingExposure: 1.08` دارد و `ACESFilmicToneMapping` / `SRGBColorSpace` را صریح تنظیم نکرده | `world-env.tsx`, `fps-viewport-3d.tsx` | نور بازتابی روی فلز/سلاح/واگن با رنگ واقعی آسمان و بایوم همخوان نیست |
| **۴. Soft Shadows (PCSS)** | `shadows={quality === "high" ? "percentage" : false}` (معادل `PCFShadowMap`) با سایه‌مپ `1024×1024` و `SHADOW_FRUSTUM_HALF = 16` | `fps-viewport-3d.tsx`, `world-env.tsx`, `shadow-lod-logic.ts` | لبهٔ سایهٔ سخت/یکنواخت در تمام فواصل؛ نبود پنومبرای متغیر با فاصله از مانع (PCSS) |
| **۵. Ambient Occlusion** | هیچ AO سرتاسری یا Vertex AO وجود ندارد (فقط سایهٔ تماسی زیر اجسام در `shadow-lod-logic.ts`) | `world-horizon.tsx`, `world-env.tsx`, `shadow-lod-logic.ts` | گوشه‌ها، پای صخره‌ها و اتصالات معماری تخت دیده می‌شوند |
| **۶. Flow Map آبشار** | هیچ آبشار یا آب روان در صحنه‌ها وجود ندارد | `train-arena-decor.tsx`, `world-horizon.tsx` | کمبود عنصر دینامیک طبیعیِ چشمگیر (به‌ویژه در دامنهٔ کوهستان نقشهٔ `range`) |
| **۷. Soft Particles مه و اسپری** | ذرات انفجار/برف بدون محوشدگی عمقی (`depth-fade`) و لبه‌نرم هستند | `world-burst.tsx`, `world-env.tsx` | برخورد تیز و هندسی ذرات با زمین و صخره‌ها هنگام مه‌آلود کردن پای آبشار |
| **۸. Height Fog ارتفاعی** | فقط مه یکنواخت/خطی (چگالی ثابت در دره و قله) | `world.tsx`, `world-env.tsx` | نبود لایهٔ مه غلیظ در ارتفاع پایین (دره، پای آبشار و کف میدان) |
| **۹. Volumetric Light (God Rays)** | هیچ پرتو نور حجمی از میان درختان/درز صخره‌ها وجود ندارد | `world-env.tsx`, `train-arena-decor.tsx` | نبود عمق اتمسفریک و کنتراست سینمایی خورشید پشت شاخ‌وبرگ |
| **۱۰. Bloom فانوس‌ها** | هیچ `EffectComposer` وجود ندارد؛ `emissive`ها فقط رنگ تخت روشن دارند و هالهٔ نور پخش نمی‌کنند | `fps-viewport-3d.tsx`, `world-horizon.tsx`, `sector-guiding-beacons.tsx` | فانوس‌ها، بیکن‌ها، چراغ‌های ریل و عناصر نئونی بدون درخشش واقعی هستند |

---

## ۳. ماتریس کیفیت و ایمنی عملکرد (ادغام مستقیم با `gpu-budget-governor.ts` و `detectSoftwareWebGL`)

در کدبیس فعلی، `Quality` برابر `"high" | "low"` است (`constants.ts` خط ۸۹) و فرماندار `gpu-budget-governor.ts` چهار پلهٔ `GpuBudgetTier` (`0 | 1 | 2 | 3`) دارد که زیر `50 FPS` به‌صورت مرحله‌ای بار GPU را کاهش و بالای `57 FPS` بازیابی می‌کند. **تمام قابلیت‌های v14 دقیقاً به این سیستم قفل می‌شوند** (بدون شکستن `QUALITY_KEY` و بدون هیچ ری‌رندر روی `<Canvas>`):

| قابلیت بصری v14 | `high` · `Tier 0` (دسکتاپ GPU قوی) | `high` · `Tier 1` (فشار جزئی) | `high` · `Tier 2+` (فشار سنگین) | `low` یا `Software WebGL` |
| :--- | :---: | :---: | :---: | :---: |
| **۱. Triplanar + Displacement** | ✅ کامل (رویه‌ای + vertex) | ✅ کامل | 🟡 فقط Triplanar (بدون tessellation اضافه) | 🟡 بافت پایه + Triplanar سبک |
| **۲. Instanced درخت شاخه‌دار + چمن + باد** | ✅ ۱۰۰٪ تراکم + باد | ✅ ۱۰۰٪ تراکم + باد | 🟡 ۵۰٪ تراکم (`decorDensity = 0.5`) | 🟡 تراکم پایه بدون چمن اضافی |
| **۳. Sky IBL (`PMREM`) + ACES Filmic** | ✅ کامل (یک‌بار هنگام تغییر نقشه) | ✅ کامل | ✅ کامل (هزینهٔ هر فریم: **۰**) | ✅ کامل (هزینهٔ هر فریم: **۰**) |
| **۴. PCSS Soft Shadows** | ✅ `2048×2048` + PCSS | ✅ `1024×1024` + PCSS | ❌ سایه خاموش (`shadowsEnabled=false`) | ❌ غیرفعال |
| **۵. Ambient Occlusion** | ✅ Vertex AO + `GTAOPass` (نیم‌رزولوشن) | 🟡 فقط Vertex AO + `aoMap` | 🟡 فقط Vertex AO | 🟡 فقط Vertex AO |
| **۶. Flow Map آبشار** | ✅ Dual-Phase GLSL + کف (Foam) | ✅ Dual-Phase GLSL | ✅ تک‌لایهٔ سبک | 🟡 UV Scroll ساده |
| **۷. Soft Particles مه و اسپری** | ✅ Depth-Faded Billboards | ✅ Depth-Faded Billboards | 🟡 Alpha-Faded بدون خواندن Depth | 🟡 غیرفعال / حداقل تعداد |
| **۸. Height Fog ارتفاعی** | ✅ `onBeforeCompile` نمایی | ✅ `onBeforeCompile` نمایی | ✅ `onBeforeCompile` نمایی | 🟡 مه خطی/نمایی سبک |
| **۹. Volumetric Light (God Rays)** | ✅ مخروط/کارت‌های افزودنی عمق‌نرم | 🟡 تعداد کارت کمتر | ❌ خاموش | ❌ خاموش |
| **۱۰. Selective Bloom (`UnrealBloomPass`)** | ✅ نیم‌رزولوشن (`threshold ≥ 1.0`) | ✅ نیم‌رزولوشن | ❌ بای‌پس (رندر مستقیم) | ❌ بای‌پس (رندر مستقیم) |

**قوانین سختگیرانهٔ عملکرد (حفاظت از دستاوردهای v13):**
- **۰ ری‌رندر React** روی `<Canvas>` حین حرکت بازیکن.
- **حداکثر Draw Call اضافه در کل فازها:** `≤ +14` (به‌لطف `InstancedMesh` و ادغام هندسه با `mergeGeometries`).
- **بدون هیچ فایل خارجی:** همهٔ بافت‌های ارتفاع، نرمال، Flow Map، فوم، برگ درخت و پف مه به‌صورت رویه‌ای با `CanvasTexture` / `DataTexture` ساخته می‌شوند (`SRGBColorSpace` فقط برای رنگ، `NoColorSpace` برای نقشه‌های داده).
- **محدودیت ماژولار:** تمام فایل‌های جدید حداکثر `~200` خط و با تست واحد اختصاصی مشابه `visual-realism-v9.test.ts` و `procedural-env-v13-phase5.test.ts`.
- **بدون `backdrop-filter`** روی لایهٔ WebGL.

---

## ۴. برنامهٔ اجرایی فازبندی‌شده (Phases 0–5)

### فاز ۰ — زیرساخت گرافیکی، مهاجرت `three/addons/*` و Color Pipeline (آیتم ۳ پایه)
- **هدف:** آماده‌سازی پایهٔ استاندارد رندرینگ سینمایی و ادغام با فرماندار بودجهٔ GPU قبل از افزودن هر افکت سنگین.
- **تغییرات دقیق:**
  1. تنظیم صریح `toneMapping: THREE.ACESFilmicToneMapping` و `outputColorSpace: THREE.SRGBColorSpace` در `GL_HIGH` و `GL_LOW` (`fps-viewport-3d.tsx`) + تنظیم exposure مخصوص هر بایوم.
  2. تغییر ایمپورت `RoomEnvironment` به مسیر مدرن `three/addons/environments/RoomEnvironment.js` و ایجاد ماژول **`scene/sky-ibl-environment.tsx`**:
     - برای نقشه‌های روباز (`range`, `arch`, `dust`, `snow`): تولید آسمان واقعی با **`three/addons/objects/Sky.js`** (خورشید و رنگ‌بندی هماهنگ با `spec.sunColor` / `spec.skyTop` / `spec.skyBot`) و پخت یک‌باره با **`THREE.PMREMGenerator.fromScene(...)`** در زمان تغییر نقشه.
     - برای نقشه‌های داخلی/سایبر (`cyber`, `nexus`): حفظ `PMREMGenerator` از صحنهٔ نورپردازی رنگی اختصاصی بایوم (`ColorEnvironment` یا صحنهٔ سبک استودیویی).
  3. گسترش `GpuBudgetOutput` در `gpu-budget-governor.ts` با دو فلگ جدید: `postFxEnabled` و `aoEnabled` (همگام با `Tier 0..3` و `isSoftwareGl`).
- **فایل‌های جدید/ویرایشی:** `fps-viewport-3d.tsx`, `world-env.tsx`, `gpu-budget-governor.ts`, `sky-ibl-environment.tsx` (جدید).
- **هزینهٔ GPU فریم‌به‌فریم:** نزدیک به **۰** (IBL فقط یک‌بار موقع لود نقشه پخته می‌شود).

---

### فاز ۱ — Triplanar + Displacement صخره‌ها و مه ارتفاعی (آیتم ۱ و ۸)
- **هدف:** حذف کامل کشیدگی UV روی کوهستان‌ها و صخره‌ها، افزودن برجستگی هندسی و لایه‌بندی اتمسفریک در دره‌ها.
- **تغییرات دقیق:**
  1. ماژول **`scene/triplanar-rock-shader.ts`**:
     - تزریق شیدر از طریق `material.onBeforeCompile` روی `MeshStandardMaterial` با مختصات جهانی (`worldPos` و `worldNormal`).
     - وزن‌دهی نرم سه محور (`pow(abs(vWorldNormal), vec3(4.0))`) تا روی دیواره‌های عمودی هیچ کشیدگی بافت رخ ندهد.
     - تولید رویه‌ای بافت `height/displacement` و `normalMap` بدون تکرار مصنوعی (میکس دو اسکیل) با `NoColorSpace`.
     - اعمال **Displacement واقعی رئوس** در `#include <begin_vertex>` روی `mountainGeo` و `boulderGeo` (`world-horizon.tsx`) و صخره‌های حاشیهٔ آبشار، همراه با بازمحاسبهٔ نرمال‌ها برای واکنش دقیق به نور خورشید.
  2. ماژول **`scene/height-fog-shader.ts`**:
     - تزریق **مه نمایی وابسته به ارتفاع** در `#include <fog_fragment>`:
       `fogAmt = 1.0 - exp(-baseDensity * exp(-heightFalloff * max(0.0, vWorldPos.y - fogBaseY)) * viewDist)`
     - اتصال به رنگ افق هر بایوم (`spec.fogColor`) تا دره‌ها، پای آبشار و کف دره غلیظ‌تر و قله‌های بالای کوه واضح و تمیز باشند.
- **فایل‌های جدید/ویرایشی:** `triplanar-rock-shader.ts`، `height-fog-shader.ts`، `world-horizon.tsx`، `pbr-textures.ts`.
- **معیار پذیرش:** عدم کشیدگی بافت در زوایای ۹۰ درجهٔ صخره‌ها؛ تفاوت محسوس وضوح قله‌ها در برابر مه دره؛ بدون افت FPS در `low` (مبتنی بر shader سبک بدون پاس اضافه).
- **نتیجهٔ ممیزی و تأیید فاز ۱ (✅ انجام‌شده):**
  - به دلیل عبور قبلی `pbr-textures.ts` از سقف ۲۰۰ خط (`249` خط)، بافت‌های رویه‌ای بی‌درز صخره در ماژول مستقل **`scene/rock-pbr-maps.ts`** (`118` خط) پیاده‌سازی شد (`heightMap` و `normalMap` با `NoColorSpace`، `detailAlbedoMap` با `SRGBColorSpace` و نویز متناوب بی‌درز روی مرز `u/v = 0..1`).
  - برای رعایت دقیق سقف حجم فایل، رشته‌های GLSL از `triplanar-rock-shader.ts` (`121` خط) به **`scene/triplanar-rock-glsl.ts`** (`92` خط) تفکیک شدند؛ نرمال‌مپ سه‌محوره روی بردارهای مماسی واقعی هر سه صفحه (`yz`، `xz`، `xy`) پرتورب می‌شود تا دیواره‌های عمودی `X` و `Z` و سطوح افقی `Y` واکنش دقیق به نور خورشید داشته باشند.
  - **`scene/height-fog-shader.ts`** (`122` خط) در یک قلاب واحد با Triplanar ترکیب شد (`customProgramCacheKey` یکتا، پشتیبانی کامل از `USE_INSTANCING` و `USE_FOG`) و روی `Ground` (`world-env.tsx`, `171` خط) و `HorizonScenery` (`world-horizon.tsx`, `184` خط) متصل شد.
  - **راستی‌آزمایی:** ۲۴/۲۴ تست واحد (`visual-cinematic-v14-phase1.test.ts`، `visual-cinematic-v14.test.ts`، `performance-v13-phase2.test.ts`، `performance-v13.test.ts`، `visual-realism-v9.test.ts`) پاس شدند؛ `eslint` صفر خطا/هشدار؛ `tsc --noEmit` در `games/fps` صفر خطا؛ تمام فایل‌های ایجاد/ویرایش‌شده زیر ۲۰۰ خط.
  - **یادداشت فنی برای ارجاعات بعدی:** صخره‌های حاشیهٔ آبشار در فاز ۴ می‌توانند مستقیماً `createTriplanarRockMaterial(...)` را با `heightFog` بازیافت کنند؛ هیچ کششی روی `boulderGeo`/`mountainGeo` باقی نمانده و روی `low`/`Software WebGL` بدون Displacement سنگین و بدون خطا سقوط نرم انجام می‌شود.

---

### فاز ۲ — پوشش گیاهی واقعی Instanced با نوسان باد (آیتم ۲)
- **هدف:** تبدیل درختان مخروطی/کروی سادهٔ `train-foliage-instancing.ts` به درختان شاخه‌دار طبیعی و چمنزار زندهٔ مواج.
- **تغییرات دقیق:**
  1. ماژول **`scene/foliage-geometry-builder.ts`**:
     - استفاده از `mergeGeometries` از `three/addons/utils/BufferGeometryUtils.js`.
     - ساخت ۲ نوع درخت واقعی (یک کاج آلپی با شاخه‌های طبقه‌ای + یک پهن‌برگ با تنه و ۲–۳ سطح انشعاب شاخه).
     - تولید رویه‌ای اطلس کارت‌های برگ (`alphaTest: 0.45`, `DoubleSide`, بدون نیاز به `transparent: true` گران‌قیمت) در `CanvasTexture`.
     - ساخت خوشهٔ تیغه‌های چمن (`3` صفحهٔ متقاطع منحنی) برای `InstancedMesh` چمنزار حاشیهٔ ریل و پای صخره‌ها.
  2. ماژول **`scene/wind-sway-shader.ts`**:
     - تزریق شیدر باد در `#include <begin_vertex>` که میزان جابه‌جایی را متناسب با ارتفاع محلی رأس (`pow(clamp(position.y / maxH, 0.0, 1.0), 1.6)`) و فاز مکانی هر نمونه (`instanceMatrix[3].xz`) اعمال می‌کند تا کل جنگل به‌صورت موجی و غیرهم‌فاز تکان بخورد.
  3. تنوع رنگ و مقیاس با `setColorAt` (`±12%–15%` تغییر درروشنی و ته‌رنگ سبز/زرد) و پیروی کامل از `applyTrainDecorDensity` هنگام کاهش `Tier`.
- **فایل‌های جدید/ویرایشی:** `foliage-geometry-builder.ts`، `wind-sway-shader.ts`، `train-foliage-instancing.ts`، `train-arena-decor.tsx`.
- **بودجه:** حداکثر `~4–6` Draw Call برای کل جنگل و چمنزار؛ بدون `castShadow` روی درختان دور تا سایه‌مپ پر نشود.
- **نتیجهٔ ممیزی و تأیید فاز ۲ (✅ انجام‌شده):**
  - اطلس‌های رویه‌ای برش‌دار (`alphaTest: 0.45`, `DoubleSide`, `transparent: false`) در ماژول مستقل **`scene/foliage-textures.ts`** (`147` خط) با `DataTexture` در `SRGBColorSpace` ساخته شدند تا بدون نیاز به `document` (سازگار با تست Node) و بدون فایل خارجی `404`، برگ‌های سوزنی کاج، خوشهٔ پهن‌برگ و تیغه‌های چمن رندر شوند.
  - **`scene/foliage-geometry-builder.ts`** (`184` خط) با استفاده از `mergeGeometries` (`three/addons/utils/BufferGeometryUtils.js`) دو درخت واقعی (کاج ۴-طبقهٔ شاخه‌دار و پهن‌برگ با انشعاب ۲–۳ سطحی) و خوشهٔ چمن ۳ صفحه‌ای منحنی با تقسیم عمودی ساخت.
  - **`scene/wind-sway-shader.ts`** (`117` خط) شیدر باد غیرهم‌فاز (`pow(clamp(position.y / max(uWindMaxH, 0.1), 0.0, 1.0), 1.6)` + فاز `instanceMatrix[3].xz`) را همراه با `Height Fog` فاز ۱ در یک قلاب واحد `onBeforeCompile` تزریق می‌کند.
  - **`scene/train-foliage-instancing.ts`** (`171` خط) و **`scene/train-arena-decor.tsx`** (`197` خط): افزودن `GRASS_SPOTS` (`76` خوشه در حاشیهٔ امن `|x| >= 24.8`)، تنوع رنگ/مقیاس `setColorAt` (`±12–15%`)، نشاندن درختان روی `y = 0`، کنترل زندهٔ `applyTrainDecorDensity` (شامل چمن) و حفظ دقیق بودجه: **۶ Draw Call پوشش گیاهی / ۱۴ `InstancedMesh` کل** و صفر `castShadow`.
  - **راستی‌آزمایی:** ۲۷/۲۷ تست واحد (`visual-cinematic-v14-phase2.test.ts`، `phase1`، `v14`، `performance-v13-phase2.test.ts`، `performance-v13.test.ts`، `reachability-v13-phase6.test.ts`) پاس شدند؛ `eslint` صفر خطا/هشدار؛ `tsc --noEmit` در `games/fps` صفر خطا؛ تمام فایل‌ها زیر ۲۰۰ خط.
  - **یادداشت فنی برای ارجاعات بعدی:** برای حفظ سازگاری عقب‌رو با تست `performance-v13-phase2.test.ts`، فیلد `pineTop` در `TrainFoliageInstancedRefs` اختیاری باقی ماند اما در صحنه حذف و با `grass` جایگزین شد (جمع همان ۶ `InstancedMesh` پوشش گیاهی). در فاز ۵ می‌توان پرتوهای نور حجمی (God Rays) را از لابه‌لای همین `PINE_SPOTS` و `BROADLEAF_SPOTS` عبور داد.

---

### فاز ۳ — سایهٔ نرم PCSS و Ambient Occlusion ظریف (آیتم ۴ و ۵)
- **هدف:** حذف لبه‌های سخت سایه و تیرگی لطیف در کنج‌ها و پای صخره‌ها برای حس عمق واقعی.
- **تغییرات دقیق:**
  1. ماژول **`scene/pcss-shadow-patch.ts`** (اقتباس تمیز از الگوی رسمی `webgl_shadowmap_pcss` در `mrdoob/three.js`):
     - قلاب زدن روی `THREE.ShaderChunk.shadowmap_pars_fragment` (تنها زمانی که `quality === "high" && !isSoftwareGl` فعال است).
     - جستجوی مانع (Blocker Search با الگوی Poisson Disk) + محاسبهٔ پهنای پنومبرا بر اساس فاصلهٔ گیرنده از سایه‌ساز + فیلتر نرم `PCF` متغیر.
     - ارتقای `shadow-mapSize` روی دسکتاپ `Tier 0` به `[2048, 2048]` با حفظ مکانیزم Snap فعلی `shadow-lod-logic.ts` (جلوگیری از لرزش شimmering لبهٔ سایه).
     - تنظیم دقیق `shadow-bias` و `shadow-normalBias` برای صفر شدن Shadow Acne روی هندسه‌های Displaced.
  2. **Ambient Occlusion دولایه:**
     - **لایهٔ ارزان و همیشگی (تمام Tierها):** محاسبهٔ **Baked Vertex AO** (تیره کردن ملایم رئوس پای صخره‌ها، فرورفتگی‌های `mountainGeo` و گوشه‌های پایهٔ سازه‌ها) با `color` attribute یا `aoMap` روی `uv1`.
     - **لایهٔ دسکتاپ High (`Tier 0`):** افزودن **`GTAOPass`** از `three/addons/postprocessing/GTAOPass.js` در رزولوشن نیمه (`0.5×`) و شدت بسیار ظریف (`blendIntensity ≈ 0.32–0.42`) تا دقیقاً مطابق درخواست، طبیعی و ظریف باشد.
- **فایل‌های جدید/ویرایشی:** `pcss-shadow-patch.ts`، `vertex-ao-utils.ts`، `world-env.tsx`، `world-horizon.tsx`.
- **نتیجهٔ ممیزی و تأیید فاز ۳ (✅ انجام‌شده):**
  - **`scene/pcss-shadow-patch.ts`** (`129` خط): پچ دومرحله‌ای **PCSS سازگار با WebGL2 `sampler2DShadow`** (برآوردگر مانع ۸-نمونه‌ای Vogel Disk با خروج زودهنگام + فیلتر `PCF` متغیر ۱۶-نمونه‌ای Vogel Disk با `interleavedGradientNoise`) روی `THREE.ShaderChunk.shadowmap_pars_fragment`، تنها در حالت `quality === "high" && !isSoftwareGl` همراه با بازگردانی تمیز شیدر پایه در غیرفعال‌سازی.
  - **`scene/vertex-ao-utils.ts`** (`115` خط): توابع **Idempotent** (`geo.userData.v14AoBaked`) شامل `bakeGroundContactVertexAo`، `bakeMountainCreviceVertexAo` و `createAoShadedUnitBoxGeometry` برای تیرگی ملایم پای صخره‌ها و فرورفتگی کوه‌ها بدون هزینهٔ GPU در هر فریم.
  - **`scene/ao-pass-config.ts`** (`83` خط): کارخانهٔ **`createSubtleGtaoPass`** نیم‌رزولوشن (`0.5×`) و ظریف (`blendIntensity: 0.36`, `output: GTAOPass.OUTPUT.Default`) از `three/addons/postprocessing/GTAOPass.js`؛ به‌دلیل عدم تطابق امضای سازنده در `@types/three@0.186.0` (پذیرش `2–5` آرگومان در تایپ در برابر `7` آرگومان در اجرا)، پارامترهای AO و PD از طریق API استاندارد `updateGtaoMaterial(...)` و `updatePdMaterial(...)` اعمال می‌شوند تا آمادهٔ تزریق در `EffectComposer` فاز ۵ باشد.
  - **اتصال به صحنه (همگی زیر ۲۰۰ خط):** `world-env.tsx` (`184` خط) با ارتقای `shadow-mapSize` به `2048×2048` و تنظیم `bias`/`normalBias`/`radius` کالیبره برای جلوگیری از Shadow Acne؛ `world-horizon.tsx` (`179` خط) با فعال‌سازی `vertexColors: true` روی `foothillMat` و `rockMat`؛ `triplanar-rock-shader.ts` (`121` خط) با رنگ پایهٔ `params.color ?? "#ffffff"` تا AO روی `boulderGeo` مشترک در رنگ بایوم ضرب شود؛ `input.tsx` (`171` خط) با ارسال `quality` به `DynamicAtmosphere`.
  - **راستی‌آزمایی:** تست‌های واحد (`visual-cinematic-v14-phase3.test.ts`: **۴/۴ PASS** و مجموعهٔ کامل ۹ سوئیت: **۳۳/۳۳ PASS**)، `eslint` پاک (صفر خطا)، `tsc --noEmit` در `games/fps`: **`FPS TS ERRORS: NONE`**، وضعیت سرور توسعه: **`HTTP 200`**.
  - **یادداشت فنی برای ارجاعات بعدی:** `createSubtleGtaoPass` عامداً هنوز روی رندر مستقیم متصل نشده است تا از دو بار رندر شدن جلوگیری شود و در **فاز ۵** درون `EffectComposer` (`post-fx-pipeline.tsx`) مانت شود.

---

### فاز ۴ — آبشار متحرک با Flow Map و ذرات نرم مه و اسپری (آیتم ۶ و ۷)
- **هدف:** افزودن نقطهٔ کانونی زنده به دامنهٔ کوهستان (به‌ویژه نقشهٔ `range` آلپ) با حرکت واقعی آب و بخار آب پای آبشار.
- **تغییرات دقیق:**
  1. ماژول **`scene/waterfall-flow-map.ts`**:
     - تولید رویه‌ای **Flow Vector `DataTexture`** (`RG`: بردار جهت جریان آب + انحراف اطراف صخره‌های میانی، `NoColorSpace`) و بافت `Foam / Ripple` بی‌درز (`RepeatWrapping`).
     - شیدر **Dual-Phase Flow Advection** (دو نمونهٔ زمانیِ جابه‌جاشده با اختلاف فاز `0.5` که با موج مثلثی `abs(phase * 2.0 - 1.0)` در هم محو می‌شوند) → آب پیوسته پایین می‌ریزد **بدون کشیده شدن یا تکرار مصنوعی UV**.
     - افزودن خط کف سفید (Foam Mask) روی تاج آبشار و محل برخورد به حوضچهٔ پایین (`plunge pool`) و انعکاس سادهٔ رنگ آسمان/IBL روی سطح حوضچه.
  2. ماژول **`scene/soft-particles.tsx`**:
     - سیستم ذرات Billboard رو به دوربین حول حوضچهٔ آبشار (مه ریز و اسپری آب)، با بافت پف شعاعی رویه‌ای، `depthWrite: false` و ترکیب رنگ هماهنگ با `spec.fogColor`.
     - در حالت `Tier 0 / Tier 1`: **Soft Depth Fade** واقعی با مقایسهٔ عمق ذره و عمق صحنه (`smoothstep(0.0, softness, sceneDepth - fragDepth)`) تا هیچ خط برش تیزی با سنگ‌ها یا سطح آب ایجاد نشود.
     - در حالت `Tier 2+ / low / Software WebGL`: سقوط نرم به Alpha Edge Fade + کاهش تعداد ذرات.
- **فایل‌های جدید/ویرایشی:** `waterfall-flow-map.ts`، `waterfall-landmark.tsx`، `soft-particles.tsx`، `train-arena-decor.tsx`.
- **نتیجهٔ ممیزی و تأیید فاز ۴ (✅ انجام‌شده):**
  - برای حفظ دقیق سقف زیر ۲۰۰ خط و تفکیک لایهٔ داده از شیدر GLSL، شیدرهای پردهٔ آبشار و حوضچه به **`scene/waterfall-shaders.ts`** (`180` خط) و بافت/شیدر ذرات نرم مه به **`scene/soft-particles-textures.ts`** (`132` خط) تفکیک شدند.
  - **`scene/waterfall-flow-map.ts`** (`162` خط): تولید یک‌باره و کش‌شدهٔ **Flow Vector `DataTexture`** (`RG`: جریان غالب رو به پایین با انحراف اطراف دو صخرهٔ میانی، `NoColorSpace`, `RepeatWrapping`) و بافت‌های بی‌درز `foamRippleMap` و `poolRippleMap` + تابع قطعی `resolveWaterfallRenderOptions` (هماهنگ با `Quality`، `isSoftwareGl` و `GpuBudgetTier`).
  - **`scene/waterfall-shaders.ts`** (`180` خط): شیدر **Dual-Phase Flow Advection** (اختلاف فاز `0.5` و موج مثلثی `abs(p0 * 2.0 - 1.0)`)، کف تاج/میانه/برخورد (`crestFoam`، `midFoam`، `impactFoam`)، بازتاب آسمان/IBL و درخشش خورشید روی حوضچه و ادغام با رنگ مه ارتفاعی؛ در `Tier 2+ / low / Software WebGL` به UV Scroll ساده سقوط نرم می‌کند.
  - **`scene/soft-particles-textures.ts`** (`132` خط) و **`scene/soft-particles.tsx`** (`158` خط): بافت پف شعاعی `SRGBColorSpace` با آلفای صفر در گوشه‌ها، `depthWrite: false`، چرخش Billboard رو به دوربین بدون تخصیص حافظه در `useFrame`، شیدر واقعی **Soft Depth Fade** (`smoothstep(0.0, uSoftness, sceneDepth - vFragDepth)`) آمادهٔ اتصال به `depthTexture` مشترک `EffectComposer` در فاز ۵، همراه با محو نرم ارتفاعی روی سطح آب و سقوط نرم به Alpha Edge Fade + کاهش تعداد ذرات در `Tier 2+ / low`.
  - **`scene/waterfall-landmark.tsx`** (`171` خط) و **`scene/train-arena-decor.tsx`** (`196` خط): جایگذاری آبشار در دامنهٔ صخره‌ای سمت راست نقشهٔ `range` (`[36, 0, -66]` رو به دوربین/ریل، بدون تداخل با درختان و مسیر بازیکن)، بازاستفاده از صخره‌های **`Triplanar + Baked Vertex AO`** فاز ۱ و ۳ و حفظ دقیق سقف `<= 14` `InstancedMesh` و صفر `castShadow` در `train-arena-decor.tsx`.
  - **راستی‌آزمایی:** تست‌های واحد (`visual-cinematic-v14-phase4.test.ts`: **۵/۵ PASS** و مجموعهٔ کامل ۹ سوئیت: **۳۲/۳۲ PASS** بعد از اصلاح دسترسی `MAPS.range`)، `eslint` پاک (صفر خطا/هشدار روی هر ۷ فایل)، `tsc --noEmit` در `games/fps`: **`FPS TS ERRORS: NONE`**، وضعیت سرور توسعه: **`HTTP 200`**.
  - **یادداشت فنی برای ارجاعات بعدی:** در **فاز ۵** می‌توان `depthTexture` خروجی `RenderPass`/`EffectComposer` را مستقیماً به پراپ `depthTexture` کامپوننت `<SoftParticles />` پاس داد تا Soft Depth Fade سخت‌افزاری با **صفر پاس عمق اضافه** فعال شود؛ همچنین فانوس‌های ایمنی پای آبشار می‌توانند روی همان حاشیهٔ صخره‌ها (`RIM_BOULDERS`) قرار بگیرند.

---

### فاز ۵ — نور حجمی (God Rays)، Selective Bloom فانوس‌ها و Post-FX Composer (آیتم ۹ و ۱۰)
- **هدف:** خلق امضای بصری سینمایی نهایی با پرتوهای نور از میان درختان و درخشش طبیعی فانوس‌ها و نشانگرها.
- **تغییرات دقیق:**
  1. ماژول **`scene/volumetric-god-rays.tsx`**:
     - پرتوهای نور حجمی سبک (مجموعه‌ای از صفحات/مخروط‌های نیمه‌شفاف جهت‌گرفته دقیقاً هم‌راستا با بردار `sunLight` از لابه‌لای تاج درختان آلپ و صخره‌ها).
     - شیدر اختصاصی شامل **Fresnel Edge Fade** (محو شدن نرم در لبه‌ها تا هیچ لبهٔ هندسی دیده نشود)، **Noise Dither** لطیف برای جلوگیری از Banding، `AdditiveBlending` و `depthWrite: false`.
     - شدت پرتو متناسب با زاویهٔ دید بازیکن نسبت به خورشید و فاز نور موج‌ها (`applyWaveLighting`).
  2. افزودن **فانوس‌ها / چراغ‌های ایمنی ریل و پای آبشار** (مش‌های `emissive` هدفمند با شدت HDR بالای `1.2–2.2` تا فقط آن‌ها از آستانهٔ Bloom عبور کنند) در کنار بیکن‌های فعلی (`sector-guiding-beacons.tsx`).
  3. ماژول **`scene/post-fx-pipeline.tsx`**:
     - پیاده‌سازی با **`three/addons/postprocessing/EffectComposer.js`**:
       1. `RenderPass(scene, camera)` (با `HalfFloatType` RenderTarget روی GPUهای پشتیبان)
       2. `GTAOPass` (اختیاری — فقط `Tier 0` با شدت ملایم)
       3. **`UnrealBloomPass`** (نیم‌رزولوشن، `threshold: 1.05`، `strength: 0.34`، `radius: 0.45` — فقط فانوس‌ها، بیکن‌ها، نئون‌ها و جرقهٔ شلیک می‌درخشند و آسمان/دیوار سفید نمی‌شود!)
       4. **`OutputPass()`** (برای اعمال نهایی `ACESFilmicToneMapping` و تبدیل به `sRGB`)
     - در حالت `low`، `isSoftwareGl` یا افت موقت به `Tier 2+`: بای‌پس کامل `EffectComposer` و رندر مستقیم پیش‌فرض R3F با **صفر سربار**.
- **فایل‌های جدید/ویرایشی:** `volumetric-god-rays.tsx`، `post-fx-pipeline.tsx`، `fps-viewport-3d.tsx`، `sector-guiding-beacons.tsx`.
- **نتیجهٔ ممیزی و تأیید فاز ۵ (✅ انجام‌شده):**
  - برای حفظ سقف زیر ۲۰۰ خط و تفکیک شفاف شیدرها و پیکربندی از کامپوننت‌های R3F، ماژول‌ها به **`scene/god-rays-shader.ts`** (`114` خط)، **`scene/volumetric-god-rays.tsx`** (`101` خط)، **`scene/arena-hdr-lanterns.tsx`** (`91` خط)، **`scene/post-fx-config.ts`** (`108` خط) و **`scene/post-fx-pipeline.tsx`** (`78` خط) تفکیک شدند.
  - **پرتوهای نور حجمی (`God Rays`):** رندر در **`1` Draw Call** (`InstancedMesh`)، هم‌راستا با بردار `sunLight` از لابه‌لای درختان کاج/پهن‌برگ و صخره‌های آبشار، دارای **`Fresnel Edge Fade`** (`pow(abs(dot(normalize(vWorldNormal), viewDir)), 1.65)`), **`Noise Dither`** ضد Banding، `AdditiveBlending`، `depthWrite: false` و شدت وابسته به زاویهٔ دید بازیکن نسبت به خورشید و فاز نور موج‌ها (`resolveGodRaysWaveScale`). در `low`، `Software WebGL` و `Tier 2+` خاموش می‌شود.
  - **فانوس‌های HDR و `Selective Bloom`:** افزودن ۸ فانوس ایمنی در نقشهٔ `range` (۶ عدد کنار ریل + ۲ عدد پای آبشار آلپ) و ۴ فانوس در سایر نقشه‌ها با `emissiveIntensity` در بازهٔ `1.70–1.95` و `toneMapped: false` تا فقط فانوس‌ها، بیکن‌ها، نئون‌ها و جرقهٔ شلیک از آستانهٔ `1.05` عبور کنند و آسمان/دیوارها سفید نشوند.
  - **زنجیرهٔ `EffectComposer` رسمی (`three/addons/postprocessing/*`):** ترتیب دقیق `RenderPass` (بافر **`HalfFloatType`** روی WebGL2) → `GTAOPass` نیم‌رزولوشن فاز ۳ (فقط در `Tier 0`) → `UnrealBloomPass` نیم‌رزولوشن (`threshold: 1.05`, `strength: 0.34`, `radius: 0.45`) → `OutputPass` (اعمال `ACESFilmicToneMapping` و خروجی `sRGB`). در `low` یا `Software WebGL` رانر کامپوزر اصلاً مانت نمی‌شود (صفر هوک/سربار) و در افت پویا به `Tier 2+` مستقیم به `gl.render(scene, camera)` سقوط نرم می‌کند.
  - **اتصال به صحنه (همگی زیر ۱۷۵ خط):** `sector-guiding-beacons.tsx` (`169` خط)، `fps-viewport-3d.tsx` (`160` خط — تمام پراپ‌های پایدار `<Canvas>` بدون تغییر حفظ شدند) و `input.tsx` (`173` خط).
  - **راستی‌آزمایی:** تست‌های واحد (`visual-cinematic-v14-phase5.test.ts`: **۴/۴ PASS** و مجموعهٔ کامل ۱۱ سوئیت شامل فازهای ۰ تا ۵ + `performance-v13` + `performance-v13-phase2` + `reachability-v13-phase6`: **۴۰/۴۰ PASS**)، `eslint` پاک (صفر خطا/هشدار روی هر ۹ فایل)، `tsc --noEmit` در `games/fps`: **`FPS TS ERRORS: NONE`**، وضعیت سرور توسعه: **`HTTP 200`**.

---

## ۵. چک‌لیست تست و پذیرش کیفی (Verification & Regression Gates)

هر فاز پس از پیاده‌سازی باید تمام گیت‌های زیر را پاس کند:

1. **تست‌های واحد منطق خالص (الگوبرداری از `visual-realism-v9.test.ts` و `visual-reference-v12.test.ts`):**
   - `visual-cinematic-v14.test.ts`: راستی‌آزمایی ایمپورت از `three/addons/*`، تنظیم `ACESFilmicToneMapping` و `SRGBColorSpace`، وجود `PMREMGenerator` مبتنی بر آسمان در بایوم‌های روباز، عدم فعال‌سازی `EffectComposer`/`PCSS`/`GTAOPass` در حالت `Software WebGL` و `low`، وجود `onBeforeCompile`های Triplanar/Wind/HeightFog و Flow-Map دومرحله‌ای.
2. **صحت TypeScript / ESLint / Build:**
   - اجرای `npx eslint` روی فایل‌های ویرایش‌شده، `npx tsx --test src/components/book/games/fps/*.test.ts` و `npm run build` بدون خطای جدید.
3. **بازبینی بصری واقعی و عملکرد:**
   - بررسی `gl.info.render.calls` و `triangles` در `perf-metrics.ts` برای تأیید ماندن در بودجهٔ `60 FPS` دسکتاپ (`Tier 0`).
   - تأیید نبود خطای کنسول یا `404`، نبود Shadow Acne یا Z-Fighting روی زمین Displaced، و نبود سفیدشدگی (Over-bloom) روی آسمان یا رابط کاربری.
   - تأیید سلامت حرکت، Aim، شلیک، HUD و `0` ری‌رندر React روی `<Canvas>`.

---

## ۶. خلاصهٔ ترتیب پیشنهادی اجرا

1. **فاز ۰** (`Sky IBL + ACES + three/addons/* + فلگ‌های فرماندار GPU`) ← کم‌ریسک‌ترین و پایه‌ای‌ترین تغییر.
2. **فاز ۱** (`Triplanar + Displacement + Height Fog`) ← بیشترین جهش حس مقیاس و طبیعت با هزینهٔ بسیار پایین.
3. **فاز ۲** (`درختان شاخه‌دار Instanced + چمن + باد`) ← حذف ظاهر سادهٔ هندسه‌های ابتدایی.
4. **فاز ۳** (`PCSS Soft Shadows + Vertex AO / GTAO`) ← واقع‌گرایی نور و سایه.
5. **فاز ۴** (`آبشار Flow Map + Soft Particles مه`) ← زنده کردن چشم‌انداز کوهستان.
6. **فاز ۵** (`God Rays + Selective Bloom + EffectComposer`) ← تکمیل امضای سینمایی نهایی.
