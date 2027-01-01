import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  ALLOWED_CLOUD_VOICES, describeSpeakErrorFa, inspectBrowserVoiceCapabilities,
  pickBestBrowserVoice, resolveAccentCloudVoice, resolveEffectiveEngine,
  scoreBrowserVoice, type BrowserVoiceLike,
} from "@/lib/voice-helpers";
import { AUDIO_CACHE_NAME, buildTtsAudioKey, storeAudioOffline } from "@/lib/speak-cloud-cache";
import { createSpeakSessionController, IDLE_SPEECH_STATE } from "@/lib/speak-session";

const ROOT = process.cwd();
const readRel = (rel: string) => fs.readFileSync(path.resolve(ROOT, rel), "utf8");

const SAMPLE_VOICES: BrowserVoiceLike[] = [
  { name: "Persian Voice", lang: "fa-IR", localService: true },
  { name: "Google US English", lang: "en-US", localService: false },
  { name: "Microsoft Aria Online (Natural) - English (United States)", lang: "en-US", localService: false },
  { name: "Daniel", lang: "en-GB", localService: true },
  { name: "Google UK English Female", lang: "en-GB", localService: false },
  { name: "Microsoft Sonia Online (Natural) - English (United Kingdom)", lang: "en-GB", localService: false },
  { name: "Karen", lang: "en-AU", localService: true },
];

test("فاز ۱: امتیازدهی و انتخاب صدای مرورگر به تفکیک لهجهٔ UK و US", () => {
  assert.equal(scoreBrowserVoice(SAMPLE_VOICES[0]!, "uk"), -1);
  assert.equal(scoreBrowserVoice(SAMPLE_VOICES[0]!, "us"), -1);
  const bestUk = pickBestBrowserVoice(SAMPLE_VOICES, "uk");
  assert.equal(bestUk?.lang, "en-GB");
  assert.match(bestUk?.name ?? "", /Sonia|Natural/i);
  const bestUs = pickBestBrowserVoice(SAMPLE_VOICES, "us");
  assert.equal(bestUs?.lang, "en-US");
  assert.match(bestUs?.name ?? "", /Aria|Natural/i);
  const ukBasic: BrowserVoiceLike = { name: "English UK", lang: "en-GB", localService: true };
  const usNatural: BrowserVoiceLike = { name: "Google US Natural", lang: "en-US", localService: false };
  assert.ok(scoreBrowserVoice(ukBasic, "uk") > scoreBrowserVoice(usNatural, "uk"));
  assert.ok(scoreBrowserVoice(usNatural, "us") > scoreBrowserVoice(ukBasic, "us"));
});

test("فاز ۱: تشخیص دقیق قابلیت‌های صداهای انگلیسی دستگاه (hasAny/hasUk/hasUs)", () => {
  assert.deepEqual(inspectBrowserVoiceCapabilities([]), {
    hasAny: false, hasUk: false, hasUs: false, matchedUkName: null, matchedUsName: null,
  });
  const onlyUs = inspectBrowserVoiceCapabilities([
    { name: "Google US English", lang: "en-US" }, { name: "Persian", lang: "fa-IR" },
  ]);
  assert.deepEqual([onlyUs.hasAny, onlyUs.hasUk, onlyUs.hasUs, onlyUs.matchedUkName, onlyUs.matchedUsName], [
    true, false, true, null, "Google US English",
  ]);
  const both = inspectBrowserVoiceCapabilities(SAMPLE_VOICES);
  assert.equal(both.hasAny && both.hasUk && both.hasUs, true);
  assert.ok(both.matchedUkName?.includes("Sonia") && both.matchedUsName?.includes("Aria"));
});

test("فاز ۱: resolveEffectiveEngine و نگاشت امن resolveAccentCloudVoice", () => {
  assert.deepEqual(
    [resolveEffectiveEngine("browser", true), resolveEffectiveEngine("browser", null), resolveEffectiveEngine("browser", false), resolveEffectiveEngine("cloud", true), resolveEffectiveEngine("cloud", false)],
    ["browser", "browser", "cloud", "cloud", "cloud"],
  );
  const ukCloud = resolveAccentCloudVoice("uk");
  const usCloud = resolveAccentCloudVoice("us");
  assert.ok((ALLOWED_CLOUD_VOICES as readonly string[]).includes(ukCloud) && (ALLOWED_CLOUD_VOICES as readonly string[]).includes(usCloud));
  assert.notEqual(ukCloud, usCloud);
  assert.equal(resolveAccentCloudVoice("uk", "douji"), "douji");
  assert.equal(resolveAccentCloudVoice("us", "invalid-voice"), usCloud);
});

test("فاز ۱: کلید کش صوتی مستقل از سرعت و منع کش‌شدن پاسخ X-TTS-Fallback", async () => {
  const k1 = buildTtsAudioKey("jam", "  wildlife  ");
  assert.equal(k1, buildTtsAudioKey("jam", "wildlife"));
  assert.equal(k1.includes("speed="), false);
  assert.notEqual(k1, buildTtsAudioKey("kazi", "wildlife"));
  const storedKeys: string[] = [];
  const origCaches = globalThis.caches;
  (globalThis as unknown as { caches: unknown }).caches = {
    open: async (name: string) => {
      assert.equal(name, AUDIO_CACHE_NAME);
      return { put: async (key: string) => { storedKeys.push(key); }, keys: async () => [], delete: async () => true };
    },
  };
  try {
    await storeAudioOffline(k1, new Response("fake", { status: 200, headers: { "X-TTS-Fallback": "browser-speech" } }));
    assert.equal(storedKeys.length, 0);
    await storeAudioOffline(k1, new Response("real", { status: 200, headers: { "Content-Type": "audio/wav" } }));
    assert.deepEqual(storedKeys, [k1]);
  } finally {
    (globalThis as unknown as { caches: unknown }).caches = origCaches;
  }
});

test("فاز ۱: پیام‌های خطای فارسی و محافظت visionone-audio-v1 در public/sw.js", () => {
  assert.match(describeSpeakErrorFa("quota", 120), /سقف روزانه.*دقیقه/);
  assert.match(describeSpeakErrorFa("offline"), /اینترنت.*آفلاین/);
  assert.match(describeSpeakErrorFa("unavailable"), /تنظیمات صدا/);
  const swSrc = readRel("public/sw.js");
  assert.ok(swSrc.includes(`"${AUDIO_CACHE_NAME}"`));
  assert.match(swSrc, /key !== CACHE_NAME && key !== QUESTIONS_CACHE && key !== AUDIO_CACHE/);
});

test("فاز ۴: چرخهٔ عمر speak-session، تغییر زندهٔ playbackRate، اشتراک وضعیت فعال و توقف تمیز", () => {
  const ducks: boolean[] = [];
  const ctrl = createSpeakSessionController((v) => ducks.push(v));
  const states: Array<{ playing: boolean; textPreview: string; engine: string | null }> = [];
  const unsub = ctrl.subscribe(() => states.push({ ...ctrl.getState() }));

  assert.deepEqual(ctrl.getState(), IDLE_SPEECH_STATE);
  assert.equal(ctrl.setActivePlaybackRate(1.2), false, "بدون صوت فعال نباید تغییر سرعت موفق برگردد");

  let endCount = 0;
  const { seq, finish } = ctrl.beginSession(() => { endCount += 1; }, "  Today, there are some endangered animals on Earth.  ");
  assert.equal(ctrl.getState().playing, true);
  assert.ok(ctrl.getState().textPreview.startsWith("Today, there are"));
  assert.ok(ctrl.getState().textPreview.length <= 48);

  const fakeAudio = {
    playbackRate: 1, preservesPitch: false, paused: false, currentTime: 4.5,
    onended: null as unknown, onerror: null as unknown,
    pause() { this.paused = true; },
  };
  ctrl.setAudio(seq, fakeAudio as unknown as HTMLAudioElement);
  assert.equal(ctrl.getState().engine, "cloud");

  // تغییر زندهٔ سرعت وسط پخش ابری بدون قطع صدا
  assert.equal(ctrl.setActivePlaybackRate(0.75), true);
  assert.equal(fakeAudio.playbackRate, 0.75);
  assert.equal(fakeAudio.preservesPitch, true);
  assert.equal(fakeAudio.paused, false);
  assert.equal(ctrl.setActivePlaybackRate(1.2), true);
  assert.equal(fakeAudio.playbackRate, 1.2);
  assert.equal(ctrl.setActivePlaybackRate(99), true);
  assert.equal(fakeAudio.playbackRate, 2, "سرعت باید در بازهٔ امن [0.5, 2] مهار شود");

  // توقف تمیز: قطع صدا، اجرای تک‌بارهٔ onEnd و بازگشت وضعیت به IDLE
  ctrl.stopAll();
  assert.equal(fakeAudio.paused, true);
  assert.equal(fakeAudio.currentTime, 0);
  assert.equal(endCount, 1);
  assert.deepEqual(ctrl.getState(), IDLE_SPEECH_STATE);
  assert.equal(ctrl.setActivePlaybackRate(0.9), false);
  finish();
  assert.equal(endCount, 1, "finish پس از stopAll نباید onEnd را دوباره صدا بزند");
  assert.ok(states.length >= 3 && ducks.at(-1) === false);
  unsub();
});

test("فاز ۱ و ۴: یکپارچگی speak.ts، حذف speechSynthesis.speak در FPS و سقف حجم فایل‌ها", () => {
  const speakSrc = readRel("src/lib/speak.ts");
  const feedbackSrc = readRel("src/lib/speak-feedback.ts");
  const fpsSrc = readRel("src/components/book/games/fps/audio-core.ts");
  assert.ok(speakSrc.includes("readSpeedInternal()") && speakSrc.includes("readAccentInternal()"));
  assert.ok(speakSrc.includes("speed: 1") && speakSrc.includes("applyPlaybackRate("));
  assert.ok(speakSrc.includes("subscribeVoiceSpeed") && speakSrc.includes("setActivePlaybackRate"));
  assert.ok(speakSrc.includes("useActiveSpeechState") && speakSrc.includes("X-TTS-Fallback"));
  assert.ok(feedbackSrc.includes("audio.playbackRate") && feedbackSrc.includes("preservesPitch"));
  assert.equal(fpsSrc.includes("speechSynthesis.speak"), false, "FPS نباید مستقیم speechSynthesis.speak صدا بزند");
  assert.ok(fpsSrc.includes('from "@/lib/speak"') && fpsSrc.includes("stopSpeaking()"));

  // تضمین ۰ تماس مستقیم speechSynthesis.speak خارج از src/lib/speak*.ts در کل src/
  const walk = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : /\.(ts|tsx)$/.test(e.name) ? [full] : [];
  });
  const rogue = walk(path.resolve(ROOT, "src")).filter((f) => {
    const rel = path.relative(ROOT, f);
    return !rel.startsWith("src/lib/speak") && !rel.includes(".test.") && fs.readFileSync(f, "utf8").includes("speechSynthesis.speak");
  });
  assert.deepEqual(rogue, [], `تماس غیرمجاز speechSynthesis.speak یافت شد: ${rogue.join(", ")}`);

  const ceilings: Array<[string, number]> = [
    ["src/lib/voice-helpers.ts", 140], ["src/lib/voice-store.ts", 110], ["src/lib/speak-browser-voice.ts", 90],
    ["src/lib/speak-cloud-cache.ts", 120], ["src/lib/speak-feedback.ts", 60], ["src/lib/speak-session.ts", 140],
    ["src/lib/speak.ts", 160], ["src/components/book/games/fps/audio-core.ts", 180], ["src/lib/__tests__/voice-engine-v2.test.ts", 180],
  ];
  for (const [rel, max] of ceilings) {
    const n = readRel(rel).trimEnd().split("\n").length;
    assert.ok(n <= max, `${rel} has ${n} lines (limit ${max})`);
  }
});
