/**
 * پل سبک ارتباطی با Web Worker تک‌نخی TinyTranslate (مدیریت پیام‌های init/core/pack/translate و خطاها).
 */

import { TINY_TRANSLATE_WORKER_URL, type TinyTranslateLang } from "./tiny-translate-protocol";

export interface TinyWorkerLike {
  onmessage: ((ev: { data: Record<string, unknown> }) => void) | null;
  onerror: ((ev: { message?: string }) => void) | null;
  postMessage(message: unknown, transfer?: Transferable[]): void;
  terminate(): void;
}

interface PendingTranslate {
  resolve: (text: string) => void;
  reject: (err: Error) => void;
  onPartial?: (text: string) => void;
}

export class TinyTranslateWorkerBridge {
  private worker: TinyWorkerLike | null = null;
  private reqSeq = 0;
  private pendingControl: { expect: string; resolve: () => void; reject: (err: Error) => void } | null = null;
  private readonly pendingTranslate = new Map<number, PendingTranslate>();

  constructor(private readonly factory?: () => TinyWorkerLike) {}

  get isActive(): boolean {
    return this.worker !== null;
  }

  start(): void {
    this.terminate();
    const w: TinyWorkerLike = this.factory
      ? this.factory()
      : (new Worker(TINY_TRANSLATE_WORKER_URL) as unknown as TinyWorkerLike);
    w.onmessage = (ev) => this.handleMessage(ev.data);
    w.onerror = (ev) => this.rejectAll(new Error(ev.message || "Worker runtime error"));
    this.worker = w;
  }

  sendControl(msg: Record<string, unknown>, transfer: Transferable[], expect: string): Promise<void> {
    if (!this.worker) return Promise.reject(new Error("Worker is not active"));
    return new Promise<void>((resolve, reject) => {
      this.pendingControl = { expect, resolve, reject };
      this.worker!.postMessage(msg, transfer);
    });
  }

  translate(
    text: string,
    src: TinyTranslateLang,
    tgt: TinyTranslateLang,
    opts?: { ctrl?: number; onPartial?: (txt: string) => void },
  ): Promise<string> {
    if (!this.worker) return Promise.reject(new Error("Worker is not active"));
    const id = ++this.reqSeq;
    return new Promise<string>((resolve, reject) => {
      this.pendingTranslate.set(id, { resolve, reject, onPartial: opts?.onPartial });
      this.worker!.postMessage({ type: "translate", id, src, tgt, text, ctrl: opts?.ctrl ?? 0 });
    });
  }

  terminate(): void {
    this.rejectAll(new Error("Worker reset"));
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
  }

  private handleMessage(m: Record<string, unknown>): void {
    const type = String(m.type ?? "");
    if (this.pendingControl && type === this.pendingControl.expect) {
      const done = this.pendingControl;
      this.pendingControl = null;
      done.resolve();
      return;
    }
    const id = typeof m.id === "number" ? m.id : null;
    if (type === "partial" && id !== null) {
      this.pendingTranslate.get(id)?.onPartial?.(String(m.text ?? ""));
      return;
    }
    if (type === "done" && id !== null) {
      const p = this.pendingTranslate.get(id);
      this.pendingTranslate.delete(id);
      p?.resolve(String(m.text ?? ""));
      return;
    }
    if (type === "error") {
      const err = new Error(String(m.text || "Worker error"));
      if (id !== null && this.pendingTranslate.has(id)) {
        const p = this.pendingTranslate.get(id);
        this.pendingTranslate.delete(id);
        p?.reject(err);
      } else {
        this.rejectAll(err);
      }
    }
  }

  private rejectAll(err: Error): void {
    if (this.pendingControl) {
      const ctrl = this.pendingControl;
      this.pendingControl = null;
      ctrl.reject(err);
    }
    for (const [, p] of this.pendingTranslate) p.reject(err);
    this.pendingTranslate.clear();
  }
}
