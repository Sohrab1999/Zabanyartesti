"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { readUserName } from "@/lib/name-store";
import { safeReadJson } from "@/lib/safe-json";

export type MemoryImageSource = "ai" | "fallback-card";
export interface MemoryImageState {
  word: string;
  data: string;
  source: MemoryImageSource | null;
  loading: boolean;
}

const memoryImageCache = new Map<string, { data: string; source: MemoryImageSource }>();
const MEMORY_IMG_CAP = 40;
const EMPTY_MEM_IMG: MemoryImageState = { word: "", data: "", source: null, loading: false };
const FALLBACK_WITH_ATLAS_TOAST = "تصویرساز هوش مصنوعی فعلاً فعال نیست؛ تصویر آمادهٔ واژه در بالا نمایش داده شده است.";

/** تشخیص دقیق منبع تصویر برگشتی از API (`ai` یا `fallback-card`) */
export function resolveMemoryImageSource(
  payload: { image?: string; source?: string; fallback?: boolean } | null | undefined,
  fallbackHeader?: string | null,
): MemoryImageSource {
  if (payload?.source === "ai" || payload?.source === "fallback-card") return payload.source;
  if (payload?.fallback || fallbackHeader === "pedagogical-local" || payload?.image?.startsWith("PHN2Zy")) {
    return "fallback-card";
  }
  return "ai";
}

export const shouldSuppressFallbackForAtlasWord = (source: MemoryImageSource, hasAtlasImage: boolean): boolean =>
  source === "fallback-card" && hasAtlasImage;

export function useWordMemoryImage(word: string, meaning: string, options?: { hasAtlasImage?: boolean }) {
  const hasAtlasImage = Boolean(options?.hasAtlasImage);
  const [memImg, setMemImg] = useState<MemoryImageState>(EMPTY_MEM_IMG);
  const activeWordRef = useRef(word);
  const abortRef = useRef<AbortController | null>(null);
  const aliveRef = useRef(true);

  useEffect(() => {
    activeWordRef.current = word;
    abortRef.current?.abort();
    abortRef.current = null;
  }, [word]);

  useEffect(() => {
    aliveRef.current = true;
    return () => { aliveRef.current = false; abortRef.current?.abort(); };
  }, []);

  const activeMemImg = memImg.word === word ? memImg : EMPTY_MEM_IMG;

  function applyResult(reqWord: string, data: string, source: MemoryImageSource) {
    if (shouldSuppressFallbackForAtlasWord(source, hasAtlasImage)) {
      toast.info(FALLBACK_WITH_ATLAS_TOAST);
      setMemImg(EMPTY_MEM_IMG);
      return;
    }
    setMemImg({ word: reqWord, data, source, loading: false });
  }

  async function loadMemoryImage() {
    if (!word || activeMemImg.loading) return;
    const hit = memoryImageCache.get(word);
    if (hit) { applyResult(word, hit.data, hit.source); return; }

    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const reqWord = word;
    setMemImg({ word: reqWord, data: "", source: null, loading: true });
    try {
      const guest = readUserName();
      const res = await fetch("/api/word-image", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(guest ? { "x-visionone-name": guest } : {}) },
        signal: ctrl.signal,
        body: JSON.stringify({ word: reqWord, meaning }),
      });
      const payload = await safeReadJson<{ image?: string; source?: string; fallback?: boolean; error?: string }>(res);
      if (ctrl.signal.aborted || !aliveRef.current || activeWordRef.current !== reqWord) return;
      if (!res.ok || !payload?.image) {
        toast.error(payload?.error ?? "تصویر حافظه ساخته نشد — دوباره تلاش کن");
        setMemImg(EMPTY_MEM_IMG);
        return;
      }
      const source = resolveMemoryImageSource(payload, res.headers.get("X-AI-Fallback"));
      memoryImageCache.set(reqWord, { data: payload.image, source });
      while (memoryImageCache.size > MEMORY_IMG_CAP) {
        const oldest = memoryImageCache.keys().next();
        if (oldest.done) break;
        memoryImageCache.delete(oldest.value);
      }
      applyResult(reqWord, payload.image, source);
    } catch {
      if (aliveRef.current && !ctrl.signal.aborted && activeWordRef.current === reqWord) {
        toast.error("خطا در ارتباط با تصویرساز حافظه — اتصال را بررسی کن و دوباره تلاش کن");
        setMemImg(EMPTY_MEM_IMG);
      }
    } finally {
      if (abortRef.current === ctrl) abortRef.current = null;
    }
  }

  const clearMemoryImage = () => { abortRef.current?.abort(); abortRef.current = null; setMemImg(EMPTY_MEM_IMG); };
  return { memImg: activeMemImg, loadMemoryImage, clearMemoryImage };
}
