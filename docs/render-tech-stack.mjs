import { readFile, writeFile } from 'node:fs/promises';
import { categories, technologies } from '../assets/data/tech-stack.js';

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const paths = {
  html: 'M4 3h16l-2 16-6 2-6-2L4 3Zm4 5h8l-.6 7-3.4 1-3.4-1-.2-3H15',
  css: 'M4 3h16l-2 16-6 2-6-2L4 3Zm4 5h8l-1 3H9m6 0-.4 4-2.6 1-2.6-1-.2-2',
  next: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM8 16V8l9 11m-1-11v6',
  tailwind: 'M2 11q3-6 8-2t7 0q2-2 5-1-3 6-8 2T7 10q-2 2-5 1Zm0 5q3-6 8-2t7 0q2-2 5-1-3 6-8 2T7 15q-2 2-5 1Z',
  bootstrap: 'M3 5h18v14H3zM9 8h4q4 0 2 4-1 1-3 1H9m4 0q4 0 2 3-1 1-3 1H9V8',
  react: 'M22 12a10 4 0 1 0-20 0 10 4 0 1 0 20 0ZM17 20.66a10 4 60 1 0-10-17.32 10 4 60 1 0 10 17.32ZM7 20.66a10 4-60 1 0 10-17.32 10 4-60 1 0-10 17.32ZM12 12h.01',
  node: 'm12 2 9 5v10l-9 5-9-5V7Zm0 8v5l-2 1-2-1m6-5h3l1 1m-4 0 4 3-1 2h-3',
  figma: 'M12 3H9a3 3 0 1 0 0 6h3V3Zm0 0h3a3 3 0 0 1 0 6h-3m0 0H9a3 3 0 0 0 0 6h3m0-6v9a3 3 0 1 1-3-3m9-3a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  vercel: 'M12 4 22 20H2Z',
  git: 'm12 2 10 10-10 10L2 12Zm-4 4 8 8m-4-4v7',
  chart: 'M4 3v17h17M8 16v-3m4 3V9m4 7V5m4 11v-5',
  data: 'M3 19h18M5 16l4-5 4 2 6-8m-4 0h4v4',
  security: 'm12 2 8 4v5q0 7-8 11-8-4-8-11V6Zm-3 10 2 2 4-4',
};
const mark = item => paths[item.id]
  ? `<svg class="tech-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${paths[item.id]}"/></svg>`
  : `<span class="tech-mark" aria-hidden="true">${escape(item.mark)}</span>`;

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
              <div class="tech-board-space">
                <div class="tech-board" role="group" aria-label="Technology keys">
                ${keycaps}
                </div>
              </div>
              <div class="tech-key-detail" id="tech-key-detail">
                <div role="status" aria-atomic="true"><strong></strong><p></p></div>
                <a class="btn btn--compact" target="_blank" rel="noopener noreferrer" hidden>Open site <span aria-hidden="true">↗</span></a>
              </div>
            </div>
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
