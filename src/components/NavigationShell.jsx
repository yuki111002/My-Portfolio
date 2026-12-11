'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Check, Mail, Menu, Moon, Sun, Volume2, VolumeX, X } from 'lucide-react';
import { NAV_SECTIONS, PROFILE } from '@/data/portfolioData';
import { usePreferences } from '@/context/PreferencesContext';
import WarpGridBackground from '@/components/WarpGridBackground';

const THEME_OPTIONS = [
  { id: 'light', label: 'Light theme', Icon: Sun },
  { id: 'dark', label: 'Dark theme', Icon: Moon },
];

let lastCopyAnnouncement = '';

function legacyCopyText(text) {
  if (typeof document === 'undefined') return false;
  const previousFocus =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  const field = Object.assign(document.createElement('textarea'), {
    value: text,
  });
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    previousFocus?.focus?.({ preventScroll: true });
  }
}

function EmailCopyControl({ isMobile = false }) {
  const { playHoverTick, playClickTick } = usePreferences();
  const [copyState, setCopyState] = useState('idle');
  const [announcement, setAnnouncement] = useState('');
  const resetTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const announce = (message) => {
    let nextMessage = message;
    if (nextMessage === lastCopyAnnouncement) {
      nextMessage += '\u00A0';
    }
    lastCopyAnnouncement = nextMessage;
    setAnnouncement(nextMessage);
  };

  const handleCopy = async () => {
    playClickTick();
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }

    let ok = false;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(PROFILE.email);
        ok = true;
      } else {
        ok = legacyCopyText(PROFILE.email);
      }
    } catch {
      ok = legacyCopyText(PROFILE.email);
    }

    setCopyState(ok ? 'copied' : 'failed');
    announce(ok ? 'Email copied to clipboard' : 'Copy failed');

    resetTimerRef.current = setTimeout(() => {
      setCopyState('idle');
      setAnnouncement('');
    }, 2000);
  };

  const isCopied = copyState === 'copied';
  const isFailed = copyState === 'failed';

  return (
    <div className="mb-3">
      <button
        type="button"
        onMouseEnter={isMobile ? undefined : playHoverTick}
        onClick={handleCopy}
        title="Copy email"
        data-copied={isCopied ? '' : undefined}
        data-failed={isFailed ? '' : undefined}
        className={`group flex w-full touch-manipulation items-center gap-2 rounded-lg border px-3 py-2 text-left font-mono text-xs font-medium transition-[color,border-color,background-color,transform] duration-200 active:scale-[0.98] ${
          isMobile ? 'min-h-[44px]' : 'min-h-[38px]'
        } ${
          isCopied
            ? 'border-[var(--border-hover)] bg-[var(--surface-elevated)] text-[var(--text-primary)]'
            : 'border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]'
        }`}
      >
        {isCopied ? (
          <Check
            className="h-3.5 w-3.5 shrink-0 text-[var(--accent-indicator)]"
            aria-hidden="true"
          />
        ) : (
          <Mail
            className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] transition-colors duration-200 group-hover:text-[var(--accent-indicator)]"
            aria-hidden="true"
          />
        )}
        <span className="min-w-0 flex-1 truncate">
          {isCopied ? 'Copied!' : isFailed ? 'Copy failed' : PROFILE.email}
        </span>
      </button>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}

function UtilityControls({ isMobile = false }) {
  const {
    theme,
    setTheme,
    soundEnabled,
    toggleSound,
    playHoverTick,
  } = usePreferences();

  return (
    <div className="flex items-center gap-2.5">
      <div
        role="group"
        aria-label="Theme switcher"
        className="inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-[var(--surface)] p-1"
      >
        {THEME_OPTIONS.map(({ id, label, Icon }) => {
          const isActive = theme === id;
          return (
            <button
              key={id}
              type="button"
              onMouseEnter={isMobile ? undefined : playHoverTick}
              onClick={(event) => setTheme(id, event)}
              aria-label={label}
              aria-pressed={isActive}
              title={label}
              className={`inline-flex h-9 w-9 touch-manipulation items-center justify-center rounded-full transition-[transform,color,background-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 sm:h-8 sm:w-8 ${
                isActive
                  ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onMouseEnter={isMobile ? undefined : playHoverTick}
        onClick={toggleSound}
        aria-pressed={soundEnabled}
        aria-label={
          soundEnabled
            ? 'Mute sound and haptic feedback'
            : 'Enable sound and haptic feedback'
        }
        title={soundEnabled ? 'Sound & haptics on' : 'Sound & haptics muted'}
        className={`inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-full border transition-[transform,color,border-color,background-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 sm:h-10 sm:w-10 ${
          soundEnabled
            ? 'border-[var(--border-frame)] bg-[var(--surface)] text-[var(--text-primary)] hover:border-[var(--border-hover)]'
            : 'border-[var(--border-hairline)] bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
        }`}
      >
        {soundEnabled ? (
          <Volume2 className="h-4 w-4" aria-hidden="true" />
        ) : (
          <VolumeX className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

export default function NavigationShell({ children }) {
  const pathname = usePathname();
  const { playHoverTick, playClickTick } = usePreferences();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('projects');
  const scrollLockUntilRef = useRef(0);

  // Close mobile menu automatically on route changes
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Track active section deterministically via rAF-throttled scroll distance to viewport center
  useEffect(() => {
    if (pathname === '/projects') {
      setActiveSection('projects');
      return;
    }
    if (pathname === '/stack') {
      setActiveSection('stack');
      return;
    }

    if (typeof window === 'undefined') {
      return;
    }

    const updateActiveSection = () => {
      if (Date.now() < scrollLockUntilRef.current) return;

      const scrollY = window.scrollY || window.pageYOffset || 0;
      const docHeight = document.documentElement.scrollHeight;

      let nextSection = null;
      if (scrollY < 80) {
        nextSection = 'projects';
      } else if (
        docHeight > window.innerHeight &&
        window.innerHeight + scrollY >= docHeight - 40
      ) {
        nextSection = 'certifications';
      } else {
        const viewportMid = window.innerHeight * 0.45;
        let closestId = null;
        let closestDistance = Infinity;

        for (const sec of NAV_SECTIONS) {
          const el = document.getElementById(sec.id);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          const sectionMid = rect.top + rect.height / 2;
          const distance = Math.abs(sectionMid - viewportMid);
          if (distance < closestDistance) {
            closestDistance = distance;
            closestId = sec.id;
          }
        }

        nextSection = closestId;
      }

      if (nextSection) {
        setActiveSection((prev) => (prev === nextSection ? prev : nextSection));
      }
    };

    let rafId = null;
    let scheduled = false;
    const handleScroll = () => {
      if (scheduled) return;
      scheduled = true;
      rafId = window.requestAnimationFrame(() => {
        scheduled = false;
        rafId = null;
        updateActiveSection();
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      if (scheduled && rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [pathname]);

  // Lock background scroll and listen for Escape while mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleNavClick = (sectionId, event) => {
    playClickTick();
    scrollLockUntilRef.current = Date.now() + 750;
    setActiveSection(sectionId);
    setMobileOpen(false);

    if (pathname === '/' && typeof document !== 'undefined') {
      const target = document.getElementById(sectionId);
      if (target) {
        event?.preventDefault?.();
        document.body.style.overflow = '';
        const prefersReducedMotion =
          typeof window !== 'undefined' &&
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView?.({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'center',
        });
        try {
          window.history.replaceState(null, '', `#${sectionId}`);
        } catch {
          // Ignore history errors in restricted environments
        }
      }
    }
  };

  // Portal mobile drawer to document.body so iOS/mobile Chrome never traps fixed positioning inside the sticky header
  const mobileDrawerPortal =
    mobileOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            id="mobile-nav-drawer"
            role="region"
            aria-label="Mobile navigation menu"
            className="fixed inset-x-0 top-14 z-[70] flex h-[calc(100dvh-3.5rem)] flex-col lg:hidden"
          >
            <div className="mobile-drawer-enter relative z-10 max-h-full overflow-y-auto overscroll-contain border-b border-[var(--border-hairline)] bg-[var(--canvas)] px-5 py-5 shadow-2xl touch-manipulation">
              <nav aria-label="Mobile sections" className="space-y-1">
                {NAV_SECTIONS.map((section) => {
                  const isActive = activeSection === section.id;
                  return (
                    <Link
                      key={section.id}
                      href={section.href}
                      onClick={(event) => handleNavClick(section.id, event)}
                      aria-current={isActive ? 'location' : undefined}
                      className={`flex min-h-[44px] touch-manipulation items-center rounded-lg px-3 font-mono text-sm font-medium transition-colors duration-200 active:scale-[0.98] ${
                        isActive
                          ? 'bg-[var(--surface)] font-semibold text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--surface)]/70 hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {section.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-5">
                <EmailCopyControl isMobile />
                <div className="border-t border-[var(--border-hairline)] pt-5">
                  <UtilityControls isMobile />
                </div>
              </div>
            </div>

            <button
              type="button"
              aria-label="Dismiss navigation menu"
              onClick={() => setMobileOpen(false)}
              className="flex-1 w-full touch-manipulation bg-black/50 backdrop-blur-[2px]"
            />
          </div>,
          document.body
        )
      : null;

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--text-primary)]">
      {/* Desktop Fixed Left Sidebar */}
      <aside
        aria-label="Sidebar navigation"
        className="pointer-events-auto hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-60 lg:flex-col lg:justify-between border-r border-[var(--border-hairline)] bg-[var(--sidebar)] px-6 py-8"
      >
        <div>
          <Link
            href="/"
            onMouseEnter={playHoverTick}
            onClick={playClickTick}
            className="inline-flex min-h-[44px] items-center font-pixel text-base font-normal tracking-wide text-[var(--text-primary)] transition-opacity duration-200 hover:opacity-80"
          >
            {PROFILE.name}
          </Link>

          <nav
            aria-label="Primary navigation"
            className="pointer-events-auto relative z-30 mt-8 space-y-1"
          >
            {NAV_SECTIONS.map((section) => {
              const isActive = activeSection === section.id;
              return (
                <Link
                  key={section.id}
                  href={section.href}
                  onMouseEnter={playHoverTick}
                  onClick={(event) => handleNavClick(section.id, event)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`group relative flex min-h-[40px] items-center rounded-md px-3 font-mono text-[13px] font-medium tracking-wide transition-[transform,color,background-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
                    isActive
                      ? 'bg-[var(--surface)] font-semibold text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--surface)]/60 hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mr-2.5 h-3.5 w-0.5 rounded-full bg-[var(--accent-indicator)] transition-[transform,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive ? 'opacity-100 scale-y-100' : 'opacity-0 scale-y-50'
                    }`}
                  />
                  {section.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div>
          <EmailCopyControl />
          <div className="border-t border-[var(--border-hairline)] pt-5">
            <UtilityControls />
          </div>
        </div>
      </aside>

      {/* Mobile Sticky Top Header */}
      <div className="sticky top-0 z-[80] lg:hidden">
        <div className="flex h-14 items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--sidebar)]/95 px-5 backdrop-blur-md">
          <Link
            href="/"
            onClick={() => {
              playClickTick();
              setMobileOpen(false);
            }}
            className="inline-flex min-h-[44px] touch-manipulation items-center font-pixel text-base font-normal tracking-wide text-[var(--text-primary)]"
          >
            {PROFILE.name}
          </Link>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => {
              playClickTick();
              setMobileOpen((prev) => !prev);
            }}
            className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--text-primary)] transition-transform duration-200 active:scale-95"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileDrawerPortal}

      {/* Global gravity-well wireframe warp grid behind every page */}
      <WarpGridBackground />

      {/* Main Content Offset for Desktop Sidebar */}
      <div className="relative z-10 lg:pl-60">{children}</div>
    </div>
  );
}
