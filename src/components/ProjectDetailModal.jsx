'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import {
  BookOpen,
  Building2,
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  X,
} from 'lucide-react';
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

export default function ProjectDetailModal({ project, onClose }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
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
  }, [project?.id]);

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
  }, [project, handleClose]);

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
    setStatusMessage(`Slide ${wrapped + 1} of ${slideCount}`);
  };

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget && !pressedInsideRef.current) {
      handleClose();
    }
    pressedInsideRef.current = false;
  };

  const activeImage = hasScreenshots ? normalizedScreenshots[safeIndex] : null;
  const activePlaceholder = !hasScreenshots
    ? PLACEHOLDER_SLOTS[safeIndex]
    : null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={handleBackdropClick}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md overscroll-contain sm:p-6"
    >
      <div
        onPointerDown={() => {
          pressedInsideRef.current = true;
        }}
        onClick={(event) => event.stopPropagation()}
        style={{ boxShadow: 'var(--deck-shadow)' }}
        className="mobile-drawer-enter relative flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[var(--border-frame)] bg-[var(--card-deck)] text-[var(--text-primary)]"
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
                className="mt-1.5 font-mono text-base font-medium leading-snug text-[var(--text-primary)] sm:text-lg"
              >
                {project.title}
              </h2>
              {project.subtitle && (
                <p className="text-xs leading-relaxed text-[var(--text-muted)] sm:text-[13px]">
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

            <a
              href={project.visitUrl}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={playHoverTick}
              onClick={playClickTick}
              className="order-3 inline-flex min-h-[44px] w-full shrink-0 touch-manipulation items-center justify-center rounded-lg bg-[var(--btn-primary-bg)] px-4 py-2 font-mono text-xs font-medium text-[var(--btn-primary-text)] transition-all duration-200 hover:bg-[var(--btn-primary-hover)] active:scale-[0.98] sm:order-2 sm:w-auto"
            >
              Visit Website ↗
            </a>
          </div>
        </header>

        {/* Scrollable Gallery + Details Body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {/* Screenshot Carousel Stage */}
          <section
            role="region"
            aria-roledescription="carousel"
            aria-label={`${project.title} screenshots`}
            className="border-b border-[var(--border-hairline)] bg-[var(--canvas)]/70 px-4 pt-4 pb-3 sm:px-6 sm:pt-5 sm:pb-4"
          >
            <div className="relative">
              <div
                role="group"
                aria-roledescription="slide"
                aria-label={`${safeIndex + 1} of ${slideCount}`}
                className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--border-frame)] bg-[var(--surface)]"
              >
                {hasScreenshots && activeImage ? (
                  <>
                    <Image
                      src={activeImage.src}
                      alt={activeImage.alt}
                      fill
                      sizes="(max-width: 768px) 92vw, 720px"
                      className="object-cover object-top"
                    />
                    {activeImage.caption && (
                      <div className="absolute inset-x-0 bottom-0 bg-black/65 px-4 py-2 font-mono text-[11px] text-white backdrop-blur-xs">
                        {activeImage.caption}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center px-14 py-3 text-center sm:px-16">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-dashed border-[var(--border-frame)] bg-[var(--surface-elevated)] text-[var(--text-muted)] sm:h-11 sm:w-11">
                      <ImageIcon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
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
              </div>

              {/* Previous & Next Controls */}
              <div className="pointer-events-none absolute inset-y-0 inset-x-2 flex items-center justify-between sm:inset-x-3">
                <button
                  type="button"
                  onMouseEnter={playHoverTick}
                  onClick={() => goToSlide(safeIndex - 1)}
                  aria-label="Previous screenshot"
                  className="pointer-events-auto inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-full border border-[var(--border-frame)] bg-[var(--card-deck)]/95 text-[var(--text-primary)] shadow-[var(--pill-shadow)] transition-all duration-200 hover:border-[var(--border-hover)] active:scale-95"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onMouseEnter={playHoverTick}
                  onClick={() => goToSlide(safeIndex + 1)}
                  aria-label="Next screenshot"
                  className="pointer-events-auto inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-full border border-[var(--border-frame)] bg-[var(--card-deck)]/95 text-[var(--text-primary)] shadow-[var(--pill-shadow)] transition-all duration-200 hover:border-[var(--border-hover)] active:scale-95"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Bottom Slide Indicator Dots */}
            <div className="mt-2.5 flex items-center justify-center gap-1">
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
                      className={`block h-1.5 rounded-full transition-all duration-300 ${
                        isActive
                          ? 'w-6 bg-[var(--text-primary)]'
                          : 'w-1.5 bg-[var(--border-hover)] hover:bg-[var(--text-muted)]'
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

          {/* Structured Project Details */}
          <div className="space-y-6 px-4 py-5 sm:px-6 sm:py-6">
            {project.about && (
              <section aria-label="About the website">
                <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  ABOUT
                </h3>
                <p className="mt-2.5 max-w-[68ch] text-sm leading-7 text-[var(--text-secondary)]">
                  {project.about}
                </p>
              </section>
            )}

            {features.length > 0 && (
              <section aria-label="Key features">
                <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  KEY FEATURES
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-sm leading-relaxed text-[var(--text-secondary)]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--text-primary)]/75"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {techStack.length > 0 && (
              <section aria-label="Tech stack">
                <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  TECH STACK
                </h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {techStack.map((tech) => (
                    <li
                      key={tech}
                      className="inline-flex items-center rounded-md border border-[var(--border-frame)] bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--text-secondary)] shadow-[var(--pill-shadow)]"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
