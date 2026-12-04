'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowDown, Moon, Sun } from 'lucide-react';
import SignatureMark from '@/components/SignatureMark';
import SoundLink from '@/components/SoundLink';
import { usePreferences } from '@/context/PreferencesContext';
import { PROFILE } from '@/data/portfolioData';

const HEADER_METADATA = [
  { label: 'Currently', value: 'AI-First Builder' },
  { label: 'Based in', value: 'Antique, PH' },
  { label: 'Focus', value: 'Full-Stack & GenAI' },
];

const POINTER_RADIUS = 88;
const REPEL_STRENGTH = 5.4;
const SPRING_K = 0.14;
const DAMPING = 0.82;

function createSeededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function buildSpeckles(width, height) {
  const rand = createSeededRandom(Math.round(width * 13 + height * 29));
  const count = Math.min(260, Math.max(90, Math.floor((width * height) / 1100)));
  const speckles = [];
  for (let i = 0; i < count; i++) {
    speckles.push({
      x: rand() * width,
      y: rand() * height,
      size: rand() > 0.72 ? 2 : 1.25,
      alpha: 0.04 + rand() * 0.09,
    });
  }
  return speckles;
}

function samplePortraitTiles(img, width, height) {
  const pitch = width < 440 ? 7 : 8;
  const gap = 1.5;
  const tileSize = pitch - gap;

  const boxH = Math.min(height * 0.88, 356);
  const boxW = Math.min(width * 0.68, boxH * 0.82);
  const cols = Math.max(16, Math.floor(boxW / pitch));
  const rows = Math.max(20, Math.floor(boxH / pitch));

  const gridW = cols * pitch;
  const gridH = rows * pitch;
  const offsetX = Math.floor((width - gridW) / 2);
  const offsetY = Math.floor((height - gridH) / 2);

  const offscreen = document.createElement('canvas');
  offscreen.width = cols;
  offscreen.height = rows;
  const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
  if (!offCtx) return [];

  // Cover crop with slight top bias so portrait head/face stays centered
  const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxAspect = cols / rows;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgAspect > boxAspect) {
    sw = img.naturalHeight * boxAspect;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxAspect;
    sy = Math.max(0, (img.naturalHeight - sh) * 0.16);
  }

  offCtx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
  const pixels = offCtx.getImageData(0, 0, cols, rows).data;

  const rand = createSeededRandom(4207);
  const tiles = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const edgeDist = Math.min(col, row, cols - 1 - col, rows - 1 - row);
      if (edgeDist === 0 && rand() < 0.45) continue;

      const idx = (row * cols + col) * 4;
      const r = pixels[idx];
      const g = pixels[idx + 1];
      const b = pixels[idx + 2];
      const a = pixels[idx + 3];
      if (a < 20) continue;

      const baseX = offsetX + col * pitch;
      const baseY = offsetY + row * pitch;
      const edgeAlpha = edgeDist === 0 ? 0.52 : edgeDist === 1 ? 0.82 : 0.96;

      tiles.push({
        baseX,
        baseY,
        x: baseX,
        y: baseY,
        vx: 0,
        vy: 0,
        size: tileSize,
        color: `rgba(${r},${g},${b},${edgeAlpha})`,
      });
    }
  }

  return tiles;
}

export default function MosaicPortraitHero() {
  const { resolvedTheme, setTheme, playHoverTick, playClickTick } =
    usePreferences();
  const canvasRef = useRef(null);
  const themeRef = useRef(resolvedTheme);
  const redrawRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    themeRef.current = resolvedTheme;
    redrawRef.current?.();
  }, [resolvedTheme]);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);

    const onChange = (event) => setReducedMotion(event.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let ctx = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      return;
    }
    if (!ctx) return;

    let cancelled = false;
    let rafId = null;
    let width = 0;
    let height = 0;
    let tiles = [];
    let speckles = [];
    let loadedImg = null;
    const pointer = { x: 0, y: 0, active: false };

    const drawFrame = () => {
      if (cancelled || !width || !height) return;
      ctx.clearRect(0, 0, width, height);

      const isDark = themeRef.current === 'dark';
      const speckleRgb = isDark ? '250,250,250' : '17,17,22';

      // Subtle theme-aware speckled background
      for (let i = 0; i < speckles.length; i++) {
        const s = speckles[i];
        ctx.fillStyle = `rgba(${speckleRgb},${s.alpha})`;
        ctx.fillRect(s.x, s.y, s.size, s.size);
      }

      // Crisp portrait mosaic tiles
      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i];
        ctx.fillStyle = t.color;
        ctx.fillRect(t.x, t.y, t.size, t.size);
      }
    };

    const tick = () => {
      if (cancelled) return;
      let moving = false;

      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i];

        if (pointer.active) {
          const dx = t.x + t.size * 0.5 - pointer.x;
          const dy = t.y + t.size * 0.5 - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < POINTER_RADIUS * POINTER_RADIUS && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const force =
              (1 - dist / POINTER_RADIUS) *
              (1 - dist / POINTER_RADIUS) *
              REPEL_STRENGTH;
            t.vx += (dx / dist) * force;
            t.vy += (dy / dist) * force;
          }
        }

        t.vx = (t.vx + (t.baseX - t.x) * SPRING_K) * DAMPING;
        t.vy = (t.vy + (t.baseY - t.y) * SPRING_K) * DAMPING;
        t.x += t.vx;
        t.y += t.vy;

        if (
          Math.abs(t.vx) > 0.04 ||
          Math.abs(t.vy) > 0.04 ||
          Math.abs(t.baseX - t.x) > 0.08 ||
          Math.abs(t.baseY - t.y) > 0.08
        ) {
          moving = true;
        } else {
          t.x = t.baseX;
          t.y = t.baseY;
          t.vx = 0;
          t.vy = 0;
        }
      }

      drawFrame();

      if (moving || pointer.active) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const ensureLoop = () => {
      if (reducedMotion || rafId !== null) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const syncCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextW = Math.max(240, Math.round(rect.width || 560));
      const nextH = Math.max(240, Math.round(rect.height || 360));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = nextW;
      height = nextH;
      canvas.width = Math.round(nextW * dpr);
      canvas.height = Math.round(nextH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      speckles = buildSpeckles(width, height);
      if (loadedImg) {
        tiles = samplePortraitTiles(loadedImg, width, height);
      }
      drawFrame();
    };

    redrawRef.current = drawFrame;
    syncCanvasSize();

    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      loadedImg = img;
      tiles = samplePortraitTiles(img, width, height);
      drawFrame();
    };
    img.src = PROFILE.portrait;

    const handlePointerMove = (event) => {
      if (reducedMotion) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
      ensureLoop();
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      if (!reducedMotion && tiles.length) {
        ensureLoop();
      }
    };

    canvas.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvas.addEventListener('pointerleave', handlePointerLeave);
    canvas.addEventListener('pointercancel', handlePointerLeave);

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(syncCanvasSize);
      resizeObserver.observe(canvas);
    } else {
      window.addEventListener('resize', syncCanvasSize, { passive: true });
    }

    return () => {
      cancelled = true;
      redrawRef.current = null;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('pointercancel', handlePointerLeave);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, [reducedMotion]);

  const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark';

  const handleExploreClick = () => {
    playClickTick();
    const target = document.getElementById('projects');
    if (target) {
      target.scrollIntoView?.({
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    }
  };

  return (
    <header className="reveal-section flex min-h-[calc(100dvh-3.5rem)] flex-col justify-between gap-6 pt-3 pb-6 sm:pt-6 sm:pb-8 lg:min-h-[100dvh] lg:pt-8 lg:pb-10">
      {/* Top 3-column metadata header + custom signature mark + theme toggle */}
      <div className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-4 md:flex-row md:items-center md:justify-between md:gap-6">
        <div className="flex items-center justify-between gap-4 md:contents">
          <div className="flex shrink-0 items-center md:order-1">
            <SignatureMark
              strokeWidth={3.3}
              ariaLabel="Nathaniel Yu signature mark"
              className="h-7 w-auto text-[var(--text-primary)] sm:h-8"
            />
          </div>

          <button
            type="button"
            onMouseEnter={playHoverTick}
            onClick={(event) => setTheme(nextTheme, event)}
            aria-label={
              resolvedTheme === 'dark'
                ? 'Switch to light theme'
                : 'Switch to dark theme'
            }
            title={
              resolvedTheme === 'dark'
                ? 'Switch to light theme'
                : 'Switch to dark theme'
            }
            className="inline-flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center rounded-full border border-[var(--border-frame)] bg-[var(--surface)] text-[var(--text-primary)] shadow-[var(--pill-shadow)] transition-all duration-200 hover:border-[var(--border-hover)] active:scale-95 md:order-3"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <dl className="grid min-w-0 flex-1 grid-cols-3 gap-3 sm:gap-6 md:order-2 md:max-w-xl">
          {HEADER_METADATA.map((entry) => (
            <div key={entry.label} className="min-w-0">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-subtle)]">
                {entry.label}
              </dt>
              <dd className="mt-0.5 truncate font-mono text-[11px] text-[var(--text-primary)] sm:text-xs">
                {entry.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Centerpiece: Interactive Mosaic Portrait Canvas + Signature Overlay */}
      <div className="relative flex flex-1 items-center justify-center py-1 sm:py-3">
        <div className="relative flex h-[280px] w-full max-w-[660px] items-center justify-center sm:h-[345px] lg:h-[395px]">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={PROFILE.portraitAlt || PROFILE.name}
            data-portrait-src={PROFILE.portrait}
            className="h-full w-full touch-pan-y select-none rounded-2xl"
          />

          <div
            data-hero-signature="true"
            data-reduced-motion={reducedMotion ? 'true' : 'false'}
            className="pointer-events-none absolute right-2 bottom-2 w-40 text-[var(--text-primary)] sm:right-6 sm:bottom-3 sm:w-52 lg:right-10 lg:w-60"
          >
            <SignatureMark
              decorative
              animate={!reducedMotion}
              strokeWidth={3.1}
              className="h-auto w-full drop-shadow-[0_2px_10px_rgba(244,244,246,0.9)] dark:drop-shadow-[0_2px_14px_rgba(18,18,21,0.85)]"
            />
          </div>
        </div>
      </div>

      {/* Bottom Split: Bio + Oversized Geist Pixel Name on Left, Explore Pill CTA on Right */}
      <div className="flex flex-col gap-5 border-t border-[var(--border-hairline)] pt-5 md:flex-row md:items-end md:justify-between md:gap-8">
        <div className="min-w-0 flex-1">
          <p className="max-w-lg text-sm leading-relaxed text-[var(--text-muted)] sm:text-[15px]">
            Full-stack engineer building modern web applications focused on{' '}
            <span className="font-medium text-[var(--text-primary)]">
              generative AI
            </span>
            . Actively applying{' '}
            <span className="font-mono text-xs text-[var(--text-primary)] sm:text-[13px]">
              AI engineering
            </span>{' '}
            and{' '}
            <span className="font-mono text-xs text-[var(--text-primary)] sm:text-[13px]">
              prompting
            </span>{' '}
            to ship practical tools people use.
          </p>

          <nav
            aria-label="Social links"
            className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-[var(--text-muted)]"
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
                  className="inline-flex min-h-[36px] items-center px-0.5 text-[var(--text-primary)] transition-all duration-200 hover:text-[var(--text-muted)] active:scale-[0.98]"
                >
                  {link.label} ↗
                </SoundLink>
              </span>
            ))}
          </nav>

          <h1 className="mt-2 font-pixel text-[clamp(2.25rem,6vw,4.35rem)] leading-[0.96] font-normal tracking-tight text-[var(--text-primary)]">
            {PROFILE.name}
          </h1>
        </div>

        <div className="shrink-0 self-start md:self-end">
          <button
            type="button"
            onMouseEnter={playHoverTick}
            onClick={handleExploreClick}
            className="group inline-flex min-h-[48px] touch-manipulation items-center gap-3 rounded-full border border-[var(--border-frame)] bg-[var(--surface-elevated)] py-1.5 pr-1.5 pl-5 font-mono text-xs tracking-wider text-[var(--text-primary)] shadow-[var(--pill-shadow)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-hover)] active:scale-[0.98]"
          >
            <span>Explore the work</span>
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] transition-transform duration-200 group-hover:translate-y-0.5"
            >
              <ArrowDown className="h-4 w-4" />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
