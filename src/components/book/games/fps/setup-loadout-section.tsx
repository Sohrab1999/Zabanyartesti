"use client";

/**
 * setup-loadout-section.tsx — انتخاب میدان نبرد، کلاس سلاح، هماهنگی سلاح-نقشه (`Weapon-Map Synergy`)،
 * پوستهٔ تسلط و درجهٔ دشواری (`Phase 4 FPS v10` — ≤190 خط).
 */

import { memo } from "react";
import { Crosshair, Map as MapIcon, Palette, Shield, Zap } from "lucide-react";
import { MapId, WeaponId, WeaponSkinId } from "./types";
import { MAP_LIST } from "./maps";
import { WEAPON_LIST, WEAPON_SKIN_LIST, WEAPONS } from "./weapons";
import { getWeaponMapSynergyProfile } from "./weapon-map-synergy";
import type { Difficulty } from "./constants";
import type { MasteryRecord } from "./prefs";

const DIFFICULTY_OPTIONS = [
  { id: "easy" as Difficulty, badge: "🌱 آسان", title: "تمرینی و آرام", desc: "۴ قلب · زمان +۲۵٪ · حرکت آرام هدف‌ها · بدون پهپاد", ring: "border-emerald-400 bg-emerald-500/20 ring-emerald-400/40" },
  { id: "normal" as Difficulty, badge: "⚖️ عادی", title: "استاندارد (پیشنهادی)", desc: "۳ قلب · زمان و سرعت متعادل · پهپاد در موج‌های بالاتر", ring: "border-amber-400 bg-amber-500/20 ring-amber-400/40" },
  { id: "hard" as Difficulty, badge: "🔥 سخت", title: "تک‌تیرانداز حرفه‌ای", desc: "۲ قلب · زمان −۲۰٪ · هدف‌های تند و فراری · پهپاد تهاجمی", ring: "border-rose-400 bg-rose-500/20 ring-rose-400/40" },
] as const;

export interface SetupLoadoutSectionProps {
  mapId: MapId;
  weaponId: WeaponId;
  skinId: WeaponSkinId;
  difficulty: Difficulty;
  showSkins?: boolean;
  mapRecords: Partial<Record<MapId, MasteryRecord>>;
  weaponRecords: Partial<Record<WeaponId, MasteryRecord>>;
  onSelectMap: (m: MapId) => void;
  onSelectWeapon: (w: WeaponId) => void;
  onSelectSkin: (s: WeaponSkinId) => void;
  onSelectDifficulty: (d: Difficulty) => void;
}

export const SetupLoadoutSection = memo(function SetupLoadoutSection({
  mapId, weaponId, skinId, difficulty, showSkins = true, mapRecords, weaponRecords,
  onSelectMap, onSelectWeapon, onSelectSkin, onSelectDifficulty,
}: SetupLoadoutSectionProps) {
  const synergy = getWeaponMapSynergyProfile(mapId, weaponId);
  const sigWeapon = WEAPONS[synergy.signatureWeapon];

  return (
    <>
      {/* ۳. انتخاب میدان نبرد */}
      <div>
        <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold text-slate-300">
          <MapIcon className="size-3.5 text-amber-400" />
          ۳. انتخاب میدان نبرد (۸ نقشهٔ تخصصی کالیبره‌شده برای کلاس سلاح‌ها):
        </p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {MAP_LIST.map((m) => {
            const active = mapId === m.id;
            const rec = mapRecords[m.id];
            const recWeapon = WEAPONS[m.recommendedWeapon];
            const isMatched = weaponId === m.recommendedWeapon;
            return (
              <button
                key={m.id} type="button" onClick={() => onSelectMap(m.id)}
                className={`group relative overflow-hidden rounded-2xl border p-3 text-right transition ${
                  active ? "border-amber-400 bg-white/15 ring-2 ring-amber-400/50 shadow-lg shadow-amber-500/20" : "border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10"
                }`}
              >
                <div className={`mb-2 flex h-11 w-full items-center justify-between rounded-xl bg-gradient-to-br ${m.preview} px-2.5 shadow-inner`}>
                  <span className="rounded-md bg-slate-950/65 px-2 py-0.5 text-[10px] font-black text-white">{m.badge}</span>
                  <div className="flex items-center gap-1">
                    <span className={`rounded px-1.5 py-0.5 text-[9px] font-black ${isMatched ? "bg-emerald-400 text-slate-950" : "bg-slate-950/75 text-sky-200"}`}>{recWeapon.badge}</span>
                    {rec && <span title={`بهترین امتیاز: ${rec.bestScore}`} className="rounded bg-amber-400/95 px-1.5 py-0.5 text-[10px] font-black text-slate-950 shadow">{rec.bestGrade}</span>}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-black text-white">{m.name}</span>
                  <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-bold text-amber-200">{m.sizeLabel}</span>
                </div>
                <p className="mt-0.5 text-[10px] leading-snug text-slate-300">{m.engagementRangeLabel}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* ۴. انتخاب سلاح + بنر هماهنگی سلاح و نقشه */}
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300">
            <Crosshair className="size-3.5 text-sky-400" />
            ۴. انتخاب سلاح و پاداش هماهنگی نقشه:
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-xl border px-2.5 py-1 text-[10px] font-black ${synergy.active ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200" : "border-amber-400/40 bg-amber-500/10 text-amber-200"}`}>
              {synergy.active ? `⚡ هماهنگی فعال (${synergy.badgeLabelFa}): ${synergy.bonusDescFa}` : `پیشنهاد نقشه: ${sigWeapon.name} (${sigWeapon.badge})`}
            </span>
            {!synergy.active && (
              <button
                type="button"
                onClick={() => onSelectWeapon(synergy.signatureWeapon)}
                className="inline-flex items-center gap-1 rounded-xl border border-sky-400/60 bg-sky-500/25 px-2.5 py-1 text-[10px] font-black text-sky-100 transition hover:bg-sky-500/40"
              >
                <Zap className="size-3 text-amber-300" />
                انتخاب خودکار سلاح تخصصی نقشه
              </button>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {WEAPON_LIST.map((w) => {
            const active = weaponId === w.id;
            const isRecommended = synergy.signatureWeapon === w.id;
            const rec = weaponRecords[w.id];
            return (
              <button
                key={w.id} type="button" onClick={() => onSelectWeapon(w.id)}
                className={`group relative overflow-hidden rounded-2xl border p-3 text-right transition ${
                  active ? "border-sky-400 bg-white/15 ring-2 ring-sky-400/50 shadow-lg shadow-sky-500/20" : "border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10"
                }`}
              >
                <div className={`mb-2 flex h-10 w-full items-center justify-between rounded-xl bg-gradient-to-br ${w.preview} px-2.5 shadow-inner`}>
                  <span className="rounded-md bg-slate-950/65 px-2 py-0.5 text-[10px] font-black text-white">{w.badge}</span>
                  <div className="flex items-center gap-1">
                    {isRecommended && <span className="rounded bg-emerald-400 px-1.5 py-0.5 text-[9px] font-black text-slate-950">تخصصی نقشه</span>}
                    {rec && <span className="rounded bg-sky-300/95 px-1.5 py-0.5 text-[10px] font-black text-slate-950 shadow">{rec.bestGrade}</span>}
                  </div>
                </div>
                <div className="text-xs font-black text-white">{w.name}</div>
                <p className="mt-0.5 text-[10px] leading-snug text-slate-300">{w.tag}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* ۵. پوستهٔ متالیک سلاح (در تنظیمات پیشرفته) */}
      {showSkins && (
        <div>
          <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold text-slate-300">
            <Palette className="size-3.5 text-fuchsia-400" />
            ۵. پوستهٔ متالیک سلاح (Weapon Mastery Skin):
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {WEAPON_SKIN_LIST.map((sk) => {
              const active = skinId === sk.id;
              return (
                <button
                  key={sk.id} type="button" onClick={() => onSelectSkin(sk.id)}
                  className={`rounded-2xl border p-2.5 text-right transition ${
                    active ? "border-fuchsia-400 bg-white/15 ring-2 ring-fuchsia-400/40" : "border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10"
                  }`}
                >
                  <div className={`mb-1.5 flex h-8 items-center justify-between rounded-lg bg-gradient-to-r ${sk.preview} px-2`}>
                    <span className="rounded bg-slate-950/70 px-1.5 py-0.5 text-[10px] font-black text-white">{sk.badge}</span>
                    {active && <span className="size-2 rounded-full bg-fuchsia-300" />}
                  </div>
                  <div className="text-xs font-black text-white">{sk.nameFa}</div>
                  <p className="mt-0.5 text-[10px] text-slate-300">{sk.descFa}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ۶. درجهٔ دشواری */}
      <div>
        <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold text-slate-300">
          <Shield className="size-3.5 text-amber-400" />
          ۶. درجهٔ دشواری و ضرباهنگ سناریوها:
        </p>
        <div className="grid grid-cols-3 gap-2.5">
          {DIFFICULTY_OPTIONS.map((d) => {
            const active = difficulty === d.id;
            return (
              <button
                key={d.id} type="button" onClick={() => onSelectDifficulty(d.id)}
                className={`rounded-2xl border p-3 text-right transition ${
                  active ? `${d.ring} ring-2 shadow-lg` : "border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-black text-white">{d.badge}</span>
                  {active && <span className="size-2 rounded-full bg-amber-300" />}
                </div>
                <div className="mt-1 text-[11px] font-bold text-slate-200">{d.title}</div>
                <p className="mt-0.5 text-[10px] leading-snug text-slate-300">{d.desc}</p>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
});
