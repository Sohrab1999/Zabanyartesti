import { useCallback } from "react";
import { SURVIVE_BOSS_EVERY, WAVE_MAX, WAVE_SIZE } from "../constants";
import { WEAPONS } from "../weapons";
import { createBossState, isBossQuestion, pickBossKind } from "../boss";
import { PICKUP_META, type PickupKind } from "../pickups";
import { rollPerkDraft, type PerkSpec } from "../perks";
import { evaluateActiveReloadAttempt } from "../active-reload";
import { initWaveScenarioOnBridge } from "../scenarios";
import {
  haptic, playEmpSound, playPickupSound, playReloadSound, playTacticalAnnouncer, speakText,
} from "../audio";
import type { FpsQuestion, MapId, Mode as ModeId, TargetSpec, WeaponId } from "../types";
import type { FpsSessionState } from "./use-fps-session-state";

export interface UseFpsWaveArsenalParams {
  st: FpsSessionState; mode: ModeId; mapId: MapId; weaponId: WeaponId; survive: boolean;
}

export function useFpsWaveArsenal({ st, mode, mapId, weaponId, survive }: UseFpsWaveArsenalParams) {
  const { bridge, refs, diffPreset, perkMods, enemyEffSpeed, qTime } = st;

  const getEffectiveMagSize = useCallback(
    (wId = weaponId) => Math.max(1, Math.round((WEAPONS[wId]?.magSize ?? 12) * (1 + perkMods.magBonusRatio))),
    [weaponId, perkMods.magBonusRatio],
  );

  const applyPickupEffect = useCallback(
    (kind: PickupKind) => {
      Object.assign(bridge.current, { activePickup: null, pickupTriggered: false });
      playPickupSound(kind);
      const meta = PICKUP_META[kind];
      st.setGoldenToast(`${meta.titleFa} — ${meta.descFa}`);
      setTimeout(() => st.setGoldenToast(null), 2200);
      if (kind === "medkit") {
        const nextH = Math.min(diffPreset.hearts, refs.heartsRef.current + 1);
        refs.heartsRef.current = nextH; st.setHearts(nextH);
      } else if (kind === "chrono") {
        const now = typeof performance !== "undefined" ? performance.now() : Date.now();
        bridge.current.chronoUntil = now + 5500; st.setChronoHud(true);
        const boosted = Math.min(qTime + 4, refs.qLeftRef.current + 3);
        refs.qLeftRef.current = boosted;
        const boostedSec = Math.ceil(boosted);
        st.setQLeft((prev) => (prev === boostedSec ? prev : boostedSec));
      } else if (kind === "aegis") {
        bridge.current.aegisActive = true; st.setAegisHud(true);
        playTacticalAnnouncer("aegis", mode === "listening-hunt");
      }
    },
    [bridge, refs, diffPreset.hearts, qTime, mode, st],
  );

  const loadQuestionIntoScene = useCallback(
    (q: FpsQuestion | undefined, idx: number, totalQuestions = 0) => {
      if (!q) return;
      const nextWave = Math.min(WAVE_MAX, 1 + Math.floor(idx / WAVE_SIZE));
      bridge.current.wave = nextWave;
      if (idx === 0 || idx % WAVE_SIZE === 0) initWaveScenarioOnBridge(bridge.current, nextWave, mapId);
      st.setWave((prev) => {
        if (idx > 0 && idx % WAVE_SIZE === 0 && nextWave > prev) {
          const scenSpec = initWaveScenarioOnBridge(bridge.current, nextWave, mapId);
          st.setWaveBanner(q.isRedemption ? "♻️ موج بازپس‌گیری! واژه‌های اشتباه قبلی را تثبیت کن!" : `🌊 موج ${nextWave} (${scenSpec.badge}): ${scenSpec.titleFa} — ${scenSpec.subtitleFa}`);
          setTimeout(() => st.setWaveBanner(null), 2400);
          st.setPerkDraft(rollPerkDraft(st.ownedPerks, nextWave, idx));
          if (nextWave >= 3) bridge.current.jammerActive = true;
        }
        return nextWave;
      });
      if (q.isRedemption && idx > 0) {
        st.setWaveBanner("♻️ موج بازپس‌گیری! واژه‌هایی که اشتباه زدی برگشتند!");
        setTimeout(() => st.setWaveBanner(null), 2400);
      }
      const isChain = mode === "sentence-chain" && Array.isArray(q.chainTokens);
      const isSpelling = mode === "spelling-sniper" && Array.isArray(q.spellChunks);
      let specs: TargetSpec[] = q.options.map((opt, i) => ({
        id: `opt-${i}`, label: opt, subLabel: isChain || isSpelling ? `گام ${i + 1}` : `کلید ${i + 1}`,
        isCorrect: isChain ? i === 0 : isSpelling ? i === 0 : opt === q.correct, laneIndex: i % 4,
        chainIdx: isChain ? i : undefined, spellIdx: isSpelling ? i : undefined,
        isMirage: !isChain && !isSpelling && nextWave >= 4 && opt !== q.correct && i === 1,
      }));
      if (!isChain && !isSpelling && perkMods.autoFreezeWrongCount > 0 && idx % WAVE_SIZE === 0) {
        const wrong = specs.find((t) => !t.isCorrect);
        if (wrong) specs = specs.filter((t) => t.id !== wrong.id);
      }
      Object.assign(bridge.current, { targets: specs, screenHints: [], locked: false, chainStep: 0, spellStep: 0 });
      st.setChainStep(0); st.setSpellStep(0);

      const finalBoss = survive ? idx > 0 && idx % (WAVE_SIZE * SURVIVE_BOSS_EVERY) === 0 : isBossQuestion(idx, totalQuestions);
      const nextBoss = createBossState(finalBoss);
      refs.bossStateRef.current = nextBoss;
      Object.assign(bridge.current, { bossActive: finalBoss, bossShields: nextBoss.shields, bossShieldHitRipple: 0 });
      if (finalBoss) {
        const bKind = pickBossKind(mapId, nextWave);
        bridge.current.bossKind = bKind; st.setBossKindHud(bKind);
        playTacticalAnnouncer("boss", mode === "listening-hunt");
      }
      st.setBossShields(nextBoss.shields);
      refs.enemyApiRef.current?.reset(nextWave, enemyEffSpeed);
      st.setEnemyPhase(bridge.current.enemyPhase);
      refs.qLeftRef.current = qTime; st.setQLeft(Math.ceil(qTime)); st.setFeedback(null);
      if (q.speakText && (mode === "listening-hunt" || mode === "word-hunt" || mode === "dialogue-reflex")) {
        setTimeout(() => speakText(q.speakText!), 180);
      }
    },
    [bridge, refs, mode, qTime, enemyEffSpeed, survive, mapId, perkMods.autoFreezeWrongCount, st],
  );

  const selectPerk = useCallback(
    (perk: PerkSpec) => {
      st.setPerkDraft(null);
      st.setOwnedPerks((prev) => (prev.includes(perk.id) ? prev : [...prev, perk.id]));
      playPickupSound("aegis");
      st.setGoldenToast(`✨ کارت ارتقا فعال شد: ${perk.titleFa} (${perk.descFa})`);
      setTimeout(() => st.setGoldenToast(null), 2400);
      if (perk.id === "nano-armor") {
        if (!bridge.current.aegisActive) {
          bridge.current.aegisActive = true;
          st.setAegisHud(true);
        } else {
          const nextH = Math.min(diffPreset.hearts, refs.heartsRef.current + 1);
          refs.heartsRef.current = nextH;
          st.setHearts(nextH);
        }
      } else if (perk.id === "extended-mag") {
        const nextCap = Math.ceil((WEAPONS[weaponId]?.magSize ?? 12) * 1.25);
        refs.ammoRef.current = nextCap;
        st.setAmmo(nextCap);
      }
    },
    [bridge, refs, diffPreset.hearts, weaponId, st],
  );

  const triggerEmpPulse = useCallback(() => {
    if (st.phase !== "play" || st.paused || bridge.current.locked || st.empCharges <= 0) return;
    const wrongTargets = bridge.current.targets.filter((t) => !t.isCorrect && !t.isGolden);
    if (wrongTargets.length === 0) return;
    const toRemoveIds = new Set(wrongTargets.slice(0, 2).map((t) => t.id));
    bridge.current.targets = bridge.current.targets.filter((t) => !toRemoveIds.has(t.id));
    st.setEmpCharges((c) => Math.max(0, c - 1));
    st.setEmpFlash(true);
    setTimeout(() => st.setEmpFlash(false), 320);
    playEmpSound(); playTacticalAnnouncer("emp", mode === "listening-hunt"); haptic([35, 30, 50]);
    st.setGoldenToast("⚡ پالس EMP 50/50: دو گزینهٔ فریبنده از میدان حذف شدند!");
    setTimeout(() => st.setGoldenToast(null), 1900);
  }, [bridge, mode, st]);

  const startReload = useCallback(() => {
    if (st.phase !== "play" || st.paused) return;
    const cap = getEffectiveMagSize(weaponId);
    const nowMs = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (refs.reloadingRef.current) {
      const attempt = evaluateActiveReloadAttempt({
        reloading: true, alreadyChecked: Boolean(bridge.current.activeReloadChecked),
        nowMs, reloadStartedAtMs: bridge.current.reloadStartedAtMs ?? 0, reloadDurationMs: bridge.current.reloadDurationMs ?? 0,
      });
      bridge.current.activeReloadChecked = true;
      if (attempt.instantComplete) {
        if (refs.reloadTimerRef.current) clearTimeout(refs.reloadTimerRef.current);
        refs.reloadTimerRef.current = null; refs.ammoRef.current = cap; refs.reloadingRef.current = false;
        Object.assign(bridge.current, { reloadAnim: 0, overchargedMag: true });
        st.setAmmo(cap); st.setReloading(false); playPickupSound("aegis");
        st.setGoldenToast("⚡ تعویض خشاب طلایی (Active Reload)! خشاب اورشارژ فعال شد (+۲۵٪ امتیاز)");
        setTimeout(() => st.setGoldenToast(null), 1900);
      }
      return;
    }
    const w = WEAPONS[weaponId] ?? WEAPONS.rifle;
    if (refs.ammoRef.current >= cap) return;
    refs.reloadingRef.current = true; st.setReloading(true);
    const effReloadMs = Math.max(240, Math.round(w.reloadMs * perkMods.reloadMult * (bridge.current.inCaptureZone ? 0.55 : 1.0)));
    Object.assign(bridge.current, { reloadAnim: effReloadMs / 1000, reloadStartedAtMs: nowMs, reloadDurationMs: effReloadMs, activeReloadChecked: false });
    playReloadSound("reload");
    if (refs.reloadTimerRef.current) clearTimeout(refs.reloadTimerRef.current);
    refs.reloadTimerRef.current = setTimeout(() => {
      refs.reloadTimerRef.current = null; refs.ammoRef.current = cap; refs.reloadingRef.current = false;
      bridge.current.reloadAnim = 0; st.setAmmo(cap); st.setReloading(false);
    }, effReloadMs);
  }, [weaponId, getEffectiveMagSize, perkMods.reloadMult, bridge, refs, st]);

  const canShoot = useCallback((): boolean => {
    const now = performance.now();
    const w = WEAPONS[weaponId] ?? WEAPONS.rifle;
    if (now - refs.lastShotAtRef.current < w.cooldown || refs.reloadingRef.current) return false;
    if (refs.ammoRef.current <= 0) {
      playReloadSound("empty"); startReload(); return false;
    }
    refs.lastShotAtRef.current = now;
    const next = refs.ammoRef.current - 1;
    refs.ammoRef.current = next; st.setAmmo(next);
    if (next === 0) startReload();
    return true;
  }, [weaponId, startReload, refs, st]);

  return {
    getEffectiveMagSize, applyPickupEffect, loadQuestionIntoScene,
    selectPerk, triggerEmpPulse, startReload, canShoot,
  };
}
