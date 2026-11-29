const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%+=*<>/?';
const fontSize = 14;
const palette = ['--bg-glyph', '--bg-glyph-hot-1', '--bg-glyph-hot-2', '--bg-glyph-leaf'];
const introDuration = 1.4;
const clamp = (value) => Math.max(0, Math.min(1, value));
const randomGlyph = () => Math.floor(Math.random() * glyphs.length);

export function startGlyphBackground(hero) {
  const canvas = hero.querySelector('canvas');
  const context = canvas.getContext('2d');
  const atlas = document.createElement('canvas');
  const ink = atlas.getContext('2d');
  if (!context || !ink) return;

  const pause = hero.querySelector('[data-motion-toggle]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)');
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  const cells = [];
  const sparks = new Map();
  const walkers = [];
  let metrics;
  let visible = false;
  let waitingForLoader = document.documentElement.dataset.loader === 'pending';
  let paused = false;
  let request = 0;
  let previous = null;
  let age = 0;
  let rowOffset = 0;
  let pointer;
  let font;

  function running() {
    return !waitingForLoader && visible && !document.hidden && !reduced.matches && !paused;
  }

  function schedule() {
    if (running() && !request) request = requestAnimationFrame(frame);
    if (!running()) {
      cancelAnimationFrame(request);
      request = 0;
      previous = null;
      pointer = undefined;
    }
    pause.hidden = reduced.matches;
    pause.setAttribute('aria-pressed', String(paused));
    pause.setAttribute('aria-label', paused ? 'Play background animation' : 'Pause background animation');
  }

  function draw(index) {
    const { column, row, glyph, filled, phase, revealAt, x, y, edge, behindText, level } = cells[index];
    const { stepX, stepY, tileW, tileH, baseOpacity } = metrics;
    const spark = sparks.get(index);
    const reveal = reduced.matches ? 1 : clamp((age - revealAt) / 0.28);
    const breeze = Math.sin(x * 0.019 + y * 0.012 - age * 0.63)
      * Math.cos(y * 0.021 - x * 0.008 + age * 0.36);
    const twinkle = Math.sin(age * 1.8 + phase);
    const activity = spark ? clamp((spark.until - age) / spark.duration) ** 1.7 : 0;
    const rest = filled ? baseOpacity * (0.86 + breeze * 0.21 + twinkle * 0.12) : 0;
    const intensity = clamp((rest + activity * (spark?.strength || 0)) * reveal * edge);
    const nextLevel = behindText && activity > 0 ? Math.min(4, Math.round(intensity * 30)) : Math.round(intensity * 30);
    const nextGlyph = activity ? spark.glyph : glyph;
    const color = activity > 0.2 ? spark.color : 0;
    const stamp = (nextGlyph * palette.length + color) * 31 + nextLevel;
    if (stamp === level) return;
    cells[index].level = stamp;

    context.clearRect(column * stepX, row * stepY, stepX, stepY);
    if (!nextLevel) return;
    context.globalAlpha = nextLevel / 30;
    context.drawImage(atlas, nextGlyph * tileW, color * tileH, tileW, tileH,
      column * stepX, row * stepY, stepX, stepY);
  }

  function reset() {
    const style = getComputedStyle(hero);
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    font = `${fontSize}px ${style.getPropertyValue('--font-mono').trim()}`;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const width = canvas.clientWidth || bounds.width;
    const height = canvas.clientHeight || bounds.height;
    const tileW = Math.ceil((coarse.matches ? 12 : fontSize * 0.6) * ratio);
    const tileH = Math.ceil((coarse.matches ? 17 : 15) * ratio);
    const stepX = tileW / ratio;
    const stepY = tileH / ratio;
    const columns = Math.ceil(width / stepX);
    const rows = Math.ceil(height / stepY);
    const diagonal = Math.hypot(width, height) / 2;
    const edgeWidth = Math.max(22, Math.min(width, height) * 0.08);
    canvas.width = Math.ceil(width * ratio);
    canvas.height = Math.ceil(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    metrics = { width, height, columns, rows, tileW, tileH, stepX, stepY, baseOpacity: Number(style.getPropertyValue('--bg-glyph-opacity')) };

    atlas.width = tileW * glyphs.length;
    atlas.height = tileH * palette.length;
    ink.setTransform(ratio, 0, 0, ratio, 0, 0);
    ink.font = font;
    ink.textAlign = 'center';
    ink.textBaseline = 'middle';
    palette.forEach((token, color) => {
      ink.fillStyle = style.getPropertyValue(token).trim();
      for (let index = 0; index < glyphs.length; index++) {
        ink.fillText(glyphs[index], (index + 0.5) * stepX, (color + 0.5) * stepY, stepX);
      }
    });

    sparks.clear();
    walkers.length = 0;
    const heroBounds = hero.getBoundingClientRect();
    const textBounds = [...hero.querySelectorAll('#hero-title, .hero__eyebrow, .hero__name, .hero__socials')]
      .map(element => element.getBoundingClientRect()).filter(box => box.width && box.height);
    cells.length = columns * rows;
    for (let index = 0; index < cells.length; index++) {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const x = (column + 0.5) * stepX;
      const y = (row + 0.5) * stepY;
      const distance = Math.hypot(x - width / 2, y - height / 2) / diagonal;
      cells[index] = {
        column, row, x, y,
        behindText: textBounds.some(box => x + heroBounds.left + stepX / 2 >= box.left &&
          x + heroBounds.left - stepX / 2 <= box.right && y + heroBounds.top + stepY / 2 >= box.top &&
          y + heroBounds.top - stepY / 2 <= box.bottom),
        edge: clamp(Math.min(x, width - x, y, height - y) / edgeWidth),
        glyph: randomGlyph(), phase: Math.random() * 6.28,
        filled: Math.random() < (coarse.matches ? 0.68 : 0.9),
        revealAt: distance * (introDuration - 0.28), level: -1
      };
      draw(index);
    }
    schedule();
  }

  function ignite(index, strength, duration) {
    if (!cells[index] || (sparks.get(index)?.until ?? 0) > age + duration * 0.8) return;
    const flash = Math.random();
    sparks.set(index, {
      glyph: (cells[index].glyph + 1 + Math.floor(Math.random() * (glyphs.length - 1))) % glyphs.length,
      color: flash < 0.1 ? 3 : flash < 0.55 ? 1 : 2, strength, duration, until: age + duration
    });
  }

  function indexAt(column, row) {
    if (column < 0 || row < 0 || column >= metrics.columns || row >= metrics.rows) return -1;
    return row * metrics.columns + column;
  }

  function wakePointer(elapsed) {
    if (!pointer || age - pointer.age > 0.3) return;
    const { columns, rows, stepX, stepY } = metrics;
    const radius = 140;
    const firstColumn = Math.max(0, Math.floor((pointer.x - radius) / stepX));
    const lastColumn = Math.min(columns - 1, Math.floor((pointer.x + radius) / stepX));
    const firstRow = Math.max(0, Math.floor((pointer.y - radius) / stepY));
    const lastRow = Math.min(rows - 1, Math.floor((pointer.y + radius) / stepY));
    for (let row = firstRow; row <= lastRow; row++) {
      for (let column = firstColumn; column <= lastColumn; column++) {
        const index = row * columns + column;
        const cell = cells[index];
        const falloff = clamp(1 - Math.hypot(cell.x - pointer.x, cell.y - pointer.y) / radius);
        if (Math.random() < falloff ** 2 * (2 + pointer.speed * 10) * elapsed) {
          ignite(index, 0.12 + falloff * 0.28, 0.28 + falloff * 0.25);
        }
      }
    }
  }

  function moveWalkers() {
    for (let index = walkers.length - 1; index >= 0; index--) {
      const walker = walkers[index];
      while (walker.next <= age && walker.steps > 0) {
        walker.column += walker.direction;
        if (Math.random() < 0.33) walker.row += Math.random() < 0.5 ? -1 : 1;
        const cell = indexAt(walker.column, walker.row);
        if (cell < 0) {
          walker.steps = 0;
          break;
        }
        ignite(cell, walker.branch ? 0.36 : 0.62, 0.65);
        walker.steps--;
        walker.next += 0.018;
        if (!walker.branch && walker.steps > 3 && walkers.length < 32 && Math.random() < 0.25) {
          walkers.push({
            ...walker, row: walker.row + (Math.random() < 0.5 ? -1 : 1),
            steps: Math.ceil(walker.steps / 2), branch: true
          });
        }
      }
      if (!walker.steps) walkers.splice(index, 1);
    }
  }

  function frame(now) {
    request = 0;
    if (!running() || !metrics) return;
    const elapsed = previous === null ? 0 : Math.min((now - previous) / 1000, 0.04);
    previous = now;
    age += elapsed;
    if (age >= introDuration) {
      const events = cells.length * elapsed * 0.075;
      for (let event = 0; event < Math.floor(events + Math.random()); event++) {
        ignite(Math.floor(Math.random() * cells.length), 0.18 + Math.random() * 0.24, 0.55);
      }
      wakePointer(elapsed);
      moveWalkers();
    }
    for (const [index, spark] of sparks) {
      draw(index);
      if (spark.until <= age) sparks.delete(index);
    }
    // Stagger the ambient pass by row. Active cells still update every frame.
    const stride = age < introDuration ? 3 : 8;
    for (let row = rowOffset % stride; row < metrics.rows; row += stride) {
      const start = row * metrics.columns;
      for (let offset = 0; offset < metrics.columns; offset++) draw(start + offset);
    }
    rowOffset++;
    request = requestAnimationFrame(frame);
  }

  function localPoint(event) {
    const bounds = canvas.getBoundingClientRect();
    return { x: (event.clientX - bounds.left) * canvas.clientWidth / bounds.width, y: (event.clientY - bounds.top) * canvas.clientHeight / bounds.height };
  }

  hero.addEventListener('pointermove', (event) => {
    if (!running() || event.pointerType === 'touch') return;
    const point = localPoint(event);
    const speed = pointer ? Math.hypot(point.x - pointer.x, point.y - pointer.y) /
      Math.max(8, event.timeStamp - pointer.time) : 0;
    pointer = { ...point, speed: clamp(speed), time: event.timeStamp, age };
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { pointer = undefined; });
  hero.addEventListener('click', (event) => {
    if (!running() || !metrics || !event.detail || event.target.closest('button, a')) return;
    const { x, y } = localPoint(event);
    const column = Math.floor(x / metrics.stepX);
    const row = Math.floor(y / metrics.stepY);
    const index = indexAt(column, row);
    if (index < 0) return;
    ignite(index, 0.75, 0.8);
    for (const direction of [-1, 1]) {
      if (walkers.length >= 32) break;
      walkers.push({
        column, row, direction, next: age + 0.018, branch: false,
        steps: Math.min(26, Math.max(8, Math.round(metrics.columns * 0.23)))
      });
    }
  });
  pause.addEventListener('click', () => {
    paused = !paused;
    schedule();
  });

  document.addEventListener('loader:start', () => {
    waitingForLoader = true;
    paused = false;
    age = 0;
    rowOffset = 0;
    reset();
  });
  document.addEventListener('loader:done', () => {
    waitingForLoader = false;
    schedule();
  });

  new ResizeObserver(reset).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(hero);
  new MutationObserver(reset).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme']
  });
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', () => {
    age = Math.max(age, introDuration);
    reset();
  });
  coarse.addEventListener('change', reset);
  scheme.addEventListener('change', reset);
  reset();
  if (font) document.fonts.load(font, glyphs).then(reset, () => {});
}
