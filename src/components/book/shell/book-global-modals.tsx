"use client";

import dynamic from "next/dynamic";
import { GamificationToasts, ConfettiCanvas } from "@/components/book/confetti";
import { DeepLinkGate } from "@/components/book/deep-link-gate";
import { WhatsNewDialog } from "@/components/book/whats-new";
import { PwaInstallGuide } from "@/components/book/pwa-install-guide";
import { GlobalBrochureHost } from "@/components/book/brochure/global-brochure-host";
import { VoiceSettingsDialog } from "@/components/book/audio/voice-settings-dialog";

const KpiDashboard = dynamic(() => import("@/components/book/kpi-dashboard"), {
  ssr: false,
});

export function BookGlobalModals() {
  return (
    <>
      <GamificationToasts />
      <ConfettiCanvas />
      <DeepLinkGate />
      <WhatsNewDialog />
      <PwaInstallGuide />
      <GlobalBrochureHost />
      <VoiceSettingsDialog />
      <KpiDashboard />
    </>
  );
}
