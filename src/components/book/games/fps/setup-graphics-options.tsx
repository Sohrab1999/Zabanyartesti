"use client";

/**
 * setup-graphics-options.tsx — انتخابگر سادهٔ پروفایل گرافیکی (`Auto / Balanced / Ultra`)،
 * کیفیت پایه‌ای و دو تاگل مستقل **`Bloom`** و **`God Rays`** (`FPS v15 Phase 5`).
 */

import { memo } from "react";
import { Sparkles, Sun } from "lucide-react";
import type { Quality } from "./constants";
import type { GraphicsProfile } from "./prefs-storage";

export interface SetupGraphicsOptionsProps {
  quality: Quality;
  graphicsProfile: GraphicsProfile;
  bloomEnabled: boolean;
  godRaysEnabled: boolean;
  onSelectQuality: (q: Quality) => void;
  onSelectGraphicsProfile?: (p: GraphicsProfile) => void;
  onSelectBloom?: (on: boolean) => void;
  onSelectGodRays?: (on: boolean) => void;
}

const PROFILES: ReadonlyArray<{ id: GraphicsProfile; label: string; title: string }> = [
  { id: "auto", label: "Auto · هوشمند", title: "تنظیم خودکار بر اساس نرخ فریم دستگاه" },
  { id: "balanced", label: "Balanced · متعادل", title: "تعادل بین کیفیت بصری و عملکرد روان" },
  { id: "ultra", label: "Ultra · سینمایی", title: "حداکثر جزئیات نورپردازی و سایه‌های نرم" },
];

export const SetupGraphicsOptions = memo(function SetupGraphicsOptions({
  quality,
  graphicsProfile,
  bloomEnabled,
  godRaysEnabled,
  onSelectQuality,
  onSelectGraphicsProfile,
  onSelectBloom,
  onSelectGodRays,
}: SetupGraphicsOptionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-[11px]">
      <span className="font-bold text-slate-300">کیفیت:</span>
      <button
        type="button"
        onClick={() => onSelectQuality("high")}
        className={`rounded-lg px-2.5 py-1 font-extrabold transition ${
          quality === "high"
            ? "bg-emerald-400 text-slate-950"
            : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
        }`}
      >
        ✨ عادی (۴ هدف)
      </button>
      <button
        type="button"
        onClick={() => onSelectQuality("low")}
        className={`rounded-lg px-2.5 py-1 font-extrabold transition ${
          quality === "low"
            ? "bg-amber-400 text-slate-950"
            : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
        }`}
      >
        ⚡ سبک (۳ هدف)
      </button>

      {onSelectGraphicsProfile && (
        <div
          className="inline-flex rounded-lg border border-white/15 bg-slate-950/75 p-0.5"
          role="group"
          aria-label="پروفایل گرافیکی"
        >
          {PROFILES.map((p) => (
            <button
              key={p.id}
              type="button"
              title={p.title}
              aria-pressed={graphicsProfile === p.id}
              onClick={() => onSelectGraphicsProfile(p.id)}
              className={`rounded-md px-2 py-0.5 font-extrabold transition ${
                graphicsProfile === p.id
                  ? "bg-sky-400 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      {onSelectBloom && (
        <button
          type="button"
          aria-pressed={bloomEnabled}
          onClick={() => onSelectBloom(!bloomEnabled)}
          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-extrabold transition ${
            bloomEnabled
              ? "bg-fuchsia-400 text-slate-950"
              : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
          }`}
        >
          <Sparkles className="size-3" />
          Bloom: {bloomEnabled ? "روشن" : "خاموش"}
        </button>
      )}

      {onSelectGodRays && (
        <button
          type="button"
          aria-pressed={godRaysEnabled}
          onClick={() => onSelectGodRays(!godRaysEnabled)}
          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-extrabold transition ${
            godRaysEnabled
              ? "bg-amber-300 text-slate-950"
              : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
          }`}
        >
          <Sun className="size-3" />
          God Rays: {godRaysEnabled ? "روشن" : "خاموش"}
        </button>
      )}
    </div>
  );
});
