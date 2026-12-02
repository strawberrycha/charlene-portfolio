import { finePointer, phoneHome } from './input-mode.js';

const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%+=<>/?';
const fontSize = 18;
const palette = ['--bg-glyph', '--bg-glyph-hot-1', '--bg-glyph-hot-2', '--bg-glyph-leaf', '--accent-deep'];
const introDuration = 1.4;
const glyphOpacity = .55;
const wakeAttack = .28;
const wakeHold = .12;
const wakeFade = .55;
const clamp = (value) => Math.max(0, Math.min(1, value));
const between = (min, max) => min + Math.random() * (max - min);
const ease = value => value * value * (3 - 2 * value);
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
  const connection = navigator.connection;
  const staticMode = () => reduced.matches || Boolean(connection?.saveData);
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  const cells = [];
  const sparks = new Map();
  const wakes = new Map();
  const walkers = [];
  const runs = [];
  let nextRun = introDuration + between(0.9, 1.6);
  let lastRow = -1, lastColumn = -1;
  let metrics;
  let visible = false;
  let waitingForLoader = document.documentElement.dataset.loader === 'pending';
  let paused = false;
  let request = 0;
  let previous = null;
  let age = 0;
  let rowOffset = 0;
  let pointer;
  let wakeSample;
  let nextWakeSample = 0;
  let font;

  function running() {
    return !waitingForLoader && visible && !document.hidden && !staticMode() && !paused;
  }

  function schedule() {
    if (running() && !request) request = requestAnimationFrame(frame);
    if (!running()) {
      cancelAnimationFrame(request);
      request = 0;
      previous = null;
      pointer = wakeSample = undefined;
    }
    pause.hidden = false;
    pause.setAttribute('aria-pressed', String(paused));
    pause.setAttribute('aria-label', paused ? 'Play background animation' : 'Pause background animation');
    pause.textContent = paused ? 'PLAY BACKGROUND' : 'PAUSE BACKGROUND';
  }

  function draw(index) {
    const { column, row, glyph, filled, phase, revealAt, x, y, edge, behindText, level } = cells[index];
    const { stepX, stepY, tileW, tileH, baseOpacity } = metrics;
    const spark = sparks.get(index);
    const reveal = staticMode() ? 1 : clamp((age - revealAt) / 0.28);
    const breeze = Math.sin(x * 0.019 + y * 0.012 - age * 0.189)
      * Math.cos(y * 0.021 - x * 0.008 + age * 0.108);
    const pulse = Math.sin(age * 0.54 + phase);
    const elapsed = spark ? age - spark.start : 0;
    const activity = spark
      ? ease(clamp(elapsed / spark.attack)) * ease(clamp((spark.until - age) / spark.release))
      : 0;
    const rest = filled ? baseOpacity * (0.86 + breeze * 0.21 + pulse * 0.12) : 0;
    const wake = wakes.get(index);
    const hover = wake ? wake.strength * ease(clamp((age - wake.start) / wakeAttack)) * ease(clamp((wake.end - age) / wakeFade)) : 0;
    const ambient = Math.min(behindText ? 0.14 : spark?.peak ?? 0, spark?.strength ?? 0) * activity;
    const light = Math.max(ambient, Math.min(behindText ? .08 : .50, hover));
    const baseLevel = Math.round(rest * (1 - Math.max(activity, hover)) * reveal * edge * glyphOpacity * 128);
    const flashLevel = Math.round(light * reveal * edge * glyphOpacity * 128);
    const color = flashLevel ? (hover > ambient ? wake.color : spark?.color ?? 0) : 0;
    const displayedGlyph = hover > .08 && !behindText ? wake.glyph : glyph;
    const stamp = ((color * 129 + flashLevel) * 129 + baseLevel) * glyphs.length + displayedGlyph;
    if (stamp === level) return;
    cells[index].level = stamp;

    context.clearRect(column * stepX, row * stepY, stepX, stepY);
    if (baseLevel) paint(0, baseLevel);
    if (flashLevel) paint(color, flashLevel);

    function paint(inkRow, opacity) {
      context.globalAlpha = opacity / 128;
      context.drawImage(atlas, displayedGlyph * tileW, inkRow * tileH, tileW, tileH,
        column * stepX, row * stepY, stepX, stepY);
    }
  }

  function reset() {
    const style = getComputedStyle(hero);
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    font = `${phoneHome.matches ? 20 : fontSize}px ${style.getPropertyValue('--font-mono').trim()}`;
    const ratio = Math.min(devicePixelRatio || 1, coarse.matches || phoneHome.matches ? 1.5 : 2);
    const width = canvas.clientWidth || bounds.width;
    const height = canvas.clientHeight || bounds.height;
    const density = document.documentElement.hasAttribute('data-low-power') ? 1.5 : 1;
    const tileW = Math.ceil((phoneHome.matches ? 17 : coarse.matches ? 15 : fontSize * 0.6) * ratio * density);
    const tileH = Math.ceil((phoneHome.matches ? 24 : coarse.matches ? 22 : 19) * ratio * density);
    const stepX = tileW / ratio;
    const stepY = tileH / ratio;
    const columns = Math.ceil(width / stepX);
    const rows = Math.ceil(height / stepY);
    const diagonal = Math.hypot(width, height) / 2;
    const edgeWidth = Math.max(22, Math.min(width, height) * 0.08);
    canvas.width = Math.ceil(width * ratio);
    canvas.height = Math.ceil(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    metrics = { width, height, columns, rows, tileW, tileH, stepX, stepY, lightTheme: document.documentElement.dataset.theme === 'light', baseOpacity: Number(style.getPropertyValue('--bg-glyph-opacity')) };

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
    wakes.clear();
    walkers.length = 0;
    runs.length = 0;
    nextRun = Math.max(age, introDuration) + between(0.9, 1.6);
    const heroBounds = hero.getBoundingClientRect();
    const textBounds = [...hero.querySelectorAll('#hero-title, .hero__eyebrow, .hero__name, .hero__role, .hero__actions, .hero-email, .hero__socials, .hero__interests, .portrait__caption, .hero__motion-controls, .hero__scroll')]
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
        threshold: Math.random(), glyph: randomGlyph(), phase: Math.random() * 6.28,
        filled: Math.random() < (coarse.matches ? 0.68 : 0.9),
        revealAt: distance * (introDuration - 0.28), level: -1
      };
      draw(index);
    }
    schedule();
  }

  function ignite(index, strength, release, attack = between(0.25, 0.4), color = 1, peak = 0.35) {
    const cell = cells[index];
    if (!cell || (cell.readyAt ?? 0) > age) return;
    const until = age + attack + release;
    cell.readyAt = until + 0.3;
    sparks.set(index, { color, strength, attack, release, peak, start: age, until });
  }

  function updateRuns() {
    if (age >= nextRun) {
      nextRun = age + between(0.9, 1.6);
      if (runs.length < 4) {
        const choice = Math.random();
        const vertical = choice >= 0.85;
        const direction = choice < 0.65 || vertical ? 1 : -1;
        const { columns, rows } = metrics;
        const length = Math.min(Math.floor(between(5, 10)), vertical ? rows : columns);
        const lines = vertical ? columns : rows;
        const prior = vertical ? lastColumn : lastRow;
        let line = Math.floor(Math.random() * (lines - Number(prior >= 0 && lines > 1)));
        if (lines > 1 && prior >= 0 && line >= prior) line++;
        if (vertical) lastColumn = line; else lastRow = line;
        const start = Math.floor(Math.random() * (1 + (vertical ? rows : columns) - length));
        runs.push({ vertical, direction, line, start, length, offset: 0, next: age, leaf: Math.random() < 1 / 12 });
      }
    }
    for (let index = runs.length - 1; index >= 0; index--) {
      const run = runs[index];
      if (age < run.next) continue;
      if (run.offset >= run.length) {
        runs.splice(index, 1);
        continue;
      }
      const progress = run.offset / Math.max(1, run.length - 1);
      const coordinate = run.start + (run.direction > 0 ? run.offset : run.length - 1 - run.offset);
      ignite(indexAt(run.vertical ? run.line : coordinate, run.vertical ? coordinate : run.line),
        0.17 + progress * 0.11, between(1.6, 2.2), 0.25, run.leaf ? 3 : progress < 0.55 ? 1 : 2, 0.30);
      run.offset++;
      run.next = age + (run.offset === run.length ? 2.45 : between(0.14, 0.2));
    }
  }

  function indexAt(column, row) {
    if (column < 0 || row < 0 || column >= metrics.columns || row >= metrics.rows) return -1;
    return row * metrics.columns + column;
  }

  function wakePointer(elapsed) {
    if (!pointer || elapsed <= 0) return;
    wakeSample ??= { x: pointer.x, y: pointer.y, stir: 0, presence: 0 };
    const sample = wakeSample;
    const follow = 1 - Math.exp(-elapsed / .07);
    const dx = (pointer.x - sample.x) * follow;
    const dy = (pointer.y - sample.y) * follow;
    sample.x += dx;
    sample.y += dy;
    sample.stir += (clamp(Math.hypot(dx, dy) / elapsed / 1350) - sample.stir) * (1 - Math.exp(-elapsed / .15));
    sample.presence += (1 - sample.presence) * (1 - Math.exp(-elapsed / .25));
    if (age < nextWakeSample) return;
    nextWakeSample = age + .065;
    const { columns, rows, stepX, stepY, lightTheme } = metrics;
    const radius = 120 * (1 + .25 * sample.stir);
    const left = Math.max(0, Math.floor((sample.x - radius) / stepX));
    const right = Math.min(columns - 1, Math.floor((sample.x + radius) / stepX));
    const top = Math.max(0, Math.floor((sample.y - radius) / stepY));
    const bottom = Math.min(rows - 1, Math.floor((sample.y + radius) / stepY));
    for (let row = top; row <= bottom; row++) {
      for (let column = left; column <= right; column++) {
        const index = row * columns + column;
        if (wakes.has(index)) continue;
        const cell = cells[index];
        if (!cell.filled) continue;
        const falloff = ease(clamp(1 - Math.hypot(cell.x - sample.x, cell.y - sample.y) / radius));
        const noise = Math.sin(cell.phase + age * .48) * .11;
        const chance = falloff * sample.presence * (.76 + .12 * sample.stir);
        if (!falloff || chance <= .16 + cell.threshold * .68 + noise) continue;
        wakes.set(index, {
          start: age,
          end: age + wakeAttack + wakeHold + wakeFade,
          next: age + between(.5, 1),
          glyph: cell.glyph,
          strength: (.24 + .26 * Math.sqrt(falloff)) * (.88 + .12 * sample.stir),
          color: Math.random() < 1 / 15 ? 3 : falloff > .55 ? 2 : lightTheme ? 4 : 1
        });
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
        ignite(cell, walker.branch ? 0.15 : 0.24, 1.56);
        walker.steps--;
        walker.next += 0.055;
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
      const events = cells.length * elapsed * 0.0135;
      for (let event = 0; event < Math.floor(events + Math.random()); event++) {
        ignite(Math.floor(Math.random() * cells.length), between(0.14, 0.26), between(1.2, 2.0), between(0.25, 0.4), Math.random() < 1 / 24 ? 3 : 1);
      }
      updateRuns();
      wakePointer(elapsed);
      moveWalkers();
    }
    for (const [index, spark] of sparks) {
      draw(index);
      if (spark.until <= age) sparks.delete(index);
    }
    for (const [index, wake] of wakes) {
      if (age >= wake.next && wake.end - age > .25) {
        wake.glyph = randomGlyph();
        wake.next = age + between(.5, 1);
      }
      draw(index);
      if (age >= wake.end) wakes.delete(index);
    }
    // Stagger the ambient pass by row. Active cells still update every frame.
    const stride = age < introDuration ? 3 : coarse.matches ? 12 : 8;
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
    if (!running() || !finePointer.matches || event.pointerType === 'touch') return;
    const point = localPoint(event);
    pointer = point;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { pointer = wakeSample = undefined; });
  hero.addEventListener('click', (event) => {
    if (!running() || !metrics || !event.detail || event.target.closest('button, a')) return;
    const { x, y } = localPoint(event);
    const column = Math.floor(x / metrics.stepX);
    const row = Math.floor(y / metrics.stepY);
    const index = indexAt(column, row);
    if (index < 0) return;
    ignite(index, 0.30, 1.92);
    for (const direction of [-1, 1]) {
      if (walkers.length >= 32) break;
      walkers.push({
        column, row, direction, next: age + 0.055, branch: false,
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

  let resizeTimer;
  function resize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(reset, 100);
  }
  new ResizeObserver(resize).observe(canvas);
  screen.orientation?.addEventListener('change', resize);
  connection?.addEventListener('change', reset);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(hero);
  new MutationObserver(reset).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme', 'data-low-power']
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

export function startQuietGlyphs(section) {
  const canvas = section.querySelector('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let shown = false;
  let timer;
  let phase = 0;
  function paint() {
    const { clientWidth: width, clientHeight: height } = canvas;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    const style = getComputedStyle(section);
    context.fillStyle = style.getPropertyValue('--bg-glyph').trim();
    context.font = '14px ' + style.getPropertyValue('--font-mono');
    context.globalAlpha = .16;
    let index = 0;
    const step = document.documentElement.hasAttribute('data-low-power') ? 40 : 26;
    for (let y = 16; y < height; y += step) {
      for (let x = 8; x < width; x += step) {
        context.fillText(glyphs[(index * 7 + Math.floor(index / 13) + (index % 17 === 0 ? phase : 0)) % glyphs.length], x, y);
        index++;
      }
    }
  }
  function sync() {
    clearInterval(timer);
    if (!shown || document.hidden) return;
    paint();
    if (!reduced.matches && !document.documentElement.hasAttribute('data-low-power')) {
      timer = setInterval(() => { phase++; paint(); }, 950);
    }
  }
  new IntersectionObserver(([entry]) => { shown = entry.isIntersecting; sync(); }).observe(section);
  new ResizeObserver(sync).observe(canvas);
  new MutationObserver(sync).observe(document.documentElement, { attributeFilter: ['data-theme', 'data-low-power'] });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
}
