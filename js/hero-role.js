import { site } from './data/site.js';

const line = document.querySelector('.hero__role');
const words = line.querySelector('.hero__role-words');
const motion = document.querySelector('[data-motion-toggle]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let active = -1;
function show(index) {
  if (active === index) return;
  if (active !== -1) words.style.inlineSize = words.getBoundingClientRect().width + 'px';
  active = index;
  const word = document.createElement('span');
  word.textContent = site.roles[index];
  words.replaceChildren(word);
  const width = word.getBoundingClientRect().width;
  if (words.style.inlineSize) void words.offsetWidth;
  words.style.inlineSize = width + 'px';
}
show(0);
function measure() {
  words.style.inlineSize = words.firstElementChild.getBoundingClientRect().width + 'px';
}
document.fonts.ready.then(measure);
addEventListener('resize', measure);
document.addEventListener('loader:done', sync);
let onScreen = false;
let timer;
function sync() {
  clearInterval(timer);
  if (reduced.matches) show(0);
  if (document.documentElement.dataset.loader || !onScreen || document.hidden || reduced.matches ||
      line.matches(':hover, :focus-within') || motion?.getAttribute('aria-pressed') === 'true') return;
  timer = setInterval(() => show((active + 1) % site.roles.length), 2000);
}
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  }).observe(line.closest('.hero'));
} else {
  onScreen = true;
}
for (const event of ['pointerenter', 'pointerleave', 'focusin', 'focusout']) {
  line.addEventListener(event, () => queueMicrotask(sync));
}
if (motion) new MutationObserver(sync).observe(motion, { attributeFilter: ['aria-pressed'] });
document.addEventListener('visibilitychange', sync);
reduced.addEventListener('change', sync);
sync();