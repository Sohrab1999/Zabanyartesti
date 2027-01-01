import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  PROFILE_DIALOG_TABS,
  PROGRESS_CARD_THEMES,
  deriveLevelProgressMeta,
  getProgressCardTheme,
  resolveProfileDisplayName,
  summarizeLocalBackupHealth,
} from "@/components/book/profile/profile-studio-helpers";

describe("User Profile, Cloud Sync, Backup & Shareable Progress Card Studio Upgrade (Phases 1 to 4)", () => {
  it("Phase 1: resolveProfileDisplayName prioritizes cloud username and falls back to local display name", () => {
    assert.equal(resolveProfileDisplayName("arash_cloud", "آرش"), "arash_cloud");
    assert.equal(resolveProfileDisplayName(null, "آرش محلی"), "آرش محلی");
    assert.equal(resolveProfileDisplayName("   ", "سارا"), "سارا");
    assert.equal(resolveProfileDisplayName(null, "  "), null);
  });

  it("Phase 1: deriveLevelProgressMeta and summarizeLocalBackupHealth compute level bar and backup summary", () => {
    const lvl = deriveLevelProgressMeta(250);
    assert.ok(lvl.level >= 1);
    assert.ok(lvl.progressPct >= 0 && lvl.progressPct <= 100);
    assert.equal(lvl.remainingXp, Math.max(0, lvl.needed - lvl.inLevel));

    const health = summarizeLocalBackupHealth(
      {
        "visionone:book:vision-one:learned": ["a", "b"],
        "visionone:book:grade-11:srs": {},
        "visionone:xp": { total: 100 },
      },
      true,
    );
    assert.equal(health.hasLocalData, true);
    assert.equal(health.totalKeys, 3);
    assert.equal(health.booksCount, 2);
    assert.ok(health.cloudCoverageLabel.includes("ابری"));
  });

  it("Phase 1 & 3: getProgressCardTheme returns valid theme palettes across emerald, midnight, and amber", () => {
    assert.equal(PROFILE_DIALOG_TABS.length, 3);
    assert.equal(PROGRESS_CARD_THEMES.length, 3);
    const midnight = getProgressCardTheme("midnight");
    assert.equal(midnight.id, "midnight");
    assert.equal(midnight.bgStart, "#0f172a");
    const amber = getProgressCardTheme("amber");
    assert.equal(amber.id, "amber");
  });

  it("Phase 2 & 3: ProfileDialogBody, ProfileProgressSummary, BackupRestorePanel, and ProgressCardGenerator wire tabs, level bar, backup summary, and local name fallback", () => {
    const dialogSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/book/profile/profile-dialog-body.tsx"),
      "utf8",
    );
    const triggerSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/book/profile/profile-trigger.tsx"),
      "utf8",
    );
    const backupSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/book/profile/backup-restore-panel.tsx"),
      "utf8",
    );
    const cardSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/book/progress-card-generator.tsx"),
      "utf8",
    );

    assert.ok(dialogSrc.includes("PROFILE_DIALOG_TABS"));
    assert.ok(dialogSrc.includes('requestView("stats")'));
    assert.ok(triggerSrc.includes("deriveLevelProgressMeta"));
    assert.ok(backupSrc.includes("summarizeLocalBackupHealth"));
    assert.ok(cardSrc.includes("resolveProfileDisplayName"));
    assert.ok(cardSrc.includes("PROGRESS_CARD_THEMES"));
  });

  it("Phase 4: All profile and progress-card studio files strictly obey the <= 200 line ceiling", () => {
    const files = [
      "src/components/book/profile/profile-studio-helpers.ts",
      "src/components/book/profile/profile-trigger.tsx",
      "src/components/book/profile/profile-dialog-body.tsx",
      "src/components/book/profile/backup-restore-panel.tsx",
      "src/components/book/progress-card/canvas-painter.ts",
      "src/components/book/progress-card-generator.tsx",
      "src/lib/profile-progress-card-upgrade.test.ts",
    ];
    for (const rel of files) {
      const lines = fs
        .readFileSync(path.join(process.cwd(), rel), "utf8")
        .split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines (> 200)`);
    }
  });
});
