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
