import { openContact } from './contact.js';
import { startQuietGlyphs } from './pixel-bg.js';

const footer = document.querySelector('#connect');
const ticket = footer.querySelector('.connect-ticket');
const stub = ticket.querySelector('button');
let start;
function tear() {
  if (ticket.dataset.used) return;
  ticket.dataset.used = 'true';
  ticket.querySelector('[data-ticket-status]').textContent = 'Ticket used.';
  stub.textContent = 'Ticket used';
  stub.setAttribute('aria-disabled', 'true');
  openContact(stub);
}
stub.addEventListener('click', tear);
stub.addEventListener('pointerdown', event => {
  if (ticket.dataset.used) return;
  start = event.clientX;
  stub.setPointerCapture(event.pointerId);
});
stub.addEventListener('pointerup', event => {
  if (start !== undefined && Math.abs(event.clientX - start) >= 24) tear();
  start = undefined;
});
stub.addEventListener('pointercancel', () => { start = undefined; });
startQuietGlyphs(footer);