/** قلاب شروع سرور Next.js — گرم‌سازی تنبل پس‌زمینهٔ ایندکس دیکشنری ۱۱ کتاب جهت حذف Cold Start */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NODE_ENV !== "production") return;

  const timer = setTimeout(() => {
    void import("@/lib/dictionary/local-aggregator")
      .then((m) => m.warmupLocalUniversalIndex())
      .catch(() => undefined);
  }, 400);
  if (typeof timer === "object" && "unref" in timer) timer.unref();
}
