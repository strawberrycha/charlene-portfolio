import { observeScrollMotion } from './section-motion.js';

const badge = document.querySelector('.about-id');
const supported = matchMedia('(prefers-reduced-motion: no-preference)');
const swing = badge.querySelector('.about-id__swing');
const ring = badge.querySelector('.about-id__ring');
const button = badge.querySelector('.about-id__flip');
const front = badge.querySelector('.about-id__front');
const back = badge.querySelector('.about-id__back');
const reflections = [...badge.querySelectorAll('.about-id__reflection')];
const clamp = (value, max) => Math.max(-max, Math.min(max, value));
let suppressClick = false, visible = false, frame = 0, angle = 0, velocity = 0, last = 0;
let drag, entrance;
let lightX = 0, lightY = 0, normalX = 0, normalY = 0;
let lit = false;
function enableExit() {
  if (badge.hasAttribute('data-scroll-motion')) return;
  badge.dataset.scrollMotion = 'lanyard';
  observeScrollMotion(badge);
}
function render() {
  swing.style.transform = 'rotate(' + angle + 'deg)';
  lightX += (normalX - lightX) * .14;
  lightY += (normalY - lightY) * .14;
  const sweep = Math.sin(angle * Math.PI / 180) * 38;
  // The broad key and weaker fill follow the card normal plus the pointer.
  reflections.forEach(layer => {
    layer.style.transform = 'translate(' + (lightX * 48 + sweep) + '%, ' + lightY * 38 +
      '%) rotate(' + (-28 + lightX * 10 + angle * .25) + 'deg)';
    layer.style.opacity = lit || drag ? '.66' : '.30';
  });
}

function move(now) {
  const elapsed = last ? Math.min((now - last) / (1000 / 60), 2) : 1;
  last = now;
  if (!drag) {
    const rest = Math.sin(now * 2 * Math.PI / 8500);
    velocity += ((rest - angle) * .065 - velocity * .19) * elapsed;
    angle = clamp(angle + velocity * elapsed, 65);
  }
  render();
  frame = requestAnimationFrame(move);
}

function sync() {
  if (visible && supported.matches && !document.hidden) {
    if (!frame) frame = requestAnimationFrame(move);
    return;
  }
  cancelAnimationFrame(frame);
  if (drag && button.hasPointerCapture(drag.id)) button.releasePointerCapture(drag.id);
  drag = undefined;
  frame = last = angle = velocity = 0;
  swing.style.removeProperty('transform');
  reflections.forEach(layer => layer.removeAttribute('style'));
  lightX = lightY = normalX = normalY = 0;
  lit = false;
  if (!supported.matches) entrance?.cancel();
}

new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(badge);
// AboutSection.tsx uses this entrance around its separate 3D lanyard.
const entranceObserver = new IntersectionObserver(([entry]) => {
  if (entry.intersectionRatio < .15) return;
  entranceObserver.unobserve(badge);
  badge.classList.remove('about-id--awaiting-entrance');
  if (!supported.matches || badge.contains(document.activeElement)) { enableExit(); return; }
  entrance = badge.animate([
    { opacity: 0, transform: 'translateY(26px) scale(.985)' },
    { opacity: 1, transform: 'none' }
  ], { duration: 640, easing: 'cubic-bezier(.22, 1, .36, 1)' });
  entrance.finished.then(enableExit, enableExit);
}, { threshold: .15, rootMargin: '-20px 0px' });
badge.classList.add('about-id--awaiting-entrance');
entranceObserver.observe(badge);
badge.addEventListener('focusin', () => {
  entranceObserver.unobserve(badge);
  badge.classList.remove('about-id--awaiting-entrance');
  entrance?.cancel();
  enableExit();
});
supported.addEventListener('change', sync);
document.addEventListener('visibilitychange', sync);

button.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary) return;
  suppressClick = false;
  if (!supported.matches) return;
  const pivot = ring.getBoundingClientRect();
  const box = button.getBoundingClientRect();
  swing.style.setProperty('--id-pivot-y', (pivot.top + pivot.height / 2 - box.top) + 'px');
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, history: [] };
  button.setPointerCapture(event.pointerId);
});
button.addEventListener('pointerleave', () => { lit = false; normalX = normalY = 0; });
button.addEventListener('pointermove', event => {
  if (supported.matches) {
    const box = button.getBoundingClientRect();
    normalX = clamp((event.clientX - box.left) / box.width * 2 - 1, 1);
    normalY = clamp((event.clientY - box.top) / box.height * 2 - 1, 1);
    lit = true;
  }
  if (drag?.id !== event.pointerId) return;
  if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) >= 6) suppressClick = true;
  if (!suppressClick) return;
  const pivot = ring.getBoundingClientRect();
  const x = pivot.left + pivot.width / 2;
  const y = pivot.top + pivot.height / 2;
  const clearance = event.clientX > x ? innerWidth - x - button.offsetWidth / 2 : x - button.offsetWidth / 2;
  const limit = Math.min(65, Math.max(2, Math.asin(Math.min(1, Math.max(0, clearance - 8) / swing.offsetHeight)) * 180 / Math.PI));
  angle = clamp(-Math.atan2(event.clientX - x, event.clientY - y) * 180 / Math.PI, limit);
  const now = performance.now();
  drag.history = drag.history.filter(sample => now - sample.now <= 80);
  drag.history.push({ angle, now });
  render();
});
button.addEventListener('lostpointercapture', () => {
  const samples = drag?.history ?? [];
  const first = samples[0], end = samples.at(-1);
  velocity = first && first !== end && performance.now() - end.now < 80
    ? clamp((end.angle - first.angle) / Math.max(16, end.now - first.now) * (1000 / 60), 5) : 0;
  drag = undefined;
});
button.addEventListener('click', event => {
  if (event.detail && suppressClick) return;
  const flipped = !badge.hasAttribute('data-flipped');
  badge.toggleAttribute('data-flipped', flipped);
  button.setAttribute('aria-pressed', String(flipped));
  front.setAttribute('aria-hidden', String(flipped));
  back.setAttribute('aria-hidden', String(!flipped));
  back.inert = !flipped;
  front.inert = flipped;
});
button.hidden = false;
badge.querySelector('.about-id__hint').hidden = false;
