import { DAY_MS, boxFromState, isLeech, type SrsState } from "@/lib/srs-engine";

export interface SrsLoadPoint {
  name: string;
  count: number;
}

export interface SrsCurvePoint {
  t: number;
  r: number;
}

export interface SrsSummary {
  due: number;
  inCycle: number;
  leech: number;
  mastery: number;
  load: SrsLoadPoint[];
  curve: SrsCurvePoint[];
}

/**
 * خلاصه‌سازی خالص رکوردهای مرور فاصله‌دار (SRS) با زمان تزریق‌پذیر (`nowMs`).
 * بدون وابستگی به React/DOM؛ قابل تست و مقاوم در برابر عبور از نیمه‌شب.
 */
export function summarizeSrsRecords(
  srs: Record<string, SrsState>,
  nowMs: number = Date.now(),
): SrsSummary {
  const start = new Date(nowMs);
  start.setHours(0, 0, 0, 0);
  const day0 = start.getTime();
  const weekday = new Intl.DateTimeFormat("fa-IR", { weekday: "short" });

  let due = 0;
  let inCycle = 0;
  let leech = 0;
  let boxSum = 0;
  let intervalSum = 0;
  let intervalN = 0;
  const buckets = [0, 0, 0, 0, 0, 0, 0];

  for (const st of Object.values(srs)) {
    if (!st || st.reps <= 0) continue;
    inCycle++;
    if (st.dueAt <= nowMs) due++;
    if (isLeech(st)) leech++;
    boxSum += boxFromState(st);
    if (st.interval > 0) {
      intervalSum += st.interval;
      intervalN++;
    }
    const idx = Math.floor((st.dueAt - day0) / DAY_MS);
    if (idx < 0) buckets[0] += 1;
    else if (idx < 7) buckets[idx] += 1;
  }

  const load: SrsLoadPoint[] = buckets.map((count, i) => ({
    name:
      i === 0
        ? "امروز"
        : i === 1
          ? "فردا"
          : weekday.format(new Date(day0 + i * DAY_MS)),
    count,
  }));

  const avgStability = intervalN > 0 ? intervalSum / intervalN : 1;
  const curve: SrsCurvePoint[] = Array.from({ length: 15 }, (_, t) => ({
    t,
    r: Math.round(100 * Math.exp(-t / avgStability)),
  }));

  return {
    due,
    inCycle,
    leech,
    mastery: inCycle > 0 ? Math.round((boxSum / inCycle / 5) * 100) : 0,
    load,
    curve,
  };
}
