/**
 * موتور خالص محاسبهٔ جای‌گیری هوشمند پاپ‌آپ دیکشنری متون (`LookupPopover`) — نسل دوم (فاز ۰).
 * تضمین عدم تداخل با هدر چسبان بالا (`AppHeader`: 56px -> SAFE_TOP: 64px)
 * و نوار ناوبری پایین موبایل (`MobileNav`: 64px -> SAFE_BOTTOM: 76px) + اسکرول لنگر موبایل.
 */

export type LookupPlacement = "bottom" | "top" | "side" | "mobile-sheet";

export interface LookupAnchorInput {
  /** مختصات افقی مرکز واژه یا عبارت انتخاب‌شده */
  x: number;
  /** لبهٔ پایینی واژه (`rect.bottom`) */
  y: number;
  /** لبهٔ بالایی واژه (`rect.top`) — در صورت نبود، `y - 24` فرض می‌شود */
  anchorTop?: number;
  /** عرض صفحه (`window.innerWidth`) */
  viewportWidth: number;
  /** ارتفاع قابل‌دید صفحه (`window.visualViewport?.height || window.innerHeight`) */
  viewportHeight: number;
  /** حالت تمام‌صفحه مطالعه در موبایل (بدون هدر و منوی پایین) */
  isFullscreen?: boolean;
}

export interface LookupPositionResult {
  placement: LookupPlacement;
  left?: number;
  top?: number;
  bottom?: number;
  width: number;
  maxHeight: number;
}

/** فاصلهٔ ایمن از سقف صفحه برای عبور کامل از زیر `AppHeader` (`h-14` = 56px) */
export const SAFE_HEADER_TOP = 64;
/** فاصلهٔ ایمن از کف صفحه در موبایل برای عبور از `MobileNav` (`h-16` = 64px) */
export const SAFE_MOBILE_NAV_BOTTOM = 76;
/** فاصلهٔ ایمن از کف صفحه در دسکتاپ */
export const SAFE_DESKTOP_BOTTOM = 20;
/** مرز سوییچ به الگوی شیت لنگرشدهٔ موبایل */
export const MOBILE_SHEET_BREAKPOINT = 640;
/** عرض استاندارد پاپ‌آپ در دسکتاپ و تبلت (ارتقایافته از 336 به 384 برای نمایش کامل سرواژه و تب تک‌خطی) */
export const DESKTOP_POPOVER_WIDTH = 384;
/** سقف ارتفاع مطلوب پاپ‌آپ در دسکتاپ برای فضای اسکرول >= 310px */
export const DESKTOP_PREFERRED_MAX_HEIGHT = 540;
/** حاشیهٔ افقی از لبه‌های چپ و راست صفحه */
export const HORIZONTAL_MARGIN = 12;
/** فاصلهٔ عمودی پاپ‌آپ از واژهٔ کلیک‌شده */
export const ANCHOR_GAP = 8;

export function computeLookupPosition(input: LookupAnchorInput): LookupPositionResult {
  const vw = Math.max(320, input.viewportWidth);
  const vh = Math.max(400, input.viewportHeight);
  const wordBottom = input.y;
  const wordTop = input.anchorTop ?? Math.max(SAFE_HEADER_TOP, input.y - 24);

  if (vw < MOBILE_SHEET_BREAKPOINT) {
    const safeTop = input.isFullscreen ? 14 : SAFE_HEADER_TOP;
    const safeBottom = input.isFullscreen ? 14 : SAFE_MOBILE_NAV_BOTTOM;
    const availableHeight = Math.max(240, vh - safeTop - safeBottom);
    const maxHeight = Math.min(availableHeight, Math.round(vh * (input.isFullscreen ? 0.90 : 0.84)));
    return {
      placement: "mobile-sheet",
      width: vw - HORIZONTAL_MARGIN * 2,
      maxHeight,
    };
  }

  const width = Math.min(DESKTOP_POPOVER_WIDTH, vw - HORIZONTAL_MARGIN * 2);
  const left = Math.min(
    Math.max(input.x - width / 2, HORIZONTAL_MARGIN),
    vw - width - HORIZONTAL_MARGIN,
  );

  const spaceBelow = vh - SAFE_DESKTOP_BOTTOM - (wordBottom + ANCHOR_GAP);
  const spaceAbove = wordTop - ANCHOR_GAP - SAFE_HEADER_TOP;
  const preferredMax = Math.min(Math.round(vh * 0.78), DESKTOP_PREFERRED_MAX_HEIGHT);
  const fullVerticalBudget = vh - SAFE_HEADER_TOP - SAFE_DESKTOP_BOTTOM;

  // روی نمایشگرهای عریض دسکتاپ، اگر واژه وسط عمودی صفحه باشد و بالا/پایین جای کافی برای ارتفاع مطلوب نداشته باشد،
  // پاپ‌آپ کنار واژه باز می‌شود تا هم واژه دیده شود و هم ارتفاع کامل ۵۴۰px در اختیار اسکرول باشد.
  if (vw >= 1024 && spaceBelow < 460 && spaceAbove < 460 && fullVerticalBudget >= 500) {
    const sideGap = 88;
    const leftCandidate = input.x - sideGap - width;
    const rightCandidate = input.x + sideGap;
    const canPlaceLeft = leftCandidate >= HORIZONTAL_MARGIN;
    const canPlaceRight = rightCandidate + width <= vw - HORIZONTAL_MARGIN;
    if (canPlaceLeft || canPlaceRight) {
      const sideLeft = canPlaceLeft && (!canPlaceRight || leftCandidate >= vw - (rightCandidate + width))
        ? leftCandidate
        : rightCandidate;
      const maxHeight = Math.min(preferredMax, fullVerticalBudget);
      const top = Math.min(
        Math.max(wordTop - 120, SAFE_HEADER_TOP),
        vh - SAFE_DESKTOP_BOTTOM - maxHeight,
      );
      return { placement: "side", left: Math.round(sideLeft), top: Math.round(top), width, maxHeight };
    }
  }

  if (spaceBelow >= 280 || spaceBelow >= spaceAbove) {
    const maxHeight = Math.max(220, Math.min(preferredMax, spaceBelow));
    const top = Math.max(
      SAFE_HEADER_TOP,
      Math.min(wordBottom + ANCHOR_GAP, vh - SAFE_DESKTOP_BOTTOM - maxHeight),
    );
    return { placement: "bottom", left, top, width, maxHeight };
  }

  const maxHeight = Math.max(220, Math.min(preferredMax, spaceAbove));
  const bottom = Math.max(SAFE_DESKTOP_BOTTOM, vh - (wordTop - ANCHOR_GAP));
  return { placement: "top", left, bottom, width, maxHeight };
}

/**
 * محاسبهٔ میزان اسکرول عمودی مورد نیاز در موبایل تا واژهٔ کلیک‌شده بالای شیت پایینی و زیر هدر بالا دیده شود.
 * خروجی `0` یعنی واژه هم‌اکنون در ناحیهٔ امن دید قرار دارد.
 */
export function computeMobileAnchorScrollDelta(params: {
  wordTop: number;
  wordBottom: number;
  viewportWidth: number;
  viewportHeight: number;
  sheetHeight?: number;
  isFullscreen?: boolean;
  topOffset?: number;
}): number {
  const { wordTop, wordBottom, viewportWidth, viewportHeight, sheetHeight, isFullscreen, topOffset } = params;
  if (viewportWidth >= MOBILE_SHEET_BREAKPOINT) return 0;

  const pos = computeLookupPosition({
    x: viewportWidth / 2,
    y: wordBottom,
    anchorTop: wordTop,
    viewportWidth,
    viewportHeight,
    isFullscreen,
  });
  const safeTop = Math.max(isFullscreen ? 14 : SAFE_HEADER_TOP, Math.ceil(topOffset ?? 0));
  const safeBottom = isFullscreen ? 14 : SAFE_MOBILE_NAV_BOTTOM;
  const effectiveSheetHeight = sheetHeight ?? pos.maxHeight;
  const sheetTop = viewportHeight - safeBottom - effectiveSheetHeight;
  const minVisibleTop = safeTop + 12;
  const rawMaxVisibleBottom = sheetTop - 16;

  // اگر شیت موبایل تقریباً تمام فضای امن ارتفاع را گرفته باشد، اسکرول صفحه باعث رفتن واژه
  // به زیر هدر یا نوار پیشرفت مطالعه می‌شود؛ پس موقعیت اسکرول کاربر را دست‌نخورده نگه می‌داریم.
  if (rawMaxVisibleBottom < minVisibleTop + 44) return 0;

  if (wordBottom > rawMaxVisibleBottom) {
    const needed = Math.round(wordBottom - rawMaxVisibleBottom + 16);
    const maxSafeScroll = Math.max(0, Math.round(wordTop - minVisibleTop));
    return Math.min(needed, maxSafeScroll);
  }
  if (wordTop < minVisibleTop) {
    return Math.round(wordTop - minVisibleTop - 12);
  }
  return 0;
}
