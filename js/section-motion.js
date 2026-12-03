// The entrance timing comes from App.tsx in the reference archive.
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    entry.target.classList.toggle('scroll-motion-outside', !entry.isIntersecting);
  }
}, { rootMargin: '-60px 0px' });

document.querySelectorAll('[data-scroll-motion]').forEach(node => observer.observe(node));
