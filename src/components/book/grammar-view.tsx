"use client";

import { GrammarLibrary } from "./grammar-library";

/**
 * نمای مستقل «استودیو درسنامه‌های گرامر»:
 * بدون باکس‌های تکراری در بالای صفحه؛ ناوبری و دسترسی به آزمایشگاه افعال بی‌قاعده
 * یکپارچه در سایدبار دسکتاپ و کشوی موبایل ارائه می‌شود.
 */
export function GrammarView() {
  return (
    <section aria-label="استودیو درسنامه‌های گرامر">
      <h1 className="sr-only">استودیو درسنامه‌های گرامر</h1>
      <GrammarLibrary />
    </section>
  );
}
