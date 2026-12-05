import { site } from './data/site.js';
import { writeContact } from './email.js';

const playground = document.querySelector('.connect__playground');
for (const link of document.querySelectorAll('[data-profile="instagram"]')) {
  link.hidden = !site.instagram;
  if (site.instagram) link.href = site.instagram;
}
const toast = playground.querySelector('.connect__toast');
const toastStatus = toast.querySelector('[role=status]');
const mailFallback = toast.querySelector('a');
const gmail = playground.querySelector('[data-sticker=gmail]');
const subject = 'Hello from your portfolio';
const mailto = 'mailto:' + site.email + '?subject=' + encodeURIComponent(subject);
const compose = new URL('https://mail.google.com/mail/');
compose.search = new URLSearchParams({ view: 'cm', fs: '1', to: site.email, su: subject });
gmail.href = mailFallback.href = mailto;
const narrow = matchMedia('(max-width: 639px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const touchInput = matchMedia('(pointer: coarse)');
let gmailPressWasTouch = false;
gmail.addEventListener('pointerdown', event => { gmailPressWasTouch = event.pointerType === 'touch'; });
gmail.addEventListener('keydown', () => { gmailPressWasTouch = false; });
playground.querySelector('[data-sticker=linkedin]').hidden = !site.linkedIn;
const positions = {
  github: [18, 22, 23, 14, -7], gmail: [46, 18, 75, 14, 5],
  facebook: [76, 23, 22, 64, 9], linkedin: [20, 68, 77, 35, -6],
  instagram: [76, 74, 73, 85, -5], phone: [47, 84, 25, 86, 8],
  berry: [33, 44, 21, 34, -11], heart: [64, 42, 49, 31, 10],
  plane: [31, 68, 25, 48, -8], 'say-hi': [50, 49, 52, 53, -4], smile: [88, 49, 80, 62, 12],
};

const states = new Map([...playground.querySelectorAll('[data-sticker]')].map(node => {
  const position = positions[node.dataset.sticker];
  node.style.setProperty('--tilt', position[4] + 'deg');
  return [node, { node, position, velocityX: 0, velocityY: 0 }];
}));
let gesture, toastTimer, width = 0, height = 0;
let frame, layer = 1, previousTime;

function showToast(message, email = false) {
  clearTimeout(toastTimer);
  toast.hidden = false;
  toastStatus.textContent = message;
  mailFallback.hidden = !email;
  if (!email) toastTimer = setTimeout(() => { toast.hidden = true; }, 1800);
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
  playground.dataset.interacted = '';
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
  playground.dataset.interacted = '';
  const id = node.dataset.sticker;
  if (id === 'gmail' && !touchInput.matches && !gmailPressWasTouch) {
    event.preventDefault();
    try { window.open(compose.href, '_blank', 'noopener,noreferrer'); } catch { /* The mail-app link remains available. */ }
    let copied = false;
    try { copied = await writeContact(site.email); } catch { /* Announce the failure below. */ }
    showToast(copied ? 'Email copied' : 'Could not copy the email address.', true);
  } else if (id === 'phone' && !touchInput.matches && !narrow.matches) {
    event.preventDefault();
    showToast(await writeContact(site.phone.display) ? 'Copied' : 'Could not copy the phone number.');
  } else if (id === 'linkedin') {
    if (site.linkedIn) location.href = site.linkedIn;
  }
});

const section = playground.closest('.connect');
const canvas = section.querySelector('.connect__ambient');
const context = canvas.getContext('2d');
const dust = document.createElement('canvas');
dust.width = dust.height = 24;
const dustContext = dust.getContext('2d');
const particles = Array.from({ length: 52 }, (_, index) => ({
  x: Math.random(), y: Math.random(), phase: Math.random() * Math.PI * 2,
  size: 1 + Math.random() * 2, heart: index % 12 === 0,
}));
const heartPixels = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
let ambientFrame, inView = false, particleColor;

function paintAmbient(time = 0) {
  if (!context) return;
  const { width, height } = canvas;
  context.clearRect(0, 0, width, height);
  context.fillStyle = particleColor;
  for (const particle of particles.slice(0, narrow.matches ? 25 : particles.length)) {
    const phase = time / 3300 + particle.phase;
    const x = particle.x * width + Math.sin(phase) * 9;
    const y = particle.y * height + Math.cos(phase) * 12;
    context.globalAlpha = .17 + .16 * (1 + Math.sin(phase)) / 2;
    if (particle.heart) {
      heartPixels.forEach((row, dy) => [...row].forEach((bit, dx) => {
        if (bit === '1') context.fillRect(Math.round(x) + dx * 2, Math.round(y) + dy * 2, 2, 2);
      }));
    } else {
      const radius = particle.size * 3;
      context.drawImage(dust, x - radius, y - radius, radius * 2, radius * 2);
    }
  }
  context.globalAlpha = 1;
}

function animateAmbient(time) {
  paintAmbient(time);
  ambientFrame = requestAnimationFrame(animateAmbient);
}

function syncAmbient() {
  cancelAnimationFrame(ambientFrame);
  const color = getComputedStyle(section).getPropertyValue('--accent-text').trim();
  if (color !== particleColor && dustContext) {
    particleColor = color;
    const glow = dustContext.createRadialGradient(12, 12, 1, 12, 12, 12);
    glow.addColorStop(0, color);
    glow.addColorStop(1, 'transparent');
    dustContext.clearRect(0, 0, 24, 24);
    dustContext.fillStyle = glow;
    dustContext.fillRect(0, 0, 24, 24);
  }
  canvas.width = section.clientWidth;
  canvas.height = section.clientHeight;
  paintAmbient();
  if (inView && !reduced.matches && !document.hidden && context) ambientFrame = requestAnimationFrame(animateAmbient);
}

let ambientResize;
new ResizeObserver(() => {
  cancelAnimationFrame(ambientResize);
  ambientResize = requestAnimationFrame(syncAmbient);
}).observe(section);
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  section.toggleAttribute('data-connect-visible', inView);
  syncAmbient();
}).observe(section);
new MutationObserver(syncAmbient).observe(document.documentElement, { attributeFilter: ['data-theme'] });
reduced.addEventListener('change', syncAmbient);
document.addEventListener('visibilitychange', syncAmbient);

const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
playground.addEventListener('pointermove', event => {
  if (!finePointer.matches || reduced.matches || gesture || event.pointerType === 'touch') return;
  const bounds = playground.getBoundingClientRect();
  playground.style.setProperty('--tilt-y', ((event.clientX - bounds.left) / bounds.width - .5) * 2 + 'deg');
  playground.style.setProperty('--tilt-x', (.5 - (event.clientY - bounds.top) / bounds.height) * 2 + 'deg');
});
playground.addEventListener('pointerleave', () => {
  playground.style.removeProperty('--tilt-x');
  playground.style.removeProperty('--tilt-y');
});
