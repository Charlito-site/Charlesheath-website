import "./styles.css";

import { collection, credit, gallery } from "./data/artworks.js";
import { createLightbox } from "./lightbox.js";

const lightbox = createLightbox(document.querySelector("#lightbox"));

function groupBySeries(items) {
  const groups = new Map();
  items.forEach((item) => {
    const key = item.series || "Other pieces";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  });
  return groups;
}

function pieceFigure(item, index, kind, { featured, showDescription }) {
  const figure = document.createElement("figure");
  figure.className = featured ? "piece is-featured" : "piece";

  const button = document.createElement("button");
  button.type = "button";
  button.className = "frame-button";
  button.dataset.lightbox = kind;
  button.dataset.index = String(index);
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-label", `Enlarge ${item.title}`);

  const frame = document.createElement("span");
  frame.className = kind === "collection" ? "frame frame-photo" : "frame";
  const mat = document.createElement("span");
  mat.className = "mat";

  const img = document.createElement("img");
  img.src = item.src;
  if (item.srcset) img.srcset = item.srcset;
  img.sizes = featured
    ? "(min-width: 900px) 680px, 92vw"
    : kind === "collection"
      ? "(min-width: 880px) 460px, 92vw"
      : "(min-width: 1100px) 340px, (min-width: 720px) 46vw, 92vw";
  img.width = item.width;
  img.height = item.height;
  img.alt = "";
  img.loading = featured || kind === "collection" ? "eager" : "lazy";
  img.decoding = "async";
  img.draggable = false;
  img.dataset.protect = "true";

  mat.append(img);
  frame.append(mat);
  button.append(frame);

  const caption = document.createElement("figcaption");
  const heading = document.createElement("h3");
  heading.className = "piece-title";
  heading.textContent = item.title;
  caption.append(heading);

  if (item.medium) {
    const meta = document.createElement("p");
    meta.className = "piece-meta";
    meta.textContent = item.medium;
    caption.append(meta);
  }

  if (showDescription && item.description) {
    const text = document.createElement("p");
    text.className = "piece-desc";
    text.textContent = item.description;
    caption.append(text);
  }

  const line = document.createElement("p");
  line.className = "piece-copy";
  line.textContent = credit;
  caption.append(line);

  figure.append(button, caption);
  return figure;
}

function renderGallery() {
  const root = document.querySelector("#gallery-root");
  if (!root) return;
  root.replaceChildren();

  if (!gallery.length) {
    const empty = document.createElement("p");
    empty.className = "empty-note";
    empty.textContent = "New pieces will appear here.";
    root.append(empty);
    return;
  }

  const groups = groupBySeries(gallery);
  const severalSeries = groups.size > 1;

  groups.forEach((items, series) => {
    const block = document.createElement("div");
    block.className = "series";

    if (severalSeries) {
      const heading = document.createElement("h3");
      heading.className = "series-title";
      heading.textContent = series;
      block.append(heading);
    }

    const solo = items.length === 1;
    const grid = document.createElement("div");
    grid.className = solo ? "grid is-solo" : "grid";

    items.forEach((item) => {
      const index = gallery.indexOf(item);
      const featured = Boolean(item.featured) || solo;
      grid.append(
        pieceFigure(item, index, "gallery", {
          featured,
          showDescription: featured,
        }),
      );
    });

    block.append(grid);
    root.append(block);
  });
}

function renderCollection() {
  const root = document.querySelector("#collection-root");
  const layout = document.querySelector(".collection-layout");
  if (!root) return;
  root.replaceChildren();
  if (!collection.length) {
    const empty = document.createElement("p");
    empty.className = "empty-note";
    empty.textContent = "Labels will appear here.";
    root.append(empty);
    return;
  }

  layout?.classList.toggle("is-multi", collection.length > 1);
  const grid = document.createElement("div");
  grid.className = collection.length > 1 ? "collection-grid" : "collection-single";

  collection.forEach((item, index) => {
    grid.append(
      pieceFigure(item, index, "collection", {
        featured: false,
        showDescription: true,
      }),
    );
  });

  root.append(grid);
}

function initLightbox() {
  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest("[data-lightbox]");
    if (!(button instanceof HTMLElement)) return;
    const items = button.dataset.lightbox === "collection" ? collection : gallery;
    const index = Number(button.dataset.index || 0);
    lightbox.open(items, index, button);
  });
}

function initNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#site-nav");
  if (!(toggle instanceof HTMLButtonElement) || !nav) return;

  const closeNav = (restore = false) => {
    document.body.classList.remove("nav-open");
    toggle.setAttribute("aria-expanded", "false");
    if (restore) toggle.focus();
  };

  toggle.addEventListener("click", () => {
    const open = document.body.classList.contains("nav-open");
    if (open) closeNav();
    else {
      document.body.classList.add("nav-open");
      toggle.setAttribute("aria-expanded", "true");
    }
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      closeNav();
      const id = link.getAttribute("href")?.slice(1);
      const section = id ? document.getElementById(id) : null;
      if (!section) return;
      if (!section.hasAttribute("tabindex")) {
        section.setAttribute("tabindex", "-1");
        section.addEventListener(
          "blur",
          () => section.removeAttribute("tabindex"),
          { once: true },
        );
      }
      section.focus({ preventScroll: true });
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && document.body.classList.contains("nav-open")) {
      closeNav(true);
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 800) closeNav();
  });
}

function initHeaderTone() {
  const header = document.querySelector(".site-header");
  const hero = document.querySelector(".hero");
  if (!header || !hero) return;

  const watcher = new IntersectionObserver(
    ([entry]) => {
      header.classList.toggle("on-light", !entry.isIntersecting);
    },
    { rootMargin: "-80px 0px 0px 0px", threshold: 0 },
  );
  watcher.observe(hero);
}

function initSectionSpy() {
  const links = [...document.querySelectorAll(".site-nav a, .footer-nav a")];
  const sections = [
    ...new Set(
      links
        .map((link) => document.querySelector(link.getAttribute("href") || ""))
        .filter((section) => section instanceof HTMLElement),
    ),
  ];
  if (!sections.length) return;

  const spy = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const id = `#${visible.target.id}`;
      links.forEach((link) => {
        if (link.getAttribute("href") === id) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    },
    { rootMargin: "-40% 0px -50% 0px", threshold: [0.15, 0.4, 0.7] },
  );

  sections.forEach((section) => spy.observe(section));
}

function initYear() {
  const year = document.querySelector("#year");
  if (!(year instanceof HTMLTimeElement)) return;
  const value = String(new Date().getFullYear());
  year.textContent = value;
  year.dateTime = value;
}

function initProtection() {
  const toast = document.querySelector(".protect-toast");
  let hideTimer = 0;

  document.addEventListener("contextmenu", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (!target.closest("[data-protect], .frame-button")) return;
    event.preventDefault();
    if (!(toast instanceof HTMLElement)) return;
    toast.textContent = "© Charles Heath. Please enjoy the art here instead of saving it.";
    toast.hidden = false;
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  });

  document.addEventListener("dragstart", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest("[data-protect], .frame-button")) event.preventDefault();
  });
}

renderGallery();
renderCollection();
initLightbox();
initNav();
initHeaderTone();
initSectionSpy();
initYear();
initProtection();
