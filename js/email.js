import { site } from './data/site.js';

for (const link of document.querySelectorAll('[data-email-link]')) {
  link.href = 'mailto:' + site.email;
  if (link.textContent.includes('@')) link.textContent = site.email;
}

for (const link of document.querySelectorAll('[data-phone-link]')) {
  link.href = 'tel:' + site.phone.tel;
}

const drawerActions = document.querySelector('.site-nav__drawer-actions');
const drawerJump = drawerActions.querySelector('[data-drawer-command]');

for (const kind of ['email', 'phone']) {
  const source = document.querySelector(kind === 'phone' ? '.hero-phone' : '.hero-email:not(.hero-phone)');
  const row = source.cloneNode(true);
  row.className = 'drawer-contact';
  row.dataset.drawerContact = kind;
  const link = row.querySelector('a');
  if (kind === 'phone') {
    link.href = 'tel:' + site.phone.tel;
    link.textContent = 'Call ' + site.phone.display;
  } else {
    link.href = 'mailto:' + site.email;
    const separator = site.email.indexOf('@');
    link.replaceChildren(site.email.slice(0, separator), document.createElement('wbr'), site.email.slice(separator));
  }
  drawerJump.before(row);
}

export async function writeContact(value) {
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fall back when clipboard permissions are unavailable.
    }
  }
  const field = document.createElement('textarea');
  field.className = 'visually-hidden';
  field.value = value;
  field.readOnly = true;
  const focused = document.activeElement;
  (document.querySelector('dialog[open]') || document.body).append(field);
  field.select();
  let success = false;
  try { success = document.execCommand('copy'); } catch { /* Feedback below. */ }
  field.remove();
  focused?.focus({ preventScroll: true });
  return success;
}

const feedbackTimers = new WeakMap();
export async function copyEmail(control = document.querySelector('.hero-email button')) {
  const group = control.parentElement;
  const feedback = group.querySelector('.email-feedback');
  const status = group.querySelector('[role="status"]');
  clearTimeout(feedbackTimers.get(control));
  status.textContent = '';
  const phone = control.dataset.contactKind === 'phone';
  const success = await writeContact(phone ? site.phone.display : site.email);
  const failure = "Couldn't copy. Select the text and press Ctrl C.";
  control.toggleAttribute('data-copied', success);
  feedback.toggleAttribute('data-error', !success);
  feedback.textContent = success ? 'Copied' : '⚠ ' + failure;
  status.textContent = success ? (phone ? 'Phone number copied to clipboard' : 'Email copied to clipboard') : failure;
  feedback.hidden = false;
  feedbackTimers.set(control, setTimeout(() => {
    control.removeAttribute('data-copied');
    feedback.hidden = true;
  }, success ? 1600 : 3000));
}

for (const control of document.querySelectorAll('[data-copy-email]')) {
  control.hidden = false;
  control.addEventListener('click', () => copyEmail(control));
}