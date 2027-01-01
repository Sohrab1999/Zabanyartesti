"use client";

import { useSyncExternalStore } from "react";
import { readScoped, writeScoped, removeScoped, registerScopedReset } from "./book-storage";

/**
 * کارخانهٔ عمومی استورهای پایدار در localStorage (فاز ۶ نقشه راه معماری).
 * پشتیبانی از دامنهٔ "global" و "book" با یک لیسنر مرکزی واحد برای رویداد window.storage.
 */

export type StoreScope = "global" | "book";

export interface PersistedStoreOptions<T> {
  /** نام کلید (در حالت global کلید کامل یا تابع تولید کلید؛ در حالت book نام کوتاه استور) */
  key: string | (() => string);
  /** دامنهٔ ذخیره‌سازی: سراسری یا به تفکیک هر کتاب (پیش‌فرض: global) */
  scope?: StoreScope;
  /** مقدار اولیه و اسنپ‌شات پیش‌فرض در صورت نبود داده یا خطای پارس */
  initial: T;
  /** اسنپ‌شات سمت سرور برای useSyncExternalStore (پیش‌فرض: همان initial) */
  serverSnapshot?: T;
  /** تبدیل رشتهٔ خام localStorage به ساختار دادهٔ استور (پیش‌فرض: JSON.parse) */
  parse?: (raw: string) => T;
  /** تبدیل دادهٔ استور به رشته برای ذخیره؛ برگرداندن null باعث حذف کلید می‌شود */
  serialize?: (value: T) => string | null;
  /** هوک جانبی پس از هر بار نوشتن در استور */
  onWrite?: (value: T) => void;
}

export interface PersistedStore<T> {
  get: () => T;
  set: (next: T) => T;
  update: (updater: (prev: T) => T) => T;
  invalidate: () => void;
  notify: () => void;
  subscribe: (cb: () => void) => () => void;
  useValue: () => T;
}

interface RegisteredStore {
  invalidate: () => void;
  notify: () => void;
  hasSubscribers: () => boolean;
}

const activeStores = new Set<RegisteredStore>();
let storageListenerAttached = false;
let lastWindowRef: Window | undefined;

function ensureGlobalStorageListener(): void {
  if (typeof window === "undefined") return;
  if (storageListenerAttached && lastWindowRef === window) return;
  storageListenerAttached = true;
  lastWindowRef = window;
  window.addEventListener("storage", () => {
    activeStores.forEach((store) => {
      store.invalidate();
      if (store.hasSubscribers()) store.notify();
    });
  });
}

function resolveKey(key: string | (() => string)): string {
  return typeof key === "function" ? key() : key;
}

export function createPersistedStore<T>(options: PersistedStoreOptions<T>): PersistedStore<T> {
  const {
    key,
    scope = "global",
    initial,
    serverSnapshot = initial,
    parse = (raw: string) => JSON.parse(raw) as T,
    serialize = (val: T) => JSON.stringify(val),
    onWrite,
  } = options;

  let hasCache = false;
  let cachedKey = "";
  let cache: T = initial;
  const listeners = new Set<() => void>();

  const invalidate = (): void => {
    hasCache = false;
  };

  const notify = (): void => {
    listeners.forEach((cb) => cb());
  };

  if (scope === "book") {
    registerScopedReset(() => {
      invalidate();
      notify();
    });
  }

  activeStores.add({
    invalidate,
    notify,
    hasSubscribers: () => listeners.size > 0,
  });

  const readRaw = (resolvedKey: string): string | null => {
    if (scope === "book") return readScoped(resolvedKey);
    try {
      return typeof localStorage !== "undefined" ? localStorage.getItem(resolvedKey) : null;
    } catch {
      return null;
    }
  };

  const writeRaw = (resolvedKey: string, serialized: string | null): void => {
    if (scope === "book") {
      if (serialized === null) removeScoped(resolvedKey);
      else writeScoped(resolvedKey, serialized);
      return;
    }
    try {
      if (typeof localStorage === "undefined") return;
      if (serialized === null) localStorage.removeItem(resolvedKey);
      else localStorage.setItem(resolvedKey, serialized);
    } catch {
      /* noop */
    }
  };

  const get = (): T => {
    const k = resolveKey(key);
    if (hasCache && cachedKey === k) return cache;
    try {
      const raw = readRaw(k);
      cache = raw !== null ? parse(raw) : initial;
    } catch {
      cache = initial;
    }
    cachedKey = k;
    hasCache = true;
    return cache;
  };

  const set = (next: T): T => {
    const k = resolveKey(key);
    cache = next;
    cachedKey = k;
    hasCache = true;
    writeRaw(k, serialize(next));
    onWrite?.(next);
    notify();
    return next;
  };

  const update = (updater: (prev: T) => T): T => {
    const prev = get();
    const next = updater(prev);
    return Object.is(next, prev) ? prev : set(next);
  };

  const subscribe = (cb: () => void): (() => void) => {
    ensureGlobalStorageListener();
    listeners.add(cb);
    return () => {
      listeners.delete(cb);
    };
  };

  const getServer = (): T => serverSnapshot;
  const useValue = (): T => useSyncExternalStore(subscribe, get, getServer);

  return { get, set, update, invalidate, notify, subscribe, useValue };
}
