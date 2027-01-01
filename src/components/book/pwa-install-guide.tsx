"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle, Check, CircleCheck, Copy, Leaf, Monitor, Share2, Smartphone, Wifi, Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { detectPwaStandalone, triggerQuickInstall, usePwaState } from "@/lib/pwa-store";
import {
  detectInAppBrowser, INSTALL_STEPS_BY_PLATFORM, resolveInstallGuideTab,
  type InAppBrowserInfo, type InstallStep, type InstallTab,
} from "./pwa/install-guide-data";
import { InstallPlatformVisual } from "./pwa/install-platform-visual";
import { OfflineBookCard } from "./pwa/offline-book-card";

export const OPEN_INSTALL_EVENT = "visionone:open-install";
export const detectStandaloneMode = detectPwaStandalone;

function StepList({ steps }: { steps: InstallStep[] }) {
  return (
    <ol className="space-y-2">
      {steps.map((s) => (
        <li key={s.n} className="flex items-start gap-2.5">
          <span
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-[11px] font-bold tabular-nums text-primary"
            aria-hidden
          >
            {s.n}
          </span>
          <span className="text-[12.5px] font-medium leading-6 text-foreground">{s.text}</span>
        </li>
      ))}
    </ol>
  );
}

const DEFAULT_IN_APP: InAppBrowserInfo = {
  isInApp: false, appName: null, targetBrowser: "Chrome", hint: "",
};

export function PwaInstallGuide() {
  const { isStandalone, canPrompt, swReady } = usePwaState();
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<InstallTab>("desktop");
  const [inApp, setInApp] = useState<InAppBrowserInfo>(DEFAULT_IN_APP);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onOpen = (ev: Event) => {
      const detail = (ev as CustomEvent<{ userAgent?: string; tab?: InstallTab }>).detail;
      const ua = detail?.userAgent ?? (typeof navigator !== "undefined" ? navigator.userAgent : "");
      setActiveTab(detail?.tab ?? resolveInstallGuideTab(ua));
      setInApp(detectInAppBrowser(ua));
      setOpen(true);
    };
    window.addEventListener(OPEN_INSTALL_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_INSTALL_EVENT, onOpen);
  }, []);

  async function handleQuickInstall() {
    const outcome = await triggerQuickInstall();
    if (outcome === "accepted") {
      toast.success("کتابخانه ویژن در حال نصب روی دستگاه شماست");
    } else if (outcome === "dismissed") {
      toast.info("نصب لغو شد — هر زمان خواستی از منوی مرورگر در دسترس است");
    } else {
      toast.error("نصب خودکار ممکن نشد — طبق مراحل زیر اقدام کن");
    }
  }

  async function copyAppLink() {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      toast.success(`لینک مستقیم کپی شد — در ${inApp.targetBrowser} جای‌گذاری کن`);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("کپی خودکار انجام نشد");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        className="max-h-[88dvh] max-w-lg gap-3.5 overflow-y-auto rounded-2xl p-5 sm:p-6"
        dir="rtl"
      >
        <DialogHeader className="pl-10 text-right">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold">
              <Smartphone size={19} className="shrink-0 text-primary" aria-hidden />
              نصب کتابخانه ویژن
            </DialogTitle>
            <span
              className={
                swReady
                  ? "inline-flex items-center gap-1 rounded-md bg-emerald-500/12 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300"
                  : "inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground"
              }
            >
              <Wifi size={12} aria-hidden />
              {swReady ? "آماده کار آفلاین" : "در حال آماده‌سازی آفلاین"}
            </span>
          </div>
          <DialogDescription className="text-right text-[12.5px] leading-6">
            کتابخانه ویژن مثل یک اپ واقعی نصب می‌شود تا بدون تایپ آدرس و حتی هنگام قطعی اینترنت، با یک لمس باز شود.
          </DialogDescription>
        </DialogHeader>

        {isStandalone && (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs font-bold leading-6 text-emerald-800 dark:text-emerald-200">
            <CircleCheck size={16} className="mt-0.5 shrink-0" aria-hidden />
            اپلیکیشن کتابخانه ویژن هم‌اکنون روی دستگاه شما نصب و فعال است.
          </div>
        )}

        {inApp.isInApp && (
          <div className="space-y-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs leading-5 text-amber-900 dark:text-amber-200">
            <p className="flex items-start gap-2 font-bold">
              <AlertTriangle size={15} className="mt-0.5 shrink-0" aria-hidden />
              <span>{inApp.hint}</span>
            </p>
            <Button
              type="button"
              size="sm"
              onClick={() => void copyAppLink()}
              className="min-h-10 w-full gap-1.5 rounded-lg text-xs font-bold"
            >
              {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
              {copied ? "لینک کپی شد — در مرورگر باز کن" : `کپی لینک و باز کردن در ${inApp.targetBrowser}`}
            </Button>
          </div>
        )}

        {!isStandalone && canPrompt && (
          <Button
            type="button"
            onClick={() => void handleQuickInstall()}
            className="min-h-11 w-full gap-2 rounded-xl text-sm font-bold"
          >
            <Zap size={16} aria-hidden /> نصب فوری با یک لمس
          </Button>
        )}

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as InstallTab)} dir="rtl">
          <TabsList className="grid w-full grid-cols-3 bg-card p-1">
            <TabsTrigger value="android" className="min-h-9 gap-1.5 text-xs">
              <Smartphone size={14} aria-hidden /> اندروید
            </TabsTrigger>
            <TabsTrigger value="ios" className="min-h-9 gap-1.5 text-xs">
              <Share2 size={14} aria-hidden /> آیفون / آیپد
            </TabsTrigger>
            <TabsTrigger value="desktop" className="min-h-9 gap-1.5 text-xs">
              <Monitor size={14} aria-hidden /> دسکتاپ
            </TabsTrigger>
          </TabsList>

          {(["android", "ios", "desktop"] as const).map((tab) => (
            <TabsContent key={tab} value={tab} className="rise-in mt-3.5 space-y-3.5">
              <InstallPlatformVisual platform={tab} />
              <StepList steps={INSTALL_STEPS_BY_PLATFORM[tab]} />
            </TabsContent>
          ))}
        </Tabs>

        <OfflineBookCard />

        <p className="flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2.5 text-xs font-medium text-foreground">
          <Leaf size={15} className="shrink-0 text-primary" aria-hidden />
          رایگان، بدون تبلیغ و مقاوم در برابر قطعی اینترنت.
        </p>

        <Button
          type="button"
          variant="outline"
          onClick={() => void copyAppLink()}
          className="min-h-10 w-full gap-2 rounded-lg text-xs font-bold"
        >
          {copied ? <Check size={14} className="text-emerald-600" aria-hidden /> : <Copy size={14} aria-hidden />}
          {copied ? "لینک مستقیم کپی شد" : "کپی لینک مستقیم کتابخانه (برای Safari / Chrome)"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}

export default PwaInstallGuide;
