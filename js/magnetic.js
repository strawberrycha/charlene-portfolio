const enabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
const controls = document.querySelectorAll('.site-nav a, .site-nav button, [data-action="say-hi"], .hero-button, .hero__socials a, .hero__socials button, .hero-email');
const active = new Map();
let frame;

function tick() {
  for (const [element, state] of active) {
    state.dx = (state.dx + (state.tx - state.x) * 0.16) * 0.64;
    state.dy = (state.dy + (state.ty - state.y) * 0.16) * 0.64;
    state.x += state.dx;
    state.y += state.dy;
    element.style.setProperty('--magnet-x', state.x.toFixed(2) + 'px');
    element.style.setProperty('--magnet-y', state.y.toFixed(2) + 'px');
    if (Math.hypot(state.tx - state.x, state.ty - state.y, state.dx, state.dy) < 0.16) {
      active.delete(element);
      if (state.tx === 0 && state.ty === 0) {
        element.style.removeProperty('--magnet-x');
        element.style.removeProperty('--magnet-y');
      }
    }
  }
  frame = active.size ? requestAnimationFrame(tick) : undefined;
}

controls.forEach(element => {
  const strength = element.matches('[data-nav-section]') ? 0.28 : element.matches('.hero-button') ? 0.4 : element.closest('.hero__socials, .hero-email') ? 0.25 : 0.35;
  let state = { x: 0, y: 0, dx: 0, dy: 0, tx: 0, ty: 0 };
  function queue() {
    active.set(element, state);
    frame ??= requestAnimationFrame(tick);
  }

  element.addEventListener('pointermove', event => {
    if (!enabled.matches || event.pointerType !== 'mouse') return;
    const rect = element.getBoundingClientRect();
    state.tx = Math.max(-12, Math.min(12, (event.clientX - rect.left - rect.width / 2 + state.x) * strength));
    state.ty = Math.max(-7, Math.min(7, (event.clientY - rect.top - rect.height / 2 + state.y) * strength));
    queue();
  }, { passive: true });

  element.addEventListener('pointerleave', () => {
    if (!enabled.matches || !(state.x || state.y || active.has(element))) return;
    state.tx = state.ty = 0;
    queue();
  });

  enabled.addEventListener('change', () => {
    state = { x: 0, y: 0, dx: 0, dy: 0, tx: 0, ty: 0 };
    active.delete(element);
    element.style.removeProperty('--magnet-x');
    element.style.removeProperty('--magnet-y');
  });
});
