import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildCoalesceKey,
  buildQueueSnapshot,
  classifyOfflineQueueStatus,
  coalesceOfflineQueue,
  describeFailureReasonFa,
  describeQueueItemFa,
  extractQueueBookId,
  parseFailedStorage,
  parseQueueStorage,
  type QueueFailureItem,
  type QueueItem,
} from "../offline-queue-helpers";

test("classifyOfflineQueueStatus دسته‌بندی صحیح کدهای HTTP را انجام می‌دهد", () => {
  assert.equal(classifyOfflineQueueStatus(200), "ok");
  assert.equal(classifyOfflineQueueStatus(201), "ok");
  assert.equal(classifyOfflineQueueStatus(204), "ok");
  assert.equal(classifyOfflineQueueStatus(408), "retry");
  assert.equal(classifyOfflineQueueStatus(429), "retry");
  assert.equal(classifyOfflineQueueStatus(500), "retry");
  assert.equal(classifyOfflineQueueStatus(503), "retry");
  assert.equal(classifyOfflineQueueStatus(400), "drop");
  assert.equal(classifyOfflineQueueStatus(404), "drop");
  assert.equal(classifyOfflineQueueStatus(422), "drop");
});

test("coalesceOfflineQueue درخواست‌های تکراری PUT را برای هر کتاب ادغام می‌کند و کتاب‌های جدا را حفظ می‌کند", () => {
  let queue: QueueItem[] = [];
  queue = coalesceOfflineQueue(
    queue,
    { url: "/api/progress", method: "PUT", body: { bookId: "vision-one", words: 10 } },
    1000,
    "q1",
  );
  queue = coalesceOfflineQueue(
    queue,
    { url: "/api/progress", method: "PUT", body: { bookId: "hill-intro", words: 4 } },
    2000,
    "q2",
  );
  queue = coalesceOfflineQueue(
    queue,
    { url: "/api/progress", method: "PUT", body: { bookId: "vision-one", words: 25 } },
    3000,
    "q3",
  );

  assert.equal(queue.length, 2);
  assert.equal(queue[0]?.id, "q2");
  assert.equal((queue[0]?.body as { words: number }).words, 4);
  assert.equal(queue[1]?.id, "q3");
  assert.equal((queue[1]?.body as { words: number }).words, 25);
});

test("coalesceOfflineQueue تمام درخواست‌های POST را بدون ادغام و به ترتیب حفظ می‌کند", () => {
  let queue: QueueItem[] = [];
  queue = coalesceOfflineQueue(
    queue,
    { url: "/api/attempts", method: "POST", body: { book: "vision-one", score: 80 } },
    1000,
    "p1",
  );
  queue = coalesceOfflineQueue(
    queue,
    { url: "/api/attempts", method: "POST", body: { book: "vision-one", score: 95 } },
    2000,
    "p2",
  );
  assert.equal(queue.length, 2);
  assert.equal(queue[0]?.id, "p1");
  assert.equal(queue[1]?.id, "p2");
  assert.equal(buildCoalesceKey(queue[0]!), null);
});

test("coalesceOfflineQueue سقف MAX_ITEMS و آدرس‌های نامعتبر را کنترل می‌کند", () => {
  let queue: QueueItem[] = [];
  queue = coalesceOfflineQueue(queue, { url: "https://evil.example/api", method: "POST", body: {} }, 1, "bad");
  assert.equal(queue.length, 0);

  for (let i = 1; i <= 5; i++) {
    queue = coalesceOfflineQueue(
      queue,
      { url: "/api/attempts", method: "POST", body: { n: i } },
      i * 100,
      `a${i}`,
      3,
    );
  }
  assert.deepEqual(queue.map((q) => q.id), ["a3", "a4", "a5"]);
});

test("extractQueueBookId شناسهٔ کتاب را از body یا query استخراج می‌کند", () => {
  assert.equal(extractQueueBookId({ url: "/api/progress", body: { bookId: "vision-two" } }), "vision-two");
  assert.equal(extractQueueBookId({ url: "/api/attempts", body: { book: "hill-intro" } }), "hill-intro");
  assert.equal(extractQueueBookId({ url: "/api/srs?book=prospect-7", body: {} }), "prospect-7");
  assert.equal(extractQueueBookId({ url: "/api/survey", body: { rating: 5 } }), null);
});

test("describeQueueItemFa و describeFailureReasonFa برچسب‌های فارسی دقیق برمی‌گردانند", () => {
  assert.equal(describeQueueItemFa({ url: "/api/attempts", method: "POST", body: {} }).category, "attempt");
  assert.equal(describeQueueItemFa({ url: "/api/progress", method: "PUT", body: {} }).category, "progress");
  assert.equal(describeQueueItemFa({ url: "/api/srs?book=vision-one", method: "PUT", body: {} }).category, "srs");
  assert.equal(describeQueueItemFa({ url: "/api/notes", method: "PUT", body: {} }).category, "note");
  assert.equal(describeQueueItemFa({ url: "/api/survey", method: "POST", body: {} }).category, "survey");
  assert.equal(describeQueueItemFa({ url: "/api/suggestions", method: "POST", body: {} }).category, "suggestion");
  assert.equal(describeQueueItemFa({ url: "/api/custom", method: "POST", body: {} }).category, "other");
  assert.ok(describeFailureReasonFa(401).includes("ورود"));
  assert.ok(describeFailureReasonFa(400).includes("سازگار"));
});

test("parseQueueStorage، parseFailedStorage و buildQueueSnapshot در برابر دادهٔ خراب مقاوم‌اند", () => {
  assert.deepEqual(parseQueueStorage("{broken"), []);
  assert.deepEqual(parseFailedStorage("not-json"), []);

  const parsed = parseQueueStorage(
    JSON.stringify([
      { url: "/api/attempts", method: "POST", body: { book: "vision-one" }, at: 100 },
      { url: "bad-url", method: "GET", body: null },
    ]),
  );
  assert.equal(parsed.length, 1);

  const failed: QueueFailureItem[] = parseFailedStorage(
    JSON.stringify([{ url: "/api/attempts", method: "POST", body: { book: "vision-one" }, status: 400, failedAt: 500 }]),
  );
  assert.equal(failed.length, 1);
  assert.equal(failed[0]?.status, 400);

  const snap = buildQueueSnapshot({
    online: false,
    syncing: false,
    lastSyncedAt: 900,
    items: parsed,
    failedItems: failed,
  });
  assert.equal(snap.online, false);
  assert.equal(snap.pending, 1);
  assert.equal(snap.failedCount, 1);
  assert.equal(snap.lastSyncedAt, 900);
  assert.equal(snap.itemsSummary[0]?.bookId, "vision-one");
  assert.equal(snap.failedSummary[0]?.status, 400);
});

test("detectPwaStandalone حالت display-mode و navigator.standalone را درست تشخیص می‌دهد", async () => {
  const { detectPwaStandalone } = await import("../pwa-store");
  assert.equal(detectPwaStandalone(null), false);
  const standaloneMq = {
    matchMedia: (q: string) => ({ matches: q === "(display-mode: standalone)" }),
    navigator: {},
  } as unknown as Window;
  assert.equal(detectPwaStandalone(standaloneMq), true);
  const iosWin = {
    matchMedia: () => ({ matches: false }),
    navigator: { standalone: true },
  } as unknown as Window;
  assert.equal(detectPwaStandalone(iosWin), true);
});

