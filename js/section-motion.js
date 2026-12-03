const targets = [...document.querySelectorAll('[data-scroll-motion]')];
const viewportInset = 60;
let frame;
let settled;

function update() {
  frame = undefined;
  const outside = targets.map(node => {
    const dialog = node.closest('dialog');
    if (dialog && !dialog.open) return true;
    const bounds = node.getBoundingClientRect();
    const height = node.offsetHeight;
    const translateY = parseFloat(getComputedStyle(node).translate.split(' ')[1]) || 0;
    // Undo the animated translate and centered scale to recover layout edges.
    const top = bounds.top + bounds.height / 2 - translateY - height / 2;
    const clip = dialog?.getBoundingClientRect();
    const start = Math.max(viewportInset, clip?.top ?? 0);
    const end = Math.min(innerHeight - viewportInset, clip?.bottom ?? innerHeight);
    return !height || top >= end || top + height <= start;
  });
  targets.forEach((node, index) => node.classList.toggle('scroll-motion-outside', outside[index]));
}

function schedule() {
  frame ??= requestAnimationFrame(update);
}

function onScroll() {
  schedule();
  clearTimeout(settled);
  settled = setTimeout(schedule, 150);
}

document.addEventListener('scroll', onScroll, { capture: true, passive: true });
document.addEventListener('scrollend', schedule, { capture: true, passive: true });
for (const event of ['resize', 'orientationchange', 'load', 'pageshow', 'hashchange', 'popstate']) {
  window.addEventListener(event, schedule);
}
for (const event of ['click', 'keydown', 'loader:done', 'resume:open', 'close', 'load']) {
  document.addEventListener(event, schedule, true);
}
document.fonts.ready.then(schedule);
document.fonts.addEventListener('loadingdone', schedule);
const layout = new ResizeObserver(schedule);
layout.observe(document.body);
targets.forEach(node => layout.observe(node));
new MutationObserver(schedule).observe(document.documentElement, {
  attributes: true, attributeFilter: ['data-theme']
});
schedule();
