import assert from "node:assert/strict";
import test from "node:test";

import {
  clearViewIntent,
  consumeViewIntent,
  peekViewIntent,
  setViewIntent,
} from "./view-intent";

test("Phase 2.1: view-intent enforces view isolation, monotonic nonce, and one-shot consumption", () => {
  clearViewIntent();
  assert.equal(peekViewIntent(), null);

  const first = setViewIntent({ view: "quiz", action: "daily" });
  assert.equal(first.view, "quiz");
  assert.equal(first.action, "daily");
  assert.ok(first.nonce >= 1);

  // Consuming a different view does NOT clear the pending quiz intent
  assert.equal(consumeViewIntent("rewards"), null);
  assert.equal(consumeViewIntent("class"), null);
  assert.equal(peekViewIntent()?.nonce, first.nonce);

  // Consuming the matching view returns it once and clears storage
  const consumed = consumeViewIntent("quiz");
  assert.deepEqual(consumed, first);
  assert.equal(peekViewIntent(), null);
  assert.equal(consumeViewIntent("quiz"), null);

  // Repeated intents increment nonce monotonically
  const second = setViewIntent({ view: "rewards", section: "missions" });
  const third = setViewIntent({ view: "class", section: "live" });
  assert.ok(second.nonce > first.nonce);
  assert.ok(third.nonce > second.nonce);
  assert.deepEqual(consumeViewIntent("class"), third);
  assert.equal(peekViewIntent(), null);
});
