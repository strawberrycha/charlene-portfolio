(() => {
  function redirectCertifications() {
    if (location.hash !== "#credentials") return;
    history.replaceState(history.state, "", "#certifications");
    document.getElementById("certifications")?.scrollIntoView({ behavior: "instant" });
  }
  redirectCertifications();
  addEventListener("hashchange", redirectCertifications);
  const ENABLE_GALLERY = false;
  if (!ENABLE_GALLERY) return;
  for (const slot of document.querySelectorAll("[data-gallery-slot]")) {
    slot.replaceWith(slot.content.cloneNode(true));
  }
  const index = document.querySelector('[href="#certifications"] .site-nav__index');
  const divider = document.querySelector('[data-label="04 · CERTIFICATIONS"]');
  const connect = document.querySelector('[data-label="05 · CONNECT"]');
  if (connect) {
    connect.dataset.label = "06 · CONNECT";
    connect.querySelector(".section-break__label").textContent = connect.dataset.label;
  }
  index.textContent = "05";
  divider.dataset.label = "05 · CERTIFICATIONS";
  divider.querySelector(".section-break__label").textContent = divider.dataset.label;
})();
