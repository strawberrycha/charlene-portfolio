const section = document.querySelector('#about');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const cards = section.querySelectorAll('.about-stat');

const statsObserver = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    statsObserver.unobserve(target);
    if (reduced.matches || document.hidden) continue;
    const node = target.querySelector('.about-stat__value');
    if (!node.dataset.count) {
      node.animate([{ opacity: .6 }, { opacity: 1 }], { duration: 400 });
      continue;
    }
    const finish = Number(node.dataset.count);
    const start = performance.now();
    let prior = finish;
    function count(now) {
      const t = reduced.matches || document.hidden ? 1 : Math.min(1, (now - start) / 900);
      const value = Math.round(finish * (1 - (1 - t) ** 3));
      if (value !== prior) { prior = value; node.textContent = String(value).padStart(2, '0'); }
      if (t < 1) requestAnimationFrame(count);
    }
    requestAnimationFrame(count);
  }
}, { threshold: .3 });
cards.forEach(card => statsObserver.observe(card));
const stack = section.querySelector('.about-education__stack');
const education = [...stack.children];
const chips = [...section.querySelectorAll('.about-education__chips button')];
const desktop = matchMedia('(min-width: 1024px)');
let scheduled;
function updateEducation() {
  scheduled = undefined;
  const sticky = desktop.matches && !reduced.matches;
  const marker = sticky ? 184 : Math.min(240, innerHeight * .36);
  let current = 0;
  education.forEach((card, index) => {
    if (card.getBoundingClientRect().top <= marker) current = index;
  });
  chips.forEach((chip, index) => {
    if (index === current) chip.setAttribute('aria-current', 'true');
    else chip.removeAttribute('aria-current');
    education[index].toggleAttribute('data-covered', sticky && index < current);
  });
}
function scheduleEducation() {
  scheduled ??= requestAnimationFrame(updateEducation);
}
chips.forEach((chip, index) => chip.addEventListener('click', () => {
  const offset = desktop.matches && !reduced.matches ? 112 + index * 16 : 112;
  const gap = parseFloat(getComputedStyle(stack).rowGap);
  const offsetTop = education.slice(0, index).reduce((total, card) => total + card.offsetHeight + gap, 0);
  const origin = stack.getBoundingClientRect().top + scrollY;
  scrollTo({ top: origin + offsetTop - offset, behavior: reduced.matches ? 'instant' : 'smooth' });
}));
section.querySelector('.about-education__chips').hidden = false;
addEventListener('scroll', scheduleEducation, { passive: true });
addEventListener('resize', scheduleEducation, { passive: true });
reduced.addEventListener('change', scheduleEducation);
scheduleEducation();

const board = section.querySelector('.about-profile');
const photo = board.querySelector('.about-profile__photo');
const notes = [...board.querySelectorAll('.about-callouts li')];
const lines = [...board.querySelectorAll('.about-connectors g')];
const anchors = [[.46, .10], [.60, .86], [.52, .52], [.60, .24], [.74, .40], [.50, .70]];

function drawConnectors() {
  const area = board.getBoundingClientRect();
  const figure = photo.getBoundingClientRect();
  notes.forEach((note, i) => {
    const box = note.getBoundingClientRect();
    const [anchorX, anchorY] = anchors[i];
    const x = (i < 3 ? box.right : box.left) - area.left;
    const y = box.top + box.height / 2 - area.top;
    const endX = figure.left + figure.width * anchorX - area.left;
    const endY = figure.top + figure.height * anchorY - area.top;
    const span = endX - x;
    const bend = ((i * 17 + 11) % 29) - 14;
    lines[i].querySelector('path').setAttribute('d', 'M' + x + ' ' + y + 'C' +
      (x + span * .34) + ' ' + (y + bend) + ' ' + (endX - span * .24) + ' ' + (endY - bend) + ' ' + endX + ' ' + endY);
    const circle = lines[i].querySelector('circle');
    circle.setAttribute('cx', endX);
    circle.setAttribute('cy', endY);
  });
}
const boardResize = new ResizeObserver(drawConnectors);
[board, photo, ...notes].forEach(element => boardResize.observe(element));
document.fonts.ready.then(drawConnectors);
const boardReveal = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  boardReveal.disconnect();
  if (reduced.matches) return;
  section.querySelector('#about-block-2').animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 500, pseudoElement: '::after' });
  if (!matchMedia('(min-width: 768px)').matches) return;
  lines.forEach((line, i) => {
    const options = { duration: 540, delay: i * 90, fill: 'backwards', easing: 'ease-out' };
    line.querySelector('path').animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], options);
    line.querySelector('circle').animate([{ opacity: 0 }, { opacity: 1 }], { ...options, duration: 140, delay: options.delay + 400 });
  });
}, { threshold: .1 });
boardReveal.observe(board);
