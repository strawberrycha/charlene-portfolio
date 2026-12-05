import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import { PROJECTS, type ProjectItem } from './data';
import { ProjectsSection } from './ProjectsSection';
import { ProjectModal } from './ProjectModal';
import { CustomCursor } from '../tech/CustomCursor';
import styles from '../tech/portfolio.css?inline';
import showcaseStyles from './showcase.css?inline';
import caseStudyStyles from './career-case.css?inline';

const host = document.querySelector<HTMLElement>('#projects-port');
if (host) {
  const shadow = host.attachShadow({ mode: 'open' });
  const css = document.createElement('style');
  css.textContent = styles + '\n' + showcaseStyles + '\n' + caseStudyStyles;
  const mount = document.createElement('div');
  shadow.append(css, mount);
  function Projects() {
    const [selected, select] = useState<ProjectItem | null>(null);
    const opener = useRef<Element | null>(null);
    const inquiryPending = useRef<string | null>(null);
    const openProject = (item: ProjectItem) => {
      opener.current = document.activeElement?.shadowRoot?.activeElement ?? document.activeElement;
      select(item);
    };
    useEffect(() => {
      host!.hidden = false;
      const fallback = host!.nextElementSibling as HTMLElement | null;
      if (fallback) fallback.hidden = true;
      const fromHash = () => {
        const sharedId = new URLSearchParams(location.search).get('project');
        const shared = PROJECTS.find(item => item.id === sharedId && item.caseStudy);
        if (shared) {
          openProject(shared);
          return;
        }
        const project = PROJECTS.find(item => location.hash === '#project-' + item.id);
        if (project) openProject(project);
      };
      const open = (event: Event) => {
        const item = PROJECTS.find(item => item.name === (event as CustomEvent).detail);
        if (item) openProject(item);
      };
      window.addEventListener('hashchange', fromHash);
      window.addEventListener('portfolio:project', open);
      fromHash();
      return () => {
        window.removeEventListener('hashchange', fromHash);
        window.removeEventListener('portfolio:project', open);
      };
    }, []);
    useEffect(() => {
      if (!selected) {
        if (inquiryPending.current) {
          const project = inquiryPending.current;
          inquiryPending.current = null;
          window.dispatchEvent(new CustomEvent("portfolio:contact", { detail: { opener: opener.current, project } }));
        }
        return;
      }
      const overflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      shadow.querySelector<HTMLElement>('[aria-label="Close project preview"]')?.focus({ preventScroll: true });
      return () => {
        document.body.style.overflow = overflow;
        if (opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true });
      };
    }, [selected]);
    return <MotionConfig reducedMotion="user">
      <CustomCursor host={host!} />
      <ProjectsSection onSelectProject={openProject} />
      <ProjectModal project={selected} onClose={() => select(null)} onInquire={() => {
        inquiryPending.current = selected?.name ?? null;
        select(null);
      }} />
    </MotionConfig>;
  }
  createRoot(mount).render(<Projects />);
}
