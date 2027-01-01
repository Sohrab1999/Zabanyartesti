import type { Dispatch, MutableRefObject, SetStateAction } from "react";
import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import { GOLDEN_BONUS } from "../constants";
import { BASE_Z } from "../physics";
import { PICKUP_WINDOW_MS } from "../pickups";
import {
  computeStereoPan,
  haptic,
  playCageCue,
  playCryoSound,
  playGunshot,
  playHeadshotChime,
  playPickupSound,
} from "../audio";
import type { MapId, SceneBridge, WeaponId } from "../types";
import type { FpsMutableRefs } from "./fps-bridge-init";

export interface SpecialTargetContext {
  id: string;
  bridge: MutableRefObject<SceneBridge>;
  refs: FpsMutableRefs;
  mapId: MapId;
  weaponId: WeaponId;
  maxHearts: number;
  setScore: Dispatch<SetStateAction<number>>;
  setCryoHud: Dispatch<SetStateAction<boolean>>;
  setHitMarker: Dispatch<SetStateAction<"hit" | "miss" | "headshot" | null>>;
  setGoldenToast: Dispatch<SetStateAction<string | null>>;
  pushDamagePopup: (text: string, isHeadshot: boolean, isMiss: boolean) => void;
}

/**
 * پردازش شلیک به اهداف محیطی و ویژهٔ میدان نبرد
 * (قفس واژه، ریزپهپاد اخلال‌گر رادار، جعبه‌های تخریب‌پذیر، بشکهٔ کرایو، دیوار هولوگرافیک و هدف طلایی).
 */
export function resolveSpecialArenaTarget(ctx: SpecialTargetContext): boolean {
  const {
    id, bridge, refs, mapId, weaponId, maxHearts,
    setScore, setCryoHud, setHitMarker, setGoldenToast, pushDamagePopup,
  } = ctx;

  // ۱. شکار قفس واژه در هوا
  if (id === "cage") {
    if (refs.cageApiRef.current?.destroy()) {
      refs.cagesShotRef.current += 1;
      const b = bridge.current;
      const baseZ = BASE_Z + (1 - b.laneK) * 4.2;
      globalFeedbackBus.emit({ kind: "on_hit", tier: "medium", flashTone: "sky" });
      playCageCue(
        "shoot",
        computeStereoPan(b.cagePos.x, b.cagePos.z, b.pos.x, baseZ + b.pos.z, b.yaw),
      );
      haptic(25);
      setHitMarker("hit");
      setTimeout(() => setHitMarker(null), 260);
      setGoldenToast("🛡️ قفس در هوا منهدم شد!");
      setTimeout(() => setGoldenToast(null), 1400);
    }
    return true;
  }

  // ۲. شکار ریزپهپاد اخلال‌گر رادار
  if (id === "jammer") {
    if (bridge.current.jammerActive) {
      bridge.current.jammerActive = false;
      refs.jammersShotRef.current += 1;
      const nextScore = refs.scoreRef.current + 15;
      refs.scoreRef.current = nextScore;
      setScore(nextScore);
      globalFeedbackBus.emit({ kind: "on_hit", tier: "medium", scoreDelta: 15, flashTone: "sky" });
      playGunshot("correct", mapId, weaponId);
      pushDamagePopup("+15 📡 رادار آزاد شد!", true, false);
      setGoldenToast("📡 ریزپهپاد اخلال‌گر منهدم شد! رادار تاکتیکی بازگشت (+۱۵ امتیاز)");
      setTimeout(() => setGoldenToast(null), 2000);
    }
    return true;
  }

  // ۳. شلیک به جعبه‌های انرژی تخریب‌پذیر میدان
  if (id.startsWith("crate:")) {
    const crateId = id.slice(6);
    const cur = bridge.current.crateStates[crateId] ?? { hp: 2, broken: false };
    if (cur.broken) return true;
    const nextHp = cur.hp - 1;
    if (nextHp <= 0) {
      bridge.current.crateStates[crateId] = { hp: 0, broken: true };
      const nextScore = refs.scoreRef.current + 10;
      refs.scoreRef.current = nextScore;
      setScore(nextScore);
      globalFeedbackBus.emit({ kind: "on_hit", tier: "medium", scoreDelta: 10 });
      playGunshot("correct", mapId, weaponId);
      pushDamagePopup("+10 📦 جعبه شکسته شد!", true, false);
      if (!bridge.current.activePickup) {
        const now = typeof performance !== "undefined" ? performance.now() : Date.now();
        bridge.current.activePickup = {
          kind: refs.heartsRef.current < maxHearts ? "medkit" : "chrono",
          x: 0, z: 4.5, until: now + PICKUP_WINDOW_MS,
        };
      }
    } else {
      bridge.current.crateStates[crateId] = { hp: nextHp, broken: false };
      globalFeedbackBus.emit({ kind: "on_hit", tier: "small" });
      playGunshot("empty", mapId, weaponId);
      pushDamagePopup("📦 ترک برداشت!", false, false);
    }
    return true;
  }

  // ۴. شلیک به بشکهٔ انجماد کرایو
  if (id.startsWith("cryo:")) {
    const barrelId = id.slice(5);
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (now < (bridge.current.cryoBarrelCooldowns[barrelId] ?? 0)) return true;
    bridge.current.cryoBarrelCooldowns[barrelId] = now + 15000;
    bridge.current.cryoUntil = now + 4000;
    setCryoHud(true);
    globalFeedbackBus.emit({ kind: "on_combo", tier: "large", flashTone: "sky" });
    playCryoSound();
    pushDamagePopup("❄️ انجماد ۴ ثانیه‌ای!", true, false);
    setGoldenToast("❄️ بشکهٔ کرایو منفجر شد! تمام هدف‌ها و پهپاد به مدت ۴ ثانیه منجمد شدند!");
    setTimeout(() => setGoldenToast(null), 2100);
    return true;
  }

  // ۵. شلیک به کلید دیوار هولوگرافیک موقت
  if (id.startsWith("holo:")) {
    const holoId = id.slice(5);
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    bridge.current.holoCoverActiveUntil[holoId] = now + 7000;
    globalFeedbackBus.emit({ kind: "on_hit", tier: "small", flashTone: "sky" });
    playPickupSound("aegis");
    pushDamagePopup("🛡️ سپر هولوگرافیک فعال!", true, false);
    setGoldenToast("🛡️ دیوار انرژی هولوگرافیک به مدت ۷ ثانیه فعال شد (خط دید پهپاد مسدود شد)!");
    setTimeout(() => setGoldenToast(null), 2100);
    return true;
  }

  // ۶. هدف طلایی بونوس
  if (id === "golden-bonus" && bridge.current.golden) {
    const gLabel = bridge.current.golden.label;
    bridge.current.golden = null;
    if (refs.goldenHideRef.current) clearTimeout(refs.goldenHideRef.current);
    const nextScore = refs.scoreRef.current + GOLDEN_BONUS;
    refs.scoreRef.current = nextScore;
    setScore(nextScore);
    globalFeedbackBus.emit({ kind: "on_victory", tier: "large", scoreDelta: GOLDEN_BONUS, flashTone: "amber" });
    playGunshot("correct", mapId, weaponId);
    playHeadshotChime();
    haptic([25, 30, 50]);
    setHitMarker("headshot");
    setTimeout(() => setHitMarker(null), 320);
    pushDamagePopup(`+${GOLDEN_BONUS} ★ طلایی`, true, false);
    setGoldenToast(`🌟 هدف طلایی شکار شد! +${GOLDEN_BONUS} امتیاز بونوس (${gLabel})`);
    setTimeout(() => setGoldenToast(null), 1900);
    return true;
  }

  return false;
}
