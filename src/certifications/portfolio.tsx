import React, { useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import { CertificationsSection } from './CertificationsSection';
import { CustomCursor } from '../tech/CustomCursor';
import showcaseStyles from "./showcase.css?inline";
import styles from '../tech/portfolio.css?inline';

const host = document.querySelector<HTMLElement>('#certifications-port');
if (host) {
  const shadow = host.attachShadow({ mode: 'open' });
  const css = document.createElement('style');
  css.textContent = styles + showcaseStyles;
  const mount = document.createElement('div');
  shadow.append(css, mount);
  function PortfolioCertifications() {
    useLayoutEffect(() => {
      host!.hidden = false;
      const fallback = host!.nextElementSibling as HTMLElement | null;
      if (fallback) fallback.hidden = true;
    }, []);
    return <MotionConfig reducedMotion="user">
      <CustomCursor host={host!} />
      <CertificationsSection />
    </MotionConfig>;
  }
  createRoot(mount).render(<PortfolioCertifications />);
}
