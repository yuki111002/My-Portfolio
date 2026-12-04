'use client';

import { useEffect, useRef, useState } from 'react';
import SignatureMark from '@/components/SignatureMark';
import SoundLink from '@/components/SoundLink';
import { usePreferences } from '@/context/PreferencesContext';
import { PROFILE } from '@/data/portfolioData';
import { SIGNATURE_PATH } from '@/data/signaturePath';

const HEADER_METADATA = [
  { label: 'Currently', value: 'AI-First Builder' },
  { label: 'Based in', value: 'Antique, PH' },
  { label: 'Focus', value: 'Full-Stack & GenAI' },
];

const POINTER_RADIUS = 105;
const REPEL_STRENGTH = 6.0;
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

function cellHash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function buildSpeckles(width, height) {
  const rand = createSeededRandom(Math.round(width * 13 + height * 29));
  const count = Math.min(340, Math.max(120, Math.floor((width * height) / 2600)));
  const speckles = [];
  for (let i = 0; i < count; i++) {
    speckles.push({
      x: rand() * width,
      y: rand() * height,
      size: rand() > 0.78 ? 2 : 1.25,
      alpha: 0.05 + rand() * 0.16,
    });
  }
  return speckles;
}

export function buildBackgroundMask(pixels, cols, rows) {
  const isBg = new Uint8Array(cols * rows);
  const visited = new Uint8Array(cols * rows);
  const queue = [];

  // In profile.jpg, studio backdrop & radial yellow-cream spotlight halos have R ≈ G (|R-G| < 18, chroma < 52),
  // whereas skin/ears are strongly warm (R-G >= 36, chroma >= 72) and hair/suit are dark (luma < 90).
  const isStudioBackdrop = (idx) => {
    const p = idx * 4;
    const r = pixels[p];
    const g = pixels[p + 1];
    const b = pixels[p + 2];
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    return luma > 135 && Math.abs(r - g) < 18 && chroma < 52;
  };

  const enqueue = (col, row) => {
    const idx = row * cols + col;
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isStudioBackdrop(idx)) {
      isBg[idx] = 1;
      queue.push(idx);
    }
  };

  // Seed flood-fill from top edge and outer sides
  for (let col = 0; col < cols; col++) {
    enqueue(col, 0);
  }
  const sideLimit = Math.floor(rows * 0.92);
  for (let row = 0; row < sideLimit; row++) {
    enqueue(0, row);
    enqueue(cols - 1, row);
  }

  let head = 0;
  while (head < queue.length) {
    const idx = queue[head++];
    const row = Math.floor(idx / cols);
    const col = idx - row * cols;

    if (col > 0) enqueue(col - 1, row);
    if (col < cols - 1) enqueue(col + 1, row);
    if (row > 0) enqueue(col, row - 1);
    if (row < rows - 1) enqueue(col, row + 1);
  }

  // Seal interior gaps (white shirt collar) strictly enclosed between left & right foreground on each row
  for (let row = 0; row < rows; row++) {
    let left = -1;
    let right = -1;
    const rowOffset = row * cols;
    for (let col = 0; col < cols; col++) {
      if (isBg[rowOffset + col] === 0) {
        if (left === -1) left = col;
        right = col;
      }
    }
    if (left >= 0 && right > left) {
      for (let col = left; col <= right; col++) {
        isBg[rowOffset + col] = 0;
      }
    }
  }

  return isBg;
}

function samplePortraitTiles(img, width, height) {
  const pitch = width < 640 ? 5.5 : 8.5;
  const gap = width < 640 ? 1.15 : 1.6;
  const tileSize = pitch - gap;

  // Enlarge portrait to cover full viewport height/width on both desktop and mobile
  const boxH = height * 0.96;
  const boxW = Math.min(width * 1.06, Math.max(width * 0.78, boxH * 1.02));
  const cols = Math.max(36, Math.floor(boxW / pitch));
  const rows = Math.max(44, Math.floor(boxH / pitch));

  const gridW = cols * pitch;
  const gridH = rows * pitch;
  const offsetX = Math.floor((width - gridW) / 2);
  const offsetY = Math.floor(height - gridH + pitch * 0.5);

  const offscreen = document.createElement('canvas');
  offscreen.width = cols;
  offscreen.height = rows;
  const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
  if (!offCtx) return [];

  // Cover crop anchored near top so head sits right under the top metadata bar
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
    sy = Math.max(0, (img.naturalHeight - sh) * 0.04);
  }

  offCtx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
  const pixels = offCtx.getImageData(0, 0, cols, rows).data;
  const bgMask = buildBackgroundMask(pixels, cols, rows);

  const tiles = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const idx = row * cols + col;
      if (bgMask[idx]) continue;

      const p = idx * 4;
      const a = pixels[p + 3];
      if (a < 20) continue;

      // Pure high-contrast black & white luminance
      const rawLuma =
        (0.299 * pixels[p] + 0.587 * pixels[p + 1] + 0.114 * pixels[p + 2]) /
        255;
      const boosted = Math.min(1, Math.max(0, (rawLuma - 0.06) * 1.24));
      const normLuma = Math.pow(boosted, 0.92);

      const baseX = offsetX + col * pitch;
      const baseY = offsetY + row * pitch;

      tiles.push({
        baseX,
        baseY,
        x: baseX,
        y: baseY,
        vx: 0,
        vy: 0,
        pitch,
        tileSize,
        normLuma,
      });
    }
  }

  return tiles;
}

function drawCanvasSignature(ctx, width, height, strokeColor) {
  if (typeof Path2D === 'undefined') return;
  const sigW = width * 1.06;
  const scale = sigW / 516;
  const sigH = 276 * scale;
  const x = (width - sigW) * 0.5;
  const y = Math.max(height * 0.04, (height - sigH) * 0.34);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D(SIGNATURE_PATH));
  ctx.restore();
}

function applyPixelRift(ctx, width, height, progress, isDark) {
  if (progress >= 0.96) {
    ctx.clearRect(0, 0, width, height);
    return;
  }

  const cell = width < 640 ? 14 : 18;
  const cx = width * 0.5;
  const cy = height * 0.48;
  const maxR = Math.hypot(cx, Math.max(cy, height - cy)) * 1.42;

  // Deliberate opening curve: noticeable center crack early, dramatic wide sweep through mid-scroll
  const eased =
    progress < 0.5
      ? 2 * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 2) / 2;
  const baseR = eased * maxR;
  // Dampen jagged dips to 0 as progress nears completion so all 4 corners clear 100%
  const jagAmp = Math.max(0, 1 - Math.max(0, (progress - 0.72) / 0.24));
  const edgeFade = Math.max(0, 1 - Math.max(0, (progress - 0.76) / 0.2));
  const band = Math.min(cell * 6.5, maxR * 0.28) * edgeFade;

  const palette = isDark
    ? ['#ffffff', '#e4e4e7', '#a1a1aa', '#52525e']
    : ['#111116', '#27272a', '#52525e', '#a1a1aa'];
  const rimHighlight = isDark ? '#ffffff' : '#111116';

  for (let gy = 0; gy < height; gy += cell) {
    for (let gx = 0; gx < width; gx += cell) {
      const dx = gx + cell * 0.5 - cx;
      const dy = gy + cell * 0.5 - cy;
      const dist = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const h = cellHash(gx, gy);

      const jagged =
        1 +
        jagAmp *
          (0.18 * Math.sin(angle * 3 + 0.4) +
            0.13 * Math.cos(angle * 5 - 1.1) +
            0.09 * Math.sin(angle * 9 + 2.0) +
            (h - 0.5) * 0.22);
      const tearR = baseR * jagged;

      if (dist < tearR) {
        ctx.clearRect(gx, gy, cell, cell);
      } else if (band > 2 && dist < tearR + band && h > 0.22) {
        const ratio = (dist - tearR) / band;
        const drift = (1 - ratio) * cell * 0.9;
        const ux = dist > 0.01 ? dx / dist : 0;
        const uy = dist > 0.01 ? dy / dist : 0;
        const isInnerRim = dist < tearR + cell * 1.45;
        const shade = isInnerRim
          ? rimHighlight
          : palette[Math.floor(h * palette.length) % palette.length];
        const blockSize = Math.max(
          5,
          cell * (isInnerRim ? 0.88 : 0.45 + (1 - ratio) * 0.5)
        );
        ctx.fillStyle = shade;
        ctx.fillRect(
          gx + ux * drift,
          gy + uy * drift,
          blockSize,
          blockSize
        );
      }
    }
  }
}

export default function MosaicPortraitHero() {
  const { resolvedTheme } = usePreferences();
  const runwayRef = useRef(null);
  const canvasRef = useRef(null);
  const themeRef = useRef(resolvedTheme);
  const riftRef = useRef(0);
  const redrawRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [riftProgress, setRiftProgress] = useState(0);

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

  // Scroll-driven rift progression (0 at top -> 1 fully torn open)
  useEffect(() => {
    if (reducedMotion) {
      riftRef.current = 0;
      setRiftProgress(0);
      return;
    }

    const updateRiftFromScroll = () => {
      const runway = runwayRef.current;
      if (!runway) return;
      const rect = runway.getBoundingClientRect();
      // Deliberate 105dvh rift travel (87.5% of 120dvh sticky runway), finishing right as #projects arrives
      const travel = Math.max(1, (rect.height - window.innerHeight) * 0.875);
      const next = Math.min(1, Math.max(0, -rect.top / travel));
      const rounded = Math.round(next * 1000) / 1000;

      if (Math.abs(rounded - riftRef.current) > 0.001) {
        riftRef.current = rounded;
        setRiftProgress(rounded);
        redrawRef.current?.();
      }
    };

    updateRiftFromScroll();
    window.addEventListener('scroll', updateRiftFromScroll, { passive: true });
    window.addEventListener('resize', updateRiftFromScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateRiftFromScroll);
      window.removeEventListener('resize', updateRiftFromScroll);
    };
  }, [reducedMotion]);

  // Full-bleed B&W mosaic portrait + pointer physics + rift tear canvas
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
      const bgHex = isDark ? '#121215' : '#f4f4f6';
      const speckleRgb = isDark ? '250,250,250' : '17,17,22';
      const progress = riftRef.current;

      // During scroll rift, canvas owns backdrop + signature so clearRect tears through everything cleanly
      if (progress > 0.005) {
        ctx.fillStyle = bgHex;
        ctx.fillRect(0, 0, width, height);
      }

      // Subtle theme-aware starfield speckles
      for (let i = 0; i < speckles.length; i++) {
        const s = speckles[i];
        ctx.fillStyle = `rgba(${speckleRgb},${s.alpha})`;
        ctx.fillRect(s.x, s.y, s.size, s.size);
      }

      if (progress > 0.005) {
        drawCanvasSignature(
          ctx,
          width,
          height,
          isDark ? 'rgba(250,250,250,0.4)' : 'rgba(17,17,22,0.34)'
        );
      }

      // Occlude the giant signature strictly behind Nathaniel's profile silhouette
      ctx.fillStyle = bgHex;
      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i];
        ctx.fillRect(t.x - 0.5, t.y - 0.5, t.pitch + 1, t.pitch + 1);
      }

      // Crisp Black & White halftone square tiles
      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i];
        if (isDark) {
          const size = t.tileSize * (0.36 + 0.64 * t.normLuma);
          const inset = (t.pitch - size) * 0.5;
          const v = Math.round(52 + t.normLuma * 203);
          const alpha = (0.34 + t.normLuma * 0.66).toFixed(2);
          ctx.fillStyle = `rgba(${v},${v},${v},${alpha})`;
          ctx.fillRect(t.x + inset, t.y + inset, size, size);
        } else {
          const ink = 1 - t.normLuma;
          const size = t.tileSize * (0.38 + 0.62 * (0.35 + ink * 0.65));
          const inset = (t.pitch - size) * 0.5;
          const v = Math.round(18 + t.normLuma * 195);
          ctx.fillStyle = `rgba(${v},${v},${v},0.88)`;
          ctx.fillRect(t.x + inset, t.y + inset, size, size);
        }
      }

      if (progress > 0.005) {
        applyPixelRift(ctx, width, height, progress, isDark);
      }
    };

    const tick = () => {
      if (cancelled) return;
      let moving = false;

      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i];

        if (pointer.active && riftRef.current < 0.12) {
          const dx = t.x + t.pitch * 0.5 - pointer.x;
          const dy = t.y + t.pitch * 0.5 - pointer.y;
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

      if (moving || (pointer.active && riftRef.current < 0.12)) {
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
      const nextW = Math.max(300, Math.round(rect.width || window.innerWidth || 960));
      const nextH = Math.max(420, Math.round(rect.height || window.innerHeight || 720));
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
      if (reducedMotion || riftRef.current >= 0.12) return;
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

  const uiOpacity = Math.max(0, 1 - riftProgress * 2.2);
  const canvasOpacity =
    riftProgress <= 0.86
      ? 1
      : Math.max(0, 1 - (riftProgress - 0.86) / 0.1);
  const riftActive = riftProgress > 0.005;
  const riftDone = riftProgress >= 0.96;

  return (
    <div
      ref={runwayRef}
      data-rift-runway="true"
      data-rift-progress={riftProgress === 0 ? '0' : String(riftProgress)}
      className={`pointer-events-none relative z-20 w-full ${
        reducedMotion
          ? 'h-[calc(100dvh-3.5rem)] lg:h-[100dvh]'
          : 'h-[220dvh]'
      }`}
    >
      <header
        className={`sticky top-14 flex h-[calc(100dvh-3.5rem)] w-full flex-col justify-between overflow-hidden bg-transparent lg:top-0 lg:h-[100dvh] ${
          riftDone
            ? 'pointer-events-none invisible'
            : riftProgress > 0.12
              ? 'pointer-events-none'
              : 'pointer-events-auto'
        }`}
      >
        {/* Layer 1 (BEHIND portrait): Oversized edge-to-edge custom signature */}
        <div
          data-hero-signature="true"
          data-layer="behind-portrait"
          data-reduced-motion={reducedMotion ? 'true' : 'false'}
          style={{ opacity: riftActive ? 0 : 1 }}
          className="pointer-events-none absolute inset-x-[-4%] top-[12%] z-[1] flex items-center justify-center text-[var(--text-primary)]/40 sm:top-[6%] lg:inset-x-[-2%] lg:top-[3%]"
        >
          <SignatureMark
            decorative
            animate={!reducedMotion}
            strokeWidth={2.0}
            className="h-auto w-full max-w-none"
          />
        </div>

        {/* Layer 2 (IN FRONT of signature): Full-bleed B&W mosaic portrait + scroll pixel rift */}
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={PROFILE.portraitAlt || PROFILE.name}
          data-portrait-src={PROFILE.portrait}
          data-color-mode="bw"
          style={{ opacity: canvasOpacity }}
          className="absolute inset-0 z-[2] h-full w-full touch-pan-y select-none"
        />

        {/* Layer 3: Mobile-only seamless edge-to-edge marquee (<sm) + Desktop 3-column metadata bar (sm+) */}
        <div
          style={{ opacity: uiOpacity }}
          className="relative z-[3] pt-3.5 transition-opacity duration-100 sm:px-10 sm:pt-6 lg:px-14 lg:pt-7"
        >
          {/* Strictly mobile (<sm): seamless infinite edge-to-edge ticker with full untruncated details */}
          <div
            data-mobile-marquee="true"
            className="marquee-edge-fade w-full overflow-hidden sm:hidden"
          >
            <div className="mobile-metadata-marquee flex w-max items-center hover:[animation-play-state:paused]">
              {[0, 1].map((copyIndex) => (
                <div
                  key={copyIndex}
                  data-marquee-copy="true"
                  aria-hidden={copyIndex === 1 ? 'true' : undefined}
                  className="flex shrink-0 items-center gap-6 pr-6 font-mono text-[11px] whitespace-nowrap"
                >
                  {HEADER_METADATA.map((entry) => (
                    <span
                      key={`${copyIndex}-${entry.label}`}
                      className="inline-flex items-baseline gap-1.5 whitespace-nowrap"
                    >
                      <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--text-subtle)]">
                        {entry.label}:
                      </span>
                      <span className="text-[var(--text-primary)]">
                        {entry.value}
                      </span>
                      <span
                        aria-hidden="true"
                        className="pl-4 text-[var(--border-hover)]"
                      >
                        ·
                      </span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Desktop (sm+): untouched 3-column architectural metadata grid */}
          <dl className="hidden sm:mx-auto sm:grid sm:max-w-2xl sm:grid-cols-3 sm:gap-8">
            {HEADER_METADATA.map((entry) => (
              <div key={entry.label} className="min-w-0">
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-subtle)]">
                  {entry.label}
                </dt>
                <dd className="mt-0.5 truncate font-mono text-xs text-[var(--text-primary)]">
                  {entry.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Layer 3: Bottom Intro (Tagline + Subtext) + Social Links + Massive Geist Pixel Name */}
        <div
          style={{ opacity: uiOpacity }}
          className="relative z-[3] bg-gradient-to-t from-[var(--canvas)] via-[var(--canvas)]/92 to-transparent px-5 pt-16 pb-5 transition-opacity duration-100 sm:from-[var(--canvas)]/92 sm:via-[var(--canvas)]/55 sm:px-10 sm:pt-10 sm:pb-7 lg:px-14 lg:pb-8"
        >
          <div className="max-w-xl">
            <div
              data-hero-intro="true"
              className="rounded-xl border border-[var(--border-hairline)]/80 bg-[var(--canvas)]/85 px-3.5 py-3 shadow-sm backdrop-blur-md sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none sm:backdrop-blur-none"
            >
              <p className="text-sm font-medium leading-snug text-[var(--text-primary)] sm:text-[15px]">
                IT student practicing AI-driven web development.
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm sm:text-[var(--text-muted)]">
                I orchestrate generative AI and modern web stacks to bridge the
                gap between ideas and deployment—turning everyday bottlenecks
                into practical tools people actually use.
              </p>
            </div>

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
                    className="inline-flex min-h-[34px] items-center px-0.5 text-[var(--text-primary)] transition-all duration-200 hover:text-[var(--text-muted)] active:scale-[0.98]"
                  >
                    {link.label} ↗
                  </SoundLink>
                </span>
              ))}
            </nav>
          </div>

          <h1 className="mt-1.5 font-pixel text-[clamp(2.5rem,8.4vw,6rem)] leading-[0.92] font-normal tracking-tight text-[var(--text-primary)]">
            {PROFILE.name}
          </h1>
        </div>
      </header>
    </div>
  );
}
