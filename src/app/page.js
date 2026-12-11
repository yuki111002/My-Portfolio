import { ArrowUpRight, Github } from 'lucide-react';
import CertificationsSection from '@/components/CertificationsSection';
import MosaicPortraitHero from '@/components/MosaicPortraitHero';
import ProjectsDeck from '@/components/ProjectsDeck';
import SoundLink from '@/components/SoundLink';
import StackSection from '@/components/StackSection';
import {
  BADGES_AND_CERTIFICATIONS,
  EXPERIENCES,
  PROFILE,
  PROJECTS,
  STACK,
} from '@/data/portfolioData';

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-transparent text-[var(--text-primary)]">
      {/* Subtle top-right radial dot-matrix texture */}
      <div
        aria-hidden="true"
        className="dot-matrix-corner pointer-events-none fixed top-0 right-0 z-0 h-[360px] w-[360px] sm:h-[460px] sm:w-[460px]"
      />

      {/* Full-bleed first-viewport landing hero with balanced Sage Pine mosaic portrait and scroll-driven pixel rift */}
      <MosaicPortraitHero />

      <main className="relative z-10 mx-auto -mt-[115dvh] max-w-5xl space-y-24 px-5 pt-14 pb-[35vh] sm:space-y-32 sm:px-10 sm:pt-16 sm:pb-[40vh] lg:px-16 lg:pt-20 motion-reduce:mt-0">
        {/* 01 — projects */}
        <section
          id="projects"
          aria-labelledby="projects-heading"
          className="reveal-section reveal-delay-1 scroll-mt-20 py-4 sm:py-6 lg:scroll-mt-10"
        >
          <div className="flex flex-nowrap items-center justify-between gap-2 pb-2">
            <h2
              id="projects-heading"
              className="truncate font-pixel text-sm font-normal tracking-wider text-[var(--text-primary)] sm:text-lg"
            >
              01 — projects
            </h2>

            <SoundLink
              href={PROFILE.allProjectsUrl}
              className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap font-mono text-xs tracking-wider text-[var(--text-muted)] transition-[transform,color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-[var(--text-primary)] active:scale-[0.98]"
            >
              ALL PROJECTS →
            </SoundLink>
          </div>

          <ProjectsDeck projects={PROJECTS} />
        </section>

        {/* 02 — experience & milestones */}
        <section
          id="experience"
          aria-labelledby="milestones-heading"
          className="reveal-section reveal-delay-2 scroll-mt-20 py-4 sm:py-6 lg:scroll-mt-10"
        >
          <div className="flex flex-nowrap items-center justify-between gap-2 pb-5">
            <h2
              id="milestones-heading"
              className="truncate font-pixel text-sm font-normal tracking-wider text-[var(--text-primary)] sm:text-lg"
            >
              02 — experience &amp; milestones
            </h2>

            <SoundLink
              href={PROFILE.githubArchiveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap font-mono text-xs tracking-wider text-[var(--text-muted)] transition-[transform,color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-[var(--text-primary)] active:scale-[0.98]"
            >
              <span className="inline-flex items-center gap-1 sm:hidden">
                <Github className="h-3.5 w-3.5" aria-hidden="true" />
                <span>GITHUB</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </span>
              <span className="hidden sm:inline-flex">GITHUB ARCHIVE →</span>
            </SoundLink>
          </div>

          <ol
            aria-label="Experience and milestones"
            className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]"
          >
            {EXPERIENCES.map((item) => (
              <li
                key={`${item.year}-${item.title}`}
                className="grid grid-cols-1 gap-2 py-5 tracking-[0.01em] transition-colors duration-200 hover:bg-[var(--surface)]/70 sm:-mx-2 sm:grid-cols-[110px_minmax(0,1fr)_minmax(260px,auto)] sm:items-baseline sm:gap-6 sm:rounded-sm sm:px-2"
              >
                <span className="font-mono text-[13px] font-medium tabular-nums text-[var(--text-muted)]">
                  {item.year}
                </span>
                <span className="min-w-0 text-[15px] font-medium text-[var(--text-primary)]">
                  {item.title}
                </span>
                <span className="min-w-0 font-mono text-[13px] font-medium text-[var(--text-muted)] sm:whitespace-nowrap sm:text-right">
                  {item.organization}
                </span>
              </li>
            ))}
          </ol>
        </section>

        {/* Tech Stack & Workflow */}
        <StackSection items={STACK} />

        {/* 03 — badges & certifications */}
        <CertificationsSection items={BADGES_AND_CERTIFICATIONS} />
      </main>
    </div>
  );
}
