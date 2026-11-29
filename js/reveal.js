const portrait = document.querySelector('[data-portrait]');
const stage = portrait.querySelector('.portrait__stage');
const toggle = portrait.querySelector('[data-reveal-toggle]');
const note = portrait.querySelector('.portrait__note');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let point;
let target;
let frame;
let used = false;

toggle.hidden = false;
note.hidden = false;
function markUsed() {
  if (!used) {
    note.classList.add('portrait__note--used');
    used = true;
  }
}

function render() {
  point.x += (target.x - point.x) * 0.24;
  point.y += (target.y - point.y) * 0.24;
  stage.style.setProperty('--reveal-x', point.x + '%');
  stage.style.setProperty('--reveal-y', point.y + '%');
  stage.style.setProperty('--trail-x', (point.x + (point.x - target.x) * 0.4) + '%');
  stage.style.setProperty('--trail-y', (point.y + (point.y - target.y) * 0.4) + '%');
  stage.style.setProperty('--tilt-x', (50 - point.y) * 0.08 + 'deg');
  stage.style.setProperty('--tilt-y', (point.x - 50) * 0.08 + 'deg');
  frame = Math.hypot(target.x - point.x, target.y - point.y) > 0.2 ? requestAnimationFrame(render) : 0;
}

function reveal(event) {
  if (event.pointerType === 'touch' && !stage.hasPointerCapture(event.pointerId)) return;
  const bounds = portrait.getBoundingClientRect();
  target = { x: (event.clientX - bounds.left) / bounds.width * 100, y: (event.clientY - bounds.top) / stage.offsetHeight * 100 };
  point ??= { ...target };
  if (!reduced.matches && !frame) render();
  portrait.classList.add('portrait--peek');
  markUsed();
}

function clear() {
  portrait.classList.remove('portrait--peek');
  cancelAnimationFrame(frame);
  frame = 0;
  point = undefined;
  stage.style.removeProperty('--tilt-x');
  stage.style.removeProperty('--tilt-y');
}

stage.addEventListener('pointermove', reveal);
stage.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'touch') return;
  stage.setPointerCapture(event.pointerId);
  reveal(event);
});
stage.addEventListener('pointerleave', clear);
stage.addEventListener('lostpointercapture', clear);
function toggleReveal() {
  const pressed = toggle.getAttribute('aria-pressed') === 'false';
  toggle.setAttribute('aria-pressed', String(pressed));
  portrait.classList.toggle('portrait--full', pressed);
  markUsed();
}
toggle.addEventListener('click', toggleReveal);
stage.addEventListener('click', toggleReveal);