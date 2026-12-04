import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ExternalLink,
  ArrowUpRight,
  Check,
  Share2,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Mail,
} from 'lucide-react';
import type { ProjectItem } from './data';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onInquire: () => void;
}

type SlideImage = { src: string; alt: string; preview?: string; width?: number; height?: number };
type ModalSlide = SlideImage & { label: string; mobile?: SlideImage; smallScreenSrc?: string };

const SLIDE_LABELS = [
  'Primary Interface & Overview',
  'Core Workflow & Module View',
  'System Architecture & Detail Screen',
];

function CaseStudyEvidence({ story, stack }: { story: NonNullable<ProjectItem['caseStudy']>; stack: string[] }) {
  return (
    <>
      {(story.challenge || story.solution) && (
        <div className="career-case__section career-case__summary">
          {story.challenge && <div><h4>The Challenge</h4><p>{story.challenge}</p></div>}
          {story.solution && <div><h4>The Solution</h4><p>{story.solution}</p></div>}
        </div>
      )}
      {(story.role || story.context || stack.length > 0) && (
        <section className="career-case__section" aria-label="Project stats">
          <h4>Project stats</h4>
          <dl className="career-case__stats">
            {story.role && <div><dt>Role</dt><dd>{story.role}</dd></div>}
            {story.context && <div><dt>Context</dt><dd>{story.context}</dd></div>}
            {stack.length > 0 && <div><dt>Tech Stack</dt><dd><ul>{stack.map(tech => <li key={tech}>{tech}</li>)}</ul></dd></div>}
          </dl>
        </section>
      )}
    </>
  );
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  onClose,
  onInquire,
}) => {
  const story = project?.caseStudy;
  const [isPhone, setIsPhone] = useState(() => window.matchMedia("(max-width: 639px)").matches);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 639px)");
    const update = () => setIsPhone(media.matches);
    media.addEventListener("change", update);
    update();
    return () => media.removeEventListener("change", update);
  }, []);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [fitContain, setFitContain] = useState<boolean>(false);
  const [overviewMobile, setOverviewMobile] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [shareError, setShareError] = useState(false);
  const shareTimerRef = useRef<number | null>(null);
  const pointerStartXRef = useRef<number | null>(null);

  const slides = React.useMemo<ModalSlide[]>(() => {
    if (!project) return [];
    if (project.caseStudy) return project.caseStudy.slides ?? [];
    const raw = [project.col1Image1, project.col1Image2, project.col2Image].filter(
      Boolean
    );
    return Array.from(new Set(raw)).map((src, index) => ({
      src,
      label: SLIDE_LABELS[index] || `Screen ${index + 1}`,
      alt: `${project.name} — ${SLIDE_LABELS[index] || `Screen ${index + 1}`}`,
    }));
  }, [project]);

  const goPrevSlide = useCallback(() => {
    if (slides.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const goNextSlide = useCallback(() => {
    if (slides.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (project) {
      setActiveIndex(0);
      setFitContain(Boolean(project.caseStudy));
      setOverviewMobile(false);
      setShareCopied(false);
      setShareError(false);
    }
    return () => {
      if (shareTimerRef.current) {
        window.clearTimeout(shareTimerRef.current);
      }
    };
  }, [project]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (slides.length > 1) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          goNextSlide();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goPrevSlide();
        }
      }
    };
    if (project) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose, slides.length, goNextSlide, goPrevSlide]);

  if (!project) return null;

  const copyTextToClipboard = async (text: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below if iframe clipboard permission is restricted
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      return document.execCommand('copy');
    } finally {
      document.body.removeChild(textarea);
    }
  };


  const activeSlide = slides[activeIndex];
  const phoneFrame = activeSlide?.mobile ? "screenshot" : activeSlide?.smallScreenSrc ? "diagram" : "fallback";

  const directProjectUrl = story
    ? new URL(`?project=${encodeURIComponent(project.id)}`, window.location.href).href
    : new URL("#project-" + project.id, window.location.href).href;

  const handleShareProject = async () => {
    if (story && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: project.name, url: directProjectUrl });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    setShareError(false);
    if (story) {
      const focus = document.activeElement?.shadowRoot?.activeElement ?? document.activeElement;
      let copied = false;
      try { copied = await copyTextToClipboard(directProjectUrl); }
      catch { /* The status below reports a copy failure. */ }
      if (focus instanceof HTMLElement) focus.focus({ preventScroll: true });
      if (!copied) {
        setShareCopied(false);
        setShareError(true);
        return;
      }
    } else {
      void copyTextToClipboard(directProjectUrl);
    }

    if (shareTimerRef.current) {
      window.clearTimeout(shareTimerRef.current);
    }
    setShareCopied(true);
    shareTimerRef.current = window.setTimeout(() => {
      setShareCopied(false);
    }, 2600);
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className={'fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 sm:p-6' + (story ? ' career-case-backdrop' : '')}
        >
          {/* Floating 'Copied!' Toast Notification */}
          <AnimatePresence>
            {shareCopied && (
              <motion.div
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, y: -16, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                onClick={(e) => e.stopPropagation()}
                className="fixed top-6 left-1/2 -translate-x-1/2 z-[120] inline-flex items-center gap-2.5 rounded-full border border-accent/60 bg-surface/95 backdrop-blur-xl px-4 py-2 text-xs font-medium text-text-primary shadow-xl max-w-[92vw]"
              >
                <span className="w-5 h-5 rounded-full bg-accent/20 text-accent flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </span>
                <span className="font-semibold text-text-primary shrink-0">
                  Copied!
                </span>
                <span className="font-mono text-[11px] text-accent truncate max-w-[220px] sm:max-w-[320px]">
                  {directProjectUrl}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label={`${project.name} Case Study`}
            onKeyDown={event => {
              if (event.key !== 'Tab') return;
              const items = event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]),a[href]');
              const first = items[0], last = items[items.length - 1];
              if (event.shiftKey ? event.target === first : event.target === last) {
                event.preventDefault();
                (event.shiftKey ? last : first)?.focus();
              }
            }}
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className={'relative w-full max-w-4xl rounded-3xl border border-stroke bg-surface text-text-primary p-6 sm:p-10 max-h-[90vh] overflow-y-auto shadow-2xl' + (story ? ' career-case' : '')}
          >
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-accent">
                  {story?.eyebrow ?? <>{project.number} · {project.category}</>}
                </p>
                <h3 className="mt-1 text-3xl sm:text-5xl font-display italic tracking-tight text-text-primary">
                  {project.name}
                </h3>
                {story?.subtitle && <p className="career-case__subtitle">{story.subtitle}</p>}

              </div>

              <div className="flex flex-wrap items-center gap-2">


                {/* Share Direct Project URL Button */}
                <button
                  type="button"
                  onClick={handleShareProject}
                  aria-label={`Share direct link to ${project.name}`}
                  title={story ? 'Share a direct link to this project' : 'Copy direct link to this project'}
                  className={`h-10 px-3.5 rounded-full border inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer shrink-0 ${
                    shareCopied
                      ? 'border-accent bg-accent/15 text-accent'
                      : 'border-stroke bg-bg text-muted hover:text-text-primary hover:border-accent'
                  }`}
                >
                  {shareCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-accent" />
                      <span>{story ? 'Link copied' : 'Copied!'}</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  autoFocus={!story}
                  onClick={onClose}
                  aria-label="Close project preview"
                  className="w-10 h-10 rounded-full border border-stroke bg-bg flex items-center justify-center text-muted hover:text-text-primary hover:border-accent transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {shareError && <p role="status" className="career-case__share-error">⚠ Couldn’t copy the link. Try sharing again.</p>}
            {(
              <>
                {/* Horizontal Interactive Screenshot Carousel */}
                {(!story || slides.length > 0) && <div className="mb-8">
                  {story && slides.some(slide => slide.mobile) && (
                    <div
                      className="career-case__screen-options"
                      role="group"
                      aria-label="Overview screen"
                      data-inactive={!slides[activeIndex]?.mobile || undefined}
                    >
                      <button type="button" aria-pressed={!overviewMobile} onClick={() => setOverviewMobile(false)}>Desktop</button>
                      <button type="button" aria-pressed={overviewMobile} onClick={() => setOverviewMobile(true)}>Mobile</button>
                    </div>
                  )}
                  <div
                    role="region"
                    aria-roledescription="carousel"
                    aria-label={`${project.name} screenshot carousel`}
                    onPointerDown={(e) => {
                      pointerStartXRef.current = e.clientX;
                    }}
                    onPointerUp={(e) => {
                      if (pointerStartXRef.current === null) return;
                      const deltaX = e.clientX - pointerStartXRef.current;
                      pointerStartXRef.current = null;
                      if (Math.abs(deltaX) > 44) {
                        if (deltaX < 0) goNextSlide();
                        else goPrevSlide();
                      }
                    }}
                    onPointerCancel={() => { pointerStartXRef.current = null; }}
                    data-phone-frame={phoneFrame}
                    className={'project-gallery group relative w-full h-[250px] sm:h-[390px] rounded-2xl overflow-hidden border border-stroke bg-bg select-none touch-pan-y' + (story ? ' career-case__gallery' : '')}
                  >
                    {/* Horizontal Sliding Track */}
                    <motion.div
                      animate={{ x: `-${activeIndex * 100}%` }}
                      transition={{
                        type: 'spring',
                        stiffness: 300,
                        damping: 32,
                        mass: 0.85,
                      }}
                      className="flex w-full h-full will-change-transform"
                    >
                      {slides.map((slide, idx) => {
                        const phone = (isPhone || overviewMobile) && Boolean(slide.mobile);
                        const image = phone && slide.mobile ? slide.mobile : slide;
                        const picture = (
                          <img
                            src={image.src}
                            alt={image.alt}
                            width={image.width}
                            height={image.height}
                            srcSet={image.preview ? image.preview + (phone ? ' 390w, ' : ' 960w, ') + image.src + ' ' + image.width + 'w' : undefined}
                            sizes={image.preview ? (phone && fitContain ? '230px' : '(max-width: 639px) calc(100vw - 48px), 820px') : undefined}
                            loading={story && idx !== 0 ? 'lazy' : undefined}
                            decoding={story ? 'async' : undefined}
                            referrerPolicy="no-referrer"
                            draggable={false}
                            className={`w-full h-full transition-all duration-300 block ${
                              fitContain
                                ? 'object-contain p-2 sm:p-4'
                                : 'object-cover object-top'
                            }`}
                          />
                        );
                        return (
                          <div key={slide.src} aria-hidden={activeIndex !== idx} className="w-full h-full shrink-0 relative flex items-center justify-center bg-bg overflow-hidden">
                            {slide.smallScreenSrc ? (
                              <picture>
                                <source media="(max-width: 639px)" srcSet={slide.smallScreenSrc} />
                                {picture}
                              </picture>
                            ) : picture}
                          </div>
                        );
                      })}
                    </motion.div>

                    {/* Subtle Top & Bottom Gradient Vignette for HUD Legibility */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/55 to-transparent"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent"
                    />

                    {/* Top HUD Bar: Frame Counter + Caption + Fit Mode Toggle */}
                    <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2 pointer-events-none">
                      <div aria-live={story ? 'polite' : undefined} className="inline-flex items-center gap-2 rounded-full bg-black/65 backdrop-blur-md border border-white/15 px-3 py-1 text-[11px] font-mono text-white/90">
                        <span className="text-accent">
                          0{activeIndex + 1} / 0{slides.length}
                        </span>
                        <span className="text-white/30">·</span>
                        <span className="truncate max-w-[180px] sm:max-w-[280px]">
                          {slides[activeIndex]?.label ||
                            `Screen ${activeIndex + 1}`}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setFitContain((prev) => !prev)}
                        aria-label={
                          fitContain
                            ? 'Switch to fill cover mode'
                            : 'Switch to fit full screen mode'
                        }
                        title={
                          fitContain ? 'Fill frame (cover)' : 'Fit full screenshot'
                        }
                        className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-black/65 hover:bg-black/85 backdrop-blur-md border border-white/15 hover:border-accent/60 px-2.5 py-1 text-[11px] font-mono text-white/90 transition-colors cursor-pointer"
                      >
                        {fitContain ? (
                          <>
                            <Minimize2 className="w-3 h-3 text-accent" />
                            <span className={story ? undefined : 'hidden sm:inline'}>Fill</span>
                          </>
                        ) : (
                          <>
                            <Maximize2 className="w-3 h-3 text-accent" />
                            <span className={story ? undefined : 'hidden sm:inline'}>Fit Screen</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Left / Right Carousel Arrow Controls */}
                    {slides.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={goPrevSlide}
                          aria-label="Previous screenshot"
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/65 hover:bg-black/85 border border-white/15 hover:border-accent text-white flex items-center justify-center backdrop-blur-md transition-all opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 cursor-pointer shadow-lg"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={goNextSlide}
                          aria-label="Next screenshot"
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/65 hover:bg-black/85 border border-white/15 hover:border-accent text-white flex items-center justify-center backdrop-blur-md transition-all opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 cursor-pointer shadow-lg"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </>
                    )}

                    {/* Bottom Segmented Progress Pills */}
                    {!story && slides.length > 1 && (
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/10">
                        {slides.map((_, idx) => {
                          const isCurrent = activeIndex === idx;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setActiveIndex(idx)}
                              aria-label={`Go to slide ${idx + 1}`}
                              aria-current={isCurrent ? 'true' : undefined}
                              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                                isCurrent
                                  ? 'w-6 bg-accent'
                                  : 'w-1.5 bg-white/40 hover:bg-white/70'
                              }`}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Synchronized Horizontal Filmstrip Thumbnails */}
                  {slides.length > 1 && (
                    <div
                      role="group"
                      aria-label="Project screenshot thumbnails"
                      className="grid grid-cols-3 gap-3 mt-3"
                    >
                      {slides.map((slide, idx) => {
                        const isCurrent = activeIndex === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            aria-label={`Select screenshot ${idx + 1} of ${slides.length}: ${
                              slide.label
                            }`}
                            aria-pressed={isCurrent}
                            onClick={() => setActiveIndex(idx)}
                            className={`group/thumb relative h-16 sm:h-24 rounded-xl overflow-hidden border-2 transition-all cursor-pointer text-left ${
                              isCurrent
                                ? 'border-accent opacity-100 shadow-md shadow-accent/10'
                                : 'border-stroke/60 opacity-55 hover:opacity-90 hover:border-stroke'
                            }`}
                          >
                            <img
                              src={slide.preview ?? slide.src}
                              alt={story ? '' : `${project.name} thumbnail ${idx + 1}`}
                              loading={story ? 'lazy' : undefined}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover object-top block transition-transform duration-300 group-hover/thumb:scale-105"
                            />
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-2.5 py-1.5 flex items-center justify-between">
                              <span className="font-mono text-[10px] text-white/90 truncate">
                                0{idx + 1} ·{' '}
                                {story ? slide.label : idx === 0
                                  ? 'Overview'
                                  : idx === 1
                                  ? 'Workflow'
                                  : 'System View'}
                              </span>
                              {isCurrent && (
                                <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>}

                {story ? <CaseStudyEvidence story={story} stack={project.techStack} /> : <>
                {/* Context First: Problem Solved & Overview */}
                <div className="py-6 border-t border-stroke grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-accent mb-2">
                      The Challenge
                    </p>
                    <p className="text-sm text-text-primary/90 leading-relaxed">
                      {project.problemSolved}
                    </p>
                  </div>

                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-accent mb-2">
                      The Solution
                    </p>
                    <p className="text-sm text-muted leading-relaxed">
                      {project.description}
                    </p>
                  </div>
                </div>

                {/* Project Stats Section (Role, Duration, Tech Stack) */}
                <div className="py-6 border-t border-stroke">
                  <h4 className="font-mono text-xs uppercase tracking-wider text-muted mb-4">
                    Project Stats
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-6">
                    <div className="sm:col-span-4">
                      <span className="text-xs text-muted block mb-1">Role</span>
                      <span className="text-sm font-medium text-text-primary">
                        {project.role}
                      </span>
                    </div>

                    <div className="sm:col-span-3">
                      <span className="text-xs text-muted block mb-1">
                        Stack / Context
                      </span>
                      <span className="text-sm font-medium text-text-primary">
                      </span>
                    </div>

                    <div className="sm:col-span-5">
                      <span className="text-xs text-muted block mb-1">
                        Tech Stack
                      </span>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-text-primary">
                        {project.techStack.map((tech, idx) => (
                          <React.Fragment key={tech}>
                            <span>{tech}</span>
                            {idx < project.techStack.length - 1 && (
                              <span className="text-muted">·</span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                </>}
              </>
            )}


            {/* Footer Actions */}
            {story ? (
              <footer className="career-case__footer">
                {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink size={15} aria-hidden="true" /> Open live site
                </a>}
                <button type="button" className="project-inquire" onClick={onInquire}>
                  <Mail size={15} aria-hidden="true" /> Inquire
                </button>
              </footer>
            ) : <div className="flex flex-wrap items-center justify-between gap-3 pt-6 mt-4 border-t border-stroke">
              <div className="flex flex-wrap items-center gap-2.5">
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-text-primary text-bg hover:opacity-90 px-5 py-2.5 text-xs font-medium inline-flex items-center gap-1.5 transition-opacity"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open live site</span>
                  </a>
                ) : <span className="text-muted text-xs">Live link coming soon</span>}
              </div>
              <button type="button" className="project-inquire" onClick={onInquire}>
                <Mail size={15} aria-hidden="true" /> Inquire
              </button>
            </div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ProjectModal;
