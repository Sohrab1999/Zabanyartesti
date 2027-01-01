import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const ROOT = process.cwd();

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

describe("فاز ۲ بهینه‌سازی دسکتاپ — چیدمان Bento در خانه و معماری Master-Detail در دفتر خطاها", () => {
  it("قدم ۲-۱ (الف): HomeView در دسکتاپ از Bento Grid دوازده‌ستونه (lg:grid-cols-12) با ۸ ستون هیرو و ۴ ستون هدف روزانه استفاده می‌کند", () => {
    const homeCode = readSrc("src/components/book/home-view.tsx");
    const heroGoalCode = readSrc("src/components/book/home/home-hero-and-goal.tsx");

    assert.ok(homeCode.includes("lg:grid-cols-12"), "HomeView باید از گرید ۱۲ ستونه lg:grid-cols-12 استفاده کند");
    assert.ok(homeCode.includes("lg:col-span-8"), "HomeHeroSection باید در ۸ ستون اول قرار گیرد");
    assert.ok(homeCode.includes("lg:col-span-4"), "HomeDailyGoalCard باید در ۴ ستون کناری قرار گیرد");
    assert.ok(heroGoalCode.includes("h-full w-full"), "کارت‌های هیرو و هدف روزانه باید هم‌ارتفاع (h-full) باشند");
  });

  it("قدم ۲-۱ (ب): HomeProgressAndWordRow دارای چیدمان ۱۲ ستونه (۷+۵) و HomeFeatureGrid دارای گرید متوازن ۵ ستونه (lg:grid-cols-5) است", () => {
    const sectionsCode = readSrc("src/components/book/home/home-progress-and-sections.tsx");

    assert.ok(sectionsCode.includes("lg:grid-cols-12"), "ردیف پیشرفت و واژه روز باید ۱۲ ستونه باشد");
    assert.ok(sectionsCode.includes("lg:col-span-7"), "کارت پیشرفت باید ۷ ستون اشغال کند");
    assert.ok(sectionsCode.includes("lg:col-span-5"), "کارت واژه روز باید ۵ ستون اشغال کند");
    assert.ok(sectionsCode.includes("lg:grid-cols-5"), "گرید ۱۰ بخش کتاب در دسکتاپ باید ۲ ردیف ۵ ستونی متوازن باشد");
  });

  it("قدم ۲-۲ (الف): NotebookView به معماری دو ستونه Master-Detail (lg:grid-cols-[400px_minmax(0,1fr)]) و نوار انتخاب همه مجهز است", () => {
    const nbViewCode = readSrc("src/components/book/notebook-view.tsx");
    const nbHookCode = readSrc("src/components/book/notebook/use-notebook.ts");
    const nbItemCode = readSrc("src/components/book/notebook/notebook-list-item.tsx");

    assert.ok(
      nbViewCode.includes("lg:grid-cols-[400px_minmax(0,1fr)]"),
      "NotebookView باید دارای چیدمان دو ستونه lg:grid-cols-[400px_minmax(0,1fr)] باشد",
    );
    assert.ok(nbViewCode.includes("NotebookInspectorPane"), "پنل بازرس چسبان دسکتاپ باید در NotebookView رندر شود");
    assert.ok(nbViewCode.includes("selectAllListed"), "دکمه انتخاب همه باید به selectAllListed متصل باشد");
    assert.ok(nbHookCode.includes("activeId"), "هوک useNotebook باید activeId را برای بازرس دسکتاپ محاسبه کند");
    assert.ok(nbItemCode.includes("lg:hidden"), "آکاردئون درون‌خطی آیتم‌ها باید در دسکتاپ (lg:hidden) مخفی شود");
  });

  it("قدم ۲-۲ (ب): کامپوننت NotebookInspectorPane دارای حالت تست خودآزمایی (مخفی کردن کلید)، نمایش کلید تشریحی و دکمه یاد گرفتم است", () => {
    const inspectorCode = readSrc("src/components/book/notebook/notebook-inspector.tsx");

    assert.ok(inspectorCode.includes("hideAnswer"), "بازرس سؤال باید قابلیت مخفی کردن کلید برای تست مجدد داشته باشد");
    assert.ok(inspectorCode.includes("onStartSinglePractice"), "بازرس سؤال باید امکان تمرین تک‌سؤالی را فراهم کند");
    assert.ok(inspectorCode.includes("onResolveQuick"), "بازرس سؤال باید دکمه یاد گرفتم (حذف از دفتر) داشته باشد");
    assert.ok(inspectorCode.includes("max-w-[65ch]"), "صورت سؤال انگلیسی در بازرس باید سقف خوانایی max-w-[65ch] داشته باشد");
  });
});
