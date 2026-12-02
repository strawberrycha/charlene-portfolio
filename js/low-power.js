const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let frame;
let previous;
let slowFor = 0;
let visible = false;
function sample(now) {
  if (previous !== undefined) {
    const elapsed = Math.min(100, now - previous);
    slowFor = elapsed > 25 ? slowFor + elapsed : Math.max(0, slowFor - elapsed * 2);
    if (slowFor >= 3000) {
      root.dataset.lowPower = '';
      frame = undefined;
      return;
    }
  }
  previous = now;
  frame = requestAnimationFrame(sample);
}
function sync() {
  cancelAnimationFrame(frame);
  previous = undefined;
  slowFor = 0;
  if (visible && !document.hidden && !reduced.matches && !root.hasAttribute('data-low-power')) {
    frame = requestAnimationFrame(sample);
  }
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  sync();
}).observe(document.querySelector('#home'));
document.addEventListener('visibilitychange', sync);
reduced.addEventListener('change', sync);