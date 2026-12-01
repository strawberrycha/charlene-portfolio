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
const compact = matchMedia('(max-width: 1099px)');
function reserveHeight() {
  if (!compact.matches) return;
  const copy = line.cloneNode(true);
  copy.removeAttribute('tabindex');
  copy.style.removeProperty('--role-height');
  copy.classList.add('hero__role-measure');
  copy.setAttribute('aria-hidden', 'true');
  line.parentElement.append(copy);
  const sample = copy.querySelector('.hero__role-words');
  sample.style.removeProperty('inline-size');
  let height = 0;
  for (const role of site.roles) {
    sample.firstElementChild.textContent = role;
    height = Math.max(height, copy.offsetHeight);
  }
  copy.remove();
  line.style.setProperty('--role-height', height + 'px');
}
document.fonts.ready.then(() => { measure(); reserveHeight(); });
new ResizeObserver(reserveHeight).observe(line.parentElement);
addEventListener('resize', measure);
new MutationObserver(sync).observe(document.documentElement, { attributeFilter: ['data-loader'] });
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