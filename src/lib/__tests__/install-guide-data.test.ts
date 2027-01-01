import assert from "node:assert/strict";
import { test } from "node:test";
import {
  detectInAppBrowser,
  INSTALL_STEPS_BY_PLATFORM,
  resolveInstallGuideTab,
} from "@/components/book/pwa/install-guide-data";

test("resolveInstallGuideTab پلتفرم اندروید، آیفون و دسکتاپ را دقیق تشخیص می‌دهد", () => {
  assert.equal(resolveInstallGuideTab("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)"), "ios");
  assert.equal(resolveInstallGuideTab("Mozilla/5.0 (Linux; Android 14; Pixel 8)"), "android");
  assert.equal(resolveInstallGuideTab("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0"), "desktop");
  assert.equal(resolveInstallGuideTab(""), "desktop");
});

test("detectInAppBrowser مرورگرهای داخلی محبوب در ایران را با نام فارسی تشخیص می‌دهد", () => {
  const tg = detectInAppBrowser("Mozilla/5.0 (Linux; Android 13) Telegram/10.0");
  assert.equal(tg.isInApp, true);
  assert.equal(tg.appName, "تلگرام");
  assert.equal(tg.targetBrowser, "Chrome");

  const igIos = detectInAppBrowser("Mozilla/5.0 (iPhone; CPU iPhone OS 17_2) Instagram 312.0");
  assert.equal(igIos.isInApp, true);
  assert.equal(igIos.appName, "اینستاگرام");
  assert.equal(igIos.targetBrowser, "Safari");

  for (const [ua, expected] of [
    ["Android Eitaa/6.5", "ایتا"],
    ["Android Bale/9.1", "بله"],
    ["Android Rubika/3.2", "روبیکا"],
    ["Android Shad/3.5", "شاد"],
    ["Android WhatsApp/2.24", "واتساپ"],
  ] as const) {
    const info = detectInAppBrowser(ua);
    assert.equal(info.isInApp, true);
    assert.equal(info.appName, expected);
    assert.ok(info.hint.includes(expected));
  }

  const normalChrome = detectInAppBrowser("Mozilla/5.0 (Linux; Android 14) Chrome/126.0 Mobile Safari/537.36");
  assert.equal(normalChrome.isInApp, false);
  assert.equal(normalChrome.appName, null);
});

test("گام‌های نصب در هر ۳ پلتفرم با برند یکپارچهٔ کتابخانه ویژن تکمیل‌اند", () => {
  for (const tab of ["android", "ios", "desktop"] as const) {
    const steps = INSTALL_STEPS_BY_PLATFORM[tab];
    assert.equal(steps.length, 4);
    const joined = steps.map((s) => s.text).join(" ");
    assert.ok(joined.includes("کتابخانه ویژن"));
    assert.equal(joined.includes("ویژن‌وان"), false);
  }
});
