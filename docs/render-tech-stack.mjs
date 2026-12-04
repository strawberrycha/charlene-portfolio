import { readFile, writeFile } from 'node:fs/promises';
import { categories, technologies } from '../assets/data/tech-stack.js';
import { techLogos } from './tech-logos.mjs';

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const genericMarks = {
  data: 'M3 19h18M5 16l4-5 4 2 6-8m-4 0h4v4',
  security: 'm12 2 8 4v5q0 7-8 11-8-4-8-11V6Zm-3 10 2 2 4-4',
};
function mark(item) {
  const path = genericMarks[item.id];
  const logo = techLogos[item.id];
  if (!path && !logo) throw new Error('Missing tech logo: ' + item.id);
  const [viewBox, shapes] = logo || ['0 0 24 24', '<path d="' + path + '"/>'];
  return '<svg class="tech-icon' + (logo ? ' tech-icon--brand' : '') + '" viewBox="' + viewBox +
    '" aria-hidden="true" focusable="false">' + shapes + '</svg>';
}

const key = item => {
  const attrs = `class="tech-key" data-tech-key="${item.id}" aria-label="${escape(item.name)}"`;
  const face = `<span class="tech-key__face">${mark(item)}</span>`;
  return item.url
    ? `<a ${attrs} href="${escape(item.url)}" target="_blank" rel="noopener noreferrer">${face}</a>`
    : `<button ${attrs} type="button">${face}</button>`;
};
const keycaps = [
  ...technologies.map(key),
  ...Array(5).fill('<span class="tech-key tech-key--blank" aria-hidden="true"><span class="tech-key__face"></span></span>'),
].join('\n                ');
const chips = categories.map((label, index) =>
  `<button id="tech-tab-${index}" type="button" role="tab" aria-selected="false" aria-controls="tech-panel-${index}">${escape(label)}</button>`
).join('');
const panels = categories.map((label, category) => {
  const cards = technologies.filter(item => item.category === category).map((item, index) =>
    `<li data-scroll-motion="tech-card" style="--tech-delay: ${index % 3 * 50}ms">
                <button type="button" class="tech-card" data-tech-card="${item.id}">
                  <span class="tech-card__top"><span class="tech-card__icon">${mark(item)}</span><span>Inspect ↗</span></span>
                  <span class="tech-card__label">${escape(item.label)}</span>
                  <span class="tech-card__title">${escape(item.name)}</span>
                  <span class="tech-card__description">${escape(item.description)}</span>
                  <span class="tech-card__footer"><span>${escape(item.projects.map(project => project.name).join(' · '))}</span><span>${item.projects.length} ${item.projects.length === 1 ? 'project' : 'projects'}</span></span>
                </button>
              </li>`
  ).join('\n              ');
  return `<div id="tech-panel-${category}" class="tech-stack__panel">
            <h3 class="tech-stack__fallback-title">${escape(label)}</h3>
            <ul class="tech-grid">
              ${cards}
            </ul>
          </div>`;
}).join('\n          ');

const markup = `      <!-- tech-stack:start -->
      <section class="tech-stack" id="tech-stack" tabindex="-1" aria-labelledby="tech-heading">
        <div class="site-container tech-feature">
          <header class="tech-stack__heading-row" data-scroll-motion="tech-header">
            <p class="about-eyebrow">02 / TECH STACK &amp; ECOSYSTEM</p>
            <h2 id="tech-heading">Tools &amp; <em>technologies</em> I build with</h2>
            <p>Explore the tools I use and the projects I've built with them.</p>
          </header>
          <div class="tech-stage">
            <div class="tech-stage__position">
              <div class="tech-key-detail" id="tech-key-detail">
                <div role="status" aria-atomic="true"><strong></strong><p></p></div>
                <span class="tech-key-detail__hint" hidden>Open official site ↗</span>
                <a target="_blank" rel="noopener noreferrer" hidden>Open site <span aria-hidden="true">↗</span></a>
              </div>
              <div class="tech-board-space">
                <div class="tech-board" role="group" aria-label="Technology keys">
                ${keycaps}
                </div>
              </div>
              <p class="tech-tip">Hover to check my technologies</p>
            </div>
            <div class="tech-code" aria-hidden="true"><span>&lt;Cha /&gt;</span><span>const hello = "world";</span><span>git commit -m "strawberry"</span><span>npm run cute</span><span>SELECT * FROM skills;</span><span>{ }</span><span>&lt;/&gt;</span><span>print("hi")</span></div>
          </div>
        </div>
        <div class="site-container tech-stack__body">
          <div class="tech-filters" role="tablist" aria-label="Technology categories" data-scroll-motion="tech-filters" hidden>${chips}</div>
          ${panels}
        </div>
      </section>
      <!-- tech-stack:end -->`;

const file = new URL('../index.html', import.meta.url);
const html = await readFile(file, 'utf8');
const region = /^ *<!-- tech-stack:start -->[\s\S]*?<!-- tech-stack:end -->/m;
if (!region.test(html)) throw new Error('Tech Stack region is missing');
await writeFile(file, html.replace(region, () => markup.replaceAll('\n', html.includes('\r\n') ? '\r\n' : '\n'))
  .replace(/data-count="\d+"(?=>\d+<\/p>\s*<h4><a href="#tech-stack")>\d+/, `data-count="${technologies.length}">${technologies.length}`));
