import InteractiveStackGrid from '@/components/InteractiveStackGrid';
import SoundLink from '@/components/SoundLink';
import { STACK_CATEGORIES } from '@/data/portfolioData';

export const metadata = {
  description:
    'Verified frontend, backend, database, cloud, and AI agentic workflow tools used by Nathaniel Yu.',
};

export default function StackPage() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-[var(--canvas)] text-[var(--text-primary)]">
      {/* Subtle top-right radial dot-matrix texture */}
      <div
        aria-hidden="true"
        className="dot-matrix-corner pointer-events-none fixed top-0 right-0 z-0 h-[360px] w-[360px] sm:h-[460px] sm:w-[460px]"
      />

      <main className="relative z-10 mx-auto max-w-5xl px-6 pt-3 pb-16 sm:px-12 sm:pt-8 sm:pb-20 lg:px-16 lg:pt-10 lg:pb-24">
        <header className="reveal-section">
          <SoundLink
            href="/"
            className="inline-flex min-h-[44px] items-center font-mono text-xs tracking-wider text-[var(--text-muted)] transition-all duration-200 hover:text-[var(--text-primary)] active:scale-[0.98]"
          >
            ← back
          </SoundLink>

          <h1 className="mt-2 font-pixel text-3xl font-normal tracking-wide text-[var(--text-primary)] sm:text-4xl">
            tech stack
          </h1>

          <p className="mt-3 max-w-xl text-[15px] leading-7 text-[var(--text-muted)]">
            Languages, databases, cloud platforms, and AI agent workflows I
            actively use to ship web and mobile applications.
          </p>
        </header>

        <div className="reveal-section reveal-delay-1">
          <InteractiveStackGrid categories={STACK_CATEGORIES} />
        </div>
      </main>
    </div>
  );
}
