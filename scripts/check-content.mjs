import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { collection, gallery } from "../src/data/artworks.js";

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

const ids = new Set();
for (const item of [...gallery, ...collection]) {
  if (ids.has(item.id)) fail(`Duplicate id ${item.id}`);
  ids.add(item.id);
  await checkItem(item, item.series ? "gallery" : "collection");
}

const html = await readFile(path.join(root, "index.html"), "utf8");
const css = await readFile(path.join(root, "src/styles.css"), "utf8");
const main = await readFile(path.join(root, "src/main.js"), "utf8");

if (!html.includes("Placeholder email")) fail("Contact email is not marked as a placeholder");
if (!html.includes('class="placeholder-copy"')) fail("About bio placeholder is missing");
if (!html.includes("mailto:hello@charlesheath.com")) fail("Mailto placeholder is missing");
if (!html.includes(">hello@charlesheath.com<")) fail("Visible placeholder email is missing");
if (!html.includes("© Charles Heath")) fail("Visible copyright is missing");
if (!html.includes(gallery[0].src)) fail("Hero does not use the first gallery image");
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

console.log(`Checked ${gallery.length + collection.length} artworks and the page copy.`);
