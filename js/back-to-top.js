const link = document.querySelector('.back-to-top');
const hero = document.querySelector('#home');
const observer = new IntersectionObserver(([entry]) => {
  link.hidden = entry.isIntersecting || entry.boundingClientRect.bottom > 0;
});
observer.observe(hero);
