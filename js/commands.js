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
  label: 'Go to ' + link.querySelector('.site-nav__label').textContent,
  target: document.querySelector(link.hash)
}));
const socialCommands = [...document.querySelectorAll('.hero__socials a')].map(link => ({
  label: 'Open ' + link.textContent.replace('↗', '').trim(),
  disabled: link.hasAttribute('aria-disabled'),
  action: () => link.click()
}));
const commands = [...sectionCommands,
  { label: 'Toggle theme', action: () => theme.click() },
  { label: 'Play or pause music', action: () => music.click() },
  { label: 'Open LinkedIn', action: () => document.querySelector('[data-linkedin]').click() },
  ...socialCommands
];

function select(index) {
  active = index;
  [...list.children].forEach((option, i) => option.setAttribute('aria-selected', String(i === active)));
  const current = list.children[active];
  if (current) {
    search.setAttribute('aria-activedescendant', current.id);
    current.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  } else search.removeAttribute('aria-activedescendant');
}

function render() {
  const query = search.value.trim().toLowerCase();
  results = commands.filter(command => command.label.toLowerCase().includes(query));
  list.replaceChildren(...results.map((command, index) => {
    const option = document.createElement('li');
    option.id = 'command-' + index;
    option.dataset.index = index;
    option.setAttribute('role', 'option');
    if (command.disabled) option.setAttribute('aria-disabled', 'true');
    option.textContent = command.label;
    return option;
  }));
  empty.hidden = results.length > 0;
  select(results.findIndex(command => !command.disabled));
}

function open() {
  if (dialog.open || document.documentElement.dataset.loader) return;
  returnFocus = document.activeElement;
  destination = undefined;
  search.value = '';
  dialog.showModal();
  render();
  search.focus();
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
quickJump.hidden = false;
quickJump.addEventListener('click', open);
dialog.querySelector('[data-command-close]').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  const focusTarget = destination || (returnFocus instanceof HTMLElement && returnFocus !== document.body ? returnFocus : quickJump);
  focusTarget.focus({ preventScroll: true });
});
search.addEventListener('input', render);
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
    (document.activeElement === search ? dialog.querySelector('[data-command-close]') : search).focus();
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
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !document.documentElement.dataset.loader) {
    event.preventDefault();
    if (dialog.open) dialog.close();
    else open();
  }
});

const apple = /Mac|iPhone|iPad/.test(navigator.userAgentData?.platform || navigator.platform);
quickJump.querySelector('kbd').textContent = apple ? '⌘K' : 'Ctrl K';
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