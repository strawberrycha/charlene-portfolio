const hero = document.querySelector('#home');
const portrait = hero.querySelector('[data-portrait]');
const stage = portrait.querySelector('.portrait__stage');
const layer = stage.querySelector('.portrait__main');
const toggle = hero.querySelector('[data-agent-hover-toggle]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

let visible = true;
let paused = false;
let hovering = false;
let frame;
let leaveTimer;
let point, target;
let radius = 0;
let previous;
let touch;

toggle.hidden = false;

function queue() {
  if (frame === undefined && visible && !paused && !reduced.matches) frame = requestAnimationFrame(draw);
}

function draw(now) {
  frame = undefined;
  const elapsed = previous == null ? 16.7 : Math.min(45, now - previous);
  previous = now;
  const lag = 1 - .85 ** (elapsed / 16.7);
  point.x += (target.x - point.x) * lag;
  point.y += (target.y - point.y) * lag;
  radius = Math.max(0, Math.min(1, radius + elapsed / (hovering ? 300 : -250)));
  const easedRadius = hovering ? 1 - (1 - radius) ** 2 : radius;
  stage.style.setProperty('--mx', point.x + '%');
  stage.style.setProperty('--my', point.y + '%');
  stage.style.setProperty('--r', easedRadius * 40 + 'cqw');
  if (radius === 0) portrait.classList.remove('portrait--peek');
  if ((hovering ? radius < 1 : radius > 0) || Math.hypot(target.x - point.x, target.y - point.y) > .12) queue();
  else previous = undefined;
}

function move(event) {
  if (paused || !visible) return;
  clearTimeout(leaveTimer);
  const bounds = layer.getBoundingClientRect();
  target = {
    x: (event.clientX - bounds.left) / bounds.width * 100,
    y: (event.clientY - bounds.top) / bounds.height * 100
  };
  if (!point || radius === 0) point = { ...target };
  hovering = true;
  portrait.classList.add('portrait--peek');
  queue();
}

function stop(delay) {
  clearTimeout(leaveTimer);
  leaveTimer = setTimeout(() => {
    hovering = false;
    if (reduced.matches) portrait.classList.remove('portrait--peek');
    else if (point) queue();
  }, delay);
}

function reset() {
  clearTimeout(leaveTimer);
  cancelAnimationFrame(frame);
  frame = previous = point = undefined;
  hovering = false;
  radius = 0;
  stage.style.removeProperty('--r');
  portrait.classList.remove('portrait--peek');
}

stage.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') move(event); });
stage.addEventListener('pointerleave', event => { if (event.pointerType !== 'touch') stop(80); });
stage.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch' && event.isPrimary) touch = { id: event.pointerId, x: event.clientX, y: event.clientY };
});
stage.addEventListener('pointermove', event => {
  if (event.pointerType !== 'touch') { move(event); return; }
  if (touch?.id !== event.pointerId) return;
  if (!touch.dragged && Math.hypot(event.clientX - touch.x, event.clientY - touch.y) < 7) return;
  touch.dragged = true;
  move(event);
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  stage.addEventListener(type, event => {
    if (touch?.id !== event.pointerId) return;
    if (touch.dragged) stop(0);
    touch = undefined;
  });
}
toggle.addEventListener('click', () => {
  paused = !paused;
  toggle.setAttribute('aria-pressed', String(paused));
  toggle.textContent = paused ? 'PLAY AGENT HOVER' : 'PAUSE AGENT HOVER';
  if (paused) reset();
});
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (!visible) reset();
}).observe(hero);
reduced.addEventListener('change', reset);