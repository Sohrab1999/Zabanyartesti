import { SAFE_DESKTOP_BOTTOM, SAFE_HEADER_TOP } from "./lookup-position";

export type SheetSnapState = "peek" | "full";
export type SheetSwipeOutcome = "peek" | "full" | "close";

/** نسبت ارتفاع حالت کوتاه (Peek ~۵۲٪) و تمام‌باز (Full ~۸۶٪) در شیت موبایل */
export const MOBILE_SHEET_PEEK_RATIO = 0.52;
export const MOBILE_SHEET_FULL_RATIO = 0.86;
export const MOBILE_SHEET_MIN_PEEK_PX = 260;

/** آستانه‌های ژست سوایپ (پیکسل و سرعت پیکسل بر میلی‌ثانیه) */
export const SWIPE_SNAP_THRESHOLD_PX = 44;
export const SWIPE_CLOSE_THRESHOLD_PX = 88;
export const SWIPE_FAST_CLOSE_PX = 160;
export const SWIPE_UP_VELOCITY = -0.45;
export const SWIPE_CLOSE_VELOCITY = 0.55;
export const SWIPE_FULL_CLOSE_VELOCITY = 0.85;

/** آستانهٔ تشخیص باز شدن کیبورد مجازی از طریق تفاوت innerHeight و visualViewport.height */
export const KEYBOARD_SHRINK_THRESHOLD_PX = 110;

/** حداقل عرض نمایشگر برای فعال بودن حالت «پین کردن کنار متن» در دسکتاپ */
export const DESKTOP_DOCK_MIN_WIDTH = 900;
export const DESKTOP_DOCK_MAX_WIDTH = 400;
export const DESKTOP_DOCK_MIN_WIDTH_PX = 340;

export interface MobileSheetGeometry {
  height: number;
  maxHeight: number;
  bottomOffsetPx?: number;
}

/**
 * محاسبهٔ ارتفاع هوشمند شیت دومرحله‌ای موبایل (Peek / Full) با احترام به
 * فضای امن هدر و منوی پایین + جمع‌شدن هوشمند هنگام باز شدن کیبورد مجازی در تب «یادداشت».
 */
export function computeMobileSheetGeometry(params: {
  viewportHeight: number;
  maxHeight: number;
  snap: SheetSnapState;
  isFullscreen?: boolean;
  keyboardOpen?: boolean;
}): MobileSheetGeometry {
  const vh = Math.max(320, params.viewportHeight);
  const safeTop = params.isFullscreen ? 12 : SAFE_HEADER_TOP;

  if (params.keyboardOpen) {
    const kbMax = Math.max(220, Math.min(params.maxHeight, vh - safeTop - 12));
    return {
      height: Math.min(kbMax, Math.round(vh * 0.82)),
      maxHeight: kbMax,
      bottomOffsetPx: 8,
    };
  }

  const targetRatio = params.snap === "full"
    ? (params.isFullscreen ? 0.90 : MOBILE_SHEET_FULL_RATIO)
    : MOBILE_SHEET_PEEK_RATIO;
  const desired = Math.round(vh * targetRatio);
  const clamped = Math.min(params.maxHeight, Math.max(MOBILE_SHEET_MIN_PEEK_PX, desired));

  return {
    height: clamped,
    maxHeight: params.maxHeight,
  };
}

/** تصمیم‌گیری خالص دربارهٔ نتیجهٔ کشیدن دستگیرهٔ بالای شیت موبایل */
export function resolveSheetSwipeOutcome(params: {
  currentSnap: SheetSnapState;
  deltaY: number;
  velocityY: number;
}): SheetSwipeOutcome {
  const { currentSnap, deltaY, velocityY } = params;

  if (deltaY <= -SWIPE_SNAP_THRESHOLD_PX || velocityY <= SWIPE_UP_VELOCITY) {
    return "full";
  }

  if (currentSnap === "full") {
    if (deltaY >= SWIPE_FAST_CLOSE_PX || velocityY >= SWIPE_FULL_CLOSE_VELOCITY) {
      return "close";
    }
    if (deltaY >= SWIPE_SNAP_THRESHOLD_PX || velocityY >= SWIPE_CLOSE_VELOCITY) {
      return "peek";
    }
    return "full";
  }

  if (deltaY >= SWIPE_CLOSE_THRESHOLD_PX || velocityY >= SWIPE_CLOSE_VELOCITY) {
    return "close";
  }
  return "peek";
}

/** محاسبهٔ هندسهٔ سایدبار ثابت (Pin / Dock) در دسکتاپ کنار متن ریدینگ */
export function computeDesktopDockBox(params: {
  viewportWidth: number;
  viewportHeight: number;
  isFullscreen?: boolean;
}): { left: number; top: number; width: number; height: number } {
  const vw = Math.max(DESKTOP_DOCK_MIN_WIDTH, params.viewportWidth);
  const vh = Math.max(480, params.viewportHeight);
  const top = params.isFullscreen ? 16 : SAFE_HEADER_TOP;
  const width = Math.max(
    DESKTOP_DOCK_MIN_WIDTH_PX,
    Math.min(DESKTOP_DOCK_MAX_WIDTH, Math.round(vw * 0.32)),
  );
  const height = Math.max(360, vh - top - SAFE_DESKTOP_BOTTOM);
  return { left: 16, top, width, height };
}
