'use client';

import { useEffect, useState } from 'react';
import SignatureMark from '@/components/SignatureMark';

export default function LoadingSkeletonModal({
  fading = false,
  phase = 'expand',
}) {
  const isSettling = fading || phase === 'settle';

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading portfolio"
      className={`fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[var(--canvas)]/96 px-6 backdrop-blur-sm transition-opacity duration-300 ${
        isSettling ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div
        data-preloader-phase={isSettling ? 'settle' : 'expand'}
        className={`relative flex flex-col items-center gap-4 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isSettling
            ? '-translate-x-[34vw] -translate-y-[38vh] scale-50 opacity-0'
            : 'translate-x-0 translate-y-0 scale-100 opacity-100'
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
      </div>
    </div>
  );
}

export function InitialLoadingOverlay() {
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState('expand');

  useEffect(() => {
    let settleTimer;
    let unmountTimer;

    const startSettle = () => {
      setPhase('settle');
      unmountTimer = setTimeout(() => setVisible(false), 340);
    };

    const scheduleSettle = () => {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(startSettle, 200);
    };

    if (document.readyState === 'complete') {
      scheduleSettle();
    } else {
      window.addEventListener('load', scheduleSettle, { once: true });
      settleTimer = setTimeout(startSettle, 1400);
    }

    return () => {
      window.removeEventListener('load', scheduleSettle);
      clearTimeout(settleTimer);
      clearTimeout(unmountTimer);
    };
  }, []);

  if (!visible) return null;

  return <LoadingSkeletonModal fading={phase === 'settle'} phase={phase} />;
}
