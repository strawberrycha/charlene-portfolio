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
  const attrs = `class="tech-key" data-tech-key="${item.id}" aria-label="${escape(item.name)}" tabindex="-1"`;
  const face = `<span class="tech-key__face">${mark(item)}</span>`;
  return item.url
    ? `<a ${attrs}>${face}</a>`
    : `<button ${attrs} type="button">${face}</button>`;
};
const keyboardTechnologies = technologies.filter(item => item.id !== 'data');
const keyboardCategoryCount = new Set(keyboardTechnologies.map(item => item.category)).size;
const keycaps = [
  ...keyboardTechnologies.map(key),
  ...Array(2).fill('<span class="tech-key tech-key--blank" aria-hidden="true"><span class="tech-key__face"></span></span>'),
].join('\n                ');
const provenCategories = categories.map((label, index) => ({
  label, index, items: technologies.filter(item => item.category === index && item.projects.length > 0),
})).filter(category => category.items.length > 0);
const chips = provenCategories.map(({ label, index, items }) =>
  `<button id="tech-tab-${index}" type="button" role="tab" aria-selected="false" data-tech-category="${index}" aria-controls="tech-panel-${index}">${escape(label)} <span class="tech-tab-count">${items.length}</span></button>`
).join('');
const panels = provenCategories.map(({ label, index: category, items }) => {
  const cards = items.map((item, index) =>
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
            <div class="tech-intro-meta"><span>${keyboardTechnologies.length} technologies · ${keyboardCategoryCount} categories</span><span>Scroll to explore <span aria-hidden="true">↓</span></span></div>
          </header>
          <div class="tech-stage" data-scroll-motion="tech-header">
            <div class="tech-stage__position">
              <div class="tech-key-detail" id="tech-key-detail">
                <div role="status" aria-atomic="true"><strong></strong><p></p></div>
                <span class="tech-key-detail__hint" hidden>Open official site ↗</span>
                <a target="_blank" rel="noopener noreferrer" hidden>Open site <span aria-hidden="true">↗</span></a>
              </div>
              <div class="tech-board-space">
                <div class="tech-intro-field" aria-hidden="true"></div>
                <div class="tech-board" role="group" aria-label="Technology keys">
                ${keycaps}
                </div>
              </div>
              <p class="tech-tip">Hover to check my technologies</p>
              <div class="tech-intro-code" aria-hidden="true"><span>&lt;Cha /&gt;</span><span>const stack = [];</span><span>git status</span><span>npm run build</span></div>
            </div>
            <div class="tech-code" aria-hidden="true"><span>&lt;Cha /&gt;</span><span>const hello = "world";</span><span>git commit -m "strawberry"</span><span>npm run cute</span><span>SELECT * FROM skills;</span><span>{ }</span><span>&lt;/&gt;</span><span>print("hi")</span></div>
          </div>
        </div>
        <div class="site-container tech-stack__body">
          <div class="tech-toolbar" data-scroll-motion="tech-filters" hidden>
            <div class="tech-filters" role="tablist" aria-label="Technology categories">${chips}</div>
            <div class="tech-view" role="radiogroup" aria-label="Technology card layout">
              <button type="button" role="radio" aria-checked="false" data-tech-view="cards"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z"/></svg><span>Cards</span></button>
              <button type="button" role="radio" aria-checked="false" data-tech-view="bento"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2h7v5H2zM12 2h2v5h-2zM2 10h4v4H2zM9 10h5v4H9z"/></svg><span>Bento</span></button>
              <button type="button" role="radio" aria-checked="false" data-tech-view="list"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3h2m3 0h7M2 8h2m3 0h7M2 13h2m3 0h7"/></svg><span>List</span></button>
            </div>
          </div>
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
