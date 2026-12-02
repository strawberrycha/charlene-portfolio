import assert from 'node:assert/strict';
import { checkAbout, checkAboutInteractions } from './about-check.mjs';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE
  ? pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE)).href : 'playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  const file = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(resolve(root) + sep)) { response.writeHead(404).end(); return; }
  try {
    const content = await readFile(file);
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' }).end(content);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const output = process.env.LAYOUT_OUTPUT;
if (output) await mkdir(output, { recursive: true });
let browser;
const sizes = [[1920, 1080], [1920, 970], [1680, 900], [1536, 730], [1440, 700], [1366, 650], [1280, 620], [1024, 768]];
const results = [];
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  if (process.env.ABOUT_ONLY) {
    for (const theme of ['dark', 'light']) {
      const aboutPage = await browser.newPage({ viewport: { width: 1920, height: 970 }, colorScheme: theme, reducedMotion: 'reduce' });
      await aboutPage.goto('http://127.0.0.1:' + server.address().port);
      await aboutPage.locator('.loader').waitFor({ state: 'detached' });
      await aboutPage.evaluate(() => document.fonts.ready);
      await checkAbout(aboutPage, [[768, 900], [820, 900], [1024, 768], [1280, 800], [1366, 650], [1536, 730], [1920, 970]], theme, output);
      await checkAboutInteractions(aboutPage, output, theme);
      await aboutPage.close();
    }
  } else {
  for (const theme of ['dark', 'light']) {
    const page = await browser.newPage({ colorScheme: theme, reducedMotion: 'reduce' });
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('http://127.0.0.1:' + server.address().port);
    await page.locator('.loader').waitFor({ state: 'detached' });
    await page.evaluate(() => document.fonts.ready);
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(450);
      const result = await page.evaluate(({ width, height }) => {
        const selectors = ['.hero__eyebrow', '#hero-title', '.portrait__stage', '.hero__name', '.hero__role',
          '.hero__actions .btn', '.hero__contact-methods .hero-email', '.hero__socials', '.hero__scroll',
          '.hero__interests', '.hero__motion-controls button', '.keyboard-launcher', '.hero__playback'];
        const boxes = selectors.flatMap(selector => [...document.querySelectorAll(selector)]
          .filter(element => element.checkVisibility())
          .map(element => ({ selector, rect: element.getBoundingClientRect() })));
        const errors = [];
        const eyebrow = boxes.find(box => box.selector === '.hero__eyebrow');
        const portrait = boxes.find(box => box.selector === '.portrait__stage');
        const scroll = boxes.find(box => box.selector === '.hero__scroll');
        if (height >= 640 && !eyebrow) errors.push('eyebrow hidden');
        const minimum = width === 1920 && height === 970 ? 340 : 150;
        if (!portrait || portrait.rect.height < minimum - .5) errors.push('portrait shorter than ' + minimum);
        if (!scroll || scroll.rect.bottom > height + .5 || scroll.rect.top < 0) errors.push('scroll cue outside viewport');
        if (document.scrollingElement.scrollWidth > innerWidth) errors.push('horizontal overflow');
        for (let i = 0; i < boxes.length; i++) {
          for (const b of boxes.slice(i + 1)) {
            const a = boxes[i];
            if (a.selector === '.portrait__stage' && b.selector === '.hero__name') continue;
            const x = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
            const y = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
            if (x > .5 && y > .5) errors.push(a.selector + ' overlaps ' + b.selector);
          }
        }
        return { portrait: Math.round(portrait?.rect.height ?? 0), errors };
      }, { width, height });
      result.errors.push(...pageErrors);
      results.push({ theme, width, height, ...result });
      console.log(theme, width + '×' + height, result.portrait, result.errors.join('; ') || 'PASS');
      if (output && [[1920, 970], [1536, 730], [1366, 650], [1024, 768]].some(([w, h]) => w === width && h === height)) {
        await page.screenshot({ path: resolve(output, theme + '-' + width + 'x' + height + '.png') });
        if (width === 1920) {
          await page.locator('.hero__actions').screenshot({ path: resolve(output, 'buttons-' + theme + '.png') });
          await page.locator('.hero__actions [data-resume-open]').click();
          await page.locator('[data-resume-phone]').waitFor();
          await page.screenshot({ path: resolve(output, 'resume-' + theme + '.png') });
          await page.keyboard.press('Escape');
        }
      }
    }
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    for (const [selector, value, status] of [
      ['.hero-email:not(.hero-phone) button', 'charlenemaetiboradille@gmail.com', 'Email copied to clipboard'],
      ['.hero-phone button', '+63 967 207 0201', 'Phone number copied to clipboard']
    ]) {
      const control = page.locator(selector);
      await control.focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(({ selector, status }) =>
        document.querySelector(selector).parentElement.querySelector('[role="status"]').textContent === status,
      { selector, status });
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), value);
    }
    const home = page.locator('#home');
    await page.locator('.hero__scroll').focus();
    await page.keyboard.press('Enter');
    await page.waitForURL('**/#projects');
    await page.evaluate(() => window.scrollTo(0, 0));
    await home.focus();
    console.log(theme, 'keyboard copy and scroll PASS');
    await checkAbout(page, [[768, 900], [820, 900], [1024, 768], [1280, 800], [1366, 650], [1536, 730], [1920, 970]], theme, output);
    await page.keyboard.press('Control+k');
    await page.keyboard.type('about');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.activeElement.id === 'about');
    console.log('About ' + theme + ' keyboard Quick Jump and destination focus PASS');
    await checkAboutInteractions(page, output, theme);
    await page.close();
  }
  const staticPage = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 640 } });
  await staticPage.goto('http://127.0.0.1:' + server.address().port + '/#about');
  for (const selector of ['.about-stat', '.about-callouts li', '.about-education__card', '.about-id__card']) {
    for (const item of await staticPage.locator(selector).all()) assert.ok(await item.isVisible(), selector + ' without JavaScript');
  }
  assert.equal(await staticPage.locator('.about-education__chips').isVisible(), false);
  await staticPage.close();
  console.log('About static content visible without JavaScript PASS');
  const motionPage = await browser.newPage({ viewport: { width: 1920, height: 970 }, colorScheme: 'dark' });
  await motionPage.goto('http://127.0.0.1:' + server.address().port);
  await motionPage.locator('.loader').waitFor({ state: 'detached' });
  await motionPage.locator('.portrait--canvas').waitFor();
  const button = motionPage.locator('.hero__actions .btn--graphite');
  await button.hover({ position: { x: 12, y: 12 } });
  await motionPage.waitForFunction(() => {
    const button = document.querySelector('.hero__actions .btn--graphite');
    return Boolean(button.style.getPropertyValue('--magnet-x')) &&
      Number(getComputedStyle(button, '::before').opacity) > .9 &&
      getComputedStyle(button).transform !== 'none';
  });
  const stage = motionPage.locator('.portrait__stage');
  const portraitBefore = await stage.locator('canvas').evaluate(canvas => canvas.toDataURL());
  await stage.hover();
  await motionPage.waitForFunction(before => document.querySelector('.portrait__canvas').toDataURL() !== before, portraitBefore);
  await motionPage.mouse.move(1500, 300);
  const glyphBefore = await motionPage.locator('.hero__glyphs').evaluate(canvas => canvas.toDataURL());
  await motionPage.waitForFunction(before => document.querySelector('.hero__glyphs').toDataURL() !== before, glyphBefore);
  const roleBefore = await motionPage.locator('.hero__role-words').textContent();
  await motionPage.waitForFunction(before => document.querySelector('.hero__role-words').textContent !== before, roleBefore);
  await motionPage.evaluate(() => window.scrollTo({ top: 220, behavior: 'instant' }));
  await motionPage.waitForFunction(() => getComputedStyle(document.querySelector('.hero__pass')).filter.includes('blur('));
  await motionPage.close();
  console.log('Desktop hover, magnetic ring, animated canvases, role rotation and scroll blur PASS');
  if (output) await writeFile(resolve(output, 'layout-results.json'), JSON.stringify(results, null, 2));
  assert.equal(results.filter(result => result.errors.length).length, 0, 'One or more layouts failed');
  }
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
