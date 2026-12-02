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

// Additional panels are generated from the same data so their content is available without JavaScript.
const page = await readFile(index, 'utf8');
const section = `      <!-- highlights:start -->
      <section class="about-section" id="highlights" tabindex="-1" aria-labelledby="highlights-heading">
        <div class="site-container">${sections.join('\n')}
        </div>
      </section>
      <!-- highlights:end -->`;
await writeFile(index, page.replace(/^[ \t]*<!-- highlights:start -->[\s\S]*?<!-- highlights:end -->/m, () => section));