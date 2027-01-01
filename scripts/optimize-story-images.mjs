import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

/**
 * Converts story illustrations to optimized 16:9 WebP assets:
 *   - Hero covers (*-hero.*): 1280x720, quality 78
 *   - Paragraph scenes (*-p*.*): 1024x576, quality 78
 * Usage:
 *   node scripts/optimize-story-images.mjs <dir> [--delete-source] [--force] [--recompress-scenes]
 */
const args = process.argv.slice(2);
const deleteSource = args.includes("--delete-source");
const force = args.includes("--force");
const recompressScenes = args.includes("--recompress-scenes");
const targetDir = args.find((a) => !a.startsWith("--")) ?? "public/images/stories";
const absDir = path.resolve(process.cwd(), targetDir);

if (!fs.existsSync(absDir)) {
  console.error(`Directory not found: ${absDir}`);
  process.exit(1);
}

const QUALITY = 78;
const SOURCE_EXTS = new Set([".jpg", ".jpeg", ".png"]);

async function run() {
  const entries = fs.readdirSync(absDir).sort();
  let converted = 0;
  let skipped = 0;
  let bytesBefore = 0;
  let bytesAfter = 0;

  for (const name of entries) {
    const ext = path.extname(name).toLowerCase();
    const isHero = name.includes("-hero.");
    const width = isHero ? 1280 : 1024;
    const height = isHero ? 720 : 576;

    if (recompressScenes && ext === ".webp" && !isHero) {
      const srcPath = path.join(absDir, name);
      const srcStat = fs.statSync(srcPath);
      const buf = await sharp(srcPath)
        .resize(width, height, { fit: "cover", position: "attention" })
        .webp({ quality: QUALITY, effort: 5 })
        .toBuffer();
      if (buf.length < srcStat.size) {
        fs.writeFileSync(srcPath, buf);
        bytesBefore += srcStat.size;
        bytesAfter += buf.length;
        converted++;
        console.log(`${name} | ${(srcStat.size / 1024).toFixed(0)} KB -> ${(buf.length / 1024).toFixed(0)} KB`);
      } else {
        skipped++;
      }
      continue;
    }

    if (!SOURCE_EXTS.has(ext)) continue;

    const srcPath = path.join(absDir, name);
    const outName = `${path.basename(name, ext)}.webp`;
    const outPath = path.join(absDir, outName);

    if (fs.existsSync(outPath) && !force) {
      skipped++;
      continue;
    }

    const srcStat = fs.statSync(srcPath);
    bytesBefore += srcStat.size;

    await sharp(srcPath)
      .resize(width, height, { fit: "cover", position: "attention" })
      .webp({ quality: QUALITY, effort: 5 })
      .toFile(outPath);

    const outStat = fs.statSync(outPath);
    bytesAfter += outStat.size;
    converted++;

    if (deleteSource) {
      fs.unlinkSync(srcPath);
    }

    const ratio = (((srcStat.size - outStat.size) / srcStat.size) * 100).toFixed(1);
    console.log(
      `${name} -> ${outName} (${width}x${height}) | ${(srcStat.size / 1024).toFixed(0)} KB -> ${(outStat.size / 1024).toFixed(0)} KB (-${ratio}%)`,
    );
  }

  console.log(
    `Done: ${converted} processed, ${skipped} skipped | ${(bytesBefore / 1024 / 1024).toFixed(2)} MB -> ${(bytesAfter / 1024 / 1024).toFixed(2)} MB`,
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
