import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test, { describe } from "node:test";
import { evaluateSentenceLocally } from "./sentence-checker";
import { containsTargetWord, resolveInflectedVerbAfterModal } from "./sentence-grammar-rules";
import { createSpeakSessionController } from "./speak-session";
import { buildSentenceStarters } from "@/components/book/lookup/inline-study-helpers";
import { createSelectionManager, type TextSelectionSnapshot } from "@/components/book/lookup/selection-manager";

const ROOT = process.cwd();
const readSrc = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

describe("Word Inspector Gen-2 Phase 1 (Core Engineering Bug Fixes)", () => {
  test("1.1 Modal rule has 0 false positives across 22 base verbs ending in s/ed/ing and catches real errors", async () => {
    const validBaseVerbs = [
      "pass", "miss", "dress", "press", "guess", "cross", "discuss", "express",
      "bring", "sing", "ring", "spring", "swing", "sting",
      "need", "feed", "seed", "speed", "bleed", "breed", "succeed", "proceed",
    ];

    for (const verb of validBaseVerbs) {
      assert.equal(resolveInflectedVerbAfterModal(verb), null, `Base verb "${verb}" must NOT be flagged after a modal`);
      const res = await evaluateSentenceLocally({
        sentence: `We will ${verb} together today.`,
        word: verb,
        book: { id: "vision-one" },
      });
      assert.equal(res.valid, true, `"We will ${verb} together today." must be valid, got: ${res.feedbackFa}`);
      assert.equal(res.correctedSentence, `We will ${verb} together today.`);
    }

    // Also adverbs/pronouns after modals (always, sometimes, nothing, instead)
    for (const safeWord of ["always", "sometimes", "perhaps", "nothing", "instead"]) {
      assert.equal(resolveInflectedVerbAfterModal(safeWord), null, `"${safeWord}" must be protected after modals`);
    }

    // Real errors MUST still be detected and corrected accurately
    assert.equal(resolveInflectedVerbAfterModal("goes"), "go");
    assert.equal(resolveInflectedVerbAfterModal("plays"), "play");
    assert.equal(resolveInflectedVerbAfterModal("working"), "work");
    assert.equal(resolveInflectedVerbAfterModal("helped"), "help");
    assert.equal(resolveInflectedVerbAfterModal("studied"), "study");

    const badModal = await evaluateSentenceLocally({
      sentence: "We must protecting endangered animals.",
      word: "protect",
      book: { id: "vision-one" },
    });
    assert.equal(badModal.valid, false);
    assert.equal(badModal.correctedSentence, "We must protect endangered animals.");
  });

  test("1.1 containsTargetWord eliminates slice(0,-1) false matches while supporting exact lemmas & phrases", () => {
    assert.equal(containsTargetWord("The savage lion ran away.", "save"), false, '"save" must NOT match "savage"');
    assert.equal(containsTargetWord("My friend came early.", "end"), false, '"end" must NOT match "friend"');
    assert.equal(containsTargetWord("We saved the injured bird.", "save"), true);
    assert.equal(containsTargetWord("Saving wildlife is our duty.", "save"), true);
    assert.equal(containsTargetWord("She went to the library.", "go"), true);
    assert.equal(containsTargetWord("They took care of the wounded deer.", "take care of"), true);
    assert.equal(containsTargetWord("They care about wildlife.", "take care of"), false);
  });

  test("1.1 buildSentenceStarters produces natural POS-aware templates with zero meta-sentences", () => {
    for (const [word, pos] of [
      ["protect", "v."],
      ["endangered", "adj."],
      ["wildlife", "n."],
      ["carefully", "adv."],
      ["today", undefined],
    ] as const) {
      const list = buildSentenceStarters(word, pos);
      assert.equal(list.length, 3);
      for (const s of list) {
        assert.ok(s.toLowerCase().includes(word), `Starter "${s}" must include "${word}"`);
        assert.equal(s.includes("I learned how to use"), false, "Must not produce meta-sentence templates");
        assert.equal(s.includes("is an important word"), false, "Must not produce meta-sentence templates");
      }
    }
    assert.ok(buildSentenceStarters("protect", "v.")[0]!.startsWith("We should protect"));
    assert.ok(buildSentenceStarters("endangered (adj.)")[0]!.includes("very endangered"));
    assert.ok(buildSentenceStarters("wildlife", "n.")[0]!.includes("care about wildlife"));
    assert.ok(buildSentenceStarters("carefully", "adv.")[0]!.includes("listen carefully"));
  });

  test("1.2 SpeakSessionController invokes prior onEnd exactly once on stopAll / new playback (0 stuck buttons)", () => {
    const duckEvents: boolean[] = [];
    const ctrl = createSpeakSessionController((v) => duckEvents.push(v));
    let endedA = 0;
    let endedB = 0;

    const sessionA = ctrl.beginSession(() => { endedA += 1; });
    assert.equal(ctrl.isCurrent(sessionA.seq), true);

    // Starting session B immediately stops A and fires A's onEnd exactly once
    const sessionB = ctrl.beginSession(() => { endedB += 1; });
    assert.equal(endedA, 1, "Preempting playback A with B must fire A.onEnd immediately");
    assert.equal(sessionA.ac.signal.aborted, true);
    assert.equal(ctrl.isCurrent(sessionA.seq), false);
    assert.equal(ctrl.isCurrent(sessionB.seq), true);

    // Late finish() from stale session A is a no-op
    sessionA.finish();
    assert.equal(endedA, 1, "Stale session A finish must not double-fire onEnd");

    // Natural finish of B fires B.onEnd once; subsequent stopAll does not double-fire
    sessionB.finish();
    assert.equal(endedB, 1);
    ctrl.stopAll();
    assert.equal(endedB, 1);
    assert.ok(duckEvents.at(-1) === false);
  });

  test("1.2 SelectionManager attaches exactly 3 document listeners for 50 ClickableEnText hosts and cleans up to 0", () => {
    const listeners = new Map<string, Set<(e: Event) => void>>();
    let currentSel: { hostNode: Node; snapshot: TextSelectionSnapshot } | null = null;

    const mgr = createSelectionManager({
      doc: {
        addEventListener(type, fn) {
          if (!listeners.has(type)) listeners.set(type, new Set());
          listeners.get(type)!.add(fn);
        },
        removeEventListener(type, fn) {
          listeners.get(type)?.delete(fn);
        },
      },
      readSelection: () => currentSel,
      schedule: (fn) => { fn(); return 0 as unknown as ReturnType<typeof setTimeout>; },
      cancelSchedule: () => {},
    });

    const received: Record<number, TextSelectionSnapshot | null> = {};
    const fakeHosts = Array.from({ length: 50 }, (_, idx) => {
      const node = { id: idx, contains: (other: unknown) => other === node } as unknown as Node;
      return node;
    });
    const unsubs = fakeHosts.map((h, idx) => mgr.registerHost(h, (snap) => { received[idx] = snap; }));

    const totalListeners = () => Array.from(listeners.values()).reduce((sum, s) => sum + s.size, 0);
    assert.equal(mgr.getStats().hostCount, 50);
    assert.equal(mgr.getStats().attachedListenerCount, 3);
    assert.equal(totalListeners(), 3, "50 hosts must share exactly 3 document listeners");

    // Dispatch mouseup targeting host #17
    currentSel = { hostNode: fakeHosts[17]!, snapshot: { raw: "take care", x: 200, y: 300, anchorTop: 280 } };
    for (const fn of listeners.get("mouseup") ?? []) fn({} as Event);
    assert.equal(received[17]?.raw, "take care");
    assert.equal(received[0], undefined);

    // Mousedown outside clears active host #17
    for (const fn of listeners.get("mousedown") ?? []) fn({ target: null } as unknown as Event);
    assert.equal(received[17], null);

    // Unmount all 50 hosts -> 0 listeners remain
    for (const unsub of unsubs) unsub();
    assert.equal(mgr.getStats().hostCount, 0);
    assert.equal(mgr.getStats().attachedListenerCount, 0);
    assert.equal(totalListeners(), 0);
  });

  test("Architectural hygiene: no document.addEventListener in word-lookup.tsx, no render-body setState, all files <= 200 lines", () => {
    const wordLookupSrc = readSrc("src/components/book/word-lookup.tsx");
    assert.equal(wordLookupSrc.includes("document.addEventListener"), false, "word-lookup.tsx must use selection-manager singleton");
    assert.ok(wordLookupSrc.includes("registerSelectionHost"), "word-lookup.tsx must register with selection-manager");
    assert.equal(wordLookupSrc.includes("if (scopedKey !== scopeKey)"), false, "word-lookup.tsx must not call setState during render");

    const speakSrc = readSrc("src/lib/speak.ts");
    assert.ok(speakSrc.trimEnd().split("\n").length <= 180, "speak.ts must stay <= 180 lines");

    const phase1Files = [
      "src/lib/sentence-grammar-rules.ts",
      "src/lib/sentence-checker.ts",
      "src/components/book/lookup/inline-study-helpers.ts",
      "src/lib/speak-session.ts",
      "src/lib/speak.ts",
      "src/components/book/lookup/selection-manager.ts",
      "src/components/book/word-lookup.tsx",
      "src/components/book/lookup/sentence-check-widget.tsx",
      "src/components/book/lookup/word-note-section.tsx",
      "src/components/book/lookup/lookup-popover.tsx",
      "src/lib/word-lookup-gen2-phase1.test.ts",
    ];
    for (const rel of phase1Files) {
      const lines = readSrc(rel).trimEnd().split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines (must be <= 200)`);
    }
  });
});
