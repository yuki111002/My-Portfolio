import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';

describe('NY favicon, Geist Pixel titles, theme-aware cursor, and 3.5s refresh-aware intro loader', () => {
  beforeEach(() => {
    vi.resetModules();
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

  it('renders a clean centered Geist Pixel "loading portfolio" indicator with center dot, signature mark, and minimalist progress bar', async () => {
    const { default: LoadingSkeletonModal } = await import(
      '@/components/LoadingSkeletonModal'
    );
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

  it('runs the 3500ms loader on fresh load, skips on SPA re-mount, and runs again after module reset (browser refresh) without using sessionStorage', async () => {
    vi.useFakeTimers();

    // Even if stale sessionStorage key exists, in-memory flag must govern refresh behavior
    window.sessionStorage.setItem('portfolio_intro_seen', 'true');

    const firstLoadModule = await import('@/components/LoadingSkeletonModal');
    const FirstOverlay = firstLoadModule.InitialLoadingOverlay;

    const { container, unmount } = render(<FirstOverlay />);

    expect(
      screen.getByRole('status', { name: /loading portfolio/i })
    ).toBeInTheDocument();

    // Still visible at 2500ms and 3200ms
    act(() => {
      vi.advanceTimersByTime(2500);
    });
    expect(
      container.querySelector('[data-preloader-phase="expand"]')
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(
      container.querySelector('[data-preloader-phase="expand"]')
    ).toBeInTheDocument();

    // Completes at 3500ms and exits after 400ms
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(
      container.querySelector('[data-preloader-phase="settle"]')
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(
      screen.queryByRole('status', { name: /loading portfolio/i })
    ).not.toBeInTheDocument();
    unmount();

    // Re-mounting within the same SPA session skips the loader immediately
    const secondMount = render(<FirstOverlay />);
    expect(
      screen.queryByRole('status', { name: /loading portfolio/i })
    ).not.toBeInTheDocument();
    secondMount.unmount();

    // Simulating a full browser refresh (F5 / Ctrl+R) resets module memory -> loader runs again
    vi.resetModules();
    const refreshedModule = await import('@/components/LoadingSkeletonModal');
    const RefreshedOverlay = refreshedModule.InitialLoadingOverlay;

    const refreshedMount = render(<RefreshedOverlay />);
    expect(
      screen.getByRole('status', { name: /loading portfolio/i })
    ).toBeInTheDocument();
    refreshedMount.unmount();
  });
});
