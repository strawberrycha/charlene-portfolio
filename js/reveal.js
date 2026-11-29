const portrait = document.querySelector('[data-portrait]');
const stage = portrait.querySelector('.portrait__stage');
const toggle = portrait.querySelector('[data-reveal-toggle]');
const note = portrait.querySelector('.portrait__note');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let visible = true;
let hovering = false;
let frame = 0;
let leaveTimer;
let point, target, stageSize;
let radius = 0;
let previous;
let down;
let dragged = false;

toggle.hidden = false;
note.hidden = false;

function queue() {
  if (!frame && visible && !reduced.matches) frame = requestAnimationFrame(draw);
}

function draw(now) {
  frame = 0;
  const elapsed = previous == null ? 16 : Math.min(45, now - previous);
  previous = now;
  const ease = 1 - (1 - 0.15) ** (elapsed / 16.67);
  point.x += (target.x - point.x) * ease;
  point.y += (target.y - point.y) * ease;
  radius = Math.max(0, Math.min(1, radius + elapsed / (hovering ? 300 : -250)));
  stage.style.setProperty('--reveal-x', point.x + '%');
  stage.style.setProperty('--reveal-y', point.y + '%');
  stage.style.setProperty('--lens-x', point.x * stageSize.width / 100 + 'px');
  stage.style.setProperty('--lens-y', point.y * stageSize.height / 100 + 'px');
  stage.style.setProperty('--reveal-radius', radius * 34 + 'cqw');
  if (radius === 0) portrait.classList.remove('portrait--peek');
  if ((hovering ? radius < 1 : radius > 0) || Math.hypot(target.x - point.x, target.y - point.y) > 0.12) queue();
  else previous = undefined;
}

function move(event) {
  if (portrait.classList.contains('portrait--full')) return;
  if (down && Math.hypot(event.clientX - down.x, event.clientY - down.y) > 7) dragged = true;
  if (event.pointerType === 'touch' && !stage.hasPointerCapture(event.pointerId)) return;
  clearTimeout(leaveTimer);
  const bounds = stage.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  stageSize = bounds;
  target = { x: (event.clientX - bounds.left) / bounds.width * 100, y: (event.clientY - bounds.top) / bounds.height * 100 };
  if (!point || radius === 0) point = { ...target };
  hovering = true;
  portrait.classList.add('portrait--peek');
  note.classList.add('portrait__note--used');
  queue();
}

function leave(delay = 80) {
  clearTimeout(leaveTimer);
  leaveTimer = setTimeout(() => {
    hovering = false;
    if (reduced.matches) portrait.classList.remove('portrait--peek');
    else queue();
  }, delay);
}

stage.addEventListener('pointerenter', move);
stage.addEventListener('pointermove', move);
stage.addEventListener('pointerleave', () => leave());
stage.addEventListener('pointerdown', event => {
  down = { x: event.clientX, y: event.clientY };
  dragged = false;
  if (event.pointerType === 'touch') {
    stage.setPointerCapture(event.pointerId);
    move(event);
  }
});
stage.addEventListener('lostpointercapture', () => leave(0));

function toggleFull() {
  const pressed = toggle.getAttribute('aria-pressed') === 'false';
  toggle.setAttribute('aria-pressed', String(pressed));
  portrait.classList.toggle('portrait--full', pressed);
  if (pressed) {
    clearTimeout(leaveTimer);
    cancelAnimationFrame(frame);
    frame = 0;
    radius = 0;
    previous = undefined;
    stage.style.setProperty('--reveal-radius', '0px');
    portrait.classList.remove('portrait--peek');
  }
  note.classList.add('portrait__note--used');
}
toggle.addEventListener('click', toggleFull);
stage.addEventListener('pointerup', () => { down = undefined; });
stage.addEventListener('pointercancel', () => { down = undefined; });
stage.addEventListener('click', () => { if (!dragged) toggleFull(); });
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (visible && point) queue();
  else {
    cancelAnimationFrame(frame);
    frame = 0;
    previous = undefined;
  }
}).observe(document.querySelector('#home'));

reduced.addEventListener('change', () => {
  cancelAnimationFrame(frame);
  frame = 0;
  previous = undefined;
  if (!reduced.matches && point) queue();
});