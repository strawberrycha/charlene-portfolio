import React, { useEffect, useRef, useState } from 'react';
import { ViewportButton } from '../tech/ViewportMotion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { X } from 'lucide-react';
import { gallery as EXPLORATION_ITEMS, galleryFilters } from '../../assets/data/gallery.js';
import { StaggerContainer, FadeInUpItem } from '../tech/StaggerFadeInUp';
type ExplorationItem = (typeof EXPLORATION_ITEMS)[number];

gsap.registerPlugin(ScrollTrigger);

export const ExplorationsSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const leftColRef = useRef<HTMLDivElement | null>(null);
  const rightColRef = useRef<HTMLDivElement | null>(null);
  const [filter, setFilter] = useState("All");
  const [lightboxItem, setLightboxItem] = useState<ExplorationItem | null>(
    null
  );
  const opener = useRef<HTMLElement | null>(null);
  const modalOpen = lightboxItem !== null;
  useEffect(() => {
    if (!modalOpen) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = overflow; opener.current?.focus({ preventScroll: true }); };
  }, [modalOpen]);
  const [activePhotoUrl, setActivePhotoUrl] = useState<string>('');

  useEffect(() => {
    if (lightboxItem) {
      setActivePhotoUrl(lightboxItem.image);
    }
  }, [lightboxItem, filter]);

  // Pre-decode gallery images off the main thread so scrolling into view never stutters
  useEffect(() => {
    EXPLORATION_ITEMS.forEach((item) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = item.image;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
    });
  }, []);

  const visible = EXPLORATION_ITEMS.filter(item => filter === "All" || item.category === filter);
  const leftItems = visible.filter((_, idx) => idx % 2 === 0);
  const rightItems = visible.filter((_, idx) => idx % 2 === 1);

  // Keyboard support for Event Lightbox (Escape to close, ArrowLeft/ArrowRight to cycle)
  useEffect(() => {
    if (!lightboxItem) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxItem(null);
      } else if (e.key === 'ArrowRight') {
        const curIdx = visible.findIndex(
          (i) => i.id === lightboxItem.id
        );
        const nextIdx = (curIdx + 1) % visible.length;
        setLightboxItem(visible[nextIdx]);
      } else if (e.key === 'ArrowLeft') {
        const curIdx = visible.findIndex(
          (i) => i.id === lightboxItem.id
        );
        const prevIdx =
          (curIdx - 1 + visible.length) % visible.length;
        setLightboxItem(visible[prevIdx]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxItem, filter]);

  // GSAP ScrollTrigger parallax columns + scroll velocity sync
  useEffect(() => {
    const section = sectionRef.current;
    const leftCol = leftColRef.current;
    const rightCol = rightColRef.current;

    if (!section || !leftCol || !rightCol) return;
    const motion = gsap.matchMedia();
    motion.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {

    const ctx = gsap.context(() => {
      // Layer 2 Parallax Columns movement (GPU-promoted 3D translation)
      gsap.fromTo(
        leftCol,
        { y: 120, force3D: true },
        {
          y: -260,
          force3D: true,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            fastScrollEnd: true,
          },
        }
      );

      gsap.fromTo(
        rightCol,
        { y: 260, force3D: true },
        {
          y: -380,
          force3D: true,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            fastScrollEnd: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
    });
    return () => motion.revert();
  }, []);

  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleCardKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    globalIdx: number
  ) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIdx = (globalIdx + 1) % visible.length;
      cardRefs.current[nextIdx]?.focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIdx =
        (globalIdx - 1 + visible.length) % visible.length;
      cardRefs.current[prevIdx]?.focus();
    }
  };

  return (
    <section
      id="gallery-reference"
      ref={sectionRef}
      tabIndex={-1}
      aria-label="Milestones and Visual Archive"
      className="gallery-layout relative bg-bg focus:outline-none"
    >
      {/* Seamless top & bottom edge fades blending pitch black into default page background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-36 z-[1] bg-gradient-to-b from-bg via-bg/65 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-36 z-[1] bg-gradient-to-t from-bg via-bg/65 to-transparent"
      />

      {/* Layer 1: Sticky Center Copy (z-10, strictly bounded within #explorations) */}
      <div className="gallery-heading relative top-0 z-10 w-full flex flex-col items-center justify-center px-6 text-center pointer-events-none">
        <StaggerContainer
          once
          staggerDelay={0.09}
          viewportMargin="-24px 0px -24px 0px"
          className="pointer-events-auto w-full min-w-0 max-w-lg mx-auto flex flex-col items-center bg-surface/95 backdrop-blur-md p-7 sm:p-10 rounded-3xl border border-stroke shadow-2xl transform-gpu"
        >
          <FadeInUpItem className="flex items-center gap-3 mb-4">
            <span className="w-6 h-px bg-stroke" />
            <span className="text-xs text-muted uppercase tracking-[0.3em]">
              04 / Gallery
            </span>
            <span className="w-6 h-px bg-stroke" />
          </FadeInUpItem>

          <FadeInUpItem
            as="h2"
            className="text-4xl sm:text-5xl md:text-6xl font-light tracking-tight text-text-primary mb-4"
          >
            Frames &amp; <span className="font-display italic">milestones</span>
          </FadeInUpItem>

          <FadeInUpItem
            as="p"
            className="text-xs sm:text-sm text-muted max-w-md mb-5 leading-relaxed"
          >
            Photos from school and personal milestones, with placeholders for upcoming work.
          </FadeInUpItem>

          <FadeInUpItem className="text-[11px] font-mono uppercase tracking-[0.22em] text-accent mb-6">
            {visible.length.toString().padStart(2, '0')} Featured Frames
          </FadeInUpItem>

          <FadeInUpItem className="w-full min-w-0 flex flex-wrap items-center justify-center gap-3">
            <div role="group" aria-label="Filter gallery" className="flex w-full min-w-0 gap-2 overflow-x-auto">
              {galleryFilters.map(category => <button key={category} type="button" aria-pressed={filter === category} onClick={() => setFilter(category)} className="shrink-0 rounded-full border border-stroke px-3 text-xs text-text-primary">
                {category} {category === 'All' ? EXPLORATION_ITEMS.length : EXPLORATION_ITEMS.filter(item => item.category === category).length}
              </button>)}
            </div>
          </FadeInUpItem>
        </StaggerContainer>
      </div>

      {/* Layer 2: Parallax Event Photo Columns (z-20, absolute & clipped to #explorations bounds) */}
      <div className="gallery-columns relative z-20 pointer-events-none flex justify-center">
        <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-8 gallery-grid grid grid-cols-2 gap-6 sm:gap-16 md:gap-40 lg:gap-72">
          {/* Left Column */}
          <div
            ref={leftColRef}
            style={{ willChange: 'transform' }}
            className="flex flex-col items-start gap-6 md:gap-44 transform-gpu"
          >
            {leftItems.map((item, idx) => {
              const globalIdx = idx * 2;
              return (
                <ViewportButton
                  key={item.id}
                  ref={(el) => {
                    cardRefs.current[globalIdx] = el;
                  }}
                  type="button"
                  initial={{ opacity: 0, scale: 0.94, y: 24 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{
                    once: true,
                    amount: 0.12,
                    margin: '60px 0px 60px 0px',
                  }}
                  transition={{
                    duration: 0.55,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  aria-label={`${item.title} (${item.category}). Press Enter to open full-screen preview.`}
                  onClick={event => { opener.current = event.currentTarget; setLightboxItem(item); }}
                  onFocus={(e) => {
                    e.currentTarget.scrollIntoView({
                      behavior: 'smooth',
                      block: 'center',
                    });
                  }}
                  onKeyDown={(e) => handleCardKeyDown(e, globalIdx)}
                  className={`pointer-events-auto group relative w-full aspect-square max-w-[260px] sm:max-w-[320px] rounded-3xl bg-surface border border-stroke hover:border-accent/60 focus-visible:border-accent overflow-hidden shadow-2xl transition-transform duration-500 hover:scale-105 focus-visible:scale-105 hover:rotate-0 focus-visible:rotate-0 cursor-pointer text-left transform-gpu ${item.rotation}`}
                >
                  {item.category === "Video Work" && <span className="absolute top-2 left-2 z-10 rounded-full px-3 py-2 bg-surface text-text-primary" aria-hidden="true">▶</span>}
                <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    decoding="async"
                    className={`w-full h-full object-cover transition-transform duration-700 ${
                      item.imageScaleClass ??
                      'group-hover:scale-110 group-focus-visible:scale-110'
                    }`}
                  />
                  <div className="absolute inset-0 halftone-overlay opacity-15 pointer-events-none" />
                  <div className="absolute inset-0 bg-gradient-to-t from-photo-shade/95 via-photo-shade/35 to-transparent pointer-events-none" />
                  <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5">
                    <span className="block text-[10px] font-mono uppercase tracking-wider text-accent mb-1">
                      {item.category}
                    </span>
                    <h3 className="text-base sm:text-xl font-display italic text-photo-text leading-tight">
                      {item.title}
                    </h3>
                    <span className="inline-block mt-2 text-[11px] text-photo-muted group-hover:text-photo-text group-focus-visible:text-accent transition-colors">
                      Press Enter or click to inspect ↗
                    </span>
                  </div>
                </ViewportButton>
              );
            })}
          </div>

          {/* Right Column */}
          <div
            ref={rightColRef}
            style={{ willChange: 'transform' }}
            className="flex flex-col items-end gap-6 md:gap-44 md:pt-56 transform-gpu"
          >
            {rightItems.map((item, idx) => {
              const globalIdx = idx * 2 + 1;
              return (
                <ViewportButton
                  key={item.id}
                  ref={(el) => {
                    cardRefs.current[globalIdx] = el;
                  }}
                  type="button"
                  initial={{ opacity: 0, scale: 0.94, y: 24 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{
                    once: true,
                    amount: 0.12,
                    margin: '60px 0px 60px 0px',
                  }}
                  transition={{
                    duration: 0.55,
                    delay: 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  aria-label={`${item.title} (${item.category}). Press Enter to open full-screen preview.`}
                  onClick={event => { opener.current = event.currentTarget; setLightboxItem(item); }}
                  onFocus={(e) => {
                    e.currentTarget.scrollIntoView({
                      behavior: 'smooth',
                      block: 'center',
                    });
                  }}
                  onKeyDown={(e) => handleCardKeyDown(e, globalIdx)}
                  className={`pointer-events-auto group relative w-full aspect-square max-w-[260px] sm:max-w-[320px] rounded-3xl bg-surface border border-stroke hover:border-accent/60 focus-visible:border-accent overflow-hidden shadow-2xl transition-transform duration-500 hover:scale-105 focus-visible:scale-105 hover:rotate-0 focus-visible:rotate-0 cursor-pointer text-left transform-gpu ${item.rotation}`}
                >
                  {item.category === "Video Work" && <span className="absolute top-2 left-2 z-10 rounded-full px-3 py-2 bg-surface text-text-primary" aria-hidden="true">▶</span>}
                <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    decoding="async"
                    className={`w-full h-full object-cover transition-transform duration-700 ${
                      item.imageScaleClass ??
                      'group-hover:scale-110 group-focus-visible:scale-110'
                    }`}
                  />
                  <div className="absolute inset-0 halftone-overlay opacity-15 pointer-events-none" />
                  <div className="absolute inset-0 bg-gradient-to-t from-photo-shade/95 via-photo-shade/35 to-transparent pointer-events-none" />
                  <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5">
                    <span className="block text-[10px] font-mono uppercase tracking-wider text-accent mb-1">
                      {item.category}
                    </span>
                    <h3 className="text-base sm:text-xl font-display italic text-photo-text leading-tight">
                      {item.title}
                    </h3>
                    <span className="inline-block mt-2 text-[11px] text-photo-muted group-hover:text-photo-text group-focus-visible:text-accent transition-colors">
                      Press Enter or click to inspect ↗
                    </span>
                  </div>
                </ViewportButton>
              );
            })}
          </div>
        </div>
      </div>

      {/* Lightbox Modal on Card Click / Enter */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          onKeyDown={event => {
            if (event.key !== "Tab") return;
            const controls = event.currentTarget.querySelectorAll<HTMLElement>("button");
            const first = controls[0], last = controls[controls.length - 1];
            if (event.shiftKey ? event.target === first : event.target === last) {
              event.preventDefault();
              (event.shiftKey ? last : first)?.focus();
            }
          }}
          aria-label={lightboxItem.title}
          className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxItem(null)}
        >
          <div
            data-lenis-prevent
            className="relative max-w-3xl w-full max-h-[90vh] overflow-y-auto bg-surface border border-stroke rounded-3xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              autoFocus
              onClick={() => setLightboxItem(null)}
              aria-label="Close Lightbox"
              className="sticky top-4 float-right mr-4 mt-4 z-20 w-10 h-10 rounded-full bg-bg/90 border border-stroke text-text-primary hover:border-accent flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="aspect-[16/10] w-full bg-bg overflow-hidden clear-both">
              <img
                src={activePhotoUrl || lightboxItem.image}
                alt={lightboxItem.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>

            {lightboxItem.galleryImages && lightboxItem.galleryImages.length > 1 && (
              <div className="px-6 sm:px-8 pt-4 flex items-center gap-3">
                <span className="text-[11px] font-mono uppercase tracking-wider text-muted">
                  Event Photos:
                </span>
                <div className="flex items-center gap-2">
                  {lightboxItem.galleryImages.map((imgUrl, i) => {
                    const isSelected = (activePhotoUrl || lightboxItem.image) === imgUrl;
                    return (
                      <button
                        key={imgUrl}
                        type="button"
                        onClick={() => setActivePhotoUrl(imgUrl)}
                        aria-label={`View event photo ${i + 1}`}
                        className={`w-16 h-11 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                          isSelected
                            ? 'border-accent opacity-100 scale-105'
                            : 'border-stroke opacity-60 hover:opacity-95'
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt={`${lightboxItem.title} photo ${i + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-mono text-accent mb-1">
                    {lightboxItem.category}
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-display italic text-text-primary mb-2">
                    {lightboxItem.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted max-w-xl leading-relaxed">
                    {lightboxItem.description}
                  </p>
                </div>


              </div>

            </div>
          </div>
        </div>
      )}
    </section>
  );
};
