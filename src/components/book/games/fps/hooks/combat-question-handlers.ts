import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import { COMBO_CAP, COMBO_STEP, HIT_FREEZE_MS, SHOOT_BASE } from "../constants";
import { stepChain } from "../chain";
import { resolveBossShot } from "../boss";
import { PRAISES } from "../helpers";
import {
  haptic,
  playBossCue,
  playGunshot,
  playPickupSound,
  speakText,
} from "../audio";
import type { FpsQuestion, MapId, Mode as ModeId, TargetSpec, WeaponId } from "../types";
import { advanceBridgeTargetStep } from "./fps-bridge-init";
import type { FpsSessionController } from "./use-fps-session";

export interface QuestionSpecialShotContext {
  session: FpsSessionController;
  q: FpsQuestion;
  qIdx: number;
  target: TargetSpec;
  isHeadshot: boolean;
  mode: ModeId;
  mapId: MapId;
  weaponId: WeaponId;
  applyHeadshotBonus: (basePts: number) => number;
  checkAirborneAndSniper: () => void;
}

/**
 * پردازش شلیک‌های مرحله‌ای (`sentence-chain`, `spelling-sniper`)، سپرهای رئیس واژه و شلیک شارژشدهٔ اسکوپ.
 */
export function resolveQuestionSpecialShot(ctx: QuestionSpecialShotContext): boolean {
  const {
    session, q, qIdx, target, isHeadshot, mode, mapId, weaponId,
    applyHeadshotBonus, checkAirborneAndSniper,
  } = ctx;
  const { bridge, refs, qTime, advanceOrEnd, pushDamagePopup } = session;

  // ۱. منطق زنجیره‌ای («زنجیرهٔ جمله» و «اسنایپ املایی»)
  const isChainMode = mode === "sentence-chain" && Boolean(q.chainTokens);
  const isSpellMode = mode === "spelling-sniper" && Boolean(q.spellChunks);
  if (isChainMode || isSpellMode) {
    const tokens = (isChainMode ? q.chainTokens : q.spellChunks)!;
    const curStep = isChainMode ? bridge.current.chainStep : bridge.current.spellStep;
    const targetIdx = (isChainMode ? target.chainIdx : target.spellIdx) ?? -1;
    const setStep = isChainMode ? session.setChainStep : session.setSpellStep;
    const res = stepChain(tokens, curStep, targetIdx);
    if (res.kind === "ignore") return true;

    if (res.kind === "advance") {
      const nextCombo = refs.comboRef.current + 1;
      refs.comboRef.current = nextCombo;
      refs.bestComboRef.current = Math.max(refs.bestComboRef.current, nextCombo);
      bridge.current.comboCount = nextCombo;
      const bonus = Math.min(COMBO_CAP, (nextCombo - 1) * COMBO_STEP);
      advanceBridgeTargetStep(bridge.current, res.nextStep, isChainMode ? "chain" : "spell");
      setStep(res.nextStep);
      const stepPts = applyHeadshotBonus((isChainMode ? 6 : 7) + bonus);
      const nextScore = refs.scoreRef.current + stepPts;
      refs.scoreRef.current = nextScore;
      session.setScore(nextScore);
      session.setCombo(nextCombo);
      session.setBestCombo(refs.bestComboRef.current);
      globalFeedbackBus.emit({
        kind: isHeadshot ? "on_combo" : "on_correct",
        tier: isHeadshot ? "medium" : "small",
        scoreDelta: stepPts,
        comboCount: nextCombo,
      });
      playGunshot("correct", mapId, weaponId);
      haptic(25);
      session.setHitMarker(isHeadshot ? "headshot" : "hit");
      setTimeout(() => session.setHitMarker(null), 260);
      pushDamagePopup(
        isChainMode ? `+${stepPts}${isHeadshot ? " 🎯" : ""}` : `+${stepPts} [${target.label}]`,
        isHeadshot,
        false,
      );
      return true;
    }

    if (res.kind === "complete") {
      const nextCombo = refs.comboRef.current + 1;
      refs.comboRef.current = nextCombo;
      refs.bestComboRef.current = Math.max(refs.bestComboRef.current, nextCombo);
      bridge.current.comboCount = nextCombo;
      const bonus = Math.min(COMBO_CAP, (nextCombo - 1) * COMBO_STEP);
      bridge.current.locked = true;
      if (isChainMode) bridge.current.chainStep = res.nextStep;
      else bridge.current.spellStep = res.nextStep;
      setStep(res.nextStep);
      const pts = applyHeadshotBonus(SHOOT_BASE + bonus + 6);
      const nextScore = refs.scoreRef.current + pts;
      refs.scoreRef.current = nextScore;
      refs.correctRef.current += 1;
      checkAirborneAndSniper();
      globalFeedbackBus.emit({
        kind: "on_combo",
        tier: isHeadshot || nextCombo >= 3 ? "large" : "medium",
        scoreDelta: pts,
        comboCount: nextCombo,
      });
      session.setScore(nextScore);
      session.setCombo(nextCombo);
      session.setBestCombo(refs.bestComboRef.current);
      session.setCorrectCount(refs.correctRef.current);
      session.setPraise(PRAISES[(refs.correctRef.current - 1) % PRAISES.length]!);
      playGunshot("correct", mapId, weaponId);
      haptic(35);
      session.setHitMarker(isHeadshot ? "headshot" : "hit");
      setTimeout(() => session.setHitMarker(null), 320);
      pushDamagePopup(
        isChainMode ? `+${pts}${isHeadshot ? " 🎯 هدشات!" : ""}` : `+${pts} ✨ املای کامل!`,
        isHeadshot,
        false,
      );
      if (q.speakText) setTimeout(() => speakText(q.speakText!), 120);
      session.setFeedback({
        kind: "hit",
        word: isChainMode ? tokens.join(" ") : tokens.join(""),
        answer: q.prompt,
        explain: q.explain,
        points: pts,
        headshot: isHeadshot,
      });
      refs.advanceTimerRef.current = setTimeout(() => {
        advanceOrEnd(qIdx + 1, refs.heartsRef.current);
      }, HIT_FREEZE_MS);
      return true;
    }
  }

  // ۲. منطق «رئیس واژه»
  if (refs.bossStateRef.current.shields > 0) {
    const outcome = resolveBossShot(refs.bossStateRef.current, target.isCorrect);
    bridge.current.bossShields = refs.bossStateRef.current.shields;
    session.setBossShields(refs.bossStateRef.current.shields);
    if (outcome === "shield-crack") {
      const nextCombo = refs.comboRef.current + 1;
      refs.comboRef.current = nextCombo;
      refs.bestComboRef.current = Math.max(refs.bestComboRef.current, nextCombo);
      bridge.current.comboCount = nextCombo;
      const pts = applyHeadshotBonus(SHOOT_BASE + Math.min(COMBO_CAP, (nextCombo - 1) * COMBO_STEP));
      const nextScore = refs.scoreRef.current + pts;
      refs.scoreRef.current = nextScore;
      session.setScore(nextScore);
      session.setCombo(nextCombo);
      session.setBestCombo(refs.bestComboRef.current);
      globalFeedbackBus.emit({ kind: "on_combo", tier: "large", scoreDelta: pts, comboCount: nextCombo });
      playBossCue("shield-crack");
      haptic(30);
      session.setHitMarker(isHeadshot ? "headshot" : "hit");
      setTimeout(() => session.setHitMarker(null), 280);
      pushDamagePopup(`+${pts} 🛡️ سپر شکسته شد!`, isHeadshot, false);
      refs.qLeftRef.current = qTime;
      session.setQLeft(Math.ceil(qTime));
      return true;
    }
    if (outcome === "shield-deflect") playBossCue("shield-deflect");
    if (outcome === "defeat") {
      refs.bossDefeatedRef.current = true;
      session.setEmpCharges((c) => c + 1);
      globalFeedbackBus.emit({ kind: "on_victory", tier: "large", flashTone: "amber" });
      playBossCue("defeat");
    }
  }

  // ۳. شلیک شارژشده در اسکوپ (کمبو >= ۵)
  if (!target.isCorrect && bridge.current.scoping && refs.comboRef.current >= 5) {
    bridge.current.targets = bridge.current.targets.filter((t) => t.id !== target.id);
    playPickupSound("aegis");
    globalFeedbackBus.emit({ kind: "on_hit", tier: "medium", flashTone: "sky" });
    session.setHitMarker("hit");
    setTimeout(() => session.setHitMarker(null), 260);
    pushDamagePopup("⚡ سپرشکن اسکوپ!", true, false);
    session.setGoldenToast("⚡ سپرشکن اسکوپ (کمبو ۵+): هدف غلط بدون کسر قلب یا شکستن کمبو حذف شد!");
    setTimeout(() => session.setGoldenToast(null), 1900);
    return true;
  }

  return false;
}
