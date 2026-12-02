import { contactService } from './contact-service.js';
import { writeContact } from './email.js';

const dialog = document.querySelector('#contact-dialog');
const form = dialog.querySelector('form');
const result = dialog.querySelector('.contact-result');
const columns = dialog.querySelector('.contact-columns');
const fields = [...form.querySelectorAll('[required]')];
const close = dialog.querySelector('[data-contact-close]');
const send = form.querySelector('[type="submit"]');
const failure = form.querySelector('[data-contact-failure]');
const toast = document.querySelector('#contact-toast');
const messageCopy = dialog.querySelector('[data-contact-copy-message]');
const messageBody = dialog.querySelector('[data-result-body]');
const copyStatus = dialog.querySelector('[data-contact-copy-status]');
const touched = new Set();
const fieldNames = { name: 'Enter your name.', email: 'Enter a valid email address.', topic: 'Select a topic.',
  timeline: 'Select a preferred timeline.', message: 'Enter a message.' };
let opener;
let request;
let attempted = false;
let cooldown = 0;
let toastTimer;

export function openContact(trigger) {
  const menu = document.querySelector('[data-menu-toggle][aria-expanded="true"]');
  if (menu) menu.click();
  if (document.querySelector('dialog[open]')) return;
  opener = menu || trigger;
  document.dispatchEvent(new Event('resume:open'));
  dialog.showModal();
  close.focus();
}
document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-open-contact]');
  if (!trigger || event.defaultPrevented || event.metaKey || event.ctrlKey) return;
  event.preventDefault();
  openContact(trigger);
});

function validate(field) {
  const invalid = !field.value.trim() || !field.validity.valid;
  const show = invalid && (attempted || touched.has(field));
  const error = document.getElementById(field.id + '-error');
  error.hidden = !show;
  error.textContent = show ? '⚠ ' + fieldNames[field.name] : '';
  if (show) {
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-describedby', error.id);
  } else {
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
  }
  return !invalid;
}
for (const field of fields) {
  field.addEventListener('blur', () => { touched.add(field); validate(field); });
  field.addEventListener('input', () => validate(field));
  field.addEventListener('change', () => validate(field));
}
form.addEventListener('reset', () => {
  attempted = false;
  touched.clear();
  failure.hidden = true;
  queueMicrotask(() => fields.forEach(validate));
});
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (request || Date.now() < cooldown || form.elements.website.value) return;
  attempted = true;
  const invalid = fields.filter(field => !validate(field));
  if (invalid.length) { invalid[0].focus(); return; }
  const controller = new AbortController();
  request = controller;
  cooldown = Date.now() + 1000;
  failure.hidden = true;
  send.disabled = true;
  send.textContent = 'Sending…';
  try {
    const { website, ...payload } = Object.fromEntries(new FormData(form));
    const response = await contactService.send(payload, controller.signal);
    if (controller.signal.aborted) return;
    const heading = result.querySelector('[data-result-heading]');
    heading.textContent = response.href ? 'Email draft ready' : 'Message sent';
    result.querySelector('[data-result-message]').textContent = response.href
      ? 'Your email app should open. If it does not, copy the message below.'
      : 'Thanks for getting in touch.';
    messageBody.value = response.body;
    messageBody.hidden = messageCopy.hidden = !response.href;
    copyStatus.textContent = '';
    columns.hidden = true;
    result.hidden = false;
    heading.focus();
    toast.textContent = heading.textContent;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2800);
    if (response.href) window.location.href = response.href;
  } catch {
    if (!controller.signal.aborted) {
      failure.textContent = '⚠ Message could not be sent. Check your connection and select Send message to retry.';
      failure.hidden = false;
    }
  } finally {
    if (request === controller) {
      request = undefined;
      send.disabled = false;
      send.textContent = 'Send message';
    }
  }
});
function reset() {
  form.reset();
  result.hidden = true;
  columns.hidden = false;
  messageBody.value = '';
  copyStatus.textContent = '';
}
messageCopy.addEventListener('click', async () => {
  const copied = await writeContact(messageBody.value);
  copyStatus.toggleAttribute('data-error', !copied);
  copyStatus.textContent = copied ? 'Message copied' : '⚠ Could not copy. Select and copy the message manually.';
});
dialog.querySelector('[data-contact-restart]').addEventListener('click', () => { reset(); fields[0].focus(); });
close.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => {
  request?.abort();
  request = undefined;
  send.disabled = false;
  send.textContent = 'Send message';
  toast.hidden = true;
  reset();
  opener?.focus({ preventScroll: true });
});