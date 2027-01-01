import { memo, useState, type Dispatch, type MutableRefObject, type SetStateAction } from "react";
import { playScopeToggleSound } from "../audio";
import { cycleScopeZoomIndex, getActiveZoomMagnification } from "../optics";
import { queuePlayerJump, triggerTacticalDash } from "../physics";
import type { SceneBridge } from "../types";
import { HudHealthAmmoPanel } from "./hud-health-ammo-panel";

export interface HudTouchControlsProps {
  tapMode: boolean;
  scoping: boolean;
  setScoping: Dispatch<SetStateAction<boolean>>;
  bridge: MutableRefObject<SceneBridge>;
  fireRef: MutableRefObject<(() => void) | null>;
  ammo: number;
  magCap: number;
  reloading: boolean;
  onStartReload: () => void;
  hearts?: number;
  maxHearts?: number;
}

export const HudTouchControls = memo(function HudTouchControls({
  tapMode,
  scoping,
  setScoping,
  bridge,
  fireRef,
  ammo,
  magCap,
  reloading,
  onStartReload,
  hearts = 3,
  maxHearts = 3,
}: HudTouchControlsProps) {
  const [zoomLabel, setZoomLabel] = useState<string>("2.5×");

  return (
    <>
      {!tapMode && (
        <>
          <div
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.setPointerCapture(e.pointerId);
              const r = e.currentTarget.getBoundingClientRect();
              const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
              const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
              const len = Math.hypot(dx, dy);
              bridge.current.joyVec = len > 1 ? { x: dx / len, y: dy / len } : { x: dx, y: dy };
            }}
            onPointerMove={(e) => {
              if (e.buttons === 0) return;
              e.stopPropagation();
              const r = e.currentTarget.getBoundingClientRect();
              const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
              const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
              const len = Math.hypot(dx, dy);
              bridge.current.joyVec = len > 1 ? { x: dx / len, y: dy / len } : { x: dx, y: dy };
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              bridge.current.joyVec = { x: 0, y: 0 };
            }}
            onPointerCancel={() => {
              bridge.current.joyVec = { x: 0, y: 0 };
            }}
            className="pointer-events-auto absolute bottom-14 left-3 z-20 flex size-24 touch-none items-center justify-center rounded-full border-2 border-white/25 bg-slate-950/85 shadow-lg sm:hidden"
          >
            <div className="flex size-10 items-center justify-center rounded-full border border-sky-300/60 bg-sky-400/30 text-[10px] font-black text-white">
              حرکت
            </div>
          </div>

          <div className="pointer-events-auto absolute bottom-14 right-3 z-20 flex items-center gap-1.5 sm:hidden">
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                const b = bridge.current;
                if (!b.locked) queuePlayerJump(b);
              }}
              aria-label="پرش و پرش دوگانه"
              className="flex size-11 touch-none items-center justify-center rounded-full border-2 border-sky-300/60 bg-slate-900/90 text-[10px] font-black text-sky-200 shadow-lg active:scale-95"
            >
              ⬆️ پرش
            </button>
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                const b = bridge.current;
                triggerTacticalDash(b, b.joyVec.x || 1, -b.joyVec.y, performance.now());
              }}
              aria-label="جهش تاکتیکی Dash"
              className="flex size-11 touch-none items-center justify-center rounded-full border-2 border-cyan-300/60 bg-slate-900/90 text-[10px] font-black text-cyan-200 shadow-lg active:scale-95"
            >
              ⚡ جهش
            </button>
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                const b = bridge.current;
                b.scopeToggle = !b.scoping;
                b.scoping = Boolean(b.scopeHold || b.scopeToggle);
                setScoping(b.scoping);
                setZoomLabel(`${getActiveZoomMagnification(b).toFixed(1)}×`);
                playScopeToggleSound(b.scoping);
              }}
              aria-label="اسکوپ"
              className={`flex size-12 touch-none items-center justify-center rounded-full border-2 text-[11px] font-black shadow-lg transition active:scale-95 ${
                scoping
                  ? "border-emerald-300 bg-emerald-500/85 text-slate-950"
                  : "border-white/30 bg-slate-900/90 text-white"
              }`}
            >
              🔍 اسکوپ
            </button>
            {scoping && (
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  const b = bridge.current;
                  b.scopeZoomIdx = cycleScopeZoomIndex(b.scopeZoomIdx, 1, b.weaponId);
                  setZoomLabel(`${getActiveZoomMagnification(b).toFixed(1)}×`);
                  playScopeToggleSound(true);
                }}
                aria-label="تغییر بزرگ‌نمایی اسکوپ"
                className="flex size-11 touch-none items-center justify-center rounded-full border-2 border-amber-300/80 bg-slate-900/95 font-mono text-[10px] font-black text-amber-200 shadow-lg active:scale-95"
              >
                {zoomLabel}
              </button>
            )}
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                bridge.current.triggerHeld = true;
                fireRef.current?.();
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                bridge.current.triggerHeld = false;
              }}
              onPointerCancel={() => {
                bridge.current.triggerHeld = false;
              }}
              aria-label="شلیک پیوسته"
              className="flex size-16 touch-none items-center justify-center rounded-full border-2 border-amber-300 bg-gradient-to-br from-amber-400 to-rose-500 text-xs font-black text-slate-950 shadow-lg shadow-amber-500/40 active:scale-95"
            >
              🔥 شلیک
            </button>
          </div>
        </>
      )}

      <HudHealthAmmoPanel
        hearts={hearts}
        maxHearts={maxHearts}
        ammo={ammo}
        magCap={magCap}
        reloading={reloading}
        onStartReload={onStartReload}
      />
    </>
  );
});
