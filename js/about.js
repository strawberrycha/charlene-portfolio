import { certificationCatalog } from '../assets/data/certification-catalog.js';
import { projects } from '../assets/data/projects.js';

import { technologies } from '../assets/data/tech-stack.js';

const section = document.querySelector('#about');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const cards = section.querySelectorAll('.about-stat');
const projectCount = section.querySelector('a[href="#projects"]').closest('.about-stat').querySelector('[data-count]');
projectCount.dataset.count = projectCount.textContent = String(projects.length);
const certificationCount = section.querySelector('a[href="#certifications"]').closest('.about-stat').querySelector('[data-count]');
certificationCount.dataset.count = certificationCount.textContent = String(certificationCatalog.filter(item => item.category === "Certifications").length).padStart(2, "0");

const statsObserver = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    statsObserver.unobserve(target);
    if (reduced.matches || document.hidden) continue;
    const node = target.querySelector('.about-stat__value');
    if (!node.dataset.count) {
      node.animate([{ opacity: .6 }, { opacity: 1 }], { duration: 400 });
      continue;
    }
    const finish = Number(node.dataset.count);
    const start = performance.now();
    let prior = finish;
    function count(now) {
      const t = reduced.matches || document.hidden ? 1 : Math.min(1, (now - start) / 900);
      const value = Math.round(finish * (1 - (1 - t) ** 3));
      if (value !== prior) { prior = value; node.textContent = String(value).padStart(2, '0'); }
      if (t < 1) requestAnimationFrame(count);
    }
    requestAnimationFrame(count);
  }
}, { threshold: .3 });
cards.forEach(card => statsObserver.observe(card));
const stack = section.querySelector('.about-education__stack');
const education = [...stack.children];
const chips = [...section.querySelectorAll('.about-education__chips button')];
const wheelMode = matchMedia('(min-width: 768px) and (min-height: 540px) and (pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)');
const wheelHint = section.querySelector('.about-education__wheel-hint');
let active = 0;
let wheelTotal = 0;
let wheelTime = 0;
let wheelTurned = false;
let changedAt = -Infinity;
let scheduled;
const restingTop = index => 112 + index * 24;
function updateEducation() {
  scheduled = undefined;
  if (wheelMode.matches) return;
  const sticky = !reduced.matches;
  let current = 0;
  let level = 0;
  const tops = education.map(card => card.getBoundingClientRect().top);
  tops.forEach((top, index) => {
    const threshold = sticky ? restingTop(index) : Math.min(240, innerHeight * .36);
    if (top <= threshold + 2) current = index;
    if (index && sticky) level = Math.max(level, index - Math.min(1, Math.max(0, (top - threshold) / 96)));
  });
  chips.forEach((chip, index) => {
    if (index === current) chip.setAttribute('aria-current', 'true');
    else chip.removeAttribute('aria-current');
    const card = education[index];
    const depth = sticky ? Math.max(0, level - index) : 0;
    card.toggleAttribute('data-active', index === current);
    card.style.setProperty('--stack-scale', Math.max(.84, 1 - depth * .045));
    card.style.setProperty('--stack-shade', Math.min(.2, depth * .065));
  });
}
function scheduleEducation() {
  scheduled ??= requestAnimationFrame(updateEducation);
}
chips.forEach((chip, index) => chip.addEventListener('click', () => {
  if (wheelMode.matches) { selectCard(index); return; }
  const offset = reduced.matches ? 112 : restingTop(index);
  const gap = parseFloat(getComputedStyle(stack).rowGap);
  const offsetTop = education.slice(0, index).reduce((total, card) => total + card.offsetHeight + gap, 0);
  // Measure the layout position independently of the section entrance.
  const translate = getComputedStyle(stack).translate;
  const animatedOffset = parseFloat(translate.split(' ')[1]) || 0;
  const origin = stack.getBoundingClientRect().top + scrollY - animatedOffset;
  scrollTo({ top: origin + offsetTop - offset, behavior: reduced.matches ? 'instant' : 'smooth' });
}));
section.querySelector('.about-education__chips').hidden = false;
addEventListener('scroll', scheduleEducation, { passive: true });
addEventListener('resize', scheduleEducation, { passive: true });
reduced.addEventListener('change', scheduleEducation);
function selectCard(index) {
  active = Math.max(0, Math.min(education.length - 1, index));
  stack.style.setProperty('--education-active', active);
  education.forEach((card, i) => {
    const depth = Math.max(0, active - i);
    card.toggleAttribute('data-active', i === active);
    card.toggleAttribute('data-waiting', i > active);
    card.inert = i !== active;
    card.style.setProperty('--stack-scale', Math.max(.84, 1 - depth * .045));
    card.style.setProperty('--stack-shade', Math.min(.2, depth * .065));
    if (i === active) chips[i].setAttribute('aria-current', 'true');
    else chips[i].removeAttribute('aria-current');
  });
}

function turnWheel(event) {
  if (!event.cancelable || event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  const direction = Math.sign(event.deltaY);
  if (active + direction < 0 || active + direction >= education.length) return;
  event.preventDefault();
  const now = performance.now();
  if (now - wheelTime > 180) { wheelTotal = 0; wheelTurned = false; }
  if (Math.sign(wheelTotal) !== direction) wheelTotal = 0;
  wheelTime = now;
  if (wheelTurned || now - changedAt < 450) return;
  wheelTotal += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
  if (Math.abs(wheelTotal) < 45) return;
  wheelTotal = 0;
  changedAt = now;
  wheelTurned = true;
  selectCard(active + direction);
}

function configureEducation() {
  const enabled = wheelMode.matches;
  stack.classList.toggle('about-education__stack--wheel', enabled);
  wheelHint.hidden = !enabled;
  if (enabled) {
    stack.tabIndex = 0;
    stack.setAttribute('role', 'group');
    stack.setAttribute('aria-label', 'Education');
    stack.addEventListener('wheel', turnWheel, { passive: false });
    selectCard(active);
    return;
  }
  stack.tabIndex = -1;
  stack.removeAttribute('role');
  stack.removeAttribute('aria-label');
  stack.removeEventListener('wheel', turnWheel);
  education.forEach(card => { card.inert = false; card.removeAttribute('data-waiting'); });
  scheduleEducation();
}

stack.addEventListener('keydown', event => {
  if (!wheelMode.matches || event.target !== stack) return;
  const step = { ArrowUp: -1, PageUp: -1, ArrowDown: 1, PageDown: 1 }[event.key];
  if (!step || active + step < 0 || active + step >= education.length) return;
  event.preventDefault();
  selectCard(active + step);
});
chips.forEach((chip, index) => chip.addEventListener('keydown', event => {
  const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[event.key];
  if (!step) return;
  event.preventDefault();
  const next = chips[(index + step + chips.length) % chips.length];
  next.focus({ preventScroll: true });
  next.click();
}));
wheelMode.addEventListener('change', configureEducation);
configureEducation();
function measureEducation() {
  if (!wheelMode.matches) return;
  const contentHeight = Math.max(...education.map(card => {
    const padding = parseFloat(getComputedStyle(card).paddingBottom);
    return card.querySelector('footer').offsetTop + card.querySelector('footer').offsetHeight + padding + 1;
  }));
  stack.style.setProperty('--education-height', Math.min(contentHeight, innerHeight * .8) + 'px');
}
const educationSize = new ResizeObserver(measureEducation);
education.forEach(card => educationSize.observe(card.querySelector('ul')));
wheelMode.addEventListener('change', measureEducation);
addEventListener('resize', measureEducation, { passive: true });
document.fonts.ready.then(measureEducation);
measureEducation();

const board = section.querySelector('.about-profile');
const photo = board.querySelector('.about-profile__photo');
const notes = [...board.querySelectorAll('.about-callouts li')];
const lines = [...board.querySelectorAll('.about-connectors g')];
const anchors = [.10, .52, .86, .24, .40, .70];
const portrait = new Image();
let silhouette;
portrait.addEventListener('load', () => {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = portrait.naturalWidth;
    canvas.height = portrait.naturalHeight;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(portrait, 0, 0);
    silhouette = context.getImageData(0, 0, canvas.width, canvas.height);
  } catch { /* Keep the side-specific fallback anchors. */ }
  drawConnectors();
});
portrait.src = new URL('../assets/images/cha-2-crop.png', import.meta.url);
function edge(fraction, right, width) {
  const fallback = right ? .74 : .36;
  if (!silhouette) return width * fallback;
  const y = Math.round((silhouette.height - 1) * fraction);
  for (let offset = 0; offset < silhouette.width; offset++) {
    const x = right ? silhouette.width - 1 - offset : offset;
    if (silhouette.data[(y * silhouette.width + x) * 4 + 3] >= 180) {
      const inset = fraction <= .30 ? 0 : 6;
      const anchor = x / silhouette.width * width + (right ? -inset : inset);
      return fraction <= .30 ? (right ? Math.max(anchor, width * .625) : Math.min(anchor, width * .395)) : anchor;
    }
  }
  return width * fallback;
}

function drawConnectors() {
  const area = board.getBoundingClientRect();
  const figure = photo.getBoundingClientRect();
  notes.forEach((note, i) => {
    const box = note.getBoundingClientRect();
    const anchorY = anchors[i];
    const x = (i < 3 ? box.right : box.left) - area.left;
    const y = box.top + box.height / 2 - area.top;
    const endX = figure.left + edge(anchorY, i >= 3, figure.width) - area.left;
    const endY = figure.top + figure.height * anchorY - area.top;
    const span = endX - x;
    const bend = ((i * 17 + 11) % 13) - 6;
    lines[i].querySelector('path').setAttribute('d', 'M' + x + ' ' + y + 'C' +
      (x + span * .34) + ' ' + (y + bend) + ' ' + (endX - span * .24) + ' ' + (endY - bend) + ' ' + endX + ' ' + endY);
    const circle = lines[i].querySelector('circle');
    circle.setAttribute('cx', endX);
    circle.setAttribute('cy', endY);
  });
  placeDoodles(figure, area);
}
function placeDoodles(figure, area) {
  if (!matchMedia('(min-width: 768px)').matches) return;
  const samples = lines.flatMap(line => {
    const path = line.querySelector('path');
    const length = path.getTotalLength();
    return Array.from({ length: 121 }, (_, i) => path.getPointAtLength(length * i / 120));
  });
  const placed = [];
  const doodles = [...board.querySelectorAll('.about-doodle')];
  const spots = [[.20,.15],[.82,.12],[.10,.38],[.87,.48],[.12,.71],[.88,.74],[.27,.84],[.72,.83]];
  doodles.forEach((doodle, index) => {
    const [preferredX, preferredY] = spots[index];
    const candidates = [];
    for (let x = .03; x <= .95; x += .065) {
      if (x > .30 && x < .70) continue;
      for (let y = .04; y <= .92; y += .065) candidates.push([x, y]);
    }
    candidates.sort(([x, y], [a, b]) => Math.hypot(x-preferredX,y-preferredY) - Math.hypot(a-preferredX,b-preferredY));
    const size = doodle.getBoundingClientRect().width || 28;
    const position = candidates.find(([x, y]) => {
      const left = figure.left - area.left + x * figure.width;
      const top = figure.top - area.top + y * figure.height;
      return !samples.some(p => p.x >= left - 18 && p.x <= left + size + 18 && p.y >= top - 18 && p.y <= top + size + 18) &&
        !placed.some(([a, b]) => Math.abs(a-left) < size + 7 && Math.abs(b-top) < size + 7);
    });
    doodle.style.visibility = position ? '' : 'hidden';
    if (!position) return;
    const [x, y] = position;
    placed.push([figure.left - area.left + x * figure.width, figure.top - area.top + y * figure.height]);
    Object.assign(doodle.style, { left: x * 100 + '%', top: y * figure.height + 'px', right: 'auto', bottom: 'auto' });
  });
}
const boardResize = new ResizeObserver(drawConnectors);
[board, photo, ...notes].forEach(element => boardResize.observe(element));
document.fonts.ready.then(drawConnectors);
const boardReveal = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  boardReveal.disconnect();
  if (reduced.matches) return;
  section.querySelector('#about-block-2').animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 500, pseudoElement: '::after' });
  if (!matchMedia('(min-width: 768px)').matches) return;
  lines.forEach((line, i) => {
    const options = { duration: 540, delay: i * 90, fill: 'backwards', easing: 'ease-out' };
    line.querySelector('path').animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], options);
    line.querySelector('circle').animate([{ opacity: 0 }, { opacity: 1 }], { ...options, duration: 140, delay: options.delay + 400 });
  });
}, { threshold: .1 });
boardReveal.observe(board);

const statLinks = [...section.querySelectorAll('.about-stat a')];
statLinks.forEach((link, index) => link.addEventListener('keydown', event => {
  const direction = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  if (!direction) return;
  event.preventDefault();
  statLinks[(index + direction + statLinks.length) % statLinks.length].focus();
}));

reduced.addEventListener('change', () => {
  if (reduced.matches) section.getAnimations({ subtree: true }).forEach(animation => {
    if (animation instanceof Animation && !(animation instanceof CSSAnimation || animation instanceof CSSTransition)) animation.cancel();
  });
});

const intro = section.querySelector('.about-intro');
const stickers = [...intro.querySelectorAll('.about-stickers li')];
const stickerMedia = matchMedia('(min-width: 1024px) and (pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)');
let stickerFrame, targetX = 0, targetY = 0, stickerX = 0, stickerY = 0;
function moveStickers() {
  stickerFrame = undefined;
  stickerX += (targetX - stickerX) * .16;
  stickerY += (targetY - stickerY) * .16;
  stickers.forEach((chip, index) => {
    chip.style.setProperty('--sticker-x', stickerX * (index + 1) / 4 + 'px');
    chip.style.setProperty('--sticker-y', stickerY * (index + 1) / 4 + 'px');
  });
  if (Math.hypot(targetX - stickerX, targetY - stickerY) > .1) stickerFrame = requestAnimationFrame(moveStickers);
}
intro.addEventListener('pointermove', event => {
  if (!stickerMedia.matches || event.pointerType !== 'mouse') return;
  const box = intro.getBoundingClientRect();
  targetX = (2 * (event.clientX - box.left) / box.width - 1) * 12;
  targetY = (2 * (event.clientY - box.top) / box.height - 1) * 12;
  stickerFrame ??= requestAnimationFrame(moveStickers);
}, { passive: true });
intro.addEventListener('pointerleave', () => {
  targetX = targetY = 0;
  if (stickerMedia.matches) stickerFrame ??= requestAnimationFrame(moveStickers);
});
const markerObserver = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  markerObserver.disconnect();
  if (!reduced.matches) intro.querySelectorAll('.hl').forEach((mark, index) => mark.animate(
    [{ backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%' }],
    { duration: 700, delay: index * 150, fill: 'backwards', easing: 'ease-out' }
  ));
});
markerObserver.observe(intro.querySelector('.about-intro__copy'));

const particleLayer = board.querySelector('.about-particle-layer');
let lastBurst = -Infinity;
const particleShapes = [
  '<svg viewBox="0 0 16 16"><path d="M8 14 2 8C-2 3 4 0 8 4c4-4 10-1 6 4Z"/></svg>',
  '<svg viewBox="0 0 16 16"><path d="M6 2h4v2h4v6h-2v2h-2v2H6v-2H4v-2H2V4h4Z"/></svg>'
];
function playPhotoBurst(x, y, automatic = false) {
  const now = performance.now();
  if (reduced.matches || now - lastBurst < 120) return;
  lastBurst = now;
  const bounds = particleLayer.getBoundingClientRect();
  const count = matchMedia('(max-width: 767px)').matches ? 6 : 10;
  const available = Math.max(0, 40 - particleLayer.children.length);
  const random = (min, max) => min + Math.random() * (max - min);
  for (let i = 0; i < Math.min(count + 2, available); i++) {
    const ripple = i >= count;
    const node = document.createElement('span');
    node.className = ripple ? 'about-ripple' : 'about-particle';
    if (!ripple) node.innerHTML = particleShapes[i % 2];
    node.style.left = (x - bounds.left) / bounds.width * 100 + '%';
    node.style.top = (y - bounds.top) / bounds.height * 100 + '%';
    particleLayer.append(node);
    const transform = ripple ? 'scale(1)' : 'translate(' + random(-40,40) + 'px,-' + random(60,140) + 'px) rotate(' + random(-30,30) + 'deg) scale(' + random(.6,1.1) + ')';
    const animation = node.animate([
      { transform: ripple ? 'scale(0)' : 'none', opacity: .95 },
      { transform, opacity: 0 }
    ].flatMap((keyframe, index) => automatic && index === 0 ? [{ ...keyframe, opacity: 0 }, { opacity: .95, offset: .18 }] : [keyframe]), { duration: ripple ? 600 : random(900,1300), delay: ripple ? (i-count)*120 : 0, easing: 'ease-out', fill: 'backwards' });
    animation.finished.catch(() => {}).finally(() => node.remove());
  }
}
board.addEventListener('click', event => playPhotoBurst(event.clientX, event.clientY));

const boardIntro = section.querySelector('#about-block-2').closest('header');
let sawBoardIntro = false;
let canSeeHand = false;
const handReveal = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (target === boardIntro && isIntersecting) sawBoardIntro = true;
    if (target !== boardIntro) canSeeHand = isIntersecting;
  }
  if (!sawBoardIntro || !canSeeHand) return;
  handReveal.disconnect();
  if (reduced.matches) return;
  const image = photo.querySelector('img').getBoundingClientRect();
  playPhotoBurst(image.left + image.width * .49, image.top + image.height * .68, true);
}, { threshold: .2 });
handReveal.observe(boardIntro);
handReveal.observe(board.querySelector('.about-hand-anchor'));

const traits = [...section.querySelectorAll('.about-subcard')];
function drawTrait(card, stagger = 0) {
  if (reduced.matches) return;
  const index = traits.indexOf(card);
  card.querySelectorAll('path').forEach((path, part) => {
    path.getAnimations().forEach(animation => animation.cancel());
    const frames = index === 3 ? [{ strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0, opacity: 1 }]
      : [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }];
    path.animate(frames, {
      duration: index === 1 && part === 1 ? 1200 : 900,
      delay: stagger + part * (index === 3 ? 220 : 100), fill: 'backwards', easing: 'ease-out'
    });
  });
}
const seenTraits = new WeakSet();
const traitObserver = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
  target.toggleAttribute('data-icon-visible', isIntersecting);
  if (!isIntersecting || seenTraits.has(target)) return;
  seenTraits.add(target);
  drawTrait(target, traits.indexOf(target) * 90);
}));
traits.forEach(card => {
  traitObserver.observe(card);
  card.addEventListener('focus', () => drawTrait(card));
  card.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') drawTrait(card); });
});
