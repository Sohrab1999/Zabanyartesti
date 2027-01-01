import { useCallback } from "react";
import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import { BASE_Z, COMBO_CAP, COMBO_STEP, HIT_FREEZE_MS, SHOOT_BASE } from "../constants";
import { choosePickupKind, PICKUP_WINDOW_MS } from "../pickups";
import { applyScenarioShotOutcome } from "../scenarios";
import { evaluateShotRangeSynergy } from "../weapon-map-synergy";
import { OVERCHARGED_SCORE_MULT } from "../active-reload";
import { WEAPONS } from "../weapons";
import { PRAISES } from "../helpers";
import {
  haptic, playGunshot, playHeadshotChime, playPickupSound, playTacticalAnnouncer,
} from "../audio";
import type { HitHandler } from "../scene/input";
import type { MapId, Mode as ModeId, WeaponId } from "../types";
import type { FpsSessionController } from "./use-fps-session";
import { resolveSpecialArenaTarget } from "./combat-target-handlers";
import { resolveQuestionSpecialShot } from "./combat-question-handlers";

export interface UseFpsCombatParams {
  session: FpsSessionController; mode: ModeId; mapId: MapId; weaponId: WeaponId;
}

export function useFpsCombat({ session, mode, mapId, weaponId }: UseFpsCombatParams) {
  const { paused, pool, qIdx, diffPreset, bridge, refs, canShoot, advanceOrEnd, pushDamagePopup } = session;
  const maxHearts = diffPreset.hearts;

  const handleCageLaunch = useCallback(() => {
    refs.cagesLaunchedRef.current += 1;
    session.setWaveBanner("⚠️ قفس واژه پرتاب شد — شلیک کن، با اسلاید از زیرش رد شو یا با Dash جاخالی بده!");
    setTimeout(() => session.setWaveBanner(null), 1600);
  }, [refs, session]);

  const handleTargetHit: HitHandler = useCallback(
    (id, isHeadshot = false) => {
      if (paused || bridge.current.locked) return;
      const q = pool[qIdx];
      if (!q) return;

      if (
        resolveSpecialArenaTarget({
          id, bridge, refs, mapId, weaponId, maxHearts,
          setScore: session.setScore, setCryoHud: session.setCryoHud,
          setHitMarker: session.setHitMarker, setGoldenToast: session.setGoldenToast, pushDamagePopup,
        })
      ) return;

      const target = bridge.current.targets.find((t) => t.id === id);
      if (!target) return;

      refs.shotsRef.current += 1;
      session.setShotsCount(refs.shotsRef.current);

      const applyHeadshotBonus = (basePts: number) => {
        if (!isHeadshot) return basePts;
        refs.headshotsCountRef.current += 1;
        playHeadshotChime();
        playTacticalAnnouncer("bullseye", mode === "listening-hunt");
        return Math.round(basePts * 1.25);
      };

      const checkAirborneAndSniper = () => {
        if (weaponId === "sniper") refs.sniperCorrectRef.current += 1;
        if (bridge.current.jumpY > 0.25 || bridge.current.scoping) refs.airborneHitsRef.current += 1;
      };

      if (
        resolveQuestionSpecialShot({
          session, q, qIdx, target, isHeadshot, mode, mapId, weaponId,
          applyHeadshotBonus, checkAirborneAndSniper,
        })
      ) return;

      const b = bridge.current;
      b.locked = true;
      const scenOutcome = applyScenarioShotOutcome(b, target.isCorrect);

      if (target.isCorrect) {
        const nextCombo = refs.comboRef.current + 1;
        refs.comboRef.current = nextCombo;
        refs.bestComboRef.current = Math.max(refs.bestComboRef.current, nextCombo);
        b.comboCount = nextCombo;

        const worldZ = BASE_Z + (1 - b.laneK) * 4.2 + b.pos.z;
        const shotDist = b.lastShotDistance || b.aimedDistanceMeters || Math.max(2, worldZ);
        const moveSpd = Math.hypot(b.vel.x, b.vel.z);
        const synergyOut = evaluateShotRangeSynergy({
          mapId, weaponId, distanceMeters: shotDist,
          playerX: b.pos.x, playerJumpY: b.jumpY, playerWorldZ: worldZ,
          isMovingFast: moveSpd > 2.2 || b.slideTimer > 0, inCaptureZone: Boolean(b.inCaptureZone),
        });
        b.weaponSynergyActive = synergyOut.synergyActive;
        if (synergyOut.medal) b.lastTacticalMedal = synergyOut.medal;
        const totalRefund = synergyOut.ammoRefund + (session.perkMods?.ammoRefundOnCorrect ?? 0);
        if (totalRefund > 0) {
          const wSpec = WEAPONS[weaponId] ?? WEAPONS.rifle;
          const nextAmmo = Math.min(wSpec.magSize + 4, refs.ammoRef.current + totalRefund);
          refs.ammoRef.current = nextAmmo; session.setAmmo(nextAmmo);
        }

        const overchargeMult = b.overchargedMag ? OVERCHARGED_SCORE_MULT : 1.0;
        b.overchargedMag = false;
        const rawPts = applyHeadshotBonus(SHOOT_BASE + Math.min(COMBO_CAP, (nextCombo - 1) * COMBO_STEP));
        const pts = Math.round(rawPts * scenOutcome.scoreMult * synergyOut.scoreMult * overchargeMult);
        const nextScore = refs.scoreRef.current + pts;
        refs.scoreRef.current = nextScore; refs.correctRef.current += 1;
        checkAirborneAndSniper();
        if (q.isRedemption) refs.redemptionFixedCountRef.current += 1;
        if (nextCombo === 6) playTacticalAnnouncer("unstoppable", mode === "listening-hunt");
        if (scenOutcome.bannerToast) {
          session.setGoldenToast(scenOutcome.bannerToast);
          setTimeout(() => session.setGoldenToast(null), 2000);
        }

        if (!b.activePickup) {
          const pkKind = choosePickupKind(refs.heartsRef.current, maxHearts, b.aegisActive, nextCombo);
          if (pkKind) {
            const now = typeof performance !== "undefined" ? performance.now() : Date.now();
            const spawnX = (Math.random() > 0.5 ? 1 : -1) * (1.8 + Math.random() * 2.2);
            b.activePickup = { kind: pkKind, x: spawnX, z: 4.5, until: now + PICKUP_WINDOW_MS };
          }
        }

        globalFeedbackBus.emit({
          kind: isHeadshot || nextCombo >= 3 ? "on_combo" : "on_correct",
          tier: isHeadshot || nextCombo >= 3 || scenOutcome.zoneControlled || synergyOut.synergyActive ? "large" : "medium",
          scoreDelta: pts, comboCount: nextCombo,
        });

        session.setScore(nextScore); session.setCombo(nextCombo);
        session.setBestCombo(refs.bestComboRef.current); session.setCorrectCount(refs.correctRef.current);
        session.setPraise(PRAISES[(refs.correctRef.current - 1) % PRAISES.length]!);
        playGunshot("correct", mapId, weaponId); haptic(35);
        session.setHitMarker(isHeadshot ? "headshot" : "hit");
        setTimeout(() => session.setHitMarker(null), 320);
        const medal = scenOutcome.zoneControlled ? " 📡x2" : scenOutcome.clutchDefusal ? " 🔥مهار!" : synergyOut.medalBadgeFa || (isHeadshot ? " 🎯 هدشات!" : "");
        pushDamagePopup(`+${pts}${medal}`, isHeadshot || scenOutcome.zoneControlled || synergyOut.synergyActive, false);
        session.setFeedback({ kind: "hit", word: target.label, answer: q.prompt, explain: q.explain, points: pts, headshot: isHeadshot });
        refs.advanceTimerRef.current = setTimeout(() => advanceOrEnd(qIdx + 1, refs.heartsRef.current), HIT_FREEZE_MS);
      } else {
        if (b.aegisActive) {
          b.aegisActive = false; session.setAegisHud(false); b.locked = false;
          playPickupSound("aegis"); globalFeedbackBus.emit({ kind: "on_hit", tier: "medium", flashTone: "sky" });
          pushDamagePopup("🛡️ سپر ایجیس خطا را دفع کرد!", false, false);
          session.setGoldenToast("🛡️ سپر محافظ ایجیس خطای شلیک را خنثی کرد (قلب کم نشد)!");
          setTimeout(() => session.setGoldenToast(null), 2000);
          return;
        }
        refs.comboRef.current = 0; b.comboCount = 0;
        const nextHearts = refs.heartsRef.current - 1;
        refs.heartsRef.current = nextHearts;
        session.setCombo(0); session.setHearts(nextHearts); session.setPraise("");
        session.setWrongList((w) => [...w, { prompt: q.prompt, correct: q.correct, picked: target.label }]);
        if (!q.isRedemption && refs.missedQueueRef.current.length < 3) refs.missedQueueRef.current.push(q);
        globalFeedbackBus.emit({ kind: "on_error", tier: "large", flashTone: "rose" });
        playGunshot("wrong", mapId, weaponId); haptic([60, 40, 80]);
        session.setHitMarker("miss"); setTimeout(() => session.setHitMarker(null), 380);
        pushDamagePopup("✗ خطا (−۱ ❤)", false, true);
        session.setFeedback({ kind: "miss", word: target.label, answer: `${q.prompt} → ${q.correct}`, explain: q.explain, points: 0 });
        refs.advanceTimerRef.current = setTimeout(() => advanceOrEnd(qIdx + 1, nextHearts), HIT_FREEZE_MS + 250);
      }
    },
    [paused, pool, qIdx, advanceOrEnd, mapId, weaponId, mode, maxHearts, bridge, refs, pushDamagePopup, session],
  );

  const handleEmptyShot = useCallback(() => {
    if (paused || bridge.current.locked) return;
    refs.shotsRef.current += 1; session.setShotsCount(refs.shotsRef.current);
    playGunshot("empty", mapId, weaponId); haptic(15);
  }, [paused, bridge, refs, mapId, weaponId, session]);

  const handleTapOptionSelect = useCallback(
    (id: string) => { if (canShoot()) handleTargetHit(id, false); },
    [canShoot, handleTargetHit],
  );

  return { handleCageLaunch, handleTargetHit, handleEmptyShot, handleTapOptionSelect };
}
