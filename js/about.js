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
let scheduled;
const restingTop = index => 112 + index * 24;
function updateEducation() {
  scheduled = undefined;
  const sticky = !reduced.matches;
  let current = 0;
  let level = 0;
  const tops = education.map(card => card.getBoundingClientRect().top);
  tops.forEach((top, index) => {
    const threshold = sticky ? restingTop(index) : Math.min(240, innerHeight * .36);
    if (top <= threshold + 2) current = index;
    if (index && sticky) level = Math.max(level, index - Math.min(1, Math.max(0, (top - threshold) / 96)));
  });
  chips.forEach((chip, index) => {
    if (index === current) chip.setAttribute('aria-current', 'true');
    else chip.removeAttribute('aria-current');
    const card = education[index];
    const depth = sticky ? Math.max(0, level - index) : 0;
    card.toggleAttribute('data-active', index === current);
    card.style.setProperty('--stack-scale', Math.max(.84, 1 - depth * .045));
    card.style.setProperty('--stack-shade', Math.min(.2, depth * .065));
  });
}
function scheduleEducation() {
  scheduled ??= requestAnimationFrame(updateEducation);
}
chips.forEach((chip, index) => chip.addEventListener('click', () => {
  const offset = reduced.matches ? 112 : restingTop(index);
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

const statLinks = [...section.querySelectorAll('.about-stat a')];
statLinks.forEach((link, index) => link.addEventListener('keydown', event => {
  const direction = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  if (!direction) return;
  event.preventDefault();
  statLinks[(index + direction + statLinks.length) % statLinks.length].focus();
}));

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    revealObserver.unobserve(target);
    if (reduced.matches) return;
    const educationHeader = target.matches('.about-education__header');
    target.animate([
      { opacity: 0, transform: educationHeader ? 'translateY(18px)' : 'translateY(22px) scale(.985)', filter: educationHeader ? 'none' : 'blur(8px)' },
      { opacity: 1, transform: 'none', filter: 'none' }
    ], {
      duration: educationHeader ? 560 : 680,
      delay: 30 + (Number(target.dataset.aboutStagger) || 0) * 90,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'backwards'
    });
  });
}, { rootMargin: '-24px' });
section.querySelectorAll('.about-intro, .about-block__header, .about-stat, .about-subcard, .about-education__header, .about-end').forEach(node => {
  if (node.matches('.about-stat, .about-subcard')) node.dataset.aboutStagger = [...node.parentElement.children].indexOf(node);
  revealObserver.observe(node);
});
reduced.addEventListener('change', () => {
  if (reduced.matches) section.getAnimations({ subtree: true }).forEach(animation => {
    if (animation instanceof Animation && !(animation instanceof CSSAnimation || animation instanceof CSSTransition)) animation.cancel();
  });
});
