import { observeScrollMotion } from './section-motion.js';

const badge = document.querySelector('.about-id');
const button = badge.querySelector('.about-id__flip');
const front = badge.querySelector('.about-id__front');
const back = badge.querySelector('.about-id__back');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
let flipWebGL;
let view;
let entrance;

function setFace(flipped) {
  badge.toggleAttribute('data-flipped', flipped);
  button.setAttribute('aria-pressed', String(flipped));
  front.setAttribute('aria-hidden', String(flipped));
  back.setAttribute('aria-hidden', String(!flipped));
  front.inert = flipped;
  back.inert = !flipped;
}

function enableExit() {
  if (badge.hasAttribute('data-scroll-motion')) return;
  badge.dataset.scrollMotion = 'lanyard';
  observeScrollMotion(badge);
}

function loadView() {
  const bundle = new URL('./id-webgl.js', import.meta.url);
  view ??= import(bundle.href).then(({ mountLanyard }) => {
    flipWebGL = mountLanyard(badge, setFace);
  }).catch(() => { /* Keep the accessible HTML face if WebGL is unavailable. */ });
}

const observer = new IntersectionObserver(([entry]) => {
  if (entry.intersectionRatio < .15) return;
  observer.unobserve(badge);
  badge.classList.remove('about-id--awaiting-entrance');
  if (motion.matches) loadView();
  if (!motion.matches || badge.contains(document.activeElement)) { enableExit(); return; }
  entrance = badge.animate([
    { opacity: 0, transform: 'translateY(26px) scale(.985)' },
    { opacity: 1, transform: 'none' }
  ], { duration: 640, easing: 'cubic-bezier(.22, 1, .36, 1)' });
  entrance.finished.then(enableExit, enableExit);
}, { threshold: .15, rootMargin: '-20px 0px' });
badge.classList.add('about-id--awaiting-entrance');
observer.observe(badge);
badge.addEventListener('focusin', () => {
  observer.unobserve(badge);
  badge.classList.remove('about-id--awaiting-entrance');
  entrance?.cancel();
  if (motion.matches) loadView();
  enableExit();
});
motion.addEventListener('change', () => {
  if (motion.matches && badge.hasAttribute('data-scroll-motion')) loadView();
  else entrance?.cancel();
});
button.addEventListener('click', () => {
  if (!flipWebGL?.()) setFace(!badge.hasAttribute('data-flipped'));
});
front.setAttribute('role', 'group');
front.setAttribute('aria-label', 'ID card front');
button.hidden = false;
badge.querySelector('.about-id__hint').hidden = false;
