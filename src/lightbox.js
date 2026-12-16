export function createLightbox(dialog) {
  const img = dialog.querySelector("#lb-img");
  const title = dialog.querySelector("#lb-title");
  const medium = dialog.querySelector("#lb-medium");
  const desc = dialog.querySelector("#lb-desc");
  const copy = dialog.querySelector("#lb-copy");
  const count = dialog.querySelector("#lb-count");
  const hint = dialog.querySelector("#lb-hint");
  const stage = dialog.querySelector(".lb-stage");
  const prev = dialog.querySelector("[data-prev]");
  const next = dialog.querySelector("[data-next]");
  const closeButton = dialog.querySelector("[data-close]");

  let items = [];
  let index = 0;
  let opener = null;

  function show() {
    const item = items[index];
    img.src = item.src;
    img.removeAttribute("srcset");
    img.removeAttribute("sizes");
    img.width = item.width;
    img.height = item.height;
    img.alt = item.alt || item.title;
    title.textContent = item.title;
    medium.textContent = item.medium || "";
    medium.hidden = !item.medium;
    desc.textContent = item.description || "";
    desc.hidden = !item.description;
    copy.textContent = "© Charles Heath. All rights reserved.";
    const multiple = items.length > 1;
    stage.classList.toggle("is-single", !multiple);
    prev.hidden = !multiple;
    next.hidden = !multiple;
    count.hidden = !multiple;
    count.textContent = multiple ? `${index + 1} of ${items.length}` : "";
    hint.textContent = multiple
      ? "Esc closes. Arrow keys move between pictures."
      : "Esc closes this view.";
  }

  function step(delta) {
    if (items.length < 2) return;
    index = (index + delta + items.length) % items.length;
    show();
  }

  prev.addEventListener("click", () => step(-1));
  next.addEventListener("click", () => step(1));
  closeButton.addEventListener("click", () => dialog.close());

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    }
  });

  dialog.addEventListener("close", () => {
    img.removeAttribute("src");
    if (opener instanceof HTMLElement) opener.focus();
  });

  img.addEventListener("error", () => {
    if (!img.getAttribute("src")) return;
    desc.hidden = false;
    desc.textContent = "This picture could not be loaded.";
  });

  return {
    open(nextItems, nextIndex, source) {
      if (!nextItems.length) return;
      items = nextItems;
      index = Math.min(Math.max(nextIndex, 0), nextItems.length - 1);
      opener = source instanceof HTMLElement ? source : document.activeElement;
      show();
      if (!dialog.open) dialog.showModal();
    },
  };
}
