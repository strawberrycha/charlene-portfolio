const bar = document.querySelector('.scroll-progress');
let frame;
function draw() {
  const distance = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = 'scaleX(' + (distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0) + ')';
  frame = undefined;
}
function schedule() { frame ??= requestAnimationFrame(draw); }
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
new ResizeObserver(schedule).observe(document.body);
draw();
