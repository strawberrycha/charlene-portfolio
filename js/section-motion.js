const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const exits = matchMedia('(min-width: 768px) and (pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)');
const sections = [...document.querySelectorAll('main > section[id]')];
const targets = [...sections, ...document.querySelectorAll('.section-divider, .section-glow')].filter(node => node.id !== 'home');
const playing = new Map();
const observer = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) if (isIntersecting) reveal(target);
}, { rootMargin: '-24px' });

function reveal(target) {
  if (!target.classList.remove || !target.classList.contains('section-motion-pending')) return;
  target.classList.remove('section-motion-pending');
  observer.unobserve(target);
  if (reduced.matches || target.contains(document.activeElement)) return;
  const divider = target.matches('.section-divider, .section-glow');
  const animation = target.animate([
    { opacity: 0, transform: 'translateY(' + (divider ? 16 : 26) + 'px)', filter: 'blur(' + (divider ? 10 : 8) + 'px)' },
    { opacity: 1, transform: 'none', filter: 'none' }
  ], { duration: divider ? 750 : 820, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  playing.set(target, animation);
  animation.finished.catch(() => {}).finally(() => playing.delete(target));
}
if (!reduced.matches) targets.forEach(target => {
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
const exitSections = sections.filter(node => node.id !== 'home');
function update() {
  frame = undefined;
  const states = exitSections.map(node => {
    const box = node.getBoundingClientRect();
    const distance = Math.min(180, node.offsetHeight * .4);
    const progress = exits.matches && box.top < 0 && box.bottom > 0 && distance &&
      !node.contains(document.activeElement) && !playing.has(node) ? Math.max(0, 1 - box.bottom / distance) : 0;
    return [node, progress];
  });
  states.forEach(([node, progress]) => {
    const content = node.firstElementChild;
    if (!content) return;
    content.classList.toggle('section-motion-exit', !!progress);
    if (!progress) { content.style.removeProperty('--section-exit'); return; }
    content.style.setProperty('--section-exit', progress);
  });
}
function schedule() { frame ??= requestAnimationFrame(update); }
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule, { passive: true });
exits.addEventListener('change', schedule);
