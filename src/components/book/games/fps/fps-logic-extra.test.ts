import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  BOSS_META,
  computePhantomX,
  createBossState,
  pickBossKind,
  resolveBossShot,
  stepBossShockwave,
} from "./boss";
import { computePerkModifiers, rollPerkDraft } from "./perks";
import {
  generateChallengeCode,
  getDailyContracts,
  hashChallengeSeed,
  mulberry32,
  updateDailyContractsProgress,
} from "./contracts";
import {
  computeCombatCommendations,
  computeSkillRadar,
  scopeOf,
} from "./helpers";
import { splitWordIntoChunks } from "./questions";
import { WEAPON_SKIN_LIST, WEAPON_SKINS } from "./weapons";
import { mergeMasteryRecord } from "./prefs";
import { choosePickupKind, pickupInRange } from "./pickups";
import { pushOutOfBox } from "./physics";

describe("FPS Core Logic Verification - Part 2", () => {
  it("7. Multi-Boss Roster (Sentinel, Hydra, Phantom) & shockwave/teleport math", () => {
    assert.equal(Object.keys(BOSS_META).length, 3);
    assert.equal(pickBossKind("cyber", 2), "phantom");
    assert.equal(pickBossKind("arch", 1), "sentinel");

    const ph = computePhantomX(3.52, "phantom");
    assert.equal(ph.teleported, true);
    assert.ok([-3.8, 0, 3.8].includes(ph.x as -3.8 | 0 | 3.8));

    assert.equal(stepBossShockwave(1.1, 1.2, true, 0).hitPlayer, true);
    assert.equal(stepBossShockwave(1.1, 1.2, true, 0.8).hitPlayer, false);

    const bs = createBossState(true);
    assert.equal(resolveBossShot(bs, true), "shield-crack");
    assert.equal(resolveBossShot(bs, true), "shield-crack");
    assert.equal(resolveBossShot(bs, true), "defeat");
  });

  it("8. Roguelite Wave Perks draft & cumulative modifiers", () => {
    const draft = rollPerkDraft([], 2, 42);
    assert.equal(draft.length, 3);
    assert.notEqual(draft[0]!.id, draft[1]!.id);
    assert.notEqual(draft[1]!.id, draft[2]!.id);

    const mods = computePerkModifiers(["extended-mag", "fast-hands", "jet-boots"]);
    assert.equal(mods.magBonusRatio, 0.25);
    assert.equal(mods.reloadMult, 0.7);
    assert.equal(mods.jumpMult, 1.18);
    assert.equal(mods.dashCooldownMs, 2800);
  });

  it("9. Weapon Mastery Skins & New Exam Modes / scopeOf backward compatibility", () => {
    assert.equal(WEAPON_SKIN_LIST.length, 4);
    assert.ok(WEAPON_SKINS.imperial.metalness > 0.9);

    assert.equal(scopeOf("word-hunt", false), "fps");
    assert.equal(scopeOf("quiz-shot", true), "fps-quiz-tap");
    assert.equal(scopeOf("listening-hunt", false), "fps-listen");
    assert.equal(scopeOf("rapid-fire", false), "fps-rapid");
    assert.equal(scopeOf("sentence-chain", false), "fps-chain");

    assert.equal(scopeOf("synonym-clash", false), "fps-synonym-clash");
    assert.equal(scopeOf("spelling-sniper", true), "fps-spelling-sniper-tap");
    assert.equal(scopeOf("dialogue-reflex", false), "fps-dialogue-reflex");

    const chunks = splitWordIntoChunks("endangered");
    assert.equal(chunks.length, 3);
    assert.equal(chunks.join(""), "endangered");
  });

  it("10. Daily Tactical Contracts, Seeded PRNG Challenge Codes & 5-Axis Skill Radar", () => {
    const code = generateChallengeCode(-1, "word-hunt", "range", "TEST-SALT");
    assert.equal(code.length, 6);

    const rngA = mulberry32(hashChallengeSeed("V5A9K2"));
    const rngB = mulberry32(hashChallengeSeed("V5A9K2"));
    assert.equal(rngA(), rngB());

    const contracts = getDailyContracts("2026-11-01");
    assert.equal(contracts.length, 3);
    const prog = updateDailyContractsProgress(
      null,
      contracts,
      {
        sniperCorrect: 10,
        bestCombo: 7,
        bossDefeated: true,
        redemptionFixed: 4,
        wavesCleared: 3,
        airborneHits: 4,
      },
      "2026-11-01",
    );
    assert.equal(prog.newlyCompleted.length, 3);
    assert.ok(prog.bonusXp >= 300);

    const badges = computeCombatCommendations({
      acc: 92,
      headshots: 4,
      cagesShot: 2,
      jammersShot: 1,
      bestCombo: 7,
      redemptionCleared: 2,
      airborneHits: 3,
    });
    assert.equal(badges.length, 5);

    const radar = computeSkillRadar({
      acc: 88,
      bestCombo: 5,
      headshots: 3,
      mode: "synonym-clash",
      correctCount: 12,
      totalQuestions: 14,
    });
    assert.equal(radar.length, 5);

    const rec1 = mergeMasteryRecord(undefined, 140, "B");
    const rec2 = mergeMasteryRecord(rec1, 210, "S");
    assert.equal(rec2.bestScore, 210);
    assert.equal(rec2.bestGrade, "S");
    assert.equal(rec2.clears, 2);
  });

  it("11. pickups.ts & pushOutOfBox preserve v4.0 behavior", () => {
    assert.equal(choosePickupKind(2, 3, false, 2), null);
    assert.equal(choosePickupKind(1, 3, false, 3), "medkit");
    assert.equal(choosePickupKind(3, 3, false, 4), "aegis");
    const spec = { kind: "medkit" as const, x: 2, z: 4, until: 5000 };
    assert.equal(pickupInRange(2.4, 4.3, spec, 1000), true);
    const out = pushOutOfBox(1.2, 0, 0, 0, 1, 1, 0.5);
    assert.equal(out.hit, true);
  });
});
