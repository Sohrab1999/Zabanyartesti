/**
 * رندر بوم «فلپی گزینش» (فاز ۲ — پارالاکس ۳لایه، پالت کمبو، قوس راهنمای مسیر پرواز و Squash & Stretch پرنده).
 * توابع خالص رسم Canvas 2D؛ بدون state یا اثر جانبی.
 */

import { getSkyBiomePalette, type FlappyCameraState, type WingTrailParticle } from "./camera-parallax";
import { BIRD_R, GROUND_H, H, WALL_W, type FlappyWall } from "./types";

function roundRectPath(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

/** رندر آسمان با پالت پویا بر اساس کمبو + ۳ لایهٔ پارالاکس (۰.۱۵x کوهستان، ۰.۳۵x ابرها، ۰.۶۵x تپه‌ها) */
export function drawSky(
  c: CanvasRenderingContext2D, now: number, w: number, cam?: FlappyCameraState, combo: number = 0,
) {
  const palette = getSkyBiomePalette(combo);
  const scrollX = cam ? cam.parallaxScrollX : now * 0.12, camY = cam ? cam.camOffsetY : 0;

  const grad = c.createLinearGradient(0, 0, 0, H - GROUND_H);
  grad.addColorStop(0, palette.skyTop); grad.addColorStop(1, palette.skyBottom);
  c.fillStyle = grad; c.fillRect(0, 0, w, H - GROUND_H);

  // لایهٔ ۱ (۰.۱۵x): رشته کوه‌های دور
  const farOff = (scrollX * 0.15) % 260;
  c.fillStyle = palette.farMountains;
  c.beginPath(); c.moveTo(0, H - GROUND_H);
  for (let x = -260; x <= w + 260; x += 130) {
    const px = x - farOff;
    const peakY = H - GROUND_H - 95 - Math.abs(Math.sin(x * 0.017)) * 48 + camY * 0.25;
    c.lineTo(px + 65, peakY); c.lineTo(px + 130, H - GROUND_H);
  }
  c.closePath(); c.fill();

  // لایهٔ ۲ (۰.۳۵x): ابرهای چندبخشی
  c.fillStyle = palette.midClouds;
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 230 + w * 2 - scrollX * (0.28 + i * 0.04)) % (w + 220)) - 110;
    const cy = 50 + i * 54 + camY * 0.45;
    c.beginPath();
    c.arc(cx, cy, 21, 0, Math.PI * 2); c.arc(cx + 24, cy + 5, 15, 0, Math.PI * 2);
    c.arc(cx - 22, cy + 7, 13, 0, Math.PI * 2); c.fill();
  }

  // لایهٔ ۳ (۰.۶۵x): تپه‌های نزدیک
  const nearOff = (scrollX * 0.65) % 180;
  c.fillStyle = palette.nearHills;
  c.beginPath(); c.moveTo(0, H - GROUND_H);
  for (let x = -180; x <= w + 180; x += 90) {
    const hx = x - nearOff;
    c.quadraticCurveTo(hx + 45, H - GROUND_H - 42 + camY * 0.65, hx + 90, H - GROUND_H);
  }
  c.closePath(); c.fill();

  c.fillStyle = "#059669"; c.fillRect(0, 0, w, 4);
}

export function drawGround(c: CanvasRenderingContext2D, now: number, w: number, speed: number) {
  const gy = H - GROUND_H;
  c.fillStyle = "#059669"; c.fillRect(0, gy, w, GROUND_H);
  c.fillStyle = "#10b981"; c.fillRect(0, gy, w, 4);
  const off = (now * speed * 0.05) % 30;
  c.fillStyle = "#fbbf24";
  for (let x = 0; x < w + 30; x += 30) c.fillRect(x - off, gy + 13, 16, 3);
}

/** رندر نقطه‌چین قوس پیش‌بینی مسیر پرواز (`Flight Trajectory Dots`) */
export function drawTrajectoryGuide(
  c: CanvasRenderingContext2D, points: ReadonlyArray<{ x: number; y: number }>, combo: number = 0,
) {
  if (points.length === 0) return;
  const palette = getSkyBiomePalette(combo);
  c.save();
  points.forEach((pt, idx) => {
    if (pt.y <= 6 || pt.y >= H - GROUND_H - 4) return;
    const ratio = 1 - idx / (points.length + 1);
    c.globalAlpha = 0.42 * ratio; c.fillStyle = palette.trailColor;
    c.beginPath(); c.arc(pt.x, pt.y, Math.max(1.8, 3.6 * ratio), 0, Math.PI * 2); c.fill();
  });
  c.restore();
}

/** رندر ذرات دنبالهٔ بال در کمبوهای بالا */
export function drawWingTrail(c: CanvasRenderingContext2D, trail: readonly WingTrailParticle[]) {
  if (trail.length === 0) return;
  c.save();
  for (const p of trail) {
    c.globalAlpha = Math.max(0, p.alpha); c.fillStyle = p.color;
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}

/** دیوار emerald با کلاهک + گزینه‌ها با auto-shrink تا در دهانه جا شوند */
export function drawWall(c: CanvasRenderingContext2D, wall: FlappyWall, now: number) {
  const segs: Array<[number, number]> = [];
  let y = 0;
  for (const g of wall.gaps) { segs.push([y, g.y0]); y = g.y1; }
  segs.push([y, H - GROUND_H]);
  c.fillStyle = "#059669";
  for (const [a, b] of segs) if (b > a) c.fillRect(wall.x, a, WALL_W, b - a);
  c.fillStyle = "#047857";
  for (const g of wall.gaps) {
    c.fillRect(wall.x - 4, g.y0 - 10, WALL_W + 8, 10);
    c.fillRect(wall.x - 4, g.y1, WALL_W + 8, 10);
  }
  c.textAlign = "center"; c.textBaseline = "middle";
  for (const g of wall.gaps) {
    const cy = (g.y0 + g.y1) / 2;
    let fs = 15;
    c.font = `800 ${fs}px system-ui, sans-serif`;
    while (c.measureText(g.text).width > WALL_W - 16 && fs > 8) {
      fs -= 1; c.font = `800 ${fs}px system-ui, sans-serif`;
    }
    const tw = Math.min(c.measureText(g.text).width, WALL_W - 16);
    c.fillStyle = "rgba(255, 255, 255, 0.92)";
    roundRectPath(c, wall.x + WALL_W / 2 - tw / 2 - 8, cy - 11, tw + 16, 22, 8);
    c.fill();
    c.fillStyle = "#065f46";
    c.fillText(g.text, wall.x + WALL_W / 2, cy + 1);
  }
  if (wall.flashUntil > now) {
    const g = wall.gaps.find((gp) => gp.correct);
    c.fillStyle = wall.ok ? "rgba(16, 185, 129, 0.30)" : "rgba(239, 68, 68, 0.22)";
    if (wall.ok && g) c.fillRect(wall.x - 4, g.y0, WALL_W + 8, g.y1 - g.y0);
    else if (!wall.ok) c.fillRect(wall.x - 4, 0, WALL_W + 8, H - GROUND_H);
  }
}

/** پرنده با افکت کشش و فشردگی (`Squash & Stretch`)، چرخش نرم و هالهٔ گلاید */
export function drawBird(
  c: CanvasRenderingContext2D, now: number, y: number, vy: number,
  bx: number, invulnUntil: number, lastFlapAt: number, isGliding: boolean = false,
) {
  c.save();
  if (now < invulnUntil) c.globalAlpha = 0.45 + 0.3 * Math.abs(Math.sin(now / 60));
  c.translate(bx, y);
  const flapT = Math.max(0, 1 - (now - lastFlapAt) / 280);
  const stretch = 1 + flapT * 0.14 - Math.max(0, vy / 2400);
  c.rotate(Math.max(-0.42, Math.min(0.62, vy / 640)));
  c.scale(stretch, 2 - stretch);
  if (isGliding) {
    c.beginPath(); c.arc(0, 0, BIRD_R + 4, 0, Math.PI * 2);
    c.fillStyle = "rgba(56, 189, 248, 0.24)"; c.fill();
  }
  c.beginPath(); c.arc(0, 0, BIRD_R, 0, Math.PI * 2);
  c.fillStyle = "#f59e0b"; c.fill();
  c.lineWidth = 2.5; c.strokeStyle = "#b45309"; c.stroke();
  const wy = 3 + Math.sin(now / (flapT > 0 ? 45 : 110)) * (2.5 + flapT * 3);
  c.beginPath(); c.ellipse(-4, wy, 6.5, 4.2, -0.5, 0, Math.PI * 2);
  c.fillStyle = "#fcd34d"; c.fill(); c.stroke();
  c.beginPath(); c.arc(5, -4.5, 3.4, 0, Math.PI * 2);
  c.fillStyle = "#ffffff"; c.fill();
  c.beginPath(); c.arc(6.3, -4.5, 1.6, 0, Math.PI * 2);
  c.fillStyle = "#1c1917"; c.fill();
  c.beginPath(); c.moveTo(11, -1); c.lineTo(18.5, 2); c.lineTo(11, 5.5); c.closePath();
  c.fillStyle = "#d97706"; c.fill();
  c.restore();
}
