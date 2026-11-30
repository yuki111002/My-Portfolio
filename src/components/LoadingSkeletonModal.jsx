'use client';

import { useEffect, useState } from 'react';

export default function LoadingSkeletonModal({ fading = false }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading portfolio"
      className={`fixed inset-0 z-[90] flex items-center justify-center bg-[#121215]/92 p-4 backdrop-blur-sm transition-opacity duration-300 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="w-full max-w-md rounded-2xl border border-[#2A2A32] bg-[#18181C] p-6 shadow-2xl">
        {/* Terminal header strip */}
        <div className="flex items-center justify-between border-b border-[#2A2A32] pb-3.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2F2F38]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#2F2F38]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#2F2F38]" />
          </div>
          <span className="font-mono text-[11px] tracking-wider text-[#A1A1AA]">
            loading portfolio...
          </span>
        </div>

        {/* Hero skeleton */}
        <div className="mt-5 flex items-start gap-4 animate-pulse">
          <div className="h-16 w-14 shrink-0 rounded-md bg-[#222227]" />
          <div className="flex-1 space-y-2.5 pt-1">
            <div className="h-4 w-32 rounded bg-[#2A2A32]" />
            <div className="h-3 w-full rounded bg-[#222227]" />
            <div className="h-3 w-4/5 rounded bg-[#222227]" />
          </div>
        </div>

        {/* Card skeleton */}
        <div className="mt-5 rounded-xl border border-[#2A2A32] bg-[#141418] p-4 animate-pulse">
          <div className="flex gap-2">
            <div className="h-4 w-16 rounded-full bg-[#2A2A32]" />
            <div className="h-4 w-14 rounded-full bg-[#222227]" />
          </div>
          <div className="mt-3.5 h-3.5 w-3/5 rounded bg-[#2A2A32]" />
          <div className="mt-2 h-3 w-full rounded bg-[#222227]" />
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
      // Never stay stuck if a slow external resource delays window load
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
