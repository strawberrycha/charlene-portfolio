import assert from 'node:assert/strict';
import { resolve } from 'node:path';
const screenshotStyle = '.site-nav, .keyboard-launcher, .hero__playback, .scroll-progress { visibility: hidden; }';

export async function checkAbout(page, sizes, theme, output) {
  const section = page.locator('#highlights');
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    const result = await section.evaluate((node, width) => {
      const bounds = element => element.getBoundingClientRect();
      const select = selector => [...node.querySelectorAll(selector)];
      const photo = bounds(node.querySelector('.about-profile__photo'));
      const cards = select('.about-stat').map(card => bounds(card).height);
      const inside = box => box.left >= -1 && box.right <= innerWidth + 1;
      return {
        reflow: document.scrollingElement.scrollWidth <= innerWidth,
        equalCards: cards.length === 4 && Math.max(...cards) - Math.min(...cards) <= 1,
        captions: select('.about-callouts li').length === 6 && select('.about-callouts li').every(item => {
          const box = bounds(item);
          return inside(box) && (box.right <= photo.left || box.left >= photo.right || box.top >= photo.bottom);
        }),
        arrowVisibility: select('.about-callouts svg').every(icon => (getComputedStyle(icon).display !== 'none') === (width >= 1024)),
        targets: select('.about-education__chips button').length === 4 && select('.about-education__chips button').every(button => {
          const { width, height } = bounds(button);
          return width >= 44 && height >= 44;
        }),
        staticStack: select('.about-education__card').every(card => getComputedStyle(card).position !== 'sticky'),
        id: inside(bounds(node.querySelector('.about-id'))),
      };
    }, width);
    assert.ok(Object.values(result).every(Boolean), JSON.stringify({ theme, width, result }));
    if (output && [1920, 1366, 360, 320].includes(width)) {
      await section.screenshot({ path: resolve(output, 'highlights-' + theme + '-' + width + 'x' + height + '.png'), scale: 'css', style: screenshotStyle });
    }
    if (output && [360, 320].includes(width)) {
      await section.evaluate(node => node.scrollIntoView({ block: 'start', behavior: 'instant' }));
      await page.screenshot({ path: resolve(output, 'highlights-phone-' + theme + '-' + width + 'x' + height + '.png'), scale: 'css' });
    }
    if (output && width === 1920 && theme === 'dark') {
      for (const [selector, name] of [['.about-stats', 'cards'], ['.about-profile', 'portrait'], ['.about-id', 'id']]) {
        await section.locator(selector).screenshot({ path: resolve(output, 'highlights-' + name + '.png'), scale: 'css', style: screenshotStyle });
      }
    }
    console.log('Highlights ' + theme + ' ' + width + '×' + height + ' PASS');
  }
}

export async function checkStickyAbout(page, output) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const chips = page.getByRole('group', { name: 'Education levels' }).getByRole('button');
  for (const index of [0, 1, 2, 3, 0]) {
    await chips.nth(index).focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(index => {
      const card = document.querySelector('#education-' + (index + 1));
      const chips = document.querySelectorAll('.about-education__chips button');
      return Math.abs(card.getBoundingClientRect().top - (112 + index * 16)) <= 2 &&
        getComputedStyle(card).position === 'sticky' && chips[index].hasAttribute('aria-current');
    }, index);
    if (output && index === 2) await page.screenshot({ path: resolve(output, 'highlights-mid-stack.png') });
  }
  await page.setViewportSize({ width: 820, height: 900 });
  assert.equal(await page.locator('#education-1').evaluate(card => getComputedStyle(card).position), 'static');
  console.log('Highlights keyboard chips and desktop sticky offsets, including return to first card PASS');
}