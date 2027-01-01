import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  describeBrowserVoiceNotesFa,
  formatSpeedBadgeFa,
  formatVoiceTriggerLabel,
  OPEN_VOICE_SETTINGS_EVENT,
  VOICE_TEST_SENTENCE,
} from "@/components/book/audio/voice-settings-helpers";

const readRel = (rel: string) => fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");

test("فاز ۲: قالب‌بندی برچسب سرعت و خلاصهٔ صادقانهٔ تریگر در هر دو حالت nativeOk=false و true", () => {
  assert.equal(formatSpeedBadgeFa(0.75), "۰.۷۵×");
  assert.equal(formatSpeedBadgeFa(0.9), "۰.۹×");
  assert.equal(formatSpeedBadgeFa(1), "۱×");
  assert.equal(formatSpeedBadgeFa(1.2), "۱.۲×");

  const fallback = formatVoiceTriggerLabel({
    preferredEngine: "browser",
    nativeAvailable: false,
    accent: "uk",
    speed: 0.9,
  });
  assert.equal(fallback.effectiveEngine, "cloud");
  assert.equal(fallback.autoFallbackToCloud, true);
  assert.equal(fallback.engineLabel, "سرور (خودکار)");
  assert.equal(fallback.compactText, "۰.۹× · UK");
  assert.match(fallback.fullText, /سرور \(خودکار\)/);
  assert.equal(fallback.fullText.includes("بومی مرورگر"), false);

  const nativeUs = formatVoiceTriggerLabel({
    preferredEngine: "browser",
    nativeAvailable: true,
    accent: "us",
    speed: 0.75,
  });
  assert.equal(nativeUs.effectiveEngine, "browser");
  assert.equal(nativeUs.autoFallbackToCloud, false);
  assert.equal(nativeUs.engineLabel, "بومی مرورگر");
  assert.equal(nativeUs.compactText, "۰.۷۵× · US");
  assert.match(nativeUs.fullText, /بومی مرورگر · US · آهسته/);

  const explicitCloud = formatVoiceTriggerLabel({
    preferredEngine: "cloud",
    nativeAvailable: true,
    accent: "uk",
    speed: 1.2,
  });
  assert.equal(explicitCloud.effectiveEngine, "cloud");
  assert.equal(explicitCloud.autoFallbackToCloud, false);
  assert.equal(explicitCloud.engineLabel, "سرور");
  assert.equal(explicitCloud.compactText, "۱.۲× · UK");
});

test("فاز ۲: توضیحات صادقانهٔ قابلیت مرورگر (نبود صدا، تک‌لهجه و دو-لهجه)", () => {
  const noVoices = describeBrowserVoiceNotesFa(
    { hasAny: false, hasUk: false, hasUs: false, matchedUkName: null, matchedUsName: null },
    "cloud",
    "uk",
  );
  assert.match(noVoices.engineNote ?? "", /صدای انگلیسی روی این مرورگر نصب نیست/);
  assert.equal(noVoices.accentNote, null);

  const onlyUsOnUk = describeBrowserVoiceNotesFa(
    { hasAny: true, hasUk: false, hasUs: true, matchedUkName: null, matchedUsName: "Google US" },
    "browser",
    "uk",
  );
  assert.equal(onlyUsOnUk.engineNote, null);
  assert.match(onlyUsOnUk.accentNote ?? "", /فقط صدای امریکن/);

  const onlyUsOnUs = describeBrowserVoiceNotesFa(
    { hasAny: true, hasUk: false, hasUs: true, matchedUkName: null, matchedUsName: "Google US" },
    "browser",
    "us",
  );
  assert.equal(onlyUsOnUs.accentNote, null);

  const onlyUkOnUs = describeBrowserVoiceNotesFa(
    { hasAny: true, hasUk: true, hasUs: false, matchedUkName: "Daniel", matchedUsName: null },
    "browser",
    "us",
  );
  assert.match(onlyUkOnUs.accentNote ?? "", /فقط صدای بریتیش/);

  const cloudMode = describeBrowserVoiceNotesFa(
    { hasAny: true, hasUk: false, hasUs: true, matchedUkName: null, matchedUsName: "Google US" },
    "cloud",
    "uk",
  );
  assert.equal(cloudMode.engineNote, null);
  assert.equal(cloudMode.accentNote, null);
});

test("فاز ۲: اتصال سراسری در دیکشنری، فلش‌کارت/مرور، هدر و کشوی موبایل + سقف حجم و DS_CLEAN_ZERO", () => {
  assert.equal(OPEN_VOICE_SETTINGS_EVENT, "visionone:open-voice-settings");
  assert.ok(VOICE_TEST_SENTENCE.length > 10);

  const panelSrc = readRel("src/components/book/audio/voice-settings-panel.tsx");
  const popoverSrc = readRel("src/components/book/vocab/voice-speed-popover.tsx");
  const dictSrc = readRel("src/components/book/dictionary-view.tsx");
  const toolbarSrc = readRel("src/components/book/flashcard/flashcard-toolbar.tsx");
  const headerSrc = readRel("src/components/book/shell/header-actions-bar.tsx");
  const drawerSrc = readRel("src/components/book/shell/mobile-more-drawer.tsx");
  const modalsSrc = readRel("src/components/book/shell/book-global-modals.tsx");

  assert.equal(panelSrc.includes("line-through"), false, "نباید حالت خط‌خورده متناقض داشته باشد");
  assert.ok(panelSrc.includes("تست صدا"), "پنل باید دکمهٔ تست صدا داشته باشد");
  assert.ok(panelSrc.includes("تلفظ ذخیره برای آفلاین"), "پنل باید خط خلاصهٔ کش آفلاین داشته باشد");
  assert.ok(popoverSrc.includes("<VoiceSettingsPanel"), "VoiceSpeedPopover باید از VoiceSettingsPanel استفاده کند");
  assert.ok(dictSrc.includes("<VoiceSpeedPopover compact"), "دیکشنری باید VoiceSpeedPopover فشرده داشته باشد");
  assert.ok(toolbarSrc.includes("<VoiceSpeedPopover compact"), "نوار فلش‌کارت و مرور SRS باید VoiceSpeedPopover فشرده داشته باشد");
  assert.ok(headerSrc.includes("OPEN_VOICE_SETTINGS_EVENT"), "منوی ابزارهای هدر باید تنظیمات صدا را باز کند");
  assert.ok(drawerSrc.includes("OPEN_VOICE_SETTINGS_EVENT"), "کشوی موبایل باید تنظیمات صدا را باز کند");
  assert.ok(modalsSrc.includes("<VoiceSettingsDialog"), "BookGlobalModals باید VoiceSettingsDialog را رندر کند");

  const ceilings: Array<[string, number]> = [
    ["src/components/book/audio/voice-settings-helpers.ts", 120],
    ["src/components/book/audio/use-voice-settings-state.ts", 130],
    ["src/components/book/audio/voice-settings-panel.tsx", 150],
    ["src/components/book/audio/voice-settings-dialog.tsx", 60],
    ["src/components/book/vocab/voice-speed-popover.tsx", 80],
    ["src/components/book/dictionary-view.tsx", 160],
    ["src/components/book/flashcard/flashcard-toolbar.tsx", 150],
    ["src/components/book/shell/header-actions-bar.tsx", 140],
    ["src/components/book/shell/mobile-more-drawer.tsx", 140],
  ];
  const sub11Re = /text-\[(?:[0-9]|10)(?:\.[0-9]+)?px\]/;
  for (const [rel, max] of ceilings) {
    const src = readRel(rel);
    const lines = src.trimEnd().split("\n").length;
    assert.ok(lines <= max, `${rel} has ${lines} lines (limit ${max})`);
    if (rel.includes("/audio/") || rel.endsWith("voice-speed-popover.tsx")) {
      assert.equal(src.includes("rounded-full"), false, `${rel} must follow DS_CLEAN_ZERO (no rounded-full)`);
      assert.equal(src.includes("Sparkles"), false, `${rel} must not use Sparkles`);
      assert.equal(src.includes("<Badge"), false, `${rel} must not use <Badge`);
      assert.equal(sub11Re.test(src), false, `${rel} must not use sub-11px typography`);
    }
  }
});
