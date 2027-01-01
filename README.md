# Zabanyartesti

برنامه آموزشی زبان انگلیسی مبتنی بر Next.js و Prisma.

## اجرای محلی

Node.js 22 و npm را نصب کنید. سپس `npm install`، `npx prisma generate` و `npm run dev` را اجرا کنید. برنامه برای داده‌های پایدار به SQLite نیاز دارد. تنظیمات نمونه در `.env.example` است.

## Cloudflare Pages

این برنامه APIهای پویا و پایگاه داده دارد. Cloudflare Pages خروجی ایستای Next.js را میزبانی می‌کند و اجرای مستقیم سرور Node.js و SQLite محلی را فراهم نمی‌کند. برای حفظ قابلیت‌ها، اتصال Pages Functions به یک سرور جداگانه Next.js در این مخزن آماده شده است.

در Cloudflare Pages مخزن را متصل کنید و تنظیمات زیر را وارد کنید.

- Build command: `node scripts/build-pages.mjs`
- Build output directory: `pages-dist`
- متغیر زمان اجرا: `APP_ORIGIN` با نشانی HTTPS سرور فعال Next.js، مانند `https://app.example.com`

پوشه `functions` باید در ریشه مخزن باقی بماند. درخواست‌های صفحه و API از طریق Pages Functions به سرور اصلی ارسال می‌شوند. بدون APP_ORIGIN پاسخ 503 دریافت می‌شود. سرور اصلی باید جداگانه با Node.js و فضای پایدار SQLite راه‌اندازی شود. برای ورود کاربران، نشانی عمومی Pages را نیز در تنظیمات URL برنامه احراز هویت سرور لحاظ کنید.

راهنمای رسمی محدودیت‌ها و گزینه اجرای کامل در [Cloudflare](https://developers.cloudflare.com/pages/framework-guides/nextjs/) آمده است. اجرای مستقیم روی Workers نیازمند سازگارسازی وابستگی‌های سرور و پایگاه داده است.
