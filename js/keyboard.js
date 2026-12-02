import { finePointer, phoneHome } from './input-mode.js';
import { openResume } from './resume.js';

const sections = [...document.querySelectorAll('[data-nav-section]')];
const help = document.querySelector('#keyboard-help');
const launcher = document.querySelector('.keyboard-launcher');
const skip = document.querySelector('.keyboard-skip');
const status = document.querySelector('.keyboard-status');
const jumps = [...document.querySelectorAll('[data-key-jump]')];
let opener;
let destination;
let keyboard = false;
let firstTab = true;

function syncInput() {
  [launcher, skip].forEach(element => { element.hidden = phoneHome.matches || !finePointer.matches; });
  if (phoneHome.matches || !finePointer.matches) {
    status.hidden = true;
    if (help.open) help.close();
  }
}
finePointer.addEventListener('change', syncInput);
phoneHome.addEventListener('change', syncInput);
syncInput();

function currentIndex() {
  const focusId = document.activeElement.closest('section[id]')?.id;
  const index = sections.findIndex(link => link.hash === '#' + focusId || (!focusId && link.hasAttribute('aria-current')));
  return Math.max(0, index);
}

function describe() {
  if (!finePointer.matches || !keyboard || document.documentElement.dataset.loader || document.querySelector('dialog[open]')) {
    status.hidden = true;
    return;
  }
  const index = currentIndex();
  const element = document.activeElement;
  const name = element.getAttribute('aria-label') || element.querySelector('.site-nav__label')?.textContent ||
    (element.matches('a,button,input') ? element.textContent.trim() : 'Section');
  status.querySelector('[data-key-section]').textContent = (index ? String(index).padStart(2, '0') + ' · ' : '') + sections[index].querySelector('.site-nav__label').textContent;
  const fullName = name || element.tagName.toLowerCase();
  const shortName = fullName.replace(/\s*\((?:opens?|open link|new tab|new window|external link)[^)]*\)\s*$/i, '').trim();
  const focusLabel = status.querySelector('[data-key-focus]');
  const description = 'Focus: ' + shortName;
  if (focusLabel.textContent !== description) focusLabel.textContent = description;
  focusLabel.title = 'Focus: ' + fullName;
  status.hidden = false;
}

function open(trigger) {
  if (phoneHome.matches || !finePointer.matches || help.open || document.querySelector('dialog[open]') || document.documentElement.dataset.loader) return;
  opener = trigger;
  destination = undefined;
  status.hidden = true;
  help.showModal();
  help.querySelector('[data-key-close]').focus();
}

function jump(index) {
  if (index === sections.length) {
    if (help.open) { destination = index; help.close(); }
    else openResume(document.activeElement === document.body ? launcher : document.activeElement);
    return;
  }
  const link = sections[index];
  if (!link) return;
  if (help.open) {
    destination = index;
    help.close();
    return;
  }
  link.click();
  const section = document.getElementById(link.hash.slice(1));
  const first = [...section.querySelectorAll('a[href],button:not([disabled])')].find(control =>
    !control.hidden && control.getAttribute('aria-disabled') !== 'true' && control.checkVisibility());
  (first || section).focus({ preventScroll: true });
  describe();
}

document.querySelectorAll('[data-key-open]').forEach(button => button.addEventListener('click', () => open(button)));
help.querySelector('[data-key-close]').addEventListener('click', () => help.close());
jumps.forEach(button => button.addEventListener('click', () => jump(Number(button.dataset.keyJump))));
help.addEventListener('close', () => {
  if (destination !== undefined) jump(destination);
  else if (opener instanceof HTMLElement && opener !== document.body && opener.checkVisibility()) opener.focus({ preventScroll: true });
  else launcher.focus({ preventScroll: true });
  describe();
});

document.addEventListener('focusin', describe);
document.addEventListener('pointerdown', event => {
  if (status.contains(event.target)) return;
  keyboard = false;
  status.hidden = true;
}, { passive: true });
document.addEventListener('loader:start', () => { firstTab = true; status.hidden = true; });
document.addEventListener('loader:done', describe);
document.addEventListener('keydown', event => {
  if (phoneHome.matches || !finePointer.matches || document.documentElement.dataset.loader) return;
  if (event.key === 'Tab' && firstTab && !event.shiftKey) {
    firstTab = false;
    if (skip.checkVisibility() && (document.activeElement === document.body || document.activeElement.id === 'home')) {
      event.preventDefault();
      skip.querySelector('button').focus();
    }
  }
  if (help.open && event.key === 'Tab') {
    const buttons = [...help.querySelectorAll('button')];
    const first = buttons[0], last = buttons.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
  if (['Tab', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
    keyboard = true;
    describe();
  }
  const typing = event.target.closest('input, textarea, select, [contenteditable="true"]');
  if (typing || event.repeat || event.ctrlKey || event.metaKey) return;
  if (event.key === '?' && !event.altKey) {
    event.preventDefault();
    if (help.open) help.close(); else open(document.activeElement);
  } else if (!document.querySelector('dialog[open]')) {
    if (event.altKey && /^[0-6]$/.test(event.key)) {
      event.preventDefault();
      jump(Number(event.key));
    } else if (!event.altKey && (event.key === '[' || event.key === ']')) {
      event.preventDefault();
      jump((currentIndex() + (event.key === ']' ? 1 : -1) + sections.length) % sections.length);
    }
  }
});