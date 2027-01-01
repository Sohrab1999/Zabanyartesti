import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import {
  getTeacherRecoveryPin,
  saveOwnedTeacherClass,
  setClassSession,
  useClassSession,
} from "./class-store";
import {
  deriveTeacherRecoveryPin,
  POST as recoverClassPost,
} from "@/app/api/class/recover/route";
import { POST as createClassPost } from "@/app/api/class/route";

const emptyCtx = { params: Promise.resolve({}) };

function installLocalStorageShim(): Map<string, string> {
  const map = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
  Object.defineProperty(globalThis, "localStorage", {
    value: storage,
    configurable: true,
    writable: true,
  });
  return map;
}

describe("Phase 9 — Teacher Recovery UI & Store Integration Audit", () => {
  it("1. getTeacherRecoveryPin matches backend deriveTeacherRecoveryPin identically", () => {
    const sampleKeys = [
      "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "f98e76d5-4321-4abc-9def-001122334455",
      "teacher-secret-key-99887766",
    ];
    for (const key of sampleKeys) {
      const clientPin = getTeacherRecoveryPin(key);
      const serverPin = deriveTeacherRecoveryPin(key);
      assert.equal(clientPin, serverPin);
      assert.equal(clientPin.length, 8);
      assert.match(clientPin, /^[A-Z0-9]{8}$/);
    }
    assert.equal(typeof useClassSession, "function");
  });

  it("2. setClassSession and saveOwnedTeacherClass persist recoveryPin automatically", () => {
    installLocalStorageShim();
    const teacherKey = "c4d5e6f7-1122-3344-5566-778899aabbcc";
    const expectedPin = deriveTeacherRecoveryPin(teacherKey);

    setClassSession({
      code: "654321",
      role: "teacher",
      key: teacherKey,
      name: "کلاس زبان یازدهم",
    });

    const rawSession = globalThis.localStorage.getItem("visionone:class-session");
    assert.ok(rawSession);
    const parsedSession = JSON.parse(rawSession) as { recoveryPin?: string; code: string };
    assert.equal(parsedSession.code, "654321");
    assert.equal(parsedSession.recoveryPin, expectedPin);

    const rawClasses = globalThis.localStorage.getItem("visionone:teacher-classes");
    assert.ok(rawClasses);
    const parsedClasses = JSON.parse(rawClasses) as Array<{ code: string; recoveryPin?: string }>;
    assert.equal(parsedClasses[0]?.code, "654321");
    assert.equal(parsedClasses[0]?.recoveryPin, expectedPin);

    saveOwnedTeacherClass({
      code: "112233",
      key: teacherKey,
      name: "کلاس دوم معلم",
    });
    const updatedClasses = JSON.parse(
      globalThis.localStorage.getItem("visionone:teacher-classes")!,
    ) as Array<{ code: string; recoveryPin?: string }>;
    assert.equal(updatedClasses[0]?.code, "112233");
    assert.equal(updatedClasses[0]?.recoveryPin, expectedPin);
  });

  it("3. end-to-end classroom creation -> client recoveryPin -> POST /api/class/recover succeeds", async () => {
    const createReq = new NextRequest("http://localhost:3000/api/class", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.99.1.10",
      },
      body: JSON.stringify({
        name: "کلاس تست فاز ۹",
        teacherName: "استاد محمدی",
        book: "vision-one",
      }),
    });

    const createRes = await createClassPost(createReq, emptyCtx);
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()) as {
      code: string;
      teacherKey: string;
      recoveryPin: string;
      name: string;
    };

    const uiPin = getTeacherRecoveryPin({
      key: created.teacherKey,
      recoveryPin: created.recoveryPin,
    });
    assert.equal(uiPin, created.recoveryPin);

    const recoverReq = new NextRequest("http://localhost:3000/api/class/recover", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.99.1.11",
      },
      body: JSON.stringify({
        code: created.code,
        teacherName: "استاد محمدی",
        recoveryPin: uiPin,
      }),
    });

    const recoverRes = await recoverClassPost(recoverReq, emptyCtx);
    assert.equal(recoverRes.status, 200);
    const recovered = (await recoverRes.json()) as {
      ok: boolean;
      code: string;
      teacherKey: string;
      recoveryPin: string;
    };
    assert.equal(recovered.ok, true);
    assert.equal(recovered.code, created.code);
    assert.equal(recovered.teacherKey, created.teacherKey);
    assert.equal(recovered.recoveryPin, uiPin);
  });

  it("4. enforces strict <= 200 lines limit across all Phase 9 files", () => {
    const files = [
      "src/components/book/class/teacher-recover-form.tsx",
      "src/components/book/class/class-role-forms.tsx",
      "src/components/book/class/teacher-roster-panel.tsx",
      "src/lib/class-store.ts",
    ];
    for (const rel of files) {
      const content = readFileSync(join(process.cwd(), rel), "utf8");
      const lineCount = content.split("\n").length;
      assert.ok(
        lineCount <= 200,
        `Expected ${rel} to have <= 200 lines, got ${lineCount}`,
      );
    }
  });
});
