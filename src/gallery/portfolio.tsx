import React, { useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import { ExplorationsSection } from './ExplorationsSection';
import { CustomCursor } from '../tech/CustomCursor';
import styles from '../tech/portfolio.css?inline';

const host = document.querySelector<HTMLElement>('#gallery-port');
if (host) {
  const shadow = host.attachShadow({ mode: 'open' });
  const css = document.createElement('style');
  css.textContent = styles;
  const mount = document.createElement('div');
  shadow.append(css, mount);
  function PortfolioGallery() {
    useLayoutEffect(() => {
      host!.hidden = false;
      const fallback = host!.nextElementSibling as HTMLElement | null;
      if (fallback) fallback.hidden = true;
    }, []);
    return <MotionConfig reducedMotion="user">
      <CustomCursor host={host!} />
      <ExplorationsSection />
    </MotionConfig>;
  }
  createRoot(mount).render(<PortfolioGallery />);
}
