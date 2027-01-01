import { levelInfo } from "@/lib/xp-store";

export type ProfileDialogTabId = "overview" | "cloud" | "backup";

export const PROFILE_DIALOG_TABS: readonly { id: ProfileDialogTabId; label: string }[] = [
  { id: "overview", label: "پروفایل و آمار" },
  { id: "cloud", label: "حساب ابری" },
  { id: "backup", label: "پشتیبان و خروجی" },
];

export function resolveProfileDisplayName(
  cloudUsername?: string | null,
  localDisplayName?: string | null,
): string | null {
  const cloud = (cloudUsername ?? "").trim();
  if (cloud.length > 0) return cloud;
  const local = (localDisplayName ?? "").trim();
  if (local.length > 0) return local;
  return null;
}

export interface LevelProgressMeta {
  level: number;
  inLevel: number;
  needed: number;
  remainingXp: number;
  progressPct: number;
}

export function deriveLevelProgressMeta(totalXp: number): LevelProgressMeta {
  const info = levelInfo(Math.max(0, totalXp));
  const remainingXp = Math.max(0, info.need - info.inLevel);
  const progressPct = Math.min(100, Math.max(0, info.pct));
  return {
    level: info.level,
    inLevel: info.inLevel,
    needed: info.need,
    remainingXp,
    progressPct,
  };
}

export interface LocalBackupHealthSummary {
  hasLocalData: boolean;
  totalKeys: number;
  booksCount: number;
  cloudCoverageLabel: string;
}

export function summarizeLocalBackupHealth(
  data: Record<string, unknown>,
  isAuthenticated: boolean,
): LocalBackupHealthSummary {
  const keys = Object.keys(data);
  const bookIds = new Set<string>();
  for (const k of keys) {
    const m = /^visionone:book:([^:]+):/.exec(k);
    if (m?.[1]) bookIds.add(m[1]);
    else if (k.startsWith("visionone:learned") || k.startsWith("visionone:srs")) {
      bookIds.add("vision-one");
    }
  }
  return {
    hasLocalData: keys.length > 0,
    totalKeys: keys.length,
    booksCount: bookIds.size,
    cloudCoverageLabel: isAuthenticated
      ? "شامل پیشرفت دستگاه + آزمون‌های ابری"
      : "فقط پیشرفت همین دستگاه (آفلاین)",
  };
}

export type ProgressCardThemeId = "emerald" | "midnight" | "amber";

export interface ProgressCardThemePalette {
  id: ProgressCardThemeId;
  label: string;
  bgStart: string;
  bgEnd: string;
  outerBorder: string;
  innerBorder: string;
  titleColor: string;
  nameColor: string;
  rowTextColor: string;
  footerColor: string;
}

export const PROGRESS_CARD_THEMES: readonly ProgressCardThemePalette[] = [
  {
    id: "emerald",
    label: "زمردی روشن",
    bgStart: "#f2fdf7",
    bgEnd: "#effdfb",
    outerBorder: "rgba(16, 185, 129, 0.45)",
    innerBorder: "rgba(45, 212, 191, 0.55)",
    titleColor: "#065f46",
    nameColor: "#047857",
    rowTextColor: "#134e4a",
    footerColor: "#0d9488",
  },
  {
    id: "midnight",
    label: "اقیانوس شبانه",
    bgStart: "#0f172a",
    bgEnd: "#132a3e",
    outerBorder: "rgba(56, 189, 248, 0.45)",
    innerBorder: "rgba(45, 212, 191, 0.40)",
    titleColor: "#38bdf8",
    nameColor: "#a7f3d0",
    rowTextColor: "#f1f5f9",
    footerColor: "#94a3b8",
  },
  {
    id: "amber",
    label: "طلایی قهرمان",
    bgStart: "#fffbeb",
    bgEnd: "#fef3c7",
    outerBorder: "rgba(245, 158, 11, 0.55)",
    innerBorder: "rgba(217, 119, 6, 0.45)",
    titleColor: "#92400e",
    nameColor: "#b45309",
    rowTextColor: "#78350f",
    footerColor: "#d97706",
  },
];

export function getProgressCardTheme(themeId: ProgressCardThemeId = "emerald"): ProgressCardThemePalette {
  return PROGRESS_CARD_THEMES.find((t) => t.id === themeId) ?? PROGRESS_CARD_THEMES[0];
}
