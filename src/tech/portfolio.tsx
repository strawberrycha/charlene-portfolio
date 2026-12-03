import '../credentials/portfolio';
import '../gallery/portfolio';
import '../projects/portfolio';
import React, { useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import { CustomCursor } from './CustomCursor';
import { TechStackSection } from './TechStackSection';
import { localIcons } from './local-icons';
import styles from './portfolio.css?inline';

const host = document.querySelector<HTMLElement>('#tech-port');
if (host) {
  for (const card of document.querySelectorAll<HTMLElement>('[data-tech-card]')) {
    const icon = card.querySelector('svg');
    if (icon && card.dataset.techCard) localIcons.set(card.dataset.techCard, icon.outerHTML);
  }

  const shadow = host.attachShadow({ mode: 'open' });
  const css = document.createElement('style');
  css.textContent = styles;
  const mount = document.createElement('div');
  shadow.append(css, mount);

  function PortfolioTech() {
    useLayoutEffect(() => {
      host!.hidden = false;
      host!.parentElement!.removeAttribute('aria-labelledby');
      host!.parentElement!.setAttribute('aria-label', 'Tech Stack');
    }, []);

    return (
      <MotionConfig reducedMotion="user">
        <CustomCursor host={host!} />
        <TechStackSection onSelectProject={project => {
          window.dispatchEvent(new CustomEvent('portfolio:project', { detail: project.name }));
        }} />
      </MotionConfig>
    );
  }

  createRoot(mount).render(<PortfolioTech />);
}
