import { site } from './data/site.js';
import { writeContact } from './email.js';

const playground = document.querySelector('.connect__playground');
for (const link of document.querySelectorAll('[data-profile="instagram"]')) {
  link.hidden = !site.instagram;
  if (site.instagram) link.href = site.instagram;
}
const toast = playground.querySelector('.connect__toast');
const narrow = matchMedia('(max-width: 639px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const touchInput = matchMedia('(pointer: coarse)');
const positions = {
  github: [18, 22, 23, 14, -7], gmail: [46, 18, 75, 14, 5],
  facebook: [76, 23, 22, 64, 9], linkedin: [20, 68, 77, 35, -6],
  instagram: [76, 74, 73, 85, -5], phone: [47, 84, 25, 86, 8],
  berry: [33, 44, 21, 34, -11], heart: [64, 42, 49, 31, 10],
  plane: [49, 57, 53, 54, -8], smile: [88, 49, 80, 62, 12],
};

const states = new Map([...playground.querySelectorAll('[data-sticker]')].map(node => {
  const position = positions[node.dataset.sticker];
  node.style.setProperty('--tilt', position[4] + 'deg');
  return [node, { node, position, velocityX: 0, velocityY: 0 }];
}));
let gesture, toastTimer, width = 0, height = 0;
let frame, layer = 1, previousTime;

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toastTimer = setTimeout(() => { toast.textContent = ''; }, 1800);
}

function place(state, x, y, bounce = false) {
  const padX = state.node.offsetWidth / 2 + 9;
  const padY = state.node.offsetHeight / 2 + 9;
  state.x = Math.min(width - padX, Math.max(padX, x));
  state.y = Math.min(height - padY, Math.max(padY, y));
  if (bounce && state.x !== x) state.velocityX *= -.53;
  if (bounce && state.y !== y) state.velocityY *= -.53;
  state.node.style.setProperty('--x', state.x + 'px');
  state.node.style.setProperty('--y', state.y + 'px');
}

function layout() {
  const nextWidth = playground.clientWidth, nextHeight = playground.clientHeight;
  if (nextWidth === width && nextHeight === height) return;
  width = nextWidth;
  height = nextHeight;
  const offset = narrow.matches ? 2 : 0;
  for (const state of states.values()) {
    state.velocityX = state.velocityY = 0;
    place(state, width * state.position[offset] / 100, height * state.position[offset + 1] / 100);
  }
}
new ResizeObserver(layout).observe(playground);
narrow.addEventListener('change', () => { width = 0; layout(); });
layout();

function animate(time) {
  const dt = previousTime ? Math.min((time - previousTime) / 16, 2) : 1;
  previousTime = time;
  frame = undefined;
  if (reduced.matches) return;
  let moving = false;
  for (const state of states.values()) {
    if (gesture?.state === state || Math.hypot(state.velocityX, state.velocityY) < .22) continue;
    place(state, state.x + state.velocityX * dt, state.y + state.velocityY * dt, true);
    state.velocityX *= .90 ** dt;
    state.velocityY *= .90 ** dt;
    moving = true;
  }
  if (moving) frame = requestAnimationFrame(animate);
  else previousTime = undefined;
}

function start(node, x, y, touch) {
  const state = states.get(node);
  state.velocityX = state.velocityY = 0;
  state.suppressClick = false;
  gesture = { state, x, y, homeX: state.x, homeY: state.y, lastX: x, lastY: y, time: performance.now(), touch };
  const current = gesture;
  if (touch) current.timer = setTimeout(() => { if (gesture === current) grab(current); }, 180);
  else grab(current);
}

function grab(current) {
  current.grabbed = true;
  current.state.node.dataset.grabbed = '';
  current.state.node.style.zIndex = ++layer;
}

function move(x, y, event) {
  if (!gesture) return;
  const { state } = gesture;
  const dx = x - gesture.x, dy = y - gesture.y;
  if (!gesture.grabbed) {
    if (Math.hypot(dx, dy) > 8) end(true);
    return;
  }
  if (event.cancelable && gesture.touch) event.preventDefault();
  if (!state.suppressClick && Math.hypot(dx, dy) <= 6) return;
  state.suppressClick = true;
  const now = performance.now();
  const scale = 16 / Math.max(now - gesture.time, 8);
  state.velocityX = Math.max(-22, Math.min(22, (x - gesture.lastX) * scale));
  state.velocityY = Math.max(-22, Math.min(22, (y - gesture.lastY) * scale));
  Object.assign(gesture, { lastX: x, lastY: y, time: now });
  place(state, gesture.homeX + dx, gesture.homeY + dy);
}

function end(cancelled = false) {
  if (!gesture) return;
  const { state, timer, time } = gesture;
  clearTimeout(timer);
  delete state.node.dataset.grabbed;
  gesture = undefined;
  if (cancelled || performance.now() - time > 90) state.velocityX = state.velocityY = 0;
  if (state.suppressClick && !reduced.matches && !frame) frame = requestAnimationFrame(animate);
}

for (const [node, state] of states) {
  node.addEventListener('dragstart', event => event.preventDefault());
  node.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' || !event.isPrimary || event.button !== 0) return;
    start(node, event.clientX, event.clientY, false);
    node.setPointerCapture(event.pointerId);
  });
  node.addEventListener('pointermove', event => {
    if (gesture?.state === state && !gesture.touch) move(event.clientX, event.clientY, event);
  });
  node.addEventListener('pointerup', () => { if (gesture?.state === state && !gesture.touch) end(); });
  node.addEventListener('lostpointercapture', () => { if (gesture?.state === state && !gesture.touch) end(true); });
  node.addEventListener('touchstart', event => {
    if (event.touches.length === 1) {
      const touch = event.touches[0];
      start(node, touch.clientX, touch.clientY, true);
    }
  }, { passive: true });
  node.addEventListener('touchmove', event => {
    if (gesture?.state !== state || !gesture.touch) return;
    if (event.touches.length !== 1) { end(true); return; }
    move(event.touches[0].clientX, event.touches[0].clientY, event);
  }, { passive: false });
  node.addEventListener('touchend', () => { if (gesture?.state === state && gesture.touch) end(); });
  node.addEventListener('touchcancel', () => { if (gesture?.state === state && gesture.touch) end(true); });
  node.addEventListener('keydown', event => {
    const shift = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[event.key];
    if (!shift) return;
    event.preventDefault();
    node.style.zIndex = ++layer;
    place(state, state.x + shift[0], state.y + shift[1]);
  });
}

playground.addEventListener('click', event => {
  const node = event.target.closest('[data-sticker]');
  const state = states.get(node);
  if (state?.suppressClick && event.detail) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}, true);

playground.addEventListener('click', async event => {
  const node = event.target.closest('[data-sticker]');
  if (!node) return;
  const id = node.dataset.sticker;
  if (id === 'phone' && !touchInput.matches && !narrow.matches) {
    event.preventDefault();
    showToast(await writeContact(site.phone.display) ? 'Copied' : 'Could not copy the phone number.');
  } else if (id === 'linkedin') {
    if (site.linkedIn) location.href = site.linkedIn;
    else showToast('LinkedIn link coming soon.');
  } else if (node.matches('.sticker--seal:not([data-action])') && !reduced.matches) {
    node.querySelector('.sticker__pixel').animate([{ rotate: '0deg' }, { rotate: '12deg' }, { rotate: '0deg' }], { duration: 300 });
  }
});
