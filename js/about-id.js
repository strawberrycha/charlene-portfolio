const badge = document.querySelector('.about-id');
const supported = matchMedia('(prefers-reduced-motion: no-preference)');
const swing = badge.querySelector('.about-id__swing');
const button = badge.querySelector('.about-id__flip');
const front = badge.querySelector('.about-id__front');
const back = badge.querySelector('.about-id__back');
let suppressClick = false;
let visible = false;
let frame = 0;
let angle = 0;
let velocity = 0;
let target = 0;
let drag;
let last = 0;

function move(now) {
  const elapsed = last ? Math.min((now - last) / (1000 / 60), 2) : 1;
  last = now;
  const rest = drag ? target : target + Math.sin(now * 2 * Math.PI / 8500);
  velocity += ((rest - angle) * .07 - velocity * .23) * elapsed;
  angle += velocity * elapsed;
  swing.style.transform = `rotate(${Math.max(-18, Math.min(18, angle))}deg)`;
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
  frame = last = angle = velocity = target = 0;
  swing.style.removeProperty('transform');
}

const observer = new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  sync();
});
observer.observe(badge);
supported.addEventListener('change', sync);
document.addEventListener('visibilitychange', sync);


button.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary) return;
  suppressClick = false;
  if (!frame) return;
  drag = { id: event.pointerId, x: event.clientX };
  target = angle;
  button.setPointerCapture(event.pointerId);
});
button.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const delta = event.clientX - drag.x;
  if (Math.abs(delta) > 6) suppressClick = true;
  if (suppressClick) {
    const clearance = Math.min(badge.getBoundingClientRect().left, innerWidth - badge.getBoundingClientRect().right);
    const maxSwing = Math.min(18, Math.max(1, Math.atan2(clearance - 4, swing.offsetHeight) * 180 / Math.PI));
    target = Math.max(-maxSwing, Math.min(maxSwing, delta / 5));
  }
});
button.addEventListener('lostpointercapture', () => { drag = undefined; target = 0; });

button.addEventListener('click', event => {
  if (event.detail && suppressClick) return;
  const flipped = !badge.hasAttribute('data-flipped');
  badge.toggleAttribute('data-flipped', flipped);
  button.setAttribute('aria-pressed', String(flipped));
  front.setAttribute('aria-hidden', String(flipped));
  back.setAttribute('aria-hidden', String(!flipped));
});
button.hidden = false;
badge.querySelector('.about-id__hint').hidden = false;
