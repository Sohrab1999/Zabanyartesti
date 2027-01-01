"use client";

import { ACCENTS, PREMIUM_AVATARS, type AccentTheme } from "./accent-catalog";
import { createPersistedStore } from "./persisted-store";

export { ACCENTS, PREMIUM_AVATARS, type AccentTheme };

/**
 * استور تم رنگی و آیتم‌های خریداری‌شدهٔ فروشگاه (`visionone:accent` و `visionone:shop`).
 */

const ACCENT_KEY = "visionone:accent";
const SHOP_KEY = "visionone:shop";

export interface ShopData {
  owned: string[];
  equippedAvatar: string | null;
}

const EMPTY_SHOP: ShopData = { owned: [], equippedAvatar: null };

const accentStore = createPersistedStore<string>({
  key: ACCENT_KEY,
  initial: "emerald",
  parse: (raw) => raw || "emerald",
  serialize: (val) => val,
});

const shopStore = createPersistedStore<ShopData>({
  key: SHOP_KEY,
  initial: EMPTY_SHOP,
  parse: (raw) => ({ ...EMPTY_SHOP, ...(JSON.parse(raw) as Partial<ShopData>) }),
});

function applyAccentVariables(id: string): void {
  if (typeof document === "undefined") return;
  const theme = ACCENTS.find((a) => a.id === id) ?? ACCENTS[0]!;
  const root = document.documentElement;
  for (const t of ACCENTS) {
    for (const k of Object.keys(t.light)) root.style.removeProperty(k);
  }
  const vars = root.classList.contains("dark") ? theme.dark : theme.light;
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
}

if (typeof document !== "undefined") {
  setTimeout(() => {
    try {
      const id = accentStore.get();
      if (id && id !== "emerald") applyAccentVariables(id);
    } catch {
      /* noop */
    }
  }, 0);
}

/** اعمال متغیرهای تم روی <html> و ذخیره در localStorage */
export function applyAccent(id: string): void {
  accentStore.set(id);
  applyAccentVariables(id);
}

/** پیش‌نمایش موقت تم بدون تغییر در localStorage؛ ارسال null تم ذخیره‌شده را برمی‌گرداند */
export function previewAccent(id: string | null): void {
  applyAccentVariables(id ?? accentStore.get());
}

/** بازاعمال تم در تغییر حالت روشن/تیره (صدا زده می‌شود از setDark) */
export function reapplyAccent(): void {
  applyAccent(accentStore.get());
}

export function accentOwned(id: string): boolean {
  if (id === "emerald") return true;
  return shopStore.get().owned.includes(`theme:${id}`);
}

export function useAccent(): { accent: string; shop: ShopData } {
  const accent = accentStore.useValue();
  const shop = shopStore.useValue();
  return { accent, shop };
}

export function markOwned(key: string): void {
  const shop = shopStore.get();
  if (!shop.owned.includes(key)) {
    shopStore.set({ ...shop, owned: [...shop.owned, key] });
  } else {
    shopStore.notify();
  }
}

export function equipAvatar(key: string): void {
  const shop = shopStore.get();
  shopStore.set({ ...shop, equippedAvatar: key });
}

/** نگاشت شناسه آواتار پوشیده‌شده به ایموجی واقعی برای نمایش در هدر و رده‌بندی */
export function resolveEquippedAvatarEmoji(shop: Pick<ShopData, "equippedAvatar">): string | null {
  if (!shop.equippedAvatar) return null;
  return PREMIUM_AVATARS.find((a) => a.id === shop.equippedAvatar)?.emoji ?? null;
}
