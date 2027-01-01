export interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  w: number;
  h: number;
  color: string;
  life: number;
  shape: "rect" | "circle";
}

export const CONFETTI_COLORS = [
  "oklch(0.6 0.14 160)",
  "oklch(0.75 0.13 85)",
  "oklch(0.62 0.12 170)",
  "oklch(0.66 0.14 45)",
  "oklch(0.66 0.16 15)",
  "oklch(0.7 0.15 330)",
] as const;

export function createConfettiBurst(
  canvasWidth: number,
  canvasHeight: number,
  isCompactViewport: boolean,
): ConfettiParticle[] {
  const n = isCompactViewport ? 70 : 120;
  const cx = canvasWidth / 2;
  const cy = canvasHeight * 0.72;
  const created: ConfettiParticle[] = [];
  for (let i = 0; i < n; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 320 + Math.random() * 480;
    created.push({
      x: cx + (Math.random() - 0.5) * 140,
      y: cy,
      vx: Math.cos(angle) * speed * 0.7,
      vy: -Math.abs(Math.sin(angle)) * speed - 260,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 12,
      w: 7 + Math.random() * 7,
      h: 10 + Math.random() * 8,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)]!,
      life: 2.2 + Math.random() * 1.4,
      shape: Math.random() > 0.4 ? "rect" : "circle",
    });
  }
  return created;
}

export function renderConfettiStep(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  particles: ConfettiParticle[],
  dt: number,
): ConfettiParticle[] {
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  const alive = particles.filter((p) => p.life > 0 && p.y < canvasHeight + 40);
  for (const p of alive) {
    p.life -= dt;
    p.vy += 900 * dt;
    p.vx *= 0.995;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = p.color;
    if (p.shape === "rect") {
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  return alive;
}
