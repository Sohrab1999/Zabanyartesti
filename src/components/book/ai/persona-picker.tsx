"use client";

import { Compass, GraduationCap, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { PERSONAS, type Level, type PersonaIconKey, type PersonaId } from "./persona-catalog";

export function PersonaIcon({ iconKey, size }: { iconKey: PersonaIconKey; size: number }) {
  if (iconKey === "map-pin") return <MapPin size={size} aria-hidden />;
  if (iconKey === "graduation-cap") return <GraduationCap size={size} aria-hidden />;
  return <Compass size={size} aria-hidden />;
}

export function PersonaPicker({
  level,
  onSelectLevel,
  onPick,
}: {
  level: Level;
  onSelectLevel: (level: Level) => void;
  onPick: (id: PersonaId) => void;
}) {
  return (
    <div className="space-y-4">
      <p className="text-center text-[13px] leading-6 text-muted-foreground">
        یکی از این سه نفر را انتخاب کن و به انگلیسی گپ بزن — هر کس فقط با واژه‌های سطح خودت حرف می‌زند.
      </p>

      <div className="flex items-center justify-center gap-2" role="group" aria-label="سطح واژگان شخصیت">
        {(["A2", "B1"] as const).map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => onSelectLevel(lvl)}
            aria-pressed={level === lvl}
            className={cn(
              "min-h-9 rounded-lg border px-4 text-xs transition-colors",
              level === lvl
                ? "border-primary bg-primary/10 font-bold text-primary"
                : "bg-card text-muted-foreground hover:border-primary/40",
            )}
          >
            {lvl === "A2" ? "ساده (A2)" : "سخت‌تر (B1)"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {PERSONAS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onPick(p.id)}
            aria-label={`شروع مکالمه با ${p.nameFa}`}
            className={cn(
              "group flex h-full flex-col items-center rounded-2xl border bg-card p-5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md",
              p.hoverClass,
            )}
          >
            <span
              aria-hidden
              className={cn(
                "flex h-14 w-14 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105",
                p.accentClass,
              )}
            >
              <PersonaIcon iconKey={p.iconKey} size={26} />
            </span>
            <p className="mt-3 text-[13.5px] font-black">{p.nameFa}</p>
            <p className="mt-1.5 flex-1 text-xs leading-5 text-muted-foreground">{p.descFa}</p>
            <span className="mt-3 text-xs font-semibold text-primary">سطح {level}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
