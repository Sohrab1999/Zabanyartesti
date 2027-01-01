/**
 * کاتالوگ ثابت تم‌های رنگی و آواتارهای پریمیوم فروشگاه (تفکیک‌شده از accent-store برای رعایت سقف حجم فایل).
 */

export interface AccentTheme {
  id: string;
  title: string;
  price: number;
  swatch: string;
  light: Record<string, string>;
  dark: Record<string, string>;
}

export const ACCENTS: AccentTheme[] = [
  {
    id: "emerald",
    title: "زمردی (پیش‌فرض)",
    price: 0,
    swatch: "oklch(0.53 0.115 163)",
    light: {},
    dark: {},
  },
  {
    id: "teal",
    title: "سبزآبی اقیانوس",
    price: 120,
    swatch: "oklch(0.55 0.11 195)",
    light: {
      "--primary": "oklch(0.52 0.11 195)",
      "--primary-foreground": "oklch(0.985 0.01 190)",
      "--ring": "oklch(0.6 0.1 195)",
      "--secondary": "oklch(0.95 0.02 195)",
      "--secondary-foreground": "oklch(0.32 0.05 195)",
      "--chart-1": "oklch(0.55 0.11 195)",
    },
    dark: {
      "--primary": "oklch(0.68 0.11 195)",
      "--primary-foreground": "oklch(0.16 0.03 195)",
      "--ring": "oklch(0.7 0.1 195)",
      "--chart-1": "oklch(0.68 0.11 195)",
    },
  },
  {
    id: "amber",
    title: "کهربایی طلایی",
    price: 150,
    swatch: "oklch(0.66 0.15 75)",
    light: {
      "--primary": "oklch(0.55 0.13 70)",
      "--primary-foreground": "oklch(0.985 0.01 80)",
      "--ring": "oklch(0.65 0.12 75)",
      "--secondary": "oklch(0.95 0.045 85)",
      "--secondary-foreground": "oklch(0.35 0.06 70)",
      "--chart-1": "oklch(0.6 0.13 70)",
    },
    dark: {
      "--primary": "oklch(0.75 0.14 80)",
      "--primary-foreground": "oklch(0.18 0.04 70)",
      "--ring": "oklch(0.75 0.13 80)",
      "--chart-1": "oklch(0.75 0.14 80)",
    },
  },
  {
    id: "rose",
    title: "رزِ گلگون",
    price: 150,
    swatch: "oklch(0.58 0.19 15)",
    light: {
      "--primary": "oklch(0.55 0.18 15)",
      "--primary-foreground": "oklch(0.985 0.01 15)",
      "--ring": "oklch(0.62 0.17 15)",
      "--secondary": "oklch(0.95 0.025 15)",
      "--secondary-foreground": "oklch(0.35 0.08 15)",
      "--chart-1": "oklch(0.58 0.18 15)",
    },
    dark: {
      "--primary": "oklch(0.7 0.17 15)",
      "--primary-foreground": "oklch(0.16 0.04 15)",
      "--ring": "oklch(0.7 0.16 15)",
      "--chart-1": "oklch(0.7 0.17 15)",
    },
  },
  {
    id: "orange",
    title: "نارنجی آفتاب",
    price: 150,
    swatch: "oklch(0.62 0.17 45)",
    light: {
      "--primary": "oklch(0.58 0.16 45)",
      "--primary-foreground": "oklch(0.985 0.01 60)",
      "--ring": "oklch(0.65 0.15 45)",
      "--secondary": "oklch(0.95 0.03 55)",
      "--secondary-foreground": "oklch(0.35 0.07 45)",
      "--chart-1": "oklch(0.62 0.17 45)",
    },
    dark: {
      "--primary": "oklch(0.72 0.16 50)",
      "--primary-foreground": "oklch(0.18 0.04 45)",
      "--ring": "oklch(0.72 0.15 50)",
      "--chart-1": "oklch(0.72 0.16 50)",
    },
  },
  {
    id: "lime",
    title: "لیمویی بهاری",
    price: 150,
    swatch: "oklch(0.62 0.16 125)",
    light: {
      "--primary": "oklch(0.52 0.14 125)",
      "--primary-foreground": "oklch(0.985 0.01 125)",
      "--ring": "oklch(0.6 0.14 125)",
      "--secondary": "oklch(0.95 0.04 125)",
      "--secondary-foreground": "oklch(0.33 0.06 125)",
      "--chart-1": "oklch(0.55 0.14 125)",
    },
    dark: {
      "--primary": "oklch(0.72 0.16 130)",
      "--primary-foreground": "oklch(0.17 0.04 125)",
      "--ring": "oklch(0.72 0.15 130)",
      "--chart-1": "oklch(0.72 0.16 130)",
    },
  },
  {
    id: "fuchsia",
    title: "فوشیای شبنم",
    price: 180,
    swatch: "oklch(0.55 0.19 330)",
    light: {
      "--primary": "oklch(0.52 0.18 330)",
      "--primary-foreground": "oklch(0.985 0.01 330)",
      "--ring": "oklch(0.6 0.17 330)",
      "--secondary": "oklch(0.95 0.025 330)",
      "--secondary-foreground": "oklch(0.35 0.09 330)",
      "--chart-1": "oklch(0.55 0.18 330)",
    },
    dark: {
      "--primary": "oklch(0.7 0.18 335)",
      "--primary-foreground": "oklch(0.16 0.04 330)",
      "--ring": "oklch(0.7 0.17 335)",
      "--chart-1": "oklch(0.7 0.18 335)",
    },
  },
  {
    id: "red",
    title: "قرمز اناری",
    price: 180,
    swatch: "oklch(0.55 0.2 25)",
    light: {
      "--primary": "oklch(0.52 0.19 25)",
      "--primary-foreground": "oklch(0.985 0.01 25)",
      "--ring": "oklch(0.6 0.18 25)",
      "--secondary": "oklch(0.95 0.025 25)",
      "--secondary-foreground": "oklch(0.35 0.09 25)",
      "--chart-1": "oklch(0.55 0.19 25)",
    },
    dark: {
      "--primary": "oklch(0.68 0.19 25)",
      "--primary-foreground": "oklch(0.16 0.04 25)",
      "--ring": "oklch(0.68 0.18 25)",
      "--chart-1": "oklch(0.68 0.19 25)",
    },
  },
];

export const PREMIUM_AVATARS: { id: string; emoji: string; price: number }[] = [
  { id: "avatar-dragon", emoji: "🐲", price: 80 },
  { id: "avatar-unicorn", emoji: "🦄", price: 80 },
  { id: "avatar-alien", emoji: "👽", price: 80 },
  { id: "avatar-crown", emoji: "👑", price: 120 },
  { id: "avatar-rocket", emoji: "🚀", price: 80 },
  { id: "avatar-gem", emoji: "💎", price: 120 },
  { id: "avatar-hero", emoji: "🦸", price: 100 },
  { id: "avatar-brain", emoji: "🧠", price: 100 },
];
