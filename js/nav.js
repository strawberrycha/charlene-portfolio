import { switchTheme } from './theme.js';

const nav = document.querySelector('.site-nav');
const toggle = nav.querySelector('[data-theme-toggle]');
const menu = nav.querySelector('[data-menu-toggle]');
const links = [...nav.querySelectorAll('[data-nav-section]')];
const root = document.documentElement;
const drawer = document.querySelector('#portfolio-menu');
const list = nav.querySelector('.site-nav__links');
const slot = list.nextElementSibling;
const menuLayout = matchMedia('(max-width: 959px)');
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
  if (open === drawer.open) return;
  menu.setAttribute('aria-expanded', String(open));
  root.classList.toggle('drawer-open', open);
  if (open) {
    drawer.append(list);
    drawer.showModal();
    drawer.querySelector('[data-drawer-close]').focus();
  } else {
    drawer.close();
    nav.insertBefore(list, slot);
    if (restoreFocus) menu.focus({ preventScroll: true });
  }
}
list.querySelector('[data-drawer-command]').addEventListener('click', () => {
  setMenu(false, true);
  document.querySelector('[data-quick-jump]').click();
});
nav.classList.add('site-nav--ready');
menu.addEventListener('click', () => setMenu(!drawer.open, drawer.open));
drawer.querySelector('[data-drawer-close]').addEventListener('click', () => setMenu(false, true));
drawer.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const actions = [...drawer.querySelectorAll('a[href], button')].filter(item => !item.hidden && item.checkVisibility());
  const first = actions[0];
  const last = actions.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last?.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first?.focus();
  }
});
drawer.addEventListener('cancel', event => {
  event.preventDefault();
  setMenu(false, true);
});
drawer.addEventListener('click', event => {
  if (event.target === drawer) setMenu(false, true);
});
list.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  setMenu(false, !link.hash);
  if (link.hash) document.querySelector(link.hash)?.focus({ preventScroll: true });
});
menuLayout.addEventListener('change', () => {
  if (!menuLayout.matches) setMenu(false);
});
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
