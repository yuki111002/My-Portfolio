'use client';

import { useEffect, useState } from 'react';

export default function LoadingSkeletonModal({ fading = false }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading portfolio"
      className={`fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[var(--canvas)]/95 px-6 backdrop-blur-sm transition-opacity duration-300 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-2" aria-hidden="true">
          <span className="loader-pixel-dot h-2 w-2 bg-[var(--text-primary)]" />
          <span
            className="loader-pixel-dot h-2 w-2 bg-[var(--text-primary)]"
            style={{ animationDelay: '160ms' }}
          />
          <span
            className="loader-pixel-dot h-2 w-2 bg-[var(--text-primary)]"
            style={{ animationDelay: '320ms' }}
          />
        </div>

        <p className="font-pixel text-xl tracking-wider text-[var(--text-primary)] sm:text-2xl">
          loading portfolio
        </p>

        <div
          aria-hidden="true"
          className="h-[2px] w-40 overflow-hidden bg-[var(--border-hairline)]"
        >
          <div className="loader-sweep-bar h-full w-1/3 bg-[var(--text-primary)]" />
        </div>
      </div>
    </div>
  );
}

export function InitialLoadingOverlay() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    let fadeTimer;
    let unmountTimer;

    const dismiss = () => {
      setFading(true);
      unmountTimer = setTimeout(() => setVisible(false), 260);
    };

    const scheduleDismiss = () => {
      clearTimeout(fadeTimer);
      fadeTimer = setTimeout(dismiss, 180);
    };

    if (document.readyState === 'complete') {
      scheduleDismiss();
    } else {
      window.addEventListener('load', scheduleDismiss, { once: true });
      fadeTimer = setTimeout(dismiss, 1500);
    }

    return () => {
      window.removeEventListener('load', scheduleDismiss);
      clearTimeout(fadeTimer);
      clearTimeout(unmountTimer);
    };
  }, []);

  if (!visible) return null;

  return <LoadingSkeletonModal fading={fading} />;
}
