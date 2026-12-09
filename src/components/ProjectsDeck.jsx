'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  BookOpen,
  Building2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import ProjectDetailModal from '@/components/ProjectDetailModal';
import { usePreferences } from '@/context/PreferencesContext';

const AUTO_SCROLL_MS = 10000;

const PROJECT_ICONS = {
  gov: Building2,
  edu: BookOpen,
};

function ProjectCardPreview({ project }) {
  const Icon = PROJECT_ICONS[project.iconType] || Building2;
  const badges = project.badges || [];
  const hasPreview = Boolean(project.previewImage);

  return (
    <div className="flex min-h-0 flex-1 flex-col text-left">
      {/* Top Band 1: Badges */}
      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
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

      {/* Top Band 2: Compact logo + Title & Subtitle */}
      <div className="mt-3.5 flex shrink-0 items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-frame)] bg-[var(--surface-elevated)] text-[var(--text-primary)] sm:h-11 sm:w-11">
          {project.logoUrl ? (
            <Image
              src={project.logoUrl}
              alt={`${project.title} logo`}
              width={44}
              height={44}
              className="h-full w-full object-cover"
            />
          ) : (
            <Icon className="h-5 w-5" aria-hidden="true" />
          )}
        </div>

        <div className="min-w-0">
          <h3 className="line-clamp-2 font-mono text-sm font-medium leading-snug text-[var(--text-primary)] sm:text-[15px]">
            {project.title}{' '}
            <span className="font-normal text-[var(--text-subtle)]">—</span>{' '}
            <span className="font-sans font-normal text-[var(--text-secondary)]">
              {project.subtitle}
            </span>
          </h3>
        </div>
      </div>

      {/* Middle Band: Large project preview image (or clean placeholder when none) */}
      <div
        data-testid="project-card-media"
        data-has-preview={hasPreview ? 'true' : 'false'}
        className={`relative my-4 min-h-0 flex-1 overflow-hidden rounded-xl border bg-[var(--surface)]/70 ${
          hasPreview
            ? 'border-[var(--border-hairline)]'
            : 'border-dashed border-[var(--border-frame)]'
        }`}
      >
        {hasPreview ? (
          <Image
            src={project.previewImage}
            alt={`${project.title} preview`}
            fill
            sizes="(max-width: 640px) 300px, 412px"
            className="object-cover object-top"
          />
        ) : (
          <div
            aria-hidden="true"
            className="h-full w-full bg-gradient-to-br from-[var(--surface)] via-[var(--surface-elevated)]/40 to-[var(--card)]"
          />
        )}
      </div>

      {/* Lower Band: Compact description space below picture */}
      <p className="shrink-0 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)] sm:text-[13px]">
        {project.description}
      </p>
    </div>
  );
}

export default function ProjectsDeck({ projects = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState('next');
  const [isPaused, setIsPaused] = useState(false);
  const [timerKey, setTimerKey] = useState(0);
  const [selectedProject, setSelectedProject] = useState(null);
  const isTouchRef = useRef(false);
  const { playHoverTick, playClickTick } = usePreferences();

  const total = projects.length;
  const isModalOpen = Boolean(selectedProject);

  useEffect(() => {
    if (isPaused || isModalOpen || total <= 1) return;

    const timer = setInterval(() => {
      setDirection('next');
      setActiveIndex((prev) => (prev + 1) % total);
    }, AUTO_SCROLL_MS);

    return () => clearInterval(timer);
  }, [isPaused, isModalOpen, total, activeIndex, timerKey]);

  if (!total) {
    return null;
  }

  const prevIndex = (activeIndex - 1 + total) % total;
  const nextIndex = (activeIndex + 1) % total;

  const handleOpenModal = (project) => {
    playClickTick();
    setSelectedProject(project);
  };

  const handleSelect = (index, nextDir) => {
    playClickTick();
    if (nextDir) {
      setDirection(nextDir);
    } else {
      setDirection(index < activeIndex ? 'prev' : 'next');
    }
    setActiveIndex(index);
    setIsPaused(false);
    setTimerKey((prev) => prev + 1);
  };

  return (
    <div
      role="region"
      aria-label="Featured projects carousel"
      onTouchStart={() => {
        isTouchRef.current = true;
      }}
      onMouseEnter={() => {
        if (!isTouchRef.current) {
          setIsPaused(true);
        }
      }}
      onMouseLeave={() => {
        isTouchRef.current = false;
        setIsPaused(false);
      }}
      onFocus={(event) => {
        // Pause only for keyboard navigation (:focus-visible), never trap clicks/taps on Next/Prev
        if (event.target?.matches?.(':focus-visible')) {
          setIsPaused(true);
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsPaused(false);
        }
      }}
      className="relative"
    >
      {/* Tall enlarged fanned deck stage with heavily blurred background side cards */}
      <div className="relative -mx-5 overflow-x-clip px-5 py-6 sm:mx-0 sm:px-0 sm:py-8">
        <div className="relative mx-auto flex h-[480px] items-center justify-center sm:h-[580px]">
          {projects.map((project, index) => {
            const offset = (index - activeIndex + total) % total;
            const isActive = offset === 0;
            const isNext = offset === 1 && total > 1;
            const isPrev = offset === total - 1 && total > 1 && !isNext;

            let positionClass =
              'z-0 pointer-events-none translate-x-0 rotate-0 scale-[0.82] opacity-0 blur-[10px]';
            if (isActive) {
              positionClass =
                'z-20 translate-x-0 rotate-0 scale-100 opacity-100';
            } else if (isPrev) {
              positionClass =
                'z-10 -translate-x-[22%] sm:-translate-x-[46%] -rotate-6 scale-[0.86] sm:scale-[0.9] opacity-35 blur-[7px] saturate-50 hover:opacity-50';
            } else if (isNext) {
              positionClass =
                'z-10 translate-x-[22%] sm:translate-x-[46%] rotate-6 scale-[0.86] sm:scale-[0.9] opacity-35 blur-[7px] saturate-50 hover:opacity-50';
            }

            return (
              <div
                key={project.id}
                className={`absolute inset-x-0 mx-auto w-[88%] max-w-[340px] transition-[transform,opacity,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-[460px] sm:max-w-[460px] ${positionClass}`}
              >
                {isActive ? (
                  <article
                    aria-live="polite"
                    data-direction={direction}
                    onMouseEnter={() => {
                      playHoverTick();
                      if (!isTouchRef.current) {
                        setIsPaused(true);
                      }
                    }}
                    onClick={() => handleOpenModal(project)}
                    style={{
                      boxShadow: 'var(--deck-shadow)',
                      cursor: 'var(--cursor-pointer)',
                    }}
                    className={`card-interactive relative flex h-[450px] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-frame)] bg-[var(--card-deck)] p-5 hover:-translate-y-1.5 hover:scale-[1.01] hover:border-[var(--border-hover)] sm:h-[540px] sm:p-6 ${
                      direction === 'prev'
                        ? 'animate-card-enter-prev'
                        : 'animate-card-enter-next'
                    }`}
                  >
                    <ProjectCardPreview project={project} />

                    <div className="mt-3.5 flex shrink-0 items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3.5">
                      <a
                        href={project.visitUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onMouseEnter={playHoverTick}
                        onClick={(event) => {
                          event.stopPropagation();
                          playClickTick();
                        }}
                        className="inline-flex min-h-[38px] items-center rounded-lg bg-[var(--btn-primary-bg)] px-4 py-1.5 font-mono text-xs font-medium text-[var(--btn-primary-text)] transition-all duration-200 hover:bg-[var(--btn-primary-hover)] active:scale-[0.97] sm:min-h-[40px] sm:py-2"
                      >
                        Visit ↗
                      </a>

                      <button
                        type="button"
                        onMouseEnter={playHoverTick}
                        onClick={(event) => {
                          event.stopPropagation();
                          handleOpenModal(project);
                        }}
                        aria-label={`View ${project.title} details`}
                        className="inline-flex min-h-[38px] items-center rounded-lg px-2.5 font-mono text-xs text-[var(--text-muted)] transition-colors duration-200 hover:text-[var(--text-primary)] sm:min-h-[40px]"
                      >
                        Details →
                      </button>
                    </div>

                    {/* 10s Auto-scroll bottom hairline progress bar */}
                    <div
                      data-testid="project-progress-bar"
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[var(--border-hairline)]"
                    >
                      <div
                        key={`${activeIndex}-${timerKey}`}
                        style={{
                          animationPlayState:
                            isPaused || isModalOpen ? 'paused' : 'running',
                        }}
                        className="project-progress-fill h-full w-full bg-[var(--text-primary)]/80"
                      />
                    </div>
                  </article>
                ) : isPrev || isNext ? (
                  <button
                    type="button"
                    onMouseEnter={playHoverTick}
                    onClick={() => handleSelect(index, isNext ? 'next' : 'prev')}
                    aria-label={
                      isPrev
                        ? `View previous project: ${project.title}`
                        : `View next project: ${project.title}`
                    }
                    className="flex h-[450px] w-full select-none flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--card-side)] p-5 text-left transition-colors duration-300 hover:border-[var(--border-hover)] active:scale-[0.98] sm:h-[540px] sm:p-6"
                  >
                    <div
                      aria-hidden="true"
                      className="flex min-h-0 flex-1 flex-col"
                    >
                      <ProjectCardPreview project={project} />
                    </div>
                    <div
                      aria-hidden="true"
                      className="mt-3.5 flex shrink-0 items-center border-t border-[var(--border-hairline)] pt-3.5"
                    >
                      <span className="inline-flex min-h-[38px] items-center rounded-lg bg-[var(--surface-elevated)] px-4 py-1.5 font-mono text-xs font-medium text-[var(--text-muted)] sm:min-h-[40px] sm:py-2">
                        Visit ↗
                      </span>
                    </div>
                  </button>
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex h-[450px] w-full flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--card-side)] p-5 sm:h-[540px] sm:p-6"
                  >
                    <ProjectCardPreview project={project} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Prev / Dots / Next controls */}
      <div className="mt-2 flex items-center justify-center gap-3">
        <button
          type="button"
          onMouseEnter={playHoverTick}
          onClick={() => handleSelect(prevIndex, 'prev')}
          aria-label="Previous project"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--text-muted)] shadow-[var(--pill-shadow)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] active:scale-95"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <div
          className="flex items-center gap-1"
          role="group"
          aria-label="Select featured project"
        >
          {projects.map((project, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={project.id}
                type="button"
                onMouseEnter={playHoverTick}
                onClick={() => handleSelect(index)}
                aria-label={`Select project ${project.title}`}
                aria-pressed={isActive}
                className="inline-flex h-11 items-center justify-center px-1.5"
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

        <button
          type="button"
          onMouseEnter={playHoverTick}
          onClick={() => handleSelect(nextIndex, 'next')}
          aria-label="Next project"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--text-muted)] shadow-[var(--pill-shadow)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] active:scale-95"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
