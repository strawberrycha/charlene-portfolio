import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { categories, technologies, projects } from '../../assets/data/tech-stack.js';
import { localIcons } from './local-icons';
import { ViewportButton, ViewportDiv } from './ViewportMotion';
import { LogoLoop, LogoLoopItem } from './LogoLoop';
import { StaggerContainer, FadeInUpItem } from './StaggerFadeInUp';

interface TechStackSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

type TechDiscipline = string;

export interface TechDetailItem {
  id: string;
  name: string;
  category: TechDiscipline;
  level: string;
  experience: string;
  usageSummary: string;
  projectIds: string[];
  featured?: boolean;
}

type ProjectItem = { id: string; name: string; role?: string; url?: string };
const PROJECTS: ProjectItem[] = Object.entries(projects).map(([name, project]) => ({
  id: name, name, ...project,
}));
const DISCIPLINES = categories;
const FILTER_TABS = [...categories, 'All Tools'];
const TECH_ITEMS: TechDetailItem[] = technologies.map(item => ({
  id: item.id,
  name: item.name,
  category: categories[item.category],
  level: categories[item.category],
  experience: item.label.split(' · ').at(-1) ?? item.label,
  usageSummary: item.description,
  projectIds: item.projects,
  featured: item.category === 0,
}));
const renderTechBrandIcon = (id: string, className = 'w-5 h-5') => (
  <span aria-hidden="true" className={className} dangerouslySetInnerHTML={{ __html: localIcons.get(id) ?? '' }} />
);

export const TechStackSection: React.FC<TechStackSectionProps> = ({
  onSelectProject,
}) => {
  const [ribbonPaused, setRibbonPaused] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All Tools');
  const [inspectedTech, setInspectedTech] = useState<TechDetailItem | null>(
    null
  );
  const [mousePos, setMousePos] = useState<{ x: number; y: number; id: string }>({
    x: 0,
    y: 0,
    id: '',
  });

  const categoryRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const techCardRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const techLogos = useMemo<LogoLoopItem[]>(() => TECH_ITEMS.map(item => ({
    node: renderTechBrandIcon(item.id, 'block w-9 h-9'),
    title: item.name,
    hoverColor: 'var(--accent-text)',
  })), []);

  const visibleList = useMemo(() => {
    if (selectedCategory === 'Core Stack') {
      return TECH_ITEMS.filter((item) => item.featured);
    }
    if (selectedCategory === 'All Tools') {
      return TECH_ITEMS;
    }
    return TECH_ITEMS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const modalOpen = inspectedTech !== null;
  const opener = React.useRef<Element | null>(null);
  useEffect(() => {
    if (!modalOpen) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
      if (opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true });
    };
  }, [modalOpen]);

  function trapModalFocus(event: React.KeyboardEvent) {
    if (event.key !== 'Tab') return;
    const controls = event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]');
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey ? event.target === first : event.target === last) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  }

  // Keyboard navigation inside the Technology Inspector Modal (Esc, ArrowLeft, ArrowRight)
  useEffect(() => {
    if (!inspectedTech) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInspectedTech(null);
      } else if (e.key === 'ArrowRight') {
        const idx = visibleList.findIndex((i) => i.id === inspectedTech.id);
        const nextIdx = (idx + 1) % visibleList.length;
        setInspectedTech(visibleList[nextIdx]);
      } else if (e.key === 'ArrowLeft') {
        const idx = visibleList.findIndex((i) => i.id === inspectedTech.id);
        const prevIdx = (idx - 1 + visibleList.length) % visibleList.length;
        setInspectedTech(visibleList[prevIdx]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inspectedTech, visibleList]);

  const handleCardMouseMove = (
    e: React.MouseEvent<HTMLButtonElement>,
    id: string
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      id,
    });
  };

  const handleCategoryKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIdx = (idx + 1) % FILTER_TABS.length;
      setSelectedCategory(FILTER_TABS[nextIdx]);
      categoryRefs.current[nextIdx]?.focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIdx = (idx - 1 + FILTER_TABS.length) % FILTER_TABS.length;
      setSelectedCategory(FILTER_TABS[prevIdx]);
      categoryRefs.current[prevIdx]?.focus();
    }
  };

  const handleTechCardKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    tech: TechDetailItem,
    idx: number
  ) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      opener.current = e.currentTarget;
      setInspectedTech(tech);
      return;
    }

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIdx = (idx + 1) % visibleList.length;
      techCardRefs.current[nextIdx]?.focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIdx = (idx - 1 + visibleList.length) % visibleList.length;
      techCardRefs.current[prevIdx]?.focus();
    }
  };

  const renderTechCard = (tech: TechDetailItem, idx: number) => {
    const isHovered = mousePos.id === tech.id;
    const isOpen = inspectedTech?.id === tech.id;
    const usedInProjects = PROJECTS.filter((p) =>
      tech.projectIds.includes(p.id)
    );

    return (
      <ViewportButton
        key={tech.id}
        ref={(el) => {
          techCardRefs.current[idx] = el;
        }}
        type="button"
        aria-label={`${tech.name} (${tech.level}, ${tech.experience}) — used in ${tech.projectIds.length} projects. Click or press Enter to inspect details.`}
        initial={{ opacity: 0, y: 20, scale: 0.985 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: false, amount: 0.12, margin: '-20px 0px -20px 0px' }}
        transition={{ duration: 0.45, delay: (idx % 3) * 0.05, ease: [0.22, 1, 0.36, 1] }}
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.99 }}
        onClick={(event) => { opener.current = event.currentTarget; setInspectedTech(tech); }}
        onKeyDown={(e) => handleTechCardKeyDown(e, tech, idx)}
        onMouseMove={(e) => handleCardMouseMove(e, tech.id)}
        onMouseLeave={() => setMousePos({ x: 0, y: 0, id: '' })}
        className={`group relative text-left p-6 sm:p-7 rounded-3xl border transition-all duration-300 overflow-hidden cursor-pointer flex flex-col justify-between min-h-[210px] ${
          isOpen
            ? 'bg-surface border-accent shadow-xl shadow-accent/10'
            : 'bg-surface/75 hover:bg-surface border-stroke hover:border-accent/60'
        }`}
      >
        {/* Hover-only radial cursor spotlight glow (never hijacks clicked state) */}
        {isHovered && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-px transition-opacity duration-300"
            style={{
              background: `radial-gradient(260px circle at ${mousePos.x}px ${mousePos.y}px, color-mix(in srgb, var(--accent-fill) 16%, transparent), transparent 75%)`,
            }}
          />
        )}

        <div>
          <div className="relative z-10 flex items-start justify-between gap-3 mb-5">
            <span className="w-11 h-11 rounded-2xl bg-bg/90 border border-stroke group-hover:border-accent/50 text-text-primary group-hover:text-accent flex items-center justify-center transition-colors duration-300 shrink-0">
              {renderTechBrandIcon(tech.id, 'w-5 h-5')}
            </span>

            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted group-hover:text-accent transition-colors pt-1">
              <span>Inspect</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>

          <div className="relative z-10 mb-4">
            <div className="text-[11px] font-mono text-accent mb-1">
              {tech.level} · {tech.experience}
            </div>
            <h3 className="text-xl sm:text-2xl font-display italic text-text-primary group-hover:text-accent group-focus-visible:text-accent transition-colors leading-snug mb-2">
              {tech.name}
            </h3>
            <p className="text-xs sm:text-sm text-muted line-clamp-2 leading-relaxed">
              {tech.usageSummary}
            </p>
          </div>
        </div>

        {/* Footer proof line directly inside the card */}
        <div className="relative z-10 pt-3.5 border-t border-stroke/80 flex items-center justify-between gap-2 text-[11px] font-mono text-muted">
          <span className="truncate">
            {usedInProjects.map((p) => p.name.split(' ')[0]).join(' · ')}
          </span>
          <span className="text-text-primary/80 shrink-0">
            {tech.projectIds.length}{' '}
            {tech.projectIds.length === 1 ? 'project' : 'projects'}
          </span>
        </div>
      </ViewportButton>
    );
  };

  const matchedModalProjects = inspectedTech
    ? PROJECTS.filter((p) => inspectedTech.projectIds.includes(p.id))
    : [];

  return (
    <section
      id="tech-reference"
      tabIndex={-1}
      aria-label="Tech Stack and Ecosystem"
      className="bg-transparent py-24 md:py-36 relative overflow-x-clip focus:outline-none"
    >
      {/* Interactive Verified Programming Languages & Tools Logo Loop */}
      <ViewportDiv
        initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
        whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        viewport={{ once: false, amount: 0.15 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="border-t border-b border-stroke bg-surface/20 py-5 mb-20"
      >
        <LogoLoop
          logos={techLogos}
          speed={ribbonPaused ? 0 : 80}
          direction="left"
          logoHeight={36}
          gap={56}
          hoverSpeed={0}
          scaleOnHover
          fadeOut
          fadeOutWidth={0.12}
          labels="hover"
          muted={0.42}
          draggable={!ribbonPaused}
          intro
          className="text-text-primary"
          ariaLabel="Verified programming languages and tools used in projects"
        />
        <div className="flex justify-end px-6 pt-2">
          <button type="button" aria-pressed={ribbonPaused} onClick={() => setRibbonPaused(paused => !paused)} className="min-h-8 px-3 text-xs text-muted hover:text-text-primary">Pause logo ribbon</button>
        </div>
      </ViewportDiv>

      <div className="max-w-[1240px] mx-auto px-6 md:px-12 lg:px-16">
        {/* Clean Full-Width Editorial Header */}
        <StaggerContainer
          staggerDelay={0.1}
          viewportMargin="-24px 0px -24px 0px"
          className="mb-10 space-y-4"
        >
          <FadeInUpItem className="flex items-center gap-3">
            <span className="w-8 h-px bg-stroke" />
            <span className="text-xs text-muted uppercase tracking-[0.3em]">
              02 / Tech Stack &amp; Ecosystem
            </span>
          </FadeInUpItem>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <FadeInUpItem
              as="h2"
              className="font-display text-4xl sm:text-6xl md:text-7xl font-light tracking-tight text-text-primary leading-[0.95]"
            >
              Tools &amp; <span className="font-display italic">technologies</span>{' '}
              I build with
            </FadeInUpItem>

            <FadeInUpItem
              as="p"
              className="text-sm text-muted max-w-md leading-relaxed"
            >
              Explore the tools I use and the projects I’ve built with them.
            </FadeInUpItem>
          </div>
        </StaggerContainer>

        {/* Clean Discipline Filter Bar */}
        <ViewportDiv
          initial={{ opacity: 0, y: 16, filter: 'blur(5px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
          role="group"
          aria-label="Filter technologies by category"
          className="flex items-center gap-2 overflow-x-auto sm:flex-wrap pb-8 mb-10 border-b border-stroke"
        >
          {FILTER_TABS.map((category, idx) => {
            const isActive = selectedCategory === category;
            const count =
              category === 'Core Stack'
                ? TECH_ITEMS.filter((i) => i.featured).length
                : category === 'All Tools'
                  ? TECH_ITEMS.length
                  : TECH_ITEMS.filter((i) => i.category === category).length;

            return (
              <button
                key={category}
                ref={(el) => {
                  categoryRefs.current[idx] = el;
                }}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedCategory(category)}
                onKeyDown={(e) => handleCategoryKeyDown(e, idx)}
                className={`inline-flex shrink-0 items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap border ${
                  isActive
                    ? 'bg-text-primary text-bg border-text-primary font-medium'
                    : 'bg-surface/60 text-muted border-stroke hover:text-text-primary hover:border-accent/50'
                }`}
              >
                <span>{category}</span>
                <span
                  className={`font-mono text-[10px] ${
                    isActive ? 'text-bg' : 'text-muted'
                  }`}
                >
                  {String(count).padStart(2, '0')}
                </span>
              </button>
            );
          })}
        </ViewportDiv>

        {/* Spacious 3-Column Technology Cards Grid (each card reads cleanly in-place) */}
        {selectedCategory === 'All Tools' ? (
          <div
            className="space-y-14"
            role="group"
            aria-label="All technologies grouped by discipline"
          >
            {DISCIPLINES.map((discipline) => {
              const items = TECH_ITEMS.filter((i) => i.category === discipline);
              return (
                <div key={discipline} className="space-y-5">
                  <div className="flex items-center justify-between border-b border-stroke/70 pb-3">
                    <h4 className="text-xs sm:text-sm font-mono uppercase tracking-[0.22em] text-text-primary">
                      {discipline}
                    </h4>
                    <span className="text-xs font-mono text-muted">
                      {String(items.length).padStart(2, '0')} Tools
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                    {items.map((tech) => {
                      const globalIdx = TECH_ITEMS.findIndex(
                        (t) => t.id === tech.id
                      );
                      return renderTechCard(tech, globalIdx);
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div
            role="group"
            aria-label={`${selectedCategory} technology stack items`}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
          >
            {visibleList.map((tech, idx) => renderTechCard(tech, idx))}
          </div>
        )}
      </div>

      {/* In-Viewport Technology Inspector Modal (opens on click — no scrolling back up needed) */}
      <AnimatePresence>
        {inspectedTech && (
          <motion.div
            key="tech-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`${inspectedTech.name} details and verified projects`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6"
            onClick={() => setInspectedTech(null)}
            onKeyDown={trapModalFocus}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-2xl w-full rounded-3xl bg-surface border border-stroke p-6 sm:p-9 shadow-2xl overflow-hidden max-h-[88vh] overflow-y-auto"
            >
              {/* Top Accent Strip */}
              <div className="absolute top-0 inset-x-0 h-[3px] accent-gradient" />

              {/* Top Controls Row */}
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <span className="w-12 h-12 rounded-2xl bg-bg border border-accent/40 text-accent flex items-center justify-center shrink-0">
                    {renderTechBrandIcon(inspectedTech.id, 'w-6 h-6')}
                  </span>
                  <div>
                    <div className="text-xs font-mono text-accent">
                      {inspectedTech.category}
                    </div>
                    <div className="text-xs font-mono text-muted">
                      {inspectedTech.level} · {inspectedTech.experience}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous technology"
                    onClick={() => {
                      const idx = visibleList.findIndex(
                        (i) => i.id === inspectedTech.id
                      );
                      const prevIdx =
                        (idx - 1 + visibleList.length) % visibleList.length;
                      setInspectedTech(visibleList[prevIdx]);
                    }}
                    className="w-9 h-9 rounded-full bg-bg border border-stroke hover:border-accent text-muted hover:text-text-primary flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next technology"
                    onClick={() => {
                      const idx = visibleList.findIndex(
                        (i) => i.id === inspectedTech.id
                      );
                      const nextIdx = (idx + 1) % visibleList.length;
                      setInspectedTech(visibleList[nextIdx]);
                    }}
                    className="w-9 h-9 rounded-full bg-bg border border-stroke hover:border-accent text-muted hover:text-text-primary flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    autoFocus
                    aria-label="Close technology inspector"
                    onClick={() => setInspectedTech(null)}
                    className="w-9 h-9 rounded-full bg-bg border border-stroke hover:border-accent text-text-primary flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h3 className="text-3xl sm:text-4xl font-display italic text-text-primary mb-3">
                {inspectedTech.name}
              </h3>

              <p className="text-sm sm:text-base text-muted leading-relaxed mb-7">
                {inspectedTech.usageSummary}
              </p>

              {/* Verified Projects Using This Technology */}
              <div className="border-t border-stroke pt-6">
                <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted mb-4">
                  Verified Projects Using {inspectedTech.name} (
                  {matchedModalProjects.length})
                </div>

                <div className="space-y-3">
                  {matchedModalProjects.map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      disabled={!proj.url}
                      onClick={() => {
                        setInspectedTech(null);
                        onSelectProject(proj);
                      }}
                      className="w-full text-left group/proj rounded-2xl bg-bg border border-stroke hover:border-accent focus-visible:border-accent p-4 flex items-center gap-4 cursor-pointer transition-all"
                    >
                      <img
                        src="./assets/brand/logo.svg"
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-16 h-12 rounded-xl object-cover border border-stroke shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-mono text-accent">
                          {proj.role}
                        </div>
                        <div className="text-lg font-display italic text-text-primary truncate group-hover/proj:text-accent transition-colors">
                          {proj.name}
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-muted group-hover/proj:text-accent group-hover/proj:translate-x-0.5 group-hover/proj:-translate-y-0.5 transition-all shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default TechStackSection;
