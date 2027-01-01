/** منطق خالص زوم و جابه‌جایی (Pan/Drag) تصویر در `VocabLightbox` — فاز ۳.۲ */

export const LIGHTBOX_ZOOM_SCALE = 1.4;

export interface PanOffset {
  x: number;
  y: number;
}

/** محدود کردن جابه‌جایی تصویر در حالت زوم تا حاشیهٔ خالی داخل کادر ظاهر نشود */
export function clampPanOffset(
  x: number,
  y: number,
  containerWidth: number,
  containerHeight: number,
  scale = LIGHTBOX_ZOOM_SCALE,
): PanOffset {
  if (!Number.isFinite(scale) || scale <= 1) return { x: 0, y: 0 };
  const safeW = Math.max(0, Number.isFinite(containerWidth) ? containerWidth : 0);
  const safeH = Math.max(0, Number.isFinite(containerHeight) ? containerHeight : 0);
  const maxX = Math.round(((scale - 1) * safeW) / 2);
  const maxY = Math.round(((scale - 1) * safeH) / 2);
  const clampedX = Math.round(Math.max(-maxX, Math.min(maxX, Number.isFinite(x) ? x : 0)));
  const clampedY = Math.round(Math.max(-maxY, Math.min(maxY, Number.isFinite(y) ? y : 0)));
  return {
    x: Object.is(clampedX, -0) ? 0 : clampedX,
    y: Object.is(clampedY, -0) ? 0 : clampedY,
  };
}

/** برچسب فارسی سطح زوم فعلی برای نمایش در نوار لایت‌باکس */
export function formatZoomLabelFa(zoomed: boolean): string {
  return zoomed ? "۱٫۴×" : "۱×";
}
