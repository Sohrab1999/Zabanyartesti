import { useCallback, useEffect, useRef, useState, type Dispatch, type MutableRefObject, type SetStateAction } from "react";
import type { PerkSpec } from "../perks";
import type { Phase, SceneBridge } from "../types";
import type { HitHandler } from "../scene/input";
import { stopAdaptiveMusic } from "../audio";
import { shouldAutoPauseOnVisibilityChange } from "../scene/adaptive-fps-governor-logic";
import { shouldHoldQuestionTimer } from "../game-flow-state";

export interface UseFpsPointerLockParams {
  phase: Phase;
  paused: boolean;
  tapMode: boolean;
  setPaused: Dispatch<SetStateAction<boolean>>;
  bridge: MutableRefObject<SceneBridge>;
  perkDraft: PerkSpec[] | null;
  selectPerk: (perk: PerkSpec) => void;
  startReload: () => void;
  triggerEmpPulse: () => void;
  canShoot: () => boolean;
  handleTargetHit: HitHandler;
}

export function releasePointerLock(): void {
  if (typeof document !== "undefined" && document.pointerLockElement) {
    document.exitPointerLock?.();
  }
}

/**
 * مدیریت چرخهٔ حیات PointerLock، همگام‌سازی `awaitingFlowHold` (توقف ایمن تایمر تا قفل ماوس یا انتخاب ارتقا)،
 * توقف خودکار هنگام مخفی شدن تب (`V6-OPT-7.2`)، تمام‌صفحه و میانبرهای کیبورد میدان نبرد.
 */
type WebkitDoc = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> | void };
type WebkitEl = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };

function getNativeFsEl(): Element | null {
  if (typeof document === "undefined") return null;
  return document.fullscreenElement ?? (document as WebkitDoc).webkitFullscreenElement ?? null;
}

export function useFpsPointerLock({
  phase,
  paused,
  tapMode,
  setPaused,
  bridge,
  perkDraft,
  selectPerk,
  startReload,
  triggerEmpPulse,
  canShoot,
  handleTargetHit,
}: UseFpsPointerLockParams) {
  const arenaBoxRef = useRef<HTMLDivElement | null>(null);
  const [nativeFs, setNativeFs] = useState(false);
  const [viewportFs, setViewportFs] = useState(false);
  const [prevPhase, setPrevPhase] = useState(phase);
  const [isPointerLocked, setIsPointerLocked] = useState(false);
  if (phase !== prevPhase) {
    setPrevPhase(phase);
    if (phase !== "play" && viewportFs) setViewportFs(false);
  }
  const hasPerkDraft = Boolean(perkDraft && perkDraft.length > 0);
  const isFullscreen = phase === "play" && (nativeFs || viewportFs);

  const toggleFullscreen = useCallback(async () => {
    if (typeof document === "undefined") return;
    if (getNativeFsEl() || viewportFs) {
      setViewportFs(false);
      try {
        const wDoc = document as WebkitDoc;
        if (document.fullscreenElement) await document.exitFullscreen?.();
        else if (wDoc.webkitFullscreenElement) await wDoc.webkitExitFullscreen?.();
      } catch { /* ignore */ }
      return;
    }
    const el = arenaBoxRef.current as WebkitEl | null;
    if (!el) { setViewportFs(true); return; }
    try {
      if (typeof el.requestFullscreen === "function") await el.requestFullscreen();
      else if (typeof el.webkitRequestFullscreen === "function") await el.webkitRequestFullscreen();
      else { setViewportFs(true); return; }
      if (!getNativeFsEl()) setViewportFs(true);
    } catch {
      setViewportFs(true);
    }
  }, [viewportFs]);

  const requestArenaPointerLock = useCallback(() => {
    const canvas = arenaBoxRef.current?.querySelector("canvas");
    if (canvas && typeof canvas.requestPointerLock === "function") {
      try { canvas.requestPointerLock(); } catch { /* ignore */ }
    }
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const onFsChange = () => {
      const active = Boolean(getNativeFsEl());
      setNativeFs(active);
      if (active) setViewportFs(false);
    };
    const onPlChange = () => setIsPointerLocked(Boolean(document.pointerLockElement));
    onFsChange();
    onPlChange();
    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    document.addEventListener("pointerlockchange", onPlChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
      document.removeEventListener("pointerlockchange", onPlChange);
    };
  }, []);

  useEffect(() => {
    if (phase !== "play" && getNativeFsEl() && arenaBoxRef.current && getNativeFsEl() === arenaBoxRef.current) {
      try { document.exitFullscreen?.().catch(() => {}); } catch { /* ignore */ }
    }
  }, [phase]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (isFullscreen && phase === "play") {
      const html = document.documentElement;
      const prev = html.style.overflow;
      html.style.overflow = "hidden";
      const raf = requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
      return () => {
        cancelAnimationFrame(raf);
        html.style.overflow = prev;
        requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
      };
    }
  }, [isFullscreen, phase]);

  // توقف خودکار بازی، رندر WebGL، تایمر و موسیقی به محض مخفی شدن تب یا قفل صفحه (V6-OPT-7.2 · ADR-004)
  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVisibilityChange = () => {
      if (shouldAutoPauseOnVisibilityChange(phase, document.hidden, paused)) {
        stopAdaptiveMusic();
        releasePointerLock();
        setPaused(true);
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [phase, paused, setPaused]);

  // آزادسازی خودکار قفل ماوس هنگام توقف، خروج از بازی یا باز شدن انتخاب کارت ارتقا
  useEffect(() => {
    if (phase !== "play" || paused || hasPerkDraft) releasePointerLock();
  }, [phase, paused, hasPerkDraft]);

  // همگام‌سازی فلگ توقف ایمن تایمر حین آماده‌باش قفل نشانه‌روی یا انتخاب ارتقا
  useEffect(() => {
    bridge.current.awaitingFlowHold = shouldHoldQuestionTimer({
      phase, paused, tapMode, isPointerLocked, hasPerkDraft,
    });
  }, [phase, paused, tapMode, isPointerLocked, hasPerkDraft, bridge]);

  // میانبرهای کیبورد: Alt+Enter تمام‌صفحه، Esc خروج از تمام‌صفحهٔ CSS، ۱..۳ ارتقا، ۱..۴ شلیک، R خشاب، G پالس EMP
  useEffect(() => {
    if (phase !== "play") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.code === "Enter") { e.preventDefault(); void toggleFullscreen(); return; }
      if (e.code === "Escape" && viewportFs && !document.pointerLockElement) { setViewportFs(false); return; }
      if (paused) return;
      if (perkDraft && perkDraft.length > 0) {
        if (["1", "2", "3"].includes(e.key)) {
          e.preventDefault();
          const p = perkDraft[Number(e.key) - 1];
          if (p) selectPerk(p);
        }
        return;
      }
      if (bridge.current.awaitingFlowHold) return;
      if (e.code === "KeyR") { e.preventDefault(); startReload(); return; }
      if (e.code === "KeyG") { e.preventDefault(); triggerEmpPulse(); return; }
      if (["1", "2", "3", "4"].includes(e.key)) {
        const t = bridge.current.targets[Number(e.key) - 1];
        if (t && canShoot()) handleTargetHit(t.id, false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, paused, viewportFs, toggleFullscreen, bridge, handleTargetHit, startReload, triggerEmpPulse, canShoot, perkDraft, selectPerk]);

  return { arenaBoxRef, isFullscreen, isPointerLocked, toggleFullscreen, requestArenaPointerLock };
}
