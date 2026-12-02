import { readFile, writeFile } from 'node:fs/promises';
import { about } from '../js/data/about.js';

const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const number = value => String(value).padStart(2, '0');
const index = new URL('../index.html', import.meta.url);
const sections = [];

sections.push(`
        <h2 class="about-heading" id="highlights-heading">${escape(about.heading)}</h2>
        <ul class="about-stats">
${about.highlights.map(({ value, title, subtitle }, i) => `          <li class="about-stat">
            <p class="about-eyebrow">${number(i + 1)} · Highlight</p>
            <p class="about-stat__value"${typeof value === 'number' ? ` data-count="${value}"` : ''}>${escape(value ?? '—')}</p>
            <h3>${escape(title)}</h3>
            <p>${escape(subtitle)}</p>
          </li>`).join('\n')}
        </ul>`);

const bends = [7, 21, 12, 24, 8, 20];
const callouts = (items, side, offset) => `          <ul class="about-callouts about-callouts--${side}">
${items.map(([lead, tail], i) => {
  const bend = bends[offset + i];
  return `            <li><p><strong>${escape(lead)}</strong>${escape(tail)}</p>
              <svg viewBox="0 0 54 32" aria-hidden="true" focusable="false"><path pathLength="1" d="M2 17 Q24 ${bend} 50 17 M43 11l7 6-7 6"/></svg></li>`;
}).join('\n')}
          </ul>`;

sections.push(`
        <div class="about-profile">
          <picture class="about-profile__photo">
            <source srcset="./assets/images/cha-2-crop.webp" type="image/webp">
            <img src="./assets/images/cha-2-crop.png" width="900" height="840" loading="lazy" decoding="async" alt="${escape(about.photo.alt)}">
          </picture>
${callouts(about.photo.captions.slice(0, 3), 'left', 0)}
${callouts(about.photo.captions.slice(3), 'right', 3)}
        </div>`);

// Additional panels are generated from the same data so their content is available without JavaScript.
const page = await readFile(index, 'utf8');
const section = `      <!-- highlights:start -->
      <section class="about-section" id="highlights" tabindex="-1" aria-labelledby="highlights-heading">
        <div class="site-container">${sections.join('\n')}
        </div>
      </section>
      <!-- highlights:end -->`;
await writeFile(index, page.replace(/^[ \t]*<!-- highlights:start -->[\s\S]*?<!-- highlights:end -->/m, () => section));