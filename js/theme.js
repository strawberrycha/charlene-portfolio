const root = document.documentElement;
const preference = matchMedia('(prefers-color-scheme: dark)');
const storageKey = 'cha-theme';
let savedTheme;

try {
  savedTheme = localStorage.getItem(storageKey);
} catch {
  // The theme still works when storage is unavailable.
}

function applyTheme() {
  root.dataset.theme = savedTheme === 'light' || savedTheme === 'dark'
    ? savedTheme
    : preference.matches ? 'dark' : 'light';
}

export function setTheme(theme) {
  if (theme !== 'light' && theme !== 'dark' && theme !== null) return;
  savedTheme = theme;
  try {
    if (theme === null) localStorage.removeItem(storageKey);
    else localStorage.setItem(storageKey, theme);
  } catch {
    // Keep the choice in memory for this page.
  }
  applyTheme();
}

preference.addEventListener('change', applyTheme);

const nav = document.querySelector('.site-nav');
const toastElement = document.querySelector('#theme-toast');
function measureToast() {
  const bottom = nav.getBoundingClientRect().bottom;
  const selector = '.hero__eyebrow, #hero-title, .hero__name, .hero__socials, .stats h2, .section-divider';
  const center = document.documentElement.clientWidth / 2;
  const halfWidth = Math.max(165, toastElement.offsetWidth / 2);
  const blockers = [...document.querySelectorAll(selector)].map(element => element.getBoundingClientRect())
    .filter(box => box.height && box.right > center - halfWidth && box.left < center + halfWidth);
  const collides = top => blockers.some(box => box.bottom > top - 8 && box.top < top + 40);
  let top = bottom + 10;
  if (collides(top)) top = bottom + 6;
  for (const box of blockers.sort((a, b) => a.top - b.top)) {
    if (box.bottom > top - 8 && box.top < top + 40) top = Math.ceil(box.bottom + 8);
  }
  root.style.setProperty('--theme-toast-top', top + 'px');
}
new ResizeObserver(measureToast).observe(nav);
addEventListener('resize', measureToast, { passive: true });
let toastTimer;
let fallbackTimer;
let activeTransition;
export function switchTheme(theme, event) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function showToast() {
    const toast = document.querySelector('#theme-toast');
    toast.querySelector('.theme-toast__chip').textContent = theme === 'dark' ? '☾' : '☼';
    toast.querySelector('[data-theme-toast-label]').textContent = theme === 'dark'
      ? 'Strawberry Night · Dark Mode' : 'Strawberry Milk · Light Mode';
    measureToast();
    toast.classList.add('theme-toast--visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('theme-toast--visible'), 680);
  }
  function update() { setTheme(theme); }
  if (!reduced && document.startViewTransition) {
    activeTransition?.skipTransition();
    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const origin = ' at ' + x + 'px ' + y + 'px)';
    root.classList.add('vt-switching');
    const transition = document.startViewTransition(update);
    activeTransition = transition;
    transition.ready.then(() => root.animate({
      clipPath: ['circle(0px' + origin, 'circle(' + radius + 'px' + origin]
    }, { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    transition.finished.finally(() => {
      if (activeTransition === transition) {
        root.classList.remove('vt-switching');
        activeTransition = undefined;
        showToast();
      }
    }).catch(() => {});
    return;
  }
  if (!reduced) {
    root.classList.add('vt-fallback');
    clearTimeout(fallbackTimer);
    fallbackTimer = setTimeout(() => root.classList.remove('vt-fallback'), 400);
  }
  update();
  showToast();
}
