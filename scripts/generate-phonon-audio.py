#!/usr/bin/env python3
"""
تولید یک‌بارهٔ فایل‌های صوتی فشرده (Opus / MP3 / WAV) از واژگان کتاب‌ها با مدل‌های کوچک Phonon (`ptts`).

نصب پیش‌نیاز روی سیستم محلی:
  pip install ptts
  # و برای فشرده‌سازی Opus/MP3: ffmpeg

اجرا:
  1) bun run scripts/export-audio-texts.ts --out /tmp/vision-audio-jobs.json --book vision-one --accents uk,us
  2) python3 scripts/generate-phonon-audio.py --jobs /tmp/vision-audio-jobs.json --out public/audio --format opus --limit 200
  3) (اختیاری برای مدل‌های کوچک‌تر CC BY-NC 4.0 پس از پذیرش شرایط در Hugging Face):
     python3 scripts/generate-phonon-audio.py --jobs /tmp/vision-audio-jobs.json --model gradium/phonon-4.5m-en-9voices
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import shutil
import subprocess
import tempfile
from pathlib import Path


def encode_audio(wav_path: Path, out_path: Path, fmt: str, ffmpeg: str | None) -> str:
    if fmt == "wav" or not ffmpeg:
        target = out_path.with_suffix(".wav")
        shutil.copy2(wav_path, target)
        return target.name

    target = out_path.with_suffix(f".{fmt}")
    codec_args = (
        ["-c:a", "libopus", "-b:a", "24k", "-vbr", "on", "-application", "voip"]
        if fmt == "opus"
        else ["-c:a", "libmp3lame", "-q:a", "6"]
    )
    subprocess.run(
        [ffmpeg, "-y", "-loglevel", "error", "-i", str(wav_path), "-ac", "1", "-ar", "24000", *codec_args, str(target)],
        check=True,
    )
    return target.name


def pick_voice(available: list[str], accent: str, explicit: str | None) -> str | None:
    if explicit:
        return explicit
    if not available:
        return None
    hints = ("uk", "gb", "brit", "daniel", "oliver", "kate", "sonia") if accent == "uk" else ("us", "amer", "aria", "jenny", "alex")
    for voice in available:
        low = voice.lower()
        if any(h in low for h in hints):
            return voice
    return available[0]


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate compact static Phonon audio files and manifest.json")
    parser.add_argument("--jobs", default="/tmp/vision-audio-jobs.json", help="Input jobs JSON from export-audio-texts.ts")
    parser.add_argument("--out", default="public/audio", help="Output directory")
    parser.add_argument("--model", default="default", help="Model id (e.g. default, gradium/phonon-4.5m-en-9voices, gradium/phonon-13m-en)")
    parser.add_argument("--format", choices=["opus", "mp3", "wav"], default="opus", help="Output audio codec")
    parser.add_argument("--uk-voice", default=None, help="Explicit voice name for UK accent")
    parser.add_argument("--us-voice", default=None, help="Explicit voice name for US accent")
    parser.add_argument("--limit", type=int, default=0, help="Max new clips to synthesize (0 = all)")
    args = parser.parse_args()

    try:
        import ptts  # type: ignore
    except ImportError as exc:
        raise SystemExit("پکیج ptts نصب نیست. اجرا کنید: pip install ptts") from exc

    jobs_payload = json.loads(Path(args.jobs).read_text(encoding="utf-8"))
    jobs: list[dict[str, str]] = jobs_payload.get("jobs", [])
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    manifest_path = out_dir / "manifest.json"
    manifest = (
        json.loads(manifest_path.read_text(encoding="utf-8"))
        if manifest_path.exists()
        else {"version": 1, "files": {}}
    )
    files_map: dict[str, str] = manifest.setdefault("files", {})

    ffmpeg = shutil.which("ffmpeg")
    if args.format != "wav" and not ffmpeg:
        print("هشدار: ffmpeg پیدا نشد؛ فایل‌ها با فرمت WAV ذخیره می‌شوند.")

    tts = ptts.TTS(lang="en") if args.model == "default" else ptts.TTS(lang="en", model=args.model)
    voices = list(getattr(tts, "voices", []) or [])
    print(f"مدل آماده شد ({args.model}) — صداهای موجود: {voices or ['default']}")

    generated = 0
    with tempfile.TemporaryDirectory() as tmp_dir:
        tmp_wav = Path(tmp_dir) / "clip.wav"
        for job in jobs:
            key = job["key"]
            accent = job["accent"]
            existing = files_map.get(key)
            if existing and (out_dir / existing).exists():
                continue
            if args.limit > 0 and generated >= args.limit:
                break

            accent_dir = out_dir / accent
            accent_dir.mkdir(parents=True, exist_ok=True)
            voice = pick_voice(voices, accent, args.uk_voice if accent == "uk" else args.us_voice)
            if voice:
                tts.save(str(tmp_wav), job["text"], voice=voice)
            else:
                tts.save(str(tmp_wav), job["text"])

            filename = encode_audio(tmp_wav, accent_dir / job["hash"], args.format, ffmpeg)
            files_map[key] = f"{accent}/{filename}"
            generated += 1

            if generated % 25 == 0:
                manifest.update(
                    {
                        "version": 1,
                        "model": args.model,
                        "format": args.format if ffmpeg else "wav",
                        "generatedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
                    }
                )
                manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
                print(f"پیشرفت: {generated} فایل جدید تولید شد...")

    manifest.update(
        {
            "version": 1,
            "model": args.model,
            "format": args.format if ffmpeg else "wav",
            "generatedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
        }
    )
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"پایان: {generated} فایل جدید | مجموع مانیفست: {len(files_map)} فایل -> {manifest_path}")


if __name__ == "__main__":
    main()
