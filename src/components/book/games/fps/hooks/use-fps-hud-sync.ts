import { useEffect, useRef } from "react";
import { BASE_Z } from "../physics";
import { computeStereoPan, haptic, playCageCue, playEnemyCue, playPickupSound } from "../audio";
import type { EnemyPhase } from "../enemy";
import type { MapId, WeaponId } from "../types";
import type { GraphicsProfile } from "../prefs-storage";
import type { FpsSessionController } from "./use-fps-session";
import { useFpsQuestionTimer } from "./use-fps-question-timer";

export interface UseFpsHudSyncParams {
  session: FpsSessionController;
  mapId: MapId;
  weaponId: WeaponId;
  graphicsProfile?: GraphicsProfile;
  bloomEnabled?: boolean;
  godRaysEnabled?: boolean;
}

/**
 * همگام‌سازی رویدادهای کم‌تکرار گیم‌پلی از `SceneBridge` (پیکاپ، وضعیت دشمن، برخورد قفس/موج ضربه‌ای، اسکوپ و باف‌ها)
 * + زمان‌بندی تایمر ۲۰۰ms سؤال و هدف طلایی (`FPS v13 Phase 1` — استیت‌های پرتغییر حرکت در `useFpsDynamicHud` ایزوله شده‌اند).
 */
export function useFpsHudSync({
  session, mapId, weaponId,
  graphicsProfile = "auto", bloomEnabled = true, godRaysEnabled = true,
}: UseFpsHudSyncParams) {
  const { phase, paused, bridge, refs } = session;
  const prevEnemyPhaseRef = useRef<EnemyPhase>("off");
  const sessionRef = useRef(session);

  useEffect(() => {
    sessionRef.current = session;
  });

  useEffect(() => {
    const b = bridge.current;
    if (!b) return;
    b.userGraphicsProfile = graphicsProfile;
    b.userBloomEnabled = bloomEnabled;
    b.userGodRaysEnabled = godRaysEnabled;
  }, [bridge, graphicsProfile, bloomEnabled, godRaysEnabled]);

  useFpsQuestionTimer({ session, mapId, weaponId });

  useEffect(() => {
    if (phase !== "play" || paused) return;
    const iv = setInterval(() => {
      const s = sessionRef.current;
      const b = bridge.current;
      const now = typeof performance !== "undefined" ? performance.now() : Date.now();

      s.setScoping((prev) => (prev === b.scoping ? prev : b.scoping));
      s.setGamepadHud((prev) => (prev === b.gamepadConnected ? prev : b.gamepadConnected));

      const nextChrono = now < b.chronoUntil;
      s.setChronoHud((prev) => (prev === nextChrono ? prev : nextChrono));
      const nextCryo = now < b.cryoUntil;
      s.setCryoHud((prev) => (prev === nextCryo ? prev : nextCryo));

      if (b.pickupTriggered && b.activePickup) s.applyPickupEffect(b.activePickup.kind);

      const baseZ = BASE_Z + (1 - b.laneK) * 4.2;
      const pwz = baseZ + b.pos.z;

      const nextEP = b.enemyPhase;
      if (prevEnemyPhaseRef.current !== nextEP) {
        prevEnemyPhaseRef.current = nextEP;
        s.setEnemyPhase(nextEP);
        if (nextEP !== "off") {
          playEnemyCue(nextEP, computeStereoPan(b.enemyPos.x, b.enemyPos.z, b.pos.x, pwz, b.yaw));
        }
      }
      s.setCageEtaHud((prev) => (prev === b.cageEta ? prev : b.cageEta));
      const nextCover = nextEP !== "off" && !b.enemyHasLoS;
      s.setInCover((prev) => (prev === nextCover ? prev : nextCover));

      if (b.bossShockwaveHit) {
        b.bossShockwaveHit = false;
        if (b.aegisActive) {
          b.aegisActive = false;
          s.setAegisHud(false);
          playPickupSound("aegis");
          s.setGoldenToast("🛡️ سپر ایجیس موج ضربه‌ای رئیس را دفع کرد!");
          setTimeout(() => sessionRef.current.setGoldenToast(null), 1800);
        } else {
          const nextHearts = Math.max(0, refs.heartsRef.current - 1);
          refs.heartsRef.current = nextHearts;
          s.setHearts(nextHearts);
          haptic([70, 40, 80]);
          s.setHitMarker("miss");
          setTimeout(() => sessionRef.current.setHitMarker(null), 360);
          s.setWaveBanner("💥 موج ضربه‌ای رئیس واژه به شما اصابت کرد! (−۱ ❤ — با Space بپرید!)");
          setTimeout(() => sessionRef.current.setWaveBanner(null), 2000);
          if (nextHearts <= 0) {
            s.finishGame(refs.scoreRef.current, refs.correctRef.current, refs.shotsRef.current, refs.bestComboRef.current);
            return;
          }
        }
      }

      if (b.cageHit) {
        b.cageHit = false;
        if (b.aegisActive) {
          b.aegisActive = false;
          s.setAegisHud(false);
          playPickupSound("aegis");
          s.setGoldenToast("🛡️ سپر ایجیس برخورد قفس واژه را دفع کرد!");
          setTimeout(() => sessionRef.current.setGoldenToast(null), 1800);
          return;
        }
        const nextHearts = Math.max(0, refs.heartsRef.current - 1);
        refs.heartsRef.current = nextHearts;
        s.setHearts(nextHearts);
        playCageCue("hit", computeStereoPan(b.cagePos.x, b.cagePos.z, b.pos.x, pwz, b.yaw));
        haptic([70, 40, 90]);
        s.setHitMarker("miss");
        setTimeout(() => sessionRef.current.setHitMarker(null), 380);
        s.setWaveBanner("💥 قفس واژه برخورد کرد! −۱ ❤");
        setTimeout(() => sessionRef.current.setWaveBanner(null), 1800);
        if (nextHearts <= 0) {
          s.finishGame(refs.scoreRef.current, refs.correctRef.current, refs.shotsRef.current, refs.bestComboRef.current);
          return;
        }
      }
      if (b.cageWhiff) {
        b.cageWhiff = false;
        playCageCue("whiff", computeStereoPan(b.cagePos.x, b.cagePos.z, b.pos.x, pwz, b.yaw));
      }
    }, 150);
    return () => clearInterval(iv);
  }, [phase, paused, bridge, refs]);
}
