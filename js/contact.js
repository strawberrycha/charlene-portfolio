import { site } from './data/site.js';
import { contactTopics, validateContact, contactSubject } from './contact-fields.js';

const dialog = document.querySelector('#contact-dialog');
const close = dialog.querySelector('[data-contact-close]');
const form = dialog.querySelector('form');
const status = form.querySelector('[data-contact-status]');
const mailto = form.querySelector('[data-contact-mailto]');
const subject = form.querySelector('[data-contact-subject]');
const count = form.querySelector('#contact-count');
const success = dialog.querySelector('.contact-success');
const submit = form.querySelector('[type="submit"]');
const socialNote = dialog.querySelector('[data-contact-social-note]');
let opener, project = '', pending;

function showStatus(message, error = false) {
  status.hidden = !message;
  status.toggleAttribute('data-error', error);
  status.textContent = error ? '⚠ ' + message : message;
}

function showErrors(errors) {
  for (const name of ['name', 'email', 'message']) {
    const field = form.elements.namedItem(name);
    const error = dialog.querySelector('#contact-' + name + '-error');
    if (errors[name]) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    error.hidden = !errors[name];
    error.textContent = errors[name] ? '⚠ ' + errors[name] : '';
  }
}

function openContact(trigger, projectName = '') {
  if (dialog.open) return;
  opener = trigger;
  project = projectName;
  form.reset();
  form.hidden = false;
  success.hidden = true;
  mailto.hidden = true;
  submit.disabled = false;
  submit.querySelector('span').textContent = 'Send';
  showErrors({});
  showStatus('');
  count.textContent = '0/1000';
  subject.hidden = !project;
  subject.textContent = project ? contactSubject(project, '') : '';
  if (project) form.querySelector('[value="Project collaboration"]').checked = true;
  socialNote.textContent = '';
  dialog.showModal();
  dialog.scrollTop = 0;
  close.focus({ preventScroll: true });
}

for (const trigger of document.querySelectorAll('[data-action="say-hi"]')) {
  trigger.removeAttribute('aria-disabled');
  trigger.addEventListener('click', () => {
    const menu = document.querySelector('#portfolio-menu[open] [data-menu-toggle]');
    menu?.click();
    openContact(menu ?? trigger);
  });
}
window.addEventListener('portfolio:contact', ({ detail }) => openContact(detail?.opener ?? detail, detail?.project));
close.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => {
  const request = pending;
  pending = null;
  request?.abort();
  opener?.focus?.({ preventScroll: true });
});
dialog.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const actions = [...dialog.querySelectorAll('button:not([disabled]), a[href], input, textarea')]
    .filter(element => element.tabIndex >= 0 && element.checkVisibility() &&
      (element.type !== 'radio' || (form.elements.topic.value ? element.checked : element.value === contactTopics[0])));
  const first = actions[0], last = actions.at(-1);
  if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
    event.preventDefault();
    (event.shiftKey ? last : first)?.focus();
  }
});
form.addEventListener('input', ({ target: field }) => {
  if (field.name === 'message') count.textContent = field.value.length + '/1000';
  if (!field.hasAttribute('aria-invalid')) return;
  field.removeAttribute('aria-invalid');
  dialog.querySelector('#contact-' + field.name + '-error').hidden = true;
});

function openDraft(data) {
  const body = [data.message, '', 'Name: ' + data.name, 'Email: ' + data.email].join('\n');
  mailto.href = 'mailto:' + site.email + '?subject=' + encodeURIComponent(contactSubject(data.project, data.topic)) + '&body=' + encodeURIComponent(body);
  mailto.hidden = false;
  showStatus('Online sending is unavailable. Your email app will open with a draft for you to send.');
  mailto.click();
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (pending) return;
  mailto.hidden = true;
  showStatus('');
  const { data, errors } = validateContact({ ...Object.fromEntries(new FormData(form)), project });
  showErrors(errors);
  const first = Object.keys(errors)[0];
  if (first) { form.elements.namedItem(first)?.focus(); return; }

  const request = new AbortController();
  pending = request;
  const timeout = setTimeout(() => request.abort(), 14000);
  submit.disabled = true;
  submit.querySelector('span').textContent = 'Sending…';
  showStatus('Sending your message…');
  try {
    const response = await fetch(new URL('./api/contact', document.baseURI), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data), signal: request.signal
    });
    if (pending !== request) return;
    if ([404, 405, 501].includes(response.status)) { openDraft(data); return; }
    const result = await response.json();
    if (pending !== request) return;
    if (result.delivery === 'mailto') { openDraft(data); return; }
    if (!response.ok) {
      showErrors(result.errors ?? {});
      showStatus(result.message || 'Your message could not be sent. Try again.', true);
      return;
    }
    if (!result.sent) throw new Error('Unknown contact result');
    showStatus('');
    form.hidden = true;
    success.hidden = false;
    success.focus();
  } catch {
    if (pending === request) showStatus('Your message could not be sent. Try again.', true);
  } finally {
    clearTimeout(timeout);
    if (pending === request) {
      pending = null;
      submit.disabled = false;
      submit.querySelector('span').textContent = 'Send';
    }
  }
});

for (const link of document.querySelectorAll('[data-contact-linkedin]')) {
  if (site.linkedIn) {
    const anchor = document.createElement('a');
    anchor.href = site.linkedIn;
    anchor.className = 'sticker-pill';
    anchor.textContent = 'LinkedIn';
    link.replaceWith(anchor);
  } else {
    link.addEventListener('click', () => {
      if (dialog.open) socialNote.textContent = 'LinkedIn link coming soon.';
      else document.querySelector('[data-linkedin]').click();
    });
  }
}
