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

let toastTimer;
export function switchTheme(theme, event) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced && document.startViewTransition) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.detail ? event.clientX : box.left + box.width / 2;
    const y = event.detail ? event.clientY : box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const origin = ' at ' + x + 'px ' + y + 'px)';
    const transition = document.startViewTransition(() => setTheme(theme));
    transition.ready.then(() => root.animate({
      clipPath: ['circle(0px' + origin, 'circle(' + radius + 'px' + origin]
    }, { duration: 500, easing: 'ease-out', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  } else {
    if (!reduced) {
      root.classList.add('vt-fallback');
      setTimeout(() => root.classList.remove('vt-fallback'), 350);
    }
    setTheme(theme);
  }
  const toast = document.querySelector('#theme-toast');
  toast.textContent = theme === 'dark' ? '☾  Dark mode' : '☀  Light mode';
  toast.classList.add('theme-toast--visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('theme-toast--visible'), 1600);
}