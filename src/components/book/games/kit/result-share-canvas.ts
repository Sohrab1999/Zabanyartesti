"use client";

/**
 * موتور رندر گرافیکی کارت کارنامهٔ پایان دور روی Canvas 2D (1080×1350).
 * تفکیک‌شده از `result-share.ts` در فاز ۱-۲ جهت رعایت سقف زیر ۲۰۰ خط در هر فایل.
 */

export const RESULT_CARD_WIDTH = 1080;
export const RESULT_CARD_HEIGHT = 1350;

export interface ResultCardStat {
  label: string;
  value: string;
}

export interface ResultCardOptions {
  gameName: string;
  title: string;
  stars: number;
  stats: ResultCardStat[];
  isRecord?: boolean;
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
  while (ctx.measureText(text).width > maxW && s > 22) {
    s -= 2;
    setFont(ctx, s, weight);
  }
}

function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, outerR: number, filled: boolean) {
  const innerR = outerR * 0.42;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? "#f59e0b" : "rgba(148, 163, 184, 0.16)";
  ctx.fill();
  ctx.lineWidth = filled ? 5 : 4;
  ctx.strokeStyle = filled ? "#d97706" : "rgba(100, 116, 139, 0.4)";
  ctx.stroke();
}

export function drawResultCard(canvas: HTMLCanvasElement, opts: ResultCardOptions) {
  const W = RESULT_CARD_WIDTH;
  const H = RESULT_CARD_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context is not available");
  ctx.clearRect(0, 0, W, H);

  roundedRect(ctx, 0, 0, W, H, 64);
  ctx.save();
  ctx.clip();
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#f2fdf7");
  g.addColorStop(1, "#effdfb");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const blobs: [string, number, number, number][] = [
    ["rgba(245, 158, 11, 0.16)", W - 30, 140, 175],
    ["rgba(245, 158, 11, 0.10)", 20, 430, 115],
    ["rgba(20, 184, 166, 0.10)", W - 80, H - 210, 195],
    ["rgba(16, 185, 129, 0.10)", 55, H - 70, 150],
  ];
  for (const [color, x, y, r] of blobs) {
    ctx.fillStyle = color;
    circle(ctx, x, y, r);
    ctx.fill();
  }
  ctx.restore();

  roundedRect(ctx, 6, 6, W - 12, H - 12, 60);
  ctx.lineWidth = 10;
  ctx.strokeStyle = "rgba(16, 185, 129, 0.45)";
  ctx.stroke();
  roundedRect(ctx, 26, 26, W - 52, H - 52, 46);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(45, 212, 191, 0.55)";
  ctx.stroke();

  ctx.direction = "rtl";
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "center";
  setFont(ctx, 40, "600");
  ctx.fillStyle = "#0d9488";
  ctx.fillText("نتیجهٔ بازی", W / 2, 152);
  ctx.fillStyle = "#065f46";
  fitFont(ctx, opts.gameName, 88, 820);
  ctx.fillText(opts.gameName, W / 2, 262);

  const cardX = 90;
  const cardW = W - 180;
  const cardTop = 348;
  const stats = opts.stats.slice(0, 6);
  const rows = stats.length > 0 ? Math.ceil(stats.length / 3) : 0;
  const chipH = 170;
  const chipGap = 18;
  const titleY = cardTop + 108;
  let cursor = titleY + 46;
  let recordTop = 0;
  if (opts.isRecord) {
    recordTop = cursor + 12;
    cursor = recordTop + 100;
  }

  const starsSafe = Math.max(0, Math.min(3, Math.round(opts.stars)));
  const starsCy = cursor + 72;
  const chipsTop = starsCy + (rows > 0 ? 108 : 72);
  const cardH = (rows > 0 ? chipsTop + rows * chipH + (rows - 1) * chipGap : starsCy + 96) - cardTop + 52;

  roundedRect(ctx, cardX, cardTop, cardW, cardH, 48);
  ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(16, 185, 129, 0.28)";
  ctx.stroke();

  ctx.fillStyle = "#047857";
  fitFont(ctx, opts.title, 46, cardW - 110);
  ctx.fillText(opts.title, W / 2, titleY);

  if (opts.isRecord) {
    roundedRect(ctx, W / 2 - 198, recordTop, 396, 76, 38);
    ctx.fillStyle = "#f59e0b";
    ctx.fill();
    setFont(ctx, 36, "bold");
    ctx.fillStyle = "#451a03";
    ctx.fillText("رکورد جدید! 🏆", W / 2, recordTop + 51);
  }

  for (let i = 0; i < 3; i++) {
    drawStar(ctx, W / 2 + (i - 1) * 128, starsCy, i < starsSafe ? 57 : 50, i < starsSafe);
  }

  if (rows > 0) {
    const innerX = cardX + 40;
    const innerW = cardW - 80;
    const chipW = (innerW - 2 * chipGap) / 3;
    for (let i = 0; i < stats.length; i++) {
      const x = innerX + innerW - chipW - (i % 3) * (chipW + chipGap);
      const y = chipsTop + Math.floor(i / 3) * (chipH + chipGap);
      roundedRect(ctx, x, y, chipW, chipH, 28);
      ctx.fillStyle = "rgba(16, 185, 129, 0.09)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(16, 185, 129, 0.22)";
      ctx.stroke();
      ctx.fillStyle = "#134e4a";
      fitFont(ctx, stats[i].value, 58, chipW - 36);
      ctx.fillText(stats[i].value, x + chipW / 2, y + 95);
      ctx.fillStyle = "#64748b";
      fitFont(ctx, stats[i].label, 30, chipW - 36, "600");
      ctx.fillText(stats[i].label, x + chipW / 2, y + 143);
    }
  }

  setFont(ctx, 36, "600");
  ctx.fillStyle = "#0d9488";
  ctx.fillText("کتابخانه ویژن — بازی‌های زبان انگلیسی", W / 2, H - 122);
  setFont(ctx, 30, "600");
  ctx.fillStyle = "rgba(5, 150, 105, 0.92)";
  ctx.fillText("ویژن‌وان 🦉", W / 2, H - 64);
}
