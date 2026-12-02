import { credentials } from './data/credentials.js';

const section = document.querySelector('#credentials');
const tabs = [...section.querySelectorAll('[role="tab"]')];
const views = [...section.querySelectorAll('[data-view]')];
const panel = section.querySelector('#credential-panel');
const showAll = section.querySelector('[data-credential-all]');
const dialog = section.querySelector('dialog');
const title = dialog.querySelector('h2');
const zoom = dialog.querySelector('[data-credential-zoom]');
let category = tabs[0].dataset.category;
let view = 'gallery';
let entries = [];
let active = 0;
let opener;
const placeholder = './assets/images/credential-placeholder.svg';

function inspect(entry, index) {
  const button = document.createElement('button');
  button.className = 'btn btn--compact';
  button.type = 'button';
  button.textContent = 'Inspect';
  button.addEventListener('click', () => {
    opener = button;
    active = index;
    updateLightbox();
    dialog.showModal();
    document.dispatchEvent(new Event('resume:open'));
  });
  const actions = document.createElement('div');
  actions.className = 'closing-actions';
  actions.append(button);
  if (entry.verifyUrl) {
    const verify = document.createElement('a');
    verify.href = entry.verifyUrl;
    verify.textContent = 'Verify';
    verify.className = 'btn btn--compact';
    actions.append(verify);
  }
  return actions;
}

function render() {
  entries = credentials.filter(item => item.category === category && (showAll.checked || item.highlighted));
  const tab = tabs.find(item => item.dataset.category === category);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  if (view === 'archive') {
    const table = document.createElement('table');
    table.className = 'credential-archive';
    table.innerHTML = '<thead><tr><th scope="col">Item</th><th scope="col">Issuer</th><th scope="col">Date</th><th scope="col">Actions</th></tr></thead><tbody></tbody>';
    entries.forEach((entry, index) => {
      const row = table.tBodies[0].insertRow();
      for (const [label, value] of [['Item', entry.title], ['Issuer', entry.issuer || '—'], ['Date', entry.date || '—'], ['Actions', inspect(entry, index)]]) {
        const cell = row.insertCell();
        cell.dataset.label = label;
        cell.append(value);
      }
    });
    panel.replaceChildren(table);
    return;
  }
  const grid = document.createElement('ul');
  grid.className = 'credential-gallery';
  entries.forEach((entry, index) => {
    const card = document.createElement('li');
    const image = document.createElement('img');
    image.src = entry.image || placeholder;
    image.alt = '';
    image.width = 360;
    image.height = 220;
    image.loading = 'lazy';
    const heading = document.createElement('h3');
    heading.textContent = entry.title;
    card.append(image, heading, inspect(entry, index));
    grid.append(card);
  });
  panel.replaceChildren(grid);
}

function updateLightbox() {
  const entry = entries[active];
  title.textContent = entry.title;
  dialog.querySelector('img').src = entry.image || placeholder;
  zoom.setAttribute('aria-pressed', 'false');
}
function navigate(direction) {
  active = (active + direction + entries.length) % entries.length;
  updateLightbox();
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => {
    category = tab.dataset.category;
    showAll.checked = false;
    tabs.forEach(item => {
      item.setAttribute('aria-selected', String(item === tab));
      item.tabIndex = item === tab ? 0 : -1;
    });
    render();
  });
  tab.addEventListener('keydown', event => {
    const offsets = { ArrowLeft: -1, ArrowRight: 1 };
    if (!(event.key in offsets)) return;
    event.preventDefault();
    const next = tabs[(index + offsets[event.key] + tabs.length) % tabs.length];
    next.focus();
    next.click();
  });
});
views.forEach(button => button.addEventListener('click', () => {
  view = button.dataset.view;
  views.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  render();
}));
showAll.addEventListener('change', render);
zoom.addEventListener('click', () => zoom.setAttribute('aria-pressed', String(zoom.getAttribute('aria-pressed') !== 'true')));
dialog.querySelector('[data-credential-prev]').addEventListener('click', () => navigate(-1));
dialog.querySelector('[data-credential-next]').addEventListener('click', () => navigate(1));
dialog.querySelector('[data-credential-close]').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') navigate(event.key === 'ArrowLeft' ? -1 : 1);
});
dialog.addEventListener('close', () => opener?.focus({ preventScroll: true }));
section.querySelector('.credential-controls').hidden = false;
render();