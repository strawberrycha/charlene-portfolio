const link = document.querySelector('.back-to-top');
const hero = document.querySelector('#home');
const footerLink = document.querySelector('.collaboration__top');
let pastHero = false;
let footerLinkVisible = false;

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.target === hero) {
      pastHero = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
    } else {
      footerLinkVisible = entry.isIntersecting;
    }
  }
  link.hidden = !pastHero || footerLinkVisible;
});
observer.observe(hero);
if (footerLink) observer.observe(footerLink);
