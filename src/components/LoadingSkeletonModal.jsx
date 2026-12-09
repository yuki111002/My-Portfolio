'use client';

import { useEffect, useState } from 'react';
import SignatureMark from '@/components/SignatureMark';

const INTRO_DURATION_MS = 3500;
const EXIT_DURATION_MS = 400;
const INTRO_SEEN_KEY = 'portfolio_intro_seen';

function hasSeenIntro() {
  try {
    return (
      typeof window !== 'undefined' &&
      window.sessionStorage?.getItem(INTRO_SEEN_KEY) === 'true'
    );
  } catch {
    return false;
  }
}

function markIntroSeen() {
  try {
    if (typeof window !== 'undefined') {
      window.sessionStorage?.setItem(INTRO_SEEN_KEY, 'true');
    }
  } catch {
    // Ignore restricted storage environments
  }
}

export default function LoadingSkeletonModal({
  fading = false,
  phase = 'expand',
  progress = 0,
}) {
  const isSettling = fading || phase === 'settle';
  const clampedProgress = Math.min(100, Math.max(0, Math.round(progress)));

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading portfolio"
      className={`fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[var(--canvas)]/96 px-6 backdrop-blur-sm transition-[opacity,transform] duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[transform,opacity] ${
        isSettling
          ? 'pointer-events-none -translate-y-2 opacity-0'
          : 'translate-y-0 opacity-100'
      }`}
    >
      <div
        data-preloader-phase={isSettling ? 'settle' : 'expand'}
        className={`relative flex flex-col items-center gap-4 transition-[transform,opacity] duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[transform,opacity] ${
          isSettling
            ? '-translate-y-2 scale-[0.96] opacity-0'
            : 'translate-y-0 scale-100 opacity-100'
        }`}
      >
        <div className="relative flex h-20 w-40 items-center justify-center sm:h-24 sm:w-48">
          <span
            aria-hidden="true"
            data-preloader-dot="true"
            className="loader-origin-dot absolute h-2.5 w-2.5 rounded-full bg-[var(--text-primary)]"
          />

          <SignatureMark
            decorative
            animate
            strokeWidth={3.2}
            className="loader-signature-expand h-full w-full text-[var(--text-primary)]"
          />
        </div>

        <p
          className={`font-pixel text-lg tracking-wider text-[var(--text-primary)] transition-opacity duration-200 sm:text-xl ${
            isSettling ? 'opacity-0' : 'opacity-100'
          }`}
        >
          loading portfolio
        </p>

        <div className="flex flex-col items-center gap-2 pt-1">
          <div className="h-[2px] w-44 overflow-hidden rounded-full bg-[var(--border-hairline)] sm:w-52">
            <div
              data-preloader-progress-bar="true"
              style={{ transform: `scaleX(${clampedProgress / 100})` }}
              className="h-full w-full origin-left bg-[var(--text-primary)] will-change-transform"
            />
          </div>

          <span className="font-mono text-[11px] tracking-[0.14em] tabular-nums text-[var(--text-muted)]">
            {clampedProgress}%
          </span>
        </div>
      </div>
    </div>
  );
}

export function InitialLoadingOverlay() {
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState('expand');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (hasSeenIntro()) {
      setVisible(false);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setProgress(100);
      markIntroSeen();
      setPhase('settle');
      const quickTimer = setTimeout(() => setVisible(false), 120);
      return () => clearTimeout(quickTimer);
    }

    let rafId = null;
    let settleTimer = null;
    let unmountTimer = null;
    const startTime =
      typeof performance !== 'undefined' ? performance.now() : Date.now();

    const tick = (now) => {
      const elapsed = Math.max(0, now - startTime);
      const t = Math.min(1, elapsed / INTRO_DURATION_MS);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      rafId = window.requestAnimationFrame(tick);
    }

    settleTimer = setTimeout(() => {
      if (rafId !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      setProgress(100);
      markIntroSeen();
      setPhase('settle');
      unmountTimer = setTimeout(() => setVisible(false), EXIT_DURATION_MS);
    }, INTRO_DURATION_MS);

    return () => {
      if (rafId !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame(rafId);
      }
      clearTimeout(settleTimer);
      clearTimeout(unmountTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <LoadingSkeletonModal
      fading={phase === 'settle'}
      phase={phase}
      progress={progress}
    />
  );
}
