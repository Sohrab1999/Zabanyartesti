import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  SIDEBAR_PIN_EVENT,
  SIDEBAR_PIN_STORAGE_KEY,
  parseSidebarPinned,
} from "../components/book/shell/use-sidebar-pin";

const ROOT = process.cwd();

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

describe("فاز ۱ بهینه‌سازی دسکتاپ — ناوبری lg+، سایدبار Pin/Collapse و تایپوگرافی استاندارد", () => {
  it("قدم ۱-۱ (الف): منطق parseSidebarPinned مقادیر ذخیره‌شده در localStorage را با fallback پیش‌فرض پردازش می‌کند", () => {
    assert.equal(SIDEBAR_PIN_STORAGE_KEY, "visionone:desktop-sidebar-pinned");
    assert.equal(SIDEBAR_PIN_EVENT, "visionone:sidebar-pin-change");
    assert.equal(parseSidebarPinned("true"), true);
    assert.equal(parseSidebarPinned("1"), true);
    assert.equal(parseSidebarPinned("false"), false);
    assert.equal(parseSidebarPinned("0"), false);
    assert.equal(parseSidebarPinned(null, true), true);
    assert.equal(parseSidebarPinned(undefined, false), false);
  });

  it("قدم ۱-۱ (ب): DesktopSidebar از نقطهٔ شکست lg:flex فعال است، دکمهٔ Pin/Collapse (Ctrl+B) دارد و اسکرول‌بار مزاحم یا پرش عرض hover ندارد", () => {
    const sidebarCode = readSrc("src/components/book/desktop-sidebar.tsx");
    assert.ok(sidebarCode.includes("lg:flex"), "DesktopSidebar باید از lg:flex (1024px+) فعال شود");
    assert.ok(sidebarCode.includes("useSidebarPin(true)"), "DesktopSidebar باید از هوک useSidebarPin با میان‌بر Ctrl+B استفاده کند");
    assert.ok(sidebarCode.includes("Ctrl+B"), "راهنمای میان‌بر Ctrl+B باید در سایدبار وجود داشته باشد");
    assert.ok(sidebarCode.includes("[scrollbar-width:none]"), "نوار اسکرول عمودی داخل سایدبار باید مخفی باشد تا خط عمودی اضافی ایجاد نکند");
    assert.ok(!sidebarCode.includes("onMouseEnter"), "رفتار باز شدن ناخواسته با hover باید حذف شده باشد");
    assert.ok(!sidebarCode.includes("onMouseLeave"), "رفتار بسته شدن ناخواسته با hover باید حذف شده باشد");
  });

  it("قدم ۱-۱ (ج): AppHeader نوار تب افقی تکراری در lg+ را حذف کرده و با عرض max-w-[1440px] تراز است", () => {
    const headerCode = readSrc("src/components/book/app-header.tsx");
    assert.ok(!headerCode.includes("lg:block xl:hidden"), "نوار تب افقی تکراری بین lg و xl باید از AppHeader حذف شده باشد");
    assert.ok(headerCode.includes("xl:max-w-[1440px]"), "کانتینر هدر باید دارای xl:max-w-[1440px] باشد");
  });

  it("قدم ۱-۲ (الف): کانتینر اصلی src/app/page.tsx به max-w-[1440px] ارتقا یافته و padding سایدبار را با وضعیت pinned هماهنگ می‌کند", () => {
    const pageCode = readSrc("src/app/page.tsx");
    assert.ok(pageCode.includes("xl:max-w-[1440px]"), "تگ <main> باید تا xl:max-w-[1440px] گسترش یابد");
    assert.ok(pageCode.includes("lg:pr-[220px]"), "پدینگ راست دسکتاپ در حالت Pin باید lg:pr-[220px] باشد");
    assert.ok(pageCode.includes("lg:pr-16"), "پدینگ راست دسکتاپ در حالت Collapsed باید lg:pr-16 باشد");
  });

  it("قدم ۱-۲ (ب): ReadingCard و TextsView دارای چیدمان دو زبانهٔ موازی (lg:grid-cols-2) و سقف خوانایی max-w-[65ch] هستند", () => {
    const readingCode =
      readSrc("src/components/book/texts/reading-card.tsx") +
      readSrc("src/components/book/texts/story-magazine-scene.tsx");
    const textsCode = readSrc("src/components/book/texts-view.tsx");

    assert.ok(readingCode.includes("lg:grid-cols-2"), "ReadingCard باید در دسکتاپ دو ستون موازی داشته باشد");
    assert.ok(readingCode.includes("max-w-[65ch]"), "ReadingCard باید سقف طول خط max-w-[65ch] را اعمال کند");
    assert.ok(textsCode.includes("max-w-[65ch]"), "TextsView / ConversationCard باید سقف طول خط max-w-[65ch] را اعمال کند");
  });
});
