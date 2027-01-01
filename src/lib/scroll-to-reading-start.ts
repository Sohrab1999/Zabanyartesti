const DEFAULT_HEADER_OFFSET = 72;
const READING_TOP_GAP = 12;

export function getStickyHeaderOffset(): number {
  if (typeof window === "undefined") return DEFAULT_HEADER_OFFSET;
  const stickyHeader = document.querySelector<HTMLElement>("header.sticky, header.fixed");
  if (!stickyHeader) return DEFAULT_HEADER_OFFSET;
  const rect = stickyHeader.getBoundingClientRect();
  return rect.height > 0 ? Math.ceil(rect.bottom) + READING_TOP_GAP : DEFAULT_HEADER_OFFSET;
}

export function scrollElementToReadingStart(
  el: HTMLElement | null | undefined,
  options?: { onlyIfOutOfView?: boolean; behavior?: ScrollBehavior },
): void {
  if (typeof window === "undefined" || !el) return;
  const offset = getStickyHeaderOffset();
  const rect = el.getBoundingClientRect();
  if (options?.onlyIfOutOfView && rect.top >= offset && rect.top <= window.innerHeight * 0.45) {
    return;
  }
  const prefersReduced =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const behavior = prefersReduced ? "auto" : (options?.behavior ?? "smooth");
  const top = Math.max(0, window.scrollY + rect.top - offset);
  window.scrollTo({ top, behavior });
}

export function scheduleScrollToReadingStart(
  getTarget: () => HTMLElement | null | undefined,
  options?: { onlyIfOutOfView?: boolean; behavior?: ScrollBehavior },
): void {
  if (typeof window === "undefined") return;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      scrollElementToReadingStart(getTarget(), options);
    });
  });
}
