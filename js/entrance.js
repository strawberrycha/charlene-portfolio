const hero = document.querySelector('#home');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function queue() { hero.classList.add('hero--queued'); }
function enter() {
  if (!hero.classList.contains('hero--queued')) return;
  hero.classList.remove('hero--queued');
  const elements = [...hero.querySelector('.hero__content').children];
  elements.forEach((element, index) => {
    const title = element.id === 'hero-title';
    element.animate([
      { opacity: 0, transform: reduced.matches ? 'none' : 'translateY(' + (title ? 50 : 10) + 'px)', filter: reduced.matches || title ? 'none' : 'blur(10px)' },
      { opacity: 1, transform: 'none', filter: 'none' }
    ], { duration: reduced.matches ? 250 : title ? 1200 : 1000, delay: reduced.matches || title ? 0 : 300 + index * 100, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' });
  });
}
document.addEventListener('loader:start', queue);
document.addEventListener('loader:done', enter);
if (document.documentElement.dataset.loader === 'pending') queue();
