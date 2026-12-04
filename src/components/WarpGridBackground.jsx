'use client';

import { useEffect, useRef, useState } from 'react';
import { usePreferences } from '@/context/PreferencesContext';

const WELL_STRENGTH = 46;
const PULSE_BAND = 72;

export function computeWarpOffset(
  x,
  y,
  wellX,
  wellY,
  radius,
  time,
  pulseWave
) {
  let dx = 0;
  let dy = 0;
  let intensity = 0;

  const vx = x - wellX;
  const vy = y - wellY;
  const dist = Math.hypot(vx, vy);

  if (dist < radius && dist > 0.001) {
    const norm = 1 - dist / radius;
    const falloff = norm * norm;
    const breathing = 1 + 0.14 * Math.sin(time * 2.1 - dist * 0.024);
    const softCore = dist / (dist + 28);
    const pull = falloff * WELL_STRENGTH * breathing * softCore;

    dx -= (vx / dist) * pull;
    dy -= (vy / dist) * pull;
    intensity = Math.max(intensity, falloff * breathing);
  }

  if (pulseWave && pulseWave.strength > 0.01) {
    const px = x - pulseWave.x;
    const py = y - pulseWave.y;
    const pDist = Math.hypot(px, py);
    const delta = Math.abs(pDist - pulseWave.radius);
    if (delta < PULSE_BAND && pDist > 0.001) {
      const waveFactor = (1 - delta / PULSE_BAND) * pulseWave.strength;
      const wavePush = Math.sin((1 - delta / PULSE_BAND) * Math.PI) * 7 * pulseWave.strength;
      dx += (px / pDist) * wavePush;
      dy += (py / pDist) * wavePush;
      intensity = Math.min(1, intensity + waveFactor * 0.55);
    }
  }

  return { dx, dy, intensity };
}

export default function WarpGridBackground() {
  const { resolvedTheme } = usePreferences();
  const canvasRef = useRef(null);
  const themeRef = useRef(resolvedTheme);
  const drawStaticRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    themeRef.current = resolvedTheme;
    drawStaticRef.current?.();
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
    let startMs = performance.now();
    let lastAmbientPulseSec = 0;

    const pointer = {
      active: false,
      targetX: 0,
      targetY: 0,
      x: 0,
      y: 0,
    };

    let pulseWave = null;

    const getSpacing = () => (width < 640 ? 36 : 44);
    const getRadius = () => (width < 640 ? 185 : 275);

    const drawStaticGrid = () => {
      if (cancelled || !width || !height) return;
      ctx.clearRect(0, 0, width, height);

      const isDark = themeRef.current === 'dark';
      const spacing = getSpacing();

      ctx.strokeStyle = isDark
        ? 'rgba(250, 250, 250, 0.055)'
        : 'rgba(17, 17, 22, 0.065)';
      ctx.lineWidth = 1;
      ctx.beginPath();

      for (let x = 0; x <= width + spacing; x += spacing) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y <= height + spacing; y += spacing) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();
    };

    const drawWarpedFrame = (nowMs) => {
      if (cancelled || !width || !height) return;
      const t = (nowMs - startMs) * 0.001;
      const isDark = themeRef.current === 'dark';
      const spacing = getSpacing();
      const step = width < 640 ? 14 : 16;
      const radius = getRadius();

      // Gentle ambient focal target behind the hero center when pointer isn't active
      if (!pointer.active) {
        pointer.targetX = width * 0.5 + Math.sin(t * 0.45) * (width * 0.06);
        pointer.targetY = height * 0.44 + Math.cos(t * 0.35) * (height * 0.04);
      }

      pointer.x += (pointer.targetX - pointer.x) * 0.11;
      pointer.y += (pointer.targetY - pointer.y) * 0.11;

      // Subtle periodic ambient pulse behind hero/cursor
      if (!pulseWave && t - lastAmbientPulseSec > 4.6) {
        lastAmbientPulseSec = t;
        pulseWave = {
          x: pointer.x,
          y: pointer.y,
          radius: 18,
          strength: 0.72,
        };
      }

      if (pulseWave) {
        pulseWave.radius += 5.2;
        pulseWave.strength *= 0.978;
        if (pulseWave.strength < 0.03 || pulseWave.radius > Math.max(width, height)) {
          pulseWave = null;
        }
      }

      ctx.clearRect(0, 0, width, height);

      // Subtle gravity-well depth void directly at the focal point
      const voidGrad = ctx.createRadialGradient(
        pointer.x,
        pointer.y,
        0,
        pointer.x,
        pointer.y,
        radius * 0.68
      );
      if (isDark) {
        voidGrad.addColorStop(0, 'rgba(6, 6, 9, 0.38)');
        voidGrad.addColorStop(0.55, 'rgba(250, 250, 250, 0.025)');
        voidGrad.addColorStop(1, 'rgba(18, 18, 21, 0)');
      } else {
        voidGrad.addColorStop(0, 'rgba(17, 17, 22, 0.07)');
        voidGrad.addColorStop(0.6, 'rgba(17, 17, 22, 0.02)');
        voidGrad.addColorStop(1, 'rgba(244, 244, 246, 0)');
      }
      ctx.fillStyle = voidGrad;
      ctx.fillRect(
        pointer.x - radius,
        pointer.y - radius,
        radius * 2,
        radius * 2
      );

      const baseStroke = isDark
        ? 'rgba(250, 250, 250, 0.058)'
        : 'rgba(17, 17, 22, 0.068)';
      const glowStroke = isDark
        ? 'rgba(250, 250, 250, 0.21)'
        : 'rgba(17, 17, 22, 0.2)';

      const highlightSegments = [];

      ctx.lineWidth = 1;
      ctx.strokeStyle = baseStroke;
      ctx.beginPath();

      // Vertical warped wireframe lines
      for (let gx = 0; gx <= width + spacing; gx += spacing) {
        let prevX = 0;
        let prevY = 0;
        let hasPrev = false;

        for (let gy = 0; gy <= height + step; gy += step) {
          const { dx, dy, intensity } = computeWarpOffset(
            gx,
            gy,
            pointer.x,
            pointer.y,
            radius,
            t,
            pulseWave
          );
          const wx = gx + dx;
          const wy = gy + dy;

          if (!hasPrev) {
            ctx.moveTo(wx, wy);
            hasPrev = true;
          } else {
            ctx.lineTo(wx, wy);
            if (intensity > 0.16) {
              highlightSegments.push(prevX, prevY, wx, wy);
            }
          }
          prevX = wx;
          prevY = wy;
        }
      }

      // Horizontal warped wireframe lines
      for (let gy = 0; gy <= height + spacing; gy += spacing) {
        let prevX = 0;
        let prevY = 0;
        let hasPrev = false;

        for (let gx = 0; gx <= width + step; gx += step) {
          const { dx, dy, intensity } = computeWarpOffset(
            gx,
            gy,
            pointer.x,
            pointer.y,
            radius,
            t,
            pulseWave
          );
          const wx = gx + dx;
          const wy = gy + dy;

          if (!hasPrev) {
            ctx.moveTo(wx, wy);
            hasPrev = true;
          } else {
            ctx.lineTo(wx, wy);
            if (intensity > 0.16) {
              highlightSegments.push(prevX, prevY, wx, wy);
            }
          }
          prevX = wx;
          prevY = wy;
        }
      }

      ctx.stroke();

      // Brightened warped rim + pulse wave segments
      if (highlightSegments.length) {
        ctx.strokeStyle = glowStroke;
        ctx.beginPath();
        for (let i = 0; i < highlightSegments.length; i += 4) {
          ctx.moveTo(highlightSegments[i], highlightSegments[i + 1]);
          ctx.lineTo(highlightSegments[i + 2], highlightSegments[i + 3]);
        }
        ctx.stroke();
      }
    };

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextW = Math.max(300, Math.round(rect.width || window.innerWidth || 1024));
      const nextH = Math.max(400, Math.round(rect.height || window.innerHeight || 768));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = nextW;
      height = nextH;
      canvas.width = Math.round(nextW * dpr);
      canvas.height = Math.round(nextH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!pointer.active) {
        pointer.x = width * 0.5;
        pointer.y = height * 0.44;
        pointer.targetX = pointer.x;
        pointer.targetY = pointer.y;
      }

      if (reducedMotion) {
        drawStaticGrid();
      }
    };

    drawStaticRef.current = reducedMotion ? drawStaticGrid : null;
    syncSize();

    if (reducedMotion) {
      let resizeObserver = null;
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(syncSize);
        resizeObserver.observe(canvas);
      } else {
        window.addEventListener('resize', syncSize, { passive: true });
      }
      return () => {
        cancelled = true;
        drawStaticRef.current = null;
        resizeObserver?.disconnect();
        window.removeEventListener('resize', syncSize);
      };
    }

    const handlePointerMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer.targetX = event.clientX - rect.left;
      pointer.targetY = event.clientY - rect.top;
      pointer.active = true;
    };

    const handlePointerDown = (event) => {
      const rect = canvas.getBoundingClientRect();
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;
      pointer.targetX = px;
      pointer.targetY = py;
      pointer.active = true;
      pulseWave = {
        x: px,
        y: py,
        radius: 14,
        strength: 1,
      };
      lastAmbientPulseSec = (performance.now() - startMs) * 0.001;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(syncSize);
      resizeObserver.observe(canvas);
    } else {
      window.addEventListener('resize', syncSize, { passive: true });
    }

    const loop = (nowMs) => {
      if (cancelled) return;
      drawWarpedFrame(nowMs);
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    return () => {
      cancelled = true;
      drawStaticRef.current = null;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('mouseleave', handlePointerLeave);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', syncSize);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-warp-grid="true"
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full lg:left-60 lg:w-[calc(100%-15rem)]"
    />
  );
}
