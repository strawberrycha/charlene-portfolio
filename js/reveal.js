import { finePointer, phoneHome } from './input-mode.js';

const hero = document.querySelector('#home');
const portrait = hero.querySelector('[data-portrait]');
const stage = portrait.querySelector('.portrait__stage');
const tap = stage.querySelector('.portrait__tap');
const canvas = stage.querySelector('canvas');
const layers = [...stage.querySelectorAll('.portrait__layer')];
const toggle = hero.querySelector('[data-agent-hover-toggle]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const clamp = number => Math.max(0, Math.min(1, number));
const hash = seed => {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
};
const cells = [];
const dirty = [];
let sources, context, frame, previous, pointer, point, leaveTimer;
let visible = true;
let paused = false;
let revealed = false;
let heldPointer;
let speed = 0;
let elapsed = 0;

toggle.hidden = false;

function prepare() {
  cancelAnimationFrame(frame);
  frame = previous = undefined;
  sources = undefined;
  canvas.hidden = true;
  portrait.classList.remove('portrait--canvas', 'portrait--peek');
  if (reduced.matches || !layers.every(layer => layer.firstElementChild.naturalWidth)) return;
  const bounds = layers[0].getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const width = Math.round(layers[0].clientWidth * ratio);
  const height = Math.round(layers[0].clientHeight * ratio);
  if (!width || !height) return;
  canvas.width = width;
  canvas.height = height;
  context = canvas.getContext('2d');
  if (!context) return;
  sources = layers.map(layer => {
    const image = layer.firstElementChild;
    const layerBox = layer.getBoundingClientRect();
    const imageBox = image.getBoundingClientRect();
    const surface = document.createElement('canvas');
    surface.width = width;
    surface.height = height;
    const ink = surface.getContext('2d');
    ink.drawImage(image, (imageBox.left - layerBox.left) / layerBox.width * width,
      (imageBox.top - layerBox.top) / layerBox.height * height,
      imageBox.width / layerBox.width * width, imageBox.height / layerBox.height * height);
    const fade = ink.createLinearGradient(0, height * .82, 0, height);
    fade.addColorStop(0, 'currentColor');
    fade.addColorStop(1, 'transparent');
    ink.globalCompositeOperation = 'destination-in';
    ink.fillStyle = fade;
    ink.fillRect(0, 0, width, height);
    return surface;
  });
  const size = Math.max(1, Math.round(width * .03));
  cells.length = 0;
  for (let row = 0; row * size < height; row++) {
    for (let column = 0; column * size < width; column++) {
      const x = column * size;
      const y = row * size;
      const w = Math.min(size, width - x);
      const h = Math.min(size, height - y);
      const id = cells.length + 1;
      cells.push({
        x, y, w, h, cx: (x + w / 2) / width, cy: (y + h / 2) / width,
        threshold: .72 * (bayer[(row % 4) * 4 + column % 4] + .5) / 16 + .28 * hash(id),
        delay: hash(id + 937) * 120, target: false, until: 0, blend: 0, step: 0
      });
    }
  }
  context.drawImage(sources[0], 0, 0);
  canvas.hidden = false;
  portrait.classList.add('portrait--canvas');
  queue();
}

function queue() {
  if (frame === undefined && sources && visible && !document.hidden && !reduced.matches) {
    frame = requestAnimationFrame(draw);
  }
}

function draw(now) {
  frame = undefined;
  const delta = previous === undefined ? 16.7 : Math.min(40, now - previous);
  previous = now;
  elapsed += delta;
  const active = pointer && !paused && (finePointer.matches || heldPointer !== undefined);
  const full = revealed && !paused && !finePointer.matches;
  if (active) {
    point ??= { ...pointer };
    const follow = 1 - .85 ** (delta / 16.7);
    const dx = (pointer.x - point.x) * follow;
    const dy = (pointer.y - point.y) * follow;
    point.x += dx;
    point.y += dy;
    speed += (clamp(Math.hypot(dx, dy) / Math.max(delta, 1) * 85) - speed) * follow;
  }

  let settling = false;
  dirty.length = 0;
  const reach = .38 * (1 + .2 * speed);
  for (const cell of cells) {
    let target = full;
    if (active) {
      const distance = Math.hypot(cell.cx - point.x, cell.cy - point.y);
      const noise = Math.sin(cell.cx * 23 + elapsed * .001) * Math.cos(cell.cy * 19 - elapsed * .0007);
      const edge = reach * (1 + .25 * noise);
      target = distance <= reach * .55 ||
        (edge > distance && (edge - distance) / Math.max(.01, edge - reach * .55) > cell.threshold);
    }
    if (cell.target !== target) {
      cell.target = target;
      cell.until = elapsed + cell.delay;
    }
    if (elapsed >= cell.until) {
      const goal = Number(target);
      if (cell.blend !== goal) cell.blend = clamp(cell.blend + (target ? delta / 220 : -delta / 700));
    }
    if (cell.blend !== Number(target)) settling = true;
    const step = Math.round(cell.blend * 3);
    if (step !== cell.step) {
      cell.step = step;
      dirty.push(cell);
    }
  }
  for (const { x, y, w, h, step } of dirty) {
    context.clearRect(x, y, w, h);
    context.globalCompositeOperation = 'source-over';
    if (step < 3) {
      context.globalAlpha = 1 - step / 3;
      context.drawImage(sources[0], x, y, w, h, x, y, w, h);
    }
    if (step > 0) {
      context.globalCompositeOperation = 'lighter';
      context.globalAlpha = step / 3;
      context.drawImage(sources[1], x, y, w, h, x, y, w, h);
    }
  }
  context.globalAlpha = 1;
  context.globalCompositeOperation = 'source-over';
  if (active || settling) queue();
  else { previous = point = undefined; speed = 0; }
}

function move(event) {
  if (paused || !visible) return;
  clearTimeout(leaveTimer);
  if (reduced.matches) {
    portrait.classList.add('portrait--peek');
    return;
  }
  const bounds = layers[0].getBoundingClientRect();
  if (!bounds.width) return;
  pointer = { x: (event.clientX - bounds.left) / bounds.width, y: (event.clientY - bounds.top) / bounds.width };
  queue();
}

function clearPointer() {
  pointer = undefined;
  heldPointer = undefined;
  portrait.classList.remove('portrait--peek');
  queue();
}

function stop(delay) {
  clearTimeout(leaveTimer);
  leaveTimer = setTimeout(clearPointer, delay);
}

stage.addEventListener('pointerenter', event => { if (finePointer.matches && event.pointerType !== 'touch') move(event); });
stage.addEventListener('pointerleave', () => { if (finePointer.matches) stop(80); });
stage.addEventListener('pointermove', event => { if (finePointer.matches && event.pointerType !== 'touch') move(event); });

function syncTap() {
  tap.hidden = finePointer.matches;
  tap.setAttribute('aria-pressed', String(revealed));
  if (reduced.matches && !finePointer.matches) portrait.classList.toggle('portrait--peek', revealed && !paused);
  queue();
}
tap.addEventListener('click', event => {
  if (paused || finePointer.matches) return;
  if (phoneHome.matches) {
    if (event.detail === 0) {
      const bounds = tap.getBoundingClientRect();
      heldPointer = -1;
      move({ clientX: bounds.x + bounds.width / 2, clientY: bounds.y + bounds.height / 2 });
      stop(450);
    }
    return;
  }
  revealed = !revealed;
  syncTap();
});
tap.addEventListener('pointerdown', event => {
  if (!phoneHome.matches || event.pointerType !== 'touch' || paused || heldPointer !== undefined) return;
  heldPointer = event.pointerId;
  tap.setPointerCapture(event.pointerId);
  move(event);
});
tap.addEventListener('pointermove', event => {
  if (heldPointer === event.pointerId) move(event);
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  tap.addEventListener(type, event => {
    if (heldPointer === event.pointerId) clearPointer();
  });
}
phoneHome.addEventListener('change', () => {
  revealed = false;
  clearPointer();
  syncTap();
});
finePointer.addEventListener('change', () => {
  revealed = false;
  clearPointer();
  syncTap();
});
toggle.addEventListener('click', () => {
  paused = !paused;
  toggle.setAttribute('aria-pressed', String(paused));
  toggle.textContent = paused ? 'PLAY AGENT HOVER' : 'PAUSE AGENT HOVER';
  if (paused) {
    revealed = false;
    clearPointer();
  }
  tap.setAttribute('aria-disabled', String(paused));
  syncTap();
});
syncTap();
function suspend() {
  cancelAnimationFrame(frame);
  frame = previous = undefined;
  clearPointer();
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (!visible) suspend();
  else queue();
}).observe(hero);
document.addEventListener('visibilitychange', () => { if (document.hidden) suspend(); else queue(); });
reduced.addEventListener('change', () => { clearPointer(); prepare(); syncTap(); });
let resizeFrame;
new ResizeObserver(() => {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(prepare);
}).observe(stage);
Promise.all(layers.map(layer => layer.firstElementChild.decode())).then(prepare, () => {});