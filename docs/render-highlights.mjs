import { readFile, writeFile } from 'node:fs/promises';
import { about } from '../js/data/about.js';
import { site } from '../js/data/site.js';

const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const number = value => String(value).padStart(2, '0');
const index = new URL('../index.html', import.meta.url);
const sections = [];
const statTargets = ['#education', '#tech-stack', '#projects', '#credentials'];
const block = (index, body) => {
  const [title, description] = about.blocks[index - 1];
  return `
        <div class="about-block"${index === 4 ? '' : ' data-scroll-motion'} aria-labelledby="about-block-${index}">
          <header class="about-block__header"${index === 4 ? ' data-scroll-motion' : ''}>
            <p class="about-eyebrow">01.${index} · ${escape(title)}</p>
            <h3 id="about-block-${index}">${escape(title)}</h3>
            <p>${escape(description)}</p>
          </header>${body}
        </div>`;
};
const [introStart, introEmphasis, introText] = about.intro;
const split = introText.indexOf(' Coming from');
const introLead = escape(introText.slice(0, split)).replace(/data analytics|full-stack web development|application development|cybersecurity/g, word => '<mark class="hl">' + word + '</mark>');
const stickers = [
  ['Data Analytics', 'M4 20h16M7 16v-5m5 5V5m5 11V8'],
  ['Full-Stack', 'm8 6-6 6 6 6m8-12 6 6-6 6'],
  ['App Dev', 'M7 3h10q1 0 1 1v16q0 1-1 1H7q-1 0-1-1V4q0-1 1-1Zm4 15h2'],
  ['Cybersecurity', 'M12 2 4 6v5q0 7 8 11 8-4 8-11V6Zm-3 10 2 2 4-4']
];
sections.push(`
        <header class="about-intro" data-scroll-motion>
          <h2 id="about-heading">${escape(introStart)}<em>${escape(introEmphasis)}</em></h2>
          <div class="about-intro__copy"><p>${introLead}</p><p>${escape(introText.slice(split + 1))}</p></div>
          <ul class="about-stickers">${stickers.map(([label, path]) => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>${label}</li>`).join('')}</ul>
        </header>`);

sections.push(block(1,`
        <ul class="about-stats">
${about.highlights.map(({ value, title, subtitle }, i) => `          <li class="about-stat">
            <p class="about-eyebrow">${number(i + 1)} · Highlight</p>
            <p class="about-stat__value"${typeof value === 'number' ? ` data-count="${value}"` : ''}>${escape(typeof value === 'number' ? number(value) : value)}</p>
            <h4><a href="${statTargets[i]}">${escape(title)}<span class="about-stat__hint" aria-hidden="true">↵ Enter</span></a></h4>
            <p>${escape(subtitle)}</p>
          </li>`).join('\n')}
        </ul>`));


const doodles = [
  'M11 5c-3-4-12 0-8 7l7 8q2 2 4 0l7-8c4-7-5-11-8-7M9 3l3 3 4-5m-8 10v1m8 1v1m-4 2v1',
  'M11 5c-3-4-12 0-8 7l7 8q2 2 4 0l7-8c4-7-5-11-8-7M9 3l3 3 4-5m-8 10v1m8 1v1m-4 2v1',
  'M12 10c-8-12-12 2-4 2-9 6 2 13 4 5 5 9 13-2 6-5 9-7-3-12-6-2Zm0 2v2',
  'M12 20S1 14 3 7q3-7 9 0 6-7 9 0c2 7-9 13-9 13Z',
  'M2 16c8 2 4-15 11-10s2 13 9 5',
  'M2 14q6-12 10 0t10-4',
  'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18',
  'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18',
];
const notes = (items, side, offset) => `
          <ol class="about-callouts about-callouts--${side}" start="${offset + 1}">
${items.map(([lead, tail], i) => `            <li><span class="about-note__number" aria-hidden="true">${number(offset + i + 1)}</span><p><strong>${escape(lead)}</strong>${escape(tail)}</p></li>`).join('\n')}
          </ol>`;

sections.push(block(2, `
        <div class="about-profile">
          <svg class="about-board-defs" aria-hidden="true" focusable="false">
            <defs>
              <mask id="about-torn" maskContentUnits="objectBoundingBox" mask-type="alpha">
                <path d="M0 0H1V.968L.95 .982 .89 .978 .83 .991 .77 .979 .71 .987 .65 .981 .59 .994 .53 .985 .47 .992 .41 .979 .35 .987 .29 .979 .23 .991 .17 .976 .11 .987 .05 .972 0 .982Z"/>
              </mask>
              <filter id="about-pencil" x="-8%" y="-8%" width="116%" height="116%">
                <feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" seed="4" result="grain"/>
                <feDisplacementMap in="SourceGraphic" in2="grain" scale="3" xChannelSelector="R" yChannelSelector="G"/>
              </filter>
            </defs>
          </svg>
          <figure class="about-figure">
            <picture class="about-profile__photo">
              <source srcset="./assets/images/cha-2-crop.webp" type="image/webp">
              <img src="./assets/images/cha-2-crop.png" width="900" height="840" loading="lazy" decoding="async" alt="${escape(about.photo.alt)}">
            </picture>
            <span class="about-pencil-layer" aria-hidden="true"></span>
            <span class="about-hand-anchor" aria-hidden="true"></span>
            <span class="about-tape" aria-hidden="true"></span>
${doodles.map((path, index) => `            <svg class="about-doodle about-doodle--${index + 1}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${index < 2 ? '<path class="about-berry-body" d="M12 6Q3 3 3 11q0 5 7 10 2 2 4 0 7-5 7-10 0-8-9-5Z"/><path class="about-berry-cap" d="M12 7 7 4l4 1 1-3 2 3 4-1-5 3"/><path d="M8 11v1m8-1v1m-4 3v1m-3 1v1m6-1v1"/>' : '<path d="' + path + '"/>'}</svg>`).join('\n')}
            <figcaption>${escape(about.motto)}</figcaption>
          </figure>
${notes(about.photo.captions.slice(0, 3), 'left', 0)}
${notes(about.photo.captions.slice(3), 'right', 3)}
          <p class="about-gaming"><svg viewBox="0 0 32 24" aria-hidden="true" focusable="false"><path d="M9 5h14q4 0 5 5l2 7q1 5-3 4l-6-5H11l-6 5q-4 1-3-4l2-7q1-5 5-5Zm1 4v6m-3-3h6m9-2h.1m3 3h.1"/></svg><span>${escape(about.gaming)}</span></p>
          <div class="about-particle-layer" aria-hidden="true"></div>
          <svg class="about-connectors" aria-hidden="true" focusable="false">
${about.photo.captions.map(() => '            <g><path pathLength="1"/><circle r="5"/></g>').join('\n')}
          </svg>
        </div>`));

const traitIcons = [
  ['M5 4h14v16H5Z', 'm8 8 1 1 2-2m2 1h3', 'm8 12 1 1 2-2m2 1h3', 'm8 16 1 1 2-2m2 1h3'],
  ['M3 9h18v6H3Z', 'M5 12h14'],
  ['m10 3 4 0 .6 2.2 2 .9 2-.8 2.7 2.7-.9 2 .9 2 2.2 .6v3.8l-2.2 .6-.9 2 .9 2-2.7 2.7-2-.9-2 .9-.6 2.2h-4l-.6-2.2-2-.9-2 .9-2.7-2.7.9-2-.9-2-2.2-.6v-3.8l2.2-.6.9-2-.9-2 2.7-2.7 2 .8 2-.9Z', 'M15 13a3 3 0 1 0-6 0 3 3 0 1 0 6 0'],
  ['M3 5h12v8H8l-3 3v-3H3Z', 'M17 9h4v9h-3v3l-4-3h-4v-3']
];
sections.push(block(3, `
          <ul class="about-subcards about-subcards--traits">
${about.traits.map(([title, description], index) => `            <li class="about-subcard" tabindex="0"><svg class="about-trait-icon" viewBox="0 0 24 26" aria-hidden="true">${traitIcons[index].map(path => `<path pathLength="1" d="${path}"/>`).join('')}</svg><h4 class="about-eyebrow">${escape(title)}</h4><p>${escape(description)}</p></li>`).join('\n')}
          </ul>`));
const logo = (await readFile(new URL('../assets/brand/logo.svg', import.meta.url), 'utf8')).trim()
  .replace('<svg ', '<svg aria-hidden="true" focusable="false" ')
  .replaceAll('#FF5C93', 'var(--logo-berry)')
  .replaceAll('#798836', 'var(--logo-leaf)')
  .replaceAll('#FFF5E8', 'var(--logo-seed)');
const badge = `
          <div class="about-id">
            <div class="about-id__hanger" aria-hidden="true">
              <span class="about-id__pin"></span><span class="about-id__strap"></span><span class="about-id__clip"></span><span class="about-id__ring"></span>
            </div>
            <div class="about-id__interaction">
            <div class="about-id__swing">
            <div class="about-id__faces">
            <div class="about-id__card about-id__front" role="group" aria-label="ID card front">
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
              <span class="about-id__reflection" aria-hidden="true"></span>
            </div>
            <div class="about-id__card about-id__back" role="group" aria-label="ID card back" aria-hidden="true" inert>
              <span class="about-id__slot" aria-hidden="true"></span>
              ${logo}
              <p><strong>${escape(about.id.name)}</strong></p>
              <p>BSIT · BICOL UNIVERSITY POLANGUI</p>
              <p>@strawberrycha</p>
              <p><a href="mailto:${site.email}">${escape(site.email)}</a></p>
              <p><a href="tel:${site.phone.tel}">${escape(site.phone.display)}</a></p>
              <div class="about-id__socials">
                <a href="https://github.com/strawberrycha">GitHub</a>
                ${site.linkedIn ? `<a href="${escape(site.linkedIn)}">LinkedIn</a>` : '<span aria-disabled="true">LinkedIn</span>'}
                <a href="https://www.facebook.com/charlene.adille.3">Facebook</a>
              </div>
              <p class="about-id__motto">${escape(about.motto)}</p>
              <span class="about-id__barcode" aria-hidden="true"></span>
            </div>
            </div>
            </div>
            <button class="about-id__flip" type="button" aria-label="Flip portfolio ID card" aria-pressed="false" hidden></button>
            </div>
            <p class="about-id__hint" hidden><span class="about-id__hint-fine">Drag or click pass to flip · @strawberrycha</span><span class="about-id__hint-touch">Tap to flip</span></p>
          </div>`;

const education = about.education.entries;
const graduationCap = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M21.4 10.9a1 1 0 0 0 0-1.8l-8.6-3.9a2 2 0 0 0-1.6 0L2.6 9.1a1 1 0 0 0 0 1.8l8.6 3.9a2 2 0 0 0 1.6 0zM22 10v6M6 12.5V17a6 3 0 0 0 12 0v-4.5"/></svg>';

sections.push(block(4,`
        <div class="about-education">
          <div class="about-education__main">
            <div class="about-education__header" data-scroll-motion="education-controls">
              <p class="about-eyebrow" id="education-heading">Education</p>
              <div class="about-education__chips" role="group" aria-label="Education levels" hidden>
${education.map(({ level }, i) => `                <button type="button" aria-label="${escape(level)}" aria-controls="education-${i + 1}"${i === 0 ? ' aria-current="true"' : ''}>${number(i + 1)}</button>`).join('\n')}
              </div>
              <p class="about-eyebrow">${escape(about.education.range)}</p>
            </div>
            <ol id="education" class="about-education__stack" data-scroll-motion="education-controls" tabindex="-1" aria-labelledby="education-heading">
${education.map(({ level, school, years, title, details }, i) => `              <li class="about-education__card" id="education-${i + 1}" tabindex="-1" style="--card-index: ${i}">
                <div class="about-education__meta">
                  <span class="about-education__tag">${graduationCap} ${escape(level)}</span>
                  <span aria-hidden="true">·</span>
                  <span>${escape(school)}</span>
                  <span class="about-education__years">${escape(years)}</span>
                </div>
                <h4>${escape(title)}</h4>
                <ul>${details.map(detail => `<li>${escape(detail)}</li>`).join('')}</ul>
                <footer><span>${number(i + 1)} / ${number(education.length)}</span></footer>
              </li>`).join('\n')}
            </ol>
            <p class="about-education__wheel-hint" hidden>Scroll inside to flip through</p>
          </div>
${badge}
        </div>`));


// Additional panels are generated from the same data so their content is available without JavaScript.
const page = await readFile(index, 'utf8');
const section = `      <!-- highlights:start -->
      <section class="about-section" id="about" tabindex="-1" aria-labelledby="about-heading">
        <div class="site-container">
        <p class="about-heading" data-scroll-motion>${escape(about.heading)}</p>${sections.join('\n')}
        </div>
      </section>
      <!-- highlights:end -->`;
await writeFile(index, page.replace(/^[ \t]*<!-- highlights:start -->[\s\S]*?<!-- highlights:end -->/m, () => section));

