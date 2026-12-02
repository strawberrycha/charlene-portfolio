import { openContact } from './contact.js';
import { finePointer, phoneHome } from './input-mode.js';
import { openResume } from './resume.js';
import { copyEmail } from './email.js';

const dialog = document.querySelector('#command-palette');
const search = dialog.querySelector('input');
const list = dialog.querySelector('[role="listbox"]');
const empty = dialog.querySelector('#command-empty');
const theme = document.querySelector('[data-theme-toggle]');
const music = document.querySelector('[data-music]');
let results = [];
let active = -1;
let returnFocus;
let destination;

const sectionCommands = [...document.querySelectorAll('[data-nav-section]')].map(link => ({
  category: 'Section',
  label: 'Go to ' + link.querySelector('.site-nav__label').textContent,
  target: document.querySelector(link.hash)
}));
const socialCommands = [...document.querySelectorAll('.hero__socials a')].map(link => ({
  category: 'Profile',
  label: 'Open ' + link.textContent.replace('↗', '').trim(),
  disabled: link.hasAttribute('aria-disabled'),
  action: () => link.click()
}));
const commands = [...sectionCommands,
  { category: 'Contact', label: 'Send Interactive Message', action: () => openContact(returnFocus) },
  { category: 'Contact', label: 'View Resume', action: () => openResume(returnFocus) },
  { category: 'Contact', label: 'Copy email', action: () => copyEmail() },
  { category: 'Contact', label: 'Copy phone number', action: () => copyEmail(document.querySelector('.hero-phone button')) },
  { category: 'Appearance', label: 'Toggle theme', action: () => theme.click() },
  { category: 'Playback', label: 'Play or pause music', action: () => music.click() },
  { category: 'Playback', label: 'Pause or play background animation', action: () => document.querySelector('[data-motion-toggle]').click() },
  { category: 'Playback', label: 'Pause or play agent hover', fineOnly: true, action: () => document.querySelector('[data-agent-hover-toggle]').click() },
  { category: 'Profile', label: 'Open LinkedIn', action: () => document.querySelector('[data-linkedin]').click() },
  ...socialCommands
];

function select(index) {
  active = index;
  [...list.querySelectorAll('[role="option"]')].forEach((option, i) => option.setAttribute('aria-selected', String(i === active)));
  const current = list.querySelectorAll('[role="option"]')[active];
  if (current) {
    search.setAttribute('aria-activedescendant', current.id);
    current.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  } else search.removeAttribute('aria-activedescendant');
}

function render() {
  const query = search.value.trim().toLowerCase();
  results = commands.filter(command => (!command.fineOnly || finePointer.matches) && command.label.toLowerCase().includes(query));
  const groups = new Map();
  results.forEach((command, index) => {
    if (!groups.has(command.category)) {
      const group = document.createElement('li');
      group.setAttribute('role', 'presentation');
      const label = document.createElement('p');
      label.id = 'command-category-' + groups.size;
      label.textContent = command.category;
      const entries = document.createElement('ul');
      entries.setAttribute('role', 'group');
      entries.setAttribute('aria-labelledby', label.id);
      group.append(label, entries);
      groups.set(command.category, { group, entries });
    }
    const option = document.createElement('li');
    option.id = 'command-' + index;
    option.dataset.index = index;
    option.setAttribute('role', 'option');
    if (command.disabled) option.setAttribute('aria-disabled', 'true');
    option.textContent = command.label;
    const hint = document.createElement('span');
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = '↵ Enter';
    option.append(hint);
    groups.get(command.category).entries.append(option);
  });
  list.replaceChildren(...[...groups.values()].map(({group}) => group));
  empty.hidden = results.length > 0;
  select(results.findIndex(command => !command.disabled));
}

export function openCommandPalette(trigger = document.activeElement, fromDrawer = false) {
  if (phoneHome.matches || (!finePointer.matches && !fromDrawer) || document.querySelector('dialog[open]') || document.documentElement.dataset.loader) return;
  returnFocus = trigger;
  destination = undefined;
  search.value = '';
  dialog.showModal();
  render();
  (finePointer.matches ? search : dialog.querySelector('[data-command-close]')).focus();
}

function execute(index) {
  const command = results[index];
  if (!command || command.disabled) return;
  destination = command.target;
  dialog.close();
  if (destination) {
    history.pushState(null, '', '#' + destination.id);
    destination.scrollIntoView({ block: 'start' });
  } else command.action();
}

function move(direction) {
  for (let offset = 1; offset <= results.length; offset++) {
    const index = (active + direction * offset + results.length * 2) % results.length;
    if (!results[index].disabled) {
      select(index);
      break;
    }
  }
}

const quickJump = document.querySelector('[data-quick-jump]');
function syncInput() {
  quickJump.hidden = phoneHome.matches || !finePointer.matches;
  document.querySelectorAll('[data-keyboard-item], [data-keyboard-separator]').forEach(element => {
    element.hidden = phoneHome.matches || !finePointer.matches;
  });
  if ((phoneHome.matches || !finePointer.matches) && dialog.open) dialog.close();
}
finePointer.addEventListener('change', syncInput);
phoneHome.addEventListener('change', syncInput);
syncInput();
quickJump.addEventListener('click', () => openCommandPalette());
dialog.querySelector('[data-command-close]').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  const focusTarget = destination || (returnFocus instanceof HTMLElement && returnFocus !== document.body ? returnFocus : quickJump);
  focusTarget.focus({ preventScroll: true });
});
search.addEventListener('input', render);
list.addEventListener('pointerover', event => {
  const option = event.target.closest('[data-index]');
  if (option && option.getAttribute('aria-disabled') !== 'true') select(Number(option.dataset.index));
});
list.addEventListener('click', event => {
  const option = event.target.closest('[data-index]');
  if (option) execute(Number(option.dataset.index));
});
dialog.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    event.preventDefault();
    dialog.close();
  } else if (event.key === 'Tab') {
    event.preventDefault();
    const close = dialog.querySelector('[data-command-close]');
    if (document.activeElement === close) search.focus();
    else if (!results.length || (event.shiftKey ? active <= 0 : active >= results.length - 1)) close.focus();
    else move(event.shiftKey ? -1 : 1);
  } else if (document.activeElement === search) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      move(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      execute(active);
    }
  }
});
document.addEventListener('keydown', event => {
  if (!phoneHome.matches && finePointer.matches && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !document.documentElement.dataset.loader) {
    event.preventDefault();
    if (dialog.open) dialog.close();
    else openCommandPalette();
  }
});

const linkedIn = document.querySelector('[data-linkedin]');
const linkToast = document.querySelector('#link-toast');
let linkTimer;
linkedIn.addEventListener('click', () => {
  linkToast.textContent = 'LinkedIn link coming soon';
  linkToast.classList.add('theme-toast--visible');
  clearTimeout(linkTimer);
  linkTimer = setTimeout(() => {
    linkToast.classList.remove('theme-toast--visible');
    linkToast.textContent = '';
  }, 2500);
});