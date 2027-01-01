import type { NextConfig } from "next";

process.env.NEXT_TELEMETRY_DISABLED ??= "1";

const nextConfig: NextConfig = {
  output: "standalone",
  turbopack: {
    resolveAlias: {
      "./wasm-threads/phonon_tts.js": "./src/lib/phonon-wasm-threads-stub.ts",
      "phonon-tts/wasm-threads/phonon_tts.js": "./src/lib/phonon-wasm-threads-stub.ts",
    },
  },
  allowedDevOrigins: [
    "**.run.app",
    "*.*.run.app",
    "*.run.app",
    "ais-dev-isoexl74uslpe5afxmh7s6-560979019060.asia-southeast1.run.app",
    "ais-pre-isoexl74uslpe5afxmh7s6-560979019060.asia-southeast1.run.app",
    "ais-dev-qmcptxr6tq4l7hjh3kppsj-560979019060.asia-southeast1.run.app",
    "ais-pre-qmcptxr6tq4l7hjh3kppsj-560979019060.asia-southeast1.run.app",
    "ais-dev-yixr6lub5krjscjqi2bale-189445772117.europe-west2.run.app",
    "ais-pre-yixr6lub5krjscjqi2bale-189445772117.europe-west2.run.app",
    "**.google.com",
    "**.googleusercontent.com",
    "**.space-z.ai",
    "localhost",
    "127.0.0.1",
  ],
  // ── کنترل رم در کانتینر ۴ گیگابایتی (tmpfs): اجرای هم‌زمان tsc درون فرایند Turbopack
  // باعث OOM (کد ۱۳۷) می‌شود؛ بنابراین تایپ‌چک جداگانه با `npx tsc --noEmit` اجرا می‌شود.
  typescript: {
    ignoreBuildErrors: true,
  },
  onDemandEntries: {
    maxInactiveAge: 15_000,
    pagesBufferLength: 2,
  },
  experimental: {
    cpus: 2,
    memoryBasedWorkersCount: true,
    optimizePackageImports: [
      "lucide-react",
      "recharts",
      "framer-motion",
      "@radix-ui/react-dialog",
      "@radix-ui/react-popover",
      "@radix-ui/react-tabs",
      "@radix-ui/react-select",
      "@radix-ui/react-tooltip",
      "@radix-ui/react-dropdown-menu",
      "@radix-ui/react-accordion",
    ],
    webpackMemoryOptimizations: true,
    turbopackPluginRuntimeStrategy: "workerThreads",
    turbopackGc: true,
    turbopackFileSystemCacheForDev: false,
    turbopackFileSystemCacheForBuild: false,
    serverSourceMaps: false,
  },
  reactStrictMode: false,
  // ── هدرهای امنیتی (فاز ۱۱ + اصلاح پیش‌نمایش) ──
  // camera/microphone=self چون اپ ASR (گفتار) و ضبط روایت دارد؛ geolocation/payment بسته است.
  // CSP عمداً تنظیم نمی‌شود: اسکریپت‌های inline جاسازی‌شدهٔ Next (هیدریشن/داده‌های RSC)
  // با CSP سخت‌گیرانه می‌شکنند و nonce در این محیط تک‌فایلی dev قابل نگهداری نیست —
  // در عوض nosniff/Referrer-Policy سطح پایه را پوشش می‌دهند.
  // frame-ancestors * (به‌جای X-Frame-Options: DENY): پنل پیش‌نمایش، اپ را داخل
  // iframe از مبدأ preview-chat-<session>.space-z.ai بار می‌کند؛ DENY باعث
  // «refused to connect» می‌شد. frame-ancestors فقط والد فریم را کنترل می‌کند و
  // با اسکریپت‌های inline تداخلی ندارد.
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors *" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(self), microphone=(self), geolocation=(), payment=()",
          },
          { key: "X-DNS-Prefetch-Control", value: "on" },
        ],
      },
    ];
  },
};

export default nextConfig;
