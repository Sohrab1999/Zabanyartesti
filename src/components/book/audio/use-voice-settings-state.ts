"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { getBrowserVoiceCapabilities, speak, stopSpeaking } from "@/lib/speak";
import { clearOfflineAudioCache, getOfflineAudioCacheCount } from "@/lib/speak-cloud-cache";
import { resolveEffectiveEngine, type BrowserVoiceCapabilities } from "@/lib/voice-helpers";
import { useVoiceAccent, useVoiceEngine, useVoiceSpeed } from "@/lib/voice-store";
import { VOICE_TEST_SENTENCE } from "./voice-settings-helpers";

/** هوک مشترک برای خواندن و پایش تغییرات صداهای انگلیسی مرورگر (`voiceschanged`) */
export function useBrowserVoiceCapabilities(): BrowserVoiceCapabilities | null {
  const [caps, setCaps] = useState<BrowserVoiceCapabilities | null>(null);

  useEffect(() => {
    let cancelled = false;
    const probe = () => {
      void getBrowserVoiceCapabilities().then((next) => {
        if (!cancelled) setCaps(next);
      });
    };
    probe();
    if (typeof speechSynthesis !== "undefined") {
      try {
        speechSynthesis.addEventListener("voiceschanged", probe);
        return () => {
          cancelled = true;
          try { speechSynthesis.removeEventListener("voiceschanged", probe); } catch { /* noop */ }
        };
      } catch {
        /* برخی مرورگرها addEventListener روی speechSynthesis ندارند */
      }
    }
    return () => { cancelled = true; };
  }, []);

  return caps;
}

/**
 * هوک مدیریت وضعیت پنل تنظیمات صدا:
 * خواندن قابلیت‌های مرورگر، پخش/توقف «تست صدا» و آمار/پاک‌سازی کش صوتی آفلاین.
 */
export function useVoiceSettingsState(active = true) {
  const { speed, setSpeed } = useVoiceSpeed();
  const { engine, setEngine } = useVoiceEngine();
  const { accent, setAccent } = useVoiceAccent();

  const caps = useBrowserVoiceCapabilities();
  const [cacheCount, setCacheCount] = useState<number>(0);
  const [clearingCache, setClearingCache] = useState(false);
  const [testing, setTesting] = useState(false);
  const testingRef = useRef(false);

  const refreshCacheCount = useCallback(async () => {
    const count = await getOfflineAudioCacheCount();
    setCacheCount(count);
  }, []);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    void getOfflineAudioCacheCount().then((count) => {
      if (!cancelled) setCacheCount(count);
    });
    return () => { cancelled = true; };
  }, [active]);

  useEffect(() => {
    return () => {
      if (testingRef.current) {
        testingRef.current = false;
        stopSpeaking();
      }
    };
  }, []);

  const toggleTestVoice = useCallback(() => {
    if (testingRef.current) {
      testingRef.current = false;
      setTesting(false);
      stopSpeaking();
      return;
    }
    testingRef.current = true;
    setTesting(true);
    void speak(VOICE_TEST_SENTENCE, {
      accent,
      speed,
      onEnd: () => {
        testingRef.current = false;
        setTesting(false);
        void refreshCacheCount();
      },
      onError: () => {
        testingRef.current = false;
        setTesting(false);
      },
    });
  }, [accent, speed, refreshCacheCount]);

  const handleClearCache = useCallback(async () => {
    setClearingCache(true);
    try {
      await clearOfflineAudioCache();
      setCacheCount(0);
      toast.success("کش صوتی آفلاین پاک شد");
    } finally {
      setClearingCache(false);
    }
  }, []);

  const nativeAvailable = caps ? caps.hasAny : null;
  const effectiveEngine = resolveEffectiveEngine(engine, nativeAvailable);

  return {
    speed, setSpeed, engine, setEngine, accent, setAccent,
    caps, nativeAvailable, effectiveEngine,
    cacheCount, clearingCache, testing, toggleTestVoice, handleClearCache,
  };
}
