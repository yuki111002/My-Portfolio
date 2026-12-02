import Image from 'next/image';
import {
  ArrowUpRight,
  Code2,
  Github,
  Monitor,
  PenTool,
  Rocket,
} from 'lucide-react';
import CertificationsSection from '@/components/CertificationsSection';
import HeroAiCluster from '@/components/HeroAiCluster';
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
    <div className="relative min-h-screen overflow-x-clip bg-[var(--canvas)] text-[var(--text-primary)]">
      {/* Subtle top-right radial dot-matrix texture */}
      <div
        aria-hidden="true"
        className="dot-matrix-corner pointer-events-none fixed top-0 right-0 z-0 h-[360px] w-[360px] sm:h-[460px] sm:w-[460px]"
      />

      <main className="relative z-10 mx-auto max-w-5xl px-5 pt-4 pb-16 sm:px-10 sm:pt-10 sm:pb-20 lg:px-16 lg:pt-12 lg:pb-24">
        {/* Hero: Centered Portrait on Mobile, Asymmetric Split on Desktop */}
        <header className="reveal-section flex flex-col gap-8 md:flex-row md:items-start md:gap-11">
          <div className="relative mx-auto h-60 w-52 shrink-0 overflow-hidden rounded-sm border border-[var(--border-frame)] bg-[var(--surface)] sm:h-64 sm:w-56 md:mx-0">
            <Image
              src={PROFILE.portrait}
              alt={PROFILE.portraitAlt || PROFILE.name}
              fill
              priority
              sizes="(max-width: 640px) 208px, 224px"
              className="portrait-editorial object-cover object-top"
            />
          </div>

          <div className="min-w-0 flex-1 max-w-full sm:max-w-2xl">
            <h1 className="font-pixel text-3xl font-normal tracking-wide text-[var(--text-primary)] sm:text-4xl">
              {PROFILE.name}
            </h1>

            <div className="mt-5 space-y-4 text-[15px] leading-[2] tracking-[0.01em] text-[var(--text-muted)]">
              <p>
                I&apos;m a{' '}
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border-frame)] bg-[var(--surface-elevated)] px-2.5 py-0.5 font-mono text-xs leading-5 text-[var(--text-primary)] shadow-[var(--pill-shadow)] align-middle sm:text-sm">
                  <Code2
                    className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <span>full-stack</span>
                </span>{' '}
                engineer building modern{' '}
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border-frame)] bg-[var(--surface-elevated)] px-2.5 py-0.5 font-mono text-xs leading-5 text-[var(--text-primary)] shadow-[var(--pill-shadow)] align-middle sm:text-sm">
                  <Monitor
                    className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <span>web</span>
                </span>{' '}
                applications, focused on <HeroAiCluster />{' '}
                <span className="whitespace-nowrap font-medium text-[var(--text-primary)]">
                  generative AI
                </span>
                .
              </p>

              <p>
                As an IT student, I&apos;m actively practicing{' '}
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border-frame)] bg-[var(--surface-elevated)] px-2.5 py-0.5 font-mono text-xs leading-5 text-[var(--text-primary)] shadow-[var(--pill-shadow)] align-middle sm:text-sm">
                  <Rocket
                    className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <span>AI engineering</span>
                </span>{' '}
                and{' '}
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border-frame)] bg-[var(--surface-elevated)] px-2.5 py-0.5 font-mono text-xs leading-5 text-[var(--text-primary)] shadow-[var(--pill-shadow)] align-middle sm:text-sm">
                  <PenTool
                    className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <span>prompting</span>
                </span>{' '}
                to build real tools people actually use.
              </p>
            </div>

            <nav
              aria-label="Social links"
              className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-sm text-[var(--text-muted)]"
            >
              {PROFILE.links.map((link, index) => (
                <span
                  key={link.label}
                  className="inline-flex items-center gap-2"
                >
                  {index > 0 && (
                    <span
                      aria-hidden="true"
                      className="text-[var(--border-hover)]"
                    >
                      /
                    </span>
                  )}
                  <SoundLink
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center px-1 text-[var(--text-primary)] transition-all duration-200 hover:text-[var(--text-muted)] active:scale-[0.98]"
                  >
                    {link.label} ↗
                  </SoundLink>
                </span>
              ))}
            </nav>
          </div>
        </header>

        {/* 01 — projects */}
        <section
          id="projects"
          aria-labelledby="projects-heading"
          className="reveal-section reveal-delay-1 mt-20 scroll-mt-20 sm:mt-24 lg:scroll-mt-10"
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
              className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap font-mono text-xs tracking-wider text-[var(--text-muted)] transition-all duration-200 hover:text-[var(--text-primary)] active:scale-[0.98]"
            >
              ALL PROJECTS →
            </SoundLink>
          </div>

          <ProjectsDeck projects={PROJECTS} />
        </section>

        {/* 02 — experience & milestones + STACK & WORKFLOW */}
        <section
          id="experience"
          aria-labelledby="milestones-heading"
          className="reveal-section reveal-delay-2 mt-20 scroll-mt-20 sm:mt-24 lg:scroll-mt-10"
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
              className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap font-mono text-xs tracking-wider text-[var(--text-muted)] transition-all duration-200 hover:text-[var(--text-primary)] active:scale-[0.98]"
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
                <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                  {item.year}
                </span>
                <span className="min-w-0 text-sm font-medium text-[var(--text-primary)]">
                  {item.title}
                </span>
                <span className="min-w-0 font-mono text-xs text-[var(--text-muted)] sm:whitespace-nowrap sm:text-right">
                  {item.organization}
                </span>
              </li>
            ))}
          </ol>

          <StackSection items={STACK} />
        </section>

        {/* 03 — badges & certifications */}
        <CertificationsSection items={BADGES_AND_CERTIFICATIONS} />
      </main>
    </div>
  );
}
