"use client";

/**
 * بازی «شوتر اول‌شخص شکار واژه» (Vision 1 — پایه دهم) — نسخهٔ نسل ۱۳ (`v13.0 Zero-Stutter 60FPS`)
 * هماهنگ‌کنندهٔ لاغر (Orchestrator) با جریان شفاف بازی و ایزوله‌سازی کامل `<Canvas>` در `FpsViewport3D`.
 */

import { useCallback, useEffect, useMemo, useRef } from "react";
import { Crosshair } from "lucide-react";
import { useBook, useBookData } from "@/lib/book-context";
import { GameShell } from "../kit/game-shell";
import type { FpsLesson as Lesson } from "./types";
import { bookDataToLessons } from "./questions";
import { FpsViewport3D, type FpsViewportHandlers } from "./scene/fps-viewport-3d";
import { SetupPanel } from "./setup-panel";
import { HudQuestionCard, HudTapStrip } from "./hud-question";
import { useFpsPrefs } from "./use-fps-prefs";
import { useFpsSession } from "./hooks/use-fps-session";
import { useFpsCombat } from "./hooks/use-fps-combat";
import { useFpsHudSync } from "./hooks/use-fps-hud-sync";
import { useFpsPointerLock } from "./hooks/use-fps-pointer-lock";
import { useFpsAudioTts } from "./hooks/use-fps-audio-tts";
import { HudBossBar, HudShellStats } from "./hud/hud-boss-bar";
import { HudPerkDraft } from "./hud/hud-perk-draft";
import { HudPauseModal } from "./hud/hud-pause-modal";
import { HudTouchControls } from "./hud/hud-touch-controls";
import { HudDoneReport } from "./hud/hud-done-report";
import { HudAimReadyOverlay } from "./hud/hud-aim-ready-overlay";
import { FpsDynamicHudLayer } from "./hud/fps-dynamic-hud-layer";
import { ScenarioHud } from "./ui/scenario-hud";
import { resolveModeActionHint, shouldShowAimReadyOverlay } from "./game-flow-state";

export function FpsGame({ lessons, bookId = "vision-one" }: { lessons: Lesson[]; bookId?: string }) {
  const lessonNumbers = useMemo(() => lessons.map((l) => l.number), [lessons]);
  const prefs = useFpsPrefs(lessonNumbers);

  const session = useFpsSession({
    lessons, bookId, lessonFilter: prefs.lessonFilter, mode: prefs.mode, tapMode: prefs.tapMode,
    mapId: prefs.mapId, weaponId: prefs.weaponId, skinId: prefs.skinId, quality: prefs.quality,
    difficulty: prefs.difficulty, survive: prefs.survive, gyroEnabled: prefs.gyroEnabled,
    dailyProgress: prefs.dailyProgress, saveDailyAndMastery: prefs.saveDailyAndMastery,
  });
  const combat = useFpsCombat({ session, mode: prefs.mode, mapId: prefs.mapId, weaponId: prefs.weaponId });
  useFpsHudSync({ session, mapId: prefs.mapId, weaponId: prefs.weaponId, graphicsProfile: prefs.graphicsProfile, bloomEnabled: prefs.bloomEnabled, godRaysEnabled: prefs.godRaysEnabled });
  const { arenaBoxRef, isFullscreen, isPointerLocked, toggleFullscreen, requestArenaPointerLock } = useFpsPointerLock({
    phase: session.phase, paused: session.paused, tapMode: prefs.tapMode, setPaused: session.setPaused,
    bridge: session.bridge, perkDraft: session.perkDraft, selectPerk: session.selectPerk,
    startReload: session.startReload, triggerEmpPulse: session.triggerEmpPulse,
    canShoot: session.canShoot, handleTargetHit: combat.handleTargetHit,
  });
  const { onSpeak } = useFpsAudioTts({
    musicEnabled: prefs.musicEnabled, phase: session.phase, paused: session.paused, combo: session.combo,
    bossShields: session.bossShields, enemyPhase: session.enemyPhase, mode: prefs.mode, pool: session.pool, qIdx: session.qIdx, mapId: prefs.mapId, bridge: session.bridge,
  });

  const viewportHandlersRef = useRef<FpsViewportHandlers>({
    onHit: combat.handleTargetHit, onEmptyShot: combat.handleEmptyShot, canShoot: session.canShoot,
    onCageLaunch: combat.handleCageLaunch, onReload: session.startReload, onEmp: session.triggerEmpPulse,
  });
  useEffect(() => {
    viewportHandlersRef.current = {
      onHit: combat.handleTargetHit, onEmptyShot: combat.handleEmptyShot, canShoot: session.canShoot,
      onCageLaunch: combat.handleCageLaunch, onReload: session.startReload, onEmp: session.triggerEmpPulse,
    };
  }, [combat.handleTargetHit, combat.handleEmptyShot, session.canShoot, combat.handleCageLaunch, session.startReload, session.triggerEmpPulse]);

  const handleEnableTapMode = useCallback(() => prefs.saveTap(true), [prefs.saveTap]);
  const handleSkipPerk = useCallback(() => session.setPerkDraft(null), [session.setPerkDraft]);

  const currentQ = session.pool[session.qIdx];
  const progressPct = session.pool.length > 0 ? Math.min(100, Math.round(((session.qIdx + 1) / session.pool.length) * 100)) : 0;
  const accuracy = session.shotsCount > 0 ? Math.round((session.correctCount / session.shotsCount) * 100) : 100;
  const magCap = session.getEffectiveMagSize(prefs.weaponId);
  const targetsKey = `${session.qIdx}:${session.pool.length}:${session.empCharges}:${session.goldenActive ? 1 : 0}`;
  const aimReadyVisible = shouldShowAimReadyOverlay({
    phase: session.phase, paused: session.paused, tapMode: prefs.tapMode,
    isPointerLocked, hasPerkDraft: Boolean(session.perkDraft && session.perkDraft.length > 0),
  });

  const scenarioSlot = useMemo(
    () => <ScenarioHud bridge={session.bridge} mapId={prefs.mapId} weaponId={prefs.weaponId} wave={session.wave} />,
    [session.bridge, prefs.mapId, prefs.weaponId, session.wave],
  );
  const topStaticHud = useMemo(() => (currentQ ? (
    <>
      <HudQuestionCard
        q={currentQ} mode={prefs.mode} chainStep={session.chainStep} spellStep={session.spellStep}
        qLeft={session.qLeft} qTotal={session.qTime} onSpeak={onSpeak}
      />
      <HudBossBar bossShields={0} bossKind={session.bossKindHud} waveBanner={session.waveBanner} goldenToast={session.goldenToast} />
    </>
  ) : null), [
    currentQ, prefs.mode, session.chainStep, session.spellStep, session.qLeft, session.qTime,
    session.bossKindHud, session.waveBanner, session.goldenToast, onSpeak,
  ]);

  return (
    <GameShell
      title="شوتر سه‌بعدی شکار واژه · نسل ۱۳"
      icon={<Crosshair className="size-5" />}
      stats={
        <HudShellStats
          score={session.score} combo={session.combo} hearts={session.hearts} maxHearts={session.diffPreset.hearts}
          phase={session.phase} qLeft={session.qLeft} mode={prefs.mode} mapId={prefs.mapId} weaponId={prefs.weaponId}
          difficultyLabel={session.diffPreset.label} survive={prefs.survive} wave={session.wave}
          isFullscreen={isFullscreen} onToggleFullscreen={toggleFullscreen}
        />
      }
      liveMsg={session.praise || session.waveBanner || session.goldenToast || ""}
      progress={session.phase === "play" ? (
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-gradient-to-l from-amber-400 to-emerald-400 transition-all duration-300" style={{ width: `${progressPct}%` }} />
        </div>
      ) : undefined}
      paused={session.paused}
      onPauseToggle={session.phase === "play" ? () => session.setPaused((p) => !p) : undefined}
      onExit={session.exitToSetup}
      exitLabel={session.phase === "setup" ? "بازنشانی" : "تنظیمات مأموریت"}
      disableShake={isFullscreen} sessionActive={session.phase === "play"}
    >
      {session.phase === "setup" && (
        <SetupPanel
          lessons={lessons} lessonFilter={prefs.lessonFilter} mode={prefs.mode} tapMode={prefs.tapMode}
          mapId={prefs.mapId} weaponId={prefs.weaponId} skinId={prefs.skinId} sens={prefs.sens} fov={prefs.fov}
          quality={prefs.quality} difficulty={prefs.difficulty} survive={prefs.survive}
          musicEnabled={prefs.musicEnabled} gyroEnabled={prefs.gyroEnabled} dailyProgress={prefs.dailyProgress}
          tacticalXp={prefs.tacticalXp} mapRecords={prefs.mapRecords} weaponRecords={prefs.weaponRecords}
          challengeCode={session.challengeCode} onChangeChallengeCode={session.setChallengeCode}
          bestScore={0} poolSize={session.previewPool.length}
          onSelectLesson={prefs.saveLesson} onSelectMode={prefs.saveMode} onSelectTap={prefs.saveTap}
          onSelectMap={prefs.saveMap} onSelectWeapon={prefs.saveWeapon} onSelectSkin={prefs.saveSkin}
          onChangeSens={prefs.saveSens} onChangeFov={prefs.saveFov} onSelectQuality={prefs.saveQuality}
          onSelectDifficulty={prefs.saveDifficulty} onSelectSurvive={prefs.saveSurvive}
          onSelectMusic={prefs.saveMusic} onSelectGyro={prefs.saveGyro} onStart={session.startGame}
          graphicsProfile={prefs.graphicsProfile} bloomEnabled={prefs.bloomEnabled} godRaysEnabled={prefs.godRaysEnabled} onSelectGraphicsProfile={prefs.saveGraphicsProfile} onSelectBloom={prefs.saveBloomEnabled} onSelectGodRays={prefs.saveGodRaysEnabled}
        />
      )}

      {session.phase === "play" && currentQ && (
        <div
          ref={arenaBoxRef}
          className={`overflow-hidden bg-slate-950 shadow-2xl select-none ${
            isFullscreen ? "fixed inset-0 z-[100] h-[100dvh] w-screen rounded-none border-0" : "relative h-[calc(100dvh-10.5rem)] min-h-[480px] max-h-[820px] w-full rounded-3xl border border-slate-700/80"
          }`}
        >
          <FpsViewport3D
            bridge={session.bridge} mapId={prefs.mapId} quality={prefs.quality} tapMode={prefs.tapMode}
            sens={prefs.sens} fov={prefs.fov} paused={session.paused} targetsKey={targetsKey}
            fireRef={session.refs.fireRef} enemyApiRef={session.refs.enemyApiRef}
            cageApiRef={session.refs.cageApiRef} handlersRef={viewportHandlersRef}
          />
          <FpsDynamicHudLayer
            phase={session.phase} paused={session.paused} bridge={session.bridge} tapMode={prefs.tapMode}
            mapId={prefs.mapId} weaponId={prefs.weaponId} survive={prefs.survive} correctCount={session.correctCount}
            isRedemption={currentQ.isRedemption} qIdx={session.qIdx} poolLength={session.pool.length} wave={session.wave}
            ownedPerksCount={session.ownedPerks.length} reloading={session.reloading} ammo={session.ammo} magCap={magCap}
            activeSynergies={session.perkMods.synergies} aegisHud={session.aegisHud} chronoHud={session.chronoHud}
            cryoHud={session.cryoHud} gamepadHud={session.gamepadHud} enemyPhase={session.enemyPhase} inCover={session.inCover}
            cageEtaHud={session.cageEtaHud} bossShields={session.bossShields} bossKindHud={session.bossKindHud}
            empCharges={session.empCharges} empFlash={session.empFlash} scoping={session.scoping} combo={session.combo}
            hitMarker={session.hitMarker} floatingPopups={session.floatingPopups} praise={session.praise}
            feedback={session.feedback} isFullscreen={isFullscreen} onTriggerEmp={session.triggerEmpPulse}
            onToggleFullscreen={toggleFullscreen} scenarioSlot={scenarioSlot} topChildren={topStaticHud} hearts={session.hearts} maxHearts={session.diffPreset.hearts}
          />
          <HudTouchControls
            tapMode={prefs.tapMode} scoping={session.scoping} setScoping={session.setScoping} bridge={session.bridge}
            fireRef={session.refs.fireRef} ammo={session.ammo} magCap={magCap} reloading={session.reloading}
            onStartReload={session.startReload} hearts={session.hearts} maxHearts={session.diffPreset.hearts}
          />
          <div className="absolute inset-x-0 bottom-0 z-20">
            <HudTapStrip options={currentQ.options} locked={Boolean(session.feedback)} tapMode={prefs.tapMode} onSelect={combat.handleTapOptionSelect} onEnableTapMode={handleEnableTapMode} />
          </div>
          <HudAimReadyOverlay visible={aimReadyVisible} questionPrompt={currentQ.prompt} actionHint={resolveModeActionHint(prefs.mode)} isFullscreen={isFullscreen} onToggleFullscreen={toggleFullscreen} onEngageAim={requestArenaPointerLock} onSwitchToTapMode={handleEnableTapMode} />
          <HudPerkDraft wave={session.wave} perkDraft={session.perkDraft} onSelectPerk={session.selectPerk} onSkipPerk={handleSkipPerk} />
          <HudPauseModal paused={session.paused} musicEnabled={prefs.musicEnabled} isFullscreen={isFullscreen} onToggleFullscreen={toggleFullscreen} onResume={() => session.setPaused(false)} onRestart={session.startGame} onToggleMusic={prefs.saveMusic} onExitSetup={session.exitToSetup} />
        </div>
      )}
      {session.phase === "done" && (
        <HudDoneReport
          score={session.score} accuracy={accuracy} bestCombo={session.bestCombo} correctCount={session.correctCount}
          poolLength={session.pool.length} wave={session.wave} survive={prefs.survive} mapId={prefs.mapId}
          weaponId={prefs.weaponId} mode={prefs.mode} challengeCode={session.challengeCode}
          doneStats={session.doneStats} wrongList={session.wrongList}
          onRestart={session.startGame} onChangeSetup={() => session.setPhase("setup")} onSpeak={onSpeak}
        />
      )}
    </GameShell>
  );
}

export function FpsShooterGame() {
  const data = useBookData();
  const { bookId } = useBook();
  const lessons = useMemo(() => bookDataToLessons(data), [data]);
  return <FpsGame lessons={lessons} bookId={bookId ?? "vision-one"} />;
}
