"use client";

import { useEffect, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { stopSpeaking } from "@/lib/speak";
import { OPEN_VOICE_SETTINGS_EVENT } from "./voice-settings-helpers";
import { VoiceSettingsPanel } from "./voice-settings-panel";

/**
 * دیالوگ سراسری تنظیمات صدا و لهجه — از طریق منوی ابزارهای هدر یا کشوی موبایل
 * با رویداد `visionone:open-voice-settings` باز می‌شود.
 */
export function VoiceSettingsDialog() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_VOICE_SETTINGS_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_VOICE_SETTINGS_EVENT, onOpen);
  }, []);

  function handleOpenChange(next: boolean) {
    if (!next) stopSpeaking();
    setOpen(next);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[85dvh] w-[calc(100vw-2rem)] max-w-sm overflow-y-auto overscroll-contain rounded-xl p-4 sm:p-5">
        <DialogHeader className="pl-7 text-right">
          <DialogTitle className="flex items-center gap-2 text-base font-bold">
            <SlidersHorizontal size={16} className="text-primary" aria-hidden />
            <span>تنظیمات صدا و لهجه</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            موتور پخش، لهجهٔ بریتیش/امریکن و سرعت روخوانی را برای کل کتابخانه تنظیم کن.
          </DialogDescription>
        </DialogHeader>
        <VoiceSettingsPanel active={open} />
      </DialogContent>
    </Dialog>
  );
}
