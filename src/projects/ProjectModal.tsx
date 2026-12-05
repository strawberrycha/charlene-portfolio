import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  X,
  ExternalLink,
  Check,
  Share2,
  ChevronLeft,
  ChevronRight,
  Mail,
} from 'lucide-react';
import type { ProjectCaseStudy, ProjectItem, ProjectSlide } from './data';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onInquire: () => void;
}

function CaseStudyEvidence({ story, stack }: { story: ProjectCaseStudy; stack: string[] }) {
  return (
    <>
      {(story.challenge || story.solution) && (
        <div className="career-case__section career-case__summary">
          {story.challenge && <div><h4>The Challenge</h4><p>{story.challenge}</p></div>}
          {story.solution && <div><h4>The Solution</h4><p>{story.solution}</p></div>}
        </div>
      )}
      {Boolean(story.howItWorks?.length) && (
        <section className="career-case__section" aria-label="How it works">
          <h4>How it works</h4>
          <ol className="career-case__steps">{story.howItWorks?.map(step => <li key={step}>{step}</li>)}</ol>
        </section>
      )}
      {(story.role || story.context || story.architecture || stack.length > 0) && (
        <div className="career-case__section">
          <dl className="career-case__stats">
            {story.role && <div><dt>Role</dt><dd><strong>{story.role}</strong></dd></div>}
            {story.context && <div><dt>Context</dt><dd>{story.context}</dd></div>}
            {story.architecture && <div><dt>Architecture</dt><dd>{story.architecture}</dd></div>}
            {stack.length > 0 && <div><dt>Tech Stack</dt><dd><ul>{stack.map(tech => <li key={tech}>{tech}</li>)}</ul></dd></div>}
          </dl>
        </div>
      )}
    </>
  );
}

function GalleryImage({ image, sizes, neighbor = false }: { image: NonNullable<ProjectSlide["desktop"]>; sizes: string; neighbor?: boolean }) {
  return (
    <img
      src={image.src}
      srcSet={image.preview && image.width && image.previewWidth
        ? [image.preview + " " + image.previewWidth + "w", image.src + " " + image.width + "w"].join(", ")
        : undefined}
      sizes={sizes}
      width={image.width}
      height={image.height}
      alt={neighbor ? "" : image.alt}
      data-neighbor={neighbor || undefined}
      decoding="async"
      draggable={false}
    />
  );
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  onClose,
  onInquire,
}) => {
  const story = project?.caseStudy;
  const title = story?.title || project?.name;
  const eyebrow = story?.eyebrow || project?.category;
  const stack = story?.techStack ?? project?.techStack ?? [];
  const liveUrl = story?.liveUrl ?? project?.liveUrl;
  const [isPhone, setIsPhone] = useState(() => window.matchMedia("(max-width: 639px)").matches);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 639px)");
    const update = () => setIsPhone(media.matches);
    media.addEventListener("change", update);
    update();
    return () => media.removeEventListener("change", update);
  }, []);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [mobileSelected, setMobileSelected] = useState(false);
  const reducedMotion = useReducedMotion();
  const [shareCopied, setShareCopied] = useState(false);
  const [shareError, setShareError] = useState(false);
  const shareTimerRef = useRef<number | null>(null);
  const pointerStartXRef = useRef<number | null>(null);

  const slides = React.useMemo<ProjectSlide[]>(() => {
    if (!project) return [];
    if (project.caseStudy?.slides) return project.caseStudy.slides;
    const images = [project.col1Image1, project.col1Image2, project.col2Image]
      .filter((src): src is string => Boolean(src && !/\/brand\/logo(?:[-.][^/]*)?$/i.test(src)));
    return [...new Set(images)].map((src, index) => ({
      type: "screenshot",
      label: "Screen " + (index + 1),
      desktop: { src, alt: project.name + " screenshot " + (index + 1) },
    }));
  }, [project]);

  const hasDesktop = slides.some(slide => slide.desktop);
  const hasMobile = slides.some(slide => slide.mobile);
  const showMobile = hasMobile && (!hasDesktop || isPhone || mobileSelected);
  const visibleIndices = React.useMemo(() => slides.flatMap((slide, index) => (showMobile ? slide.mobile : slide.desktop) ? [index] : []), [slides, showMobile]);
  const currentIndex = visibleIndices.includes(activeIndex) ? activeIndex : visibleIndices[0];
  const currentPosition = visibleIndices.indexOf(currentIndex);
  const visibleCount = visibleIndices.length;
  const moveSlide = useCallback((offset: number) => {
    if (visibleCount <= 1) return;
    const position = (currentPosition + offset + visibleCount) % visibleCount;
    setActiveIndex(visibleIndices[position]);
  }, [currentPosition, visibleCount, visibleIndices]);

  useEffect(() => {
    if (project) {
      setActiveIndex(0);
      setMobileSelected(false);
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
      } else if (visibleCount > 1) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          moveSlide(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          moveSlide(-1);
        }
      }
    };
    if (project) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose, visibleCount, moveSlide]);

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


  const activeSlide = slides[currentIndex];
  const formatIndex = (index: number) => String(index).padStart(2, "0");

  const directProjectUrl = story
    ? new URL(`?project=${encodeURIComponent(project.id)}`, window.location.href).href
    : new URL("#project-" + project.id, window.location.href).href;

  const handleShareProject = async () => {
    if (story && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, url: directProjectUrl });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    setShareError(false);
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
          className="career-case-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 sm:p-6"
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
            aria-labelledby="project-modal-title"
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
            data-project-frame={project.id}
            data-supplementary-project={project.supplementaryProject || undefined}
            className="career-case relative w-full rounded-3xl border border-stroke bg-surface text-text-primary p-6 sm:p-10 overflow-y-auto shadow-2xl"
          >
            {/* Header */}
            <div className="career-case__header">
              <div>
                {eyebrow && <p className="font-mono text-xs uppercase tracking-wider text-accent">{eyebrow}</p>}
                <h3 id="project-modal-title" className="mt-1 text-3xl sm:text-5xl font-display italic tracking-tight text-text-primary">
                  {title}
                </h3>
                {story?.subtitle && <p className="career-case__subtitle">{story.subtitle}</p>}
              </div>

              <div className="career-case__header-actions">
                {/* Share Direct Project URL Button */}
                <button
                  type="button"
                  onClick={handleShareProject}
                  aria-label={`Share direct link to ${project.name}`}
                  title={story ? 'Share a direct link to this project' : 'Copy direct link to this project'}
                  className={`career-case__share h-11 px-3.5 rounded-full border inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer shrink-0 ${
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
                  onClick={onClose}
                  aria-label="Close project preview"
                  className="w-11 h-11 rounded-full border border-stroke bg-bg flex items-center justify-center text-muted hover:text-text-primary hover:border-accent transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {shareError && <p role="status" className="career-case__share-error">⚠ Couldn’t copy the link. Try sharing again.</p>}
            {activeSlide && (
              <section className="career-case__gallery" aria-roledescription="carousel" aria-label="Project gallery">
                <div className="career-case__controls">
                  <p className="career-case__caption" aria-live="polite">
                    <span>{formatIndex(currentIndex + 1)} / {formatIndex(slides.length)}</span>
                    <strong>{activeSlide.label}</strong>
                  </p>
                  {!isPhone && hasDesktop && hasMobile && (
                    <div className="career-case__view" role="group" aria-label="Screenshot device">
                      <button type="button" aria-pressed={!showMobile} onClick={() => { setActiveIndex(currentIndex); setMobileSelected(false); }}>Desktop</button>
                      <span>
                        <button
                          type="button"
                          aria-pressed={showMobile}
                          onClick={() => { setActiveIndex(currentIndex); setMobileSelected(true); }}
                        >Mobile</button>
                      </span>
                    </div>
                  )}
                  {visibleCount > 1 && (
                    <div className="career-case__navigation">
                      <button type="button" aria-label="Previous screenshot" onClick={() => moveSlide(-1)}><ChevronLeft size={16} aria-hidden="true" /></button>
                      <button type="button" aria-label="Next screenshot" onClick={() => moveSlide(1)}><ChevronRight size={16} aria-hidden="true" /></button>
                    </div>
                  )}
                </div>
                <div className="career-case__viewer" data-window-frame={story?.frame && story.frame !== "phone" || undefined} data-has-thumbnails={visibleCount > 1 || undefined} data-phone-stage={isPhone && showMobile || undefined}>
                  <AnimatePresence initial={false} mode="wait">
                    <motion.div
                      key={showMobile ? "mobile" : "desktop"}
                      className="career-case__viewer-layout"
                      data-mode={showMobile ? "mobile" : "desktop"}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, pointerEvents: "none" }}
                      transition={{ duration: reducedMotion ? 0 : 0.22, ease: "easeOut" }}
                    >
                      {!showMobile && story?.frame && story.frame !== "phone" && (
                        <div className="career-case__window-bar" data-frame={story.frame} aria-hidden="true">
                          <i /><i /><i /><span>{title}</span>
                        </div>
                      )}
                      <div
                        className="project-gallery"
                        data-slide-type={activeSlide.type}
                        data-frame={story?.frame}
                        onPointerDown={event => {
                          if (!event.isPrimary || event.button !== 0) return;
                          pointerStartXRef.current = event.clientX;
                          if (event.pointerType === "mouse") event.currentTarget.setPointerCapture(event.pointerId);
                        }}
                        onPointerUp={event => {
                          const start = pointerStartXRef.current;
                          pointerStartXRef.current = null;
                          if (start === null || !event.isPrimary) return;
                          const distance = event.clientX - start;
                          if (distance < -44) moveSlide(1);
                          if (distance > 44) moveSlide(-1);
                        }}
                        onPointerCancel={() => { pointerStartXRef.current = null; }}
                        onLostPointerCapture={event => { if (event.target === event.currentTarget) pointerStartXRef.current = null; }}
                      >
                        {showMobile ? (
                          <div className="career-case__phones">
                            {[-1, 0, 1].map(offset => {
                              if (offset !== 0 && visibleCount < 3) return null;
                              const index = visibleIndices[(currentPosition + offset + visibleCount) % visibleCount];
                              const image = slides[index].mobile!;
                              return <GalleryImage key={offset} image={image} sizes={offset === 0 ? "220px" : "150px"} neighbor={offset !== 0} />;
                            })}
                          </div>
                        ) : activeSlide.desktop && <GalleryImage image={activeSlide.desktop} sizes="(max-width: 639px) calc(100vw - 40px), (max-width: 960px) 74vw, 730px" />}
                      </div>
                      {visibleCount > 1 && (
                        <div className="career-case__thumbnails" role="group" aria-label="Project screenshot thumbnails">
                          {slides.map((slide, index) => {
                            const thumbnail = showMobile ? slide.mobile : slide.desktop;
                            if (!thumbnail) return null;
                            return (
                              <button
                                key={thumbnail.src}
                                type="button"
                                aria-label={"Select screenshot " + (index + 1) + " of " + slides.length + ": " + slide.label}
                                aria-pressed={currentIndex === index}
                                onClick={() => setActiveIndex(index)}
                              >
                                <img src={thumbnail.preview || thumbnail.src} alt="" loading="lazy" decoding="async" />
                                <span>{formatIndex(index + 1)}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </section>
            )}

            <CaseStudyEvidence story={{
              ...story,
              challenge: story?.challenge ?? (!story && project.problemSolved !== project.description ? project.problemSolved : undefined),
              solution: story ? story.solution : project.description,
              role: story?.role ?? project.role,
            }} stack={stack} />

            <footer className="career-case__footer">
              {liveUrl && <a href={liveUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={15} aria-hidden="true" /> Open live site
              </a>}
              <button type="button" className="project-inquire" onClick={onInquire}>
                <Mail size={15} aria-hidden="true" /> Inquire
              </button>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ProjectModal;
