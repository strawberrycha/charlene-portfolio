import React, { useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import { CertificationsSection } from './CertificationsSection';
import { CustomCursor } from '../tech/CustomCursor';
import styles from '../tech/portfolio.css?inline';

const host = document.querySelector<HTMLElement>('#credentials-port');
if (host) {
  const shadow = host.attachShadow({ mode: 'open' });
  const css = document.createElement('style');
  css.textContent = styles;
  const mount = document.createElement('div');
  shadow.append(css, mount);
  function PortfolioCredentials() {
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
  createRoot(mount).render(<PortfolioCredentials />);
}
