import { switchTheme } from './theme.js';

const nav = document.querySelector('.site-nav');
const toggle = nav.querySelector('[data-theme-toggle]');
const menu = nav.querySelector('[data-menu-toggle]');
const links = [...nav.querySelectorAll('[data-nav-section]')];
const root = document.documentElement;
const veil = document.querySelector('.nav-veil');
veil.addEventListener('click', () => setMenu(false, true));
function updateNavDepth() { nav.classList.toggle('site-nav--scrolled', scrollY > 100); }
addEventListener('scroll', updateNavDepth, { passive: true });
updateNavDepth();

function syncTheme() {
  const dark = root.dataset.theme === 'dark';
  toggle.setAttribute('aria-pressed', String(dark));
  toggle.querySelector('.theme-toggle__mode').textContent = dark ? 'Dark' : 'Light';
}
syncTheme();
toggle.hidden = false;
toggle.addEventListener('click', event => switchTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', event));
new MutationObserver(syncTheme).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

function setMenu(open, restoreFocus = false) {
  menu.setAttribute('aria-expanded', String(open));
  veil.hidden = !open;
  nav.classList.toggle('site-nav--open', open);
  if (restoreFocus) menu.focus();
}
nav.querySelector('[data-drawer-command]').addEventListener('click', () => {
  setMenu(false, true);
  document.querySelector('[data-quick-jump]').click();
});
nav.classList.add('site-nav--ready');
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('site-nav--open')) setMenu(false, true);
});
document.addEventListener('click', event => {
  if (!nav.contains(event.target) && nav.classList.contains('site-nav--open')) {
    setMenu(false, nav.contains(document.activeElement));
  }
});
nav.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  setMenu(false);
  document.querySelector(link.hash)?.focus({ preventScroll: true });
});
matchMedia('(min-width: 48rem)').addEventListener('change', () => setMenu(false));

const sections = links.map(link => document.querySelector(link.hash));
const visible = new Map();
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visible.set(entry.target, entry.intersectionRatio);
    else visible.delete(entry.target);
  }
  const active = [...visible].sort((a, b) => b[1] - a[1])[0]?.[0];
  if (!active) return;
  links.forEach(link => {
    if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}, { rootMargin: '-15% 0px -40% 0px', threshold: [0, 0.2, 0.45, 0.6] });
sections.forEach(section => observer.observe(section));
