import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Q_TIME_SHOOT, Q_TIME_TAP } from "../constants";
import { WEAPONS } from "../weapons";
import { getDifficultyPreset } from "../difficulty";
import { computePerkModifiers, type PerkId, type PerkSpec } from "../perks";
import type { EnemyPhase } from "../enemy";
import type {
  BossKind,
  FeedbackState,
  FpsQuestion,
  MapId,
  Phase,
  SceneBridge,
  WeaponId,
} from "../types";
import {
  createInitialSceneBridge,
  useFpsMutableRefs,
  type DifficultyId,
  type DoneStats,
  type FloatingDamagePopup,
  type ModeId,
  type QualityLevel,
  type SkinId,
  type WrongWordEntry,
} from "./fps-bridge-init";

export interface UseFpsSessionStateParams {
  mode: ModeId;
  tapMode: boolean;
  mapId: MapId;
  weaponId: WeaponId;
  skinId: SkinId;
  quality: QualityLevel;
  difficulty: DifficultyId;
  gyroEnabled: boolean;
}

export function useFpsSessionState({
  mode,
  tapMode,
  mapId,
  weaponId,
  skinId,
  quality,
  difficulty,
  gyroEnabled,
}: UseFpsSessionStateParams) {
  const diffPreset = useMemo(() => getDifficultyPreset(difficulty), [difficulty]);
  const [phase, setPhase] = useState<Phase>("setup");
  const [paused, setPaused] = useState(false);
  const [challengeCode, setChallengeCode] = useState("");
  const [pool, setPool] = useState<FpsQuestion[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [hearts, setHearts] = useState<number>(diffPreset.hearts);
  const [correctCount, setCorrectCount] = useState(0);
  const [shotsCount, setShotsCount] = useState(0);
  const [qLeft, setQLeft] = useState(Q_TIME_SHOOT);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [hitMarker, setHitMarker] = useState<"hit" | "miss" | "headshot" | null>(null);
  const [praise, setPraise] = useState<string>("");
  const [wrongList, setWrongList] = useState<WrongWordEntry[]>([]);
  const [wave, setWave] = useState(1);
  const [waveBanner, setWaveBanner] = useState<string | null>(null);
  const [goldenToast, setGoldenToast] = useState<string | null>(null);
  const [goldenActive, setGoldenActive] = useState(false);
  const [scoping, setScoping] = useState(false);
  const [chainStep, setChainStep] = useState(0);
  const [spellStep, setSpellStep] = useState(0);
  const [enemyPhase, setEnemyPhase] = useState<EnemyPhase>("off");
  const [cageEtaHud, setCageEtaHud] = useState(0);
  const [inCover, setInCover] = useState(false);
  const [ammo, setAmmo] = useState<number>(() => WEAPONS.rifle.magSize);
  const [reloading, setReloading] = useState(false);
  const [bossShields, setBossShields] = useState(0);
  const [bossKindHud, setBossKindHud] = useState<BossKind>("sentinel");
  const [floatingPopups, setFloatingPopups] = useState<FloatingDamagePopup[]>([]);
  const [aegisHud, setAegisHud] = useState(false);
  const [chronoHud, setChronoHud] = useState(false);
  const [cryoHud, setCryoHud] = useState(false);
  const [gamepadHud, setGamepadHud] = useState(false);
  const [ownedPerks, setOwnedPerks] = useState<PerkId[]>([]);
  const [perkDraft, setPerkDraft] = useState<PerkSpec[] | null>(null);
  const [empCharges, setEmpCharges] = useState(2);
  const [empFlash, setEmpFlash] = useState(false);
  const [doneStats, setDoneStats] = useState<DoneStats>({
    headshots: 0,
    cagesShot: 0,
    jammersShot: 0,
    redemptionCleared: 0,
    airborneHits: 0,
  });

  const perkMods = useMemo(() => computePerkModifiers(ownedPerks), [ownedPerks]);
  const refs = useFpsMutableRefs(diffPreset.hearts);
  const bridge = useRef<SceneBridge>(createInitialSceneBridge());

  const enemyEffSpeed = useMemo(
    () => diffPreset.enemySpeedMult * (tapMode ? 0.5 : 1),
    [diffPreset.enemySpeedMult, tapMode],
  );

  const qTime = useMemo(() => {
    const base =
      mode === "rapid-fire"
        ? 8
        : mode === "sentence-chain" || mode === "spelling-sniper"
          ? tapMode
            ? 19
            : 16
          : tapMode
            ? Q_TIME_TAP
            : Q_TIME_SHOOT;
    return Math.max(4, Math.round((base + perkMods.qTimeBonusSec) * diffPreset.timeMult * 10) / 10);
  }, [mode, tapMode, diffPreset.timeMult, perkMods.qTimeBonusSec]);

  useEffect(() => {
    Object.assign(bridge.current, {
      mapId,
      weaponId,
      skinId,
      quality,
      gyroEnabled,
      targetSpeedMult: diffPreset.targetSpeedMult,
      enemySpeedMult: enemyEffSpeed,
      jumpMult: perkMods.jumpMult,
      dashCooldownMs: perkMods.dashCooldownMs,
      dodgeSpeedMult: perkMods.dodgeSpeedMult,
    });
  }, [mapId, weaponId, skinId, quality, gyroEnabled, diffPreset.targetSpeedMult, enemyEffSpeed, perkMods]);

  const pushDamagePopup = useCallback(
    (text: string, isHeadshot: boolean, isMiss: boolean) => {
      const id = refs.popupIdCounterRef.current++;
      setFloatingPopups((prev) => [...prev.slice(-3), { id, text, isHeadshot, isMiss }]);
      setTimeout(() => {
        setFloatingPopups((prev) => prev.filter((p) => p.id !== id));
      }, 850);
    },
    [refs.popupIdCounterRef],
  );

  return {
    diffPreset, perkMods, enemyEffSpeed, qTime, bridge, refs, pushDamagePopup,
    phase, setPhase, paused, setPaused, challengeCode, setChallengeCode,
    pool, setPool, qIdx, setQIdx, score, setScore, combo, setCombo,
    bestCombo, setBestCombo, hearts, setHearts, correctCount, setCorrectCount,
    shotsCount, setShotsCount, qLeft, setQLeft, feedback, setFeedback,
    hitMarker, setHitMarker, praise, setPraise,
    wrongList, setWrongList, wave, setWave, waveBanner, setWaveBanner,
    goldenToast, setGoldenToast, goldenActive, setGoldenActive, scoping, setScoping,
    chainStep, setChainStep, spellStep, setSpellStep, enemyPhase, setEnemyPhase,
    cageEtaHud, setCageEtaHud, inCover, setInCover, ammo, setAmmo,
    reloading, setReloading, bossShields, setBossShields, bossKindHud, setBossKindHud,
    floatingPopups, aegisHud, setAegisHud,
    chronoHud, setChronoHud, cryoHud, setCryoHud, gamepadHud, setGamepadHud,
    ownedPerks, setOwnedPerks, perkDraft, setPerkDraft, empCharges, setEmpCharges,
    empFlash, setEmpFlash, doneStats, setDoneStats,
  };
}

export type FpsSessionState = ReturnType<typeof useFpsSessionState>;
