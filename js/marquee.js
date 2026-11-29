const marquee = document.querySelector('.skills-marquee');
const pause = marquee.querySelector('button');
pause.hidden = false;
pause.addEventListener('click', () => {
  const paused = pause.getAttribute('aria-pressed') === 'false';
  pause.setAttribute('aria-pressed', String(paused));
  pause.textContent = paused ? 'Resume skills strip' : 'Pause skills strip';
  marquee.classList.toggle('skills-marquee--paused', paused);
});
