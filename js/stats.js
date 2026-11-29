const stats = document.querySelector('.stats');
const numbers = [...stats.querySelectorAll('[data-count]')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const observer = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  observer.disconnect();
  if (reduced.matches) return;
  const start = performance.now();
  function count(now) {
    const progress = reduced.matches ? 1 : Math.min(1, (now - start) / 750);
    const ease = 1 - (1 - progress) ** 3;
    numbers.forEach(number => { number.textContent = Math.round(Number(number.dataset.count) * ease); });
    if (progress < 1) requestAnimationFrame(count);
  }
  requestAnimationFrame(count);
}, { threshold: 0.25 });
observer.observe(stats);
