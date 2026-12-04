import { technologies } from '../assets/data/tech-stack.js';

const section = document.querySelector('#tech-stack');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const buttons = [...section.querySelectorAll('[data-tech-card]')];
const filters = section.querySelector('.tech-filters');
const chips = [...filters.querySelectorAll('button')];
const panels = chips.map(chip => document.getElementById(chip.getAttribute('aria-controls')));
const byId = new Map(technologies.map(item => [item.id, item]));
let visible = [];
let current;
let opener;
let closing = false;

const dialog = document.createElement('dialog');
dialog.className = 'tech-inspector';
dialog.setAttribute('aria-modal', 'true');
dialog.setAttribute('aria-labelledby', 'tech-inspector-title');
dialog.innerHTML = `
  <div class="tech-inspector__panel">
    <header class="tech-inspector__header">
      <span class="tech-inspector__icon" aria-hidden="true"></span>
      <div role="group" aria-label="Inspector controls">
        <button type="button" data-tech-step="-1" aria-label="Previous technology">←</button>
        <button type="button" data-tech-step="1" aria-label="Next technology">→</button>
        <button type="button" data-tech-close aria-label="Close technology inspector">×</button>
      </div>
    </header>
    <div class="tech-inspector__details" aria-live="polite">
      <p class="tech-inspector__label"></p>
      <h3 id="tech-inspector-title"></h3>
      <p class="tech-inspector__description"></p>
    </div>
    <h4 class="tech-inspector__projects-title"></h4>
    <ul class="tech-inspector__projects"></ul>
  </div>`;
document.body.append(dialog);
const panel = dialog.querySelector('.tech-inspector__panel');
const close = dialog.querySelector('[data-tech-close]');
const heading = dialog.querySelector('#tech-inspector-title');
const projectList = dialog.querySelector('.tech-inspector__projects');
const projectHeading = dialog.querySelector('.tech-inspector__projects-title');
const easing = 'cubic-bezier(.22, 1, .36, 1)';
const placeholder = new URL('../assets/brand/logo-192.png', import.meta.url).href;

function showDetails(item) {
  current = item;
  heading.textContent = item.name;
  dialog.querySelector('.tech-inspector__label').textContent = item.label;
  dialog.querySelector('.tech-inspector__description').textContent = item.description;
  dialog.querySelector('.tech-inspector__icon').replaceChildren(
    buttons.find(button => button.dataset.techCard === item.id).querySelector('.tech-card__icon > *').cloneNode(true)
  );
  projectHeading.textContent = 'Verified projects using ' + item.name + ' (' + item.projects.length + ')';
  projectList.replaceChildren(...item.projects.map(project => {
    const row = document.createElement('li');
    const hasPreview = document.querySelector('#projects-port:not([hidden])');
    const content = document.createElement(hasPreview ? 'button' : project.liveUrl ? 'a' : 'div');
    content.className = 'tech-project';
    if (hasPreview) {
      content.type = 'button';
      content.addEventListener('click', async () => {
        await dismiss();
        window.dispatchEvent(new CustomEvent('portfolio:project', { detail: project.name }));
      });
    } else if (project.liveUrl) content.href = project.liveUrl;
    const image = new Image(56, 56);
    image.alt = '';
    image.src = project.col1Image1 || placeholder;
    const label = document.createElement('span');
    label.className = 'tech-project__label';
    label.textContent = project.number + (project.role ? ' · ' + project.role : '');
    const title = document.createElement('strong');
    title.textContent = project.name;
    const description = document.createElement('span');
    description.textContent = project.description;
    const text = document.createElement('span');
    text.className = 'tech-project__copy';
    text.append(label, title, description);
    content.append(image, text);
    if (hasPreview || project.liveUrl) {
      const arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↗';
      content.append(arrow);
    }
    row.append(content);
    return row;
  }));
  dialog.scrollTop = 0;
}

function turn(direction) {
  if (closing) return;
  const index = visible.indexOf(current);
  showDetails(visible[(index + direction + visible.length) % visible.length]);
}
function open(button) {
  if (dialog.open) return;
  opener = button;
  showDetails(byId.get(button.dataset.techCard));
  dialog.showModal();
  document.documentElement.classList.add('tech-inspector-open');
  close.focus({ preventScroll: true });
  panel.animate(
    [{ opacity: 0, transform: reduced.matches ? 'none' : 'translateY(18px) scale(.97)' }, { opacity: 1, transform: 'none' }],
    { duration: reduced.matches ? 150 : 250, easing }
  );
}
async function dismiss() {
  if (closing || !dialog.open) return;
  closing = true;
  dialog.classList.add('tech-inspector--closing');
  await panel.animate(
    [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: reduced.matches ? 'none' : 'translateY(12px) scale(.97)' }],
    { duration: reduced.matches ? 150 : 250, easing, fill: 'forwards' }
  ).finished.catch(() => {});
  dialog.close();
  panel.getAnimations().forEach(animation => animation.cancel());
  dialog.classList.remove('tech-inspector--closing');
  document.documentElement.classList.remove('tech-inspector-open');
  closing = false;
  opener?.focus({ preventScroll: true });
}
close.addEventListener('click', dismiss);
dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
let backdropPress = false;
dialog.addEventListener('pointerdown', event => { backdropPress = event.target === dialog; });
dialog.addEventListener('click', event => { if (event.target === dialog && backdropPress) dismiss(); });
dialog.querySelectorAll('[data-tech-step]').forEach(button => {
  button.addEventListener('click', () => turn(Number(button.dataset.techStep)));
});
dialog.addEventListener('keydown', event => {
  if (event.key === 'Tab') {
    const stops = [...dialog.querySelectorAll('button:not(:disabled), a[href]')].filter(node => node.checkVisibility());
    const destination = event.shiftKey && document.activeElement === stops[0] ? stops.at(-1)
      : !event.shiftKey && document.activeElement === stops.at(-1) ? stops[0] : null;
    if (destination) {
      event.preventDefault();
      destination.focus();
    }
    return;
  }
  const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!direction) return;
  event.preventDefault();
  turn(direction);
});
buttons.forEach(button => button.addEventListener('click', () => open(button)));
let activeTab;
let viewAnimations = [];
function animateCards(cards, before = []) {
  viewAnimations.forEach(animation => animation.cancel());
  if (reduced.matches) {
    viewAnimations = [];
    return;
  }
  const after = cards.map(card => card.getBoundingClientRect());
  viewAnimations = cards.flatMap((card, index) => {
    const to = after[index];
    if (to.bottom < 0 || to.top > innerHeight) return [];
    const offset = before[index] ? Math.max(-24, Math.min(24, before[index].top - to.top)) : 12;
    return card.animate([{ opacity: .4, transform: `translateY(${offset}px)` }, { opacity: 1, transform: 'none' }],
      { duration: 240, easing });
  });
}
function selectTab(index, focus = false) {
  for (const [i, tab] of chips.entries()) {
    const selected = i === index;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[i].hidden = !selected;
  }
  const cards = panels[index] ? [...panels[index].querySelectorAll('[data-tech-card]')] : [];
  visible = cards.map(button => byId.get(button.dataset.techCard));
  if (activeTab !== undefined && activeTab !== index) animateCards(cards);
  activeTab = index;
  if (focus) chips[index]?.focus({ preventScroll: true });
}
for (const [index, chip] of chips.entries()) {
  panels[index].setAttribute('role', 'tabpanel');
  panels[index].setAttribute('aria-labelledby', chip.id);
  chip.addEventListener('click', () => selectTab(index));
}
filters.addEventListener('keydown', event => {
  const index = chips.indexOf(event.target);
  const next = {
    ArrowLeft: (index + chips.length - 1) % chips.length,
    ArrowRight: (index + 1) % chips.length,
    Home: 0,
    End: chips.length - 1,
  }[event.key];
  if (next === undefined || index < 0) return;
  event.preventDefault();
  selectTab(next, true);
});
selectTab(0);
const toolbar = section.querySelector('.tech-toolbar');
const viewOptions = [...toolbar.querySelectorAll('[data-tech-view]')];
const smallScreen = matchMedia('(max-width: 639px)');
const viewStorageKey = 'portfolio-tech-view';
let savedView;
try { savedView = sessionStorage.getItem(viewStorageKey); } catch { /* Storage may be unavailable. */ }
if (savedView === 'grid') savedView = 'bento';
if (!viewOptions.some(option => option.dataset.techView === savedView)) savedView = undefined;

function setView(view, remember = false) {
  if (remember) {
    savedView = view;
    try { sessionStorage.setItem(viewStorageKey, view); } catch { /* The current choice still works. */ }
  }
  if (section.dataset.cardLayout === view) return;
  viewAnimations.forEach(animation => animation.cancel());
  const animate = Boolean(section.dataset.cardLayout) && !reduced.matches;
  const cards = animate ? buttons.filter(button => !button.closest('[hidden]')) : [];
  const before = cards.map(card => card.getBoundingClientRect());
  section.dataset.cardLayout = view;
  for (const option of viewOptions) {
    const current = option.dataset.techView === view;
    option.setAttribute('aria-checked', String(current));
    option.tabIndex = current ? 0 : -1;
  }
  animateCards(cards, before);
}
const defaultView = () => smallScreen.matches ? 'list' : 'cards';
setView(savedView || defaultView());
smallScreen.addEventListener('change', () => { if (!savedView) setView(defaultView()); });
for (const [index, option] of viewOptions.entries()) {
  option.addEventListener('click', () => setView(option.dataset.techView, true));
  option.addEventListener('keydown', event => {
    const previous = (index + viewOptions.length - 1) % viewOptions.length;
    const following = (index + 1) % viewOptions.length;
    const next = { ArrowLeft: previous, ArrowRight: following, ArrowUp: previous, ArrowDown: following, Home: 0, End: viewOptions.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    viewOptions[next].focus({ preventScroll: true });
    setView(viewOptions[next].dataset.techView, true);
  });
}
toolbar.hidden = chips.length === 0;

const feature = section.querySelector('.tech-feature');
const stage = feature.querySelector('.tech-stage');
const position = stage.querySelector('.tech-stage__position');
const board = stage.querySelector('.tech-board');
const details = stage.querySelector('.tech-key-detail');
const detailName = details.querySelector('strong');
const detailDescription = details.querySelector('p');
const siteLink = details.querySelector('a');
const siteHint = details.querySelector('.tech-key-detail__hint');
const tip = stage.querySelector('.tech-tip');
const touch = matchMedia('(max-width: 767px), (hover: none), (pointer: coarse)');
const glide = matchMedia('(min-width: 1024px) and (min-height: 720px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
let hovered;
let focused;
let selected;
let active;
let locked = false;

function showKey() {
  const key = hovered || focused || selected;
  if (active !== key) {
    active?.removeAttribute('data-active');
    active = key;
    active?.setAttribute('data-active', '');
    const caps = [...board.children];
    const index = caps.indexOf(active);
    const adjacent = index < 0 ? [] : [
      index - 8, index + 8,
      index % 8 > 0 ? index - 1 : -1,
      index % 8 < 7 ? index + 1 : -1
    ];
    caps.forEach((cap, i) => cap.toggleAttribute('data-neighbor', adjacent.includes(i)));
  }
  details.toggleAttribute('data-visible', locked && Boolean(key));
  if (!locked || !key) {
    siteLink.hidden = true;
    return;
  }
  const item = byId.get(key.dataset.techKey);
  if (detailName.textContent !== item.name) detailName.textContent = item.name;
  const description = item.description;
  siteHint.hidden = touch.matches || !item.url;
  if (detailDescription.textContent !== description) detailDescription.textContent = description;
  siteLink.hidden = !touch.matches || !item.url;
  if (item.url) siteLink.href = item.url;
}

function syncKeyControls() {
  tip.textContent = touch.matches ? 'Tap a key to check my technologies' : 'Hover to check my technologies';
  const current = document.activeElement.closest('[data-tech-key]')?.dataset.techKey;
  for (const key of board.querySelectorAll('[data-tech-key]')) {
    const item = byId.get(key.dataset.techKey);
    if (!item.url || key.matches(touch.matches ? 'button' : 'a')) continue;
    const replacement = document.createElement(touch.matches ? 'button' : 'a');
    replacement.className = key.className;
    replacement.dataset.techKey = item.id;
    replacement.setAttribute('aria-label', item.name);
    if (touch.matches) {
      replacement.type = 'button';
      replacement.setAttribute('aria-controls', details.id);
    }
    replacement.append(...key.childNodes);
    key.replaceWith(replacement);
  }
  hovered = focused = selected = undefined;
  syncKeyAvailability();
  if (current && locked) board.querySelector('[data-tech-key="' + current + '"]').focus({ preventScroll: true });
  showKey();
}
function syncKeyAvailability() {
  for (const key of board.querySelectorAll('[data-tech-key]')) {
    const item = byId.get(key.dataset.techKey);
    key.tabIndex = locked ? 0 : -1;
    if (locked) key.removeAttribute('aria-disabled');
    else key.setAttribute('aria-disabled', 'true');
    if (key.matches('a')) {
      if (locked) {
        key.href = item.url;
        key.target = '_blank';
        key.rel = 'noopener noreferrer';
      } else {
        for (const name of ['href', 'target', 'rel']) key.removeAttribute(name);
      }
    }
  }
}
function setLocked(next) {
  if (next === locked) return;
  locked = next;
  stage.toggleAttribute('data-locked', locked);
  syncKeyAvailability();
  if (!locked) {
    selected = undefined;
    if (position.contains(document.activeElement)) document.activeElement.blur();
  }
  showKey();
}
touch.addEventListener('change', syncKeyControls);
syncKeyControls();

function highlightCategory(category) {
  for (const key of board.querySelectorAll('[data-tech-key]')) {
    key.toggleAttribute('data-category-match', byId.get(key.dataset.techKey).category === category);
  }
}
for (const chip of chips) {
  const preview = () => highlightCategory(Number(chip.dataset.techCategory));
  const clear = () => {
    const current = chips.find(tab => tab.matches(':focus-visible, :hover'));
    highlightCategory(Number(current?.dataset.techCategory));
  };
  chip.addEventListener('focus', preview);
  chip.addEventListener('blur', () => queueMicrotask(clear));
  chip.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') preview(); });
  chip.addEventListener('pointerleave', clear);
}

board.addEventListener('pointerover', event => {
  if (touch.matches || event.pointerType === 'touch') return;
  const key = event.target.closest('[data-tech-key]');
  if (key && key !== hovered) {
    hovered = key;
    showKey();
  }
});
position.addEventListener('pointerleave', () => {
  hovered = undefined;
  showKey();
});
board.addEventListener('focusin', event => {
  hovered = undefined;
  focused = event.target;
  showKey();
});
board.addEventListener('focusout', () => {
  focused = undefined;
  showKey();
});
board.addEventListener('pointerdown', event => {
  if (!locked) event.preventDefault();
});
board.addEventListener('click', event => {
  if (!locked) {
    event.preventDefault();
    return;
  }
  const key = event.target.closest('button[data-tech-key]');
  if (!key) return;
  selected = key;
  showKey();
  if (touch.matches) {
    if (!siteLink.hidden && event.detail === 0) siteLink.focus({ preventScroll: true });
    const block = board.getBoundingClientRect().bottom > innerHeight - 72 ? 'start' : 'nearest';
    details.scrollIntoView({ block, inline: 'nearest', behavior: 'instant' });
  }
});
position.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !active) return;
  event.preventDefault();
  hovered = focused = selected = undefined;
  showKey();
});

const clamp = value => Math.max(0, Math.min(1, value));
let frame;
let stageVisible = false;
function drawGlide() {
  frame = undefined;
  if (!glide.matches) return;
  const bounds = feature.getBoundingClientRect();
  const stageBottom = stage.getBoundingClientRect().bottom;
  const travel = Math.max(0, 96 - bounds.top);
  const progress = clamp((travel - 35) / 245);
  const eased = progress * progress * (3 - 2 * progress);
  const offset = (stage.clientWidth + parseFloat(getComputedStyle(feature).columnGap)) / 4;
  position.style.setProperty('--tech-shift', offset * (1 - eased) + 'px');
  position.style.setProperty('--tech-angle', (-13 + 26 * eased) + 'deg');
  position.style.setProperty('--tech-pitch', (5 + 22 * Math.abs(2 * eased - 1)) + 'deg');
  stage.style.setProperty('--tech-code-shift', clamp((travel - 280) / 165) * -14 + 'px');
  position.style.setProperty('--tech-scale', String(1 - clamp((travel - 305) / 100) * .09));
  feature.style.setProperty('--tech-intro-alpha', String(1 - clamp((travel - 45) / 115)));
  stage.toggleAttribute('data-intro', progress < 1);
  setLocked(progress === 1 && stageBottom > 60);
}
function scheduleGlide() {
  if (glide.matches && stageVisible) frame ??= requestAnimationFrame(drawGlide);
}
function syncGlide() {
  feature.toggleAttribute('data-glide', glide.matches);
  if (glide.matches) drawGlide();
  else {
    stage.removeAttribute('data-intro');
    feature.style.removeProperty('--tech-intro-alpha');
    setLocked(true);
  }
}
glide.addEventListener('change', syncGlide);
addEventListener('resize', scheduleGlide);
addEventListener('scroll', scheduleGlide, { passive: true });
new IntersectionObserver(([entry]) => {
  stageVisible = entry.isIntersecting;
  if (glide.matches && !stageVisible) setLocked(false);
  scheduleGlide();
}, { rootMargin: '120px 0px' }).observe(feature);
syncGlide();
