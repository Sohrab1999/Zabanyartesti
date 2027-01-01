import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { db } from "./db";
import { OFFLINE_QUEUE_KEY } from "./offline-queue";
import { MAX_CARDS_PER_BOOK, pushStates, setSrsAuthed, srsPullMergePush } from "./srs-sync";
import { parseCreateAssignmentBody } from "../app/api/class/_lib/assignments-service";
import { buildClassState } from "../app/api/class/_lib/state";
import { parseProgressRows } from "../app/api/import/import-parsers";
import { mergeServerAndIncomingProgress } from "../app/api/progress/route";

test("Launch Readiness v21 (Phase 77 & 78): SRS sync 6000 cap + 5xx offline queue + book/cardKey normalization, and progress/import OFFLINE_QUEUE_KEY filtering", async () => {
  assert.equal(MAX_CARDS_PER_BOOK, 6000);

  const parsedProgress = parseProgressRows([
    { key: "other:key", value: "ignored" },
    { key: OFFLINE_QUEUE_KEY, value: "[{\"id\":\"stale\"}]" },
    { key: "visionone:game-best:vision-one", value: JSON.stringify({ wordle: 40 }) },
    { key: "visionone:game-best:vision-one", value: JSON.stringify({ wordle: 85, cloze: 60 }) },
  ]);
  assert.equal(parsedProgress.length, 1);
  assert.deepEqual(JSON.parse(parsedProgress[0]!.value), { wordle: 85, cloze: 60 });

  const mergedServer = mergeServerAndIncomingProgress(
    [{ key: OFFLINE_QUEUE_KEY, value: "[]" }],
    [
      [OFFLINE_QUEUE_KEY, "[]"],
      ["visionone:xp", "500"],
    ],
  );
  assert.deepEqual(mergedServer, [["visionone:xp", "500"]]);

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

  Object.defineProperty(globalThis, "localStorage", { value: mockStorage, configurable: true });
  Object.defineProperty(globalThis, "navigator", { value: { onLine: true }, configurable: true });
  Object.defineProperty(globalThis, "window", {
    value: {
      localStorage: mockStorage,
      addEventListener() {},
      dispatchEvent() { return true; },
    },
    configurable: true,
  });

  try {
    setSrsAuthed(true);
    globalThis.fetch = (async () => new Response("Service Unavailable", { status: 503 })) as typeof fetch;
    const ok503 = await pushStates([
      {
        book: "vision-one",
        cardKey: "endure",
        cardType: "word",
        chapter: 1,
        ease: 2.5,
        interval: 5,
        reps: 4,
        lapses: 0,
        streak: 4,
        dueAt: new Date().toISOString(),
        lastGrade: 2,
      },
    ]);
    assert.equal(ok503, false);
    const q = JSON.parse(store.get(OFFLINE_QUEUE_KEY) ?? "[]") as Array<{ url: string }>;
    assert.ok(q.some((item) => item.url === "/api/srs"));

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url === "/api/srs" && (!init?.method || init.method === "GET")) {
        return new Response(
          JSON.stringify({
            ok: true,
            states: [
              {
                book: "  VISION-ONE ",
                cardKey: "  endure  ",
                cardType: "word",
                chapter: 1,
                ease: 2.6,
                interval: 8,
                reps: 5,
                lapses: 0,
                streak: 5,
                dueAt: new Date(Date.now() + 86400_000).toISOString(),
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
  } finally {
    setSrsAuthed(false);
    globalThis.fetch = prevFetch;
    Object.defineProperty(globalThis, "window", { value: prevWindow, configurable: true });
    Object.defineProperty(globalThis, "localStorage", { value: prevStorage, configurable: true });
    Object.defineProperty(globalThis, "navigator", { value: prevNavigator, configurable: true });
  }
});

test("Launch Readiness v21 (Phase 79 & 80): buildClassState normalizes classroom.book, parseCreateAssignmentBody normalizes title/kind, and 0 files in src/ exceed 200 lines", async () => {
  const assignment = parseCreateAssignmentBody({
    teacherKey: "teacher-v21-secret",
    title: "  آزمون   پایانی   فصل   دوم  ",
    kind: "  Review ",
    lesson: 2,
  });
  assert.equal(assignment.ok, true);
  if (assignment.ok) {
    assert.equal(assignment.data.title, "آزمون پایانی فصل دوم");
    assert.equal(assignment.data.kind, "review");
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  const classroom = await db.classroom.create({
    data: {
      code,
      name: "کلاس نسخه ۲۱",
      teacherName: "معلم نسخه ۲۱",
      teacherKey: "teacher-v21-secret",
      book: "  VISION-ONE ",
    },
  });
  try {
    const state = await buildClassState(classroom, "student", "student-v21-secret");
    assert.equal(state.classroom.book, "vision-one");
  } finally {
    await db.classroom.delete({ where: { id: classroom.id } });
  }

  const srcRoot = path.join(process.cwd(), "src");
  const overLimit: string[] = [];
  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const rel = path.relative(srcRoot, full).replace(/\\/g, "/");
      if (entry.isDirectory()) {
        if (rel === "data" || rel.startsWith("data/") || rel === "components/ui" || rel.startsWith("components/ui/")) continue;
        walk(full);
      } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
        const lines = fs.readFileSync(full, "utf8").split("\n").length;
        if (lines > 200) overLimit.push(`${rel}: ${lines}`);
      }
    }
  }
  walk(srcRoot);
  assert.deepEqual(overLimit, [], `Files exceeding 200 raw lines: ${overLimit.join(", ")}`);

  const roadmap = fs.readFileSync(
    path.join(process.cwd(), "نقشه راه ها/نقشه-راه-جامع-ممیزی-محصول-معماری-و-آمادگی-لانچ.md"),
    "utf8",
  );
  const completedSection = roadmap.split("### فازهای جدید پیشِ رو")[0] ?? roadmap;
  assert.equal(/^\s*-\s*\[ \]/m.test(completedSection), false, "Expected all completed roadmap checkboxes through Phase 80 to be checked [x]");
  assert.ok(completedSection.includes("فاز ۷۷ تا ۸۰ (نسخه ۲۱)"));
});
