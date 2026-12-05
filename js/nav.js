import { openCommandPalette } from './commands.js';
import { switchTheme } from './theme.js';

const nav = document.querySelector('.site-nav');
const toggle = nav.querySelector('[data-theme-toggle]');
const menu = nav.querySelector('[data-menu-toggle]');
const brand = nav.querySelector('[data-brand-menu]');
const menuLabel = menu.querySelector('[data-menu-label]');
const activeLabel = brand.querySelector('[data-active-section]');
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

const panel = drawer.querySelector('.site-drawer__panel');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let closeTimer;
function finishClose(restoreFocus) {
  clearTimeout(closeTimer);
  drawer.classList.remove('site-drawer--closing');
  drawer.close();
  drawer.before(nav);
  nav.insertBefore(list, slot);
  root.classList.remove('drawer-open');
  if (restoreFocus) menu.focus({ preventScroll: true });
}

function setMenu(open, restoreFocus = false, animate = false) {
  if (open === drawer.open && !drawer.classList.contains('site-drawer--closing')) return;
  for (const trigger of [menu, brand]) trigger.setAttribute('aria-expanded', String(open));
  menuLabel.textContent = open ? 'Close' : 'Menu';
  menu.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  if (open) {
    clearTimeout(closeTimer);
    drawer.classList.remove('site-drawer--closing');
    drawer.style.setProperty('--drawer-top', (nav.getBoundingClientRect().bottom + 10) + 'px');
    root.classList.add('drawer-open');
    drawer.prepend(nav);
    panel.append(list);
    if (!drawer.open) drawer.showModal();
    (list.querySelector('[aria-current]') || links[0]).focus();
  } else if (animate) {
    drawer.classList.add('site-drawer--closing');
    closeTimer = setTimeout(() => finishClose(restoreFocus), reduced.matches ? 120 : 200);
  } else finishClose(restoreFocus);
}
list.querySelector('[data-drawer-command]').addEventListener('click', () => {
  setMenu(false, true);
  openCommandPalette(menu, true);
});
nav.classList.add('site-nav--ready');
for (const trigger of [menu, brand]) {
  trigger.addEventListener('click', event => setMenu(!drawer.open, drawer.open, drawer.open && event.isTrusted));
}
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
  setMenu(false, true, true);
});
drawer.addEventListener('click', event => {
  if (event.target === drawer) setMenu(false, true, true);
});
list.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  setMenu(false, !link.hash);
  if (link.hash) document.querySelector(link.hash)?.focus({ preventScroll: true });
});
menuLayout.addEventListener('change', () => {
  if (!menuLayout.matches && drawer.open) setMenu(false);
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
  activeLabel.textContent = links.find(link => link.hash === '#' + active.id)?.querySelector('.site-nav__label').textContent || 'Home';
  links.forEach(link => {
    if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}, { rootMargin: '-15% 0px -40% 0px', threshold: [0, 0.2, 0.45, 0.6] });
sections.forEach(section => observer.observe(section));

function redirectHighlights() {
  if (location.hash !== '#highlights') return;
  history.replaceState(history.state, '', '#about');
  document.getElementById('about').scrollIntoView({ behavior: 'instant' });
}
redirectHighlights();
addEventListener('hashchange', redirectHighlights);
history.scrollRestoration = 'manual';
document.addEventListener('loader:done', () => {
  if (location.hash === '#certifications') {
    document.getElementById('certifications')?.scrollIntoView({ behavior: 'instant' });
    return;
  }
  history.replaceState(history.state, '', location.pathname + location.search);
  scrollTo({ top: 0, left: 0, behavior: 'instant' });
  requestAnimationFrame(() => {
    if (!location.hash) scrollTo({ top: 0, left: 0, behavior: 'instant' });
  });
});
