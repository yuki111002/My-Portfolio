'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import {
  BookOpen,
  Building2,
  ChevronLeft,
  ChevronRight,
  Code2,
  ImageIcon,
  X,
} from 'lucide-react';
import {
  siGooglegemini,
  siJavascript,
  siMysql,
  siNextdotjs,
  siPhp,
  siPostgresql,
  siPrisma,
  siPython,
  siReact,
  siTailwindcss,
  siTypescript,
} from 'simple-icons';
import VisitButton from '@/components/VisitButton';
import { usePreferences } from '@/context/PreferencesContext';

const PROJECT_ICONS = {
  gov: Building2,
  edu: BookOpen,
};

const PLACEHOLDER_SLOTS = [
  { id: 'overview', label: 'Overview' },
  { id: 'workflow', label: 'Core Workflow' },
  { id: 'interface', label: 'Interface Preview' },
];

const SIMPLE_TECH_ICONS = {
  'Next.js': { icon: siNextdotjs, color: 'text-[var(--text-primary)]' },
  React: { icon: siReact, color: 'text-[#0891B2] dark:text-[#61DAFB]' },
  TypeScript: { icon: siTypescript, color: 'text-[#2563EB] dark:text-[#60A5FA]' },
  'Tailwind CSS': {
    icon: siTailwindcss,
    color: 'text-[#0284C7] dark:text-[#38BDF8]',
  },
  PHP: { icon: siPhp, color: 'text-[#5A6096] dark:text-[#8892BF]' },
  MySQL: { icon: siMysql, color: 'text-[#00758F] dark:text-[#38BDF8]' },
  JavaScript: {
    icon: siJavascript,
    color: 'text-[#CA8A04] dark:text-[#F7DF1E]',
  },
  'Python OCR': {
    icon: siPython,
    color: 'text-[#3776AB] dark:text-[#60A5FA]',
  },
  'Neon PostgreSQL': {
    icon: siPostgresql,
    color: 'text-[#336791] dark:text-[#60A5FA]',
  },
  Prisma: { icon: siPrisma, color: 'text-[#2D3748] dark:text-[#E2E8F0]' },
  'Gemini API': {
    icon: siGooglegemini,
    color: 'text-[#4E82EE] dark:text-[#8AB4F8]',
  },
};

function TechStackIcon({ name }) {
  const simpleEntry = SIMPLE_TECH_ICONS[name];
  if (simpleEntry) {
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        data-tech-icon={name}
        className={`h-3.5 w-3.5 shrink-0 ${simpleEntry.color}`}
      >
        <path d={simpleEntry.icon.path} />
      </svg>
    );
  }

  if (name === 'Groq' || name === 'Groq RAG') {
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        data-tech-icon={name}
        className="h-3.5 w-3.5 shrink-0 text-[#F55036]"
      >
        <path d="M17.5 12a5.5 5.5 0 1 1-1.6-3.9" />
        <path d="M17.5 12H12.5" />
        <path d="M17.5 12v6.5" />
      </svg>
    );
  }

  return (
    <Code2
      width={14}
      height={14}
      aria-hidden="true"
      data-tech-icon={name}
      className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
    />
  );
}

function normalizeScreenshots(screenshots, projectTitle) {
  if (!Array.isArray(screenshots) || screenshots.length === 0) {
    return [];
  }

  return screenshots
    .map((entry, idx) => {
      if (typeof entry === 'string' && entry.trim()) {
        return {
          src: entry,
          alt: `${projectTitle} screenshot ${idx + 1}`,
          caption: '',
        };
      }
      if (entry && typeof entry === 'object' && entry.src) {
        return {
          src: entry.src,
          alt: entry.alt || `${projectTitle} screenshot ${idx + 1}`,
          caption: entry.caption || '',
        };
      }
      return null;
    })
    .filter(Boolean);
}

const MODAL_AUTO_SCROLL_MS = 10000;

export default function ProjectDetailModal({ project, onClose }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [failedSrcs, setFailedSrcs] = useState({});
  const [isGalleryHovered, setIsGalleryHovered] = useState(false);
  const [timerKey, setTimerKey] = useState(0);
  const titleId = useId();
  const closeButtonRef = useRef(null);
  const pressedInsideRef = useRef(false);
  const { playHoverTick, playClickTick } = usePreferences();

  const normalizedScreenshots = project
    ? normalizeScreenshots(project.screenshots, project.title)
    : [];
  const hasScreenshots = normalizedScreenshots.length > 0;
  const slideCount = hasScreenshots
    ? normalizedScreenshots.length
    : PLACEHOLDER_SLOTS.length;

  useEffect(() => {
    setCurrentSlide(0);
    setStatusMessage('');
    setFailedSrcs({});
    setIsGalleryHovered(false);
    setTimerKey(0);
  }, [project?.id]);

  // 10-second auto-scroll across screenshots, paused on stage hover and reset on manual navigation
  useEffect(() => {
    if (!project || !hasScreenshots || slideCount <= 1 || isGalleryHovered) {
      return;
    }

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slideCount);
    }, MODAL_AUTO_SCROLL_MS);

    return () => clearInterval(timer);
  }, [project, hasScreenshots, slideCount, isGalleryHovered, timerKey]);

  const handleClose = useCallback(() => {
    playClickTick();
    onClose?.();
  }, [onClose, playClickTick]);

  useEffect(() => {
    if (!project) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    closeButtonRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleClose();
      } else if (event.key === 'ArrowRight' && slideCount > 1) {
        event.preventDefault();
        playClickTick();
        setCurrentSlide((prev) => (prev + 1) % slideCount);
        setTimerKey((prev) => prev + 1);
      } else if (event.key === 'ArrowLeft' && slideCount > 1) {
        event.preventDefault();
        playClickTick();
        setCurrentSlide((prev) => (prev - 1 + slideCount) % slideCount);
        setTimerKey((prev) => prev + 1);
      }
    };

    const onPointerUp = () => {
      pressedInsideRef.current = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerup', onPointerUp);
      previouslyFocused?.focus?.();
    };
  }, [project, handleClose, slideCount, playClickTick]);

  if (!project || typeof document === 'undefined') {
    return null;
  }

  const Icon = PROJECT_ICONS[project.iconType] || Building2;
  const badges = project.badges || [];
  const features = project.features || [];
  const techStack = project.techStack || [];
  const safeIndex = currentSlide % slideCount;

  const goToSlide = (nextIndex) => {
    const wrapped = (nextIndex + slideCount) % slideCount;
    playClickTick();
    setCurrentSlide(wrapped);
    setTimerKey((prev) => prev + 1);
    setStatusMessage(`Slide ${wrapped + 1} of ${slideCount}`);
  };

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget && !pressedInsideRef.current) {
      handleClose();
    }
    pressedInsideRef.current = false;
  };

  const activePlaceholder = !hasScreenshots
    ? PLACEHOLDER_SLOTS[safeIndex]
    : null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={handleBackdropClick}
      className="animate-fade-in fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md overscroll-contain sm:p-6"
    >
      <div
        onPointerDown={() => {
          pressedInsideRef.current = true;
        }}
        onClick={(event) => event.stopPropagation()}
        style={{ boxShadow: 'var(--deck-shadow)' }}
        className="animate-modal-in relative flex max-h-[90vh] w-[94vw] max-w-[1280px] flex-col overflow-hidden rounded-2xl border border-[var(--border-frame)] bg-[var(--card-deck)] text-[var(--text-primary)] will-change-[transform,opacity]"
      >
        {/* Modal Header */}
        <header className="shrink-0 border-b border-[var(--border-hairline)] bg-[var(--card-deck)] px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex flex-wrap items-start gap-3 sm:flex-nowrap sm:items-center sm:gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-frame)] bg-[var(--surface-elevated)] text-[var(--text-primary)]">
              {project.logoUrl ? (
                <Image
                  src={project.logoUrl}
                  alt={`${project.title} logo`}
                  width={48}
                  height={48}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Icon className="h-5 w-5" aria-hidden="true" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              {badges.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {badges.map((badge, idx) => (
                    <span
                      key={badge}
                      className={
                        idx === 0
                          ? 'rounded-full bg-[var(--btn-primary-bg)] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--btn-primary-text)]'
                          : 'rounded-full border border-[var(--border-frame)] bg-[var(--surface-elevated)] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]'
                      }
                    >
                      {badge}
                    </span>
                  ))}
                </div>
              )}

              <h2
                id={titleId}
                className="mt-1.5 font-mono text-base font-semibold leading-snug text-[var(--text-primary)] sm:text-lg"
              >
                {project.title}
              </h2>
              {project.subtitle && (
                <p className="text-[13px] font-[450] leading-relaxed text-[var(--text-muted)] sm:text-sm">
                  {project.subtitle}
                </p>
              )}
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onMouseEnter={playHoverTick}
              onClick={handleClose}
              aria-label="Close project details"
              className="order-2 inline-flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-xl border border-[var(--border-frame)] bg-[var(--surface-elevated)] text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--border-hover)] active:scale-95 sm:order-3"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <VisitButton
              href={project.visitUrl}
              className="order-3 min-h-[44px] w-full shrink-0 px-4 py-2 sm:order-2 sm:w-auto"
            >
              Visit Website
            </VisitButton>
          </div>
        </header>

        {/* Responsive 2-Column Split Body (Left: Text Details, Right: Preloaded Screenshot Carousel) */}
        <div
          data-testid="modal-split-body"
          className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto overscroll-contain lg:grid-cols-[1.05fr_1.35fr] lg:overflow-hidden"
        >
          {/* Left Column (desktop): Structured Project Details */}
          <div
            data-testid="modal-details-column"
            className="order-2 space-y-6 p-6 sm:p-8 lg:order-1 lg:min-h-0 lg:overflow-y-auto lg:border-r lg:border-[#5F765E]/20"
          >
            {project.about && (
              <section aria-label="About the website">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  ABOUT
                </h3>
                <p className="mt-2.5 max-w-[65ch] text-[15px] font-[450] leading-7 text-[var(--text-secondary)]">
                  {project.about}
                </p>
              </section>
            )}

            {features.length > 0 && (
              <section aria-label="Key features">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  KEY FEATURES
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-[15px] font-[450] leading-relaxed text-[var(--text-secondary)]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-indicator)]"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {techStack.length > 0 && (
              <section aria-label="Tech stack">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  TECH STACK
                </h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {techStack.map((tech) => (
                    <li
                      key={tech}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-frame)] bg-[var(--surface)] px-3 py-1.5 font-mono text-[13px] font-medium text-[var(--text-secondary)] shadow-[var(--pill-shadow)]"
                    >
                      <TechStackIcon name={tech} />
                      <span>{tech}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* Right Column (desktop): Preloaded Screenshot Carousel Stage */}
          <section
            role="region"
            aria-roledescription="carousel"
            aria-label={`${project.title} screenshots`}
            data-testid="modal-gallery-column"
            className="order-1 flex flex-col justify-center border-b border-[var(--border-hairline)] bg-black/[0.02] p-5 sm:p-6 dark:bg-black/20 lg:order-2 lg:border-b-0"
          >
            <div className="relative">
              <div
                data-testid="modal-carousel-stage"
                onMouseEnter={() => setIsGalleryHovered(true)}
                onMouseLeave={() => setIsGalleryHovered(false)}
                className="relative isolate aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[var(--border-frame)] bg-[#0B100B] shadow-inner ring-1 ring-black/5 [transform:translateZ(0)] dark:border-[#223225] dark:ring-white/5"
              >
                {hasScreenshots ? (
                  normalizedScreenshots.map((slide, idx) => {
                    const isActive = idx === safeIndex;
                    const isFailed = Boolean(failedSrcs[slide.src]);
                    const offsetClass = isActive
                      ? 'z-10 opacity-100 translate-x-0 scale-100'
                      : idx < safeIndex
                        ? 'z-0 pointer-events-none opacity-0 -translate-x-4 scale-[0.985]'
                        : 'z-0 pointer-events-none opacity-0 translate-x-4 scale-[0.985]';

                    return (
                      <div
                        key={slide.src}
                        role="group"
                        aria-roledescription="slide"
                        aria-label={`${idx + 1} of ${slideCount}`}
                        aria-hidden={!isActive}
                        data-slide-active={isActive ? 'true' : 'false'}
                        className={`absolute inset-0 overflow-hidden transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,opacity] ${offsetClass}`}
                      >
                        {!isFailed ? (
                          <>
                            <Image
                              src={slide.src}
                              alt={slide.alt}
                              fill
                              loading="eager"
                              decoding="async"
                              priority={idx === 0}
                              sizes="(max-width: 1024px) 92vw, 680px"
                              onError={() =>
                                setFailedSrcs((prev) => ({
                                  ...prev,
                                  [slide.src]: true,
                                }))
                              }
                              className="rounded-none object-cover object-top"
                            />
                            {slide.caption && (
                              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-4 pt-8 pb-2.5 font-mono text-[11px] text-white backdrop-blur-[2px]">
                                {slide.caption}
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--surface)] px-14 py-3 text-center sm:px-16">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-dashed border-[var(--border-frame)] bg-[var(--surface-elevated)] text-[var(--text-muted)] sm:h-11 sm:w-11">
                              <ImageIcon
                                className="h-4 w-4 sm:h-5 sm:w-5"
                                aria-hidden="true"
                              />
                            </div>
                            <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] tabular-nums text-[var(--text-muted)] sm:mt-3">
                              {String(idx + 1).padStart(2, '0')} /{' '}
                              {String(slideCount).padStart(2, '0')}
                            </p>
                            <p className="mt-1 text-sm font-medium text-[var(--text-primary)] sm:mt-1.5">
                              {slide.caption || slide.alt}
                            </p>
                            <p className="mt-1 max-w-sm font-mono text-[11px] leading-relaxed text-[var(--text-muted)]">
                              Screenshot pending at public{slide.src}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${safeIndex + 1} of ${slideCount}`}
                    data-slide-active="true"
                    className="flex h-full w-full flex-col items-center justify-center bg-[var(--surface)] px-14 py-3 text-center sm:px-16"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-dashed border-[var(--border-frame)] bg-[var(--surface-elevated)] text-[var(--text-muted)] sm:h-11 sm:w-11">
                      <ImageIcon
                        className="h-4 w-4 sm:h-5 sm:w-5"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] tabular-nums text-[var(--text-muted)] sm:mt-3">
                      {String(safeIndex + 1).padStart(2, '0')} /{' '}
                      {String(slideCount).padStart(2, '0')} ·{' '}
                      {activePlaceholder?.label}
                    </p>
                    <p className="mt-1 text-sm font-medium text-[var(--text-primary)] sm:mt-1.5">
                      Screenshots coming soon
                    </p>
                    <p className="mt-1 max-w-sm font-mono text-[11px] leading-relaxed text-[var(--text-muted)]">
                      Add image paths in portfolioData.js
                    </p>
                  </div>
                )}

                {/* 10s Auto-scroll bottom hairline progress indicator */}
                {hasScreenshots && slideCount > 1 && (
                  <div
                    data-testid="modal-slide-timer"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[2.5px] bg-white/15"
                  >
                    <div
                      key={`${safeIndex}-${timerKey}`}
                      style={{
                        animationPlayState: isGalleryHovered
                          ? 'paused'
                          : 'running',
                      }}
                      className="modal-slide-progress-fill h-full w-full bg-[#A7B79C]"
                    />
                  </div>
                )}
              </div>

              {/* Previous & Next Controls */}
              <div className="pointer-events-none absolute inset-y-0 inset-x-2 z-20 flex items-center justify-between sm:inset-x-3">
                <button
                  type="button"
                  onMouseEnter={playHoverTick}
                  onClick={() => goToSlide(safeIndex - 1)}
                  aria-label="Previous screenshot"
                  className="pointer-events-auto inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-full border border-[var(--border-frame)] bg-[var(--card-deck)]/95 text-[var(--text-primary)] shadow-[var(--pill-shadow)] transition-[transform,border-color,color] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[var(--border-hover)] active:scale-95"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onMouseEnter={playHoverTick}
                  onClick={() => goToSlide(safeIndex + 1)}
                  aria-label="Next screenshot"
                  className="pointer-events-auto inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-full border border-[var(--border-frame)] bg-[var(--card-deck)]/95 text-[var(--text-primary)] shadow-[var(--pill-shadow)] transition-[transform,border-color,color] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[var(--border-hover)] active:scale-95"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Bottom Slide Indicator Dots */}
            <div className="mt-3 flex items-center justify-center gap-1">
              {Array.from({ length: slideCount }).map((_, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onMouseEnter={playHoverTick}
                    onClick={() => goToSlide(idx)}
                    aria-label={`View slide ${idx + 1}`}
                    aria-current={isActive ? 'true' : undefined}
                    className="inline-flex h-9 min-w-[28px] touch-manipulation items-center justify-center px-1.5"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isActive
                          ? 'w-6 bg-[var(--accent-indicator)]'
                          : 'w-1.5 bg-[var(--border-frame)] hover:bg-[var(--border-hover)]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <p className="sr-only" role="status" aria-live="polite">
              {statusMessage}
            </p>
          </section>
        </div>
      </div>
    </div>,
    document.body
  );
}
