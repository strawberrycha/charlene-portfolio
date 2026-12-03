import { readFile, writeFile } from 'node:fs/promises';
import { categories, technologies } from '../assets/data/tech-stack.js';

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const marks = {
  html: 'M4 3h16l-2 16-6 2-6-2L4 3Zm4 5h8l-.6 7-3.4 1-3.4-1-.2-3H15',
  css: 'M4 3h16l-2 16-6 2-6-2L4 3Zm4 5h8l-1 3H9m6 0-.4 4-2.6 1-3.2-1-.2-2',
  js: 'M3 3h18v18H3Zm5 12v2l-1 1-2-1m3-6v4m5-1q-3-2 0-3l3 1m-4 5q4 2 4-1l-3-2',
  ts: 'M3 3h18v18H3Zm3 9h7m-3.5 0v6m9-5q-4-3-4 .5l3 2q2 3-3.5 2',
  csharp: 'M12 4 5 8v8l7 4 7-4V8Zm2 5a4 4 0 1 0 0 6m1-5h5m-5 4h5m-3-5-1 6m3-6-1 6',
  next: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM8 16V8l8 10m0-10v6',
  tailwind: 'M2 11q3-6 8-2t7 0q2-2 5-1-3 6-8 2T7 10q-2 2-5 1Zm0 5q3-6 8-2t7 0q2-2 5-1-3 6-8 2t-7 0q-2 2-5 1Z',
  bootstrap: 'M3 5h18v14H3zM9 8h4q4 0 2 4-1 1-3 1H9m4 0q4 0 2 3-1 1-3 1H9V8',
  gsap: 'M2 13h9l-2 7 13-11h-9l2-6Z',
  chart: 'M4 3v17h17M8 16v-3m4 3V9m4 7V5m4 11v-5',
  git: 'm12 2 10 10-10 10L2 12Zm0 6v8m0-6 4 3',
  data: 'M3 19h18M5 16l4-5 4 2 6-8m-4 0h4v4',
  security: 'm12 2 8 4v5q0 7-8 11-8-4-8-11V6Zm-3 10 2 2 4-4',
  video: 'M3 4h18v16H3Zm0 5h18m-14-5 3 5m4-5 3 5m-7 3 5 3-5 3Z'
};
const icon = id => '<svg class="tech-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + marks[id] + '"/></svg>';
const marquee = technologies.map(item => '<span class="tech-marquee__item">' + icon(item.id) + '<span>' + escape(item.name) + '</span></span>').join('');
const chips = [...categories, 'All Tools'].map((label,index) => {
  const all = index === categories.length;
  const count = all ? technologies.length : technologies.filter(card => card.category === index).length;
  return '<button type="button" data-tech-filter="' + (all ? 'all' : index) + '" aria-pressed="' + all + '" aria-controls="tech-cards">' + escape(label) + ' <span>' + count + '</span></button>';
}).join('');
const cards = technologies.map((item,index) =>
  '<li data-scroll-motion="tech-card" style="--tech-delay: ' + index % 3 * 50 + 'ms">' +
  '<button type="button" class="tech-card" data-tech-card="' + item.id + '">' +
  '<span class="tech-card__top"><span class="tech-card__icon">' + icon(item.id) + '</span><span>Inspect ↗</span></span>' +
  '<span class="tech-card__label">' + escape(item.label) + '</span>' +
  '<span class="tech-card__title">' + escape(item.name) + '</span>' +
  '<span class="tech-card__description">' + escape(item.description) + '</span>' +
  '<span class="tech-card__footer"><span>' + escape(item.projects.join(' · ')) + '</span><span>' + item.projects.length + (item.projects.length === 1 ? ' project' : ' projects') + '</span></span></button></li>'
).join('\n          ');
const markup = `      <!-- tech-stack:start -->
      <section class="tech-stack" id="tech-stack" tabindex="-1" aria-labelledby="tech-heading">
        <header class="site-container tech-stack__header" data-scroll-motion="tech-header">
          <p class="about-eyebrow">02 / TECH STACK &amp; ECOSYSTEM</p>
          <div class="tech-stack__heading-row">
            <h2 id="tech-heading">Tools &amp; <em>technologies</em> I build with</h2>
            <p>Browse the tools I use and the projects I’ve built with them.</p>
          </div>
        </header>
        <div class="tech-marquee" data-scroll-motion="tech-marquee" aria-label="Technology icon strip">
          <div class="tech-marquee__clip" aria-hidden="true">
            <div class="tech-marquee__track"><div class="tech-marquee__set">${marquee}</div><div class="tech-marquee__set">${marquee}</div></div>
          </div>
          <button type="button" class="tech-marquee__pause" aria-pressed="false" hidden>Pause icons</button>
        </div>
        <div class="site-container tech-stack__body">
          <div class="tech-filters" role="group" aria-label="Filter technologies" data-scroll-motion="tech-filters" hidden>${chips}</div>
          <p role="status" class="visually-hidden" data-tech-status></p>
          <ul class="tech-grid" id="tech-cards">
          ${cards}
          </ul>
        </div>
      </section>
      <!-- tech-stack:end -->`;
const file = new URL('../index.html', import.meta.url);
const html = await readFile(file, 'utf8');
const region = /^ *<!-- tech-stack:start -->[\s\S]*?<!-- tech-stack:end -->/m;
const placeholder = /^ *<section class="section-placeholder" id="tech-stack"[^\n]*<\/section>/m;
await writeFile(file, html.replace(region.test(html) ? region : placeholder, () => markup));
