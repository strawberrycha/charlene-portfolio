const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const exits = matchMedia('(min-width: 768px) and (pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)');
const content = '.about-intro, .about-block__header, .about-stat, .about-profile, .about-subcard, .about-education__header, .about-id';
const elements = [...document.querySelectorAll(content)];
const targets = [...elements, ...document.querySelectorAll('.section-break, .section-placeholder .section-divider')];
const playing = new Map();
const observer = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) if (isIntersecting) reveal(target);
}, { rootMargin: '-24px' });

function reveal(target) {
  if (!target.classList.contains('section-motion-pending')) return;
  target.classList.remove('section-motion-pending');
  observer.unobserve(target);
  if (reduced.matches || target.contains(document.activeElement)) return;
  const divider = target.matches('.section-break, .section-divider');
  const animation = target.animate([
    { opacity: 0, transform: 'translateY(' + (divider ? 16 : 26) + 'px)', filter: 'blur(' + (divider ? 10 : 8) + 'px)' },
    { opacity: 1, transform: 'none', filter: 'none' }
  ], { duration: divider ? 750 : 820, delay: 30 + Number(target.dataset.aboutStagger || 0) * 90, fill: 'backwards', easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  playing.set(target, animation);
  animation.finished.catch(() => {}).finally(() => playing.delete(target));
}
if (!reduced.matches) targets.forEach(target => {
  if (target.matches('.about-stat, .about-subcard')) target.dataset.aboutStagger = [...target.parentElement.children].indexOf(target);
  target.classList.add('section-motion-pending');
  target.addEventListener('focusin', () => { reveal(target); playing.get(target)?.cancel(); });
  observer.observe(target);
});
reduced.addEventListener('change', () => {
  if (!reduced.matches) return;
  observer.disconnect();
  targets.forEach(node => node.classList.remove('section-motion-pending'));
  playing.forEach(animation => animation.cancel());
});

let frame;
function update() {
  frame = undefined;
  const navBottom = document.querySelector('.site-nav').getBoundingClientRect().bottom;
  const states = elements.map(node => {
    const box = node.getBoundingClientRect();
    const shift = Number(node.style.getPropertyValue('--section-exit')) || 0;
    const bottom = box.top + 40 * shift + box.height / (1 - .03 * shift);
    const progress = exits.matches && !playing.has(node) && !node.contains(document.activeElement)
      ? Math.max(0, Math.min(1, (navBottom + 120 - bottom) / 160)) : 0;
    return [node, progress, shift];
  });
  states.forEach(([node, progress, previous]) => {
    if (progress === previous) return;
    node.classList.toggle('section-motion-exit', !!progress);
    if (progress) node.style.setProperty('--section-exit', progress);
    else node.style.removeProperty('--section-exit');
  });
}
function schedule() { frame ??= requestAnimationFrame(update); }
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule, { passive: true });
document.addEventListener('focusin', schedule);
exits.addEventListener('change', schedule);
