import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import LoadingSkeletonModal, {
  InitialLoadingOverlay,
} from '@/components/LoadingSkeletonModal';

describe('NY favicon, Geist Pixel titles, theme-aware cursor, and 3.5s intro loader', () => {
  beforeEach(() => {
    window.sessionStorage?.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('provides an NY SVG favicon in src/app/icon.svg', () => {
    const iconPath = path.resolve(process.cwd(), 'src/app/icon.svg');
    expect(fs.existsSync(iconPath)).toBe(true);
    const svg = fs.readFileSync(iconPath, 'utf8');
    expect(svg).toContain('<svg');
    expect(svg).toContain('NY');
  });

  it('loads Geist_Pixel and sets tab title strictly to Portfolio', () => {
    const layoutSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/app/layout.js'),
      'utf8'
    );
    expect(layoutSrc).toMatch(/Geist_Pixel/);
    expect(layoutSrc).toMatch(/--font-pixel/);
    expect(layoutSrc).toMatch(/title:\s*['"]Portfolio['"]/);

    const css = fs.readFileSync(
      path.resolve(process.cwd(), 'src/app/globals.css'),
      'utf8'
    );
    expect(css).toContain('--font-pixel');
    expect(css).toContain('--cursor-default');
    expect(css).toContain('--cursor-pointer');
  });

  it('renders a clean centered Geist Pixel "loading portfolio" indicator with center dot, signature mark, and minimalist progress bar', () => {
    const { container } = render(<LoadingSkeletonModal progress={42} />);
    const overlay = screen.getByRole('status', { name: /loading portfolio/i });
    expect(overlay).toBeInTheDocument();
    expect(overlay).toHaveAttribute('aria-busy', 'true');

    const label = screen.getByText(/loading portfolio/i);
    expect(label.className).toMatch(/font-pixel/);

    expect(
      container.querySelector('[data-preloader-dot="true"]')
    ).toBeInTheDocument();
    const signatureSvg = container.querySelector(
      'svg[data-signature-mark="true"]'
    );
    expect(signatureSvg).toBeInTheDocument();
    expect(signatureSvg).toHaveAttribute('stroke', 'currentColor');

    expect(
      container.querySelector('[data-preloader-progress-bar="true"]')
    ).toBeInTheDocument();
    expect(screen.getByText('42%')).toBeInTheDocument();

    // No boxed skeleton card or gray skeleton pulse bars
    expect(container.querySelector('.animate-pulse')).toBeNull();
  });

  it('holds the initial loading screen across 3500ms (still visible at 2500ms and 3200ms), exits smoothly after 400ms, and persists portfolio_intro_seen in sessionStorage', () => {
    vi.useFakeTimers();
    const { container } = render(<InitialLoadingOverlay />);

    expect(
      screen.getByRole('status', { name: /loading portfolio/i })
    ).toBeInTheDocument();

    // Still active at 2500ms
    act(() => {
      vi.advanceTimersByTime(2500);
    });
    expect(
      screen.getByRole('status', { name: /loading portfolio/i })
    ).toBeInTheDocument();
    expect(
      container.querySelector('[data-preloader-phase="expand"]')
    ).toBeInTheDocument();

    // Still active at 3200ms
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(
      screen.getByRole('status', { name: /loading portfolio/i })
    ).toBeInTheDocument();
    expect(
      container.querySelector('[data-preloader-phase="expand"]')
    ).toBeInTheDocument();

    // Transitions to settle right at 3500ms and marks sessionStorage
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(
      container.querySelector('[data-preloader-phase="settle"]')
    ).toBeInTheDocument();
    expect(window.sessionStorage.getItem('portfolio_intro_seen')).toBe('true');

    // Completes 400ms fade/slide-up exit transition and reveals portfolio cleanly
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(
      screen.queryByRole('status', { name: /loading portfolio/i })
    ).not.toBeInTheDocument();
  });

  it('skips the 3.5-second intro immediately on subsequent in-session visits when portfolio_intro_seen is set', () => {
    window.sessionStorage.setItem('portfolio_intro_seen', 'true');

    render(<InitialLoadingOverlay />);

    expect(
      screen.queryByRole('status', { name: /loading portfolio/i })
    ).not.toBeInTheDocument();
  });
});
