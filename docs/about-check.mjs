import assert from 'node:assert/strict';
import { resolve } from 'node:path';

const names = ['Home', 'About', 'Tech Stack', 'Projects', 'Gallery', 'Credentials'];
const ids = ['home', 'about', 'tech-stack', 'projects', 'gallery', 'credentials'];
const anchors = [.10, .52, .86, .24, .40, .70];
const shotStyle = ' .site-nav, .keyboard-launcher, .keyboard-status, .keyboard-skip, .site-skip, .back-to-top, .hero__playback, .scroll-progress { visibility: hidden; }';

async function shot(target, output, name, style = shotStyle) {
  if (output) await target.screenshot({ path: resolve(output, 'about-' + name + '.png'), scale: 'css', style });
}

export async function checkAbout(page, sizes, theme, output) {
  const section = page.locator('#about');
  assert.equal(await page.locator('[data-hero-beam]').count(), 1);
  assert.equal(await page.locator('.section-break__core').count(), 6);
  assert.equal(await page.locator('.section-break__beam').count(), 1);
  assert.equal(await page.locator('.section-break .section-break__beam').count(), 0);
  const nav = page.locator('.site-nav__links');
  assert.deepEqual(await page.locator('.section-break__label').allTextContents(), ['01 · ABOUT', '02 · STACK', '03 · PROJECTS', '04 · GALLERY', '05 · CREDENTIALS', '06 · RESUME']);
  const { about } = await import('../js/data/about.js');
  assert.equal((await section.locator('.about-intro__copy p').allTextContents()).join(' '), about.intro[2]);
  assert.equal(await section.locator('mark.hl').count(), 4);
  assert.equal(await section.locator('.about-stickers li').count(), 4);
  assert.equal(await section.locator('.about-trait-icon').count(), 4);
  assert.equal(await section.locator('.about-id__pin').count(), 1);
  assert.equal(await section.getByText('BICOL UNIVERSITY POLANGUI', { exact: true }).count(), 1);
  assert.doesNotMatch(await section.textContent(), /Next: Tech Stack|See Projects|View Resume/);
  for (const selector of ['meta[name=description]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
    assert.equal(await page.locator(selector).getAttribute('content'), 'Portfolio of Charlene Mae Tibor Adille, a BSIT student at Bicol University Polangui learning IT by building it.');
  }
  await page.evaluate(() => document.fonts.load('600 20px Caveat'));
  assert.equal(await page.evaluate(() => document.fonts.check('600 20px Caveat')), true);
  assert.match(await section.locator('figcaption').evaluate(node => getComputedStyle(node).fontFamily), /^Caveat/);
  assert.equal(await section.locator('.about-gaming').textContent(), about.gaming);
  assert.match(await section.locator('.about-callouts li').nth(3).textContent(), /I\u00a0edit.*I\u00a0cover/);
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
  assert.deepEqual(await section.locator('.about-stat__value').allTextContents(), ['4th Yr', String(about.highlights[1].value), '10', '07']);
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
      const headline = box(node.querySelector('#about-heading'));
      const copy = box(node.querySelector('.about-intro__copy'));
      const motto = box(node.querySelector('figcaption'));
      const gaming = box(node.querySelector('.about-gaming'));
      if (Math.abs((gaming.left + gaming.right - figure.left - figure.right) / 2) > 8 || gaming.top < motto.bottom) issues.push('caption position');
      if (width >= 1024 && parseFloat(getComputedStyle(node).paddingTop) < 96) issues.push('section padding');
      for (const sticker of all('.about-stickers li')) {
        const chip = box(sticker);
        if (width >= 1024 ? Math.max(headline.left - chip.right, chip.left - headline.right) < 24 : chip.top < copy.bottom) issues.push('sticker clearance');
      }
      if (all('.about-trait-icon path').some(path => Number.parseFloat(getComputedStyle(path).strokeDashoffset) !== 0)) issues.push('trait icon');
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
          const y = anchors[index];
          if (Math.hypot(start.x - edge + board.left, start.y - bounds.top - bounds.height / 2 + board.top) > 12) issues.push('start ' + index);
          if (Math.abs(end.y - figure.top - figure.height * y + board.top) > 4) issues.push('end ' + index);
          if (getComputedStyle(all('.about-connectors circle')[index]).fill !== 'none') issues.push('marker is filled ' + index);
          for (let step = 0; step <= 100; step++) {
            const point = path.getPointAtLength(path.getTotalLength() * step / 100);
            const x = (point.x + board.left - figure.left) / figure.width;
            const y = (point.y + board.top - figure.top) / figure.height;
            if (x >= .40 && x <= .62 && y >= .14 && y <= .30) issues.push('face ' + index);
          }
        }
      });
      if ([1280, 1920].includes(width)) {
        const paths = all('.about-connectors path').map(path => {
          const length = path.getTotalLength();
          return Array.from({ length: 41 }, (_, index) => path.getPointAtLength(length * index / 40));
        });
        const doodles = all('.about-doodle');
        for (const doodle of doodles) {
          const bounds = box(doodle);
          if (getComputedStyle(doodle).visibility === 'hidden') { issues.push('hidden doodle'); continue; }
          if (paths.flat().some(point => point.x >= bounds.left - board.left - 12 && point.x <= bounds.right - board.left + 12 &&
            point.y >= bounds.top - board.top - 12 && point.y <= bounds.bottom - board.top + 12)) issues.push('doodle clearance');
        }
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
    assert.equal(await board.evaluate(node => {
      node.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      return node.querySelectorAll('.about-particle, .about-ripple').length;
    }), 0);
    console.log('About ' + theme + ' ' + width + '×' + height + ' PASS');

    if (width === 1920 || (theme === 'dark' && [360, 320].includes(width))) {
      await section.locator('img').evaluateAll(images => Promise.all(images.map(img => { img.loading = "eager"; return img.decode(); })));
      const key = theme + '-' + width + 'x' + height;
      for (const [selector, label] of [['.about-intro','intro'], ['.about-profile','photo'], ['.about-education__main','education'], ['.about-id','id-front']]) {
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
        await page.locator('.section-break').first().evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await shot(page, output, key + '-divider', '');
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
    await chip.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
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
    const divider = page.locator('.section-break').first();
    for (const width of [320, 360, 767, 768]) {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await divider.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.waitForFunction(() => getComputedStyle(document.querySelector('.section-break__row')).opacity === '1');
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await page.waitForFunction(() => {
        const style = getComputedStyle(document.querySelector('.section-break__row'));
        return style.opacity === '0' && style.filter === 'blur(10px)';
      });
      assert.ok(await page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth));
      await page.emulateMedia({ reducedMotion: 'reduce' });
      assert.deepEqual(await divider.evaluate(node => {
        const style = getComputedStyle(node.querySelector('.section-break__row'));
        return [style.translate, style.filter];
      }), ['none', 'none']);
    }
  }
}

export async function checkAboutInteractions(page, output, theme) {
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
  await page.locator('.loader').waitFor({ state: 'detached' });
  const intro = page.locator('.about-intro');
  const divider = page.locator('.section-break').first();
  await intro.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.about-intro')).opacity === '1');
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForFunction(() => {
    const intro = getComputedStyle(document.querySelector('.about-intro'));
    return intro.opacity === '0' && intro.filter === 'blur(8px)';
  });
  await divider.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.section-break__row')).opacity === '1');
  await intro.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const board = page.locator('.about-profile');
  const portrait = board.locator('.about-profile__photo');
  await page.locator('#about-block-2').evaluate(node => node.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await portrait.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const particles = board.locator('.about-particle');
  await particles.first().waitFor({ state: 'attached' });
  assert.ok(await particles.count() >= 6);
  assert.ok(await board.locator('.about-ripple').count() >= 1);
  assert.ok(await board.locator('.about-particle-layer > *').count() <= 40);
  const recordedPosition = await particles.first().evaluate(node => {
    const photo = document.querySelector('.about-profile__photo img').getBoundingClientRect();
    const layer = node.parentElement.getBoundingClientRect();
    return [
      (layer.left + layer.width * parseFloat(node.style.left) / 100 - photo.left) / photo.width,
      (layer.top + layer.height * parseFloat(node.style.top) / 100 - photo.top) / photo.height,
    ];
  });
  assert.ok(Math.abs(recordedPosition[0] - .49) < .02 && Math.abs(recordedPosition[1] - .68) < .02);
  await particles.first().waitFor({ state: 'detached', timeout: 2000 });
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await portrait.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForFunction(() => getComputedStyle(document.querySelector('[aria-labelledby="about-block-2"]')).opacity === '1');
  assert.equal(await particles.count(), 0);
  await portrait.click({ force: true });
  assert.ok(await particles.count() >= 6);
  await shot(board, output, theme + '-photo-burst');
  const stack = page.getByRole('group', { name: 'Education', exact: true });
  const chips = page.getByRole('group', { name: 'Education levels' }).getByRole('button');
  await page.locator('.about-education').evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const id = page.locator('.about-id');
  await page.waitForFunction(() => document.querySelector('.about-id').getAnimations().some(
    animation => animation.effect.getKeyframes()[0]?.transform === 'translateY(26px) scale(0.985)'
  ), null, { timeout: 1500 }).catch(() => {});
  const paused = await id.evaluate(node => {
    const drop = node.getAnimations().find(animation => animation.effect.getKeyframes()[0]?.transform === 'translateY(26px) scale(0.985)');
    if (!drop) return false;
    drop.pause();
    drop.currentTime = 190;
    return true;
  });
  assert.equal(paused, true, 'Reference lanyard entrance starts when visible');
  if (paused) {
    await shot(page, output, theme + '-id-mid-entrance', '');
    await id.evaluate(node => node.getAnimations().forEach(animation => { if (animation.playState === 'paused') animation.play(); }));
  }
  await stack.scrollIntoViewIfNeeded();
  assert.ok(await stack.evaluate(node => Math.abs(node.offsetHeight - Math.max(...[...node.children].map(card => card.offsetHeight))) <= 40 && node.nextElementSibling.getBoundingClientRect().top - node.getBoundingClientRect().bottom <= 24));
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
    const shade = Number(getComputedStyle(cards[0], '::after').opacity);
    const scale = new DOMMatrix(getComputedStyle(cards[0]).transform).a;
    return shade > 0 && scale < 1 && tops.every((top, i) => !i || Math.abs(top - tops[i-1] - 24) <= 2);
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
  const pivot = await page.locator('.about-id__ring').boundingBox();
  const pivotX = pivot.x + pivot.width / 2;
  for (const direction of [1, -1]) {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(pivotX + direction * 120, y, { steps: 8 });
    const center = await page.locator('.about-id__swing').evaluate(node => {
      const rect = node.getBoundingClientRect();
      return rect.left + rect.width / 2;
    });
    assert.ok((center - pivotX) * direction > 5, 'ID follows pointer direction');
    await page.mouse.up();
    assert.equal(await flip.getAttribute('aria-pressed'), 'false');
    await page.waitForFunction(() => {
      const style = getComputedStyle(document.querySelector('.about-id__swing'));
      return Math.abs(new DOMMatrix(style.transform).b) < .052;
    }, null, { timeout: 2000 });
  }
  await page.mouse.click(x, y);
  assert.equal(await flip.getAttribute('aria-pressed'), 'true');
  console.log('About ' + theme + ' section reveal, keyboard order, wheel limits, 24px box offsets and ID spring drag PASS');
}
