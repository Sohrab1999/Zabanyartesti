"use client";

/**
 * مدال‌های افتخار و نمودار ۵ محوره مهارت زبانی شوتر
 */

import { Mode } from "./types";

export interface CombatCommendation {
  id: string;
  titleFa: string;
  titleEn: string;
  descFa: string;
  icon: string;
  colorClass: string;
}

export interface CommendationInput {
  acc: number;
  headshots: number;
  cagesShot: number;
  jammersShot: number;
  bestCombo: number;
  redemptionCleared: number;
  airborneHits: number;
}

export function computeCombatCommendations(input: CommendationInput): CombatCommendation[] {
  const badges: CombatCommendation[] = [];
  if (input.acc >= 85 && input.headshots >= 3) {
    badges.push({
      id: "sharpshooter",
      titleFa: "نشان عقاب تیزبین",
      titleEn: "Sharpshooter",
      descFa: `دقت ${input.acc}٪ به همراه ${input.headshots} هدشات طلایی`,
      icon: "🦅",
      colorClass: "border-amber-400/50 bg-amber-500/15 text-amber-200",
    });
  }
  if (input.cagesShot + input.jammersShot >= 2) {
    badges.push({
      id: "threat-neutralizer",
      titleFa: "شکارچی تهدیدات هوایی",
      titleEn: "Threat Neutralizer",
      descFa: `انهدام ${input.cagesShot + input.jammersShot} قفس/ریزپهپاد در آسمان`,
      icon: "🛡️",
      colorClass: "border-cyan-400/50 bg-cyan-500/15 text-cyan-200",
    });
  }
  if (input.bestCombo >= 6) {
    badges.push({
      id: "untouchable",
      titleFa: "زنجیرهٔ شکست‌ناپذیر",
      titleEn: "Untouchable Streak",
      descFa: `ثبت کمبوی متوالی ${input.bestCombo}× بدون خطا`,
      icon: "🔥",
      colorClass: "border-orange-400/50 bg-orange-500/15 text-orange-200",
    });
  }
  if (input.redemptionCleared >= 2) {
    badges.push({
      id: "redemption-master",
      titleFa: "استاد بازپس‌گیری",
      titleEn: "Redemption Master",
      descFa: `تثبیت موفق ${input.redemptionCleared} واژه در موج بازپس‌گیری`,
      icon: "♻️",
      colorClass: "border-emerald-400/50 bg-emerald-500/15 text-emerald-200",
    });
  }
  if (input.airborneHits >= 2) {
    badges.push({
      id: "airborne-marksman",
      titleFa: "تک‌تیرانداز هوابرد",
      titleEn: "Airborne Marksman",
      descFa: `ثبت ${input.airborneHits} شکار موفق در اوج پرش یا اسکوپ`,
      icon: "🚀",
      colorClass: "border-violet-400/50 bg-violet-500/15 text-violet-200",
    });
  }
  return badges;
}

export interface SkillRadarAxis {
  key: "accuracy" | "speed" | "listening" | "grammar" | "vocabulary";
  labelFa: string;
  value: number;
}

export function computeSkillRadar(opts: {
  acc: number;
  bestCombo: number;
  headshots: number;
  mode: Mode;
  correctCount: number;
  totalQuestions: number;
}): SkillRadarAxis[] {
  const clampVal = (v: number) => Math.max(22, Math.min(100, Math.round(v)));
  const completionRatio =
    opts.totalQuestions > 0 ? Math.min(1, opts.correctCount / opts.totalQuestions) : 0.5;

  const accuracy = clampVal(opts.acc);
  const speed = clampVal(opts.bestCombo * 13 + completionRatio * 32 + opts.headshots * 4);
  const listening = clampVal(
    opts.mode === "listening-hunt" || opts.mode === "dialogue-reflex"
      ? opts.acc * 0.95 + 10
      : opts.acc * 0.78 + opts.bestCombo * 3,
  );
  const grammar = clampVal(
    opts.mode === "quiz-shot" || opts.mode === "sentence-chain" || opts.mode === "dialogue-reflex"
      ? opts.acc * 0.95 + 10
      : opts.acc * 0.8 + completionRatio * 18,
  );
  const vocabulary = clampVal(
    opts.mode === "word-hunt" || opts.mode === "synonym-clash" || opts.mode === "spelling-sniper"
      ? opts.acc * 0.95 + 10
      : opts.acc * 0.82 + opts.headshots * 5,
  );

  return [
    { key: "accuracy", labelFa: "دقت شلیک", value: accuracy },
    { key: "speed", labelFa: "سرعت واکنش", value: speed },
    { key: "listening", labelFa: "مهارت شنیداری", value: listening },
    { key: "grammar", labelFa: "تسلط گرامر", value: grammar },
    { key: "vocabulary", labelFa: "گنجینهٔ واژگان", value: vocabulary },
  ];
}
