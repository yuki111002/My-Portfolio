'use client';

import { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { X } from 'lucide-react';
import { usePreferences } from '@/context/PreferencesContext';

function IbmLogo({ className }) {
  const maskId = useId();

  return (
    <svg
      viewBox="0 0 80 32"
      role="img"
      aria-label="IBM logo"
      data-testid="ibm-logo"
      className={className}
      fill="currentColor"
    >
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="80" height="32" fill="black" />
          <rect x="0" y="1" width="80" height="2.4" fill="white" />
          <rect x="0" y="5" width="80" height="2.4" fill="white" />
          <rect x="0" y="9" width="80" height="2.4" fill="white" />
          <rect x="0" y="13" width="80" height="2.4" fill="white" />
          <rect x="0" y="17" width="80" height="2.4" fill="white" />
          <rect x="0" y="21" width="80" height="2.4" fill="white" />
          <rect x="0" y="25" width="80" height="2.4" fill="white" />
          <rect x="0" y="29" width="80" height="2.4" fill="white" />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`}>
        {/* I */}
        <path d="M2 1h17v6H14.5v18H19v6H2v-6h4.5V7H2V1z" />
        {/* B */}
        <path d="M23 1h16.5c5.2 0 8.5 2.8 8.5 7.2 0 3.1-1.7 5.4-4.5 6.4 3.5.9 5.5 3.5 5.5 7.2 0 5.1-3.8 9.2-9.8 9.2H23V1zm8.2 6v5.5h6.5c2 0 3.2-1 3.2-2.7S39.7 7 37.7 7h-6.5zm0 11.3V25h7.3c2.3 0 3.7-1.2 3.7-3.3 0-2.1-1.4-3.4-3.7-3.4h-7.3z" />
        {/* M */}
        <path d="M51 1h8.8l5.2 14.5L70.2 1H79v30h-7.5V12.5L67.6 24h-5.2l-3.9-11.5V31H51V1z" />
      </g>
    </svg>
  );
}

export default function CertificationsSection({ items = [] }) {
  const [activeCert, setActiveCert] = useState(null);
  const { playHoverTick, playClickTick } = usePreferences();

  useEffect(() => {
    if (!activeCert) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setActiveCert(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeCert]);

  if (!items.length) return null;

  const handleOpen = (cert) => {
    playClickTick();
    setActiveCert(cert);
  };

  const handleClose = () => {
    playClickTick();
    setActiveCert(null);
  };

  const modalContent =
    activeCert && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeCert.title}
            onClick={handleClose}
            className="animate-fade-in fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md overscroll-contain sm:p-8"
          >
            <div
              onClick={(event) => event.stopPropagation()}
              className="animate-modal-in relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[var(--border-frame)] bg-[var(--card-deck)] text-[var(--text-primary)] shadow-2xl will-change-[transform,opacity]"
            >
              <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[var(--border-hairline)] px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-sm font-medium leading-snug text-[var(--text-primary)] sm:text-base">
                    {activeCert.title}
                  </p>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    {activeCert.issuer} · {activeCert.issuedDate}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close certificate preview"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-frame)] bg-[var(--surface-elevated)] text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--border-hover)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex min-h-0 flex-1 items-center justify-center bg-[var(--canvas)]/80 p-4 sm:p-6">
                <Image
                  src={activeCert.imageUrl}
                  alt={activeCert.title}
                  width={1200}
                  height={900}
                  className="max-h-[64vh] w-auto rounded-lg object-contain sm:max-h-[68vh]"
                />
              </div>

              <div
                data-testid="cert-modal-footer"
                className="flex shrink-0 items-center justify-center border-t border-[var(--border-hairline)] bg-[var(--card-deck)] px-5 py-4"
              >
                <a
                  href={activeCert.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={playHoverTick}
                  onClick={playClickTick}
                  className="group relative inline-flex min-h-[42px] w-full touch-manipulation items-center justify-center overflow-hidden rounded-lg border border-transparent bg-[var(--btn-primary-bg)] px-5 py-2 font-mono text-xs font-medium text-[var(--btn-primary-text)] transition-[color,border-color,transform] duration-[350ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#5F765E] hover:text-[#F4F6EE] focus-visible:border-[#5F765E] focus-visible:text-[#F4F6EE] active:scale-[0.98] sm:w-auto"
                >
                  <span
                    aria-hidden="true"
                    data-visit-hover-fill="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-[#5F765E] transition-transform duration-[350ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform group-hover:translate-x-0 group-focus-visible:translate-x-0"
                  />
                  <span
                    aria-hidden="true"
                    data-cta-hover-shine="true"
                    className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:translate-x-[320%] group-focus-visible:translate-x-[320%] motion-reduce:hidden"
                  />
                  <span className="relative z-10">Verify on Credly</span>
                </a>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <section
      id="certifications"
      aria-labelledby="certifications-heading"
      className="reveal-section reveal-delay-3 scroll-mt-24 py-4 sm:py-6"
    >
      <div className="pb-6">
        <h2
          id="certifications-heading"
          className="font-pixel text-sm font-normal tracking-wider text-[var(--text-primary)] sm:text-lg"
        >
          03 — badges &amp; certifications
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((cert) => (
          <article
            key={cert.id}
            className="card-interactive card-border-shine group rounded-2xl border border-[var(--border-hairline)] bg-[var(--card)] hover:-translate-y-1.5 hover:scale-[1.01] hover:border-[var(--border-hover)] hover:bg-[var(--card-hover)]"
          >
            <span
              aria-hidden="true"
              data-card-border-shine="true"
              className="card-border-shine-ring"
            />
            <button
              type="button"
              onMouseEnter={playHoverTick}
              onClick={() => handleOpen(cert)}
              className="flex h-full w-full flex-col items-center justify-between p-7 text-center active:scale-[0.99]"
            >
              <div className="flex flex-col items-center">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-frame)] bg-[var(--surface-elevated)] px-2 text-[#0F62FE] shadow-[var(--pill-shadow)] transition-transform duration-200 group-hover:scale-105 dark:text-[#78A9FF]">
                  <IbmLogo className="h-4 w-full" />
                </div>

                <h3 className="font-mono text-[15px] font-semibold leading-snug text-[var(--text-primary)] sm:text-base">
                  {cert.title}
                </h3>

                <p className="mt-2 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  {cert.issuer.toUpperCase()}
                </p>
              </div>

              <span className="mt-7 inline-flex min-h-[36px] items-center font-mono text-[13px] font-medium tracking-wider text-[var(--text-muted)] transition-colors duration-200 group-hover:text-[var(--text-primary)]">
                &lt; VERIFY &gt;
              </span>
            </button>
          </article>
        ))}
      </div>

      {modalContent}
    </section>
  );
}
