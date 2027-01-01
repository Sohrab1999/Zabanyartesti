"use client";

import { useEffect, useState } from "react";
import { Cpu, Download, Loader2, Power, Trash2, UserRound } from "lucide-react";
import { toast } from "sonner";
import {
  clearPhononOfflineModel, loadPhononModel, probePhononCache, setPhononEnabled, setPhononVoice, usePhononStatus,
} from "@/lib/phonon-tts-client";
import { PHONON_VOICE_CATALOG } from "@/lib/phonon-voice-catalog";
import { getStaticAudioStats, type StaticAudioStats } from "@/lib/static-audio-manifest";
import { cn, faNum } from "@/lib/utils";

interface PhononOfflineSectionProps { active?: boolean; }
const formatMbFa = (bytes: number) => (bytes / (1024 * 1024)).toLocaleString("fa-IR", { maximumFractionDigits: 1 });
const UK_VOICES = PHONON_VOICE_CATALOG.filter((v) => v.accent === "uk");
const US_VOICES = PHONON_VOICE_CATALOG.filter((v) => v.accent === "us");

/** بخش اختیاری صدای طبیعی آفلاین Phonon همراه با انتخاب گویندهٔ بریتیش/امریکن */
export function PhononOfflineSection({ active = true }: PhononOfflineSectionProps) {
  const phonon = usePhononStatus();
  const [removing, setRemoving] = useState(false);
  const [staticStats, setStaticStats] = useState<StaticAudioStats | null>(null);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    void probePhononCache();
    void getStaticAudioStats().then((stats) => { if (!cancelled) setStaticStats(stats); });
    return () => { cancelled = true; };
  }, [active]);

  const isLoading = phonon.status === "loading";
  const isAvailable = phonon.status === "ready" || phonon.cached;
  const builtinVoices = phonon.modelVoices.filter((v) => !PHONON_VOICE_CATALOG.some((c) => c.id === v));

  async function handleEnableOrDownload() {
    if (isAvailable) {
      const next = !phonon.enabled;
      setPhononEnabled(next);
      toast.success(next ? "صدای طبیعی آفلاین فعال شد" : "صدای طبیعی آفلاین موقتاً غیرفعال شد");
      return;
    }
    if (await loadPhononModel()) toast.success("مدل صدای طبیعی آفلاین آماده است");
  }

  async function handleDelete() {
    setRemoving(true);
    try {
      await clearPhononOfflineModel();
      toast.success("مدل آفلاین Phonon از حافظهٔ مرورگر حذف شد");
    } finally {
      setRemoving(false);
    }
  }

  return (
    <section className="space-y-2 border-t pt-2" aria-label="صدای طبیعی آفلاین Phonon">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
          <Cpu size={13} className="shrink-0 text-primary" aria-hidden />
          <span>صدای طبیعی آفلاین (Phonon)</span>
        </p>
        {isAvailable && (
          <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[11px] font-bold text-primary">
            {phonon.device === "webgpu" ? "WebGPU" : phonon.enabled ? "فعال" : "آماده"}
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-1.5 rounded-lg border border-primary/25 bg-primary/5 p-2">
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-foreground tabular-nums">
            <span className="flex items-center gap-1.5">
              <Loader2 size={12} className="animate-spin text-primary" aria-hidden />
              <span>در حال دانلود مدل داخل مرورگر…</span>
            </span>
            <span>{faNum(phonon.percent)}٪</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-sm bg-muted">
            <div className="h-full bg-primary transition-all duration-200" style={{ width: `${Math.max(4, phonon.percent)}%` }} />
          </div>
          {phonon.totalBytes > 0 && (
            <p className="text-[11px] text-muted-foreground tabular-nums">
              {formatMbFa(phonon.loadedBytes)} از {formatMbFa(phonon.totalBytes)} مگابایت
            </p>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleEnableOrDownload()}
            aria-pressed={isAvailable && phonon.enabled}
            className={cn(
              "inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
              isAvailable && phonon.enabled
                ? "border-primary/40 bg-primary/10 text-primary hover:bg-primary/15"
                : "border-border bg-background text-foreground hover:border-primary/40 hover:bg-primary/5",
            )}
          >
            {isAvailable ? <Power size={13} aria-hidden /> : <Download size={13} aria-hidden />}
            <span>
              {isAvailable
                ? phonon.enabled ? "فعال — استفاده از Phonon" : "فعال‌سازی مدل دانلودشده"
                : "دانلود مدل آفلاین (~۶۵ مگابایت)"}
            </span>
          </button>
          {isAvailable && (
            <button
              type="button" disabled={removing} onClick={() => void handleDelete()}
              aria-label="حذف مدل آفلاین Phonon" title="حذف مدل از کش مرورگر"
              className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border border-border/70 text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
            >
              <Trash2 size={13} aria-hidden />
            </button>
          )}
        </div>
      )}

      {isAvailable && (
        <label className="block space-y-1">
          <span className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground">
            <UserRound size={12} className="text-primary" aria-hidden /><span>گویندهٔ Phonon</span>
          </span>
          <select
            value={phonon.selectedVoice} onChange={(e) => setPhononVoice(e.target.value)} aria-label="انتخاب گویندهٔ Phonon"
            className="min-h-9 w-full rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
          >
            <option value="auto">پیش‌فرض مدل (آفلاین)</option>
            {builtinVoices.length > 0 && <optgroup label="صداهای داخلی مدل">{builtinVoices.map((n) => <option key={n} value={n}>{n}</option>)}</optgroup>}
            <optgroup label="بریتیش (UK) — حدود ۲۵۰ کیلوبایت">{UK_VOICES.map((v) => <option key={v.id} value={v.id}>{v.labelFa}</option>)}</optgroup>
            <optgroup label="امریکن (US) — حدود ۲۵۰ کیلوبایت">{US_VOICES.map((v) => <option key={v.id} value={v.id}>{v.labelFa}</option>)}</optgroup>
          </select>
        </label>
      )}

      {phonon.error && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-2.5 py-1.5 text-[11px] leading-4 text-destructive">
          {phonon.error}
        </p>
      )}
      <p className="text-[11px] leading-4 text-muted-foreground tabular-nums">
        {staticStats?.available
          ? `بستهٔ صوتی آمادهٔ کتاب‌ها فعال است (${faNum(staticStats.count)} تلفظ سبک آفلاین).`
          : "تا دانلود نکنید حجمی مصرف نمی‌شود و صدای فعلی کار می‌کند."}
      </p>
    </section>
  );
}
