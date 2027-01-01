import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { faNum, fmtTime, shuffle } from "./utils";
import { createPersistedStore } from "./persisted-store";
import { setActiveBookId } from "./book-storage";

class MemoryStorage implements Storage {
  private map = new Map<string, string>();
  get length(): number {
    return this.map.size;
  }
  clear(): void {
    this.map.clear();
  }
  getItem(key: string): string | null {
    return this.map.has(key) ? this.map.get(key)! : null;
  }
  key(index: number): string | null {
    return Array.from(this.map.keys())[index] ?? null;
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
  setItem(key: string, value: string): void {
    this.map.set(key, String(value));
  }
}

class MockWindow extends EventTarget {}

const mockStorage = new MemoryStorage();
const mockWindow = new MockWindow();

Object.defineProperty(globalThis, "localStorage", {
  value: mockStorage,
  configurable: true,
  writable: true,
});

Object.defineProperty(globalThis, "window", {
  value: mockWindow,
  configurable: true,
  writable: true,
});

describe("utils — faNum, fmtTime, and Fisher–Yates shuffle", () => {
  it("formats Persian digits and time strings accurately", () => {
    assert.equal(faNum(0), "۰");
    assert.equal(faNum(125), "۱۲۵");
    assert.equal(faNum(NaN), "۰");
    assert.equal(faNum("درس ۱"), "درس ۱");
    assert.equal(fmtTime(65), "۱:۰۵");
  });

  it("shuffles without mutating input and preserves all elements", () => {
    const input = Object.freeze([10, 20, 30, 40, 50]);
    const out = shuffle(input);
    assert.notEqual(out, input);
    assert.deepEqual([...out].sort((a, b) => a - b), [10, 20, 30, 40, 50]);
  });

  it("produces deterministic output when given a seeded RNG and uniform distribution overall", () => {
    let seed = 42;
    const rng = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    const first = shuffle(["a", "b", "c", "d", "e"], rng);
    seed = 42;
    const second = shuffle(["a", "b", "c", "d", "e"], rng);
    assert.deepEqual(first, second);

    const counts = new Map<string, number>();
    for (let i = 0; i < 6000; i++) {
      const key = shuffle([1, 2, 3]).join(",");
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    assert.equal(counts.size, 6);
    for (const c of counts.values()) {
      assert.ok(c > 800 && c < 1200, `Expected uniform count near 1000, got ${c}`);
    }
  });
});

describe("createPersistedStore — global & book-scoped persistence", () => {
  beforeEach(() => {
    mockStorage.clear();
  });

  it("persists global keys, notifies subscribers, and removes key when serialized to null", () => {
    const store = createPersistedStore<string>({
      key: "visionone:name",
      initial: "",
      parse: (raw) => raw,
      serialize: (val) => (val ? val : null),
    });

    let notifications = 0;
    const unsub = store.subscribe(() => {
      notifications++;
    });

    assert.equal(store.get(), "");
    store.set("علی");
    assert.equal(store.get(), "علی");
    assert.equal(mockStorage.getItem("visionone:name"), "علی");
    assert.equal(notifications, 1);

    store.set("");
    assert.equal(store.get(), "");
    assert.equal(mockStorage.getItem("visionone:name"), null);
    assert.equal(notifications, 2);

    unsub();
  });

  it("recovers gracefully from corrupted JSON and invalidates cache on window storage event", () => {
    mockStorage.setItem("visionone:streak", "{broken-json");
    const store = createPersistedStore<{ count: number }>({
      key: "visionone:streak",
      initial: { count: 0 },
    });

    assert.deepEqual(store.get(), { count: 0 });

    let fired = 0;
    const unsub = store.subscribe(() => {
      fired++;
    });

    mockStorage.setItem("visionone:streak", JSON.stringify({ count: 9 }));
    mockWindow.dispatchEvent(new Event("storage"));

    assert.equal(fired, 1);
    assert.deepEqual(store.get(), { count: 9 });
    unsub();
  });

  it("supports book-scoped keys, legacy visionone:<name> migration, and book switch reset", () => {
    setActiveBookId("vision-one");
    mockStorage.setItem("visionone:starred", JSON.stringify(["apple", "book"]));

    const starredStore = createPersistedStore<string[]>({
      key: "starred",
      scope: "book",
      initial: [],
    });

    // Migrates legacy key `visionone:starred` -> `visionone:book:vision-one:starred`
    assert.deepEqual(starredStore.get(), ["apple", "book"]);
    assert.equal(
      mockStorage.getItem("visionone:book:vision-one:starred"),
      JSON.stringify(["apple", "book"]),
    );

    // Switching active book isolates data and resets cache
    setActiveBookId("grade-11");
    assert.deepEqual(starredStore.get(), []);
    starredStore.set(["planet"]);
    assert.equal(
      mockStorage.getItem("visionone:book:grade-11:starred"),
      JSON.stringify(["planet"]),
    );

    setActiveBookId("vision-one");
    assert.deepEqual(starredStore.get(), ["apple", "book"]);
  });
});
