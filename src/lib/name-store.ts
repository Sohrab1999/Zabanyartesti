"use client";

import { createPersistedStore } from "./persisted-store";

/**
 * استور نام نمایشی کاربر — پایدار در localStorage با کلید `visionone:name`.
 */

const nameStore = createPersistedStore<string>({
  key: "visionone:name",
  initial: "",
  parse: (raw) => raw,
  serialize: (val) => (val ? val : null),
});

export function useUserName(): string {
  return nameStore.useValue();
}

/** خواندن همگام نام نمایشی (برای ثبت Attempt در بازی‌ها) */
export function readUserName(): string {
  return nameStore.get();
}

export function setName(name: string): void {
  const clean = name.trim().slice(0, 40);
  nameStore.set(clean);
}
