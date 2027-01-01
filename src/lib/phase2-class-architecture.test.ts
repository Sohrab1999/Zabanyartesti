import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  CHALLENGE_GAMES,
  challengeGameTitle,
} from "../components/book/class/use-class-challenge";
import {
  isUnionArrayKey,
  mergeProgressValue,
} from "./account-sync-merge";

describe("فاز ۲ آمادگی لانچ — ممیزی معماری کلاس مجازی و تثبیت مالکیت معلم", () => {
  it("قدم ۲-۱ و ۲-۲: هیچ فایلی در src/components/book/class/ و class-view.tsx بیش از ۲۰۰ خط نیست", () => {
    const classDir = path.resolve(process.cwd(), "src/components/book/class");
    const entries = fs.readdirSync(classDir).filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"));
    assert.ok(entries.length >= 11, "باید حداقل ۱۱ فایل ماژولار در پوشهٔ class وجود داشته باشد");

    const allFiles = [
      ...entries.map((f) => path.join("src/components/book/class", f)),
      "src/components/book/class-view.tsx",
      "src/lib/class-store.ts",
      "src/lib/class-poll.ts",
    ];

    const violations: string[] = [];
    for (const rel of allFiles) {
      const full = path.resolve(process.cwd(), rel);
      assert.ok(fs.existsSync(full), `فایل ${rel} باید وجود داشته باشد`);
      const lineCount = fs.readFileSync(full, "utf8").replace(/\n$/, "").split("\n").length;
      if (lineCount > 200) {
        violations.push(`${rel} (${lineCount} خط)`);
      }
    }

    assert.deepEqual(
      violations,
      [],
      `فایل‌های زیر از سقف ۲۰۰ خط عبور کرده‌اند:\n${violations.join("\n")}`,
    );
  });

  it("قدم ۲-۳ (الف): نگاشت بازی‌های چالش کلاس (CHALLENGE_GAMES و challengeGameTitle) کامل و دقیق است", () => {
    assert.equal(CHALLENGE_GAMES.length, 22);
    assert.equal(challengeGameTitle("memory"), "تطبیق حافظه");
    assert.equal(challengeGameTitle("speed-quiz"), "تست برقی");
    assert.equal(challengeGameTitle("fps-shooter"), "شوتر آموزشی");
    assert.equal(challengeGameTitle("unknown-custom-game"), "unknown-custom-game");
  });

  it("قدم ۲-۳ (ب): تثبیت مالکیت کلاس‌های معلم (visionone:teacher-classes) در همگام‌سازی چنددستگاهی Union می‌شود", () => {
    const key = "visionone:teacher-classes";
    assert.equal(isUnionArrayKey(key), true);

    const serverClasses = JSON.stringify([
      { code: "102030", key: "tk-server-1", name: "کلاس دهم الف", createdAt: "2026-11-09T10:00:00.000Z" },
    ]);
    const localClasses = JSON.stringify([
      { code: "405060", key: "tk-local-2", name: "کلاس یازدهم ب", createdAt: "2026-11-10T10:00:00.000Z" },
      { code: "102030", key: "tk-server-1", name: "کلاس دهم الف", createdAt: "2026-11-09T10:00:00.000Z" },
    ]);

    const mergedRaw = mergeProgressValue(key, serverClasses, localClasses);
    const merged = JSON.parse(mergedRaw) as Array<{ code: string; key: string; name: string }>;

    assert.equal(merged.length, 2, "هر دو کلاس معلم بدون تکرار کد حفظ می‌شوند");
    assert.deepEqual(
      merged.map((c) => c.code),
      ["102030", "405060"],
    );
    assert.equal(merged[0].key, "tk-server-1");
    assert.equal(merged[1].key, "tk-local-2");
  });
});
