import { site } from './data/site.js';

const dialog = document.querySelector('#contact-dialog');
const close = dialog.querySelector('[data-contact-close]');
const email = dialog.querySelector('[data-contact-email]');
const phone = dialog.querySelector('[data-contact-phone]');
email.href = 'mailto:' + site.email;
email.textContent = site.email;
phone.href = 'tel:' + site.phone.tel;
phone.textContent = site.phone.display;

let opener;
function openContact(trigger) {
  if (dialog.open) return;
  opener = trigger;
  dialog.showModal();
  close.focus();
}
for (const trigger of document.querySelectorAll('[data-action="say-hi"]')) {
  trigger.removeAttribute('aria-disabled');
  trigger.addEventListener('click', () => {
    const drawer = document.querySelector('#portfolio-menu[open]');
    const menu = drawer?.querySelector('[data-menu-toggle]');
    menu?.click();
    openContact(menu ?? trigger);
  });
}
window.addEventListener('portfolio:contact', event => openContact(event.detail));
close.addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => opener?.focus({ preventScroll: true }));
dialog.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  if (event.shiftKey && document.activeElement === close) {
    event.preventDefault();
    phone.focus();
  } else if (!event.shiftKey && document.activeElement === phone) {
    event.preventDefault();
    close.focus();
  }
});
