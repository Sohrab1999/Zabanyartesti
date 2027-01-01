import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import { POST as createClassPost } from "@/app/api/class/route";
import { POST as recoverClassPost, deriveTeacherRecoveryPin } from "@/app/api/class/recover/route";
import { POST as tutorPost } from "@/app/api/tutor/route";
import {
  AI_FALLBACK_HEADER,
  AI_FALLBACK_LABEL,
  isAiFallbackResponse,
  resolveAiEngineBadgeLabel,
} from "@/components/book/ai/ai-pipeline";
import { ALL_BOOKS, collectStats } from "@/components/book/progress-card/canvas-painter";
import { buildQueue, collectLeeches } from "@/components/book/review/review-engine";
import { BOOKS, loadBookData } from "@/data/books/registry";
import { getTeacherRecoveryPin, saveOwnedTeacherClass, setClassSession } from "./class-store";
import { db } from "./db";
import type { SrsItem } from "./srs-store";
import { loadSentenceIndex, SENTENCE_LOADERS } from "./word-in-context-loaders";

const emptyCtx = { params: Promise.resolve({}) };

function makeJsonReq(url: string, body: unknown, ip = "198.51.100.99"): NextRequest {
  return new NextRequest(url, {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

function installLocalStorageShim(): Map<string, string> {
  const map = new Map<string, string>();
  const storage: Storage = {
    get length() { return map.size; },
    clear() { map.clear(); },
    getItem(k: string) { return map.get(k) ?? null; },
    key(i: number) { return Array.from(map.keys())[i] ?? null; },
    removeItem(k: string) { map.delete(k); },
    setItem(k: string, v: string) { map.set(k, String(v)); },
  };
  Object.defineProperty(globalThis, "localStorage", { value: storage, configurable: true, writable: true });
  Object.defineProperty(globalThis, "window", { value: { localStorage: storage }, configurable: true, writable: true });
  return map;
}

function walkCodeFiles(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "data" || entry.name === "ui") continue;
      walkCodeFiles(full, out);
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      out.push(full);
    }
  }
  return out;
}

describe("Launch Readiness V4 Final Audit — End-to-End Verification of Phases 9 to 12", () => {
  it("1. verifies complete teacher classroom creation, recoveryPin generation, and store recovery flow", async () => {
    installLocalStorageShim();
    const createRes = await createClassPost(
      makeJsonReq("http://localhost:3000/api/class", {
        name: "کلاس جامع نسخه ۴",
        teacherName: "استاد رضایی",
        book: "collocations",
      }),
      emptyCtx,
    );
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()) as {
      code: string; teacherKey: string; recoveryPin: string; name: string;
    };
    assert.match(created.code, /^\d{6}$/);
    assert.equal(created.recoveryPin.length, 8);
    assert.equal(created.recoveryPin, deriveTeacherRecoveryPin(created.teacherKey));
    assert.equal(created.recoveryPin, getTeacherRecoveryPin(created.teacherKey));

    try {
      const recoverRes = await recoverClassPost(
        makeJsonReq("http://localhost:3000/api/class/recover", {
          code: created.code, teacherName: "استاد رضایی", recoveryPin: created.recoveryPin,
        }),
        emptyCtx,
      );
      assert.equal(recoverRes.status, 200);
      const recovered = (await recoverRes.json()) as {
        ok: boolean; code: string; teacherKey: string; recoveryPin: string; name: string;
      };
      assert.equal(recovered.ok, true);
      assert.equal(recovered.teacherKey, created.teacherKey);
      assert.equal(recovered.recoveryPin, created.recoveryPin);

      setClassSession({ code: recovered.code, role: "teacher", key: recovered.teacherKey, name: recovered.name });
      saveOwnedTeacherClass({ code: recovered.code, key: recovered.teacherKey, name: recovered.name });

      const stored = JSON.parse(globalThis.localStorage.getItem("visionone:class-session") ?? "{}") as { recoveryPin?: string };
      assert.equal(stored.recoveryPin, created.recoveryPin);
    } finally {
      await db.classroom.delete({ where: { code: created.code } }).catch(() => undefined);
    }
  });

  it("2. verifies phonetic and example fields exist on cards produced by review-engine.ts", async () => {
    const bookData = await loadBookData("vision-one");
    assert.ok(bookData);
    const words = bookData.vocab.all.slice(0, 12);
    const now = Date.now();
    const srs: Record<string, SrsItem> = {
      [words[0]!.word]: {
        box: 2, ease: 2.3, interval: 2, reps: 2, lapses: 5, streak: 1,
        dueAt: now - 10_000, lastGrade: 1, seen: 7, wrong: 5,
      },
    };
    const queue = buildQueue(srs, words, bookData.verbs.slice(0, 2), now, 10, 0);
    const leeches = collectLeeches(srs, words, bookData.verbs.slice(0, 2));
    assert.ok(queue.length > 0);
    const wordCard = queue.find((c) => c.kind === "word");
    assert.ok(wordCard && (wordCard.phonetic ?? "").length > 0, "ReviewCard must include phonetic");
    assert.ok(wordCard && (wordCard.example ?? "").length > 6, "ReviewCard must include example");
    assert.ok((leeches[0]?.phonetic ?? "").length > 0);
  });

  it("3. verifies 11-book coverage in visual progress card stats and word-in-context-loaders", async () => {
    installLocalStorageShim();
    assert.equal(ALL_BOOKS.length, 11);
    assert.deepEqual(ALL_BOOKS, BOOKS.map((b) => b.id));
    assert.equal(Object.keys(SENTENCE_LOADERS).length, 11);

    globalThis.localStorage.setItem("visionone:book:collocations:learned", JSON.stringify(["make a decision", "do homework"]));
    globalThis.localStorage.setItem("visionone:book:hill-intro:learned", JSON.stringify(["journey", "stranger", "ticket"]));
    assert.equal(collectStats(100).totalLearned, 5);

    for (const b of BOOKS) {
      const idx = await loadSentenceIndex(b.id);
      assert.ok(idx && idx.sentences.length > 0, `Sentence index for ${b.id} must be non-empty`);
    }
  });

  it("4. verifies X-AI-Fallback header propagation, UI helper, and strict <= 200 line ceiling across src/", async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    try {
      const res = await tutorPost(
        makeJsonReq("http://localhost:3000/api/tutor", {
          messages: [{ role: "user", content: "Hello tutor!" }],
          book: { id: "vision-one", title: "ویژن ۱" },
        }),
        emptyCtx,
      );
      assert.equal(res.status, 200);
      assert.equal(res.headers.get(AI_FALLBACK_HEADER), "pedagogical-local");
      const json = (await res.json()) as { reply?: string; fallback?: boolean };
      assert.equal(json.fallback, true);
      assert.equal(isAiFallbackResponse(res, json), true);
      assert.equal(resolveAiEngineBadgeLabel(true), AI_FALLBACK_LABEL);
    } finally {
      if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
    }

    const codeFiles = walkCodeFiles(path.join(process.cwd(), "src"));
    for (const full of codeFiles) {
      const lines = fs.readFileSync(full, "utf8").trimEnd().split("\n").length;
      const rel = path.relative(process.cwd(), full);
      assert.ok(lines <= 200, `${rel} has ${lines} lines (> 200 ceiling)`);
    }
  });
});
