import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { parseCoachMessage } from "../components/book/ai/chat-message-parser";
import { enLineOf, PERSONAS } from "../components/book/ai/persona-catalog";
import {
  clearFreeChatHistory,
  clearPersonaHistory,
  readFreeChatHistory,
  readPersonaHistory,
  writeFreeChatHistory,
  writePersonaHistory,
} from "../components/book/ai/tutor-storage";

const SRC_ROOT = path.join(process.cwd(), "src");
const readSrc = (rel: string) => fs.readFileSync(path.join(SRC_ROOT, rel), "utf8");
const countLines = (rel: string) => readSrc(rel).split("\n").length;

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(i: number) {
      return Array.from(store.keys())[i] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

test("Phase 3-1: parseCoachMessage separates English lines, Persian lines, coach tip, and clean TTS speech", () => {
  const sample =
    "Great job! You went to the library yesterday.\n(آفرین! دیروز به کتابخانه رفتی.)\n💡 به‌جای «goed» باید بگی «went».";
  const parsed = parseCoachMessage(sample);
  assert.deepEqual(parsed.englishLines, ["Great job! You went to the library yesterday."]);
  assert.deepEqual(parsed.persianLines, ["(آفرین! دیروز به کتابخانه رفتی.)"]);
  assert.equal(parsed.coachTip, "به‌جای «goed» باید بگی «went».");
  assert.ok(parsed.speechText.includes("Great job!"));
  assert.ok(!parsed.speechText.includes("به‌جای"));

  const inline = parseCoachMessage("I like football! 💡 به‌جای «I am like» بگو «I like».");
  assert.deepEqual(inline.englishLines, ["I like football!"]);
  assert.equal(inline.coachTip, "به‌جای «I am like» بگو «I like».");

  const welcome = parseCoachMessage(
    "Hi there! I'm your English tutor.\n(سلام! من دستیار زبان هستم.)\n\nLet's practice English together!\n(بیا با هم تمرین کنیم!)",
  );
  assert.equal(welcome.coachTip, null);
  assert.equal(welcome.englishLines.length, 2);
  assert.equal(welcome.persianLines.length, 2);
  assert.deepEqual(welcome.lines.map((l) => l.kind), ["en", "fa", "en", "fa"]);
});

test("Phase 3-4: PERSONAS catalog has 3 icon-backed personas and enLineOf preserves first English line", () => {
  assert.equal(PERSONAS.length, 3);
  assert.deepEqual(PERSONAS.map((p) => p.iconKey), ["map-pin", "graduation-cap", "compass"]);
  assert.equal(enLineOf("Hello there!\nسلام!"), "Hello there!");
  assert.equal(enLineOf("Hi Sam! 💡 نکته فارسی"), "Hi Sam!");
});

test("Phase 3-3 & 3-4: free-chat and persona histories persist per book and preserve failed turns", () => {
  const prevDesc = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    value: createMemoryStorage(),
    configurable: true,
    writable: true,
  });
  try {
    writeFreeChatHistory("vision-1", [
      { role: "user", content: "Hello!" },
      { role: "assistant", content: "Hi there!" },
      { role: "user", content: "Retry me", failed: true },
    ]);
    assert.equal(readFreeChatHistory("vision-1").length, 3);
    assert.equal(readFreeChatHistory("vision-1")[2].failed, true);
    assert.deepEqual(readFreeChatHistory("vision-2"), []);
    clearFreeChatHistory("vision-1");
    assert.deepEqual(readFreeChatHistory("vision-1"), []);

    writePersonaHistory("vision-1", "stranger", [
      { role: "user", content: "Hi Sam!" },
      { role: "assistant", content: "Hey! Nice weather today." },
    ]);
    assert.equal(readPersonaHistory("vision-1", "stranger").length, 2);
    assert.deepEqual(readPersonaHistory("vision-1", "classmate"), []);
    clearPersonaHistory("vision-1", "stranger");
    assert.deepEqual(readPersonaHistory("vision-1", "stranger"), []);
  } finally {
    if (prevDesc) Object.defineProperty(globalThis, "localStorage", prevDesc);
    else delete (globalThis as { localStorage?: Storage }).localStorage;
  }
});

test("Phase 3-5: DS_CLEAN_ZERO, A11y, VoiceChatInput, CoachTip Lightbulb, and strict line budgets", () => {
  const uiFiles = [
    "components/book/ai/chat-message-bubble.tsx",
    "components/book/ai/chat-controls.tsx",
    "components/book/ai/voice-chat-input.tsx",
    "components/book/ai/persona-picker.tsx",
    "components/book/ai/free-chat.tsx",
    "components/book/ai/persona-panel.tsx",
  ];

  for (const rel of uiFiles) {
    const src = readSrc(rel);
    assert.ok(!src.includes("<Badge"), `${rel} must not use <Badge`);
    assert.ok(!src.includes("Sparkles"), `${rel} must not use Sparkles`);
    assert.ok(!src.includes("rounded-full"), `${rel} must not use rounded-full`);
    assert.ok(!src.includes("soft-ping"), `${rel} must not use soft-ping`);
    assert.ok(!src.includes("animate-bounce"), `${rel} must not use animate-bounce`);
    assert.ok(!src.includes("float-left"), `${rel} must not use float-left`);
    assert.ok(!src.includes("h-[380px]"), `${rel} must not use locked h-[380px]`);
    assert.ok(!src.includes("text-[10"), `${rel} must not use micro text-[10px]`);
    assert.ok(!/[\u{1F600}-\u{1F64F}]|👋|💡|🚏|🎒|✈️/u.test(src), `${rel} must not contain raw emojis`);
  }
  assert.ok(!readSrc("components/book/ai/use-free-chat.ts").includes("👋"));
  assert.ok(!/🚏|🎒|✈️/.test(readSrc("components/book/ai/persona-catalog.ts")));

  const bubble = readSrc("components/book/ai/chat-message-bubble.tsx");
  assert.ok(bubble.includes("ClickableEnText"));
  assert.ok(bubble.includes("SpeakButton"));
  assert.ok(bubble.includes("Lightbulb"));
  assert.ok(bubble.includes("تلاش دوباره"));

  const voice = readSrc("components/book/ai/voice-chat-input.tsx");
  assert.ok(voice.includes("startRecording"));
  assert.ok(voice.includes("tryBrowserSpeechFallback"));
  assert.ok(voice.includes("revokeAudioBlobUrl"));

  const controls = readSrc("components/book/ai/chat-controls.tsx");
  assert.ok(controls.includes("VoiceChatInput"));
  assert.ok(controls.includes('role="status"'));
  assert.ok(controls.includes("توقف پاسخ"));

  for (const rel of ["components/book/ai/free-chat.tsx", "components/book/ai/persona-panel.tsx"]) {
    const src = readSrc(rel);
    assert.ok(src.includes("ChatMessageBubble"));
    assert.ok(src.includes("ChatComposerBar"));
    assert.ok(src.includes("ChatSendingStatus"));
    assert.ok(src.includes('aria-live="polite"'));
    assert.ok(src.includes("cancelSending"));
    assert.ok(src.includes("retryLast"));
  }

  const personaHook = readSrc("components/book/ai/use-persona-chat.ts");
  assert.ok(personaHook.includes("export { enLineOf, PERSONAS }"));
  assert.ok(personaHook.includes("readPersonaHistory"));
  assert.ok(personaHook.includes("writePersonaHistory"));

  const budgets: Array<[string, number]> = [
    ["components/book/ai/chat-message-parser.ts", 130],
    ["components/book/ai/chat-message-bubble.tsx", 160],
    ["components/book/ai/chat-controls.tsx", 150],
    ["components/book/ai/voice-chat-input.tsx", 150],
    ["components/book/ai/persona-catalog.ts", 100],
    ["components/book/ai/persona-picker.tsx", 120],
    ["components/book/ai/use-free-chat.ts", 175],
    ["components/book/ai/free-chat.tsx", 175],
    ["components/book/ai/use-persona-chat.ts", 180],
    ["components/book/ai/persona-panel.tsx", 180],
    ["lib/tutor-studio-v2-phase3.test.ts", 200],
  ];
  for (const [rel, max] of budgets) {
    assert.ok(countLines(rel) <= max, `${rel} has ${countLines(rel)} lines (limit ${max})`);
  }
});
