"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { type GamifyEvent, levelInfo, useXp, readXp } from "@/lib/xp-store";
import { faNum } from "@/lib/utils";
import {
  createConfettiBurst,
  renderConfettiStep,
  type ConfettiParticle,
} from "./rewards/confetti-particles";

/** شلیک کانفتی از پایین صفحه — از هر جایی قابل صدا زدن است */
export function fireConfetti(): void {
  try {
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    window.dispatchEvent(new CustomEvent("visionone:confetti"));
  } catch {
    /* noop */
  }
}

export function ConfettiCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let particles: ConfettiParticle[] = [];
    let running = false;
    let last = 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      canvas.style.width = "100vw";
      canvas.style.height = "100vh";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const step = (ts: number) => {
      const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
      last = ts;
      particles = renderConfettiStep(ctx, canvas.width, canvas.height, particles, dt);
      if (particles.length) {
        raf = requestAnimationFrame(step);
      } else {
        running = false;
        last = 0;
      }
    };

    const burst = () => {
      if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
      particles.push(...createConfettiBurst(canvas.width, canvas.height, window.innerWidth < 480));
      if (!running) {
        running = true;
        raf = requestAnimationFrame(step);
      }
    };

    window.addEventListener("visionone:confetti", burst);

    return () => {
      window.removeEventListener("visionone:confetti", burst);
      window.removeEventListener("resize", resize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[90]" />;
}

export function GamificationToasts() {
  const xp = useXp();
  const lastLevelRef = useRef(levelInfo(xp.total).level);

  useEffect(() => {
    const onGamify = (e: Event) => {
      const ev = (e as CustomEvent<GamifyEvent>).detail;
      if (!ev) return;
      switch (ev.type) {
        case "xp":
          if (ev.amount >= 15) {
            toast(`+${faNum(ev.amount)} XP — ${ev.reason}`, {
              description: ev.capped ? "سقف روزانه پر شده؛ نرخ کمانه‌ای فعال است" : undefined,
              duration: 2200,
            });
          }
          break;
        case "levelup":
          toast.success(`سطح ${faNum(ev.level)} باز شد`, {
            description: "ادامه بده؛ پیشرفت تو هر روز بیشتر می‌شود.",
            duration: 3500,
          });
          fireConfetti();
          break;
        case "badge":
          toast.success(`نشان جدید: ${ev.badge.title}`, {
            description: `+${faNum(ev.badge.coins)} سکه جایزه ثبت شد`,
            duration: 4000,
          });
          fireConfetti();
          break;
        case "mission-done":
          toast(`مأموریت کامل شد: ${ev.quest.title}`, {
            description: "جایزه‌ات را از بخش «جایزه‌ها» دریافت کن.",
            duration: 3500,
          });
          break;
        case "record":
          toast.success(`رکورد شخصی جدید — ${ev.label}`, {
            description: "بهترین امتیازت به‌روز شد.",
            duration: 3200,
          });
          fireConfetti();
          break;
        default:
          break;
      }
    };
    window.addEventListener("visionone:gamify", onGamify);
    return () => window.removeEventListener("visionone:gamify", onGamify);
  }, []);

  useEffect(() => {
    lastLevelRef.current = levelInfo(readXp().total).level;
  }, [xp.total]);

  return null;
}
