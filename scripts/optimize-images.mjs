import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const originals = path.join(root, "assets", "originals");
const outDir = path.join(root, "public", "images");

await mkdir(outDir, { recursive: true });

async function writePhoto(name, widths) {
  const input = path.join(originals, `${name}.jpg`);
  const source = sharp(input, { failOn: "none" }).rotate();
  const meta = await source.metadata();
  console.log(
    `source ${name}: ${meta.width}x${meta.height} exif=${Boolean(meta.exif)} orientation=${meta.orientation ?? "none"}`,
  );

  for (const width of widths) {
    const suffix = width === Math.max(...widths) ? "" : `-${width}`;
    const dest = path.join(outDir, `${name}${suffix}.webp`);
    await sharp(input, { failOn: "none" })
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 84, effort: 5, smartSubsample: true })
      .toFile(dest);
    const out = await sharp(dest).metadata();
    const stat = await sharp(dest).toBuffer({ resolveWithObject: true });
    console.log(
      `  ${path.basename(dest)} ${out.width}x${out.height} ${(stat.data.length / 1024).toFixed(0)}KB exif=${Boolean(out.exif)}`,
    );
  }
}

async function copyPng(name) {
  const input = path.join(originals, name);
  const dest = path.join(outDir, name);
  await copyFile(input, dest);
  const meta = await sharp(dest).metadata();
  console.log(`${name} copied ${meta.width}x${meta.height} (unchanged pixels)`);
}

async function writeIcons() {
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="7" fill="#14110e"/>
  <circle cx="11.5" cy="14.5" r="5.1" fill="#f6f1e8"/>
  <circle cx="20.5" cy="14.5" r="5.1" fill="#f6f1e8"/>
  <circle cx="12.4" cy="15" r="2.15" fill="#14110e"/>
  <circle cx="21.4" cy="15" r="2.15" fill="#14110e"/>
  <path d="M16 18.2l2.15 3.15h-4.3z" fill="#e57224"/>
</svg>`;
  const publicDir = path.join(root, "public");
  await sharp(Buffer.from(svg)).resize(32, 32).png().toFile(path.join(publicDir, "favicon-32.png"));
  await sharp(Buffer.from(svg)).resize(180, 180).png().toFile(path.join(publicDir, "apple-touch-icon.png"));
  console.log("icons written");
}

await writePhoto("the-whos-of-bryson", [1000, 1500]);
await writePhoto("hinnant-2023-meritage", [900, 1500]);
await copyPng("charles-heath-signature.png");
await copyPng("whos-of-bryson-sign.png");
await writeIcons();
