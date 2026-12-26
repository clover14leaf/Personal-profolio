const navToggle = document.querySelector<HTMLButtonElement>(".nav-toggle");
const nav = document.querySelector<HTMLElement>("#site-nav");

navToggle?.addEventListener("click", () => {
  const open = nav?.classList.toggle("is-open") ?? false;
  navToggle.setAttribute("aria-expanded", String(open));
});

nav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    navToggle?.setAttribute("aria-expanded", "false");
  });
});

document.querySelectorAll<HTMLButtonElement>(".copy-btn").forEach((button) => {
  button.addEventListener("click", async () => {
    const value = button.dataset.copy ?? "";
    try {
      await navigator.clipboard.writeText(value);
      button.textContent = "Copied";
      window.setTimeout(() => {
        button.textContent = "Copy";
      }, 2000);
    } catch {
      button.textContent = "Copy failed";
    }
  });
});

const lightbox = document.querySelector<HTMLElement>("#lightbox");
const lightboxImage = lightbox?.querySelector("img");
const lightboxClose = lightbox?.querySelector<HTMLButtonElement>(".lightbox-close");

function closeLightbox() {
  if (!lightbox || !lightboxImage) return;
  lightbox.hidden = true;
  lightboxImage.removeAttribute("src");
  lightboxImage.alt = "";
}

document.querySelectorAll<HTMLButtonElement>(".zoomable").forEach((button) => {
  button.addEventListener("click", () => {
    if (!lightbox || !lightboxImage) return;
    lightboxImage.src = button.dataset.full ?? "";
    lightboxImage.alt = button.dataset.alt ?? "";
    lightbox.hidden = false;
    lightboxClose?.focus();
  });
});

lightboxClose?.addEventListener("click", closeLightbox);
lightbox?.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

const docViewer = document.querySelector<HTMLElement>("#doc-viewer");
const docViewerScroll = document.querySelector<HTMLElement>("#doc-viewer-scroll");
const docViewerClose = document.querySelector<HTMLButtonElement>(".doc-viewer-close");
const docViewerLab = document.querySelector<HTMLElement>("#doc-viewer-lab");
const docViewerStatus = document.querySelector<HTMLElement>("#doc-viewer-status");
let docViewerTrigger: HTMLElement | null = null;

function protectViewerImage(image: HTMLImageElement) {
  image.draggable = false;
  image.setAttribute("draggable", "false");
  image.addEventListener("dragstart", (event) => event.preventDefault());
  image.addEventListener("contextmenu", (event) => event.preventDefault());
}

function updateDocViewerStatus() {
  if (!docViewerScroll || !docViewerStatus) return;
  const sheets = [...docViewerScroll.querySelectorAll<HTMLElement>(".doc-viewer-sheet")];
  if (!sheets.length) {
    docViewerStatus.textContent = "Page 1 of 1";
    return;
  }

  const marker = docViewerScroll.getBoundingClientRect().top + 48;
  let current = 1;
  sheets.forEach((sheet, index) => {
    if (sheet.getBoundingClientRect().top <= marker) current = index + 1;
  });
  docViewerStatus.textContent = `Page ${current} of ${sheets.length}`;
}

function resetDocViewerScroll() {
  if (!docViewerScroll) return;
  docViewerScroll.scrollTop = 0;
  docViewerScroll.scrollTo({ top: 0, left: 0, behavior: "instant" });
}

function closeDocViewer() {
  if (!docViewer || !docViewerScroll) return;
  resetDocViewerScroll();
  docViewer.hidden = true;
  docViewerScroll.replaceChildren();
  document.body.classList.remove("doc-viewer-open");
  docViewerTrigger?.focus();
  docViewerTrigger = null;
}

function openDocViewer(labId: string, trigger: HTMLElement) {
  if (!docViewer || !docViewerScroll) return;
  const template = document.querySelector<HTMLTemplateElement>(`#doc-pages-${CSS.escape(labId)}`);
  if (!template) return;

  docViewerTrigger = trigger;
  docViewerScroll.replaceChildren(template.content.cloneNode(true));
  docViewerScroll.querySelectorAll("img").forEach((image) => protectViewerImage(image));
  if (docViewerLab) docViewerLab.textContent = template.dataset.labTitle ?? "";
  const pageCount = template.dataset.pageCount ?? String(docViewerScroll.querySelectorAll(".doc-viewer-sheet").length);
  if (docViewerStatus) docViewerStatus.textContent = `Page 1 of ${pageCount}`;
  docViewer.hidden = false;
  document.body.classList.add("doc-viewer-open");
  resetDocViewerScroll();
  docViewerClose?.focus();
  updateDocViewerStatus();
  window.requestAnimationFrame(() => {
    if (!docViewer || docViewer.hidden || !docViewerScroll) return;
    resetDocViewerScroll();
    updateDocViewerStatus();
  });
}

document.querySelectorAll<HTMLButtonElement>("[data-open-doc]").forEach((button) => {
  button.addEventListener("click", () => {
    const labId = button.dataset.openDoc;
    if (labId) openDocViewer(labId, button);
  });
});

docViewerClose?.addEventListener("click", closeDocViewer);
docViewer?.addEventListener("click", (event) => {
  if (event.target === docViewer) closeDocViewer();
});
docViewerScroll?.addEventListener("scroll", updateDocViewerStatus, { passive: true });
docViewer?.addEventListener("contextmenu", (event) => {
  const target = event.target;
  if (target instanceof HTMLImageElement || (target instanceof Element && target.closest(".doc-viewer-sheet"))) {
    event.preventDefault();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (docViewer && !docViewer.hidden) {
    closeDocViewer();
    return;
  }
  closeLightbox();
});

function scrollToHash() {
  const id = decodeURIComponent(window.location.hash.replace(/^#/, ""));
  if (!id) return;
  const target = document.getElementById(id);
  target?.scrollIntoView({ block: "start" });
}

window.addEventListener("hashchange", scrollToHash);
window.addEventListener("load", () => {
  if (window.location.hash) scrollToHash();
});
