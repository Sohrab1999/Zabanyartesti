"use client";

/**
 * انواع مشترک بازی شوتر اول‌شخص — فازها، سلاح‌ها، نقشه‌ها و سؤالات
 */

export type {
  BurstApi,
  FeedbackState,
  SceneBridge,
} from "./types-bridge";

export type Phase = "setup" | "play" | "done";

export type Mode =
  | "word-hunt"
  | "quiz-shot"
  | "listening-hunt"
  | "rapid-fire"
  | "sentence-chain"
  | "synonym-clash"
  | "spelling-sniper"
  | "dialogue-reflex";

export type MapId =
  | "range"
  | "arch"
  | "snow"
  | "dust"
  | "cyber"
  | "orbital"
  | "citadel"
  | "nexus";
export type WeaponId = "rifle" | "smg" | "shotgun" | "sniper";
export type WeaponSkinId = "standard" | "emerald" | "cyber" | "imperial";
export type BossKind = "sentinel" | "hydra" | "phantom";
export type ScenarioId =
  | "beacon-capture"
  | "reactor-defusal"
  | "data-core-defense"
  | "bounty-blitz"
  | "blackout-ops";
export type TacticalMedalId =
  | "longshot"
  | "close-breach"
  | "zone-control"
  | "clutch-defusal"
  | "synergy-strike";

export interface FpsQuestion {
  prompt: string;
  subPrompt: string;
  options: string[];
  correct: string;
  speakText?: string;
  explain?: string;
  lesson: number;
  chainTokens?: string[];
  isRedemption?: boolean;
  relKind?: "synonym" | "antonym";
  spellChunks?: string[];
}

export interface TargetSpec {
  id: string;
  label: string;
  subLabel?: string;
  isCorrect: boolean;
  laneIndex: number;
  isGolden?: boolean;
  chainIdx?: number;
  isMirage?: boolean;
  spellIdx?: number;
}

export interface FpsVocabItem {
  word: string;
  fa: string;
  pos: string;
  exampleEn: string;
}

export interface FpsLesson {
  number: number;
  title: string;
  titleFa: string;
  vocabulary: FpsVocabItem[];
  quizzes: Array<{
    question: string;
    options: string[];
    answer: number;
    explanation?: string;
  }>;
  conversations: Array<{
    lines: Array<{
      speaker: string;
      en: string;
      fa: string;
    }>;
  }>;
}

export interface QuestionSequence {
  words: string[];
}

export interface Question {
  sequence?: QuestionSequence;
  targets: Array<{ id: string; text: string }>;
}
