"use client";

/**
 * مدیریت متمرکز دانلود Blob و ردیابی/پاکسازی ایمن تایمرهای `URL.revokeObjectURL`.
 */

const pendingRevokes = new Map<string, ReturnType<typeof setTimeout>>();

export function getPendingObjectUrlCount(): number {
  return pendingRevokes.size;
}

export function scheduleObjectUrlRevoke(url: string, delayMs = 4000): void {
  const existing = pendingRevokes.get(url);
  if (existing) clearTimeout(existing);
  const timer = setTimeout(() => {
    pendingRevokes.delete(url);
    try {
      URL.revokeObjectURL(url);
    } catch {
      /* noop */
    }
  }, delayMs);
  pendingRevokes.set(url, timer);
}

export function flushPendingObjectUrlRevokes(): void {
  for (const [url, timer] of pendingRevokes.entries()) {
    clearTimeout(timer);
    pendingRevokes.delete(url);
    try {
      URL.revokeObjectURL(url);
    } catch {
      /* noop */
    }
  }
}

export function downloadBlob(blob: Blob, filename: string, revokeDelayMs = 4000): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  scheduleObjectUrlRevoke(url, revokeDelayMs);
}
