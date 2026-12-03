import { technologies, projects } from '../assets/data/tech-stack.js';

const section = document.querySelector('#tech-stack');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const buttons = [...section.querySelectorAll('[data-tech-card]')];
const filters = section.querySelector('.tech-filters');
const chips = [...filters.querySelectorAll('button')];
const status = section.querySelector('[data-tech-status]');
const byId = new Map(technologies.map(item => [item.id, item]));
let visible = technologies;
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
    <p class="tech-inspector__empty" hidden>No projects are listed for this skill yet.</p>
  </div>`;
document.body.append(dialog);
const panel = dialog.querySelector('.tech-inspector__panel');
const close = dialog.querySelector('[data-tech-close]');
const heading = dialog.querySelector('#tech-inspector-title');
const projectList = dialog.querySelector('.tech-inspector__projects');
const projectHeading = dialog.querySelector('.tech-inspector__projects-title');
const empty = dialog.querySelector('.tech-inspector__empty');
const easing = 'cubic-bezier(.22, 1, .36, 1)';
const placeholder = new URL('../assets/brand/logo-192.png', import.meta.url).href;

function showDetails(item) {
  current = item;
  heading.textContent = item.name;
  dialog.querySelector('.tech-inspector__label').textContent = item.label;
  dialog.querySelector('.tech-inspector__description').textContent = item.description;
  dialog.querySelector('.tech-inspector__icon').replaceChildren(
    section.querySelector('[data-tech-card="' + item.id + '"] svg').cloneNode(true)
  );
  projectHeading.textContent = 'Verified projects using ' + item.name + ' (' + item.projects.length + ')';
  projectHeading.hidden = projectList.hidden = item.projects.length === 0;
  empty.hidden = item.projects.length > 0;
  projectList.replaceChildren(...item.projects.map((name, index) => {
    const project = projects[name];
    const row = document.createElement('li');
    const content = document.createElement(project.url ? 'a' : 'div');
    content.className = 'tech-project';
    if (project.url) content.href = project.url;
    const image = new Image(56, 56);
    image.alt = '';
    image.src = placeholder;
    const label = document.createElement('span');
    label.className = 'tech-project__label';
    label.textContent = String(index + 1).padStart(2, '0') + (project.role ? ' · ' + project.role : '');
    const title = document.createElement('strong');
    title.textContent = name;
    const description = document.createElement('span');
    description.textContent = project.summary;
    const text = document.createElement('span');
    text.className = 'tech-project__copy';
    text.append(label, title, description);
    content.append(image, text);
    if (project.url) {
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
chips.forEach(chip => chip.addEventListener('click', () => {
  chips.forEach(other => other.setAttribute('aria-pressed', String(other === chip)));
  const category = chip.dataset.techFilter;
  visible = technologies.filter(item => category === 'all' || item.category === Number(category));
  const shown = new Set(visible.map(item => item.id));
  buttons.forEach((button, index) => {
    const card = button.parentElement;
    card.hidden = !shown.has(button.dataset.techCard);
    card.getAnimations().forEach(animation => animation.cancel());
    if (!card.hidden && !reduced.matches) card.animate([{ opacity: .25 }, { opacity: 1 }], {
      duration: 300, delay: index % 3 * 50, easing
    });
  });
  status.textContent = visible.length + ' technologies shown';
  chip.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
}));
filters.hidden = false;

const strip = section.querySelector('.tech-marquee');
const track = strip.querySelector('.tech-marquee__track');
const set = track.firstElementChild;
const pause = strip.querySelector('.tech-marquee__pause');
const hover = matchMedia('(hover: hover) and (pointer: fine)');
let motion;
let paused = false;
let hovered = false;
let stripVisible = false;
function playMarquee() {
  if (!motion) return;
  if (paused || hovered || !stripVisible || document.hidden || reduced.matches) motion.pause();
  else motion.play();
}
function sizeMarquee() {
  const width = set.getBoundingClientRect().width;
  motion?.cancel();
  if (reduced.matches || !width) return;
  motion = track.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-' + width + 'px)' }], {
    duration: width / 80 * 1000, iterations: Infinity
  });
  playMarquee();
}
pause.hidden = false;
pause.addEventListener('click', () => {
  paused = !paused;
  pause.setAttribute('aria-pressed', String(paused));
  pause.textContent = paused ? 'Play icons' : 'Pause icons';
  playMarquee();
});
strip.addEventListener('pointerenter', () => { if (hover.matches) { hovered = true; playMarquee(); } });
strip.addEventListener('pointerleave', () => { hovered = false; playMarquee(); });
new IntersectionObserver(([entry]) => { stripVisible = entry.isIntersecting; playMarquee(); }).observe(strip);
new ResizeObserver(sizeMarquee).observe(set);
reduced.addEventListener('change', sizeMarquee);
document.addEventListener('visibilitychange', playMarquee);

const cursor = document.createElement('div');
cursor.className = 'tech-cursor';
cursor.setAttribute('aria-hidden', 'true');
document.body.append(cursor);
let cursorFrame;
window.addEventListener('pointermove', event => {
  if (!hover.matches || reduced.matches || event.pointerType !== 'mouse' || dialog.open || event.target.closest('#tech-port')) {
    cursor.classList.remove('tech-cursor--visible');
    return;
  }
  cancelAnimationFrame(cursorFrame);
  cursorFrame = requestAnimationFrame(() => {
    cursor.style.transform = 'translate(' + event.clientX + 'px, ' + event.clientY + 'px)';
    cursor.classList.add('tech-cursor--visible');
    cursor.classList.toggle('tech-cursor--active', !!event.target.closest('.tech-card, button, a'));
  });
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => cursor.classList.remove('tech-cursor--visible'));
