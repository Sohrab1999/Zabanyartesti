import { useEffect, useRef } from "react";
import {
  GOLDEN_BONUS,
  GOLDEN_EVERY_MAX,
  GOLDEN_EVERY_MIN,
  GOLDEN_FIRST_MS,
  GOLDEN_WINDOW_MS,
  HIT_FREEZE_MS,
} from "../constants";
import { haptic, playGunshot } from "../audio";
import { stepQuestionTimer } from "../hud-sync-guards";
import type { MapId, WeaponId } from "../types";
import type { FpsSessionController } from "./use-fps-session";

export interface UseFpsQuestionTimerParams {
  session: FpsSessionController;
  mapId: MapId;
  weaponId: WeaponId;
}

/**
 * مدیریت تایمر معکوس ۲۰۰ms هر سؤال (`V6-OPT-5.3`) و زمان‌بندی ظهور دوره‌ای «هدف طلایی بونوس».
 */
export function useFpsQuestionTimer({
  session,
  mapId,
  weaponId,
}: UseFpsQuestionTimerParams) {
  const { phase, paused, pool, qIdx, bridge, refs } = session;
  const sessionRef = useRef(session);

  useEffect(() => {
    sessionRef.current = session;
  });

  useEffect(() => {
    if (phase !== "play" || paused) return;
    const iv = setInterval(() => {
      if (bridge.current.locked || bridge.current.awaitingFlowHold) return;
      const s = sessionRef.current;
      const { nextRemaining, nextWholeSeconds, expired } = stepQuestionTimer(refs.qLeftRef.current, 0.2);
      refs.qLeftRef.current = nextRemaining;
      s.setQLeft((prev) => (prev === nextWholeSeconds ? prev : nextWholeSeconds));
      if (expired) {
        const q = pool[qIdx];
        if (q && !bridge.current.locked) {
          bridge.current.locked = true;
          refs.comboRef.current = 0;
          bridge.current.comboCount = 0;
          const nextHearts = refs.heartsRef.current - 1;
          refs.heartsRef.current = nextHearts;
          s.setCombo(0);
          s.setHearts(nextHearts);
          s.setPraise("");
          s.setWrongList((w) => [
            ...w,
            { prompt: q.prompt, correct: q.correct, picked: "⏱ اتمام زمان" },
          ]);
          if (!q.isRedemption && refs.missedQueueRef.current.length < 3) {
            refs.missedQueueRef.current.push(q);
          }
          playGunshot("wrong", mapId, weaponId);
          haptic([50, 40, 70]);
          s.setFeedback({
            kind: "timeout",
            word: "زمان تمام شد!",
            answer: `${q.prompt} → ${q.correct}`,
            explain: q.explain,
            points: 0,
          });
          refs.advanceTimerRef.current = setTimeout(() => {
            sessionRef.current.advanceOrEnd(qIdx + 1, nextHearts);
          }, HIT_FREEZE_MS + 250);
        }
      }
    }, 200);
    return () => clearInterval(iv);
  }, [phase, paused, pool, qIdx, mapId, weaponId, bridge, refs]);

  useEffect(() => {
    if (phase !== "play" || paused) return;
    let cancelled = false;
    const scheduleNext = (delay: number) => {
      refs.goldenTimerRef.current = setTimeout(() => {
        if (cancelled || phase !== "play") return;
        if (!bridge.current.locked && !bridge.current.golden && pool.length > 0) {
          const sample = pool[Math.floor(Math.random() * pool.length)];
          const word = sample?.correct ?? "BONUS";
          bridge.current.golden = {
            id: "golden-bonus",
            label: `★ ${word}`,
            subLabel: `+${GOLDEN_BONUS} بونوس طلایی`,
            isCorrect: true,
            laneIndex: 1,
            isGolden: true,
          };
          sessionRef.current.setGoldenActive(true);
          refs.goldenHideRef.current = setTimeout(() => {
            bridge.current.golden = null;
            sessionRef.current.setGoldenActive(false);
          }, GOLDEN_WINDOW_MS);
        }
        const nextDelay = GOLDEN_EVERY_MIN + Math.random() * (GOLDEN_EVERY_MAX - GOLDEN_EVERY_MIN);
        scheduleNext(nextDelay);
      }, delay);
    };
    scheduleNext(GOLDEN_FIRST_MS);
    return () => {
      cancelled = true;
      if (refs.goldenTimerRef.current) clearTimeout(refs.goldenTimerRef.current);
      if (refs.goldenHideRef.current) clearTimeout(refs.goldenHideRef.current);
    };
  }, [phase, paused, pool, bridge, refs]);
}
