"use client";

import { useCallback, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Move, X, ZoomIn, ZoomOut } from "lucide-react";
import { clampPanOffset, formatZoomLabelFa, LIGHTBOX_ZOOM_SCALE } from "@/lib/lightbox-pan";
import { cn } from "@/lib/utils";
import { cleanHeadword } from "@/lib/word-clean";
import { useLightboxDialog } from "./use-lightbox-dialog";
import { VocabLightboxFooter } from "./vocab-lightbox-footer";

interface VocabLightboxProps {
  word: string;
  phoneticUk?: string;
  phoneticUs?: string;
  meaningFa?: string;
  imageUrl: string;
  thumbUrl?: string;
  matchedToken?: string;
  onPrev?: () => void;
  onNext?: () => void;
  galleryLabel?: string;
  onClose: () => void;
}

/** مودال تمام‌صفحهٔ تصویر واژه نسل دوم: بارگذاری تدریجی thumb→full، زوم ۱٫۴×، تلفظ UK/US و پیمایش گالری */
export function VocabLightbox({
  word, phoneticUk, phoneticUs, meaningFa, imageUrl, thumbUrl,
  matchedToken, onPrev, onNext, galleryLabel, onClose,
}: VocabLightboxProps) {
  const displayWord = cleanHeadword(word) || word;
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const dragRef = useRef<{ id: number; startX: number; startY: number; baseX: number; baseY: number; moved: boolean } | null>(null);
  const [imgState, setImgState] = useState({ url: imageUrl, loaded: false, failed: false });
  const [zoomState, setZoomState] = useState({ url: imageUrl, zoomed: false, pan: { x: 0, y: 0 } });
  const [dragging, setDragging] = useState(false);

  const fullLoaded = imgState.url === imageUrl ? imgState.loaded : false;
  const fullFailed = imgState.url === imageUrl ? imgState.failed : false;
  const zoomed = zoomState.url === imageUrl ? zoomState.zoomed : false;
  const pan = zoomState.url === imageUrl ? zoomState.pan : { x: 0, y: 0 };

  useLightboxDialog({ dialogRef, closeBtnRef, onClose, onPrev, onNext });

  const fullImgRef = useCallback((el: HTMLImageElement | null) => {
    if (el && el.complete && el.naturalWidth > 0 && !fullLoaded) setImgState({ url: imageUrl, loaded: true, failed: false });
  }, [imageUrl, fullLoaded]);

  const toggleZoom = () => setZoomState((cur) => ({ url: imageUrl, zoomed: !(cur.url === imageUrl ? cur.zoomed : false), pan: { x: 0, y: 0 } }));

  function onStagePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!zoomed) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { id: e.pointerId, startX: e.clientX, startY: e.clientY, baseX: pan.x, baseY: pan.y, moved: false };
    setDragging(true);
  }

  function onStagePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId || !zoomed) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) d.moved = true;
    const rect = stageRef.current?.getBoundingClientRect();
    setZoomState({ url: imageUrl, zoomed: true, pan: clampPanOffset(d.baseX + dx, d.baseY + dy, rect?.width ?? 320, rect?.height ?? 320, LIGHTBOX_ZOOM_SCALE) });
  }

  function onStagePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    dragRef.current = null;
    setDragging(false);
    if (!d.moved) toggleZoom();
  }

  if (typeof document === "undefined") return null;
  const imgTransform = zoomed ? { transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${LIGHTBOX_ZOOM_SCALE})` } : undefined;
  const btnCls = "flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-border/70 bg-muted/60 text-foreground transition-colors hover:bg-muted disabled:opacity-35";

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 p-3 sm:p-4 backdrop-blur-sm animate-in fade-in duration-150"
      data-vocab-lightbox="true" onClick={(e) => { e.stopPropagation(); onClose(); }}
      role="dialog" aria-modal="true" aria-label={`تصویر واژه ${displayWord}`}
    >
      <div
        ref={dialogRef}
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-border/70 bg-card p-3.5 sm:p-4 shadow-2xl animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button ref={closeBtnRef} type="button" onClick={(e) => { e.stopPropagation(); onClose(); }} aria-label="بستن تصویر" className={btnCls}><X size={18} /></button>
            <button type="button" onClick={(e) => { e.stopPropagation(); toggleZoom(); }} aria-label={zoomed ? "بازگشت به اندازه اصلی" : "بزرگ‌نمایی تصویر"} title={zoomed ? "کوچک‌نمایی" : "بزرگ‌نمایی (۱٫۴×)"} className={btnCls}>
              {zoomed ? <ZoomOut size={17} /> : <ZoomIn size={17} />}
            </button>
            {(onPrev || onNext) && (
              <>
                <button type="button" disabled={!onPrev} onClick={(e) => { e.stopPropagation(); onPrev?.(); }} aria-label="تصویر قبلی" className={btnCls}><ChevronRight size={18} /></button>
                <button type="button" disabled={!onNext} onClick={(e) => { e.stopPropagation(); onNext?.(); }} aria-label="تصویر بعدی" className={btnCls}><ChevronLeft size={18} /></button>
              </>
            )}
          </div>
          <span
            data-zoom-level={zoomed ? "1.4" : "1"}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border/60 bg-muted/45 px-2.5 text-[11.5px] font-black text-muted-foreground tabular-nums"
          >
            {zoomed && <Move size={12} className="text-primary" aria-hidden />}
            <span>{galleryLabel ? `${galleryLabel} · ` : ""}بزرگ‌نمایی {formatZoomLabelFa(zoomed)}</span>
          </span>
        </div>

        <div
          ref={stageRef} data-progressive-stage={fullFailed ? "fallback" : fullLoaded ? "full" : thumbUrl ? "thumb" : "loading"}
          onClick={() => { if (!zoomed) toggleZoom(); }}
          onPointerDown={onStagePointerDown} onPointerMove={onStagePointerMove}
          onPointerUp={onStagePointerUp} onPointerCancel={onStagePointerUp}
          className={cn(
            "relative flex aspect-square max-h-[54dvh] w-full select-none items-center justify-center overflow-hidden rounded-xl border bg-muted/30",
            zoomed ? (dragging ? "cursor-grabbing touch-none" : "cursor-grab touch-none") : "cursor-zoom-in",
          )}
        >
          {thumbUrl && (!fullLoaded || fullFailed) && (
            <img
              src={thumbUrl} alt={displayWord} decoding="async" draggable={false} referrerPolicy="no-referrer" style={imgTransform}
              className={cn("h-full w-full object-contain", !fullFailed && "opacity-95", !dragging && "transition-transform duration-200 ease-out")}
            />
          )}
          {!fullFailed && (
            <img
              ref={fullImgRef} src={imageUrl} alt={displayWord} decoding="async" draggable={false} referrerPolicy="no-referrer"
              onLoad={() => setImgState({ url: imageUrl, loaded: true, failed: false })}
              onError={() => setImgState({ url: imageUrl, loaded: false, failed: true })}
              style={imgTransform}
              className={cn(
                thumbUrl ? "absolute inset-0 h-full w-full object-contain" : "h-full w-full object-contain",
                "transition-opacity duration-200", fullLoaded || !thumbUrl ? "opacity-100" : "opacity-0",
                !dragging && "transition-transform duration-200 ease-out",
              )}
            />
          )}
        </div>

        <VocabLightboxFooter word={word} displayWord={displayWord} phoneticUk={phoneticUk} phoneticUs={phoneticUs} meaningFa={meaningFa} matchedToken={matchedToken} />
      </div>
    </div>,
    document.body,
  );
}
