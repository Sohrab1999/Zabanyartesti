"use client";

/**
 * HudRadar — مینی‌مپ و رادار قطبی تاکتیکی ۳۶۰ درجه (فاز V4-FPS-4.3)
 * + ارتقای نسل پنجم (`V5-FPS-3.2` — نمایش نویز و اخلال الکترومغناطیسی ریزپهپاد اخلال‌گر رادار)
 * + ایزوله‌سازی رندر با `React.memo` (`V6-OPT-5.1`).
 *
 * بدون هیچ‌گونه backdrop-blur برای حفظ حداکثر نرخ فریم WebGL (قانون ۶).
 */

import { memo, useMemo } from "react";
import type { EnemyPhase } from "./enemy";
import { getMapLayout, isBoxWalkable } from "./layouts";
import { computeDynamicRadarRange } from "./sector-navigation";
import type { MapId } from "./types";

export interface RadarPoint {
  x: number;
  z: number;
  kind: "target" | "golden" | "enemy" | "cage" | "pickup" | "jammer";
}

export function projectToRadar(
  wx: number,
  wz: number,
  px: number,
  pz: number,
  yaw: number,
  maxRange = 12,
  radiusPx = 28,
): { cx: number; cy: number } {
  const dx = wx - px;
  const dz = wz - pz;
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const rx = dx * cos - dz * sin;
  const rz = dx * sin + dz * cos;
  const dist = Math.hypot(rx, rz);
  const scale = dist > maxRange ? maxRange / dist : 1;
  const nx = (rx * scale) / maxRange;
  const nz = (rz * scale) / maxRange;
  return {
    cx: 36 + nx * radiusPx,
    cy: 36 + nz * radiusPx,
  };
}

export interface HudRadarProps {
  px: number;
  pz: number;
  yaw: number;
  points: RadarPoint[];
  enemyPhase: EnemyPhase;
  jammed?: boolean;
  mapId?: MapId;
  scoping?: boolean;
  activeSector?: { x: number; z: number; codeLabel: string } | null;
}

export const HudRadar = memo(function HudRadar({
  px,
  pz,
  yaw,
  points,
  enemyPhase,
  jammed = false,
  mapId = "range",
  scoping = false,
  activeSector = null,
}: HudRadarProps) {
  const layout = useMemo(() => getMapLayout(mapId), [mapId]);
  const maxRange = computeDynamicRadarRange(mapId, points, px, pz, scoping, activeSector);
  const elevatedZones = useMemo(
    () => layout.boxes.filter((bx) => bx.h >= 1.8 && isBoxWalkable(bx)),
    [layout],
  );
  const northPos = projectToRadar(px, pz - maxRange, px, pz, yaw, maxRange, 30);
  const sectorPos = activeSector
    ? projectToRadar(activeSector.x, activeSector.z, px, pz, yaw, maxRange, 27)
    : null;

  return (
    <div
      aria-label="رادار تاکتیکی چرخان ۳۶۰ درجه"
      className={`pointer-events-none relative flex h-[72px] w-[72px] items-center justify-center overflow-hidden rounded-full border bg-slate-950/90 shadow-lg ${
        jammed ? "border-fuchsia-400/70" : "border-white/20"
      }`}
    >
      <svg width={72} height={72} viewBox="0 0 72 72" className="overflow-visible">
        <circle cx={36} cy={36} r={31} fill="none" stroke="rgba(148,163,184,0.22)" strokeWidth={1} />
        <circle cx={36} cy={36} r={18} fill="none" stroke="rgba(148,163,184,0.16)" strokeWidth={1} />
        <line x1={36} y1={5} x2={36} y2={67} stroke="rgba(148,163,184,0.15)" strokeWidth={1} />
        <line x1={5} y1={36} x2={67} y2={36} stroke="rgba(148,163,184,0.15)" strokeWidth={1} />

        {/* مخروط دید بازیکن (رو به بالا در رادار بازیکن‌محور) */}
        <path
          d="M 36 36 L 19 10 A 31 31 0 0 1 53 10 Z"
          fill={jammed ? "rgba(217,70,239,0.14)" : "rgba(56,189,248,0.12)"}
          stroke={jammed ? "rgba(217,70,239,0.4)" : "rgba(56,189,248,0.32)"}
          strokeWidth={0.8}
        />

        {/* نمایش سکوهای طبقهٔ دوم (Elevated Balconies) در رادار چرخان */}
        {!jammed &&
          elevatedZones.map((bx, idx) => {
            const { cx, cy } = projectToRadar(bx.x, bx.z, px, pz, yaw, maxRange);
            return (
              <rect
                key={`elev-${idx}`}
                x={cx - 3}
                y={cy - 3}
                width={6}
                height={6}
                rx={1}
                fill="rgba(56,189,248,0.18)"
                stroke="rgba(56,189,248,0.5)"
                strokeWidth={0.7}
              />
            );
          })}

        {jammed ? (
          <>
            <line x1={10} y1={22} x2={62} y2={24} stroke="#e879f9" strokeWidth={1.2} strokeDasharray="4 3" />
            <line x1={8} y1={46} x2={64} y2={44} stroke="#22d3ee" strokeWidth={1.2} strokeDasharray="3 4" />
            {points
              .filter((pt) => pt.kind === "jammer")
              .map((pt, i) => {
                const { cx, cy } = projectToRadar(pt.x, pt.z, px, pz, yaw, maxRange);
                return (
                  <circle
                    key={`jammer-${i}`}
                    cx={cx}
                    cy={cy}
                    r={4.2}
                    fill="#d946ef"
                    stroke="#fae8ff"
                    strokeWidth={1.2}
                  />
                );
              })}
          </>
        ) : (
          points.map((pt, i) => {
            const { cx, cy } = projectToRadar(pt.x, pt.z, px, pz, yaw, maxRange);
            const color =
              pt.kind === "golden"
                ? "#facc15"
                : pt.kind === "enemy"
                  ? enemyPhase === "charge" || enemyPhase === "throw"
                    ? "#f43f5e"
                    : "#fb923c"
                  : pt.kind === "cage"
                    ? "#ef4444"
                    : pt.kind === "pickup"
                      ? "#10b981"
                      : pt.kind === "jammer"
                        ? "#d946ef"
                        : "#38bdf8";
            const r = pt.kind === "enemy" || pt.kind === "cage" || pt.kind === "jammer" ? 3.6 : 2.8;
            return (
              <circle
                key={`${pt.kind}-${i}`}
                cx={cx}
                cy={cy}
                r={r}
                fill={color}
                stroke="#020617"
                strokeWidth={0.8}
              />
            );
          })
        )}

        {/* نشانگر لندمارک زون فعال روی رادار پویا (`Zoom-aware Radar`) */}
        {!jammed && sectorPos && (
          <g transform={`translate(${sectorPos.cx}, ${sectorPos.cy})`}>
            <circle r={4.6} fill="none" stroke="#f59e0b" strokeWidth={1.1} strokeDasharray="2 1.5" />
            <polygon points="0,-3 3,0 0,3 -3,0" fill="#fbbf24" stroke="#020617" strokeWidth={0.6} />
          </g>
        )}

        {/* نشانگر چرخان جهت شمال میدان (N) و نقطهٔ مرکزی بازیکن */}
        <circle cx={northPos.cx} cy={northPos.cy} r={2} fill="#38bdf8" />
        <circle cx={36} cy={36} r={3.2} fill="#f8fafc" />
      </svg>
      {jammed ? (
        <span className="absolute bottom-1 rounded bg-fuchsia-950/95 px-1 text-[8px] font-black text-fuchsia-300">
          ⚡ اخلال رادار
        </span>
      ) : (
        <span className="absolute bottom-0.5 rounded bg-slate-950/80 px-1 font-mono text-[8px] font-black text-sky-300/90 tabular-nums" dir="ltr">
          {maxRange}m
        </span>
      )}
    </div>
  );
});
