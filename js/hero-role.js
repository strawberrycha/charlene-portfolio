import { site } from './data/site.js';

const line = document.querySelector('.hero__role');
const words = line.querySelector('.hero__role-words');
const motion = document.querySelector('[data-motion-toggle]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
line.querySelector('[data-role-location]').textContent = site.location;
const roles = site.roles.map((role, index) => {
  const word = document.createElement('span');
  word.textContent = role;
  word.classList.toggle('is-active', index === 0);
  return word;
});
words.replaceChildren(...roles);

let active = 0;
let onScreen = false;
let timer;
function sync() {
  clearInterval(timer);
  if (reduced.matches) {
    roles[active].classList.remove('is-active');
    active = 0;
    roles[active].classList.add('is-active');
  }
  if (!onScreen || document.hidden || reduced.matches ||
      line.matches(':hover, :focus-within') || motion?.getAttribute('aria-pressed') === 'true') return;
  timer = setInterval(() => {
    roles[active].classList.remove('is-active');
    active = (active + 1) % roles.length;
    roles[active].classList.add('is-active');
  }, 2000);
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