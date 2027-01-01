import { access, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { collection, gallery, motion } from "../src/data/artworks.js";

const root = path.resolve(import.meta.dirname, "..");
const errors = [];

function fail(message) {
  errors.push(message);
}

function urlsFrom(item) {
  const urls = [item.src];
  if (item.srcset) {
    for (const part of item.srcset.split(",")) {
      const url = part.trim().split(/\s+/)[0];
      if (url) urls.push(url);
    }
  }
  return urls;
}

async function checkItem(item, listName) {
  for (const field of ["id", "title", "alt", "src", "description"]) {
    if (!item[field] || typeof item[field] !== "string") {
      fail(`${listName} item is missing ${field}`);
    }
  }
  if (!Number.isInteger(item.width) || item.width < 1) fail(`${item.id} width is invalid`);
  if (!Number.isInteger(item.height) || item.height < 1) fail(`${item.id} height is invalid`);
  if (!item.src?.startsWith("/")) fail(`${item.id} src must be root-relative`);

  for (const url of urlsFrom(item)) {
    if (/^https?:/i.test(url)) fail(`${item.id} uses a hosted URL: ${url}`);
    const file = path.join(root, "public", url.replace(/^\//, ""));
    try {
      const meta = await sharp(file).metadata();
      if (meta.exif) fail(`${url} still has EXIF data`);
      if (url === item.src && (meta.width !== item.width || meta.height !== item.height)) {
        fail(
          `${item.id} is listed as ${item.width}x${item.height} but ${url} is ${meta.width}x${meta.height}`,
        );
      }
    } catch {
      fail(`Missing image file for ${url}`);
    }
  }
}

async function checkMotion(item) {
  for (const field of ["id", "title", "caption", "src", "poster"]) {
    if (!item[field] || typeof item[field] !== "string") {
      fail(`motion item is missing ${field}`);
    }
  }
  if (!Number.isInteger(item.width) || item.width < 1) fail(`${item.id} width is invalid`);
  if (!Number.isInteger(item.height) || item.height < 1) fail(`${item.id} height is invalid`);
  if (!item.src?.startsWith("/videos/") || !item.src.endsWith(".mp4")) {
    fail(`${item.id} src must be a root-relative mp4 in /videos/`);
  }
  if (!item.poster?.startsWith("/videos/") || !item.poster.endsWith(".jpg")) {
    fail(`${item.id} poster must be a root-relative jpg in /videos/`);
  }

  const videoPath = path.join(root, "public", item.src.replace(/^\//, ""));
  try {
    const buf = await readFile(videoPath);
    if (buf.length < 12 || buf.toString("ascii", 4, 8) !== "ftyp") {
      fail(`${item.src} is not an MP4`);
    }
  } catch {
    fail(`Missing video file for ${item.src}`);
  }

  const posterPath = path.join(root, "public", item.poster.replace(/^\//, ""));
  try {
    await access(posterPath);
    const meta = await sharp(posterPath).metadata();
    if (meta.exif) fail(`${item.poster} still has EXIF data`);
    if (meta.width !== item.width || meta.height !== item.height) {
      fail(
        `${item.id} poster is listed as ${item.width}x${item.height} but ${item.poster} is ${meta.width}x${meta.height}`,
      );
    }
  } catch (error) {
    if (error instanceof Error && /poster is listed|EXIF/.test(error.message)) throw error;
    fail(`Missing poster file for ${item.poster}`);
  }
}

const ids = new Set();
for (const item of [...gallery, ...collection]) {
  if (ids.has(item.id)) fail(`Duplicate id ${item.id}`);
  ids.add(item.id);
  await checkItem(item, item.series ? "gallery" : "collection");
}

for (const item of motion) {
  if (ids.has(item.id)) fail(`Duplicate id ${item.id}`);
  ids.add(item.id);
  await checkMotion(item);
}

const html = await readFile(path.join(root, "index.html"), "utf8");
const css = await readFile(path.join(root, "src/styles.css"), "utf8");
const main = await readFile(path.join(root, "src/main.js"), "utf8");
const artworks = await readFile(path.join(root, "src/data/artworks.js"), "utf8");
const lightbox = await readFile(path.join(root, "src/lightbox.js"), "utf8");
if (`${main}\n${artworks}\n${lightbox}`.includes("©") || `${main}\n${artworks}\n${lightbox}`.includes("&copy;")) {
  fail("Script copy still includes a copyright mark");
}
if (`${html}\n${main}\n${artworks}\n${lightbox}`.includes("™")) {
  fail("Typed copy still includes a trademark symbol");
}

if (!html.includes("Placeholder email")) fail("Contact email is not marked as a placeholder");
const retiredInquiry = ["comm", "ission"].join("");
if (`${html}\n${css}\n${main}`.toLowerCase().includes(retiredInquiry)) {
  fail("Site copy still mentions a retired inquiry type");
}
if (!html.includes("Prints and questions")) fail("Contact heading is missing");
if (!html.includes("draws purely for himself")) fail("About copy is missing the personal-drawing note");
if (!html.includes('class="placeholder-copy"')) fail("About bio placeholder is missing");
if (!html.includes("mailto:hello@charlesheath.com")) fail("Mailto placeholder is missing");
if (!html.includes(">hello@charlesheath.com<")) fail("Visible placeholder email is missing");
const footerStart = html.indexOf("<footer");
const footerEnd = html.indexOf("</footer>");
const footerHtml = footerStart >= 0 && footerEnd > footerStart ? html.slice(footerStart, footerEnd) : "";
const pageWithoutFooter = footerStart >= 0 ? html.slice(0, footerStart) + html.slice(footerEnd) : html;
if (!footerHtml.includes("©") || !footerHtml.includes("Charles Heath. All rights reserved.")) {
  fail("Footer copyright line is missing");
}
if ((footerHtml.match(/©/g) || []).length !== 1) fail("Footer should keep exactly one copyright mark");
if (pageWithoutFooter.includes("©") || pageWithoutFooter.includes("&copy;")) {
  fail("Copyright mark appears outside the footer");
}
if (!html.includes('id="motion"')) fail("Motion section is missing");
if (!html.includes("Owls in Motion")) fail("Motion heading is missing");
if ((html.match(/href="#motion"/g) || []).length < 2) {
  fail("Header and footer need an In motion link");
}
const galleryAt = html.indexOf('id="gallery"');
const motionAt = html.indexOf('id="motion"');
const collectionAt = html.indexOf('id="collection"');
if (!(galleryAt >= 0 && galleryAt < motionAt && motionAt < collectionAt)) {
  fail("Motion section must sit between the gallery and the collection");
}
if (!main.includes("IntersectionObserver")) fail("Scroll playback is missing");
if (!main.includes('threshold: 0.35')) fail("Motion playback threshold is missing");
if (!main.includes("prefers-reduced-motion")) fail("Reduced motion handling is missing");
for (const item of motion) {
  if (!html.includes(item.poster)) fail(`Poster ${item.poster} is missing from the page`);
}

if (!html.includes("/images/charles-heath-signature.png")) {
  fail("Hero signature is missing");
}
if (!html.includes('width="1759"') || !html.includes('height="858"')) {
  fail("Hero signature dimensions are not 1759 by 858");
}
const heroSignMeta = await sharp(path.join(root, "public/images/charles-heath-signature.png")).metadata();
if (heroSignMeta.exif) fail("Hero signature still has EXIF data");
if (heroSignMeta.width !== 1759 || heroSignMeta.height !== 858) {
  fail(`Hero signature is ${heroSignMeta.width}x${heroSignMeta.height}, expected 1759x858`);
}
if (!html.includes("/images/charles-heath-portrait.webp")) {
  fail("About portrait is missing");
}
if (!html.includes("/images/charles-heath-signature-black-bold-tm-shadow.png")) {
  fail("About signature is missing");
}
if (!html.includes('width="1660"') || !html.includes('height="769"')) {
  fail("About signature dimensions are not 1660 by 769");
}
const portraitMeta = await sharp(path.join(root, "public/images/charles-heath-portrait.webp")).metadata();
if (portraitMeta.exif) fail("About portrait webp still has EXIF data");
if (portraitMeta.width !== portraitMeta.height || portraitMeta.width < 1000 || portraitMeta.width > 1200) {
  fail(`About portrait webp should be a 1000–1200px square, got ${portraitMeta.width}x${portraitMeta.height}`);
}
const signMeta = await sharp(
  path.join(root, "public/images/charles-heath-signature-black-bold-tm-shadow.png"),
).metadata();
if (signMeta.exif) fail("About signature still has EXIF data");
if (signMeta.width !== 1660 || signMeta.height !== 769) {
  fail(`About signature is ${signMeta.width}x${signMeta.height}, expected 1660x769`);
}
if (/portrait-sign[\s\S]*drop-shadow/.test(css)) {
  fail("About signature has a CSS drop shadow");
}
const heroStart = html.indexOf('id="top"');
const heroHtml = html.slice(heroStart, html.indexOf('id="gallery"'));
if (!heroHtml.includes('src="/videos/gallery-frog-loop.mp4"')) fail("Hero video is missing");
if (!heroHtml.includes('poster="/videos/gallery-frog-loop-poster.jpg"')) fail("Hero poster is missing");
if (heroHtml.includes("data-lightbox")) fail("Hero lightbox trigger should be removed");
if (heroHtml.includes(gallery[0].src)) fail("Hero still shows the gallery still");
if (heroHtml.includes("basketball-owl")) fail("Basketball clip must stay out of the hero");
if (!motion.some((item) => item.src === "/videos/basketball-owl.mp4")) {
  fail("Basketball Owl is missing from motion");
}
if (motion.length !== 8) fail(`Expected 8 motion clips, found ${motion.length}`);
for (const src of [
  "/videos/bird-and-turtle.mp4",
  "/videos/nativity-owls-3d.mp4",
  "/videos/blue-lights-3d-owls.mp4",
]) {
  if (!motion.some((item) => item.src === src)) fail(`Motion clip missing: ${src}`);
  if (heroHtml.includes(src)) fail(`${src} must stay out of the hero`);
}
if (!html.includes("/images/four-original-owls.webp")) fail("Four original owls image is missing");
if (!html.includes('id="photography"')) fail("Photography section is missing");
if (!html.includes("Gearing up to sell online")) fail("Online-sales note is missing");
if (!html.includes("Swain County")) fail("Swain County is missing");
if (!html.includes("The Charles Heath Collection")) fail("Wine collection heading is missing");
if (!html.includes("Artwork by") || !html.includes("Licensed to Hinnant Family Vineyards")) {
  fail("Wine collection eyebrow is missing");
}
if (!html.includes('class="brand"') || !html.includes("charles-heath-signature-black-bold-tm.png")) {
  fail("Header signature is missing");
}
if ((html.match(/alt="Charles Heath signature"/g) || []).length < 4) {
  fail("Signature images need the Charles Heath signature alt text");
}
const inkSignMeta = await sharp(
  path.join(root, "public/images/charles-heath-signature-black-bold-tm.png"),
).metadata();
if (inkSignMeta.width !== 1600 || inkSignMeta.height !== 712) {
  fail(`Header light signature is ${inkSignMeta.width}x${inkSignMeta.height}, expected 1600x712`);
}
if (!html.includes("/images/hinnant-2023-meritage.webp")) fail("Meritage image is missing");
if (!html.includes("Awards won by wines carrying Charles Heath’s label art")) {
  fail("Wine awards footnote is missing");
}
for (const wine of ["Cabernet Sauvignon", "Carolina Wildflower", "Blanc du Bois"]) {
  if (!html.includes(wine)) fail(`Wine section is missing ${wine}`);
}
const originals = await sharp(path.join(root, "public/images/four-original-owls.webp")).metadata();
if (originals.exif) fail("Four original owls image still has EXIF data");
if ((html.match(/gallery-frog-loop\.mp4/g) || []).length !== 1) {
  fail("Frog video must appear only on the hero");
}
if (motion.some((item) => String(item.src).includes("gallery-frog-loop"))) {
  fail("Frog video was added outside the hero");
}
if (!html.slice(html.indexOf('id="gallery"')).includes(gallery[0].src)) {
  fail("Gallery image is missing from the page");
}
const heroVideoPath = path.join(root, "public/videos/gallery-frog-loop.mp4");
try {
  const buf = await readFile(heroVideoPath);
  if (buf.length < 12 || buf.toString("ascii", 4, 8) !== "ftyp") fail("Hero video is not an MP4");
} catch {
  fail("Missing hero video file");
}
const heroPoster = await sharp(path.join(root, "public/videos/gallery-frog-loop-poster.jpg")).metadata();
if (heroPoster.exif) fail("Hero poster still has EXIF data");
if (heroPoster.width !== 720 || heroPoster.height !== 960) {
  fail(`Hero poster is ${heroPoster.width}x${heroPoster.height}, expected 720x960`);
}
if (!/id="year"/.test(html)) fail("Footer year is missing");

const hosted = `${html}\n${css}\n${main}`.match(/https?:\/\/[^\s"'<>)]+/g) || [];
for (const url of hosted) {
  if (url.startsWith("https://schema.org")) continue;
  fail(`Hardcoded host: ${url}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(
  `Checked ${gallery.length + collection.length} artworks, ${motion.length} motion pieces, and the page copy.`,
);
