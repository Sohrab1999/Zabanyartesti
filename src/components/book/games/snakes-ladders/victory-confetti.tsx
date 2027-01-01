"use client";

/**
 * افکت کاغذرنگی پیروزی مستقل از `BoardCanvas` با `motion/react` و پشتیبانی `useReducedMotion`.
 * جایگزین کلاس `.sl-confetti-piece` که قبلاً به `<style>` درون `BoardCanvas` آن‌مانت‌شده وابسته بود.
 */

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export const CONFETTI: ReadonlyArray<{
  left: number;
  delay: number;
  dur: number;
  rot: number;
  cls: string;
  w: number;
  h: number;
}> = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 97) % 100,
  delay: (i % 9) * 0.12,
  dur: 2.1 + (i % 5) * 0.28,
  rot: (i % 2 === 0 ? 1 : -1) * (420 + (i % 4) * 90),
  cls: ["bg-emerald-500", "bg-amber-500", "bg-teal-500"][i % 3]!,
  w: 6 + (i % 3) * 2,
  h: 9 + (i % 4) * 2,
}));

export function VictoryConfetti() {
  const reduced = useReducedMotion();
  if (reduced) return null;

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {CONFETTI.map((c, i) => (
        <motion.span
          key={i}
          initial={{ y: -24, rotate: 0, opacity: 1 }}
          animate={{ y: 460, rotate: c.rot, opacity: [1, 1, 0] }}
          transition={{ duration: c.dur, delay: c.delay, ease: "linear", times: [0, 0.85, 1] }}
          className={cn("absolute top-0 block rounded-[2px]", c.cls)}
          style={{ left: `${c.left}%`, width: c.w, height: c.h }}
        />
      ))}
    </div>
  );
}
