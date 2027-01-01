"use client";

/**
 * use-flappy-loop.ts — حلقهٔ `requestAnimationFrame` مجهز به انبارهٔ گام ثابت (`Fixed-Timestep Accumulator`),
 * فیزیک پرواز اسکیل `platformer`، اصلاح لبه (`Corner Correction`) و دوربین پارالاکس `Look-Ahead` (فاز ۳).
 */

import { useEffect, useRef } from "react";
import { speak } from "@/lib/speak";
import { faNum } from "../shared";
import { playSound } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import {
  BIRD_R, CORNER_CORRECTION_PX, FLASH_MS, FLAP_BUFFER_MS, GROUND_H, H, INVULN_MS,
  WALL_FLASH_MS, WALL_W, type FixedStepAccumulator, type FlappyWall,
} from "./types";
import {
  deriveKinematicsFromCfg, predictFlightTrajectory,
  resolveGateWithCornerCorrection, stepFixedPhysicsAccumulator,
} from "./flight-physics";
import { addCameraTrauma, createInitialFlappyCamera, updateFlappyCamera } from "./camera-parallax";
import { drawBird, drawGround, drawSky, drawTrajectoryGuide, drawWall, drawWingTrail } from "./render";
import type { useFlappySession } from "./use-flappy-session";

export type FlappySessionBag = ReturnType<typeof useFlappySession>;

export function useFlappyLoop(session: FlappySessionBag) {
  const sRef = useRef(session);
  useEffect(() => { sRef.current = session; });

  useEffect(() => {
    const s = sRef.current;
    if (session.phase !== "playing") return;
    const canvas = s.canvasRef.current, ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const rect = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr)); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    s.dimRef.current = { w: Math.round(rect.width) || 640 };
    if (s.wallsRef.current.length === 0) {
      s.wallsRef.current.push(s.makeWall(s.dimRef.current.w + 40));
      s.hudWallRef.current = s.wallsRef.current[0] ?? null;
    }

    let accumState: FixedStepAccumulator = {
      accumulator: 0, prevBird: { ...s.birdRef.current }, currBird: { ...s.birdRef.current },
    };
    let isGliding = false, bufferedFlapUntil = 0;
    let camState = createInitialFlappyCamera(), renderBird = { ...s.birdRef.current };

    const triggerFlap = (now: number) => {
      const cur = sRef.current;
      if (cur.overRef.current || cur.pausedRef.current || cur.exitAskRef.current) return;
      const kin = deriveKinematicsFromCfg(cur.cfgRef.current);
      cur.birdRef.current.vy = kin.flapVelocity;
      accumState = { ...accumState, currBird: { ...accumState.currBird, vy: kin.flapVelocity }, prevBird: { ...accumState.prevBird, vy: kin.flapVelocity } };
      bufferedFlapUntil = now + FLAP_BUFFER_MS; cur.lastFlapAtRef.current = now;
    };

    const syncHud = () => { const cur = sRef.current; cur.setScore(cur.scoreRef.current); cur.setHearts(cur.heartsRef.current); };
    const showWallQ = (wl: FlappyWall) => { const cur = sRef.current; cur.hudWallRef.current = wl; cur.setHudQ(wl.q); };

    const step = (now: number, dt: number) => {
      const cur = sRef.current, cfg = cur.cfgRef.current, kin = deriveKinematicsFromCfg(cfg), { w } = cur.dimRef.current;
      const stepRes = stepFixedPhysicsAccumulator(accumState, dt, kin, isGliding);
      accumState = stepRes.nextState;
      cur.birdRef.current.y = accumState.currBird.y; cur.birdRef.current.vy = accumState.currBird.vy;
      renderBird = stepRes.interpolatedBird;
      const baseBirdX = Math.min(w * 0.28, 190);
      camState = updateFlappyCamera(camState, dt, renderBird.y, baseBirdX, cur.speedRef.current, cfg.base, cur.comboCountRef.current);
      const birdX = Math.max(82, baseBirdX - camState.lookAheadX * 0.55), walls = cur.wallsRef.current;
      for (const wl of walls) wl.x -= cur.speedRef.current * dt;
      while (walls.length > 0 && walls[0]!.x < -WALL_W - 40) walls.shift();

      const spacing = Math.max(280, w * 0.62), lastW = walls[walls.length - 1];
      if (!lastW || lastW.x < w - spacing) {
        const nw = cur.makeWall(w + 30);
        walls.push(nw);
        if (!cur.hudWallRef.current || cur.hudWallRef.current.resolved) showWallQ(nw);
      }

      const bird = cur.birdRef.current;
      for (const wl of walls) {
        if (wl.resolved || wl.x + WALL_W / 2 > birdX) continue;
        wl.resolved = true; cur.totalRef.current += 1;
        const gateRes = resolveGateWithCornerCorrection(bird.y, wl.gaps, CORNER_CORRECTION_PX);
        if (gateRes.ok && gateRes.matchedGap !== null) {
          if (gateRes.nudged) {
            bird.y = gateRes.nudgedY;
            accumState = { ...accumState, currBird: { ...accumState.currBird, y: gateRes.nudgedY } };
            renderBird = { ...renderBird, y: gateRes.nudgedY };
            cur.setEdgeSaves((c) => c + 1);
            cur.popupsRef.current.push({ x: wl.x + WALL_W / 2, y: gateRes.nudgedY - 44, text: "✨ نجات لبه‌ای!", born: now });
          }
          const gained = cur.registerCorrect();
          cur.scoreRef.current += gained;
          cur.speedRef.current = Math.min(cfg.cap, cfg.base + cur.comboCountRef.current * cfg.step);
          wl.ok = true; wl.flashUntil = now + WALL_FLASH_MS;
          cur.popupsRef.current.push({ x: wl.x + WALL_W / 2, y: bird.y - 24, text: `+${faNum(gained)}`, born: now });
          cur.correctRef.current += 1;
          if (cur.comboCountRef.current >= 4) camState = addCameraTrauma(camState, 0.22);
          void speak(gateRes.matchedGap.text, { speed: cur.voiceSpeedRef.current });
          playSound("correct"); buzz("light");
          cur.setLiveMsg(`+${faNum(gained)} امتیاز — کمبو ×${faNum(cur.comboCountRef.current)} 🔥`);
        } else {
          if (!cur.endlessRef.current) cur.heartsRef.current -= 1;
          cur.registerMiss(); cur.speedRef.current = cfg.base;
          wl.ok = false; wl.flashUntil = now + WALL_FLASH_MS;
          cur.flashUntilRef.current = now + FLASH_MS; cur.invulnUntilRef.current = now + INVULN_MS;
          camState = addCameraTrauma(camState, 0.58);
          const word = wl.q.options[wl.q.answer]!;
          if (!cur.wrongRef.current.includes(word)) cur.wrongRef.current.push(word);
          cur.recordWrongWord(word); playSound("wrong"); buzz("error");
          cur.setLiveMsg(cur.endlessRef.current ? `دهانهٔ غلط — پاسخ درست «${word}» بود — کمبو ریست شد` : `دهانهٔ غلط — پاسخ درست «${word}» بود — یک ❤ کم شد`);
        }
        syncHud();
        if (cur.hudWallRef.current === wl) {
          const nxt = walls.find((c) => !c.resolved);
          if (nxt) showWallQ(nxt); else { cur.hudWallRef.current = null; cur.setHudQ(null); }
        }
      }

      if (bird.y + BIRD_R >= H - GROUND_H || bird.y - BIRD_R <= 0) {
        if (now >= cur.invulnUntilRef.current) {
          if (!cur.endlessRef.current) cur.heartsRef.current -= 1;
          cur.flashUntilRef.current = now + FLASH_MS; cur.invulnUntilRef.current = now + 700;
          camState = addCameraTrauma(camState, 0.48);
          syncHud(); playSound("wrong"); buzz("error");
          cur.setLiveMsg(cur.endlessRef.current ? "برخورد با زمین/سقف — ادامه بده ∞" : "برخورد با زمین/سقف — یک ❤ کم شد");
        }
        const resetVy = now <= bufferedFlapUntil ? kin.flapVelocity : 0;
        bird.y = H / 2; bird.vy = resetVy;
        accumState = { accumulator: 0, currBird: { y: H / 2, vy: resetVy }, prevBird: { y: H / 2, vy: resetVy } };
        renderBird = { y: H / 2, vy: resetVy };
      }
    };

    const draw = (c: CanvasRenderingContext2D, now: number) => {
      const cur = sRef.current, { w } = cur.dimRef.current, combo = cur.comboCountRef.current;
      const birdX = Math.max(82, Math.min(w * 0.28, 190) - camState.lookAheadX * 0.55);
      c.save(); c.translate(camState.shakeOffsetX, camState.shakeOffsetY);
      c.clearRect(-16, -16, w + 32, H + 32);
      drawSky(c, now, w, camState, combo);
      const kin = deriveKinematicsFromCfg(cur.cfgRef.current);
      drawTrajectoryGuide(c, predictFlightTrajectory(renderBird, kin, cur.speedRef.current, birdX, isGliding), combo);
      for (const wl of cur.wallsRef.current) drawWall(c, wl, now);
      drawGround(c, now, w, cur.speedRef.current); drawWingTrail(c, camState.trail);
      cur.popupsRef.current = cur.popupsRef.current.filter((p) => now - p.born < 750);
      c.textAlign = "center"; c.textBaseline = "middle";
      for (const p of cur.popupsRef.current) {
        const t = now - p.born;
        c.globalAlpha = Math.max(0, 1 - t / 750);
        c.fillStyle = p.text.includes("نجات") ? "#d97706" : "#047857";
        c.font = "800 14px system-ui, sans-serif"; c.fillText(p.text, p.x, p.y - t * 0.04); c.globalAlpha = 1;
      }
      drawBird(c, now, renderBird.y, renderBird.vy, birdX, cur.invulnUntilRef.current, cur.lastFlapAtRef.current, isGliding);
      if (now < cur.flashUntilRef.current) { c.fillStyle = "rgba(239, 68, 68, 0.16)"; c.fillRect(0, 0, w, H); }
      c.restore();
    };

    const onPointerDown = (e: PointerEvent) => { e.preventDefault(); isGliding = true; sRef.current.setGliding(true); triggerFlap(performance.now()); };
    const onPointerUp = () => { isGliding = false; sRef.current.setGliding(false); };
    const onKeyDown = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault(); isGliding = true; sRef.current.setGliding(true);
        if (!e.repeat) triggerFlap(performance.now());
      }
    };
    const onKeyUp = (e: KeyboardEvent) => { if (e.code === "Space" || e.code === "ArrowUp") { isGliding = false; sRef.current.setGliding(false); } };
    canvas.addEventListener("pointerdown", onPointerDown); window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("keydown", onKeyDown); window.addEventListener("keyup", onKeyUp);

    let raf = 0, last = performance.now(), paused = false;
    const resumeLoop = () => { paused = false; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
    const applyLoopPause = (p: boolean) => { if (p !== paused) { paused = p; if (p) cancelAnimationFrame(raf); else if (!sRef.current.overRef.current) resumeLoop(); } };
    s.loopCtlRef.current = applyLoopPause;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (sRef.current.overRef.current || paused) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now; step(now, dt); draw(ctx, now);
      if (!sRef.current.endlessRef.current && sRef.current.heartsRef.current <= 0) sRef.current.finishRef.current();
    };
    raf = requestAnimationFrame(tick);
    const onVis = () => { if (document.visibilityState === "hidden") applyLoopPause(true); else if (!sRef.current.overRef.current && !sRef.current.pausedRef.current) applyLoopPause(false); };
    const onPageshow = (e: PageTransitionEvent) => { if (e.persisted) { cancelAnimationFrame(raf); if (!sRef.current.overRef.current && !sRef.current.pausedRef.current) resumeLoop(); } };
    document.addEventListener("visibilitychange", onVis); window.addEventListener("pageshow", onPageshow);
    return () => {
      cancelAnimationFrame(raf); s.loopCtlRef.current = null;
      document.removeEventListener("visibilitychange", onVis); window.removeEventListener("pageshow", onPageshow);
      canvas.removeEventListener("pointerdown", onPointerDown); window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("keydown", onKeyDown); window.removeEventListener("keyup", onKeyUp);
    };
  }, [session.phase]);
}
