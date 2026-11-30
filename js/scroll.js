const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let frame;
addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link?.hash || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const target = document.getElementById(link.hash.slice(1));
  if (!target) return;
  event.preventDefault();
  cancelAnimationFrame(frame);
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  target.focus({ preventScroll: true });
  if (reduced.matches) { target.scrollIntoView({ behavior: 'instant' }); return; }
  const start = scrollY;
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const end = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, start + target.getBoundingClientRect().top - padding));
  const began = performance.now();
  function tick(now) {
    const t = Math.min(1, (now - began) / 1350);
    scrollTo({ top: start + (end - start) * (1 - (1 - t) ** 4), behavior: 'instant' });
    if (t < 1 && !reduced.matches) frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
});
for (const type of ['wheel', 'touchstart', 'keydown']) {
  addEventListener(type, () => cancelAnimationFrame(frame), { passive: true });
}
document.addEventListener('resume:open', () => cancelAnimationFrame(frame));
