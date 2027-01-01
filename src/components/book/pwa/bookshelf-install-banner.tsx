"use client";

import { Smartphone, Zap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { triggerQuickInstall, usePwaState } from "@/lib/pwa-store";
import { OPEN_INSTALL_EVENT } from "../pwa-install-guide";

export function BookshelfInstallBanner() {
  const { isStandalone, canPrompt } = usePwaState();

  if (isStandalone) return null;

  async function handleAction() {
    if (!canPrompt) {
      window.dispatchEvent(new CustomEvent(OPEN_INSTALL_EVENT));
      return;
    }
    const outcome = await triggerQuickInstall();
    if (outcome === "accepted") {
      toast.success("کتابخانه ویژن در حال نصب روی دستگاه شماست");
    } else if (outcome === "dismissed") {
      toast.info("نصب لغو شد — هر زمان خواستی از همین بخش در دسترس است");
    } else {
      window.dispatchEvent(new CustomEvent(OPEN_INSTALL_EVENT));
    }
  }

  return (
    <div
      data-bookshelf-install-banner
      className="flex flex-col gap-3 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
          <Smartphone size={18} aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold text-foreground sm:text-[13px]">
            کتابخانه ویژن را مثل یک اپ روی گوشی یا رایانه نصب کن
          </p>
          <p className="mt-0.5 text-[11.5px] leading-5 text-muted-foreground">
            اجرای سریع با یک لمس، ذخیرهٔ پیشرفت در حالت آفلاین و بدون تبلیغ
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant={canPrompt ? "default" : "outline"}
          onClick={() => void handleAction()}
          className="min-h-10 w-full gap-1.5 rounded-lg px-3.5 text-xs font-bold sm:w-auto"
        >
          {canPrompt ? <Zap size={14} aria-hidden /> : <Smartphone size={14} aria-hidden />}
          {canPrompt ? "نصب فوری اپ" : "راهنمای نصب"}
        </Button>
      </div>
    </div>
  );
}
