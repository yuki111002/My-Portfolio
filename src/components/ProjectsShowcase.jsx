'use client';

import { useState } from 'react';
import Image from 'next/image';
import { BookOpen, Building2 } from 'lucide-react';
import ProjectDetailModal from '@/components/ProjectDetailModal';
import SoundLink from '@/components/SoundLink';
import { usePreferences } from '@/context/PreferencesContext';

const PROJECT_ICONS = {
  gov: Building2,
  edu: BookOpen,
};

export default function ProjectsShowcase({ projects = [] }) {
  const [selectedProject, setSelectedProject] = useState(null);
  const { playHoverTick, playClickTick } = usePreferences();

  const handleOpenModal = (project) => {
    playClickTick();
    setSelectedProject(project);
  };

  return (
    <>
      <section
        aria-label="All projects"
        className="reveal-section reveal-delay-1 mt-12 space-y-5"
      >
        {projects.map((project) => {
          const Icon = PROJECT_ICONS[project.iconType] || Building2;
          const badges = project.badges || [];

          return (
            <article
              key={project.id}
              onMouseEnter={playHoverTick}
              onClick={() => handleOpenModal(project)}
              style={{ cursor: 'var(--cursor-pointer)' }}
              className="card-interactive cursor-pointer rounded-2xl border border-[var(--border-hairline)] bg-[var(--card-deck)] p-6 hover:-translate-y-1.5 hover:scale-[1.01] hover:border-[var(--border-hover)] sm:p-8"
            >
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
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

                  <h2 className="mt-3.5 font-mono text-base font-medium text-[var(--text-primary)] sm:text-lg">
                    {project.title}{' '}
                    <span className="font-normal text-[var(--text-subtle)]">—</span>{' '}
                    <span className="font-sans font-normal text-[var(--text-secondary)]">
                      {project.subtitle}
                    </span>
                  </h2>

                  <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">
                    {project.longDescription}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <SoundLink
                      href={project.visitUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(event) => event.stopPropagation()}
                      className="inline-flex min-h-[42px] items-center rounded-lg bg-[var(--btn-primary-bg)] px-4 py-2 font-mono text-xs font-medium text-[var(--btn-primary-text)] transition-all duration-200 hover:bg-[var(--btn-primary-hover)] active:scale-[0.98]"
                    >
                      Visit Website ↗
                    </SoundLink>

                    <button
                      type="button"
                      onMouseEnter={playHoverTick}
                      onClick={(event) => {
                        event.stopPropagation();
                        handleOpenModal(project);
                      }}
                      aria-label={`View ${project.title} details`}
                      className="inline-flex min-h-[42px] items-center rounded-lg border border-[var(--border-frame)] bg-[var(--surface)] px-3.5 py-2 font-mono text-xs text-[var(--text-muted)] transition-colors duration-200 hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] active:scale-[0.98]"
                    >
                      View details
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1.5 border-t border-[var(--border-hairline)] pt-4 font-mono text-[11px]">
                <span className="uppercase tracking-[0.14em] text-[var(--text-subtle)]">
                  BUILT WITH
                </span>
                <span className="text-[var(--text-muted)]">
                  {project.techStack.join(' · ')}
                </span>
              </div>
            </article>
          );
        })}
      </section>

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </>
  );
}
