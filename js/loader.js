import './theme.js';

const root = document.documentElement;
const loader = document.querySelector('.loader');

if (root.dataset.loader === 'pending') {
  showLoader();
} else {
  loader.remove();
}

function showLoader() {
  const main = document.querySelector('main');
  const skip = loader.querySelector('button');
  const progress = loader.querySelector('[role="progressbar"]');
  const live = document.querySelector('#loading-status');
  const timers = [];
  const startedAt = performance.now();
  const exitDuration = parseFloat(getComputedStyle(loader).getPropertyValue('--duration-exit'));
  const events = new AbortController();
  const options = { signal: events.signal };
  let exiting = false;

  try {
    sessionStorage.setItem('cha-loader-seen', '1');
  } catch {
    // The loader can always finish without storage.
  }

  main.inert = true;
  loader.classList.add('loader--active');

  skip.addEventListener('click', exit, options);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      exit();
    }
  }, options);

  for (const [delay, value] of [[1000, 25], [1450, 50], [1900, 75], [2650, 100]]) {
    timers.push(setTimeout(() => progress.setAttribute('aria-valuenow', value), delay));
  }

  const style = getComputedStyle(main);
  const fonts = [
    ['400', style.getPropertyValue('--font-loader'), 'CHA'],
    ['400', style.getPropertyValue('--font-mono'), 'CHARLENE MAE TIBOR ADILLE SKIP PORTFOLIO LOADING ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%+=*<>/?'],
    ['400', style.getPropertyValue('--font-body'), 'Portfolio Pause animation'],
    [style.getPropertyValue('--font-display-weight'), style.getPropertyValue('--font-display'), 'Charlene Mae Tibor Adille']
  ];
  const ready = Promise.allSettled(fonts.map(([weight, family, sample]) =>
    document.fonts.load(`${weight.trim()} 16px ${family.trim()}`, sample)
  ));

  Promise.race([
    ready.then(() => new Promise((resolve) => {
      if (!exiting) timers.push(setTimeout(resolve, Math.max(0, startedAt + 2650 - performance.now())));
    })),
    new Promise((resolve) => timers.push(setTimeout(resolve, 5000 - exitDuration)))
  ]).then(exit);

  function exit() {
    if (exiting) return;
    exiting = true;
    events.abort();
    timers.forEach(clearTimeout);

    progress.setAttribute('aria-valuenow', '100');
    loader.classList.add('loader--leaving');
    if (document.activeElement === skip) skip.blur();
    loader.inert = true;
    root.dataset.loader = 'leaving';
    document.dispatchEvent(new Event('loader:done'));

    setTimeout(() => {
      loader.remove();
      delete root.dataset.loader;
      main.inert = false;
      document.querySelector('#home').focus({ preventScroll: true });
      live.textContent = 'Loading complete';
    }, exitDuration);
  }
}
