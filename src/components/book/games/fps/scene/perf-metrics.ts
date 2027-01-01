/**
 * perf-metrics.ts — ثبت سبک و بدون سربار آمار عملکرد WebGL و ری‌رندر React برای دیباگ و تست (`FPS v13 Phase 1`).
 * این ماژول هیچ خروجی UI تولید نمی‌کند و صرفاً روی `window.__FPS_PERF_METRICS__` قابل خواندن است.
 */

export interface FpsPerfMetricsSnapshot {
  calls: number;
  triangles: number;
  geometries: number;
  textures: number;
  fps: number;
  frameMs: number;
  canvasRenders: number;
  dynamicHudRenders: number;
  updatedAtMs: number;
}

export interface FpsPerfTracker {
  frameCount: number;
  accumSec: number;
  snapshot: FpsPerfMetricsSnapshot;
}

declare global {
  interface Window {
    __FPS_PERF_METRICS__?: FpsPerfMetricsSnapshot;
  }
}

export function createPerfMetricsTracker(): FpsPerfTracker {
  return {
    frameCount: 0,
    accumSec: 0,
    snapshot: {
      calls: 0,
      triangles: 0,
      geometries: 0,
      textures: 0,
      fps: 60,
      frameMs: 16.7,
      canvasRenders: 0,
      dynamicHudRenders: 0,
      updatedAtMs: 0,
    },
  };
}

export const sharedFpsPerfTracker = createPerfMetricsTracker();

export function publishPerfMetrics(snapshot: FpsPerfMetricsSnapshot): void {
  if (typeof window !== "undefined") {
    window.__FPS_PERF_METRICS__ = snapshot;
  }
}

export function recordRenderIncrement(
  tracker: FpsPerfTracker,
  bucket: "canvas" | "dynamicHud",
): void {
  if (bucket === "canvas") {
    tracker.snapshot.canvasRenders += 1;
  } else {
    tracker.snapshot.dynamicHudRenders += 1;
  }
  publishPerfMetrics(tracker.snapshot);
}

export function recordFrameSample(
  tracker: FpsPerfTracker,
  deltaSec: number,
  renderInfo: { calls: number; triangles: number; geometries: number; textures: number },
  nowMs: number,
  sampleWindowSec = 0.5,
): boolean {
  const safeDt = Math.max(0.001, Math.min(deltaSec, 0.25));
  tracker.frameCount += 1;
  tracker.accumSec += safeDt;

  if (tracker.accumSec < sampleWindowSec) return false;

  const avgMs = (tracker.accumSec / tracker.frameCount) * 1000;
  const fps = Math.round(Math.min(240, tracker.frameCount / tracker.accumSec));

  tracker.snapshot.calls = renderInfo.calls;
  tracker.snapshot.triangles = renderInfo.triangles;
  tracker.snapshot.geometries = renderInfo.geometries;
  tracker.snapshot.textures = renderInfo.textures;
  tracker.snapshot.fps = fps;
  tracker.snapshot.frameMs = Math.round(avgMs * 10) / 10;
  tracker.snapshot.updatedAtMs = Math.round(nowMs);

  tracker.frameCount = 0;
  tracker.accumSec = 0;

  publishPerfMetrics(tracker.snapshot);
  return true;
}
