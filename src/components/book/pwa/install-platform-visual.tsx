"use client";

import {
  ArrowLeft, Download, Globe, Monitor, MoreVertical, PlusSquare, Share, Smartphone,
} from "lucide-react";
import type { InstallTab } from "./install-guide-data";

interface VisualNodeProps {
  icon: React.ReactNode;
  title: string;
  caption: string;
  highlight?: boolean;
}

function VisualNode({ icon, title, caption, highlight = false }: VisualNodeProps) {
  return (
    <div
      className={
        highlight
          ? "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl border border-primary/35 bg-primary/10 px-2 py-2.5 text-center"
          : "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl border border-border/70 bg-background/85 px-2 py-2.5 text-center"
      }
    >
      <span
        className={
          highlight
            ? "flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"
            : "flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-foreground"
        }
        aria-hidden
      >
        {icon}
      </span>
      <span className="text-[11.5px] font-bold leading-tight text-foreground">{title}</span>
      <span className="text-[10.5px] leading-tight text-muted-foreground">{caption}</span>
    </div>
  );
}

export function InstallPlatformVisual({ platform }: { platform: InstallTab }) {
  if (platform === "android") {
    return (
      <div
        aria-label="نمودار خلاصهٔ مراحل نصب در اندروید"
        className="flex items-center gap-1.5 rounded-xl border bg-card/70 p-2.5"
      >
        <VisualNode icon={<Globe size={15} />} title="مرورگر Chrome" caption="باز کردن سایت" />
        <ArrowLeft size={14} className="shrink-0 text-muted-foreground" aria-hidden />
        <VisualNode icon={<MoreVertical size={15} />} title="منوی سه‌نقطه" caption="گوشهٔ بالا" highlight />
        <ArrowLeft size={14} className="shrink-0 text-muted-foreground" aria-hidden />
        <VisualNode icon={<Download size={15} />} title="نصب برنامه" caption="افزودن به صفحه" />
      </div>
    );
  }

  if (platform === "ios") {
    return (
      <div
        aria-label="نمودار خلاصهٔ مراحل نصب در آیفون و آیپد"
        className="flex items-center gap-1.5 rounded-xl border bg-card/70 p-2.5"
      >
        <VisualNode icon={<Smartphone size={15} />} title="مرورگر Safari" caption="فقط در سافاری" />
        <ArrowLeft size={14} className="shrink-0 text-muted-foreground" aria-hidden />
        <VisualNode icon={<Share size={15} />} title="دکمهٔ Share" caption="نوار پایین صفحه" highlight />
        <ArrowLeft size={14} className="shrink-0 text-muted-foreground" aria-hidden />
        <VisualNode icon={<PlusSquare size={15} />} title="Home Screen" caption="تأیید با Add" />
      </div>
    );
  }

  return (
    <div
      aria-label="نمودار خلاصهٔ مراحل نصب در دسکتاپ"
      className="flex items-center gap-1.5 rounded-xl border bg-card/70 p-2.5"
    >
      <VisualNode icon={<Globe size={15} />} title="Chrome / Edge" caption="باز کردن سایت" />
      <ArrowLeft size={14} className="shrink-0 text-muted-foreground" aria-hidden />
      <VisualNode icon={<Download size={15} />} title="آیکون نوار آدرس" caption="گوشهٔ نوار آدرس" highlight />
      <ArrowLeft size={14} className="shrink-0 text-muted-foreground" aria-hidden />
      <VisualNode icon={<Monitor size={15} />} title="پنجرهٔ مستقل" caption="میانبر دسکتاپ" />
    </div>
  );
}
