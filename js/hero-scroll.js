const hero = document.querySelector('#home');
const compact = matchMedia('(max-width: 1099px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const content = hero.querySelector('.hero__pass');
const stage = hero.querySelector('.hero__glyphs');
let position = 0;
let frame;
let started = false;
function draw() {
  frame = undefined;
  if (compact.matches || reduced.matches || !started) {
    for (const layer of [content, stage]) layer.removeAttribute('style');
    hero.style.removeProperty('--horizon');
    position = 0;
    return;
  }
  const target = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / hero.offsetHeight));
  position += (target - position) * 0.105;
  if (Math.abs(target - position) < 0.002) position = target;
  const p = position;
  stage.style.transform = 'translateY(' + p * 20 + '%) scale(' + (1 + p * 0.06) + ')';
  stage.style.opacity = 1 - p * 0.82;
  content.style.transform = 'translateY(' + -p * 76 + 'px) scale(' + (1 - p * 0.06) + ')';
  content.style.opacity = 1 - p;
  content.style.filter = p ? 'blur(' + p * 6 + 'px)' : '';
  hero.style.setProperty('--horizon', Math.min(1, 0.14 + p * 2));
  if (target !== position) schedule();
}
function schedule() { frame ??= requestAnimationFrame(draw); }
document.addEventListener('loader:start', () => { started = false; schedule(); });
document.addEventListener('loader:done', () => { started = true; schedule(); });
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
reduced.addEventListener('change', schedule);
compact.addEventListener('change', schedule);
