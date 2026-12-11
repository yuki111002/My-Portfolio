import ProjectsShowcase from '@/components/ProjectsShowcase';
import SoundLink from '@/components/SoundLink';
import { PROJECTS } from '@/data/portfolioData';

export const metadata = {
  description:
    'Selected full-stack web and generative AI software built by Nathaniel Yu.',
};

export default function ProjectsPage() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-transparent text-[var(--text-primary)]">
      {/* Subtle top-right radial dot-matrix texture */}
      <div
        aria-hidden="true"
        className="dot-matrix-corner pointer-events-none fixed top-0 right-0 z-0 h-[360px] w-[360px] sm:h-[460px] sm:w-[460px]"
      />

      <main className="relative z-10 mx-auto max-w-5xl px-6 pt-3 pb-16 sm:px-12 sm:pt-8 sm:pb-20 lg:px-16 lg:pt-10 lg:pb-24">
        <header className="reveal-section">
          <SoundLink
            href="/"
            className="inline-flex min-h-[44px] items-center font-mono text-xs tracking-wider text-[var(--text-muted)] transition-[transform,color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-[var(--text-primary)] active:scale-[0.98]"
          >
            ← back
          </SoundLink>

          <h1 className="mt-2 font-pixel text-3xl font-normal tracking-wide text-[var(--text-primary)] sm:text-4xl">
            projects
          </h1>

          <p className="mt-3 max-w-xl text-[15px] leading-7 text-[var(--text-muted)]">
            Production web platforms and generative AI tools shipped for public
            institutions and learners.
          </p>
        </header>

        <ProjectsShowcase projects={PROJECTS} />
      </main>
    </div>
  );
}
