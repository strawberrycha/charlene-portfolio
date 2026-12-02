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
const profile = section.querySelector('.about-profile');
const profileObserver = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  profileObserver.disconnect();
  if (reduced.matches || !matchMedia('(min-width: 1024px)').matches || document.hidden) return;
  profile.querySelectorAll('.about-callouts li').forEach((item, index) => {
    const options = { duration: 440, delay: index * 120, easing: 'ease-out', fill: 'backwards' };
    item.querySelector('p').animate([{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], options);
    item.querySelector('path').animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], options);
  });
}, { threshold: .2 });
profileObserver.observe(profile);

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
