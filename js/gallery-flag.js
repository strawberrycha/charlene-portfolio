(() => {
  const ENABLE_GALLERY = false;
  if (!ENABLE_GALLERY) return;
  for (const slot of document.querySelectorAll("[data-gallery-slot]")) {
    slot.replaceWith(slot.content.cloneNode(true));
  }
  const index = document.querySelector('[href="#credentials"] .site-nav__index');
  const divider = document.querySelector('[data-label="04 · CREDENTIALS"]');
  index.textContent = "05";
  divider.dataset.label = "05 · CREDENTIALS";
  divider.querySelector(".section-break__label").textContent = divider.dataset.label;
})();
