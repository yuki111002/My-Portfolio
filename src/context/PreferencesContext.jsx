'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  decodeAudioData,
  getAudioContext,
  playSound,
} from '@/lib/sound-engine';
import { tick001Sound } from '@/lib/tick-001';
import { impactMetalMedium000Sound } from '@/lib/impact-metal-medium-000';

const THEME_STORAGE_KEY = 'portfolio-theme';
const SOUND_STORAGE_KEY = 'portfolio-sound';
const VALID_THEMES = new Set(['dark', 'light']);
const HOVER_THROTTLE_MS = 65;

const defaultPreferences = {
  theme: 'dark',
  resolvedTheme: 'dark',
  setTheme: () => {},
  soundEnabled: true,
  toggleSound: () => {},
  playHoverTick: () => {},
  playClickTick: () => {},
  playTick: () => {},
  playUnmuteImpact: () => {},
  triggerFeedback: () => {},
};

const PreferencesContext = createContext(defaultPreferences);

function hasWebAudio() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.AudioContext || window.webkitAudioContext)
  );
}

function applyThemeToDocument(resolved) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', resolved === 'dark');
  root.dataset.theme = resolved;
}

export function PreferencesProvider({ children }) {
  const [theme, setThemeState] = useState('dark');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const lastHoverTickRef = useRef(0);

  // Hydrate persisted preferences on mount
  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme && VALID_THEMES.has(savedTheme)) {
        setThemeState(savedTheme);
      }
      const savedSound = window.localStorage.getItem(SOUND_STORAGE_KEY);
      if (savedSound === 'false') {
        setSoundEnabled(false);
      } else if (savedSound === 'true') {
        setSoundEnabled(true);
      }
    } catch {
      // Ignore storage access errors in restricted contexts
    }
  }, []);

  // Preload @soundcn buffers immediately on mount and keep retrying AudioContext unlock until running
  useEffect(() => {
    if (!hasWebAudio()) return;

    const events = ['pointerdown', 'click', 'touchend', 'keydown'];
    let detached = false;

    const detach = () => {
      if (detached) return;
      detached = true;
      for (const evt of events) {
        window.removeEventListener(evt, unlock, true);
      }
    };

    const unlock = () => {
      try {
        const ctx = getAudioContext();
        decodeAudioData(tick001Sound.dataUri).catch(() => {});
        decodeAudioData(impactMetalMedium000Sound.dataUri).catch(() => {});

        if (ctx?.state === 'running') {
          detach();
          return;
        }
        if (ctx?.state === 'suspended') {
          const maybePromise = ctx.resume?.();
          if (maybePromise && typeof maybePromise.then === 'function') {
            maybePromise
              .then(() => {
                if (ctx.state === 'running') detach();
              })
              .catch(() => {});
          }
        }
      } catch {
        // Ignore unlock errors
      }
    };

    // Preload buffers and attempt immediate resume on open (succeeds on browsers allowing autoplay)
    unlock();

    if (!detached) {
      for (const evt of events) {
        window.addEventListener(evt, unlock, true);
      }
    }

    return () => {
      detach();
    };
  }, []);

  // Sync theme to document root
  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const vibrateSafe = useCallback((durationMs) => {
    try {
      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.vibrate === 'function'
      ) {
        navigator.vibrate(durationMs);
      }
    } catch {
      // Ignore unsupported vibrate errors
    }
  }, []);

  const playHoverTick = useCallback(() => {
    if (!soundEnabled) return;

    const now = Date.now();
    if (now - lastHoverTickRef.current < HOVER_THROTTLE_MS) return;
    lastHoverTickRef.current = now;

    if (!hasWebAudio()) return;

    try {
      playSound(tick001Sound.dataUri, {
        volume: 0.22,
        playbackRate: 1.06,
      })?.catch?.(() => {});
    } catch {
      // Safe fallback when Web Audio is unavailable
    }
  }, [soundEnabled]);

  const playClickTick = useCallback(() => {
    if (!soundEnabled) return;

    vibrateSafe(6);
    if (!hasWebAudio()) return;

    try {
      const ctx = getAudioContext();
      if (ctx?.state === 'suspended') {
        ctx.resume?.().catch(() => {});
      }
      playSound(tick001Sound.dataUri, {
        volume: 0.65,
        playbackRate: 1,
      })?.catch?.(() => {});
    } catch {
      // Safe fallback when Web Audio is unavailable
    }
  }, [soundEnabled, vibrateSafe]);

  const playTick = useCallback(
    (withHaptic = false) => {
      if (withHaptic) {
        playClickTick();
      } else {
        playHoverTick();
      }
    },
    [playClickTick, playHoverTick]
  );

  const playUnmuteImpact = useCallback(() => {
    vibrateSafe(12);
    if (!hasWebAudio()) return;

    try {
      playSound(impactMetalMedium000Sound.dataUri, {
        volume: 0.5,
        playbackRate: 1,
      })?.catch?.(() => {});
    } catch {
      // Safe fallback when Web Audio is unavailable
    }
  }, [vibrateSafe]);

  const triggerFeedback = useCallback(() => {
    playClickTick();
  }, [playClickTick]);

  const setTheme = useCallback(
    (nextTheme, event) => {
      if (!VALID_THEMES.has(nextTheme)) return;
      playClickTick();

      if (nextTheme === theme) return;

      const commitTheme = () => {
        applyThemeToDocument(nextTheme);
        setThemeState(nextTheme);
        try {
          window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
        } catch {
          // Ignore storage errors
        }
      };

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (typeof window === 'undefined' || prefersReducedMotion) {
        commitTheme();
        return;
      }

      // Origin coordinates from clicked toggle button center (or viewport center)
      let x = window.innerWidth / 2;
      let y = window.innerHeight / 2;
      const rect = event?.currentTarget?.getBoundingClientRect?.();
      if (rect && (rect.width > 0 || rect.height > 0)) {
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      }

      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      if (typeof document !== 'undefined' && typeof document.startViewTransition === 'function') {
        const transition = document.startViewTransition(() => {
          commitTheme();
        });

        transition?.ready
          ?.then(() => {
            document.documentElement.animate?.(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${endRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 550,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            );
          })
          .catch(() => {});
        return;
      }

      // Fallback GPU-composited radial expanding shockwave overlay
      commitTheme();
      try {
        const overlay = document.createElement('div');
        const size = endRadius * 2;
        overlay.setAttribute('aria-hidden', 'true');
        overlay.style.cssText = [
          'position:fixed',
          `left:${x - endRadius}px`,
          `top:${y - endRadius}px`,
          `width:${size}px`,
          `height:${size}px`,
          'border-radius:9999px',
          'pointer-events:none',
          'z-index:9999',
          `background:${nextTheme === 'dark' ? '#121215' : '#fafafa'}`,
          'transform:scale(0)',
          'opacity:0.35',
          'will-change:transform,opacity',
        ].join(';');
        document.body.appendChild(overlay);
        const anim = overlay.animate?.(
          [
            { transform: 'scale(0)', opacity: 0.35 },
            { transform: 'scale(1)', opacity: 0 },
          ],
          { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
        if (anim) {
          anim.onfinish = () => overlay.remove();
        } else {
          overlay.remove();
        }
      } catch {
        // Ignore fallback animation errors in headless environments
      }
    },
    [theme, playClickTick]
  );

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SOUND_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      if (next) {
        playUnmuteImpact();
      }
      return next;
    });
  }, [playUnmuteImpact]);

  return (
    <PreferencesContext.Provider
      value={{
        theme,
        resolvedTheme: theme,
        setTheme,
        soundEnabled,
        toggleSound,
        playHoverTick,
        playClickTick,
        playTick,
        playUnmuteImpact,
        triggerFeedback,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferencesContext);
}
