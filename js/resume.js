import { resume } from './data/resume.js';
import { site } from './data/site.js';
import { copyEmail } from './email.js';

const dialog = document.querySelector('#resume-dialog');
const root = document.documentElement;
const icons = {
  printer: '<path d="M6 9V3h12v6m0 9h2a2 2 0 0 0 2-2v-5a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h2"/><path d="M6 14h12v7H6z"/>',
  close: '<path d="m18 6-12 12M6 6l12 12"/>',
  school: '<path d="m2 10 10-5 10 5-10 5-10-5Zm4 2v5c4 3 8 3 12 0v-5m4-2v6"/>',
  location: '<path d="M20 10c0 5-8 10-8 10s-8-5-8-10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-9 6a2 2 0 0 1-2 0L2 7"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72l.48 2.81a2 2 0 0 1-.45 2.11L7.86 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45l2.81.48a2 2 0 0 1 1.95 2.25z"/>',
  external: '<path d="M15 3h6v6M10 14 21 3m-3 10v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>'
};
function icon(name) {
  return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
}
dialog.innerHTML = `
  <article class="resume__paper">
    <div class="section-break" data-scroll-motion="divider" data-label="06 · RESUME" data-boundary="resume" aria-hidden="true">
        <div class="section-break__beam"></div>
        <div class="section-break__row">
          <div class="section-break__aura"></div>
          <div class="section-break__core"><div class="section-break__pulse"></div></div>
          <span class="section-break__label">06 · RESUME</span>
        </div>
      </div>
    <header class="resume__header">
      <div>
        <p class="resume__eyebrow">Curriculum Vitae · Interactive Resume</p>
        <h2 id="resume-name"></h2>
        <p data-resume-role></p>
      </div>
      <div class="resume__actions">
        <button class="btn btn--solid" type="button" data-resume-print>${icon('printer')} Print / Save PDF</button>
        <a class="btn btn--surface" data-resume-download download hidden>${icon('download')} Download PDF</a>
        <button class="btn btn--outline btn--icon" type="button" data-resume-close aria-label="Close resume" autofocus>${icon('close')}</button>
      </div>
    </header>
    <ul class="resume__contact">
      <li>${icon('school')} <span data-resume-school></span></li>
      <li>${icon('location')} <span data-resume-location></span></li>
      <li>${icon('mail')} <a data-resume-email></a>
        <button type="button" data-copy-email aria-label="Copy email address"></button>
        <span class="email-feedback" aria-hidden="true" hidden></span>
        <span class="visually-hidden" role="status"></span>
      </li>
      <li>${icon('phone')} <a data-resume-phone></a>
        <button type="button" data-copy-email data-contact-kind="phone" aria-label="Copy phone number"></button>
        <span class="email-feedback" aria-hidden="true" hidden></span>
        <span class="visually-hidden" role="status"></span>
      </li>
      <li><a data-resume-github target="_blank" rel="noopener noreferrer"></a> ${icon('external')}</li>
      <li><button type="button" data-resume-linkedin>LinkedIn</button> <span role="status"></span></li>
    </ul>
    <div class="resume__sections" data-scroll-motion></div>
  </article>`;

const select = selector => dialog.querySelector(selector);
for (const [selector, value] of Object.entries({
  '#resume-name': resume.name, '[data-resume-role]': resume.role,
  '[data-resume-school]': resume.school, '[data-resume-location]': '[Placeholder] Current city',
  '[data-resume-email]': site.email, '[data-resume-github]': resume.github
})) select(selector).textContent = value;
select('[data-resume-email]').href = 'mailto:' + site.email;
select('[data-resume-phone]').textContent = site.phone.display;
select('[data-resume-phone]').href = 'tel:' + site.phone.tel;
select('[data-resume-github]').href = resume.githubUrl;
const download = select('[data-resume-download]');
if (resume.pdfUrl) {
  download.href = resume.pdfUrl;
  download.hidden = false;
}
for (const copy of dialog.querySelectorAll('[data-copy-email]')) {
  copy.replaceChildren(...[...document.querySelectorAll('.hero-email:not(.hero-phone) button svg')].map(svg => svg.cloneNode(true)));
  copy.addEventListener('click', () => copyEmail(copy));
}
select('[data-resume-linkedin]').addEventListener('click', event => {
  if (site.linkedIn) window.open(site.linkedIn, '_blank', 'noopener,noreferrer');
  else event.target.nextElementSibling.textContent = 'LinkedIn link coming soon';
});
for (const [title, entries] of resume.sections) {
  const section = document.createElement('section');
  const heading = document.createElement('h3');
  const list = document.createElement('ul');
  heading.textContent = title;
  if (!entries) list.classList.add('resume__skills');
  for (const entry of entries || site.interests) {
    const item = document.createElement('li');
    item.textContent = entry;
    list.append(item);
  }
  section.append(heading, list);
  select('.resume__sections').append(section);
}

const close = select('[data-resume-close]');
let returnFocus;
export function openResume(opener = document.activeElement) {
  if (root.dataset.loader || document.querySelector('dialog[open]:not(.site-drawer)')) return;
  const menu = document.querySelector('[data-menu-toggle][aria-expanded="true"]');
  if (menu) menu.click();
  returnFocus = menu || opener;
  document.dispatchEvent(new Event('resume:open'));
  dialog.showModal();
  root.classList.add('resume-open');
  dialog.scrollTop = 0;
  close.focus({ preventScroll: true });
}
for (const button of document.querySelectorAll('[data-resume-open]')) {
  button.addEventListener('click', () => openResume(button));
}
select('[data-resume-print]').addEventListener('click', () => window.print());
close.addEventListener('click', () => dialog.close());
let fromBackdrop;
dialog.addEventListener('pointerdown', event => { fromBackdrop = event.target === dialog; });
dialog.addEventListener('click', event => { if (fromBackdrop && event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => {
  root.classList.remove('resume-open');
  if (returnFocus?.checkVisibility()) returnFocus.focus({ preventScroll: true });
  else document.querySelector('#home').focus({ preventScroll: true });
});
dialog.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const controls = [...dialog.querySelectorAll('a[href], button')].filter(control => !control.hidden);
  const edge = event.shiftKey ? controls[0] : controls.at(-1);
  if (document.activeElement !== edge) return;
  event.preventDefault();
  (event.shiftKey ? controls.at(-1) : controls[0]).focus();
});