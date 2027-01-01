import assert from "node:assert/strict";
import { test } from "node:test";
import { db } from "./db";
import { OFFLINE_QUEUE_KEY } from "./offline-queue";
import { MAX_CARDS_PER_BOOK, pushStates, setSrsAuthed, srsPullMergePush } from "./srs-sync";
import { parseCreateAssignmentBody } from "../app/api/class/_lib/assignments-service";
import { buildClassState } from "../app/api/class/_lib/state";
import { parseProgressRows } from "../app/api/import/import-parsers";
import { mergeServerAndIncomingProgress } from "../app/api/progress/route";

test("Phase 77.1 & 77.2: srs-sync enforces MAX_CARDS_PER_BOOK=6000, queues 5xx in pushStates, and normalizes book/cardKey + merges states in srsPullMergePush", async () => {
  assert.equal(MAX_CARDS_PER_BOOK, 6000);

  const store = new Map<string, string>();
  const prevWindow = (globalThis as { window?: unknown }).window;
  const prevStorage = (globalThis as { localStorage?: unknown }).localStorage;
  const prevNavigator = (globalThis as { navigator?: unknown }).navigator;
  const prevFetch = globalThis.fetch;

  const mockStorage = {
    get length() { return store.size; },
    key(i: number) { return Array.from(store.keys())[i] ?? null; },
    getItem(k: string) { return store.get(k) ?? null; },
    setItem(k: string, v: string) { store.set(k, String(v)); },
    removeItem(k: string) { store.delete(k); },
    clear() { store.clear(); },
  };

  const dispatchedEvents: string[] = [];
  Object.defineProperty(globalThis, "localStorage", { value: mockStorage, configurable: true });
  Object.defineProperty(globalThis, "navigator", { value: { onLine: true }, configurable: true });
  Object.defineProperty(globalThis, "window", {
    value: {
      localStorage: mockStorage,
      addEventListener() {},
      dispatchEvent(ev: Event) { dispatchedEvents.push(ev.type); return true; },
    },
    configurable: true,
  });

  try {
    setSrsAuthed(true);
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url === "/api/srs" && (!init?.method || init.method === "GET")) {
        return new Response(
          JSON.stringify({
            ok: true,
            states: [
              {
                book: "  GRADE-10 ",
                cardKey: "  resilient  ",
                cardType: "word",
                chapter: 1,
                ease: 2.5,
                interval: 3,
                reps: 2,
                lapses: 0,
                streak: 2,
                dueAt: new Date(Date.now() + 86400_000).toISOString(),
                lastGrade: 2,
              },
              {
                book: "vision-one",
                cardKey: "resilient",
                cardType: "word",
                chapter: 1,
                ease: 2.7,
                interval: 10,
                reps: 6,
                lapses: 1,
                streak: 5,
                dueAt: new Date(Date.now() + 172800_000).toISOString(),
                lastGrade: 2,
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }) as typeof fetch;

    const changed = await srsPullMergePush();
    assert.equal(changed, 1);
    assert.ok(dispatchedEvents.includes("visionone:game-data"));
    const savedSrs = JSON.parse(store.get("visionone:book:vision-one:srs") ?? "{}") as Record<
      string,
      { reps: number; interval: number }
    >;
    assert.equal(savedSrs.resilient?.reps, 6);
    assert.equal(savedSrs.resilient?.interval, 10);

    globalThis.fetch = (async () => new Response("Bad Gateway", { status: 502 })) as typeof fetch;
    const ok502 = await pushStates([
      {
        book: "vision-one",
        cardKey: "brave",
        cardType: "word",
        chapter: 1,
        ease: 2.5,
        interval: 4,
        reps: 3,
        lapses: 0,
        streak: 3,
        dueAt: new Date().toISOString(),
        lastGrade: 2,
      },
    ]);
    assert.equal(ok502, false);
    const queued = JSON.parse(store.get(OFFLINE_QUEUE_KEY) ?? "[]") as Array<{ url: string; method: string }>;
    assert.ok(queued.some((q) => q.url === "/api/srs" && q.method === "PUT"));
  } finally {
    setSrsAuthed(false);
    globalThis.fetch = prevFetch;
    Object.defineProperty(globalThis, "window", { value: prevWindow, configurable: true });
    Object.defineProperty(globalThis, "localStorage", { value: prevStorage, configurable: true });
    Object.defineProperty(globalThis, "navigator", { value: prevNavigator, configurable: true });
  }
});

test("Phase 78 & 79: parseProgressRows & mergeServerAndIncomingProgress filter OFFLINE_QUEUE_KEY + merge duplicates, and buildClassState / parseCreateAssignmentBody normalize inputs", async () => {
  const parsed = parseProgressRows([
    { key: "invalid:key", value: "123" },
    { key: OFFLINE_QUEUE_KEY, value: "[{\"id\":\"q1\"}]" },
    { key: "visionone:xp", value: "120" },
    { key: "visionone:xp", value: "350" },
  ]);
  assert.deepEqual(parsed, [{ key: "visionone:xp", value: "350" }]);

  const mergedProgress = mergeServerAndIncomingProgress(
    [
      { key: OFFLINE_QUEUE_KEY, value: "[{\"id\":\"old\"}]" },
      { key: "visionone:xp", value: "200" },
    ],
    [
      [OFFLINE_QUEUE_KEY, "[{\"id\":\"new\"}]"],
      ["visionone:xp", "400"],
    ],
  );
  assert.deepEqual(mergedProgress, [["visionone:xp", "400"]]);

  const assignmentCheck = parseCreateAssignmentBody({
    teacherKey: "teacher-secret-key-79",
    title: "   مرور   واژگان   درس   اول   ",
    kind: "  QUIZ ",
    questionCount: 10,
  });
  assert.equal(assignmentCheck.ok, true);
  if (assignmentCheck.ok) {
    assert.equal(assignmentCheck.data.title, "مرور واژگان درس اول");
    assert.equal(assignmentCheck.data.kind, "quiz");
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  const classroom = await db.classroom.create({
    data: {
      code,
      name: "کلاس فاز ۷۹",
      teacherName: "استاد ممیز",
      teacherKey: "teacher-key-phase79",
      book: "  GRADE-10 ",
    },
  });
  try {
    const state = await buildClassState(classroom, "teacher", classroom.teacherKey);
    assert.equal(state.classroom.book, "vision-one");
  } finally {
    await db.classroom.delete({ where: { id: classroom.id } });
  }
});
