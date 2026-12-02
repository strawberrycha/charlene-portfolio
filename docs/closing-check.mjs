import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE
  ? pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE)).href : 'playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };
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
const base = process.env.QA_URL || 'http://127.0.0.1:' + server.address().port;
const errors = [];
async function capture(page, name, fullPage = false) {
  if (output) await page.screenshot({ path: resolve(output, name + '.png'), fullPage, scale: 'css' });
}
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  for (const theme of ['dark', 'light']) {
    for (const [width, height] of [[1920,970], [375,812]]) {
      const page = await browser.newPage({ viewport: { width, height }, colorScheme: theme, reducedMotion: 'reduce', hasTouch: width === 375, isMobile: width === 375 });
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => { if (response.status() >= 400) errors.push(response.url() + ' ' + response.status()); });
      const tag = theme + '-' + width;
      await page.goto(base);
      await page.locator('.loader').waitFor({ state: 'detached' });
      await page.evaluate(() => document.fonts.ready);
      const credential = page.locator('#credentials');
      const catalog = credential.locator('#credential-panel');
      await credential.scrollIntoViewIfNeeded();
      await page.locator('#tab-leadership').click();
      await credential.locator('[data-credential-all]').check();
      assert.equal(await catalog.locator('.credential-gallery > li').count(), 2);
      await capture(page, 'gallery-' + tag);
      await credential.locator('[data-view="archive"]').click();
      assert.equal(await catalog.locator('tbody tr').count(), 2);
      await capture(page, 'archive-' + tag);
      const inspect = catalog.getByRole('button', { name: 'Inspect' }).first();
      await inspect.click();
      await page.locator('.credential-lightbox[open]').waitFor();
      await page.locator('[data-credential-zoom]').click();
      await page.keyboard.press('ArrowRight');
      await capture(page, 'lightbox-' + tag);
      await page.keyboard.press('Escape');
      await page.locator('.credential-lightbox[open]').waitFor({ state: 'hidden' });
      assert.ok(await inspect.evaluate(button => button === document.activeElement));
      const footer = page.locator('#connect');
      await footer.scrollIntoViewIfNeeded();
      await capture(page, 'footer-' + tag);
      const tear = footer.getByRole('button', { name: 'Tear ticket' });
      await tear.focus();
      await page.keyboard.press('Enter');
      const contact = page.locator('#contact-dialog');
      await page.locator('#contact-dialog[open]').waitFor();
      assert.equal(await footer.locator('.connect-ticket').getAttribute('data-used'), 'true');
      await capture(page, 'contact-empty-' + tag);
      await contact.getByRole('button', { name: 'Send message' }).click();
      assert.ok(await contact.locator('#contact-name').evaluate(field => field === document.activeElement && field.getAttribute('aria-invalid') === 'true'));
      await capture(page, 'contact-errors-' + tag);
      await contact.locator('[name="name"]').fill('Test visitor');
      await contact.locator('[name="email"]').fill('visitor@example.com');
      await contact.locator('[name="topic"]').selectOption('Just saying hi');
      await contact.locator('[name="timeline"]').selectOption('Flexible');
      await contact.locator('[name="message"]').fill('This is a local interface test.');
      await contact.getByRole('button', { name: 'Send message' }).click();
      await contact.getByRole('heading', { name: 'Email draft ready' }).waitFor();
      await capture(page, 'contact-draft-' + tag);
      await contact.getByRole('button', { name: 'Send another message' }).click();
      assert.equal(await contact.locator('[name="name"]').inputValue(), '');
      await page.keyboard.press('Escape');
      await page.locator('#contact-dialog[open]').waitFor({ state: 'hidden' });
      assert.equal(await page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth), true);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await capture(page, 'full-page-' + tag, true);
      await page.close();
      console.log(tag, 'gallery, archive, lightbox, ticket, contact and reflow PASS');
    }
  }
  for (const theme of ['dark', 'light']) {
    for (const [width, height] of [[1920,970], [375,812]]) {
      const page = await browser.newPage({ viewport: { width, height }, colorScheme: theme, reducedMotion: 'reduce', isMobile: width === 375, hasTouch: width === 375 });
      await page.route('**/js/data/profile.js', route => route.fulfill({
        contentType: 'text/javascript',
        body: "export const profile = { contact: { email: 'visitor@example.com', formEndpoint: '/__contact-check' } };"
      }));
      let requestBody;
      await page.route('**/__contact-check', route => {
        requestBody = route.request().postDataJSON();
        return route.fulfill({ status: 200, body: '{}' });
      });
      await page.goto(base);
      await page.locator('.loader').waitFor({ state: 'detached' });
      await page.locator('#connect [data-open-contact]').click();
      const contact = page.locator('#contact-dialog');
      await contact.locator('[name="name"]').fill('Test visitor');
      await contact.locator('[name="email"]').fill('visitor@example.com');
      await contact.locator('[name="topic"]').selectOption('Just saying hi');
      await contact.locator('[name="timeline"]').selectOption('Flexible');
      await contact.locator('[name="message"]').fill('This request is intercepted by the test.');
      await contact.getByRole('button', { name: 'Send message' }).click();
      await contact.getByRole('heading', { name: 'Message sent' }).waitFor();
      assert.equal(requestBody.message, 'This request is intercepted by the test.');
      await capture(page, 'contact-simulated-success-' + theme + '-' + width);
      await page.close();
    }
  }
  console.log('Mock endpoint submission and confirmation PASS. No message was sent.');
  const noJs = await browser.newPage({ javaScriptEnabled: false });
  await noJs.goto(base);
  await noJs.getByText('[Placeholder] Certificate title', { exact: true }).waitFor();
  await noJs.getByRole('heading', { name: 'Let’s get in touch.' }).waitFor();
  await noJs.close();
  assert.deepEqual(errors, []);
  console.log('Static no-JavaScript content and network checks PASS');
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}