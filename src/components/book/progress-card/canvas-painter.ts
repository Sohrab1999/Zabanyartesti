"use client";

import { faNum } from "@/components/book/games/shared";
import { readStreak } from "@/lib/streak-store";
import { readXp, levelInfo } from "@/lib/xp-store";
import { getActiveBookSnapshot } from "@/lib/book-storage";
import { BOOKS, getBookMeta } from "@/data/books/registry";
import type { BookId } from "@/data/books/types";
import { getProgressCardTheme, type ProgressCardThemeId } from "../profile/profile-studio-helpers";

export const ALL_BOOKS: BookId[] = BOOKS.map((b) => b.id);
export const W = 1080;
export const H = 1350;

export interface CardStats {
  totalLearned: number;
  streak: number;
  level: number;
  activeName: string | null;
  activePct: number | null;
}

export function readBookLearned(bookId: string): number {
  try {
    let raw = localStorage.getItem(`visionone:book:${bookId}:learned`);
    if (raw === null && bookId === "vision-one") raw = localStorage.getItem("visionone:learned");
    if (!raw) return 0;
    const arr = JSON.parse(raw) as unknown;
    return Array.isArray(arr) ? arr.length : 0;
  } catch {
    return 0;
  }
}

export function collectStats(activeVocabTotal: number | null): CardStats {
  const totalLearned = ALL_BOOKS.reduce((s, b) => s + readBookLearned(b), 0);
  const streak = readStreak().count;
  const level = levelInfo(readXp().total).level;
  const activeId = getActiveBookSnapshot();
  const meta = activeId ? getBookMeta(activeId) : undefined;
  const activeLearned = activeId ? readBookLearned(activeId) : 0;
  const activePct =
    meta && activeVocabTotal !== null && activeVocabTotal > 0
      ? Math.min(100, Math.round((activeLearned / activeVocabTotal) * 100))
      : null;
  return { totalLearned, streak, level, activeName: meta?.title ?? null, activePct };
}

function circle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function setFont(ctx: CanvasRenderingContext2D, size: number, weight = "bold") {
  ctx.font = `${weight} ${size}px Estedad, sans-serif`;
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, size: number, maxW: number, weight = "bold") {
  let s = size;
  setFont(ctx, s, weight);
  while (ctx.measureText(text).width > maxW && s > 24) {
    s -= 2;
    setFont(ctx, s, weight);
  }
}

export function drawCard(
  canvas: HTMLCanvasElement,
  s: CardStats,
  displayName: string | null,
  avatar: string | null,
  themeId: ProgressCardThemeId = "emerald",
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const palette = getProgressCardTheme(themeId);
  ctx.clearRect(0, 0, W, H);

  roundedRect(ctx, 0, 0, W, H, 64);
  ctx.save();
  ctx.clip();
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, palette.bgStart);
  g.addColorStop(1, palette.bgEnd);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "rgba(245, 158, 11, 0.16)";
  circle(ctx, W - 30, 140, 175);
  ctx.fill();
  ctx.fillStyle = "rgba(245, 158, 11, 0.10)";
  circle(ctx, 20, 430, 115);
  ctx.fill();
  ctx.fillStyle = "rgba(20, 184, 166, 0.10)";
  circle(ctx, W - 80, H - 210, 195);
  ctx.fill();
  ctx.fillStyle = "rgba(16, 185, 129, 0.10)";
  circle(ctx, 55, H - 70, 150);
  ctx.fill();
  ctx.restore();

  roundedRect(ctx, 6, 6, W - 12, H - 12, 60);
  ctx.lineWidth = 10;
  ctx.strokeStyle = palette.outerBorder;
  ctx.stroke();
  roundedRect(ctx, 26, 26, W - 52, H - 52, 46);
  ctx.lineWidth = 3;
  ctx.strokeStyle = palette.innerBorder;
  ctx.stroke();

  ctx.direction = "rtl";
  ctx.textBaseline = "alphabetic";

  ctx.textAlign = "center";
  ctx.fillStyle = palette.titleColor;
  setFont(ctx, 92);
  ctx.fillText("ویژن‌وان 🦉", W / 2, 195);

  let topY = 285;
  if (displayName) {
    const label = `${avatar ?? "🙂"} ${displayName}`;
    fitFont(ctx, label, 46, 620);
    ctx.fillStyle = palette.nameColor;
    ctx.fillText(label, W / 2, topY);
    topY += 46;
  }

  const bookLine = s.activeName
    ? s.activePct !== null
      ? `کتاب فعال: ${s.activeName} — ${faNum(s.activePct)}٪ پیشرفت`
      : `کتاب فعال: ${s.activeName}`
    : "کتاب فعال: —";

  const rows: { emoji: string; bg: string; text: string }[] = [
    { emoji: "📚", bg: "rgba(16, 185, 129, 0.17)", text: `${faNum(s.totalLearned)} واژه آموخته` },
    { emoji: "🔥", bg: "rgba(245, 158, 11, 0.18)", text: `${faNum(s.streak)} روز پیاپی` },
    { emoji: "⭐", bg: "rgba(245, 158, 11, 0.16)", text: `سطح ${faNum(s.level)}` },
    { emoji: "📖", bg: "rgba(20, 184, 166, 0.17)", text: bookLine },
  ];

  const rowY0 = topY + 165;
  const step = 168;
  const cx = W - 170;
  for (let i = 0; i < rows.length; i++) {
    const cy = rowY0 + i * step;
    ctx.fillStyle = rows[i].bg;
    circle(ctx, cx, cy, 56);
    ctx.fill();
    ctx.textAlign = "center";
    setFont(ctx, 50);
    ctx.fillStyle = "#1f2937";
    ctx.fillText(rows[i].emoji, cx, cy + 17);
    fitFont(ctx, rows[i].text, 46, 600);
    ctx.textAlign = "right";
    ctx.fillStyle = palette.rowTextColor;
    ctx.fillText(rows[i].text, cx - 56 - 34, cy + 16);
  }

  ctx.textAlign = "center";
  setFont(ctx, 34, "600");
  ctx.fillStyle = palette.footerColor;
  ctx.fillText("ویژن‌وان — یادگیری انگلیسی با بازی", W / 2, H - 105);
}
