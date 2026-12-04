import assert from 'node:assert/strict';
import { checkAbout } from './about-check.mjs';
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
const dimensions = [[320,640], [360,700], [360,800], [375,667], [390,844], [412,915], [430,932], [667,375], [800,360]];
const url = 'http://127.0.0.1:' + server.address().port;
const results = [];

async function open(theme, width, height, reducedMotion = 'reduce') {
  const page = await browser.newPage({
    viewport: { width, height }, colorScheme: theme, reducedMotion, isMobile: true, hasTouch: true, deviceScaleFactor: 3
  });
  await page.goto(url);
  await page.locator('.loader').waitFor({ state: 'detached' });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function capture(page, name) {
  if (output) await page.screenshot({ path: resolve(output, name + '.png'), scale: 'css' });
}

try {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  if (process.env.ABOUT_ONLY) {
    for (const theme of ['dark', 'light']) {
      const aboutPage = await browser.newPage({ viewport: { width: 360, height: 800 }, colorScheme: theme, reducedMotion: 'reduce', isMobile: true, hasTouch: true });
      await aboutPage.goto('http://127.0.0.1:' + server.address().port);
      await aboutPage.locator('.loader').waitFor({ state: 'detached' });
      await aboutPage.evaluate(() => document.fonts.ready);
      await checkAbout(aboutPage, [[320, 640], [360, 800], [390, 844], [430, 932], [600, 900], [768, 900]], theme, output);

      await aboutPage.close();
    }
  } else {
  for (const theme of ['dark', 'light']) {
    const page = await open(theme, ...dimensions[0]);
    for (const [width, height] of dimensions) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(280);
      const result = await page.evaluate(({ width, height }) => {
        const selectors = ['.site-nav', '.hero__eyebrow', '#hero-title', '.portrait__stage', '.portrait__caption',
          '.hero__name', '.hero__role', '.hero__actions .btn', '.hero__contact-methods .hero-email',
          '.hero__socials', '.hero__scroll', '.hero__playback'];
        const boxes = selectors.flatMap(selector => [...document.querySelectorAll(selector)]
          .filter(node => node.checkVisibility()).map(node => ({ selector, rect: node.getBoundingClientRect() })));
        const errors = [];
        const name = document.querySelector('.hero__name');
        const range = document.createRange();
        range.selectNodeContents(name);
        if (range.getClientRects().length !== 1 || name.scrollWidth > name.clientWidth) errors.push('name clipped or wrapped');
        if (document.scrollingElement.scrollWidth > innerWidth) errors.push('horizontal overflow');
        const scroll = boxes.find(box => box.selector === '.hero__scroll')?.rect;
        if (height >= 700 && width < height && (!scroll || scroll.bottom > height + .5)) errors.push('scroll cue below the first screen');
        for (const [index, a] of boxes.entries()) {
          if (a.rect.right > width + .5 || a.rect.left < -.5) errors.push(a.selector + ' overflows');
          for (const b of boxes.slice(index + 1)) {
            const horizontal = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
            const vertical = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
            if (horizontal > .5 && vertical > .5) errors.push(a.selector + ' overlaps ' + b.selector);
          }
        }
        for (const target of document.querySelectorAll('[data-theme-toggle], [data-menu-toggle], .hero__actions .btn, .hero__contact-methods button, .hero__socials a, .hero__socials button, .hero__scroll, [data-music]')) {
          if (target.checkVisibility() && (target.getBoundingClientRect().width < 23.9 || target.getBoundingClientRect().height < (width <= 767 && target.matches('.hero__actions .btn, .hero__contact-methods button') ? 37.9 : 43.9))) errors.push('short control ' + (target.textContent.trim() || target.getAttribute('aria-label')));
        }
        for (const target of document.querySelectorAll('.hero__motion-controls button, [data-quick-jump], [data-drawer-command]')) {
          if (target.checkVisibility()) errors.push('visible phone-only exclusion ' + target.textContent.trim());
        }
        if (width <= 767) {
          for (const button of document.querySelectorAll('.hero__actions .btn')) {
            const bounds = button.getBoundingClientRect();
            const text = document.createRange();
            text.selectNodeContents(button);
            if (bounds.width > text.getBoundingClientRect().width + 56) errors.push('stretched hero button');
            if (bounds.height < 39.9 || bounds.height > 44.1) errors.push('hero button outside 40–44 px');
          }
          const actions = document.querySelector('.hero__actions').getBoundingClientRect();
          const reach = document.querySelector('.hero__actions .btn:last-child').getBoundingClientRect();
          if (reach.width >= actions.width - 2) errors.push('Reach out fills the row');
          for (const capsule of document.querySelectorAll('.hero__contact-methods .hero-email')) {
            const bounds = capsule.getBoundingClientRect();
            const link = capsule.querySelector('a');
            const text = document.createRange();
            text.selectNodeContents(link);
            if (Math.abs(bounds.left + bounds.width / 2 - width / 2) > 2) errors.push('capsule off-center');
            if (width === 360 && !capsule.classList.contains('hero-phone') && bounds.width > 300) errors.push('email wider than 300 px');
            if (text.getClientRects().length !== 1 || link.scrollWidth > link.clientWidth + 1) errors.push('contact label clipped or wrapped');
          }
        }
        return { errors, scrollBottom: Math.round(scroll?.bottom ?? 0), portrait: Math.round(document.querySelector('.portrait__stage').getBoundingClientRect().height) };
      }, { width, height });
      results.push({ theme, width, height, ...result });
      console.log(theme, width + '×' + height, JSON.stringify(result));
      if (theme === 'dark' || (width === 360 && height === 800)) await capture(page, theme + '-' + width + 'x' + height);
    }
    for (const width of [768, 820]) {
      await page.setViewportSize({ width, height: 1024 });
      await page.waitForTimeout(160);
      assert.equal(await page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth), true);
      assert.equal(await page.locator('[data-motion-toggle]').count(), 0);
      console.log(theme, width, 'tablet overflow and controls PASS');
    }
    await checkAbout(page, [[320, 640], [360, 800], [390, 844], [430, 932], [600, 900], [768, 900]], theme, output);
    await page.close();
  }
  if (output) await writeFile(resolve(output, 'mobile-results.json'), JSON.stringify(results, null, 2));
  assert.equal(results.filter(result => result.errors.length).length, 0, 'One or more phone layouts failed');
  const drawerResults = [];
  for (const theme of ['dark', 'light']) {
    const drawerPage = await open(theme, 360, 800);
    for (const [width, height] of [[320,568], [360,640], [360,700], [360,800], [375,667], [390,844], [412,915], [430,932], [667,375]]) {
      await drawerPage.setViewportSize({ width, height });
      // Chromium updates mobile touch hit testing after the viewport resumes painting.
      await drawerPage.waitForTimeout(250);
      await drawerPage.locator('[data-menu-toggle]').tap();
      const panel = drawerPage.locator('.site-drawer__panel');
      await panel.waitFor();
      await drawerPage.waitForTimeout(160);
      const detail = await panel.evaluate(panel => {
        const errors = [];
        for (const label of panel.querySelectorAll('.site-drawer__header > span')) {
          const range = document.createRange();
          range.selectNodeContents(label);
          if (range.getClientRects().length !== 1 || label.scrollWidth > label.clientWidth + 1) errors.push('header label split or clipped');
        }
        const email = panel.querySelector('[data-drawer-contact="email"]');
        const link = email.querySelector('a');
        if (link.scrollWidth > link.clientWidth + 1) errors.push('email clipped');
        const [primary, secondary, emailRow, phoneRow] = panel.querySelector('.site-nav__drawer-actions').children;
        if (!primary.matches('[data-action="say-hi"]') || !secondary.matches('[data-resume-open]') ||
            emailRow !== email || phoneRow.dataset.drawerContact !== 'phone') errors.push('drawer action order');
        if (primary.offsetHeight !== secondary.offsetHeight) errors.push('capsule heights differ');
        for (const row of panel.querySelectorAll('.site-nav__drawer-actions > *, .drawer-contact :is(a, button)')) {
          const { width, height } = row.getBoundingClientRect();
          if (row.checkVisibility() && Math.min(width, height) < 43.9) errors.push('short touch target');
        }
        if (panel.scrollWidth > panel.clientWidth || document.documentElement.scrollWidth > innerWidth) errors.push('horizontal overflow');
        return { errors, panelHeight: panel.clientHeight, scrollHeight: panel.scrollHeight };
      });
      assert.deepEqual(detail.errors, [], 'Drawer layout ' + theme + ' ' + width + '×' + height);
      if ((theme === 'dark' && (height === 700 || height === 568)) || (theme === 'light' && height === 800)) {
        await capture(drawerPage, 'drawer-' + theme + '-' + width + 'x' + height);
      }
      for (const row of await panel.locator('.site-nav__drawer-actions > *').all()) {
        if (!await row.isVisible()) continue;
        await row.scrollIntoViewIfNeeded();
        assert.ok(await row.evaluate(row => {
          const r = row.getBoundingClientRect();
          const p = row.closest('.site-drawer__panel').getBoundingClientRect();
          return r.top >= p.top - 1 && r.bottom <= p.bottom + 1;
        }), 'Drawer action must scroll into view');
      }
      await drawerPage.keyboard.press('Escape');
      await drawerPage.locator('.site-drawer[open]').waitFor({ state: 'hidden' });
      assert.ok(await drawerPage.locator('[data-menu-toggle]').evaluate(node => node === document.activeElement));
      drawerResults.push({ theme, width, height, ...detail });
    }
    await drawerPage.setViewportSize({ width: 320, height: 568 });
    await drawerPage.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    await drawerPage.locator('[data-menu-toggle]').tap();
    assert.ok(await drawerPage.locator('.site-drawer__header').evaluate(header =>
      [...header.children].every(item => {
        const range = document.createRange();
        range.selectNodeContents(item);
        return range.getClientRects().length === 1 && item.scrollWidth <= item.clientWidth + 1;
      })));
    await drawerPage.close();
  }
  if (output) await writeFile(resolve(output, 'drawer-results.json'), JSON.stringify(drawerResults, null, 2));
  console.log(drawerResults.length + ' drawer layouts, scroll reachability and Escape focus PASS');
  const page = await open('dark', 360, 800, 'no-preference');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.locator('[data-menu-toggle]').tap();
  await page.locator('.site-drawer[open]').waitFor();
  await page.waitForTimeout(450);
  await capture(page, 'drawer-open');
  for (const [kind, value, status] of [
    ['email', 'charlenemaetiboradille@gmail.com', 'Email copied to clipboard'],
    ['phone', '+63 967 207 0201', 'Phone number copied to clipboard']
  ]) {
    const row = page.locator('[data-drawer-contact="' + kind + '"]');
    await row.locator('button').tap();
    assert.equal(await row.getByRole('status').textContent(), status);
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), value);
    assert.ok(await page.locator('.site-drawer[open]').isVisible());
    if (kind === 'email') await capture(page, 'drawer-copied');
  }
  assert.equal(await page.locator('[data-drawer-command]').isVisible(), false);
  await page.locator('[data-menu-toggle]').tap();
  await page.locator('.site-drawer[open]').waitFor({ state: 'hidden' });

  for (const [selector, value] of [
    ['.hero-email:not(.hero-phone) button', 'charlenemaetiboradille@gmail.com'],
    ['.hero-phone button', '+63 967 207 0201']
  ]) {
    await page.locator(selector).tap();
    await page.waitForFunction(value => navigator.clipboard.readText().then(text => text === value), value);
  }

  const client = await page.context().newCDPSession(page);
  const portrait = page.locator('.portrait__stage');
  const bounds = await portrait.boundingBox();
  const canvas = portrait.locator('canvas');
  const before = await canvas.evaluate(node => node.toDataURL());
  const point = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 };
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
  await page.waitForFunction(before => document.querySelector('.portrait__canvas').toDataURL() !== before, before);
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForFunction(before => document.querySelector('.portrait__canvas').toDataURL() === before, before);

  await page.locator('[data-music]').tap();
  await page.waitForFunction(() => document.querySelector('[data-music]').getAttribute('aria-pressed') === 'true');
  await page.waitForTimeout(300);
  await capture(page, 'music-playing');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => window.scrollTo({top: 0, behavior: 'instant'}));
  for (const theme of ['light','dark']) {
    await page.locator('[data-theme-toggle]').tap();
    await page.waitForFunction(theme => document.documentElement.dataset.theme === theme, theme);
    const toast = page.locator('#theme-toast');
    await toast.locator('[data-theme-toast-label]').waitFor();
    const nav = await page.locator('.site-nav').boundingBox();
    const eyebrow = await page.locator('.hero__eyebrow').boundingBox();
    const notice = await toast.evaluate(node => ({ top: Number.parseFloat(getComputedStyle(node).top), height: node.offsetHeight }));
    assert.ok(Math.abs(notice.top - nav.y - nav.height - 10) <= 1, 'Phone notification gap');
    assert.ok(notice.top + notice.height <= eyebrow.y + 1, JSON.stringify({theme, nav, eyebrow, notice, scrollY: await page.evaluate(() => scrollY)}));
  }
  await page.setViewportSize({ width: 320, height: 640 });
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  assert.equal(await page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth), true, '200% text resize reflow');
  await page.close();
  console.log('Phone drawer, contact copying, temporary Hush spotlight, music, and both theme notifications PASS');
  }
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
