// Other section reveals retain their existing observer and timing.
const observer = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    target.classList.toggle('scroll-motion-outside', !isIntersecting);
  }
}, { rootMargin: '-60px 0px' });
const customObservers = new Map();
export function observeScrollMotion(node, onVisibility, options = {}) {
  if (typeof onVisibility !== 'function') {
    observer.observe(node);
    return () => observer.unobserve(node);
  }

  const { rootMargin = '0px', threshold = 0 } = options;
  const key = JSON.stringify([rootMargin, threshold]);
  if (!customObservers.has(key)) {
    const callbacks = new Map();
    const viewport = new IntersectionObserver(entries => {
      for (const entry of entries) {
        callbacks.get(entry.target)?.(entry.isIntersecting && entry.intersectionRatio >= threshold);
      }
    }, { rootMargin, threshold });
    customObservers.set(key, { callbacks, viewport });
  }
  const { callbacks, viewport } = customObservers.get(key);
  callbacks.set(node, onVisibility);
  viewport.observe(node);
  return () => {
    viewport.unobserve(node);
    callbacks.delete(node);
  };
}
document.querySelectorAll('[data-scroll-motion]:not([data-scroll-motion="divider"])').forEach(node => observeScrollMotion(node));

const clamp = n => Math.max(0, Math.min(1, n));
const eased = 'cubic-bezier(.22, 1, .36, 1)';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const home = document.querySelector('#home');
const homeBeam = home.querySelector('[data-hero-beam]');
const presets = {
  row: [{ opacity: 0, translate: '0 12px', filter: 'blur(10px)' }, { opacity: 1, translate: '0 0', filter: 'blur(0)' }, 850],
  aura: [{ opacity: 0, scale: '.15 1', filter: 'blur(16px)' }, { opacity: .8, scale: '1 1', filter: 'blur(8px)' }, 1150],
  core: [{ opacity: 0, scale: '0 1', filter: 'blur(8px)' }, { opacity: 1, scale: '1 1', filter: 'blur(0)' }, 950],
  label: [{ opacity: 0, scale: '.86', translate: '0 6px', filter: 'blur(10px)' }, { opacity: 1, scale: '1', translate: '0 0', filter: 'blur(0)' }, 720, 140],
  pulse: [{ transform: 'translateX(-100%)' }, { transform: 'translateX(200%)' }, 3800, 0, 'ease-in-out']
};
const dividers = [...document.querySelectorAll('[data-scroll-motion="divider"]')].map(node => {
  node.querySelector('.section-break__label').textContent = node.dataset.label;
  return { node, row: node.querySelector('.section-break__row'), dialog: node.closest('dialog') };
});
let frame;
let settled;
let animations = [];

function prepare() {
  animations.forEach(animation => animation.cancel());
  animations = [];
  for (const divider of dividers) {
    divider.previous = undefined;
    divider.effects = reduced.matches ? [] : Object.entries(presets).map(([name, [from, to, duration, delay = 0, easing = eased]]) => {
      const part = divider.node.querySelector('.section-break__' + name);
      if (!part) return null;
      const effect = part.animate([from, to], { duration, delay, easing, fill: 'both' });
      effect.pause();
      effect.currentTime = 0;
      animations.push(effect);
      return [name, effect];
    }).filter(Boolean);
  }
  schedule();
}

function drawBeam(beam, progress, clip = 1) {
  if (!beam) return;
  const reveal = reduced.matches ? progress : 1 - (1 - progress) ** 3;
  beam.style.opacity = reveal * clip;
  beam.style.scale = reduced.matches ? '' : (.15 + .85 * reveal) + ' 1';
}

function draw() {
  frame = undefined;
  const hero = home.getBoundingClientRect();
  const viewport = window.innerHeight;
  const measures = dividers.map(({ node, dialog }) => {
    const box = node.getBoundingClientRect();
    const clip = dialog?.getBoundingClientRect();
    const top = Math.max(36, clip?.top ?? 0);
    const bottom = Math.min(viewport - 36, clip?.bottom ?? viewport);
    const edge = Math.min(bottom - box.top, box.bottom - top);
    const travel = Math.min(144, (bottom - top) * .24);
    return box.height && travel > 0 ? clamp(edge / travel) : 0;
  });

  // GSAP's beam occupies .15s–.65s of the source hero scroll timeline.
  const heroProgress = clamp(-hero.top / Math.max(1, hero.height));
  drawBeam(homeBeam, clamp((.65 * heroProgress - .15) / .5), clamp(hero.bottom / 96));

  dividers.forEach((divider, index) => {
    const progress = measures[index];
    if (divider.previous === progress) return;
    divider.previous = progress;
    const time = progress * 1150;
    divider.row.style.opacity = reduced.matches ? progress : '';
    for (const [name, effect] of divider.effects) {
      // The reference pulse loops in real time. Scrub one 5s cycle so reversal
      // and jumps always return it to the same position.
      effect.currentTime = name === 'pulse' ? progress * 5000 : time;
    }
  });
}

function schedule() { frame ??= requestAnimationFrame(draw); }
function onScroll() {
  schedule();
  clearTimeout(settled);
  settled = setTimeout(schedule, 150);
}
// Listen on both window and document for viewport and overflow-container scrolls.
window.addEventListener('scroll', onScroll, { passive: true });
document.addEventListener('scroll', onScroll, { capture: true, passive: true });
document.addEventListener('scrollend', schedule, { capture: true, passive: true });
for (const event of ['resize', 'orientationchange', 'load', 'hashchange', 'popstate', 'pageshow']) {
  window.addEventListener(event, schedule);
}
for (const event of ['click', 'keydown', 'load', 'loader:done', 'resume:open', 'close']) {
  document.addEventListener(event, schedule, true);
}
document.fonts.ready.then(schedule);
document.fonts.addEventListener('loadingdone', schedule);
const layout = new ResizeObserver(schedule);
layout.observe(document.body);
const boundaryViewport = new IntersectionObserver(schedule, { rootMargin: '144px 0px', threshold: [0, .25, .5, .75, 1] });
dividers.forEach(({ node }) => {
  layout.observe(node);
  boundaryViewport.observe(node);
});
reduced.addEventListener('change', prepare);
prepare();
