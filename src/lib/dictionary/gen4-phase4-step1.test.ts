import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { isBrowserSpeechSupported, listenWithBrowserSpeech } from "@/lib/browser-speech-asr";
import { suggestDictionaryWords } from "./local-aggregator";
import {
  formatVoiceLookupErrorFa,
  normalizeVoiceTranscript,
  resolveVoiceLookupTranscript,
  VOICE_LANG_META,
} from "./voice-lookup";

describe("فاز ۴ · گام ۴.۱ — جست‌وجوی صوتی واژگان (Voice Lookup + Fuzzy + Fallback)", () => {
  it("متن خروجی گفتار انگلیسی و فارسی را تمیز می‌کند و پیشوندهای مزاحم و علائم را برمی‌دارد", () => {
    assert.equal(normalizeVoiceTranscript("  Protect! ", "en-US"), "Protect");
    assert.equal(normalizeVoiceTranscript("word endangered.", "en-US"), "endangered");
    assert.equal(normalizeVoiceTranscript("meaning of take care of?", "en-US"), "take care of");
    assert.equal(normalizeVoiceTranscript("کلمه محافظت؟", "fa-IR"), "محافظت");
    assert.equal(normalizeVoiceTranscript("معنی كتاب", "fa-IR"), "کتاب");
    assert.equal(normalizeVoiceTranscript("   ...  ", "en-US"), "");
  });

  it("پیام خطای واضح فارسی برای نبود پشتیبانی مرورگر، مسدود بودن میکروفون و سکوت برمی‌گرداند", () => {
    assert.ok(formatVoiceLookupErrorFa("unsupported").includes("پشتیبانی"));
    assert.ok(formatVoiceLookupErrorFa("not-allowed").includes("میکروفون"));
    assert.ok(formatVoiceLookupErrorFa("audio-capture").includes("میکروفون"));
    assert.ok(formatVoiceLookupErrorFa("network").includes("شبکه"));
    assert.ok(formatVoiceLookupErrorFa("no-speech").includes("صدایی"));
    assert.equal(VOICE_LANG_META["en-US"].shortLabel, "EN");
    assert.equal(VOICE_LANG_META["fa-IR"].shortLabel, "FA");
  });

  it("جریان واقعی گفتار ← suggestDictionaryWords: تطبیق دقیق انگلیسی، فازی املایی، معکوس فارسی و عبارت چندکلمه‌ای", async () => {
    // ۱. گفتار دقیق انگلیسی → انتخاب خودکار مدخل
    const exact = await resolveVoiceLookupTranscript("Protect.", "en-US", suggestDictionaryWords);
    assert.equal(exact.ok, true);
    assert.equal(exact.autoSelectWord, "protect");
    assert.ok(exact.suggestions.length >= 1);

    // ۲. گفتار انگلیسی با املای/تلفظ نزدیک (Fuzzy) → باز شدن پیشنهادهای نزدیک بدون انتخاب کورکورانه
    const fuzzy = await resolveVoiceLookupTranscript("protcet", "en-US", suggestDictionaryWords);
    assert.equal(fuzzy.ok, true);
    assert.equal(fuzzy.autoSelectWord, null);
    assert.ok(fuzzy.suggestions.some((s) => s.headword === "protect"), "جست‌وجوی فازی صوتی باید protect را بیابد");
    assert.ok(fuzzy.noticeFa?.includes("نزدیک‌ترین") || fuzzy.noticeFa?.includes("پیشنهاد"));

    // ۳. گفتار فارسی → جست‌وجوی معکوس فارسی به انگلیسی و نمایش معادل‌ها
    const fa = await resolveVoiceLookupTranscript("معنی محافظت", "fa-IR", suggestDictionaryWords);
    assert.equal(fa.ok, true);
    assert.equal(fa.autoSelectWord, null);
    assert.ok(fa.suggestions.some((s) => s.headword === "protect" || s.headword === "protection"));

    // ۴. گفتار انگلیسی با کلمهٔ اضافی (multi-token fallback probe)
    const noisy = await resolveVoiceLookupTranscript("please protect", "en-US", suggestDictionaryWords);
    assert.equal(noisy.ok, true);
    assert.equal(noisy.autoSelectWord, "protect");

    // ۵. ورودی خالی / سکوت
    const empty = await resolveVoiceLookupTranscript("  ", "en-US", suggestDictionaryWords);
    assert.equal(empty.ok, false);
    assert.equal(empty.suggestions.length, 0);
    assert.ok(empty.noticeFa);
  });

  it("در محیط بدون Web Speech API (Node/مرورگر بدون پشتیبانی) بدون خطا و با fallback ایمن عمل می‌کند", async () => {
    assert.equal(isBrowserSpeechSupported(), false);
    const spoken = await listenWithBrowserSpeech(2000, undefined, "en-US");
    assert.equal(spoken, null);
  });

  it("رعایت سقف <= ۲۰۰ خط، قانون Zero-Pill، فونت >= 11px و اتصال تمیز در SmartDictSearchBar", () => {
    const files = [
      "src/lib/dictionary/voice-lookup.ts",
      "src/lib/browser-speech-asr.ts",
      "src/components/book/dictionary/voice-lookup-button.tsx",
      "src/components/book/dictionary/smart-dict-search-bar.tsx",
      "src/lib/dictionary/gen4-phase4-step1.test.ts",
    ];
    for (const rel of files) {
      const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
      const lines = content.split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines (limit 200)`);
      if (rel.endsWith(".tsx")) {
        assert.ok(!content.includes("rounded-full"), `${rel} نباید از rounded-full استفاده کند`);
        assert.ok(!/text-\[(?:8|9|10)px\]/.test(content), `${rel} نباید فونت زیر 11px داشته باشد`);
      }
    }

    const searchBar = fs.readFileSync(
      path.resolve(process.cwd(), "src/components/book/dictionary/smart-dict-search-bar.tsx"),
      "utf8",
    );
    assert.ok(searchBar.includes("VoiceLookupButton"), "SmartDictSearchBar باید VoiceLookupButton را رندر کند");
    assert.ok(searchBar.includes("resolveVoiceLookupTranscript"), "SmartDictSearchBar باید خروجی صوتی را به suggest متصل کند");
  });
});
