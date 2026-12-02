const badge = document.querySelector('.about-id');
const supported = matchMedia('(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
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
  const rest = drag ? target : target + 1.5 * Math.sin(now * 2 * Math.PI / 6000);
  velocity += ((rest - angle) * .07 - velocity * .23) * elapsed;
  angle += velocity * elapsed;
  badge.style.transform = `rotate(${Math.max(-6, Math.min(6, angle))}deg)`;
  frame = requestAnimationFrame(move);
}

function sync() {
  if (visible && supported.matches && !document.hidden) {
    if (!frame) frame = requestAnimationFrame(move);
    return;
  }
  cancelAnimationFrame(frame);
  if (drag && badge.hasPointerCapture(drag.id)) badge.releasePointerCapture(drag.id);
  drag = undefined;
  frame = last = angle = velocity = target = 0;
  badge.style.removeProperty('transform');
}

const observer = new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  sync();
});
observer.observe(badge);
supported.addEventListener('change', sync);
document.addEventListener('visibilitychange', sync);

badge.addEventListener('pointermove', event => {
  if (!frame || event.pointerType === 'touch') return;
  const center = drag ? drag.x : badge.offsetWidth / 2 + badge.getBoundingClientRect().left;
  target = Math.max(-6, Math.min(6, (event.clientX - center) / (drag ? 10 : 28)));
});
badge.addEventListener('pointerdown', event => {
  if (!frame || event.button !== 0 || event.pointerType === 'touch') return;
  drag = { id: event.pointerId, x: event.clientX };
  badge.setPointerCapture(event.pointerId);
});
badge.addEventListener('lostpointercapture', () => { drag = undefined; target = 0; });
badge.addEventListener('pointerleave', () => { if (!drag) target = 0; });