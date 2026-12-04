// Requires Chrome, Playwright, and Python with Pillow. PLAYWRIGHT_MODULE and
// CAPTURE_PYTHON can point to bundled runtime paths without installing locally.
import { execFileSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const modulePath = process.env.PLAYWRIGHT_MODULE;
const { chromium } = await import(modulePath ? pathToFileURL(resolve(modulePath)).href : 'playwright');
const output = fileURLToPath(new URL('../assets/images/projects/career-compass/', import.meta.url));
const encode = `
from PIL import Image
import io, sys
source = Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGB")
source.save(sys.argv[1], "WEBP", quality=88, method=6)
source.thumbnail((int(sys.argv[3]), source.height), Image.Resampling.LANCZOS)
source.save(sys.argv[2], "WEBP", quality=83, method=6)
`;

await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const [name, width, height, mobile, previewWidth] of [
    ['desktop', 1440, 900, false, 960],
    ['mobile', 390, 844, true, 390],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: 2,
      isMobile: mobile,
      hasTouch: mobile,
      colorScheme: 'light',
      reducedMotion: 'reduce',
    });
    try {
      // A fresh context on the public landing page keeps all assessment data out of the capture.
      const page = await context.newPage();
      const response = await page.goto('https://careercompassbu.vercel.app/', { waitUntil: 'load', timeout: 45000 });
      if (!response?.ok()) throw new Error(`Career Compass returned HTTP ${response?.status()}`);
      await page.getByRole('heading', { name: /You are an Explorer/i }).first().waitFor();
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images]
          .filter(image => image.getBoundingClientRect().top < innerHeight)
          .map(image => image.decode().catch(() => {})));
        await new Promise(requestAnimationFrame);
      });
      const png = await page.screenshot({ animations: 'disabled' });
      execFileSync(process.env.CAPTURE_PYTHON || 'python', [
        '-c', encode, join(output, `${name}.webp`), join(output, `${name}-preview.webp`), String(previewWidth),
      ], { input: png });
      console.log(`Captured the public homepage at ${width}×${height} @2x (${name}).`);
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
