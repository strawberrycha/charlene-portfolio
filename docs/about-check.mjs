import assert from 'node:assert/strict';
import { resolve } from 'node:path';

const names = ['Home', 'About', 'Tech Stack', 'Projects', 'Gallery', 'Credentials'];
const ids = ['home', 'about', 'tech-stack', 'projects', 'gallery', 'credentials'];
const anchors = [[.46, .10], [.52, .52], [.60, .86], [.60, .24], [.74, .40], [.50, .70]];
const shotStyle = ' .site-nav, .keyboard-launcher, .keyboard-status, .keyboard-skip, .site-skip, .back-to-top, .hero__playback, .scroll-progress { visibility: hidden; }';

async function shot(target, output, name, style = shotStyle) {
  if (output) await target.screenshot({ path: resolve(output, 'about-' + name + '.png'), scale: 'css', style });
}

export async function checkAbout(page, sizes, theme, output) {
  const section = page.locator('#about');
  const nav = page.locator('.site-nav__links');
  assert.deepEqual(await nav.locator('[data-nav-section] .site-nav__label').allTextContents(), names);
  assert.deepEqual(await nav.locator('[data-nav-section] .site-nav__index').allTextContents(), ['', '01', '02', '03', '04', '05']);
  assert.match(await nav.locator('[data-resume-open]').first().textContent(), /Resume/i);
  assert.deepEqual(await page.evaluate(ids => [...document.querySelectorAll('section[id]')].map(node => node.id).filter(id => ids.includes(id)), ids), ids);
  await page.evaluate(() => { location.hash = 'highlights'; });
  await page.waitForURL('**/#about');
  await page.reload();
  await page.locator('.loader').waitFor({ state: 'detached' });
  await page.waitForFunction(() => scrollY === 0 && !location.hash);
  assert.doesNotMatch(await page.locator('body').textContent(), /aspiring/i);
  assert.equal(await section.getByRole('heading', { name: 'Leadership & involvement' }).count(), 0);
  assert.equal(await section.getByText('4TH YEAR BSIT', { exact: true }).count(), 1);
  assert.equal(await page.evaluate(() => {
    const targets = [window, document, ...document.querySelectorAll('*')];
    return targets.every(target => ['wheel', 'touchmove'].every(type =>
      target.dispatchEvent(new Event(type, { bubbles: true, cancelable: true }))));
  }), true, 'Wheel and touch move remain uncanceled');
  assert.deepEqual(await section.locator('.about-stat__value').allTextContents(), ['4th Yr', '12', '10', '07']);
  assert.equal(await section.locator('.about-education__header > p:last-child').textContent(), '2011 — 2027');
  assert.doesNotMatch((await section.textContent()).replace('2011 — 2027',''), /[—\[\]]/u);

  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    const board = section.locator('.about-profile');
    if (width >= 768) await board.locator('.about-connectors path').first().waitFor({ state: 'attached' });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const errors = await section.evaluate((node, { width, anchors }) => {
      const issues = [];
      const all = selector => [...node.querySelectorAll(selector)];
      const box = element => element.getBoundingClientRect();
      const board = box(node.querySelector('.about-profile'));
      const figure = box(node.querySelector('.about-profile__photo'));
      if (document.scrollingElement.scrollWidth > innerWidth) issues.push('horizontal overflow');
      const notes = all('.about-callouts li');
      if (notes.length !== 6) issues.push('note count');
      notes.forEach((note, index) => {
        const bounds = box(note);
        const caption = note.querySelector('p');
        if (bounds.left < -1 || bounds.right > innerWidth + 1) issues.push('note overflow ' + index);
        if (getComputedStyle(caption).textWrapStyle !== 'balance') issues.push('note wrapping ' + index);
        if ([1024, 1280, 1920].includes(width)) {
          const walker = document.createTreeWalker(caption, NodeFilter.SHOW_TEXT);
          const lines = new Map();
          while (walker.nextNode()) {
            const text = walker.currentNode;
            for (const word of text.data.matchAll(/\S+/g)) {
              const range = new Range();
              range.setStart(text, word.index);
              range.setEnd(text, word.index + word[0].length);
              const y = range.getBoundingClientRect().top;
              lines.set(y, (lines.get(y) ?? 0) + 1);
            }
          }
          if (lines.size > 1 && lines.get(Math.max(...lines.keys())) < 2) issues.push('orphan ' + index);
        }
        if ([1280, 1920].includes(width)) {
          const edge = index < 3 ? bounds.right : bounds.left;
          const gap = index < 3 ? figure.left - edge : edge - figure.right;
          if (gap < 23.9) issues.push('note gap ' + index);
          const path = all('.about-connectors path')[index];
          const start = path.getPointAtLength(0);
          const end = path.getPointAtLength(path.getTotalLength());
          const [x, y] = anchors[index];
          if (Math.hypot(start.x - edge + board.left, start.y - bounds.top - bounds.height / 2 + board.top) > 12) issues.push('start ' + index);
          if (Math.hypot(end.x - figure.left - figure.width * x + board.left, end.y - figure.top - figure.height * y + board.top) > 4) issues.push('end ' + index);
        }
      });
      if ([1280, 1920].includes(width)) {
        const paths = all('.about-connectors path').map(path => {
          const length = path.getTotalLength();
          return Array.from({ length: 41 }, (_, index) => path.getPointAtLength(length * index / 40));
        });
        const cross = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
        paths.forEach((path, i) => paths.slice(i + 1).forEach((other, j) => {
          const overlap = path.slice(1).some((b, k) => other.slice(1).some((d, l) => {
            const a = path[k], c = other[l];
            return cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0;
          }));
          if (overlap) issues.push('crossing ' + (i + 1) + '/' + (j + i + 2));
        }));
      }
      if ((getComputedStyle(node.querySelector('.about-connectors')).display === 'none') !== (width < 768)) issues.push('connector visibility');
      if (all('.about-connectors path').some(path => Number.parseFloat(getComputedStyle(path).strokeDashoffset) !== 0)) issues.push('reduced motion connectors');
      if (all('.about-stat, .about-education__card, .about-id__swing').some(card => getComputedStyle(card).transform !== 'none' || getComputedStyle(card).filter !== 'none')) issues.push('reduced motion transform');
      if (all('.about-education__chips button').some(button => box(button).width < 44 || box(button).height < 44)) issues.push('chip target');
      return issues;
    }, { width, anchors });
    assert.deepEqual(errors, [], theme + ' ' + width + ' About checks');
    console.log('About ' + theme + ' ' + width + '×' + height + ' PASS');

    if (width === 1920 || (theme === 'dark' && [360, 320].includes(width))) {
      await section.locator('img').evaluateAll(images => Promise.all(images.map(img => { img.loading = "eager"; return img.decode(); })));
      const key = theme + '-' + width + 'x' + height;
      for (const [selector, label] of [['.about-profile','photo'], ['.about-education__main','education'], ['.about-id','id-front']]) {
        await shot(section.locator(selector), output, key + '-' + label);
      }
      const middle = section.locator('.about-block').nth(2);
      await shot(middle, output, key + '-traits');
      const flip = section.getByRole('button', { name: 'Flip portfolio ID card' });
      assert.equal(await flip.evaluate(button => getComputedStyle(button).touchAction), 'pan-y');
      await flip.focus();
      await page.keyboard.press('Enter');
      assert.equal(await flip.getAttribute('aria-pressed'), 'true');
      await shot(section.locator('.about-id'), output, key + '-id-back');
      await page.keyboard.press('Space');
      assert.equal(await flip.getAttribute('aria-pressed'), 'false');
      if (width === 1920) {
        await section.evaluate(node => node.scrollIntoView({ block: 'start', behavior: 'instant' }));
        await shot(page, output, key + '-intro-and-nav', shotStyle.replace('.site-nav, ', ''));
        await page.setViewportSize({ width: 900, height });
        await page.locator('[data-menu-toggle]').click();
        assert.deepEqual(await page.locator('#portfolio-menu [data-nav-section] .site-nav__label').allTextContents(), names);
        await shot(page.locator('.site-drawer__panel'), output, theme + '-drawer-900x' + height, '');
        await page.keyboard.press('Escape');
        await page.locator('#portfolio-menu').waitFor({ state: 'hidden' });
      }
    }
  }
  if (sizes.some(([width]) => width === 320)) {
    const flip = section.getByRole('button', { name: 'Flip portfolio ID card' });
    await page.setViewportSize({ width: 360, height: 800 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    assert.equal(await section.locator('#education').evaluate(node =>
      node.dispatchEvent(new WheelEvent('wheel', { deltaY: 100, cancelable: true, bubbles: true }))), true);
    const chip = section.getByRole('group', { name: 'Education levels' }).getByRole('button').last();
    await chip.tap();
    await page.waitForFunction(() => document.querySelector('#education-4').getBoundingClientRect().top <= 186);
    assert.equal(await chip.getAttribute('aria-current'), 'true');
    assert.equal(await page.locator('#education-4').evaluate(card => getComputedStyle(card).position), 'sticky');
    await flip.tap();
    await page.waitForFunction(() => document.querySelector('.about-id').hasAttribute('data-flipped'));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await flip.getAttribute('aria-pressed'), 'true');
    await flip.tap();
    assert.equal(await flip.getAttribute('aria-pressed'), 'false');
  }
}

export async function checkStickyAbout(page, output, theme) {
  await page.setViewportSize({ width: 1920, height: 970 });
  for (const [index, id] of ids.entries()) {
    await page.keyboard.press('Alt+' + index);
    await page.waitForURL('**/#' + id);
  }
  await page.reload();
  await page.locator('.loader').waitFor({ state: 'detached' });
  await page.waitForFunction(() => scrollY === 0 && !location.hash);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.querySelector('#about').classList.contains('section-motion-pending'));
  assert.equal(await page.locator('#about').evaluate(node => getComputedStyle(node).opacity), '0');
  await page.locator('.loader').waitFor({ state: 'detached' });
  await page.locator('#about').evaluate(node => node.scrollIntoView({ behavior: 'instant' }));
  await page.waitForFunction(() => {
    const style = getComputedStyle(document.querySelector('#about'));
    return style.opacity === '1' && style.transform === 'none' && style.filter === 'none';
  });
  const stack = page.getByRole('group', { name: 'Education', exact: true });
  const chips = page.getByRole('group', { name: 'Education levels' }).getByRole('button');
  await stack.scrollIntoViewIfNeeded();
  const wheel = delta => stack.evaluate((node, deltaY) =>
    node.dispatchEvent(new WheelEvent('wheel', { deltaY, cancelable: true, bubbles: true })), delta);
  assert.equal(await wheel(-100), true);
  await shot(page, output, theme + '-stack-1');
  assert.equal(await wheel(100), false);
  assert.equal(await chips.nth(1).getAttribute('aria-current'), 'true');
  assert.equal(await wheel(100), false);
  assert.equal(await chips.nth(1).getAttribute('aria-current'), 'true');
  assert.equal(await page.evaluate(() => document.body.dispatchEvent(new WheelEvent('wheel', { deltaY: 100, cancelable: true, bubbles: true }))), true);
  await stack.focus();
  await page.keyboard.press('PageDown');
  assert.equal(await chips.nth(2).getAttribute('aria-current'), 'true');
  await chips.nth(2).focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await chips.nth(3).getAttribute('aria-current'), 'true');
  assert.equal(await wheel(100), true);
  await page.waitForFunction(() => {
    const cards = [...document.querySelectorAll('.about-education__card')];
    const tops = cards.map(card => card.getBoundingClientRect().top);
    return tops.every((top, i) => !i || Math.abs(top - tops[i-1] - 24) <= 2);
  });
  const [scale, shade] = await page.locator('#education-1').evaluate(card => [
    new DOMMatrix(getComputedStyle(card).transform).a, Number(getComputedStyle(card, '::after').opacity)
  ]);
  assert.ok(scale < 1 && scale >= .84 && shade > 0 && shade <= .2);
  await shot(page, output, theme + '-stack-4');
  const flip = page.getByRole('button', { name: 'Flip portfolio ID card' });
  await flip.scrollIntoViewIfNeeded();
  const box = await flip.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 85, y, { steps: 8 });
  await page.waitForFunction(() => {
    const card = document.querySelector('.about-id__swing');
    return Math.abs(new DOMMatrix(getComputedStyle(card).transform).b) > .08;
  }, null, { timeout: 3000 });
  await page.mouse.up();
  assert.equal(await flip.getAttribute('aria-pressed'), 'false');
  await page.waitForFunction(() => {
    const card = document.querySelector('.about-id__swing');
    return Math.abs(new DOMMatrix(getComputedStyle(card).transform).b) < .025;
  }, null, { timeout: 3000 });
  console.log('About ' + theme + ' section reveal, keyboard order, wheel limits, 24px box offsets and ID spring drag PASS');
}
