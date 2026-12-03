import './theme.js';

const root = document.documentElement;
const loader = document.querySelector('.loader');

let cancelRun;

if (root.dataset.loader === 'pending') showLoader();
window.addEventListener('pageshow', ({ persisted }) => {
  if (persisted) showLoader();
});
window.addEventListener('pagehide', () => cancelRun?.());

function showLoader() {
  cancelRun?.();
  const main = document.querySelector('main');
  const skip = loader.querySelector('button');
  const progress = loader.querySelector('[role="progressbar"]');
  const live = document.querySelector('#loading-status');
  const startedAt = performance.now();
  const events = new AbortController();
  const options = { signal: events.signal };
  let exiting = false;

  let removal;
  root.dataset.loader = 'pending';
  live.textContent = '';
  document.body.prepend(loader);
  const exitDuration = parseFloat(getComputedStyle(loader).getPropertyValue('--duration-exit'));
  document.dispatchEvent(new Event('loader:start'));

  main.inert = true;
  loader.classList.add('loader--active');

  skip.addEventListener('click', exit, options);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      exit();
    }
  }, options);

  const staticLoader = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fadeIn = 250;
  const readyHold = 300;
  const exitAt = staticLoader ? 700 : 3650;
  const fillDuration = exitAt - fadeIn - readyHold;
  const barSteps = 40;
  const logoSteps = 10;
  const statusInterval = 1200;
  const label = loader.querySelector('#loading-label');
  const percentage = loader.querySelector('.loader__percentage');
  let frame;
  let lastStep = -1;
  let assetsReady = false;

  const style = getComputedStyle(main);
  const fonts = [
    ['italic 400', style.getPropertyValue('--font-status'), 'Analyze Design Build'],
    ['400', style.getPropertyValue('--font-mono'), 'CHARLENE MAE TIBOR ADILLE SKIP PORTFOLIO LOADING READY ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%+=<>/?'],
    ['400', style.getPropertyValue('--font-body'), 'Portfolio Pause animation'],
    [style.getPropertyValue('--font-display-weight'), style.getPropertyValue('--font-display'), 'Charlene Mae Tibor Adille']
  ];
  Promise.allSettled(fonts.map(([weight, family, sample]) =>
    document.fonts.load(`${weight.trim()} 16px ${family.trim()}`, sample)
  )).then(() => { assetsReady = true; });

  const earliestExit = setTimeout(() => {
    if (assetsReady) exit();
  }, exitAt);
  const deadline = setTimeout(exit, staticLoader ? 1100 : 5000 - exitDuration);
  frame = requestAnimationFrame(update);
  cancelRun = reset;

  function update(now) {
    const elapsed = now - startedAt;
    const time = Math.min(1, Math.max(0, (elapsed - fadeIn) / fillDuration));
    const eased = time * time * (3 - 2 * time);
    const step = Math.floor(eased * barSteps);
    const stage = String(Math.min(2, Math.floor(elapsed / statusInterval)));
    if (loader.dataset.stage !== stage) loader.dataset.stage = stage;
    if (step !== lastStep) {
      const ariaValue = Math.floor(step / 10) * 25;
      if (ariaValue !== Math.floor(lastStep / 10) * 25) {
        progress.setAttribute('aria-valuenow', String(ariaValue));
      }
      lastStep = step;
      const value = step / barSteps;
      loader.style.setProperty('--progress', value);
      loader.style.setProperty('--logo-inset', `${100 - Math.floor(step / (barSteps / logoSteps)) * 100 / logoSteps}%`);
      percentage.textContent = `${String(Math.round(value * 100)).padStart(3, '0')}%`;

      if (step === barSteps) {
        label.textContent = 'PORTFOLIO READY';
        loader.dataset.ready = '';
      }
    }

    if (elapsed >= exitAt && assetsReady) exit();
    else frame = requestAnimationFrame(update);
  }

  function exit() {
    if (exiting) return;
    exiting = true;
    events.abort();
    clearTimeout(earliestExit);
    clearTimeout(deadline);
    cancelAnimationFrame(frame);

    progress.setAttribute('aria-valuenow', '100');
    loader.classList.add('loader--leaving');
    if (document.activeElement === skip) skip.blur();
    loader.inert = true;
    root.dataset.loader = 'leaving';
    document.dispatchEvent(new Event('loader:done'));

    removal = setTimeout(() => {
      reset();
      // Restore the initial position once touch browsers can scroll the page again.
      if (!location.hash) scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.querySelector('#home').focus({ preventScroll: true });
      live.textContent = 'Loading complete';
    }, exitDuration);
  }

  function reset() {
    events.abort();
    clearTimeout(earliestExit);
    clearTimeout(deadline);
    clearTimeout(removal);
    cancelAnimationFrame(frame);
    loader.remove();
    loader.inert = false;
    loader.classList.remove('loader--active', 'loader--leaving');
    delete loader.dataset.ready;
    delete loader.dataset.stage;
    loader.style.removeProperty('--progress');
    loader.style.removeProperty('--logo-inset');
    progress.setAttribute('aria-valuenow', '0');
    label.textContent = 'PORTFOLIO LOADING';
    percentage.textContent = '000%';
    delete root.dataset.loader;
    main.inert = false;
    cancelRun = undefined;
  }
}
