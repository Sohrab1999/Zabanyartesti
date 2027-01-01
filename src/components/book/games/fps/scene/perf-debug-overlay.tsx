"use client";

/**
 * perf-debug-overlay.tsx — پنل پروفایلینگ زندهٔ اختیاری فقط برای محیط توسعه (`FPS v15 Phase 0`):
 * - به‌صورت پیش‌فرض کاملاً مخفی (`null`) و در بیلد Production صفر خروجی دارد.
 * - با فشار دادن کلید **`F3`** (یا `Alt+P`) در محیط توسعه نمایش داده/مخفی می‌شود.
 * - هیچ ری‌رندری روی `<Canvas>` ایجاد نمی‌کند (خواندن دوره‌ای از `sharedFpsPerfTracker`).
 */

import { useEffect, useState, type RefObject } from "react";
import type { SceneBridge } from "../types";
import { sharedFpsPerfTracker, type FpsPerfMetricsSnapshot } from "./perf-metrics";

export const PERF_DEBUG_TOGGLE_KEY = "F3";

export function isPerfDebugAllowed(nodeEnv: string | undefined = process.env.NODE_ENV): boolean {
  return nodeEnv !== "production";
}

export function PerfDebugOverlay({ bridge }: { bridge?: RefObject<SceneBridge> }) {
  const allowed = isPerfDebugAllowed();
  const [open, setOpen] = useState(false);
  const [snap, setSnap] = useState<FpsPerfMetricsSnapshot>(() => ({ ...sharedFpsPerfTracker.snapshot }));
  const [tier, setTier] = useState<number>(0);

  useEffect(() => {
    if (!allowed) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === PERF_DEBUG_TOGGLE_KEY || (e.altKey && (e.key === "p" || e.key === "P"))) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [allowed]);

  useEffect(() => {
    if (!allowed || !open) return undefined;
    const tick = () => {
      setSnap({ ...sharedFpsPerfTracker.snapshot });
      setTier(bridge?.current?.perfBudgetTier ?? 0);
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [allowed, open, bridge]);

  if (!allowed || !open) return null;

  return (
    <div
      dir="ltr"
      className="pointer-events-none fixed left-3 top-3 z-50 rounded-md border border-slate-500/40 bg-slate-950/80 px-3 py-2 font-mono text-[11px] leading-5 text-slate-100 shadow-lg"
    >
      <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
        FPS Dev Profiler (F3)
      </div>
      <div>FPS: {snap.fps} ({snap.frameMs.toFixed(1)} ms)</div>
      <div>Tier: {tier}</div>
      <div>Calls: {snap.calls}</div>
      <div>Tris: {snap.triangles.toLocaleString()}</div>
      <div>Geos: {snap.geometries} · Tex: {snap.textures}</div>
      <div>Canvas R: {snap.canvasRenders} · HUD R: {snap.dynamicHudRenders}</div>
    </div>
  );
}
