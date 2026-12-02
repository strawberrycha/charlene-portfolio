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
            <p class="about-stat__value"${typeof value === 'number' ? ` data-count="${value}"` : ''}>${escape(typeof value === 'number' ? number(value) : value)}</p>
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

const logo = (await readFile(new URL('../assets/brand/logo.svg', import.meta.url), 'utf8')).trim()
  .replace('<svg ', '<svg aria-hidden="true" focusable="false" ')
  .replaceAll('#FF5C93', 'var(--logo-berry)')
  .replaceAll('#798836', 'var(--logo-leaf)')
  .replaceAll('#FFF5E8', 'var(--logo-seed)');
const badge = `
          <div class="about-id">
            <div class="about-id__hanger" aria-hidden="true">
              <span class="about-id__strap"></span><span class="about-id__clip"></span>
            </div>
            <div class="about-id__card">
              <span class="about-id__slot" aria-hidden="true"></span>
              ${logo}
              <picture>
                <source srcset="./assets/images/cha-uniform-id.webp" type="image/webp">
                <img src="./assets/images/cha-uniform-id.png" width="480" height="644" loading="lazy" decoding="async" alt="${escape(about.id.alt)}">
              </picture>
              <p><strong>${escape(about.id.name)}</strong></p>
              <p>${escape(about.id.program)}</p>
              <p>${escape(about.id.year)}</p>
              <span class="about-id__barcode" aria-hidden="true"></span>
            </div>
          </div>`;

const education = about.education.entries;
const graduationCap = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M21.4 10.9a1 1 0 0 0 0-1.8l-8.6-3.9a2 2 0 0 0-1.6 0L2.6 9.1a1 1 0 0 0 0 1.8l8.6 3.9a2 2 0 0 0 1.6 0zM22 10v6M6 12.5V17a6 3 0 0 0 12 0v-4.5"/></svg>';

sections.push(`
        <div class="about-education">
          <div class="about-education__main">
            <div class="about-education__header">
              <h3 class="about-eyebrow" id="education-heading">Education</h3>
              <div class="about-education__chips" role="group" aria-label="Education levels" hidden>
${education.map(({ level }, i) => `                <button type="button" aria-label="${escape(level)}" aria-controls="education-${i + 1}"${i === 0 ? ' aria-current="true"' : ''}>${number(i + 1)}</button>`).join('\n')}
              </div>
              <p class="about-eyebrow">${escape(about.education.range)}</p>
            </div>
            <ol class="about-education__stack" aria-labelledby="education-heading">
${education.map(({ level, school, years, title, details }, i) => `              <li class="about-education__card" id="education-${i + 1}" tabindex="-1" style="--card-index: ${i}">
                <div class="about-education__meta">
                  <span class="about-education__tag">${graduationCap} ${escape(level)}</span>
                  <span aria-hidden="true">·</span>
                  <span>${escape(school)}</span>
                  <span class="about-education__years">${escape(years)}</span>
                </div>
                <h4>${escape(title)}</h4>
                <ul>${details.map(detail => `<li>${escape(detail)}</li>`).join('')}</ul>
                <footer><span>${number(i + 1)} / ${number(education.length)}</span>${i + 1 < education.length ? ' <span class="about-education__hint">Scroll to stack</span>' : ''}</footer>
              </li>`).join('\n')}
            </ol>
          </div>
${badge}
        </div>`);

// Additional panels are generated from the same data so their content is available without JavaScript.
const page = await readFile(index, 'utf8');
const section = `      <!-- highlights:start -->
      <section class="about-section" id="about" tabindex="-1" aria-labelledby="highlights-heading">
        <div class="site-container">${sections.join('\n')}
        </div>
      </section>
      <!-- highlights:end -->`;
await writeFile(index, page.replace(/^[ \t]*<!-- highlights:start -->[\s\S]*?<!-- highlights:end -->/m, () => section));