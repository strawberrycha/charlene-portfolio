const trail = document.querySelector('.seed-trail');
const fine = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
const seeds = Array.from({ length: 24 }, (_, index) => {
  const seed = document.createElement('span');
  seed.dataset.color = index % 7 === 0 ? 'leaf' : index % 3 === 0 ? 'cream' : 'pink';
  trail.append(seed);
  return seed;
});
let cursor = 0;
let last = 0;
let x = -100;
let y = -100;

addEventListener('pointermove', event => {
  if (document.documentElement.hasAttribute('data-low-power')) return;
  if (!fine.matches || event.pointerType !== 'mouse' || document.documentElement.dataset.loader ||
      document.querySelector('dialog[open]') || event.timeStamp - last < 30 ||
      Math.hypot(event.clientX - x, event.clientY - y) < 9) return;
  last = event.timeStamp;
  x = event.clientX;
  y = event.clientY;
  const seed = seeds[cursor++ % seeds.length];
  seed.getAnimations().forEach(animation => animation.cancel());
  const position = 'translate(' + x + 'px, ' + y + 'px)';
  const drift = 'translate(' + (x - 5) + 'px, ' + (y + 9) + 'px)';
  seed.animate([
    { transform: position + ' scale(1)', opacity: 0.65 },
    { transform: drift + ' scale(0.25)', opacity: 0 }
  ], { duration: 510, easing: 'ease-out' });
}, { passive: true });
fine.addEventListener('change', () => seeds.forEach(seed => seed.getAnimations().forEach(animation => animation.cancel())));
