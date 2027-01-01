"use client";

/**
 * توابع کمکی خالص بازی شوتر — فرمول‌ها، عناوین و رتبه‌بندی
 */

import { Mode } from "./types";

export {
  computeCombatCommendations,
  computeSkillRadar,
} from "./helpers-analytics";
export type {
  CombatCommendation,
  CommendationInput,
  SkillRadarAxis,
} from "./helpers-analytics";

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export const PRAISES = [
  "آفرین! دقیق وسط خال 🎯",
  "شلیک عالی! همین فرمون برو 🔥",
  "تیزبین! واژه منجمد شد ⚡",
  "استاد شکار واژه! 🏆",
  "بی‌نقص! دستت طلا ✨",
  "تک‌تیرانداز واقعی! 🦅",
];

export function modeLabel(m: Mode): string {
  switch (m) {
    case "word-hunt":
      return "شکار واژه";
    case "quiz-shot":
      return "تیراندازی کنکوری";
    case "listening-hunt":
      return "شکار شنیداری";
    case "rapid-fire":
      return "رگبار سرعتی";
    case "sentence-chain":
      return "زنجیرهٔ جمله";
    case "synonym-clash":
      return "نبرد مترادف و متضاد";
    case "spelling-sniper":
      return "اسنایپ املایی";
    case "dialogue-reflex":
      return "واکنش سریع مکالمه";
  }
}

export function calcGrade(
  acc: number,
  bestCombo: number,
): { letter: "S" | "A" | "B" | "C" | "D"; title: string; color: string } {
  if (acc >= 90 && bestCombo >= 4) {
    return { letter: "S", title: "افسانه‌ای · تک‌تیرانداز بی‌رقیب", color: "from-amber-300 via-yellow-400 to-orange-500" };
  }
  if (acc >= 80) {
    return { letter: "A", title: "عالی · استاد میدان نبرد", color: "from-emerald-400 to-teal-500" };
  }
  if (acc >= 65) {
    return { letter: "B", title: "خوب · تیرانداز ماهر", color: "from-sky-400 to-blue-500" };
  }
  if (acc >= 45) {
    return { letter: "C", title: "قابل‌قبول · نیاز به تمرین بیشتر", color: "from-violet-400 to-purple-500" };
  }
  return { letter: "D", title: "تازه‌کار · دوباره امتحان کن!", color: "from-rose-400 to-red-500" };
}

export function scopeOf(mode: Mode, tapMode: boolean): string {
  const base =
    mode === "word-hunt"
      ? "fps"
      : mode === "quiz-shot"
        ? "fps-quiz"
        : mode === "listening-hunt"
          ? "fps-listen"
          : mode === "rapid-fire"
            ? "fps-rapid"
            : mode === "sentence-chain"
              ? "fps-chain"
              : mode === "synonym-clash"
                ? "fps-synonym-clash"
                : mode === "spelling-sniper"
                  ? "fps-spelling-sniper"
                  : "fps-dialogue-reflex";
  return tapMode ? `${base}-tap` : base;
}
