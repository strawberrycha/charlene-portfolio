import { site } from './data/site.js';

for (const link of document.querySelectorAll('[data-email-link]')) {
  link.href = 'mailto:' + site.email;
  if (link.textContent.includes('@')) link.textContent = site.email;
}

async function writeEmail() {
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(site.email);
      return true;
    } catch {
      // Fall back when clipboard permissions are unavailable.
    }
  }
  const field = document.createElement('textarea');
  field.className = 'visually-hidden';
  field.value = site.email;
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
  const success = await writeEmail();
  const failure = "Couldn't copy. Select the address and press Ctrl C.";
  control.toggleAttribute('data-copied', success);
  feedback.toggleAttribute('data-error', !success);
  feedback.textContent = success ? 'Copied' : '⚠ ' + failure;
  status.textContent = success ? 'Email copied to clipboard' : failure;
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